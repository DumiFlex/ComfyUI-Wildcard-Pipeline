"""Repository classes wrapping SQL access to library tables.

Repositories take a ``sqlite3.Connection``. Each public method opens a
transaction via ``with conn:`` so callers don't need explicit commit
calls. Rows are returned as plain dicts (sqlite3.Row converted).
"""
from __future__ import annotations

import json
import re
import secrets
import sqlite3
from typing import Any

from engine._fingerprint import module_fingerprint
from engine._utils import now_iso as _now
from engine.modules.snapshot import payload_hash

_VALID_TYPES: frozenset[str] = frozenset({
    "wildcard", "fixed_values", "combine", "derivation", "constraint",
})

# Free-text adult-content flag on every library row (migration 015).
# Stamped by the IdentityCard's NSFW toggle or auto-stamped at install
# time when a community post carried `content_rating='nsfw'`. No DB-level
# CHECK constraint (SQLite ALTER limit); validate at the repository.
_VALID_CONTENT_RATINGS: frozenset[str] = frozenset({"safe", "nsfw"})


def _validate_content_rating(rating: str) -> str:
    if rating not in _VALID_CONTENT_RATINGS:
        raise ValueError(
            f"content_rating must be one of {sorted(_VALID_CONTENT_RATINGS)}, "
            f"got {rating!r}"
        )
    return rating
# Module ids are 8-hex short uuids — same shape the tokenizer's
# `@{8hex}` ref token captures and the engine catalog keys by. Slug
# prefixes (e.g. `wc_outfit_a1b2c3d4`) were removed in migration 004
# to collapse the two-identifier model down to one canonical form.
_ID_HEX_LEN = 8

# Categories keep slug-based ids (`subjects`, `style`, …) — human
# readable and never need to be embedded in a tokenizer regex, so
# the unification doesn't apply to them.
_CATEGORY_SLUG_RE = re.compile(r"[^a-z0-9]+")


def _category_slug(name: str) -> str:
    s = _CATEGORY_SLUG_RE.sub("_", name.lower()).strip("_")
    return s[:24] or "module"


class _Unset:
    """Sentinel for 'argument not provided' where ``None`` is a valid value."""
    _instance: _Unset | None = None

    def __new__(cls) -> _Unset:
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance


_UNSET = _Unset()


class ModuleNotFound(LookupError):
    """Raised when a requested module id does not exist."""


def _row_to_module(row: sqlite3.Row) -> dict[str, Any]:
    payload = json.loads(row["payload"])
    # Community origin columns (migration 013) — NULL for any row that
    # didn't come from a community install. Surfaced verbatim so the
    # SPA can render an "installed from community" badge + drive
    # update-available checks.
    try:
        community_post_slug = row["community_post_slug"]
        community_version_number = row["community_version_number"]
    except (IndexError, KeyError):
        # Defensive: a connection opened against a DB that hasn't run
        # migration 013 yet (e.g. mid-rollout, test fixtures) won't
        # have these columns. Treat absence as NULL.
        community_post_slug = None
        community_version_number = None
    try:
        content_rating = row["content_rating"]
    except (IndexError, KeyError):
        # Pre-015 fixture: column absent, treat as 'safe'.
        content_rating = "safe"
    return {
        "id": row["id"],
        "type": row["type"],
        "name": row["name"],
        "description": row["description"],
        "category_id": row["category_id"],
        "tags": json.loads(row["tags"]),
        "is_favorite": bool(row["is_favorite"]),
        "payload": payload,
        "payload_hash": payload_hash(payload),
        "snapshot_fingerprint": row["snapshot_fingerprint"],  # NULL for pre-006 rows
        "version": row["version"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
        "community_post_slug": community_post_slug,
        "community_version_number": community_version_number,
        "content_rating": content_rating,
    }


class ModuleRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def _gen_id(self) -> str:
        """Generate a fresh 8-hex module id.

        Post migration 004 the id IS the only identifier — we no
        longer carry a separate slugged form. Collisions are rejected
        by the PRIMARY KEY constraint on `modules.id`; `secrets.token_hex(4)`
        gives 4 bytes (~4.3B values), so the birthday-paradox 50% mark
        sits around 65k modules — well past the expected single-user
        library size.
        """
        return secrets.token_hex(_ID_HEX_LEN // 2)

    @staticmethod
    def _backfill_option_ids(payload: dict[str, Any]) -> dict[str, Any]:
        """Return a copy of *payload* with each option assigned a stable
        8-hex `id` if missing. Wildcard payload only — caller checks type.

        Option ids must be unique per-wildcard (validated in
        WildcardHandler.validate_payload). Existing ids are preserved so
        constraint exception refs stay intact across edits.

        Payloads without an ``options`` key are returned unchanged. Adding
        an empty ``options: []`` would shift the payload hash for legacy
        rows that never declared an options field — see migration 008
        fingerprint parity test.
        """
        if "options" not in payload:
            return payload
        new_payload = dict(payload)
        new_opts: list[dict[str, Any]] = []
        for opt in new_payload.get("options") or []:
            new_opt = dict(opt)
            if not isinstance(new_opt.get("id"), str) or not new_opt["id"]:
                new_opt["id"] = secrets.token_hex(_ID_HEX_LEN // 2)
            new_opts.append(new_opt)
        new_payload["options"] = new_opts
        return new_payload

    def create(
        self,
        *,
        type: str,
        name: str,
        description: str,
        category_id: str | None,
        tags: list[str],
        payload: dict[str, Any],
        is_favorite: bool = False,
        id: str | None = None,
        content_rating: str = "safe",
    ) -> dict[str, Any]:
        """Insert a new module row.

        ``id`` is normally generated; pass an explicit id to import
        a workflow-resident snapshot back into the library at the
        SAME uuid (so a freshly-saved row immediately matches the
        workflow's existing references -- no broken `@{uuid}` refs).
        Validates the supplied id is 8-hex to prevent the workflow
        from injecting arbitrary primary-key shapes.
        """
        if type not in _VALID_TYPES:
            raise ValueError(
                f"unknown module type {type!r}; expected one of {sorted(_VALID_TYPES)}"
            )
        _validate_content_rating(content_rating)
        if type == "wildcard":
            payload = self._backfill_option_ids(payload)
        if id is None:
            mid = self._gen_id()
        else:
            if not isinstance(id, str) or len(id) != _ID_HEX_LEN or not all(
                c in "0123456789abcdef" for c in id
            ):
                raise ValueError(
                    f"id must be a {_ID_HEX_LEN}-char lowercase-hex string"
                )
            mid = id
        fp = module_fingerprint({
            "type": type,
            "name": name,
            "description": description,
            "tags": tags,
            "payload_hash": payload_hash(payload),
        })
        now = _now()
        with self._conn:
            self._conn.execute(
                "INSERT INTO modules("
                "id, type, name, description, category_id, tags, "
                "is_favorite, payload, snapshot_fingerprint, version, "
                "created_at, updated_at, content_rating"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?);",
                (
                    mid, type, name, description, category_id,
                    json.dumps(tags), int(is_favorite),
                    json.dumps(payload), fp, now, now, content_rating,
                ),
            )
        return self.get(mid)

    def get(self, module_id: str) -> dict[str, Any]:
        row = self._conn.execute(
            "SELECT * FROM modules WHERE id = ?;", (module_id,),
        ).fetchone()
        if row is None:
            raise ModuleNotFound(module_id)
        return _row_to_module(row)

    # Back-compat aliases — `id == uuid` after migration 004, so the
    # uuid-named lookups are now thin wrappers around `get` / a bulk
    # `get` variant. Kept so external callers (test runner, embed-
    # bundle endpoint, future drift-hash endpoint) don't need code
    # changes; new code should prefer `get` / the new `get_many`.
    def get_by_uuid(self, uuid: str) -> dict[str, Any]:
        return self.get(uuid)

    def get_many(self, ids: list[str]) -> list[dict[str, Any]]:
        """Bulk lookup. Dedups input and returns rows in the same order
        as the (deduped) input. Silently skips ids that aren't present —
        callers needing explicit miss-detection should compare returned
        ids against the input set.

        Note on input size: callers (test-runner walker, embed-bundle)
        pass at most a few dozen ids in practice, so we don't chunk.
        SQLite's `SQLITE_LIMIT_VARIABLE_NUMBER` defaults to 32766 on
        modern builds (3.32+) and 999 on older ones — well above any
        expected upper bound."""
        if not ids:
            return []
        unique = list(dict.fromkeys(ids))  # dedup, preserve input order
        placeholders = ",".join("?" for _ in unique)
        cur = self._conn.execute(
            f"SELECT * FROM modules WHERE id IN ({placeholders});",
            unique,
        )
        # SQLite makes no order guarantee for IN-predicate results, so
        # re-order against the input list to honor the docstring.
        by_id = {r["id"]: r for r in cur.fetchall()}
        return [_row_to_module(by_id[u]) for u in unique if u in by_id]

    def get_by_uuids(self, uuids: list[str]) -> list[dict[str, Any]]:
        return self.get_many(uuids)

    def update(
        self,
        module_id: str,
        *,
        name: str | _Unset = _UNSET,
        description: str | _Unset = _UNSET,
        category_id: str | None | _Unset = _UNSET,
        tags: list[str] | _Unset = _UNSET,
        payload: dict[str, Any] | _Unset = _UNSET,
        is_favorite: bool | _Unset = _UNSET,
        content_rating: str | _Unset = _UNSET,
    ) -> dict[str, Any]:
        existing = self.get(module_id)
        # Backfill missing option ids when caller writes a fresh wildcard payload.
        if (
            existing["type"] == "wildcard"
            and not isinstance(payload, _Unset)
            and isinstance(payload, dict)
        ):
            payload = self._backfill_option_ids(payload)
        if not isinstance(content_rating, _Unset):
            _validate_content_rating(content_rating)
        new = {
            "name": existing["name"] if isinstance(name, _Unset) else name,
            "description": (
                existing["description"] if isinstance(description, _Unset) else description
            ),
            "category_id": (
                existing["category_id"] if isinstance(category_id, _Unset) else category_id
            ),
            "tags": existing["tags"] if isinstance(tags, _Unset) else tags,
            "payload": existing["payload"] if isinstance(payload, _Unset) else payload,
            "is_favorite": (
                existing["is_favorite"] if isinstance(is_favorite, _Unset) else is_favorite
            ),
            "content_rating": (
                existing["content_rating"]
                if isinstance(content_rating, _Unset)
                else content_rating
            ),
        }
        new_payload_hash = payload_hash(new["payload"])
        new_fp = module_fingerprint({
            "type": existing["type"],
            "name": new["name"],
            "description": new["description"],
            "tags": new["tags"],
            "payload_hash": new_payload_hash,
        })
        now = _now()
        with self._conn:
            self._conn.execute(
                "UPDATE modules SET "
                "name = ?, description = ?, category_id = ?, tags = ?, "
                "is_favorite = ?, payload = ?, snapshot_fingerprint = ?, "
                "version = version + 1, updated_at = ?, content_rating = ? "
                "WHERE id = ?;",
                (
                    new["name"], new["description"], new["category_id"],
                    json.dumps(new["tags"]), int(new["is_favorite"]),
                    json.dumps(new["payload"]), new_fp, now,
                    new["content_rating"], module_id,
                ),
            )
        return self.get(module_id)

    def set_community_origin(
        self, module_id: str, *, post_slug: str, version_number: int,
    ) -> dict[str, Any]:
        """Stamp community origin on an existing row WITHOUT a version
        bump or fingerprint change.

        Used by the publish-writeback path (host bridge
        ``markPublished``): after a row is published to community, the
        local row gets linked to the resulting post so the SPA renders
        the community pill, the update-available checker tracks it, and
        a future re-publish detects "this is my own post" (version bump
        vs fork). Origin metadata is NOT runtime-affecting, so unlike
        ``update`` this neither bumps ``version`` nor recomputes the
        snapshot fingerprint -- a published row stays byte-identical to
        what consumers already installed.
        """
        with self._conn:
            cur = self._conn.execute(
                "UPDATE modules SET "
                "community_post_slug = ?, community_version_number = ? "
                "WHERE id = ?;",
                (post_slug, version_number, module_id),
            )
        if cur.rowcount == 0:
            raise ModuleNotFound(module_id)
        return self.get(module_id)

    def delete(self, module_id: str) -> None:
        with self._conn:
            cur = self._conn.execute("DELETE FROM modules WHERE id = ?;", (module_id,))
        if cur.rowcount == 0:
            raise ModuleNotFound(module_id)

    def _build_filter_clause(
        self,
        *,
        type: str | None,
        category_id: str | None,
        query: str | None,
        favorites_only: bool,
    ) -> tuple[str, list[Any]]:
        """Build the WHERE-clause fragment + bound params shared by list/count.

        Extracted so list() (paginated rows) and count() (total ignoring
        pagination) apply the same filters bit-for-bit. Mismatched filters
        between the two paths is the kind of bug that silently makes
        Dashboard counts wrong — the helper closes that loop."""
        clauses: list[str] = []
        params: list[Any] = []
        if type is not None:
            clauses.append("type = ?")
            params.append(type)
        if category_id is not None:
            clauses.append("category_id = ?")
            params.append(category_id)
        if query:
            escaped = (
                query.replace("\\", "\\\\")
                     .replace("%", "\\%")
                     .replace("_", "\\_")
            )
            # Match the name OR the uuid — searching by id is the fast path for
            # debugging library linkage (finding the row a workflow's @{id} /
            # constraint source/target points at). NOCASE so an 8-hex id typed
            # in any case still matches.
            clauses.append(
                "(name LIKE ? ESCAPE '\\' COLLATE NOCASE "
                "OR id LIKE ? ESCAPE '\\' COLLATE NOCASE)"
            )
            params.append(f"%{escaped}%")
            params.append(f"%{escaped}%")
        if favorites_only:
            clauses.append("is_favorite = 1")
        where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
        return where, params

    def list(
        self,
        *,
        type: str | None = None,
        category_id: str | None = None,
        query: str | None = None,
        favorites_only: bool = False,
        limit: int | None = None,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        where, params = self._build_filter_clause(
            type=type, category_id=category_id, query=query,
            favorites_only=favorites_only,
        )
        sql = "SELECT * FROM modules" + where + " ORDER BY updated_at DESC, id DESC"
        if limit is not None:
            sql += " LIMIT ? OFFSET ?"
            params.extend([limit, offset])
        elif offset:
            # SQLite uses LIMIT -1 to mean "unlimited" while still honoring OFFSET.
            sql += " LIMIT -1 OFFSET ?"
            params.append(offset)
        rows = self._conn.execute(sql, params).fetchall()
        return [_row_to_module(r) for r in rows]

    def library_stamp(self) -> str:
        """A cheap value that changes whenever any module's payload changes.

        Exists so the drift endpoint can answer "nothing changed" WITHOUT
        building the hash map. That map costs a `json.loads` of every payload
        in the library, and the drift poll asks for it every five seconds per
        open tab — so the expensive part has to sit behind this, not in front
        of it.

        Three columns, each covering what the others miss:
          - `COUNT(*)`    — any insert or delete.
          - `SUM(version)`— any payload edit; `update` does `version = version + 1`.
          - `MAX(updated_at)` — backstop for a delete+insert that happened to
            leave count and version-sum unchanged.

        Note what deliberately does NOT move it: `set_community_origin` and the
        favorite toggle write without bumping `version`, and neither changes a
        `payload_hash`. A stamp that ignored them would be wrong; a stamp that
        moved on them would just cost every client a pointless refetch.
        """
        row = self._conn.execute(
            "SELECT COUNT(*) AS n, COALESCE(SUM(version), 0) AS v, "
            "COALESCE(MAX(updated_at), '') AS t FROM modules;"
        ).fetchone()
        return f"{row['n']}:{row['v']}:{row['t']}"

    def list_hash_rows(self) -> list[dict[str, Any]]:
        """`{id, type, payload_hash}` for every module — the drift map.

        Deliberately not `list()`. That selects every column and runs each row
        through `_row_to_module`, which parses `tags`, reads the community and
        content-rating columns and builds a seventeen-key dict — all of it
        discarded here. This selects the three columns the drift map needs.

        The `payload` parse survives because `payload_hash` is computed, not
        stored (unlike `bundles`, which has the column). Removing that too
        means a schema migration; the stamp above makes it moot in the steady
        state, which is the case that actually repeats.
        """
        rows = self._conn.execute(
            "SELECT id, type, payload FROM modules;"
        ).fetchall()
        return [
            {
                "id": r["id"],
                "type": r["type"],
                "payload_hash": payload_hash(json.loads(r["payload"])),
            }
            for r in rows
        ]

    def count(
        self,
        *,
        type: str | None = None,
        category_id: str | None = None,
        query: str | None = None,
        favorites_only: bool = False,
    ) -> int:
        """Total rows matching the same filters as list(), ignoring limit
        and offset. Used by the API to populate `ModuleListResponse.total`
        accurately even when the client passed `limit=1` for cheap polling
        (Dashboard count cards do exactly this)."""
        where, params = self._build_filter_clause(
            type=type, category_id=category_id, query=query,
            favorites_only=favorites_only,
        )
        sql = "SELECT COUNT(*) AS n FROM modules" + where
        row = self._conn.execute(sql, params).fetchone()
        return int(row["n"]) if row is not None else 0


class CategoryNotFound(LookupError):
    """Raised when a requested category id does not exist."""


def _row_to_category(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "color": row["color"],
        "icon": row["icon"],
        "sort_order": row["sort_order"],
    }


class CategoryRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def create(
        self,
        *,
        name: str,
        color: str | None,
        icon: str | None,
        sort_order: int = 0,
    ) -> dict[str, Any]:
        cid = _category_slug(name)
        if cid == "module":
            # _slug returned its fallback because `name` had no alphanumeric chars.
            raise ValueError(
                f"name {name!r} has no alphanumeric characters; "
                f"category name must produce a usable slug"
            )
        try:
            with self._conn:
                self._conn.execute(
                    "INSERT INTO module_categories("
                    "id, name, color, icon, sort_order"
                    ") VALUES(?, ?, ?, ?, ?);",
                    (cid, name, color, icon, sort_order),
                )
        except sqlite3.IntegrityError as e:
            err = str(e).lower()
            if "module_categories.id" in err:
                raise ValueError(
                    f"category id collision: {name!r} produces slug {cid!r} "
                    f"which is already taken"
                ) from e
            raise ValueError(f"category name not unique: {name!r}") from e
        return self.get(cid)

    def get(self, category_id: str) -> dict[str, Any]:
        row = self._conn.execute(
            "SELECT * FROM module_categories WHERE id = ?;",
            (category_id,),
        ).fetchone()
        if row is None:
            raise CategoryNotFound(category_id)
        return _row_to_category(row)

    def update(
        self,
        category_id: str,
        *,
        name: str | _Unset = _UNSET,
        color: str | None | _Unset = _UNSET,
        icon: str | None | _Unset = _UNSET,
        sort_order: int | _Unset = _UNSET,
    ) -> dict[str, Any]:
        existing = self.get(category_id)
        new = {
            "name": existing["name"] if isinstance(name, _Unset) else name,
            "color": existing["color"] if isinstance(color, _Unset) else color,
            "icon": existing["icon"] if isinstance(icon, _Unset) else icon,
            "sort_order": (
                existing["sort_order"] if isinstance(sort_order, _Unset) else sort_order
            ),
        }
        with self._conn:
            self._conn.execute(
                "UPDATE module_categories SET "
                "name = ?, color = ?, icon = ?, sort_order = ? "
                "WHERE id = ?;",
                (
                    new["name"], new["color"], new["icon"],
                    new["sort_order"], category_id,
                ),
            )
        return self.get(category_id)

    def delete(self, category_id: str) -> None:
        with self._conn:
            cur = self._conn.execute(
                "DELETE FROM module_categories WHERE id = ?;",
                (category_id,),
            )
        if cur.rowcount == 0:
            raise CategoryNotFound(category_id)

    def list(self) -> list[dict[str, Any]]:
        rows = self._conn.execute(
            "SELECT * FROM module_categories "
            "ORDER BY sort_order ASC, name COLLATE NOCASE ASC;"
        ).fetchall()
        return [_row_to_category(r) for r in rows]


class BundleNotFound(LookupError):
    """Raised when a requested bundle id does not exist."""


#: Most run-time needs a bundle keeps.
MAX_REQUIRES = 20
REQUIRES_SOURCES = ("toggle", "slider", "injector", "loop", "model")


def clean_requires(raw: Any) -> list[dict[str, str]]:
    """A bundle's run-time needs as stored: ``[{var, source, about}]``,
    one per variable, anything malformed dropped (migration 024)."""
    out: list[dict[str, str]] = []
    for r in raw if isinstance(raw, list) else []:
        if not isinstance(r, dict):
            continue
        var = str(r.get("var") or "").strip().lstrip("$")
        source = r.get("source")
        if not var or not var.replace("_", "a").isalnum() or source not in REQUIRES_SOURCES:
            continue
        if any(x["var"] == var for x in out):
            continue
        out.append({"var": var, "source": str(source), "about": str(r.get("about") or "")[:200]})
    return out[:MAX_REQUIRES]


def _row_to_bundle(row: sqlite3.Row) -> dict[str, Any]:
    """Materialize a bundles row into the SPA-facing dict shape.

    `children` is stored as a JSON array of full module snapshots
    (deep-cloned at save time). The repository deserializes it on
    read so callers don't have to. `payload_hash` lives in the row
    rather than being recomputed on demand because bundles are
    intentionally frozen — the saved hash is the source of truth for
    insert-time `inserted_at_hash` capture + library-drift detection.
    """
    try:
        community_post_slug = row["community_post_slug"]
        community_version_number = row["community_version_number"]
    except (IndexError, KeyError):
        community_post_slug = None
        community_version_number = None
    try:
        content_rating = row["content_rating"]
    except (IndexError, KeyError):
        content_rating = "safe"
    try:
        requires = clean_requires(json.loads(row["requires"] or "[]"))
    except (IndexError, KeyError, ValueError):
        requires = []
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"],
        "color": row["color"],
        "category_id": row["category_id"],
        "tags": json.loads(row["tags"]),
        "is_favorite": bool(row["is_favorite"]),
        "children": json.loads(row["children"]),
        "payload_hash": row["payload_hash"],
        "version": row["version"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
        "community_post_slug": community_post_slug,
        "community_version_number": community_version_number,
        "content_rating": content_rating,
        "requires": requires,
    }


class BundleRepository:
    """Library-side store for bundle entries. Mirrors `ModuleRepository`
    shape (list / get / create / update / delete / count + favorite
    toggle) so the SPA Library page can re-use its existing fetch
    patterns.

    Bundles intentionally do NOT support the embed-bundle / snapshot
    endpoints modules expose — bundles are themselves the snapshot
    package, so re-snapshotting is a no-op."""

    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def _gen_id(self) -> str:
        """Generate a fresh 8-hex bundle id. Same scheme as modules so
        `@{<id>}` ref syntax could theoretically reference a bundle in
        the future (not currently used — bundles aren't `$variable`
        producers themselves; their children are). Birthday-paradox
        50% mark at ~65k bundles, well past expected library size."""
        return secrets.token_hex(_ID_HEX_LEN // 2)

    def create(
        self,
        *,
        name: str,
        description: str = "",
        color: str | None = None,
        category_id: str | None = None,
        tags: list[str] | None = None,
        children: list[dict[str, Any]] | None = None,
        is_favorite: bool = False,
        id: str | None = None,
        content_rating: str = "safe",
        requires: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        _validate_content_rating(content_rating)
        if id is None:
            bid = self._gen_id()
        else:
            if not isinstance(id, str) or len(id) != _ID_HEX_LEN or not all(
                c in "0123456789abcdef" for c in id
            ):
                raise ValueError(
                    f"id must be a {_ID_HEX_LEN}-char lowercase-hex string"
                )
            bid = id
        children_blob = list(children) if children else []
        # `payload_hash` is computed off the children blob -- the only
        # field whose change should signal "library has a newer
        # version" to inserted instances.
        ph = payload_hash({"children": children_blob})
        now = _now()
        with self._conn:
            self._conn.execute(
                "INSERT INTO bundles("
                "id, name, description, color, category_id, tags, "
                "is_favorite, children, payload_hash, version, "
                "created_at, updated_at, content_rating, requires"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?);",
                (
                    bid, name, description, color, category_id,
                    json.dumps(tags or []), int(is_favorite),
                    json.dumps(children_blob), ph, now, now, content_rating,
                    json.dumps(clean_requires(requires)),
                ),
            )
        return self.get(bid)

    def get(self, bundle_id: str) -> dict[str, Any]:
        row = self._conn.execute(
            "SELECT * FROM bundles WHERE id = ?;", (bundle_id,),
        ).fetchone()
        if row is None:
            raise BundleNotFound(bundle_id)
        return _row_to_bundle(row)

    def update(
        self,
        bundle_id: str,
        *,
        name: str | _Unset = _UNSET,
        description: str | _Unset = _UNSET,
        color: str | None | _Unset = _UNSET,
        category_id: str | None | _Unset = _UNSET,
        tags: list[str] | _Unset = _UNSET,
        children: list[dict[str, Any]] | _Unset = _UNSET,
        is_favorite: bool | _Unset = _UNSET,
        content_rating: str | _Unset = _UNSET,
        requires: list[dict[str, Any]] | _Unset = _UNSET,
    ) -> dict[str, Any]:
        existing = self.get(bundle_id)
        if not isinstance(content_rating, _Unset):
            _validate_content_rating(content_rating)
        new = {
            "name": existing["name"] if isinstance(name, _Unset) else name,
            "description": (
                existing["description"] if isinstance(description, _Unset) else description
            ),
            "color": existing["color"] if isinstance(color, _Unset) else color,
            "category_id": (
                existing["category_id"] if isinstance(category_id, _Unset) else category_id
            ),
            "tags": existing["tags"] if isinstance(tags, _Unset) else tags,
            "children": (
                existing["children"] if isinstance(children, _Unset) else children
            ),
            "is_favorite": (
                existing["is_favorite"] if isinstance(is_favorite, _Unset) else is_favorite
            ),
            "content_rating": (
                existing["content_rating"]
                if isinstance(content_rating, _Unset)
                else content_rating
            ),
            "requires": (
                existing["requires"] if isinstance(requires, _Unset)
                else clean_requires(requires)
            ),
        }
        # Recompute payload_hash whenever children change. Other field
        # edits (rename, recolor, retag, NSFW toggle) don't affect runtime
        # behavior so they don't bump the hash -- inserted instances stay
        # clean on a pure-cosmetic library update.
        ph = (
            existing["payload_hash"]
            if isinstance(children, _Unset)
            else payload_hash({"children": new["children"]})
        )
        now = _now()
        with self._conn:
            self._conn.execute(
                "UPDATE bundles SET "
                "name = ?, description = ?, color = ?, category_id = ?, "
                "tags = ?, is_favorite = ?, children = ?, payload_hash = ?, "
                "version = version + 1, updated_at = ?, content_rating = ?, "
                "requires = ? "
                "WHERE id = ?;",
                (
                    new["name"], new["description"], new["color"],
                    new["category_id"], json.dumps(new["tags"]),
                    int(new["is_favorite"]),
                    json.dumps(new["children"]), ph, now,
                    new["content_rating"], json.dumps(new["requires"]), bundle_id,
                ),
            )
        return self.get(bundle_id)

    def set_community_origin(
        self, bundle_id: str, *, post_slug: str, version_number: int,
    ) -> dict[str, Any]:
        """Stamp community origin on a bundle row WITHOUT a version bump
        or payload-hash change. See ModuleRepository.set_community_origin
        for the rationale -- origin metadata is not runtime-affecting."""
        with self._conn:
            cur = self._conn.execute(
                "UPDATE bundles SET "
                "community_post_slug = ?, community_version_number = ? "
                "WHERE id = ?;",
                (post_slug, version_number, bundle_id),
            )
        if cur.rowcount == 0:
            raise BundleNotFound(bundle_id)
        return self.get(bundle_id)

    def delete(self, bundle_id: str) -> None:
        with self._conn:
            cur = self._conn.execute(
                "DELETE FROM bundles WHERE id = ?;", (bundle_id,),
            )
        if cur.rowcount == 0:
            raise BundleNotFound(bundle_id)

    def _build_filter_clause(
        self,
        *,
        category_id: str | None,
        query: str | None,
        favorites_only: bool,
    ) -> tuple[str, list[Any]]:
        clauses: list[str] = []
        params: list[Any] = []
        if category_id is not None:
            clauses.append("category_id = ?")
            params.append(category_id)
        if query:
            escaped = (
                query.replace("\\", "\\\\")
                     .replace("%", "\\%")
                     .replace("_", "\\_")
            )
            # Match the name OR the uuid — searching by id is the fast path for
            # debugging library linkage (finding the row a workflow's @{id} /
            # constraint source/target points at). NOCASE so an 8-hex id typed
            # in any case still matches.
            clauses.append(
                "(name LIKE ? ESCAPE '\\' COLLATE NOCASE "
                "OR id LIKE ? ESCAPE '\\' COLLATE NOCASE)"
            )
            params.append(f"%{escaped}%")
            params.append(f"%{escaped}%")
        if favorites_only:
            clauses.append("is_favorite = 1")
        where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
        return where, params

    def list(
        self,
        *,
        category_id: str | None = None,
        query: str | None = None,
        favorites_only: bool = False,
        limit: int | None = None,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        where, params = self._build_filter_clause(
            category_id=category_id, query=query,
            favorites_only=favorites_only,
        )
        sql = "SELECT * FROM bundles" + where + " ORDER BY updated_at DESC, id DESC"
        if limit is not None:
            sql += " LIMIT ? OFFSET ?"
            params.extend([limit, offset])
        elif offset:
            sql += " LIMIT -1 OFFSET ?"
            params.append(offset)
        rows = self._conn.execute(sql, params).fetchall()
        return [_row_to_bundle(r) for r in rows]

    def library_stamp(self) -> str:
        """Cheap change signal for the bundle drift poll.

        See `ModuleRepository.library_stamp` — same three columns, same
        reasoning."""
        row = self._conn.execute(
            "SELECT COUNT(*) AS n, COALESCE(SUM(version), 0) AS v, "
            "COALESCE(MAX(updated_at), '') AS t FROM bundles;"
        ).fetchone()
        return f"{row['n']}:{row['v']}:{row['t']}"

    def list_hash_rows(self) -> list[dict[str, Any]]:
        """`{id, payload_hash}` for every bundle.

        Unlike modules, `bundles.payload_hash` is a real stored column, so
        this reads two columns and parses nothing at all. `list()` here would
        have selected every column and run `_row_to_bundle` over each row,
        which parses `tags` AND `children` per bundle for a map that wants
        neither."""
        rows = self._conn.execute(
            "SELECT id, payload_hash FROM bundles;"
        ).fetchall()
        return [{"id": r["id"], "payload_hash": r["payload_hash"]} for r in rows]

    def count(
        self,
        *,
        category_id: str | None = None,
        query: str | None = None,
        favorites_only: bool = False,
    ) -> int:
        where, params = self._build_filter_clause(
            category_id=category_id, query=query,
            favorites_only=favorites_only,
        )
        sql = "SELECT COUNT(*) AS n FROM bundles" + where
        row = self._conn.execute(sql, params).fetchone()
        return int(row["n"]) if row is not None else 0


class TemplateNotFound(LookupError):
    """Raised when a requested template id does not exist."""


def _template_negative(row: sqlite3.Row) -> str | None:
    """Migration 019's column. NULL = saved before negatives existed (loading
    leaves the Assembler's negative box alone). Pre-migration fixtures lack
    the column entirely."""
    try:
        return row["negative_template"]
    except (IndexError, KeyError):
        return None


def _row_to_template(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"],
        "category_id": row["category_id"],
        "tags": json.loads(row["tags"]),
        "is_favorite": bool(row["is_favorite"]),
        "template_string": row["template_string"],
        "negative_template": _template_negative(row),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


class TemplateRepository:
    """CRUD for reusable PromptAssembler template strings.

    Mirrors BundleRepository but simpler: a template is a single
    `template_string` plus library metadata. No children / color /
    payload_hash / version (templates can't drift — loading copies the
    string with no stored back-reference). Pure DB — engine-isolated.
    """

    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def _gen_id(self) -> str:
        return secrets.token_hex(_ID_HEX_LEN // 2)

    def create(
        self,
        *,
        name: str,
        template_string: str = "",
        description: str = "",
        category_id: str | None = None,
        tags: list[str] | None = None,
        is_favorite: bool = False,
        negative_template: str | None = None,
        id: str | None = None,
    ) -> dict[str, Any]:
        if id is None:
            tid = self._gen_id()
        else:
            if not isinstance(id, str) or len(id) != _ID_HEX_LEN or not all(
                c in "0123456789abcdef" for c in id
            ):
                raise ValueError(
                    f"id must be a {_ID_HEX_LEN}-char lowercase-hex string"
                )
            tid = id
        now = _now()
        with self._conn:
            self._conn.execute(
                "INSERT INTO templates("
                "id, name, description, category_id, tags, "
                "is_favorite, template_string, negative_template, "
                "created_at, updated_at"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);",
                (
                    tid, name, description, category_id,
                    json.dumps(tags or []), int(is_favorite),
                    template_string, negative_template, now, now,
                ),
            )
        return self.get(tid)

    def get(self, template_id: str) -> dict[str, Any]:
        row = self._conn.execute(
            "SELECT * FROM templates WHERE id = ?;", (template_id,),
        ).fetchone()
        if row is None:
            raise TemplateNotFound(template_id)
        return _row_to_template(row)

    def update(
        self,
        template_id: str,
        *,
        name: str | _Unset = _UNSET,
        description: str | _Unset = _UNSET,
        category_id: str | None | _Unset = _UNSET,
        tags: list[str] | _Unset = _UNSET,
        template_string: str | _Unset = _UNSET,
        is_favorite: bool | _Unset = _UNSET,
        negative_template: str | None | _Unset = _UNSET,
    ) -> dict[str, Any]:
        existing = self.get(template_id)
        new = {
            "name": existing["name"] if isinstance(name, _Unset) else name,
            "description": (
                existing["description"] if isinstance(description, _Unset) else description
            ),
            "category_id": (
                existing["category_id"] if isinstance(category_id, _Unset) else category_id
            ),
            "tags": existing["tags"] if isinstance(tags, _Unset) else tags,
            "template_string": (
                existing["template_string"]
                if isinstance(template_string, _Unset)
                else template_string
            ),
            "is_favorite": (
                existing["is_favorite"] if isinstance(is_favorite, _Unset) else is_favorite
            ),
            "negative_template": (
                existing["negative_template"]
                if isinstance(negative_template, _Unset)
                else negative_template
            ),
        }
        now = _now()
        with self._conn:
            self._conn.execute(
                "UPDATE templates SET "
                "name = ?, description = ?, category_id = ?, tags = ?, "
                "is_favorite = ?, template_string = ?, negative_template = ?, "
                "updated_at = ? "
                "WHERE id = ?;",
                (
                    new["name"], new["description"], new["category_id"],
                    json.dumps(new["tags"]), int(new["is_favorite"]),
                    new["template_string"], new["negative_template"], now,
                    template_id,
                ),
            )
        return self.get(template_id)

    def delete(self, template_id: str) -> None:
        with self._conn:
            cur = self._conn.execute(
                "DELETE FROM templates WHERE id = ?;", (template_id,),
            )
        if cur.rowcount == 0:
            raise TemplateNotFound(template_id)

    def _build_filter_clause(
        self,
        *,
        category_id: str | None,
        query: str | None,
        favorites_only: bool,
    ) -> tuple[str, list[Any]]:
        clauses: list[str] = []
        params: list[Any] = []
        if category_id is not None:
            clauses.append("category_id = ?")
            params.append(category_id)
        if query:
            escaped = (
                query.replace("\\", "\\\\")
                     .replace("%", "\\%")
                     .replace("_", "\\_")
            )
            # Match the name OR the uuid — searching by id is the fast path for
            # debugging library linkage (finding the row a workflow's @{id} /
            # constraint source/target points at). NOCASE so an 8-hex id typed
            # in any case still matches.
            clauses.append(
                "(name LIKE ? ESCAPE '\\' COLLATE NOCASE "
                "OR id LIKE ? ESCAPE '\\' COLLATE NOCASE)"
            )
            params.append(f"%{escaped}%")
            params.append(f"%{escaped}%")
        if favorites_only:
            clauses.append("is_favorite = 1")
        where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
        return where, params

    def list(
        self,
        *,
        category_id: str | None = None,
        query: str | None = None,
        favorites_only: bool = False,
        limit: int | None = None,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        where, params = self._build_filter_clause(
            category_id=category_id, query=query, favorites_only=favorites_only,
        )
        sql = "SELECT * FROM templates" + where + " ORDER BY updated_at DESC, id DESC"
        if limit is not None:
            sql += " LIMIT ? OFFSET ?"
            params.extend([limit, offset])
        elif offset:
            sql += " LIMIT -1 OFFSET ?"
            params.append(offset)
        rows = self._conn.execute(sql, params).fetchall()
        return [_row_to_template(r) for r in rows]

    def count(
        self,
        *,
        category_id: str | None = None,
        query: str | None = None,
        favorites_only: bool = False,
    ) -> int:
        where, params = self._build_filter_clause(
            category_id=category_id, query=query, favorites_only=favorites_only,
        )
        row = self._conn.execute(
            "SELECT COUNT(*) AS n FROM templates" + where, params,
        ).fetchone()
        return int(row["n"]) if row is not None else 0


class ScenarioNotFound(LookupError):
    """Raised when a requested Test Runner scenario id does not exist."""


_DEFAULT_SCENARIO_SEEDS: dict[str, Any] = {"from": 0, "count": 100}


def _json_or_none(raw: str | None) -> Any:
    return json.loads(raw) if raw else None


def _row_to_scenario(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["id"],
        "name": row["name"],
        "description": row["description"],
        "is_pinned": bool(row["is_pinned"]),
        "stack": json.loads(row["stack"]),
        "pins": json.loads(row["pins"]),
        "seeds": json.loads(row["seeds"]),
        "output_var": row["output_var"],
        "baseline": _json_or_none(row["baseline"]),
        "last_run": _json_or_none(row["last_run"]),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


class ScenarioRepository:
    """CRUD for saved Test Runner scenarios (migration 018).

    A scenario's stack references library modules / bundles by id and is
    resolved live at run time, so nothing here snapshots module payloads.
    `baseline` and `last_run` are opaque JSON the Test Runner writes; the
    repository only stores them. Pure DB — engine-isolated.
    """

    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def _gen_id(self) -> str:
        return secrets.token_hex(_ID_HEX_LEN // 2)

    def create(
        self,
        *,
        name: str,
        description: str = "",
        is_pinned: bool = False,
        stack: list[Any] | None = None,
        pins: dict[str, str] | None = None,
        seeds: dict[str, Any] | None = None,
        output_var: str | None = None,
        baseline: dict[str, Any] | None = None,
        last_run: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        sid = self._gen_id()
        now = _now()
        with self._conn:
            self._conn.execute(
                "INSERT INTO test_scenarios("
                "id, name, description, is_pinned, stack, pins, seeds, "
                "output_var, baseline, last_run, created_at, updated_at"
                ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);",
                (
                    sid, name, description, int(is_pinned),
                    json.dumps(stack or []), json.dumps(pins or {}),
                    json.dumps(seeds or _DEFAULT_SCENARIO_SEEDS), output_var,
                    None if baseline is None else json.dumps(baseline),
                    None if last_run is None else json.dumps(last_run),
                    now, now,
                ),
            )
        return self.get(sid)

    def get(self, scenario_id: str) -> dict[str, Any]:
        row = self._conn.execute(
            "SELECT * FROM test_scenarios WHERE id = ?;", (scenario_id,),
        ).fetchone()
        if row is None:
            raise ScenarioNotFound(scenario_id)
        return _row_to_scenario(row)

    _UPDATABLE = (
        "name", "description", "is_pinned", "stack", "pins", "seeds",
        "output_var", "baseline", "last_run",
    )

    def update(self, scenario_id: str, **fields: Any) -> dict[str, Any]:
        """Patch any of `_UPDATABLE`. `baseline` / `last_run` / `output_var`
        accept None to clear. Unknown keys raise TypeError."""
        unknown = set(fields) - set(self._UPDATABLE)
        if unknown:
            raise TypeError(f"unknown scenario fields: {sorted(unknown)}")
        existing = self.get(scenario_id)
        new = {**existing, **fields}

        def _opt(value: Any) -> str | None:
            return None if value is None else json.dumps(value)

        with self._conn:
            self._conn.execute(
                "UPDATE test_scenarios SET "
                "name = ?, description = ?, is_pinned = ?, stack = ?, pins = ?, "
                "seeds = ?, output_var = ?, baseline = ?, last_run = ?, updated_at = ? "
                "WHERE id = ?;",
                (
                    new["name"], new["description"], int(bool(new["is_pinned"])),
                    json.dumps(new["stack"]), json.dumps(new["pins"]),
                    json.dumps(new["seeds"]), new["output_var"],
                    _opt(new["baseline"]), _opt(new["last_run"]),
                    _now(), scenario_id,
                ),
            )
        return self.get(scenario_id)

    def delete(self, scenario_id: str) -> None:
        with self._conn:
            cur = self._conn.execute(
                "DELETE FROM test_scenarios WHERE id = ?;", (scenario_id,),
            )
        if cur.rowcount == 0:
            raise ScenarioNotFound(scenario_id)

    def list(self, *, query: str | None = None) -> list[dict[str, Any]]:
        """Pinned first, then most recently updated. `query` matches the
        name (case-insensitive substring)."""
        sql = "SELECT * FROM test_scenarios"
        params: list[Any] = []
        if query:
            escaped = query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
            sql += " WHERE name LIKE ? ESCAPE '\\' COLLATE NOCASE"
            params.append(f"%{escaped}%")
        sql += " ORDER BY is_pinned DESC, updated_at DESC, id;"
        return [_row_to_scenario(r) for r in self._conn.execute(sql, params).fetchall()]

    def using(self, *, module_id: str | None = None, bundle_id: str | None = None) -> list[str]:
        """Ids of scenarios whose stack references a module or bundle — the
        "used in N scenarios" hint in the module editors."""
        key, target = ("module", module_id) if module_id else ("bundle", bundle_id)
        if not target:
            return []
        out: list[str] = []
        for row in self._conn.execute("SELECT id, stack FROM test_scenarios;").fetchall():
            try:
                stack = json.loads(row["stack"])
            except (TypeError, ValueError):
                continue
            if any(isinstance(i, dict) and i.get(key) == target for i in stack):
                out.append(row["id"])
        return out


# ── AI assistant chats ─────────────────────────────────────────────────


class ChatNotFound(LookupError):
    """Raised when a requested AI chat id does not exist."""


#: Chats kept; older ones are removed when a new chat starts.
MAX_AI_CHATS = 100


def _row_to_chat(row: sqlite3.Row) -> dict[str, Any]:
    try:
        meta = json.loads(row["meta"] or "{}")
    except ValueError:
        meta = {}
    return {
        "id": row["id"],
        "title": row["title"],
        "snapshot": row["snapshot"],
        "meta": meta if isinstance(meta, dict) else {},
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
        "pinned": _pinned(row),
    }


def _pinned(row: sqlite3.Row) -> bool:
    try:
        return bool(row["pinned"])
    except (IndexError, KeyError):
        return False  # before migration 021


class ChatRepository:
    """The AI assistant's chats (migration 020): one row per chat plus its
    turn log. The log is append-only; `append` writes a whole turn and the
    chat's meta in one transaction, so a turn that fails leaves nothing
    half-written. Pure DB — engine-isolated."""

    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def create(self, *, title: str = "", snapshot: str = "",
               meta: dict[str, Any] | None = None) -> dict[str, Any]:
        cid = secrets.token_hex(_ID_HEX_LEN // 2)
        while self._conn.execute("SELECT 1 FROM ai_chats WHERE id = ?;", (cid,)).fetchone():
            cid = secrets.token_hex(_ID_HEX_LEN // 2)
        now = _now()
        with self._conn:
            self._conn.execute(
                "INSERT INTO ai_chats(id, title, snapshot, meta, created_at, updated_at) "
                "VALUES (?, ?, ?, ?, ?, ?);",
                (cid, title, snapshot, json.dumps(meta or {}, sort_keys=True), now, now),
            )
            # The newest MAX_AI_CHATS unpinned chats stay; pinned ones always do.
            old = [r[0] for r in self._conn.execute(
                "SELECT id FROM ai_chats WHERE " + self._unpinned()
                + " ORDER BY updated_at DESC, id LIMIT -1 OFFSET ?;",
                (MAX_AI_CHATS,),
            ).fetchall()]
            for chat_id in old:
                self._conn.execute("DELETE FROM ai_chat_messages WHERE chat_id = ?;", (chat_id,))
                self._conn.execute("DELETE FROM ai_chats WHERE id = ?;", (chat_id,))
        return self.get(cid)

    def _has_pins(self) -> bool:
        cols = self._conn.execute("PRAGMA table_info(ai_chats);").fetchall()
        return any(c[1] == "pinned" for c in cols)

    def _unpinned(self) -> str:
        return "pinned = 0" if self._has_pins() else "1 = 1"

    def list(self, query: str = "") -> list[dict[str, Any]]:
        """Every chat, pinned first, then newest: id, title, pinned, turns
        (user messages), created_at, updated_at, and how many of its changes
        still wait (`waiting`) or are in the library (`applied`). `query`
        keeps chats whose title, or a message the user sent or saw, contains
        it."""
        pinned = "c.pinned" if self._has_pins() else "0"
        sql = (f"SELECT c.id, c.title, c.created_at, c.updated_at, {pinned} AS pinned, "
               "(SELECT COUNT(*) FROM ai_chat_messages m WHERE m.chat_id = c.id "
               "AND m.body LIKE '%\"kind\": \"user\"%') AS turns FROM ai_chats c")
        args: list[Any] = []
        q = (query or "").strip()[:100]
        if q:
            like = "%" + q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
            sql += (" WHERE c.title LIKE ? ESCAPE '\\' OR EXISTS (SELECT 1 FROM ai_chat_messages m "
                    "WHERE m.chat_id = c.id AND CASE json_extract(m.body, '$.kind') "
                    "WHEN 'user' THEN json_extract(m.body, '$.text') "
                    "WHEN 'shown' THEN json_extract(m.body, '$.view.message') END "
                    "LIKE ? ESCAPE '\\')")
            args += [like, like]
        sql += f" ORDER BY {pinned} DESC, c.updated_at DESC, c.id;"
        rows = self._conn.execute(sql, args).fetchall()
        changes = self._changes()
        return [{"id": r["id"], "title": r["title"], "pinned": bool(r["pinned"]),
                 "turns": int(r["turns"]), "created_at": r["created_at"],
                 "updated_at": r["updated_at"],
                 "waiting": changes.get(r["id"], (0, 0))[0],
                 "applied": changes.get(r["id"], (0, 0))[1]}
                for r in rows]

    def _changes(self) -> dict[str, tuple[int, int]]:
        """Per chat, its change cards that wait for an answer and those that
        were applied (links the chat offered to open are no change)."""
        cards = self._conn.execute(
            "SELECT m.chat_id, json_extract(p.value, '$.pid') AS pid "
            "FROM ai_chat_messages m, json_each(CASE WHEN json_valid(m.body) "
            "THEN m.body ELSE '{}' END, '$.view.proposals') p "
            "WHERE m.body LIKE '%\"kind\": \"shown\"%' "
            "AND json_extract(p.value, '$.op.op') != 'open';").fetchall()
        if not cards:
            return {}
        known: dict[str, dict[str, str]] = {}
        for r in self._conn.execute("SELECT id, meta FROM ai_chats;"):
            try:
                meta = json.loads(r["meta"] or "{}")
            except ValueError:
                meta = {}
            known[r["id"]] = {pid: str(st.get("status") or "")
                              for src in ("proposals", "shown_status")
                              for pid, st in (meta.get(src) or {}).items() if isinstance(st, dict)}
        out: dict[str, tuple[int, int]] = {}
        for r in cards:
            status = known.get(r["chat_id"], {}).get(r["pid"], "")
            waiting, applied = out.get(r["chat_id"], (0, 0))
            if status in ("applied", "editor"):
                applied += 1
            elif status not in ("dismissed", "opened", "replaced"):
                waiting += 1
            out[r["chat_id"]] = (waiting, applied)
        return out

    def update(self, chat_id: str, *, title: str | None = None,
               pinned: bool | None = None) -> dict[str, Any]:
        """Rename or (un)pin. Neither counts as activity: `updated_at`
        stays, so the chat doesn't jump to the top of the list."""
        sets: list[str] = []
        args: list[Any] = []
        if title is not None:
            sets.append("title = ?")
            args.append(title)
        if pinned is not None and self._has_pins():
            sets.append("pinned = ?")
            args.append(1 if pinned else 0)
        if sets:
            with self._conn:
                cur = self._conn.execute(
                    f"UPDATE ai_chats SET {', '.join(sets)} WHERE id = ?;", (*args, chat_id))
            if cur.rowcount == 0:
                raise ChatNotFound(chat_id)
        return self.get(chat_id)

    def truncate(self, chat_id: str, keep: int, *, meta: dict[str, Any]) -> None:
        """Keep the first `keep` entries of the log (dropping a turn to run
        it again) and store the new meta."""
        seqs = [r[0] for r in self._conn.execute(
            "SELECT seq FROM ai_chat_messages WHERE chat_id = ? ORDER BY seq;", (chat_id,))]
        with self._conn:
            if keep < len(seqs):
                self._conn.execute(
                    "DELETE FROM ai_chat_messages WHERE chat_id = ? AND seq >= ?;",
                    (chat_id, seqs[max(0, keep)]))
            cur = self._conn.execute("UPDATE ai_chats SET meta = ? WHERE id = ?;",
                                     (json.dumps(meta, sort_keys=True), chat_id))
        if cur.rowcount == 0:
            raise ChatNotFound(chat_id)

    def drop(self, chat_id: str, start: int, end: int, *, meta: dict[str, Any]) -> None:
        """Delete entries `start` to `end` (not included) of the log, the
        user's Delete this turn, and store the new meta. The entries after
        them keep their order."""
        seqs = [r[0] for r in self._conn.execute(
            "SELECT seq FROM ai_chat_messages WHERE chat_id = ? ORDER BY seq;", (chat_id,))]
        gone = seqs[max(0, start):max(0, end)]
        with self._conn:
            for seq in gone:
                self._conn.execute(
                    "DELETE FROM ai_chat_messages WHERE chat_id = ? AND seq = ?;", (chat_id, seq))
            cur = self._conn.execute("UPDATE ai_chats SET meta = ? WHERE id = ?;",
                                     (json.dumps(meta, sort_keys=True), chat_id))
        if cur.rowcount == 0:
            raise ChatNotFound(chat_id)

    def get(self, chat_id: str) -> dict[str, Any]:
        row = self._conn.execute("SELECT * FROM ai_chats WHERE id = ?;", (chat_id,)).fetchone()
        if row is None:
            raise ChatNotFound(chat_id)
        return _row_to_chat(row)

    def messages(self, chat_id: str) -> list[dict[str, Any]]:
        rows = self._conn.execute(
            "SELECT body FROM ai_chat_messages WHERE chat_id = ? ORDER BY seq;", (chat_id,),
        ).fetchall()
        out: list[dict[str, Any]] = []
        for r in rows:
            try:
                body = json.loads(r["body"])
            except ValueError:
                continue
            if isinstance(body, dict):
                out.append(body)
        return out

    def append(self, chat_id: str, entries: list[dict[str, Any]], *,
               meta: dict[str, Any], title: str | None = None) -> None:
        """Add a turn's entries after the last one and store the new meta."""
        now = _now()
        with self._conn:
            row = self._conn.execute(
                "SELECT COALESCE(MAX(seq), -1) FROM ai_chat_messages WHERE chat_id = ?;",
                (chat_id,),
            ).fetchone()
            seq = int(row[0]) + 1
            for i, entry in enumerate(entries):
                self._conn.execute(
                    "INSERT INTO ai_chat_messages(chat_id, seq, body, created_at) "
                    "VALUES (?, ?, ?, ?);",
                    (chat_id, seq + i, json.dumps(entry, ensure_ascii=False, sort_keys=True),
                     now),
                )
            cur = self._conn.execute(
                "UPDATE ai_chats SET meta = ?, updated_at = ?"
                + (", title = ?" if title is not None else "") + " WHERE id = ?;",
                (json.dumps(meta, sort_keys=True), now,
                 *((title,) if title is not None else ()), chat_id),
            )
            if cur.rowcount == 0:
                raise ChatNotFound(chat_id)

    def set_meta(self, chat_id: str, meta: dict[str, Any]) -> None:
        with self._conn:
            cur = self._conn.execute(
                "UPDATE ai_chats SET meta = ? WHERE id = ?;",
                (json.dumps(meta, sort_keys=True), chat_id),
            )
        if cur.rowcount == 0:
            raise ChatNotFound(chat_id)

    def delete(self, chat_id: str) -> None:
        with self._conn:
            self._conn.execute("DELETE FROM ai_chat_messages WHERE chat_id = ?;", (chat_id,))
            cur = self._conn.execute("DELETE FROM ai_chats WHERE id = ?;", (chat_id,))
        if cur.rowcount == 0:
            raise ChatNotFound(chat_id)


class SavedRequestRepository:
    """The AI assistant's saved requests (migration 025), by name."""

    def __init__(self, conn: sqlite3.Connection) -> None:
        self._conn = conn

    def list(self) -> list[dict[str, Any]]:
        return [dict(r) for r in self._conn.execute(
            "SELECT id, name, text, updated_at FROM ai_requests ORDER BY name;").fetchall()]

    def save(self, request_id: str | None, name: str, text: str) -> dict[str, Any] | None:
        """Add a request, or change the one with that id. None when another
        one has the name."""
        now = _now()
        rid = request_id or secrets.token_hex(_ID_HEX_LEN // 2)
        try:
            with self._conn:
                self._conn.execute(
                    "INSERT INTO ai_requests(id, name, text, created_at, updated_at) "
                    "VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET "
                    "name = excluded.name, text = excluded.text, updated_at = excluded.updated_at;",
                    (rid, name, text, now, now))
        except sqlite3.IntegrityError:
            return None
        return {"id": rid, "name": name, "text": text, "updated_at": now}

    def delete(self, request_id: str) -> None:
        with self._conn:
            self._conn.execute("DELETE FROM ai_requests WHERE id = ?;", (request_id,))

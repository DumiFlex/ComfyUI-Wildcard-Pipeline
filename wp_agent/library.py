"""The user's WP library for agents: search, read, who writes and reads each var.

Reads go through a read-only SQLite connection; only :func:`write_module` and
:func:`write_bundle` write, and the MCP server calls them only while writing
is allowed. Ids are always made here (the repositories' own generator),
never by the model.
"""

from __future__ import annotations

import json
import os
import sqlite3
from pathlib import Path
from typing import Any

KINDS = ("wildcard", "fixed_values", "combine", "derivation", "constraint")


class LibraryError(ValueError):
    """The library can't be found, or the request names something not in it."""


def db_path(path: str | os.PathLike[str] | None = None) -> Path:
    if path:
        return Path(path)
    from engine.db.connection import resolve_db_path

    return resolve_db_path()


def connect(
    path: str | os.PathLike[str] | None = None, *, write: bool = False
) -> sqlite3.Connection:
    """A connection to the library. Read-only unless ``write``."""
    p = db_path(path)
    if not p.is_file():
        raise LibraryError(
            f"No WP library at {p}. Pass the path of library.db (ComfyUI user folder, "
            "wildcard-pipeline/), or set WP_DB_PATH."
        )
    if write:
        from engine.db.connection import get_connection

        return get_connection(p)
    conn = sqlite3.connect(f"file:{p}?mode=ro", uri=True)
    conn.row_factory = sqlite3.Row
    return conn


# ── what a module writes and reads ───────────────────────────────────────


def module_writes(m: dict[str, Any]) -> list[str]:
    from engine.health import _module_sets

    return sorted(_module_sets(m))


def module_reads(m: dict[str, Any]) -> list[str]:
    from engine.health import _module_reads

    return sorted(_module_reads(m) - set(module_writes(m)))


def constraint_ends(m: dict[str, Any]) -> tuple[str, str]:
    """A constraint's (source wildcard id, target wildcard id)."""
    p = m.get("payload") if isinstance(m.get("payload"), dict) else {}
    return str(p.get("source_wildcard_id") or ""), str(p.get("target_wildcard_id") or "")


def _option_preview(p: dict[str, Any], n: int = 6) -> list[str]:
    opts = [o for o in p.get("options") or [] if isinstance(o, dict) and not o.get("is_null")]
    out = [str(o.get("value") or "")[:60] for o in opts[:n]]
    if len(opts) > n:
        out.append(f"… {len(opts) - n} more")
    return out


def summary(
    row: dict[str, Any], kind: str, *, names: dict[str, str] | None = None
) -> dict[str, Any]:
    """A short, readable view of a module or bundle row."""
    names = names or {}
    out: dict[str, Any] = {"id": row["id"], "kind": kind, "name": row.get("name", "")}
    if row.get("description"):
        out["description"] = str(row["description"])[:200]
    if kind == "bundle":
        children = row.get("children") or []
        out["children"] = [
            {
                "kind": c.get("type"),
                "name": (c.get("meta") or {}).get("name")
                or c.get("name")
                or names.get(str(c.get("id")), ""),
                "id": c.get("id"),
            }
            for c in children
            if isinstance(c, dict)
        ]
        return out
    m = {"type": kind, "payload": row.get("payload") or {}}
    out["writes"] = module_writes(m)
    out["reads"] = module_reads(m)
    p = m["payload"]
    if kind == "wildcard":
        out["options"] = _option_preview(p)
    elif kind == "constraint":
        src, tgt = constraint_ends(m)
        out["source"] = f"{names.get(src, '?')} ({src})"
        out["target"] = f"{names.get(tgt, '?')} ({tgt})"
    return out


class Library:
    """Read access to one library DB."""

    def __init__(self, path: str | os.PathLike[str] | None = None):
        self.path = db_path(path)
        self._conn = connect(self.path)

    def close(self) -> None:
        self._conn.close()

    def _modules(self) -> list[dict[str, Any]]:
        rows = self._conn.execute(
            "SELECT id, type, name, description, payload FROM modules ORDER BY name"
        ).fetchall()
        return [
            {
                "id": r["id"],
                "type": r["type"],
                "name": r["name"],
                "description": r["description"] or "",
                "payload": json.loads(r["payload"] or "{}"),
            }
            for r in rows
        ]

    def _bundles(self) -> list[dict[str, Any]]:
        rows = self._conn.execute(
            "SELECT id, name, description, children FROM bundles ORDER BY name"
        ).fetchall()
        return [
            {
                "id": r["id"],
                "name": r["name"],
                "description": r["description"] or "",
                "children": json.loads(r["children"] or "[]"),
            }
            for r in rows
        ]

    def names(self) -> dict[str, str]:
        out = {m["id"]: m["name"] for m in self._modules()}
        out.update({b["id"]: b["name"] for b in self._bundles()})
        return out

    def ids(self) -> list[str]:
        return list(self.names())

    def search(self, query: str = "", kind: str | None = None, limit: int = 30) -> dict[str, Any]:
        q = query.strip().lower()
        names = self.names()
        items: list[dict[str, Any]] = []
        for m in self._modules():
            if kind and kind not in (m["type"], "module"):
                continue
            hay = " ".join([m["name"], m["description"], " ".join(module_writes(m))]).lower()
            if q and q not in hay:
                continue
            items.append(summary(m, m["type"], names=names))
        if kind in (None, "bundle"):
            for b in self._bundles():
                if q and q not in (b["name"] + " " + b["description"]).lower():
                    continue
                items.append(summary(b, "bundle", names=names))
        total = len(items)
        return {"total": total, "shown": min(total, limit), "items": items[:limit]}

    def read(self, item_id: str, *, full: bool = False) -> dict[str, Any]:
        names = self.names()
        for m in self._modules():
            if m["id"] == item_id:
                out = summary(m, m["type"], names=names)
                if full:
                    out["payload"] = m["payload"]
                return out
        for b in self._bundles():
            if b["id"] == item_id:
                out = summary(b, "bundle", names=names)
                if full:
                    out["children_full"] = b["children"]
                return out
        raise LibraryError(
            f"No module or bundle with id {item_id!r}. Find ids with wp_library search."
        )

    def module(self, item_id: str) -> dict[str, Any] | None:
        """The library row (with ``payload_hash``) for a module id, or None."""
        from engine.db.repositories import ModuleRepository

        try:
            return ModuleRepository(self._conn).get(item_id)
        except LookupError:
            return None

    def bundle(self, item_id: str) -> dict[str, Any] | None:
        """A bundle with its sub-bundle references expanded (as the canvas inserts it)."""
        from engine.db.repositories import BundleRepository

        repo = BundleRepository(self._conn)
        try:
            row = repo.get(item_id)
        except LookupError:
            return None
        from wp_api.bundles import _expand_bundle_children

        row["children"] = _expand_bundle_children(row.get("children") or [], repo)
        return row

    def vars(self, name: str | None = None) -> dict[str, Any]:
        """Each `$var` → the modules that write it and the ones that read it."""
        table: dict[str, dict[str, list[str]]] = {}
        for m in self._modules():
            label = f"{m['name']} ({m['type']}, {m['id']})"
            for v in module_writes(m):
                table.setdefault(v, {"writers": [], "readers": []})["writers"].append(label)
            for v in module_reads(m):
                table.setdefault(v, {"writers": [], "readers": []})["readers"].append(label)
        if name:
            key = name.lstrip("$")
            if key not in table:
                raise LibraryError(f"No library module writes or reads ${key}.")
            return {key: table[key]}
        return dict(sorted(table.items()))


# ── writes (only while allowed) ──────────────────────────────────────────


def write_module(
    path: str | os.PathLike[str] | None,
    *,
    kind: str,
    name: str,
    payload: dict[str, Any],
    description: str = "",
    item_id: str | None = None,
    tags: list[str] | None = None,
) -> dict[str, Any]:
    """Create (no ``item_id``) or update a library module after the engine's check."""
    if kind not in KINDS:
        raise LibraryError(f"kind must be one of {', '.join(KINDS)}")
    import engine.modules  # noqa: F401  (registers the handlers)
    from engine.db.repositories import ModuleRepository
    from engine.modules.dispatcher import get_handler

    try:
        get_handler(kind).validate_payload(payload)
    except (ValueError, TypeError, KeyError) as exc:
        raise LibraryError(f"The engine refuses this {kind} payload: {exc}") from exc
    conn = connect(path, write=True)
    try:
        repo = ModuleRepository(conn)
        if item_id:
            current = repo.get(item_id)
            if current["type"] != kind:
                raise LibraryError(f"{item_id} is a {current['type']}, not a {kind}.")
            row = repo.update(
                item_id,
                name=name,
                description=description or current["description"],
                payload=payload,
            )
        else:
            row = repo.create(
                type=kind,
                name=name,
                description=description,
                category_id=None,
                tags=tags or [],
                payload=payload,
            )
    finally:
        conn.close()
    return {
        "id": row["id"],
        "kind": kind,
        "name": row["name"],
        "writes": module_writes({"type": kind, "payload": row["payload"]}),
    }


def write_bundle(
    path: str | os.PathLike[str] | None,
    *,
    name: str,
    children: list[str],
    description: str = "",
    item_id: str | None = None,
) -> dict[str, Any]:
    """Create or update a bundle from library ids (modules, or one level of bundles)."""
    from engine.db.repositories import BundleRepository, ModuleRepository

    conn = connect(path, write=True)
    try:
        mods, bundles = ModuleRepository(conn), BundleRepository(conn)
        built: list[dict[str, Any]] = []
        for cid in children:
            try:
                m = mods.get(cid)
            except LookupError:
                m = None
            if m is not None:
                built.append(
                    {
                        "id": m["id"],
                        "type": m["type"],
                        "enabled": True,
                        "meta": {"name": m["name"], "library_name": m["name"]},
                        "entries": [],
                        "payload": m["payload"],
                    }
                )
                continue
            try:
                b = bundles.get(cid)
            except LookupError:
                raise LibraryError(f"{cid!r} is not a module or bundle in the library.") from None
            if any(
                isinstance(c, dict) and c.get("type") == "bundle" for c in b.get("children") or []
            ):
                raise LibraryError(
                    f"Bundle {b['name']!r} has sub-bundles itself: bundles nest one level only."
                )
            built.append({"id": b["id"], "type": "bundle", "name": b["name"]})
        if item_id:
            row = bundles.update(item_id, name=name, description=description, children=built)
        else:
            row = bundles.create(name=name, description=description, children=built)
    finally:
        conn.close()
    return {"id": row["id"], "kind": "bundle", "name": row["name"], "children": len(built)}

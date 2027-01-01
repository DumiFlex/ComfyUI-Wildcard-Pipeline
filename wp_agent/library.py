"""The user's WP library for agents: search, read, who writes and reads each var.

Reads go through a read-only SQLite connection; only :func:`create_module`,
:func:`create_bundle` and `library_edit.apply` write, and the MCP server calls
them only while writing is allowed. Ids are always made here (the repositories' own generator),
never by the model.
"""

from __future__ import annotations

import json
import os
import re
import sqlite3
from collections.abc import Iterator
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


#: How much a place counts for a search: a name most, text inside least.
NAME, VARS, TAGS, ABOUT, INSIDE = 9, 6, 4, 3, 1


def _places(kind: str, row: dict[str, Any], names: dict[str, str]) -> list[tuple[int, str, str]]:
    """Where a search looks in an item: (how much it counts, text, what it is)."""
    out = [(NAME, str(row.get("name") or ""), "name")]
    if kind != "bundle":
        out.append((VARS, " ".join(module_writes({"type": kind, "payload": row["payload"]})),
                    "sets"))
    out.append((TAGS, " ".join(map(str, row.get("tags") or [])), "library tags"))
    out.append((ABOUT, str(row.get("description") or ""), "description"))
    if kind == "bundle":
        out += [(INSIDE, str((c.get("meta") or {}).get("name") or c.get("name")
                             or names.get(str(c.get("id")), "")), "holds")
                for c in row.get("children") or [] if isinstance(c, dict)]
        return out
    return out + [(INSIDE, text, what) for text, what in _inside(row["payload"], names)]


#: What the text in a payload's field is, for a person.
_WHAT = {
    "value": "value", "negative": "negative", "template": "template",
    "sub_categories": "option tags", "source_value": "rule for", "target_value": "rule for",
    "source_wildcard_id": "source", "target_wildcard_id": "target", "matrix": "rule for tag",
}


def _inside(v: Any, names: dict[str, str], key: str = "") -> Iterator[tuple[str, str]]:
    """Every text of a payload worth finding, with what it is."""
    if isinstance(v, str):
        if key in _WHAT and v.strip():
            yield names.get(v, v), _WHAT[key]
    elif isinstance(v, list):
        for x in v:
            yield from _inside(x, names, key)
    elif isinstance(v, dict):
        for k, x in v.items():
            if k == "history":
                continue
            if key == "matrix":
                yield str(k), _WHAT[key]
                if isinstance(x, dict):
                    yield from ((str(t), _WHAT[key]) for t in x)
            else:
                yield from _inside(x, names, k)


def _cut_around(text: str, word: str, size: int = 80) -> str:
    i = max(0, text.lower().find(word) - 30)
    return ("…" if i else "") + text[i:i + size] + ("…" if i + size < len(text) else "")


class Library:
    """Read access to one library DB."""

    def __init__(self, path: str | os.PathLike[str] | None = None):
        self.path = db_path(path)
        self._conn = connect(self.path)

    @property
    def conn(self) -> sqlite3.Connection:
        return self._conn

    def close(self) -> None:
        self._conn.close()

    def _modules(self) -> list[dict[str, Any]]:
        rows = self._conn.execute(
            "SELECT id, type, name, description, payload, tags FROM modules ORDER BY name"
        ).fetchall()
        return [
            {
                "id": r["id"],
                "type": r["type"],
                "name": r["name"],
                "description": r["description"] or "",
                "payload": json.loads(r["payload"] or "{}"),
                "tags": json.loads(r["tags"] or "[]"),
            }
            for r in rows
        ]

    def _bundles(self) -> list[dict[str, Any]]:
        rows = self._conn.execute(
            "SELECT id, name, description, children, tags FROM bundles ORDER BY name"
        ).fetchall()
        return [
            {
                "id": r["id"],
                "name": r["name"],
                "description": r["description"] or "",
                "children": json.loads(r["children"] or "[]"),
                "tags": json.loads(r["tags"] or "[]"),
            }
            for r in rows
        ]

    def names(self) -> dict[str, str]:
        out = {m["id"]: m["name"] for m in self._modules()}
        out.update({b["id"]: b["name"] for b in self._bundles()})
        return out

    def wildcards(self) -> dict[str, str]:
        from wp_agent.library_edit import wildcards

        return wildcards(self._conn)

    def ids(self) -> list[str]:
        return list(self.names())

    def search(self, query: str = "", kind: str | None = None, limit: int = 30) -> dict[str, Any]:
        """Items holding every word, in any order, anywhere: names first, then
        variables and tags, then what is inside. When none holds them all, the ones
        that hold the most."""
        words = [w.lstrip("$") for w in re.findall(r"[^\s,;]+", query.lower())]
        words = [w for w in words if w]
        names = self.names()
        rows = [(m["type"], m) for m in self._modules() if kind in (None, "module", m["type"])]
        if kind in (None, "bundle"):
            rows += [("bundle", b) for b in self._bundles()]
        found: list[tuple[int, int, dict[str, Any]]] = []
        for k, row in rows:
            places = _places(k, row, names)
            held, score, inside = 0, 0, []
            for w in words:
                at = next((p for p in places if w in p[1].lower()), None)
                if at is None:
                    continue
                held += 1
                score += at[0] * 2 + (at[0] > INSIDE and w in re.split(r"\W+", at[1].lower()))
                if at[0] <= INSIDE:
                    inside.append(f"{at[2]}: {_cut_around(at[1], w)}")
            if words and not held:
                continue
            item = summary(row, k, names=names)
            if inside:
                item["found_in"] = list(dict.fromkeys(inside))[:3]
            found.append((held, score, item))
        most = max((f[0] for f in found), default=0)
        items = [f[2] for f in sorted(
            (f for f in found if f[0] == most), key=lambda f: -f[1])]
        out: dict[str, Any] = {"total": len(items), "shown": min(len(items), limit)}
        if items and most < len(words):
            out["note"] = f"Nothing holds every word; these hold {most} of {len(words)}."
        return {**out, "items": items[:limit]}

    def health(self) -> dict[str, Any]:
        """What is wrong or untidy in the library, as the Library health page
        lists it, without what the user chose to ignore."""
        from engine import health
        from engine.db.repositories import (
            BundleRepository,
            CategoryRepository,
            ModuleRepository,
            TemplateRepository,
        )
        from wp_api.health import _newer_format_ids, ignored_findings

        c = self._conn
        ignored = set(ignored_findings(c))
        findings = [f for f in health.scan_library(
            ModuleRepository(c).list(), BundleRepository(c).list(), TemplateRepository(c).list(),
            CategoryRepository(c).list(), newer_format_ids=_newer_format_ids(c),
        ) if f["key"] not in ignored]
        groups: dict[str, list[dict[str, Any]]] = {}
        for f in findings:
            groups.setdefault(f["check"], []).append(f)
        order = [health.PROBLEM, health.WARNING, health.TIDY]
        checks = [
            {"check": k, "severity": health.CHECKS[k][0], "title": health.CHECKS[k][1],
             "count": len(v),
             "items": [{"kind": f["item"]["type"], "name": f["item"]["name"],
                        "id": f["item"]["id"], "detail": f["detail"]} for f in v[:8]]}
            for k, v in sorted(groups.items(), key=lambda g: (
                order.index(health.CHECKS[g[0]][0]), list(health.CHECKS).index(g[0])))]
        return {
            "summary": f"{len(findings)} findings." if findings else "Nothing to fix.",
            "checks": checks,
            "note": ("unused and unread_variable don't see open or saved workflows, so they are no "
                     "reason to delete anything. Ask the user before changing what they didn't ask "
                     "about."),
        }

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


# ── new items (only while allowed; changes go through `library_edit`) ────


def create_module(
    conn: sqlite3.Connection,
    *,
    kind: str,
    name: str,
    payload: dict[str, Any],
    description: str = "",
    item_id: str | None = None,
) -> dict[str, Any]:
    """Add a module to ``conn``'s library after the engine's check.
    ``item_id`` is for a test's copy only: the library makes its own."""
    if kind not in KINDS:
        raise LibraryError(f"kind must be one of {', '.join(KINDS)}")
    from engine.db.repositories import ModuleRepository

    check_payload(kind, payload)
    row = ModuleRepository(conn).create(
        type=kind,
        name=name,
        description=description,
        category_id=None,
        tags=[],
        payload=payload,
        id=item_id,
    )
    return {
        "id": row["id"],
        "kind": kind,
        "name": row["name"],
        "writes": module_writes({"type": kind, "payload": row["payload"]}),
    }


def check_payload(kind: str, payload: dict[str, Any]) -> None:
    import engine.modules  # noqa: F401  (registers the handlers)
    from engine.modules.dispatcher import get_handler

    try:
        get_handler(kind).validate_payload(payload)
    except (ValueError, TypeError, KeyError) as exc:
        raise LibraryError(f"The engine refuses this {kind} payload: {exc}") from exc


def create_bundle(
    conn: sqlite3.Connection, *, name: str, children: list[str], description: str = ""
) -> dict[str, Any]:
    """Add a bundle of library ids (modules, or one level of bundles)."""
    from engine.db.repositories import BundleRepository
    from wp_agent.library_edit import build_children

    built = build_children(conn, children)
    row = BundleRepository(conn).create(name=name, description=description, children=built)
    return {"id": row["id"], "kind": "bundle", "name": row["name"], "children": len(built)}

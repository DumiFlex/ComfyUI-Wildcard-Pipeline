"""Changes to library items in two steps: what would change, then the save.

A saved item has no other copy, so an update is first only worked out:
:func:`plan_module` / :func:`plan_bundle` say what changes, which bundles
carry it along and what elsewhere stops fitting, and write nothing.
:func:`apply` saves that exact plan, refused once the item was saved by
someone else in between. It does what the manager's own save does: the version
before goes into the item's Version history, bundles holding the module get
the new one, refs follow a renamed wildcard. ``wp_test`` runs the same
``apply`` on a copy in memory, so a test shows what the save will give.
"""
from __future__ import annotations

import copy
import hashlib
import json
import re
import sqlite3
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any

from wp_agent import changes, parts
from wp_agent import edit as E
from wp_agent.edit import EditError
from wp_agent.library import LibraryError

#: The manager's own limits (`src/manager/utils/history.ts`).
HISTORY_MAX, HISTORY_MIN, HISTORY_SIZE = 10, 3, 60_000
_REF = re.compile(r"@\{([^{}#:]+)((?:[#:][^{}]*)?)\}")
_HEX8 = re.compile(r"^[0-9a-f]{8}$")


@dataclass
class Plan:
    """A worked-out change: what to save over which version of the item."""

    table: str  # "module" | "bundle"
    id: str
    kind: str
    stamp: tuple[Any, ...]
    name: str
    description: str
    #: The new payload, or None to keep the saved one.
    payload: dict[str, Any] | None = None
    children: list[dict[str, Any]] | None = None
    lines: list[str] = field(default_factory=list)


def _stamp(row: dict[str, Any]) -> tuple[Any, ...]:
    return (row.get("version"), row.get("updated_at"))


# ── names instead of ids ─────────────────────────────────────────────────


def wildcards(conn: sqlite3.Connection) -> dict[str, str]:
    """id → name of every wildcard."""
    return {r["id"]: r["name"] for r in conn.execute(
        "SELECT id, name FROM modules WHERE type = 'wildcard'")}


def _wildcard_id(ref: str, known: dict[str, str], where: str) -> str:
    if ref in known or _HEX8.match(ref):
        return ref  # an id, maybe of something not in the library: the checks say so
    low = ref.strip().lower()
    hits = [i for i, n in known.items() if n.strip().lower() == low]
    if len(hits) == 1:
        return hits[0]
    if hits:
        raise EditError(f"{where}: {len(hits)} wildcards are called {ref!r}; use an id: "
                        f"{', '.join(hits)}.")
    raise EditError(f"{where}: no wildcard {ref!r} (by id or name). Find it with wp_library "
                    "search kind=wildcard.")


def name_ids(kind: str, payload: dict[str, Any], known: dict[str, str]) -> None:
    """Turn wildcard names into ids: a constraint's two ends and every
    ``@{Name}``. A module tested before it is saved has no id to write."""
    if kind == "constraint":
        for end in ("source_wildcard_id", "target_wildcard_id"):
            if isinstance(payload.get(end), str) and payload[end]:
                payload[end] = _wildcard_id(payload[end], known, end)

    def one(m: re.Match[str]) -> str:
        ref, rest = m.group(1).strip(), m.group(2)
        if _HEX8.match(ref):
            return m.group(0)
        wid = _wildcard_id(ref, known, m.group(0))
        return f"@{{{wid}{rest if rest.startswith('#') else f'#{known[wid]}{rest}'}}}"

    def walk(v: Any) -> Any:
        if isinstance(v, str):
            return _REF.sub(one, v) if "@{" in v else v
        if isinstance(v, list):
            return [walk(x) for x in v]
        if isinstance(v, dict):
            return {k: x if k == "history" else walk(x) for k, x in v.items()}
        return v

    if kind in ("wildcard", "combine", "derivation"):
        new = walk(payload)
        payload.clear()
        payload.update(new)


def check_name(kind: str, name: str) -> None:
    from wp_api._validators import validate_wildcard_name

    bad = validate_wildcard_name(name) if kind == "wildcard" else None
    if bad:
        raise LibraryError(bad)


# ── what a change touches ────────────────────────────────────────────────


def _modules(conn: sqlite3.Connection) -> list[dict[str, Any]]:
    return [{"id": r["id"], "type": r["type"], "name": r["name"],
             "payload": json.loads(r["payload"] or "{}")}
            for r in conn.execute("SELECT id, type, name, payload FROM modules ORDER BY name")]


def _texts(kind: str, payload: dict[str, Any]) -> set[str]:
    return {str(o.get("value")) for o in payload.get("options") or []
            if isinstance(o, dict) and o.get("value")} if kind == "wildcard" else set()


def _names_text(m: dict[str, Any], texts: set[str]) -> set[str]:
    """Which of these option texts a rule names exactly."""
    found: set[str] = set()

    def walk(v: Any) -> None:
        if isinstance(v, dict):
            for k, x in v.items():
                if k == "history":
                    continue
                if k in ("source_value", "target_value", "source", "target") and x in texts \
                        and isinstance(x, str):
                    found.add(x)
                if k == "condition" and isinstance(x, dict) and isinstance(x.get("value"), str) \
                        and x["value"] in texts:
                    found.add(x["value"])
                walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)

    walk(m["payload"])
    return found


def _effects(conn: sqlite3.Connection, mid: str, kind: str, old: dict[str, Any],
             new: dict[str, Any]) -> list[str]:
    """What elsewhere in the library stops fitting."""
    from wp_agent.library import module_reads, module_writes

    out: list[str] = []
    others = [m for m in _modules(conn) if m["id"] != mid]
    lost = set(module_writes({"type": kind, "payload": old})) - set(
        module_writes({"type": kind, "payload": new}))
    still = {v for m in others for v in module_writes(m)}
    for v in sorted(lost):
        readers = [m["name"] for m in others if v in module_reads(m)]
        if readers:
            out.append(f"It no longer writes ${v}, which {', '.join(readers[:6])} read(s)"
                       + ("." if v in still else "; nothing else in the library writes it."))
    if kind == "constraint":
        was, now = ({"payload": p} for p in (old, new))
        out += [f"{tag} no longer has an 'only', so every tag it kept out can roll again."
                for tag in parts.source_tags(was)
                if parts.has_only(was, tag) and not parts.has_only(now, tag)]
    if kind != "wildcard":
        return out
    gone = _texts(kind, old) - _texts(kind, new)
    old_tags, new_tags = (set(parts._tags(p)[0]) for p in (old, new))
    for m in others:
        named = _names_text(m, gone) if m["type"] in ("constraint", "derivation") else set()
        if m["type"] == "constraint":
            p = m["payload"]
            matrix = p.get("matrix") if isinstance(p.get("matrix"), dict) else {}
            src, tgt = (p.get(f"{e}_wildcard_id") == mid for e in ("source", "target"))
            if not (src or tgt):
                continue
            used = {t for t in matrix if src} | {
                t for row in matrix.values() if tgt and isinstance(row, dict) for t in row}
            tags = (old_tags - new_tags) & used
            if tags:
                out.append(f"{m['name']} has rules for the tag(s) {', '.join(sorted(tags))}, "
                           "which no option has any more.")
        if named:
            out.append(f"{m['name']} still names {', '.join(sorted(map(repr, named)))}.")
    return out


def _holding(conn: sqlite3.Connection, mid: str) -> list[str]:
    return [r["name"] for r in conn.execute("SELECT name, children FROM bundles ORDER BY name")
            if any(isinstance(c, dict) and c.get("id") == mid
                   for c in json.loads(r["children"] or "[]"))]


# ── planning ─────────────────────────────────────────────────────────────


def _edited(conn: sqlite3.Connection, row: dict[str, Any], edits: Any) -> dict[str, Any]:
    """The payload with small edits done: ``{path, value|add|remove}`` or a
    constraint's cell ``{source, target, mode, factor?}``."""
    from engine.db.repositories import ModuleRepository

    if isinstance(edits, dict):
        edits = [edits]
    if not isinstance(edits, list) or not edits:
        raise EditError('edits is a list, e.g. [{"path": "options/rain/weight", "value": 2}].')
    payload = copy.deepcopy(row["payload"])
    history = payload.pop("history", None)
    for n, op in enumerate(edits, 1):
        try:
            if not isinstance(op, dict):
                raise EditError("each edit is an object.")
            cell = "source" in op or "target" in op
            allowed = ("source", "target", "mode", "factor") if cell else \
                ("path", "value", "add", "remove")
            extra = [k for k in op if k not in (*allowed, "op")]
            if extra:
                raise EditError(f"no field {', '.join(map(repr, extra))}; it takes "
                                f"{', '.join(allowed)}.")
            if cell:
                if row["type"] != "constraint":
                    raise EditError(f"{row['name']} is a {row['type']}: only a constraint has "
                                    "cells. Use path.")
                if "mode" not in op:
                    raise EditError(f"needs mode: {', '.join(parts.MODES)}, or null for no rule.")
                repo = ModuleRepository(conn)
                ends = [repo.get_many([str(payload.get(f"{e}_wildcard_id") or "")])
                        for e in ("source", "target")]
                src, tgt, mode, factor, _tags, _groups = parts.read_cell(
                    op, *(e[0]["payload"] if e else None for e in ends))
                parts.write_cell(payload, src, tgt, mode, factor)
            else:
                path = parts._path(op.get("path"))
                if path[0] == "payload":
                    path = path[1:] or path
                if path[0] in ("name", "description") and len(path) == 1:
                    raise EditError(f"{path[0]} isn't in the payload: pass it as {path[0]}=.")
                parts._change(payload, op, path)
        except EditError as exc:
            raise EditError(f"edit {n}: {exc} Nothing was changed.") from exc
    if history is not None:
        payload["history"] = history
    return payload


def plan_module(
    conn: sqlite3.Connection, item_id: str, *, kind: str | None = None, name: str = "",
    description: str = "", payload: dict[str, Any] | None = None, edits: Any = None,
    known: dict[str, str] | None = None,
) -> tuple[Plan, dict[str, Any]]:
    """Work out an update. Returns the plan and what to show for it."""
    from engine.db.repositories import ModuleRepository

    found = ModuleRepository(conn).get_many([item_id])
    if not found:
        raise LibraryError(f"No library module {item_id!r}. Find it with wp_library search.")
    row = found[0]
    if kind and row["type"] != kind:
        raise LibraryError(f"{item_id} is a {row['type']}, not a {kind}.")
    kind = str(row["type"])
    if payload is not None and edits is not None:
        raise EditError("Pass payload (all of it) or edits (the parts that change), not both.")
    old = row["payload"]
    new: dict[str, Any] | None = None
    if edits is not None:
        new = _edited(conn, row, edits)
    elif payload is not None:
        new = {k: v for k, v in copy.deepcopy(payload).items() if k != "history"}
        for key in ("options", "values", "rules"):
            changes.keep_ids(old, new, key)
        if "history" in old:
            new["history"] = old["history"]
    if new is not None:
        E.fill_ids(kind, new)
        name_ids(kind, new, known if known is not None else wildcards(conn))
        E._check_payload(kind, new)
    lines = []
    if name and name != row["name"]:
        check_name(kind, name)
        lines.append(f"name: {row['name']!r} → {name!r}")
    if description and description != (row["description"] or ""):
        lines.append(f"description: {row['description'] or ''!r} → {description!r}")
    if new is not None:
        lines += changes.payload(old, new)
        if not changes.payload(old, new):
            new = None
    plan = Plan("module", item_id, kind, _stamp(row), name or row["name"],
                description or row["description"] or "", payload=new, lines=lines)
    shown: dict[str, Any] = {"item": f"{kind} {row['name']!r} ({item_id})",
                             "changes": changes.capped(lines)}
    if new is not None and (off := _effects(conn, item_id, kind, old, new)):
        shown["watch"] = off
    if lines and (held := _holding(conn, item_id)):
        shown["bundles"] = f"{len(held)} bundle(s) hold this module and get the new version " \
            f"too: {', '.join(held[:10])}"
    return plan, shown


def _child(m: dict[str, Any]) -> dict[str, Any]:
    return {"id": m["id"], "type": m["type"], "enabled": True,
            "meta": {"name": m["name"], "library_name": m["name"]}, "entries": [],
            "payload": m["payload"]}


def build_children(conn: sqlite3.Connection, ids: list[str],
                   had: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    """A bundle's children from library ids. One the bundle has already stays
    as it is there: its per-use settings and on/off live only in the bundle."""
    from engine.db.repositories import BundleRepository, ModuleRepository

    mods, bundles = ModuleRepository(conn), BundleRepository(conn)
    left = [c for c in had or [] if isinstance(c, dict)]
    out: list[dict[str, Any]] = []
    for cid in ids:
        kept = next((c for c in left if c.get("id") == cid), None)
        if kept is not None:
            left.remove(kept)
            out.append(kept)
            continue
        found = mods.get_many([cid])
        if found:
            out.append(_child(found[0]))
            continue
        try:
            b = bundles.get(cid)
        except LookupError:
            raise LibraryError(f"{cid!r} is not a module or bundle in the library.") from None
        if any(isinstance(c, dict) and c.get("type") == "bundle" for c in b.get("children") or []):
            raise LibraryError(
                f"Bundle {b['name']!r} has sub-bundles itself: bundles nest one level only.")
        out.append({"id": b["id"], "type": "bundle", "name": b["name"]})
    return out


def _child_name(c: dict[str, Any]) -> str:
    return str((c.get("meta") or {}).get("name") or c.get("name") or c.get("id"))


def plan_bundle(
    conn: sqlite3.Connection, item_id: str, *, name: str = "", description: str = "",
    children: list[str] | None = None,
) -> tuple[Plan, dict[str, Any]]:
    from engine.db.repositories import BundleRepository

    repo = BundleRepository(conn)
    try:
        row = repo.get(item_id)
    except LookupError:
        raise LibraryError(
            f"No library bundle {item_id!r}. Find it with wp_library search kind=bundle."
        ) from None
    if children is not None and item_id in children:
        raise LibraryError("A bundle can't hold itself.")
    old = [c for c in row.get("children") or [] if isinstance(c, dict)]
    new = build_children(conn, children, old) if children else None
    if new is not None and any(c.get("type") == "bundle" for c in new):
        inside = [b["name"] for b in repo.list()
                  if any(isinstance(c, dict) and c.get("id") == item_id
                         for c in b.get("children") or [])]
        if inside:
            raise LibraryError(f"This bundle is inside {', '.join(inside[:5])}, so it can't hold "
                               "a bundle itself: bundles nest one level only.")
    lines = []
    if name and name != row["name"]:
        lines.append(f"name: {row['name']!r} → {name!r}")
    if description and description != (row["description"] or ""):
        lines.append(f"description: {row['description'] or ''!r} → {description!r}")
    if new is not None:
        lines += [f"removed {_child_name(c)}" for c in old if not any(c is x for x in new)]
        lines += [f"added {_child_name(c)} as number {n}" for n, c in enumerate(new, 1)
                  if not any(c is x for x in old)]
        if [id(c) for c in old if any(c is x for x in new)] != \
                [id(c) for c in new if any(c is x for x in old)]:
            lines.append("new order: " + " → ".join(map(_child_name, new)))
        if not lines or new == old:
            new = None
    plan = Plan("bundle", item_id, "bundle", _stamp(row), name or row["name"],
                description or row["description"] or "", children=new, lines=lines)
    return plan, {"item": f"bundle {row['name']!r} ({item_id})", "changes": changes.capped(lines)}


# ── saving ───────────────────────────────────────────────────────────────


def with_history(row: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
    """``payload`` carrying the version it replaces (``appendSnapshot`` in
    ``history.ts``), so the editor's Version history can put it back."""
    old = row["payload"]
    prev = [e for e in old.get("history") or [] if isinstance(e, dict)
            and isinstance(e.get("saved_at"), str) and isinstance(e.get("name"), str)]
    at = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    snaps = [*prev, {
        "saved_at": at, "name": row["name"], "description": row["description"] or "",
        "category_id": row.get("category_id"), "tags": list(row.get("tags") or []),
        "payload": {k: v for k, v in old.items() if k != "history"},
    }]
    keep = size = 0
    for e in reversed(snaps):
        size += len(json.dumps(e, ensure_ascii=False, separators=(",", ":")))
        if keep >= HISTORY_MAX or (keep >= HISTORY_MIN and size > HISTORY_SIZE):
            break
        keep += 1
    return {**{k: v for k, v in payload.items() if k != "history"},
            "history": snaps[len(snaps) - keep:]}


def apply(conn: sqlite3.Connection, plan: Plan) -> dict[str, Any]:
    """Save a plan. Refused when the item changed since it was worked out."""
    from engine.db.repositories import BundleRepository, ModuleRepository

    gone = LibraryError(f"{plan.name!r} ({plan.id}) was changed or deleted since the preview. "
                        "Make the preview again, on the version of now.")
    if plan.table == "bundle":
        repo = BundleRepository(conn)
        try:
            row = repo.get(plan.id)
        except LookupError:
            raise gone from None
        if _stamp(row) != plan.stamp:
            raise gone
        row = repo.update(
            plan.id, name=plan.name, description=plan.description,
            children=row["children"] if plan.children is None else plan.children)
        return {"id": row["id"], "kind": "bundle", "name": row["name"],
                "children": len(row["children"])}
    from wp_agent.library import module_writes
    from wp_api.modules import _propagate_module_to_bundles

    mods = ModuleRepository(conn)
    found = mods.get_many([plan.id])
    if not found or _stamp(found[0]) != plan.stamp:
        raise gone
    was = found[0]
    row = mods.update(plan.id, name=plan.name, description=plan.description,
                      payload=with_history(was, plan.payload or was["payload"]))
    if plan.kind == "wildcard" and was["name"] != plan.name:
        from engine.cascade.fixers import fix_wildcard_rename_name

        fix_wildcard_rename_name(conn, plan.id, plan.name)
        row = mods.get(plan.id)
    held = _propagate_module_to_bundles(conn, row)
    return {"id": row["id"], "kind": plan.kind, "name": row["name"],
            "writes": module_writes({"type": plan.kind, "payload": row["payload"]}),
            **({"bundles_updated": len(held)} if held else {})}


# ── a copy in memory, for tests ──────────────────────────────────────────


def sandbox(source: sqlite3.Connection | None) -> sqlite3.Connection:
    """The library copied into memory (an empty one without a source)."""
    mem = sqlite3.connect(":memory:")
    mem.row_factory = sqlite3.Row
    if source is not None:
        source.backup(mem)
    else:
        from engine.db.migrations import migrate

        migrate(mem)
    return mem


def draft_id(kind: str, name: str, taken: set[str]) -> str:
    """An id for a module that isn't saved, the same on every test."""
    n = 0
    while True:
        made = hashlib.sha256(f"{kind}\0{name}\0{n}".encode()).hexdigest()[:8]
        if made not in taken:
            return made
        n += 1

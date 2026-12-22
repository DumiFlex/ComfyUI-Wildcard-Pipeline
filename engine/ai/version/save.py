"""One import commit that saves a version: a copy, or the bundle itself."""
from __future__ import annotations

import json
import re
from typing import Any

from engine.ai.pack._common import MAX_NAME, new_id
from engine.ai.version.tree import Part, Tree
from engine.modules.snapshot import payload_hash

_REF_NAME = re.compile(r"@\{([0-9a-f]{8})#([^:{}!]*)")


def blocked_parts(tree: Tree) -> list[str]:
    """Items "Change this bundle" can't touch: the library's version was
    edited since the bundle took its copy, and those edits would be lost."""
    out = []
    for p in tree.parts.values():
        row = tree.rows.get(p.id)
        if p.kind != "template" and not p.nested and p.payload_changed and row is not None \
                and payload_hash(row.get("payload") or {}) != payload_hash(p.old_payload):
            out.append(p.name)
    return out


def outside_rules(tree: Tree) -> list[str]:
    """Constraints outside the bundle with an exception on an option whose
    wording changes: they stop matching when the bundle itself is changed."""
    renamed = {p.id: {s.was for s in p.slots if s.key.startswith("o:") and s.text != s.was}
               for p in tree.parts.values() if p.kind == "wildcard"}
    out = []
    for row in tree.rows.values():
        if row.get("type") != "constraint" or row["id"] in tree.parts:
            continue
        p = row.get("payload") or {}
        for e in p.get("exceptions") or []:
            if isinstance(e, dict) and (
                    (e.get("source_value") or e.get("source"))
                    in renamed.get(str(p.get("source_wildcard_id")), ())
                    or (e.get("target_value") or e.get("target"))
                    in renamed.get(str(p.get("target_wildcard_id")), ())):
                out.append(str(row.get("name") or row["id"]))
                break
    return out


def other_bundles(tree: Tree, bundles: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The other bundles that hold an item whose own texts change. Changing
    this bundle changes the item there too, as saving it in its editor does."""
    ids = {p.id for p in tree.parts.values()
           if p.kind != "template" and p.payload_changed and p.id in tree.rows}
    mine = {tree.root["id"], *tree.subs}
    return [b for b in bundles if b["id"] not in mine and any(
        isinstance(c, dict) and c.get("id") in ids for c in b.get("children") or [])]


def copied_parts(tree: Tree) -> set[str]:
    """Keys of the parts a copy needs its own of: what changes, and what
    points at one of those. The rest stays shared with the original."""
    out = {k for k, p in tree.parts.items() if p.payload_changed}
    while True:
        ids = [tree.parts[k].id for k in out if tree.parts[k].kind != "template"]
        if not ids:
            return out
        points = re.compile(r"\b(?:" + "|".join(ids) + r")\b")
        more = {k for k, p in tree.parts.items()
                if k not in out and p.kind != "template" and points.search(json.dumps(p.payload))}
        if not more:
            return out
        out |= more


def _named(name: str, label: str) -> str:
    tail = f" ({label})"
    return name[:MAX_NAME - len(tail)].rstrip() + tail


class _Moves:
    """Old ids to new ones, and the new names refs carry."""

    def __init__(self, ids: dict[str, str], names: dict[str, str]) -> None:
        self.ids, self.names = ids, names
        self._any = re.compile(r"\b(?:" + "|".join(ids) + r")\b") if ids else None

    def __call__(self, value: Any) -> Any:
        if self._any is None:
            return value

        def ref(m: re.Match[str]) -> str:
            name = self.names.get(m.group(1))
            if name is None:
                return m.group(0)
            return f"@{{{m.group(1)}#{json.dumps(name, ensure_ascii=False)[1:-1]}"

        # A ref may carry its wildcard's name: `@{id#Name:filter}`.
        text = _REF_NAME.sub(ref, json.dumps(value, ensure_ascii=False))
        return json.loads(self._any.sub(lambda m: self.ids[m.group(0)], text))


def _content(row: dict[str, Any], **changed: Any) -> dict[str, Any]:
    keep = ("name", "description", "color", "category_id", "tags", "is_favorite",
            "content_rating", "requires", "payload", "children", "template_string",
            "negative_template")
    return {**{k: row[k] for k in keep if row.get(k) is not None}, **changed}


def _write_children(rows: list[dict[str, Any]], tree: Tree, moves: _Moves,
                    subs: dict[str, dict[str, Any]]) -> list[Any]:
    out: list[Any] = []
    for c in rows:
        if not isinstance(c, dict):
            out.append(c)
            continue
        if c.get("type") == "bundle":
            sub = subs.get(str(c.get("id")))
            out.append({**c, "id": sub["id"], "name": sub["name"]} if sub else c)
            continue
        part = tree.parts.get(str(c.get("id")))
        if part is None:
            out.append(c)
            continue
        payload = moves(part.payload)
        new = {**c, "id": moves.ids.get(part.id, part.id), "payload": payload,
               "payload_hash": payload_hash(payload), "instance": moves(c["instance"])}
        if part.id in moves.names:
            meta = c["meta"] if isinstance(c.get("meta"), dict) else {}
            name = moves.names[part.id]
            new["meta"] = {**meta, "name": name,
                           **({"library_name": name} if "library_name" in meta else {})}
        out.append(new)
    return out


def _touched(children: list[Any], tree: Tree, ids: set[str]) -> bool:
    return any(isinstance(c, dict) and (p := tree.parts.get(str(c.get("id")))) is not None
               and (p.id in ids or p.payload_changed or p.uses_changed) for c in children)


def _template_row(part: Part) -> dict[str, Any]:
    # "" rather than nothing: a replace keeps the old negative when it is missing.
    return {k: str(part.payload.get(k) or "") for k in ("template_string", "negative_template")}


def save_ops(tree: Tree, *, mode: str, label: str, name: str, taken: set[str],
             templates: list[dict[str, Any]],
             bundles: list[dict[str, Any]]) -> dict[str, Any]:
    """``{adds, replaces, bundle_id, template_id, copied}`` for
    `commit_import`. ``mode``: ``copy`` or ``replace``."""
    tpl = tree.template
    temp_row = next((t for t in templates if tpl is not None and t["id"] == tpl.id), {})
    if mode == "replace":
        return _replace_ops(tree, temp_row, other_bundles(tree, bundles))
    copied = copied_parts(tree)
    used = set(taken)

    def fresh() -> str:
        used.add(got := new_id(used))
        return got

    mods = [tree.parts[k] for k in tree.parts if k in copied and tree.parts[k].kind != "template"]
    ids = {p.id: fresh() for p in mods}
    moves = _Moves(ids, {p.id: _named(p.name, label) for p in mods})
    adds: list[dict[str, Any]] = []
    for p in mods:
        row = tree.rows.get(p.id) or {}
        adds.append({"kind": p.kind, "entity": {
            **_content(row, name=moves.names[p.id], payload=moves(p.payload), is_favorite=False),
            "id": ids[p.id]}})
    subs: dict[str, dict[str, Any]] = {}
    for sid, sub in tree.subs.items():
        if _touched(sub.get("children") or [], tree, set(ids)):
            subs[sid] = {**_content(sub, name=_named(str(sub.get("name") or ""), label),
                                    children=_write_children(sub["children"], tree, moves, {}),
                                    is_favorite=False), "id": fresh()}
            adds.append({"kind": "bundle", "entity": subs[sid]})
    template_id = ""
    if tpl is not None and tpl.key in copied:
        template_id = fresh()
        adds.append({"kind": "template", "entity": {
            **_content(temp_row, name=_named(tpl.name, label), is_favorite=False),
            **_template_row(tpl), "id": template_id}})
    root = {**_content(tree.root, name=name, is_favorite=False,
                       children=_write_children(tree.root.get("children") or [], tree, moves,
                                                subs)), "id": fresh()}
    # Inner bundles first: the outer one points at them.
    adds.append({"kind": "bundle", "entity": root})
    return {"adds": adds, "replaces": [], "bundle_id": root["id"], "template_id": template_id,
            "copied": len(mods)}


def _with_payload(child: dict[str, Any], tree: Tree) -> dict[str, Any]:
    """Another bundle's copy of a changed item; how it is used there stays."""
    part = tree.parts.get(str(child.get("id")))
    if part is None or not part.payload_changed:
        return child
    return {**child, "payload": part.payload, "payload_hash": payload_hash(part.payload)}


def _replace_ops(tree: Tree, temp_row: dict[str, Any],
                 others: list[dict[str, Any]]) -> dict[str, Any]:
    keep = _Moves({}, {})
    out: list[dict[str, Any]] = []
    changed = 0
    for p in tree.parts.values():
        if not p.payload_changed:
            continue
        if p.kind == "template":
            out.append({"kind": "template", "id": p.id,
                        "new_content": _content(temp_row, **_template_row(p))})
        elif p.id in tree.rows:
            changed += 1
            out.append({"kind": p.kind, "id": p.id,
                        "new_content": _content(tree.rows[p.id], payload=p.payload)})
    for b in [*tree.subs.values(), tree.root]:
        if b is tree.root or _touched(b.get("children") or [], tree, set()):
            out.append({"kind": "bundle", "id": b["id"], "new_content": _content(
                b, children=_write_children(b.get("children") or [], tree, keep, {}))})
    for b in others:
        kids = [_with_payload(c, tree) if isinstance(c, dict) else c for c in b["children"]]
        out.append({"kind": "bundle", "id": b["id"], "new_content": _content(b, children=kids)})
    return {"adds": [], "replaces": out, "bundle_id": tree.root["id"], "template_id": "",
            "copied": changed}

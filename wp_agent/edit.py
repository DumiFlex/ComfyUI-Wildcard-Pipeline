"""Safe edits to a saved workflow, for agents.

The model never writes workflow JSON or ids. It names things (a node by id or
title, a row by its name, ``_uid`` or ``#N``) and asks for an operation; this
module makes the change the way the canvas does:

- new rows get fresh ``_uid``s (12 hex), modules keep their library id and
  payload, a library module already in the node gets a suffixed binding
  (``$hair_2``) like the canvas picker gives a sibling;
- a bundle is spliced in like the canvas's ``buildBundleInsertion``: every
  child and sub-bundle gets its own ``_uid``, children point at their bundle
  with ``bundle_origin``, sub-bundles at their parent with ``parent_uid``;
- bundle ranges (``start_idx`` / ``end_idx``) are recomputed from which rows
  belong to which bundle after every change, and a change that would split a
  bundle is refused;
- widgets are written both where ComfyUI reads them by position
  (``widgets_values``) and by name (``widgets_values_named``);
- a new node is placed beside its neighbour without overlapping, and
  ``after`` puts it INTO the chain: it takes over the neighbour's outgoing
  context wires.

:func:`apply` runs the workflow checks before and after and refuses an edit
that adds a new error or warning unless ``force`` is set. It never writes the input
file; the caller decides where the result goes.
"""

from __future__ import annotations

import copy
import json
import re
import secrets
from dataclasses import dataclass, field
from typing import Any

HEX8 = re.compile(r"^[0-9a-f]{8}$")
CONTEXT = "PIPELINE_CONTEXT"

#: WP nodes ``add_node`` can make (the chain and its readers).
ADDABLE = (
    "WP_Context",
    "WP_ContextInjector",
    "WP_Toggles",
    "WP_Slider",
    "WP_Seeds",
    "WP_ModelInfo",
    "WP_PromptAssembler",
    "WP_Debug",
    "WP_ContextLoop",
)
OPS = (
    "add_module",
    "add_bundle",
    "move_module",
    "move_bundle",
    "remove_module",
    "remove_bundle",
    "set_enabled",
    "set_binding",
    "set_widget",
    "add_node",
    "wire",
)


class EditError(ValueError):
    """An operation that can't be done as asked; the message says how to fix it."""


@dataclass
class EditResult:
    data: dict[str, Any]
    done: list[str] = field(default_factory=list)


# ── small helpers ────────────────────────────────────────────────────────


def _uid(taken: set[str]) -> str:
    while True:
        u = secrets.token_hex(6)
        if u not in taken:
            taken.add(u)
            return u


def _module_id(taken: set[str]) -> str:
    while True:
        u = secrets.token_hex(4)
        if u not in taken:
            taken.add(u)
            return u


def _spec(node_type: str) -> Any:
    from wp_agent.nodes import node_specs

    spec = node_specs().get(node_type)
    if spec is None:
        raise EditError(f"{node_type} isn't a WP node this tool knows.")
    return spec


def _nodes(data: dict[str, Any]) -> list[dict[str, Any]]:
    nodes = data.get("nodes")
    if not isinstance(nodes, list):
        raise EditError("This isn't a saved ComfyUI workflow (no 'nodes' list).")
    return [n for n in nodes if isinstance(n, dict)]


def _label(n: dict[str, Any]) -> str:
    return f"{n.get('title') or n.get('type')} #{n.get('id')}"


def find_node(data: dict[str, Any], ref: Any) -> dict[str, Any]:
    """A top-level node by id or (case-insensitive) title."""
    nodes = _nodes(data)
    key = str(ref).strip().lstrip("#")
    for n in nodes:
        if str(n.get("id")) == key:
            return n
    hits = [n for n in nodes if str(n.get("title") or "").strip().lower() == key.lower()]
    if len(hits) == 1:
        return hits[0]
    if len(hits) > 1:
        raise EditError(
            f"{len(hits)} nodes are titled {ref!r}: name it by id "
            f"({', '.join(_label(n) for n in hits)})."
        )
    raise EditError(
        f"No top-level node {ref!r}. wp_workflow_inspect lists the nodes "
        "(nodes inside a subgraph can't be edited here)."
    )


def widget_get(node: dict[str, Any], name: str) -> Any:
    named = node.get("widgets_values_named")
    if isinstance(named, dict) and name in named:
        return named[name]
    raw = node.get("widgets_values")
    if isinstance(raw, dict):
        return raw.get(name)
    spec = _spec(str(node.get("type")))
    if name in spec.widgets and isinstance(raw, list):
        i = spec.widgets.index(name)
        return raw[i] if i < len(raw) else None
    return None


def widget_set(node: dict[str, Any], name: str, value: Any) -> None:
    spec = _spec(str(node.get("type")))
    if name not in spec.widgets:
        raise EditError(
            f"{node.get('type')} has no widget {name!r}; its widgets are "
            f"{', '.join(w for w in spec.widgets if w != 'control_after_generate')}."
        )
    raw = node.get("widgets_values")
    if isinstance(raw, dict):
        raw[name] = value
    else:
        values = list(raw) if isinstance(raw, list) else []
        i = spec.widgets.index(name)
        while len(values) <= i:
            values.append(None)
        values[i] = value
        node["widgets_values"] = values
    named = node.get("widgets_values_named")
    if isinstance(named, dict):
        named[name] = value


# ── a Context's modules ─────────────────────────────────────────────────


class Body:
    """A WP_Context's ``wp_modules``, with bundle membership kept by ``_uid``."""

    def __init__(self, node: dict[str, Any]):
        if node.get("type") != "WP_Context":
            raise EditError(
                f"{_label(node)} is a {node.get('type')}, not a WP Context: "
                "only Contexts hold modules."
            )
        self.node = node
        raw = widget_get(node, "wp_modules")
        self.was_text = not isinstance(raw, dict)
        if raw in (None, ""):
            data: Any = {"version": 1, "modules": []}
        elif isinstance(raw, dict):
            data = copy.deepcopy(raw)
        else:
            try:
                data = json.loads(raw)
            except (TypeError, ValueError) as exc:
                raise EditError(
                    f"{_label(node)}'s modules can't be read ({exc}); "
                    "wp_workflow_check says what's wrong."
                ) from exc
        if not isinstance(data, dict) or not isinstance(data.get("modules"), list):
            raise EditError(f"{_label(node)}'s modules aren't in the expected shape.")
        self.data = data
        self.modules: list[dict[str, Any]] = [m for m in data["modules"] if isinstance(m, dict)]
        self.bundles: list[dict[str, Any]] = [
            b for b in data.get("bundles") or [] if isinstance(b, dict)
        ]
        self.taken: set[str] = set()
        for m in self.modules:
            u = m.get("_uid")
            if not isinstance(u, str) or not u or u in self.taken:
                m["_uid"] = _uid(self.taken)  # the canvas backfills these on load too
            else:
                self.taken.add(u)
        self.taken |= {str(b.get("_uid")) for b in self.bundles}
        # membership: bundle uid -> row uids, from the ranges as they are now
        self.members: dict[str, list[str]] = {}
        for b in self.bundles:
            s, e = b.get("start_idx"), b.get("end_idx")
            rows = self.modules[s : e + 1] if isinstance(s, int) and isinstance(e, int) else []
            self.members[str(b.get("_uid"))] = [str(m["_uid"]) for m in rows]

    # lookups
    def row_index(self, ref: Any) -> int:
        key = str(ref).strip()
        if key.startswith("#") and key[1:].isdigit():
            i = int(key[1:]) - 1
            if 0 <= i < len(self.modules):
                return i
            raise EditError(
                f"{_label(self.node)} has {len(self.modules)} rows; {key} is out of range."
            )
        for i, m in enumerate(self.modules):
            if m.get("_uid") == key:
                return i
        hits = [
            i
            for i, m in enumerate(self.modules)
            if str((m.get("meta") or {}).get("name") or "").strip().lower() == key.lower()
        ]
        if len(hits) == 1:
            return hits[0]
        if len(hits) > 1:
            raise EditError(
                f"{len(hits)} rows in {_label(self.node)} are called {ref!r}: name one "
                f"by _uid ({', '.join(str(self.modules[i]['_uid']) for i in hits)}) or #N."
            )
        raise EditError(
            f"No row {ref!r} in {_label(self.node)}. wp_workflow_inspect node="
            f"{self.node.get('id')} lists its rows."
        )

    def bundle(self, ref: Any) -> dict[str, Any]:
        key = str(ref).strip()
        for b in self.bundles:
            if b.get("_uid") == key:
                return b
        hits = [b for b in self.bundles if str(b.get("name") or "").strip().lower() == key.lower()]
        if len(hits) == 1:
            return hits[0]
        if len(hits) > 1:
            raise EditError(
                f"{len(hits)} bundles are called {ref!r}: name one by _uid "
                f"({', '.join(str(b['_uid']) for b in hits)})."
            )
        raise EditError(f"No bundle {ref!r} in {_label(self.node)}.")

    def owner(self, row_uid: str) -> str | None:
        """The innermost bundle a row belongs to."""
        best: str | None = None
        for b in self.bundles:
            if row_uid in self.members.get(str(b["_uid"]), []):
                if best is None or b.get("parent_uid") == best:
                    best = str(b["_uid"])
        return best

    def chain_of(self, bundle_uid: str | None) -> list[str]:
        """A bundle and the bundles around it."""
        out: list[str] = []
        by = {str(b["_uid"]): b for b in self.bundles}
        while bundle_uid:
            out.append(bundle_uid)
            parent = by.get(bundle_uid, {}).get("parent_uid")
            bundle_uid = str(parent) if parent else None
        return out

    def place(self, where: dict[str, Any]) -> tuple[int, str | None]:
        """Where a row goes: ``(index, owning bundle uid)``.

        ``before`` / ``after`` a row puts it in that row's bundle;
        ``before_bundle`` / ``after_bundle`` and ``start`` / ``end`` put it at
        the top level.
        """
        if where.get("before") is not None:
            i = self.row_index(where["before"])
            return i, self.owner(str(self.modules[i]["_uid"]))
        if where.get("after") is not None:
            i = self.row_index(where["after"])
            return i + 1, self.owner(str(self.modules[i]["_uid"]))
        for key, end in (("before_bundle", False), ("after_bundle", True)):
            if where.get(key) is not None:
                b = self.bundle(where[key])
                if b.get("parent_uid"):
                    raise EditError("Name the outer bundle: rows sit beside a top-level bundle.")
                present = {str(m["_uid"]) for m in self.modules}
                rows = self.members.get(str(b["_uid"]), [])
                idx = [self.uid_index(u) for u in rows if u in present]
                if not idx:
                    return len(self.modules), None
                return (max(idx) + 1 if end else min(idx)), None
        if where.get("position") == "start":
            return 0, None
        return len(self.modules), None

    def uid_index(self, uid: str) -> int:
        for i, m in enumerate(self.modules):
            if m.get("_uid") == uid:
                return i
        raise EditError(f"row {uid} vanished")  # pragma: no cover - internal

    def adopt(self, row_uids: list[str], owner: str | None) -> None:
        for members in self.members.values():
            for u in row_uids:
                if u in members:
                    members.remove(u)
        for b in self.chain_of(owner):
            self.members.setdefault(b, []).extend(row_uids)
        for m in self.modules:
            if m.get("_uid") in row_uids:
                if owner:
                    m["bundle_origin"] = owner
                else:
                    m.pop("bundle_origin", None)

    def write(self) -> None:
        """Recompute bundle ranges; refuse a split bundle; store on the node."""
        pos = {str(m["_uid"]): i for i, m in enumerate(self.modules)}
        kept: list[dict[str, Any]] = []
        for b in self.bundles:
            idx = sorted(pos[u] for u in self.members.get(str(b["_uid"]), []) if u in pos)
            if not idx:
                continue  # last child left: the canvas drops the frame too
            if idx != list(range(idx[0], idx[-1] + 1)):
                raise EditError(
                    f"That would split bundle {b.get('name')!r}: its rows must stay "
                    "together. Move the whole bundle (move_bundle), or place the row "
                    "before/after a row of the same bundle."
                )
            b["start_idx"], b["end_idx"] = idx[0], idx[-1]
            kept.append(b)
        alive = {str(b["_uid"]) for b in kept}
        kept = [b for b in kept if not b.get("parent_uid") or b["parent_uid"] in alive]
        self.data["modules"] = self.modules
        if kept or "bundles" in self.data:
            self.data["bundles"] = kept
        value: Any = json.dumps(self.data) if self.was_text else self.data
        widget_set(self.node, "wp_modules", value)

    def bindings(self) -> set[str]:
        out: set[str] = set()
        for m in self.modules:
            b = primary_binding(m)
            if b:
                out.add(b)
            for e in m.get("entries") or []:
                if isinstance(e, dict) and str(e.get("variable_name") or "").strip():
                    out.add(str(e["variable_name"]).strip())
        return out


def primary_binding(m: dict[str, Any]) -> str | None:
    inst = (
        (m.get("instance") or {}).get("variable_binding")
        if isinstance(m.get("instance"), dict)
        else None
    )
    if isinstance(inst, str) and inst.strip():
        return inst.strip()
    p = m.get("payload") if isinstance(m.get("payload"), dict) else {}
    key = {"wildcard": "var_binding", "combine": "output_var"}.get(str(m.get("type")))
    val = p.get(key) if key else None
    return val.strip() if isinstance(val, str) and val.strip() else None


def next_suffix(base: str, taken: set[str]) -> str:
    m = re.match(r"^(.+?)_(\d+)$", base)
    stem = m.group(1) if m else base
    for i in range(2, 1000):
        cand = f"{stem}_{i}"
        if cand not in taken:
            return cand
    raise EditError("Ran out of binding suffixes.")  # pragma: no cover


def _entries(kind: str, payload: dict[str, Any]) -> list[dict[str, str]]:
    if kind != "fixed_values":
        return []
    return [
        {
            "variable_name": str(v.get("name") or v.get("var") or ""),
            "value": str(v.get("value") or ""),
        }
        for v in payload.get("values") or []
        if isinstance(v, dict)
    ]


def library_row(mod: dict[str, Any], taken: set[str]) -> dict[str, Any]:
    """A Context row for a library module, as the canvas picker builds it."""
    return {
        "id": mod["id"],
        "_uid": _uid(taken),
        "type": mod["type"],
        "enabled": True,
        "meta": {"name": mod["name"], "library_name": mod["name"]},
        "entries": _entries(mod["type"], mod.get("payload") or {}),
        "payload": mod.get("payload") or {},
        "payload_hash": mod.get("payload_hash", ""),
        "collapsed": True,
    }


# ── operations ───────────────────────────────────────────────────────────


def _row_name(m: dict[str, Any]) -> str:
    return str((m.get("meta") or {}).get("name") or m.get("id"))


def _check_payload(kind: str, payload: Any) -> None:
    import engine.modules  # noqa: F401  (registers the handlers)
    from engine.modules.dispatcher import get_handler

    if kind not in ("wildcard", "fixed_values", "combine", "derivation", "constraint"):
        raise EditError("kind must be wildcard, fixed_values, combine, derivation or constraint.")
    if not isinstance(payload, dict):
        raise EditError("payload must be an object.")
    try:
        get_handler(kind).validate_payload(payload)
    except (ValueError, TypeError, KeyError) as exc:
        raise EditError(
            f"The engine refuses this {kind} payload: {exc}. wp_guide topic={kind} shows the shape."
        ) from exc


def workflow_rows(data: dict[str, Any], ref: str) -> list[dict[str, Any]]:
    """Rows of the workflow's Contexts whose module id or `_uid` is `ref`, with payloads
    (modules made in a workflow live only there, not in the library)."""
    out: list[dict[str, Any]] = []
    for n in _nodes(data):
        if n.get("type") != "WP_Context":
            continue
        try:
            body = Body(n)
        except EditError:
            continue
        for i, m in enumerate(body.modules):
            if ref in (str(m.get("id")), str(m.get("_uid"))):
                out.append({
                    "source": "workflow", "node": _label(n), "row": f"#{i + 1}",
                    "name": _row_name(m), "kind": m.get("type"), "id": m.get("id"),
                    "_uid": m.get("_uid"), "enabled": m.get("enabled", True),
                    "payload": m.get("payload") or {},
                })
    return out


_ID_LISTS = {"wildcard": "options", "fixed_values": "values", "derivation": "rules"}


def _text_numbers(node: Any) -> None:
    """A number or true/false written where the payload takes text (a rule's
    ``condition.value`` 0.5, a value's ``value`` 3): the engine stores text, so
    it becomes the text the user would type ("0.5", "3"). An agent writing a
    slider rule kept sending numbers and losing turns on the refusal."""
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "value" and isinstance(v, bool):
                node[k] = "true" if v else "false"
            elif k == "value" and isinstance(v, (int, float)):
                node[k] = format(v, "g") if isinstance(v, float) else str(v)
            else:
                _text_numbers(v)
    elif isinstance(node, list):
        for v in node:
            _text_numbers(v)


def fill_ids(kind: str, payload: Any) -> list[str]:
    """Give every option / value / rule of a new payload that has no `id` a fresh one,
    so an agent never has to make one up (and turn numbers written as text
    values into text). Returns the ids it filled."""
    if kind in ("derivation", "fixed_values"):
        _text_numbers(payload)
    key = _ID_LISTS.get(kind)
    items = payload.get(key) if key and isinstance(payload, dict) else None
    if not isinstance(items, list):
        return []
    taken = {str(it["id"]) for it in items if isinstance(it, dict) and it.get("id")}
    filled: list[str] = []
    for it in items:
        if isinstance(it, dict) and not it.get("id"):
            it["id"] = _module_id(taken)
            filled.append(it["id"])
    return filled


def _workflow_ids(data: dict[str, Any]) -> set[str]:
    ids: set[str] = set()
    for n in _nodes(data):
        if n.get("type") == "WP_Context":
            try:
                ids |= {str(m.get("id")) for m in Body(n).modules}
            except EditError:
                continue
    return ids


def op_add_module(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    if op.get("id"):
        mod = lib.module(str(op["id"])) if lib is not None else None
        if mod is None:
            raise EditError(
                f"No library module {op['id']!r}. Find it with wp_library search, "
                "or pass kind + name + payload to add a new one."
            )
        row = library_row(mod, body.taken)
    else:
        kind, payload = str(op.get("kind") or ""), op.get("payload")
        fill_ids(kind, payload)
        _check_payload(kind, payload)
        assert isinstance(payload, dict)
        taken = _workflow_ids(data) | set(lib.ids() if lib is not None else [])
        name = str(op.get("name") or kind)
        row = {
            "id": _module_id(taken),
            "_uid": _uid(body.taken),
            "type": kind,
            "enabled": True,
            "meta": {"name": name},
            "entries": _entries(kind, payload),
            "payload": payload,
            "collapsed": True,
        }
    note = ""
    if any(m.get("id") == row["id"] for m in body.modules):
        base = primary_binding(row)
        if base:
            new = next_suffix(base, body.bindings())
            row["instance"] = {"variable_binding": new}
            note = f" (already in the node, so this copy writes ${new})"
    if op.get("binding"):
        row.setdefault("instance", {})["variable_binding"] = str(op["binding"]).lstrip("$")
    idx, owner = body.place(op)
    body.modules.insert(idx, row)
    body.adopt([row["_uid"]], owner)
    body.write()
    return f"added {_row_name(row)} to {_label(body.node)} as row {idx + 1}{note}"


def op_add_bundle(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    entry = lib.bundle(str(op.get("id") or "")) if lib is not None else None
    if entry is None:
        raise EditError(
            f"No library bundle {op.get('id')!r}. Find it with wp_library search kind=bundle."
        )
    idx, owner = body.place(op)
    if owner is not None:
        raise EditError(
            "A bundle goes at the top level: place it with before_bundle/after_bundle, "
            "position=start/end, or before/after a row that isn't in a bundle."
        )
    outer = {
        "_uid": _uid(body.taken),
        "library_id": entry["id"],
        "start_idx": 0,
        "end_idx": 0,
        "enabled": True,
        "collapsed": False,
        "inserted_at_hash": entry.get("payload_hash", ""),
        "name": entry.get("name", ""),
        "color": entry.get("color"),
    }
    rows: list[dict[str, Any]] = []
    inners: list[dict[str, Any]] = []
    member: dict[str, list[str]] = {outer["_uid"]: []}
    for c in entry.get("children") or []:
        if not isinstance(c, dict):
            continue
        if c.get("type") == "bundle":
            kids = c.get("children")
            if not isinstance(kids, list) or not kids:
                continue  # a missing or empty sub-bundle: the canvas drops it too
            inner = {
                "_uid": _uid(body.taken),
                "library_id": str(c.get("id") or ""),
                "start_idx": 0,
                "end_idx": 0,
                "enabled": True,
                "collapsed": False,
                "inserted_at_hash": "",
                "name": c.get("name") or c.get("id"),
                "color": c.get("color"),
                "parent_uid": outer["_uid"],
            }
            member[inner["_uid"]] = []
            for gc in kids:
                r = {
                    **copy.deepcopy(gc),
                    "_uid": _uid(body.taken),
                    "bundle_origin": inner["_uid"],
                    "collapsed": True,
                }
                rows.append(r)
                member[inner["_uid"]].append(r["_uid"])
                member[outer["_uid"]].append(r["_uid"])
            inners.append(inner)
            continue
        r = {
            **copy.deepcopy(c),
            "_uid": _uid(body.taken),
            "bundle_origin": outer["_uid"],
            "collapsed": True,
        }
        rows.append(r)
        member[outer["_uid"]].append(r["_uid"])
    if not rows:
        raise EditError(f"Bundle {entry.get('name')!r} has no modules to insert.")
    body.modules[idx:idx] = rows
    body.bundles.extend([outer, *inners])
    body.members.update(member)
    body.write()
    subs = f" with {len(inners)} sub-bundle(s)" if inners else ""
    return (
        f"added bundle {entry.get('name')!r} ({len(rows)} modules{subs}) to {_label(body.node)} "
        f"at row {idx + 1}"
    )


def op_move_module(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    i = body.row_index(op.get("row"))
    row = body.modules[i]
    if op.get("before") is not None and str(op["before"]) == str(op.get("row")):
        raise EditError("A row can't move before itself.")
    rest = body.modules[:i] + body.modules[i + 1 :]
    body.modules = rest
    try:
        idx, owner = body.place(op)
    except EditError:
        body.modules.insert(i, row)
        raise
    body.modules.insert(idx, row)
    body.adopt([str(row["_uid"])], owner)
    body.write()
    return f"moved {_row_name(row)} in {_label(body.node)} from row {i + 1} to row {idx + 1}"


def op_move_bundle(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    b = body.bundle(op.get("bundle"))
    if b.get("parent_uid"):
        raise EditError("Move the outer bundle; a sub-bundle moves with it.")
    uids = body.members.get(str(b["_uid"]), [])
    block = [m for m in body.modules if m.get("_uid") in uids]
    first = body.uid_index(uids[0]) if uids else 0
    body.modules = [m for m in body.modules if m.get("_uid") not in uids]
    idx, owner = body.place(op)
    if owner is not None:
        raise EditError(
            "A bundle goes at the top level: use before_bundle/after_bundle or start/end."
        )
    body.modules[idx:idx] = block
    body.write()
    name = b.get("name")
    return f"moved bundle {name!r} in {_label(body.node)} from row {first + 1} to row {idx + 1}"


def op_remove_module(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    i = body.row_index(op.get("row"))
    row = body.modules.pop(i)
    body.write()
    return f"removed {_row_name(row)} (row {i + 1}) from {_label(body.node)}"


def op_remove_bundle(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    b = body.bundle(op.get("bundle"))
    uids = set(body.members.get(str(b["_uid"]), []))
    body.modules = [m for m in body.modules if m.get("_uid") not in uids]
    body.write()
    return f"removed bundle {b.get('name')!r} and its {len(uids)} modules from {_label(body.node)}"


def op_set_enabled(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    on = op.get("enabled") is not False
    if op.get("bundle") is not None:
        b = body.bundle(op["bundle"])
        b["enabled"] = on
        body.write()
        return f"switched bundle {b.get('name')!r} {'on' if on else 'off'} in {_label(body.node)}"
    i = body.row_index(op.get("row"))
    body.modules[i]["enabled"] = on
    body.write()
    return f"switched {_row_name(body.modules[i])} {'on' if on else 'off'} in {_label(body.node)}"


def op_set_binding(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = Body(find_node(data, op.get("node")))
    i = body.row_index(op.get("row"))
    m = body.modules[i]
    if m.get("type") not in ("wildcard", "combine"):
        raise EditError("Only a wildcard or a combine has a variable binding to rename.")
    new = str(op.get("binding") or "").strip().lstrip("$")
    if not re.match(r"^[A-Za-z_][A-Za-z0-9_]*$", new):
        raise EditError("binding must be a variable name like hair_2.")
    inst = m.setdefault("instance", {})
    inst["variable_binding"] = new
    body.write()
    return f"{_row_name(m)} in {_label(body.node)} now writes ${new}"


def op_set_widget(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    node = find_node(data, op.get("node"))
    name = str(op.get("widget") or "")
    if name in ("wp_modules",):
        raise EditError("A Context's modules change through the module operations, not set_widget.")
    widget_set(node, name, op.get("value"))
    return f"set {name} on {_label(node)} to {op.get('value')!r}"


# ── nodes and wires ──────────────────────────────────────────────────────


def _slot(node: dict[str, Any], kind: str, type_name: str = CONTEXT) -> int:
    slots = node.get(kind) or []
    for i, s in enumerate(slots):
        if isinstance(s, dict) and s.get("type") == type_name:
            return i
    raise EditError(f"{_label(node)} has no {type_name} {kind[:-1]}.")


def _unlink(data: dict[str, Any], link_id: Any) -> None:
    links = data.get("links") or []
    data["links"] = [
        lk
        for lk in links
        if not (isinstance(lk, list) and lk and lk[0] == link_id)
        and not (isinstance(lk, dict) and lk.get("id") == link_id)
    ]
    for n in _nodes(data):
        for o in n.get("outputs") or []:
            if isinstance(o, dict) and isinstance(o.get("links"), list) and link_id in o["links"]:
                o["links"].remove(link_id)
        for s in n.get("inputs") or []:
            if isinstance(s, dict) and s.get("link") == link_id:
                s["link"] = None


def _link(
    data: dict[str, Any],
    src: dict[str, Any],
    oslot: int,
    dst: dict[str, Any],
    islot: int,
    type_name: str = CONTEXT,
) -> int:
    old = (dst.get("inputs") or [])[islot].get("link")
    if old is not None:
        _unlink(data, old)
    lid = int(data.get("last_link_id") or 0) + 1
    ids = [lk[0] for lk in data.get("links") or [] if isinstance(lk, list) and lk]
    lid = max([lid, *[int(i) + 1 for i in ids if isinstance(i, int)]])
    data["last_link_id"] = lid
    data.setdefault("links", []).append([lid, src["id"], oslot, dst["id"], islot, type_name])
    out = src["outputs"][oslot]
    out.setdefault("links", [])
    if out["links"] is None:
        out["links"] = []
    out["links"].append(lid)
    dst["inputs"][islot]["link"] = lid
    return lid


_PINNED_OUT = re.compile(r"^(toggle|value|seed)_\d+$")


def _defaults(node_type: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[Any]]:
    inputs, outputs, named = _defaults_named(node_type)
    return inputs, outputs, list(named.values())


def _defaults_named(
    node_type: str,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, Any]]:
    """Sockets and widget values (by name, in saved order) of a new node."""
    spec = _spec(node_type)
    schema = spec.cls.define_schema()
    inputs: list[dict[str, Any]] = []
    values: dict[str, Any] = {}
    for slot in schema.inputs:
        name = getattr(slot, "id", None) or getattr(slot, "name", "")
        ins = next(i for i in spec.inputs if i.name == name)
        if ins.widget:
            default = getattr(slot, "default", None)
            if default is None:
                default = {"INT": 0, "FLOAT": 0.0, "BOOLEAN": False}.get(ins.type, "")
            if node_type == "WP_Context" and name == "wp_modules":
                default = json.dumps({"version": 1, "modules": []})
            values[name] = default
            if getattr(slot, "control_after_generate", False):
                values["control_after_generate"] = "randomize"
        else:
            inputs.append({"name": name, "type": ins.type, "link": None})
    # Numbered value outputs (toggle_1, value_1, seed_1 …) appear on the canvas
    # only when a row is pinned, so a new node starts without them.
    outputs = [
        {"name": o.name, "type": o.type, "links": []}
        for o in spec.outputs
        if not _PINNED_OUT.match(o.name)
    ]
    return inputs, outputs, values


def _free_spot(data: dict[str, Any], x: float, y: float, w: float, h: float) -> tuple[float, float]:
    boxes = []
    for n in _nodes(data):
        pos, size = n.get("pos"), n.get("size")
        if isinstance(pos, (list, dict)) and isinstance(size, (list, dict)):
            px, py = (pos[0], pos[1]) if isinstance(pos, list) else (pos.get("0"), pos.get("1"))
            sw, sh = (
                (size[0], size[1]) if isinstance(size, list) else (size.get("0"), size.get("1"))
            )
            if all(isinstance(v, (int, float)) for v in (px, py, sw, sh)):
                boxes.append((px, py, sw, sh))
    for _ in range(200):
        if not any(
            x < bx + bw + 20 and bx < x + w + 20 and y < by + bh + 40 and by < y + h + 40
            for bx, by, bw, bh in boxes
        ):
            return x, y
        y += 60
    return x, y


def op_add_node(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    node_type = str(op.get("type") or "")
    if node_type not in ADDABLE:
        raise EditError(f"add_node makes {', '.join(ADDABLE)}."
                        + ("" if node_type.startswith("WP_") else
                           " For the image half (checkpoint, sampler, save) use add_render."))
    inputs, outputs, named = _defaults_named(node_type)
    nid = (
        max(
            [
                int(data.get("last_node_id") or 0),
                *[int(n["id"]) for n in _nodes(data) if isinstance(n.get("id"), int)],
            ]
        )
        + 1
    )
    data["last_node_id"] = nid
    size = [420, 300] if node_type == "WP_Context" else [320, 180]
    anchor = find_node(data, op["after"]) if op.get("after") is not None else None
    if (
        anchor is not None
        and isinstance(anchor.get("pos"), list)
        and isinstance(anchor.get("size"), list)
    ):
        x = float(anchor["pos"][0]) + float(anchor["size"][0]) + 60
        y = float(anchor["pos"][1])
    else:
        x, y = 0.0, 0.0
    x, y = _free_spot(data, x, y, size[0], size[1])
    node: dict[str, Any] = {
        "id": nid,
        "type": node_type,
        "pos": [x, y],
        "size": size,
        "flags": {},
        "order": len(_nodes(data)),
        "mode": 0,
        "inputs": inputs,
        "outputs": outputs,
        "properties": {"Node name for S&R": node_type},
        "widgets_values": list(named.values()),
        "widgets_values_named": named,
    }
    if op.get("title"):
        node["title"] = str(op["title"])
    data["nodes"].append(node)
    msg = f"added {_label(node)}"
    if anchor is not None:
        oslot = _slot(anchor, "outputs")
        moved = 0
        if any(o.get("type") == CONTEXT for o in outputs):
            for lid in list(anchor["outputs"][oslot].get("links") or []):
                lk = next(
                    (x for x in data.get("links") or [] if isinstance(x, list) and x[0] == lid),
                    None,
                )
                if lk is None:
                    continue
                dst = find_node(data, lk[3])
                _link(data, node, _slot(node, "outputs"), dst, int(lk[4]))
                moved += 1
        _link(data, anchor, oslot, node, _slot(node, "inputs"))
        msg += f" after {_label(anchor)}" + (
            f", taking over its {moved} outgoing wire(s)" if moved else ""
        )
    return msg


def op_wire(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    src, dst = find_node(data, op.get("from")), find_node(data, op.get("to"))
    if src is dst:
        raise EditError("A node can't feed itself.")
    _link(data, src, _slot(src, "outputs"), dst, _slot(dst, "inputs"))
    return f"wired {_label(src)} → {_label(dst)}"


HANDLERS = {
    "add_module": op_add_module,
    "add_bundle": op_add_bundle,
    "move_module": op_move_module,
    "move_bundle": op_move_bundle,
    "remove_module": op_remove_module,
    "remove_bundle": op_remove_bundle,
    "set_enabled": op_set_enabled,
    "set_binding": op_set_binding,
    "set_widget": op_set_widget,
    "add_node": op_add_node,
    "wire": op_wire,
}


def _problems(
    data: dict[str, Any], library: list[str] | None, canvas: bool
) -> dict[tuple[str, str, str], str]:
    """Errors and warnings (an order mistake is usually a canvas warning)."""
    from wp_agent.checks import check_workflow
    from wp_agent.workflow import load_workflow

    res = check_workflow(load_workflow(copy.deepcopy(data)), library=library, canvas=canvas)
    return {
        (f.check, f.node, f.row): f"{f.severity}: {f.message}"
        for f in res.findings
        if f.severity in ("error", "warning")
    }


def apply(
    data: dict[str, Any],
    ops: list[dict[str, Any]],
    *,
    lib: Any = None,
    force: bool = False,
    canvas: bool = True,
) -> tuple[EditResult, list[str]]:
    """Apply ``ops`` in order to a copy of ``data``.

    Returns the result and the NEW errors and warnings it brings (empty when
    clean). Raises :class:`EditError` on a bad op, or when the edits add one
    and ``force`` isn't set (nothing is changed then).
    """
    if not isinstance(ops, list) or not ops:
        raise EditError(
            "ops must be a non-empty list, e.g. "
            '[{"op": "move_module", "node": "5", "row": "Hair", "after": "Mood"}].'
        )
    out = copy.deepcopy(data)
    library = lib.ids() if lib is not None else None
    before = _problems(out, library, canvas)
    done: list[str] = []
    for n, op in enumerate(ops, 1):
        if not isinstance(op, dict) or op.get("op") not in HANDLERS:
            raise EditError(f"op {n}: 'op' must be one of {', '.join(OPS)}.")
        try:
            done.append(HANDLERS[op["op"]](out, op, lib))
        except EditError as exc:
            raise EditError(f"op {n} ({op['op']}): {exc} Nothing was changed.") from exc
    after = _problems(out, library, canvas)
    new = [f"{k[1]} {k[0]}: {msg}" for k, msg in after.items() if k not in before]
    if new and not force:
        raise EditError(
            "These edits would add problems, so nothing was changed:\n- "
            + "\n- ".join(new)
            + "\nFix the plan (wp_order_explain helps with order), or pass force=true."
        )
    return EditResult(out, done), new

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
  (``widgets_values``) and by name (``widgets_values_named``), and one whose
  two copies differ isn't written until ``use_copy`` settles it: an edit
  built on the wrong copy drops whatever only the other one has;
- a small change names its part (``set_row``, ``set_cell``, ``set_part`` in
  `wp_agent.parts`) instead of sending the whole value back;
- a new node is placed beside its neighbour without overlapping, and
  ``after`` puts it INTO the chain: it takes over the neighbour's outgoing
  context wires.

:func:`apply` runs the workflow checks before and after and refuses an edit
that adds a new error or warning unless ``force`` is set. It never writes the input
file; the caller decides where the result goes.
"""

from __future__ import annotations

import copy
import difflib
import json
import re
import secrets
from collections import Counter
from dataclasses import dataclass, field
from typing import Any

from wp_agent import copies
from wp_agent.icons import ROW_WIDGETS, suggest, unknown_icons

HEX8 = re.compile(r"^[0-9a-f]{8}$")
CONTEXT = "PIPELINE_CONTEXT"
KINDS = ("wildcard", "fixed_values", "combine", "derivation", "constraint")

#: WP nodes ``add_node`` can make (the chain and its readers).
ADDABLE = (
    "WP_Context",
    "WP_ContextInjector",
    "WP_Toggles",
    "WP_Slider",
    "WP_Seeds",
    "WP_ModelInfo",
    "WP_PromptAssembler",
    "WP_FileName",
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
    "set_instance",
    "set_widget",
    "set_row",
    "add_row",
    "remove_row",
    "move_row",
    "set_cell",
    "set_part",
    "use_copy",
    "set_title",
    "add_node",
    "wire",
    "add_render",
    "remove_node",
    "set_mode",
    "unwire",
    "make_bundle",
    "repair",
    "relink",
)

_ROW_PLACE = ("before", "after", "position")
_PLACE = (*_ROW_PLACE, "before_bundle", "after_bundle")
#: The fields each op reads. Any other one is refused: an ignored ``enable:
#: false`` or ``to: end`` reads as done while something else was.
FIELDS: dict[str, tuple[str, ...]] = {
    "add_module": ("node", "id", "kind", "name", "payload", "binding", "instance", *_PLACE),
    "add_bundle": ("node", "id", *_PLACE),
    "move_module": ("node", "row", *_PLACE),
    "move_bundle": ("node", "bundle", *_PLACE),
    "remove_module": ("node", "row"),
    "remove_bundle": ("node", "bundle"),
    "set_enabled": ("node", "row", "bundle", "enabled"),
    "set_binding": ("node", "row", "binding"),
    "set_instance": ("node", "row", "fields"),
    "set_widget": ("node", "widget", "value"),
    "set_row": ("node", "row", "fields"),
    "add_row": ("node", "fields", *_ROW_PLACE),
    "remove_row": ("node", "row"),
    "move_row": ("node", "row", *_ROW_PLACE),
    "set_cell": ("node", "row", "source", "target", "mode", "factor"),
    "set_part": ("node", "row", "widget", "path", "value", "add", "remove"),
    "use_copy": ("node", "copy", "widget"),
    "set_title": ("node", "title"),
    "add_node": ("type", "after", "title"),
    "wire": ("from", "to"),
    "add_render": ("assembler", "checkpoint", "width", "height", "steps", "cfg", "prefix"),
    "remove_node": ("node",),
    "set_mode": ("node", "mode"),
    "unwire": ("from", "to", "input"),
    "make_bundle": ("node", "rows", "name"),
    "repair": ("node", "picks"),
    "relink": ("from", "to", "node"),
}

#: A new node's size, as the canvas draws it with default widgets (medians of
#: the example workflows). Guessing smaller made stacked nodes overlap once
#: the workflow was loaded.
SIZES: dict[str, tuple[int, int]] = {
    "WP_Context": (600, 420),
    "WP_ContextInjector": (600, 370),
    "WP_ContextLoop": (400, 460),
    "WP_Toggles": (560, 230),
    "WP_Slider": (560, 230),
    "WP_Seeds": (420, 390),
    "WP_ModelInfo": (400, 320),
    "WP_PromptAssembler": (500, 640),
    "WP_FileName": (420, 300),
    "WP_Debug": (1080, 320),
    "CheckpointLoaderSimple": (490, 100),
    "CLIPTextEncode": (400, 160),
    "EmptyLatentImage": (400, 110),
    "KSampler": (320, 280),
    "VAEDecode": (320, 50),
    "SaveImage": (500, 560),
}


class EditError(ValueError):
    """An operation that can't be done as asked; the message says how to fix it."""


@dataclass
class EditResult:
    data: dict[str, Any]
    done: list[str] = field(default_factory=list)
    #: Findings that only say the workflow isn't finished (``UNFINISHED``).
    still: list[str] = field(default_factory=list)
    #: Changes to the odds worth testing against the file as it was.
    watch: list[str] = field(default_factory=list)
    #: Errors and warnings that were there before and still are.
    old: int = 0
    #: How many errors and warnings went away, and what the ones left say.
    fixed: int = 0
    left: list[str] = field(default_factory=list)


#: Checks that only mean "not finished yet": they never refuse an edit.
UNFINISHED = frozenset({"no_assembler", "no_image", "model_unwired", "assembler_unwired"})
#: Unfinished too while nothing in the workflow writes the variable yet: a
#: template written before the rows that set it (16/12 agent runs: refused 3
#: times mid-build). A row that sets it in the wrong order is still refused.
NOT_YET_SET = "missing_template_variable"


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


def check_fields(op: dict[str, Any]) -> None:
    """Refuse a field the op doesn't read, naming the ones it does."""
    known = FIELDS[op["op"]]
    extra = [str(k) for k in op if k != "op" and k not in known]
    if extra:
        near = [m for k in extra for m in difflib.get_close_matches(k, known, 1, 0.6)]
        raise EditError(
            f"{op['op']} has no field {', '.join(map(repr, extra))}"
            + (f" (did you mean {', '.join(near)}?)" if near else "")
            + f". Its fields: {', '.join(known)}."
        )
    spot = op.get("position")
    if "position" in known and spot not in (None, "start", "end"):
        raise EditError(f'position is "start" or "end", not {spot!r}; use before or after to name '
                        "a place in between.")


def truth(value: Any, name: str) -> bool:
    """A yes or no, also as the text a model may send."""
    if isinstance(value, bool):
        return value
    word = str(value).strip().lower()
    if word in ("true", "on", "yes", "1"):
        return True
    if word in ("false", "off", "no", "0"):
        return False
    raise EditError(f"{name} is true or false, not {value!r}.")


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
    # A type named where a title goes ("WP_ModelInfo"): fine when only one
    # node has it (the 16/12 agent runs tried this twice).
    typed = [n for n in nodes if str(n.get("type") or "").lower() == key.lower()]
    if len(typed) == 1:
        return typed[0]
    if len(typed) > 1:
        raise EditError(
            f"{len(typed)} nodes are {ref}: name one by id or title "
            f"({', '.join(_label(n) for n in typed)})."
        )
    shown = ", ".join(_label(n) for n in nodes[:15]) + (" …" if len(nodes) > 15 else "")
    raise EditError(
        f"No top-level node {ref!r}. Name a node by its id or title: {shown or 'none yet'} "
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


def settled(node: dict[str, Any], *widgets: str) -> None:
    """Refuse to change a widget whose two saved copies differ."""
    spec = _spec(str(node.get("type")))
    diff = copies.differences(
        node.get("widgets_values"), node.get("widgets_values_named"), spec.widgets)
    for name in widgets:
        if name in diff:
            raise EditError(
                f"{_label(node)} holds two different versions of {name}, so a change could drop "
                f"rows: {'; '.join(diff[name])}. ComfyUI opens the by-name copy. Settle it "
                f'first with {{"op": "use_copy", "node": "{node.get("id")}", "copy": "by_name" '
                'or "by_position"}; ask the user when it isn\'t clear which one is right.'
            )


def widget_set(node: dict[str, Any], name: str, value: Any, *, settle: bool = False) -> None:
    spec = _spec(str(node.get("type")))
    if name not in spec.widgets:
        raise EditError(
            f"{node.get('type')} has no widget {name!r}; its widgets are "
            f"{', '.join(w for w in spec.widgets if w != 'control_after_generate')}."
        )
    if not settle:
        settled(node, name)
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
        if key.isdigit() and not any(
            str((m.get("meta") or {}).get("name") or "").strip() == key for m in self.modules
        ):
            key = f"#{key}"  # a bare 1 is row #1 (16/12 agent runs)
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
        rows = ", ".join(
            f"#{i + 1} {(m.get('meta') or {}).get('name') or m.get('type')}"
            for i, m in enumerate(self.modules[:20])
        )
        raise EditError(
            f"No row {ref!r} in {_label(self.node)}. Its rows: {rows or 'none yet'}"
            + (" …" if len(self.modules) > 20 else "")
            + ". Name a row by #N, its name or _uid."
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


def open_body(data: dict[str, Any], op: dict[str, Any]) -> Body:
    """The Context an operation changes, refused while its copies differ."""
    body = Body(find_node(data, op.get("node")))
    settled(body.node, "wp_modules")
    return body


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


def infer_kind(kind: Any, payload: Any) -> str:
    """``kind`` as given, or read off the payload when it was left out or
    null (11 refused library writes in one agent run sent ``"kind": null``
    next to a wildcard payload)."""
    if isinstance(kind, str) and kind.strip():
        return kind.strip()
    if not isinstance(payload, dict):
        return ""
    for key, k in (("options", "wildcard"), ("rules", "derivation"),
                   ("source_wildcard_id", "constraint"), ("matrix", "constraint"),
                   ("values", "fixed_values"), ("template", "combine")):
        if key in payload:
            return k
    return ""


def _check_payload(kind: str, payload: Any) -> None:
    import engine.modules  # noqa: F401  (registers the handlers)
    from engine.modules.dispatcher import get_handler

    if kind not in KINDS:
        raise EditError("kind must be wildcard, fixed_values, combine, derivation or constraint.")
    if not isinstance(payload, dict):
        raise EditError("payload must be an object.")
    try:
        get_handler(kind).validate_payload(payload)
    except (ValueError, TypeError, KeyError) as exc:
        hint = _ITEM_SHAPES.get(kind, "") if "must be an object" in str(exc) else ""
        raise EditError(
            f"The engine refuses this {kind} payload: {exc}.{hint} "
            f"wp_guide topic={kind} shows the shape."
        ) from exc


def payload_faults(kind: str, payload: Any) -> dict[str, str]:
    """What the engine refuses in a payload, one entry per option, value or
    rule (its own check stops at the first). ``{}`` when it takes it."""
    import engine.modules  # noqa: F401  (registers the handlers)
    from engine.modules.dispatcher import get_handler

    def refused(p: Any) -> str:
        try:
            get_handler(kind).validate_payload(p)
        except (ValueError, TypeError, KeyError) as exc:
            return str(exc)
        return ""

    if kind not in KINDS or not isinstance(payload, dict):
        return {}
    whole = refused(payload)
    if not whole:
        return {}
    key = _ID_LISTS.get(kind)
    items = payload.get(key) if key else None
    out: dict[str, str] = {}
    if key and isinstance(items, list):
        base = refused({**payload, key: []})
        for i, it in enumerate(items):
            bad = refused({**payload, key: [it]})
            if bad and bad != base:
                name = str(it.get("id") or i) if isinstance(it, dict) else str(i)
                while name in out:
                    name += "'"
                out[name] = bad.replace(f"{key}[0]", f"{key}[{i}]")
    return out or {"payload": whole}


def _faults(data: dict[str, Any]) -> dict[str, tuple[str, dict[str, str]]]:
    """The rows with a refused payload → (what to call it, its faults), by
    ``_uid`` and by module id (a copied row only gets its own ``_uid`` once
    the node is written)."""
    out: dict[str, tuple[str, dict[str, str]]] = {}
    for n in _nodes(data):
        if n.get("type") != "WP_Context":
            continue
        try:
            body = Body(n)
        except EditError:
            continue
        for i, m in enumerate(body.modules):
            kind = str(m.get("type"))
            bad = payload_faults(kind, m.get("payload"))
            if bad:
                name = f"{_row_name(m)} (row {i + 1} of {_label(n)}, a {kind})"
                for key in (m.get("_uid"), f"id {m.get('id')}"):
                    had = out.get(f"{n.get('id')}/{key}", ("", {}))[1]
                    out[f"{n.get('id')}/{key}"] = (name, had | bad)
    return out


def _judge(was: dict[str, tuple[str, dict[str, str]]], data: dict[str, Any]) -> None:
    """Refuse edits that leave a payload the engine refuses, unless that part
    was refused before too: fixing one of two faults is a step forward."""
    for key, (name, bad) in _faults(data).items():
        before = was.get(key, ("", {}))[1]
        if "/id " not in key and not before:
            continue  # its module id says whether that is new
        new = [msg for part, msg in bad.items() if part not in before]
        if new and not ("payload" in before and len(bad) <= len(before)):
            kind = name.rsplit(" ", 1)[-1].rstrip(")")
            raise EditError(
                f"After these edits the engine refuses {name}: {'; '.join(new[:4])}. Put the ops "
                "that belong together in one call: only the result has to be right. "
                f"wp_guide topic={kind} shows the shape. Nothing was changed.")


# Shown when an agent sends plain text where a list item must be an object.
_ITEM_SHAPES = {
    "derivation": (
        ' Each rule is an object: {"branches": [{"condition": {"var": "x",'
        ' "op": "equals", "value": "a"}, "action": {"target_var": "y",'
        ' "mode": "replace", "value": "b"}}]}.'
    ),
    "fixed_values": ' Each value is an object: {"name": "x", "value": "text"}.',
}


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
    if kind == "fixed_values" and isinstance(payload, dict):
        _plain_values(payload)
    key = _ID_LISTS.get(kind)
    items = payload.get(key) if key and isinstance(payload, dict) else None
    if not isinstance(items, list):
        return []
    if kind == "wildcard":
        # A plain "red" in a wildcard's options is the option whose text is
        # "red": agents kept sending bare strings and losing a turn on it.
        for i, it in enumerate(items):
            if isinstance(it, (str, int, float)) and not isinstance(it, bool):
                items[i] = {"value": str(it), "weight": 1}
    taken = {str(it["id"]) for it in items if isinstance(it, dict) and it.get("id")}
    filled: list[str] = []
    for it in items:
        if isinstance(it, dict) and not it.get("id"):
            it["id"] = _module_id(taken)
            filled.append(it["id"])
    return filled


_NAME_VALUE = re.compile(r"^\s*\$?([A-Za-z_][A-Za-z0-9_]*)\s*[:=]\s*(.*)$", re.S)


def _plain_values(payload: dict[str, Any]) -> None:
    """Fixed values written the short ways agents send them (12 refused calls
    in one run of 17/12): ``{"mood": "calm"}`` for the whole list, or items
    ``"mood=calm"`` / ``"mood: calm"`` / ``{"mood": "calm"}``. Each becomes
    ``{"name": "mood", "value": "calm"}``. A bare text with no name stays
    as sent, so the engine's refusal still names the shape."""
    values = payload.get("values")
    if isinstance(values, dict):
        values = [{k: v} for k, v in values.items()]
    if not isinstance(values, list):
        return
    out: list[Any] = []
    for it in values:
        if isinstance(it, str):
            m = _NAME_VALUE.match(it)
            if m:
                it = {"name": m.group(1), "value": m.group(2).strip()}
        elif isinstance(it, dict) and len(it) == 1 and not ({"name", "value", "id"} & set(it)):
            (k, v), = it.items()
            if re.match(r"^\$?[A-Za-z_][A-Za-z0-9_]*$", str(k)) and not isinstance(v, (dict, list)):
                it = {"name": str(k).lstrip("$"), "value": v}
        out.append(it)
    _text_numbers(out)
    payload["values"] = out


def _workflow_ids(data: dict[str, Any]) -> set[str]:
    ids: set[str] = set()
    for n in _nodes(data):
        if n.get("type") == "WP_Context":
            try:
                ids |= {str(m.get("id")) for m in Body(n).modules}
            except EditError:
                continue
    return ids


def _wildcard_names(data: dict[str, Any], lib: Any) -> dict[str, str]:
    """id → name of the workflow's wildcards, and of the library's that no
    wildcard of the workflow shares its name with."""
    here: dict[str, str] = {}
    for n in _nodes(data):
        if n.get("type") == "WP_Context":
            try:
                here |= {str(m.get("id")): _row_name(m) for m in Body(n).modules
                         if m.get("type") == "wildcard"}
            except EditError:
                continue
    taken = {n.strip().lower() for n in here.values()}
    saved = lib.wildcards() if lib is not None else {}
    return {**{i: n for i, n in saved.items() if n.strip().lower() not in taken}, **here}


def op_add_module(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    body = open_body(data, op)
    if op.get("id"):
        mod = lib.module(str(op["id"])) if lib is not None else None
        if mod is None:
            raise EditError(
                f"No library module {op['id']!r}. Find it with wp_library search, "
                "or pass kind + name + payload to add a new one."
            )
        row = library_row(mod, body.taken)
        moved: dict[str, Any] = {}
    else:
        payload = op.get("payload")
        kind = infer_kind(op.get("kind"), payload)
        moved = _payload_instance_keys(kind, payload)
        fill_ids(kind, payload)
        if isinstance(payload, dict):
            from wp_agent.library_edit import name_ids

            # A rule added together with its wildcards can only name them.
            name_ids(kind, payload, _wildcard_names(data, lib))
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
    inst = _instance_fields(row["type"], op.get("instance"))
    if moved:
        inst = {**moved, **inst}
        note += f" (moved {', '.join(sorted(moved))} from the payload to instance)"
    if inst:
        row.setdefault("instance", {}).update(inst)
    if any(m.get("id") == row["id"] for m in body.modules):
        base = primary_binding(row)
        if base:
            new = next_suffix(base, body.bindings())
            row.setdefault("instance", {})["variable_binding"] = new
            note += f" (already in the node, so this copy writes ${new})"
    if op.get("binding"):
        row.setdefault("instance", {})["variable_binding"] = str(op["binding"]).lstrip("$")
    idx, owner = body.place(op)
    body.modules.insert(idx, row)
    body.adopt([row["_uid"]], owner)
    body.write()
    return f"added {_row_name(row)} to {_label(body.node)} as row {idx + 1}{note}"


def op_add_bundle(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    body = open_body(data, op)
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
    body = open_body(data, op)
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
    body = open_body(data, op)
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
    body = open_body(data, op)
    i = body.row_index(op.get("row"))
    row = body.modules.pop(i)
    body.write()
    return f"removed {_row_name(row)} (row {i + 1}) from {_label(body.node)}"


def op_remove_bundle(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = open_body(data, op)
    b = body.bundle(op.get("bundle"))
    uids = set(body.members.get(str(b["_uid"]), []))
    body.modules = [m for m in body.modules if m.get("_uid") not in uids]
    body.write()
    return f"removed bundle {b.get('name')!r} and its {len(uids)} modules from {_label(body.node)}"


def op_set_enabled(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    body = open_body(data, op)
    if "enabled" not in op:
        raise EditError("set_enabled needs enabled: true or false.")
    on = truth(op["enabled"], "enabled")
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
    body = open_body(data, op)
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


#: Payload keys a kind really has (the engine-parity samples): anything else
#: that is an instance field was meant for the row's ``instance``. The agent
#: runs of 16/12 put ``seed_scope: hold`` in a payload, where the engine never
#: reads it, so a "held" knight re-rolled every frame.
PAYLOAD_KEYS = frozenset({
    "options", "sub_categories", "tag_group_kinds", "tag_groups", "var_binding",
    "input_vars", "negative", "output_var", "template", "exceptions", "matrix",
    "source_wildcard_id", "target_wildcard_id", "target_select", "rules", "values",
})


def _instance_fields(kind: str, given: Any) -> dict[str, Any]:
    """A row's instance fields, checked against the engine's instance schema."""
    from engine.schemas.instance_schemas import INSTANCE_SCHEMAS, validate_instance

    if given is None:
        return {}
    if not isinstance(given, dict):
        raise EditError('instance is an object, e.g. {"seed_scope": "hold"}.')
    allowed = INSTANCE_SCHEMAS.get(kind, {})
    bad = validate_instance(kind, given)
    if bad:
        raise EditError(
            f"{'; '.join(bad)}. A {kind} row's instance fields: {', '.join(sorted(allowed))}."
        )
    scope = given.get("seed_scope")
    if scope is not None and scope not in ("hold", "vary"):
        raise EditError('seed_scope is "hold" (same pick on every frame) or "vary".')
    return dict(given)


def _payload_instance_keys(kind: str, payload: Any) -> dict[str, Any]:
    """Pop instance-only fields out of a new row's payload."""
    from engine.schemas.instance_schemas import INSTANCE_SCHEMAS

    if not isinstance(payload, dict):
        return {}
    keys = [k for k in payload if k in INSTANCE_SCHEMAS.get(kind, {}) and k not in PAYLOAD_KEYS]
    return _instance_fields(kind, {k: payload.pop(k) for k in keys}) if keys else {}


def op_set_instance(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    """Set a row's instance fields (seed_scope hold, pick range, match_variable …);
    a null value clears one."""
    body = open_body(data, op)
    i = body.row_index(op.get("row"))
    m = body.modules[i]
    fields = _instance_fields(str(m.get("type") or ""), op.get("fields"))
    if not fields:
        raise EditError('set_instance needs fields, e.g. {"seed_scope": "hold"}.')
    inst = m.setdefault("instance", {})
    for k, v in fields.items():
        if v is None:
            inst.pop(k, None)
        else:
            inst[k] = v
    body.write()
    shown = ", ".join(f"{k}={v!r}" for k, v in fields.items())
    return f"set {shown} on {_row_name(m)} in {_label(body.node)}"


def op_set_widget(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    node = find_node(data, op.get("node"))
    name = str(op.get("widget") or "")
    if name == "title":
        return op_set_title(data, {**op, "title": op.get("value")}, _lib)
    if name in ("wp_modules",):
        raise EditError("A Context's modules change through the module operations, not set_widget.")
    value = op.get("value")
    if name == "wp_toggles":
        value = _toggles_value(value)
    old = widget_get(node, name)
    if name == ROW_WIDGETS.get(str(node.get("type"))):
        kind = str(node.get("type"))
        had = {icon for _row, icon in unknown_icons(kind, {name: old})}
        for row, icon in unknown_icons(kind, {name: value}):
            if icon not in had:
                raise EditError(
                    f"{row} has icon {icon!r}, which doesn't exist and would draw blank. Use a "
                    f"real name{suggest(icon)} (wp_guide topic=icons lists them all)."
                )
    widget_set(node, name, value)
    said = copies.compare(old, value, "the old value", "the new one")
    return f"set {name} on {_label(node)}: {'; '.join(said) or 'the same as before'}"


def op_set_title(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    """Renames a node (the title the canvas shows). Agents kept trying
    set_widget 'title' (13 refused calls in one run of 17/12)."""
    node = find_node(data, op.get("node"))
    title = str(op.get("title") or "").strip()
    if not title:
        raise EditError("set_title needs a title, e.g. {\"op\": \"set_title\", "
                        "\"node\": \"Assembler\", \"title\": \"Main prompt\"}.")
    old = _label(node)
    node["title"] = title
    return f"renamed {old} to {title!r}"


def _toggles_value(value: Any) -> str:
    """A WP_Toggles widget value as the node stores it: a bare list of rows
    becomes ``{"version": 1, "mode": "any", "rows": [...]}``, and each
    toggle row gets its ``kind`` and an id (rows without one were dropped
    by the node, so the template read a $var nothing set: 25 refused edits
    in the agent runs of 16/12)."""
    data = value
    if isinstance(value, str):
        try:
            data = json.loads(value) if value.strip() else {}
        except ValueError as exc:
            raise EditError("wp_toggles must be JSON: {\"rows\": [{\"name\", \"var\", "
                            "\"on\"}]}.") from exc
    if isinstance(data, list):
        data = {"rows": data}
    if not isinstance(data, dict) or not isinstance(data.get("rows", []), list):
        raise EditError('wp_toggles is {"mode": "any"|"one", "rows": [{"name": "Rain", '
                        '"var": "rain", "on": false}, …]}.')
    data = {"version": 1, "mode": "any", **data}
    rows = []
    for row in data.get("rows") or []:
        if not isinstance(row, dict):
            raise EditError('each wp_toggles row is an object like {"name": "Rain", '
                            '"var": "rain", "on": false}.')
        row = {"kind": "toggle", **row}
        if row["kind"] == "toggle":
            var = str(row.get("var") or "").strip().lstrip("$")
            if not re.match(r"^[A-Za-z_][A-Za-z0-9_]*$", var):
                raise EditError(f"toggle row {row.get('name')!r} needs a var like rain.")
            row["var"] = var
            row.setdefault("name", var.replace("_", " ").capitalize())
            row["on"] = row.get("on") is True
        if not row.get("id"):
            row["id"] = secrets.token_hex(4)
        rows.append(row)
    data["rows"] = rows
    return json.dumps(data, ensure_ascii=False)


# ── nodes and wires ──────────────────────────────────────────────────────


def _slot(node: dict[str, Any], kind: str, type_name: str = CONTEXT) -> int:
    slots = node.get(kind) or []
    for i, s in enumerate(slots):
        if isinstance(s, dict) and s.get("type") == type_name:
            return i
    if kind == "inputs" and type_name == CONTEXT:
        raise EditError(
            f"{_label(node)} has no context input: it starts a chain. Wire from it "
            f"(wire from={node.get('id')} to=<next node>), not into it."
        )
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
    size = list(SIZES.get(node_type, (400, 300)))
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


# ── the image half ───────────────────────────────────────────────────────


def _core(data: dict[str, Any], node_type: str, x: float, y: float,
          inputs: list[tuple[str, str, bool]], outputs: list[tuple[str, str]],
          widgets: list[Any] | None, title: str | None = None) -> dict[str, Any]:
    """A plain ComfyUI node (not WP) as the frontend saves it. ``inputs`` are
    (name, type, is_widget)."""
    nid = max([int(data.get("last_node_id") or 0),
               *[int(n["id"]) for n in _nodes(data) if isinstance(n.get("id"), int)]]) + 1
    data["last_node_id"] = nid
    w, h = SIZES.get(node_type, (320, 120))
    node: dict[str, Any] = {
        "id": nid, "type": node_type, "pos": [x, y], "size": [w, h], "flags": {},
        "order": len(_nodes(data)), "mode": 0,
        "inputs": [{"localized_name": n, "name": n, "type": t, "link": None,
                    **({"widget": {"name": n}} if wid else {})} for n, t, wid in inputs],
        "outputs": [{"localized_name": n, "name": n, "type": t, "links": []}
                    for n, t in outputs],
        "properties": {"Node name for S&R": node_type},
        "widgets_values": widgets,
    }
    if title:
        node["title"] = title
    data["nodes"].append(node)
    return node


def _in_slot(node: dict[str, Any], name: str) -> int:
    for i, s in enumerate(node.get("inputs") or []):
        if isinstance(s, dict) and s.get("name") == name:
            return i
    raise EditError(f"{_label(node)} has no input {name}.")


def _out_slot(node: dict[str, Any], name: str) -> int:
    for i, s in enumerate(node.get("outputs") or []):
        if isinstance(s, dict) and s.get("name") == name:
            return i
    raise EditError(f"{_label(node)} has no output {name}.")


def _wire_named(data: dict[str, Any], src: dict[str, Any], out: str,
                dst: dict[str, Any], inp: str) -> None:
    o = _out_slot(src, out)
    _link(data, src, o, dst, _in_slot(dst, inp), str(src["outputs"][o]["type"]))


def op_add_render(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    """The image half after an Assembler: checkpoint → two text encodes (its
    prompt and negative) → KSampler on an empty latent → VAE decode → Save.
    A WP Model Info whose ``model`` input is free gets the checkpoint's
    MODEL, so it reads the real model in ComfyUI."""
    asms = [n for n in _nodes(data) if n.get("type") == "WP_PromptAssembler"]
    asm = find_node(data, op["assembler"]) if op.get("assembler") is not None else \
        (asms[-1] if asms else None)
    if asm is None or asm.get("type") != "WP_PromptAssembler":
        raise EditError("add_render needs a WP Prompt Assembler to take the prompt from: "
                        "add one first, or pass assembler=<its id or title>.")
    for out in asm.get("outputs") or []:
        if isinstance(out, dict) and out.get("name") in ("prompt", "negative") \
                and out.get("links"):
            raise EditError(f"{_label(asm)}'s {out['name']} output is already wired: "
                            "this workflow seems to render already.")
    pos, size = asm.get("pos"), asm.get("size")
    ax = float(pos[0]) if isinstance(pos, list) else 0.0
    ay = float(pos[1]) if isinstance(pos, list) else 0.0
    aw = float(size[0]) if isinstance(size, list) else 500.0
    x0, gap = ax + aw + 80, 40.0
    width, height = int(op.get("width") or 1024), int(op.get("height") or 1024)
    ckpt = _core(data, "CheckpointLoaderSimple", x0, ay, [("ckpt_name", "COMBO", True)],
                 [("MODEL", "MODEL"), ("CLIP", "CLIP"), ("VAE", "VAE")],
                 [str(op.get("checkpoint") or "pick a checkpoint.safetensors")],
                 "Checkpoint")
    pos_enc = _core(data, "CLIPTextEncode", x0, ay + 100 + gap,
                    [("clip", "CLIP", False), ("text", "STRING", True)],
                    [("CONDITIONING", "CONDITIONING")], [""], "Positive")
    neg_enc = _core(data, "CLIPTextEncode", x0, ay + 260 + 2 * gap,
                    [("clip", "CLIP", False), ("text", "STRING", True)],
                    [("CONDITIONING", "CONDITIONING")], [""], "Negative")
    latent = _core(data, "EmptyLatentImage", x0, ay + 420 + 3 * gap,
                   [("width", "INT", True), ("height", "INT", True),
                    ("batch_size", "INT", True)], [("LATENT", "LATENT")],
                   [width, height, 1], "Image size")
    x1 = x0 + 490 + 80
    sampler = _core(data, "KSampler", x1, ay,
                    [("model", "MODEL", False), ("positive", "CONDITIONING", False),
                     ("negative", "CONDITIONING", False), ("latent_image", "LATENT", False),
                     ("seed", "INT", True), ("steps", "INT", True), ("cfg", "FLOAT", True),
                     ("sampler_name", "COMBO", True), ("scheduler", "COMBO", True),
                     ("denoise", "FLOAT", True)], [("LATENT", "LATENT")],
                    [0, "randomize", int(op.get("steps") or 25), float(op.get("cfg") or 6),
                     "euler_ancestral", "normal", 1], "Sampler")
    decode = _core(data, "VAEDecode", x1, ay + 280 + gap,
                   [("samples", "LATENT", False), ("vae", "VAE", False)],
                   [("IMAGE", "IMAGE")], None, "Decode")
    save = _core(data, "SaveImage", x1 + 320 + 80, ay,
                 [("images", "IMAGE", False), ("filename_prefix", "STRING", True)], [],
                 [str(op.get("prefix") or "wp")], "Save")
    _wire_named(data, ckpt, "CLIP", pos_enc, "clip")
    _wire_named(data, ckpt, "CLIP", neg_enc, "clip")
    _wire_named(data, asm, "prompt", pos_enc, "text")
    _wire_named(data, asm, "negative", neg_enc, "text")
    _wire_named(data, ckpt, "MODEL", sampler, "model")
    _wire_named(data, pos_enc, "CONDITIONING", sampler, "positive")
    _wire_named(data, neg_enc, "CONDITIONING", sampler, "negative")
    _wire_named(data, latent, "LATENT", sampler, "latent_image")
    _wire_named(data, sampler, "LATENT", decode, "samples")
    _wire_named(data, ckpt, "VAE", decode, "vae")
    _wire_named(data, decode, "IMAGE", save, "images")
    msg = (f"added the image half after {_label(asm)}: checkpoint, positive and negative "
           "encodes, image size, sampler, decode and save")
    infos = [n for n in _nodes(data) if n.get("type") == "WP_ModelInfo"]
    for info in infos:
        try:
            slot = _in_slot(info, "model")
        except EditError:
            continue
        if info["inputs"][slot].get("link") is None:
            _link(data, ckpt, 0, info, slot, "MODEL")
            msg += f"; {_label(info)} reads the checkpoint's model"
    if not op.get("checkpoint"):
        msg += " (pick the checkpoint file in ComfyUI)"
    return msg


HANDLERS = {
    "add_module": op_add_module,
    "add_bundle": op_add_bundle,
    "move_module": op_move_module,
    "move_bundle": op_move_bundle,
    "remove_module": op_remove_module,
    "remove_bundle": op_remove_bundle,
    "set_enabled": op_set_enabled,
    "set_binding": op_set_binding,
    "set_instance": op_set_instance,
    "set_widget": op_set_widget,
    "set_title": op_set_title,
    "add_node": op_add_node,
    "wire": op_wire,
    "add_render": op_add_render,
}


def _handlers() -> dict[str, Any]:
    from wp_agent import parts, repair, shape  # they build on this module

    return {**HANDLERS, **parts.HANDLERS, **shape.HANDLERS, **repair.HANDLERS}


def _problems(
    data: dict[str, Any], library: list[str] | None, canvas: bool
) -> dict[tuple[str, ...], str]:
    """Errors and warnings (an order mistake is usually a canvas warning)."""
    from wp_agent.checks import check_workflow, keyed
    from wp_agent.workflow import load_workflow

    res = check_workflow(load_workflow(copy.deepcopy(data)), library=library, canvas=canvas)
    return {
        key: f"{f.severity}: {f.message}"
        for key, f in keyed(res.findings).items()
        if f.severity in ("error", "warning")
    }


def _per_node(found: dict[tuple[str, ...], str]) -> Counter[tuple[str, ...]]:
    """How many of each check each node has."""
    return Counter(k[:2] for k in found)


def _only_rows(data: dict[str, Any]) -> dict[tuple[str, str, str], tuple[str, bool]]:
    """Every source tag of every constraint row → (its name, has an ``only``)."""
    from wp_agent.parts import cells, source_tags

    out: dict[tuple[str, str, str], tuple[str, bool]] = {}
    for n in _nodes(data):
        if n.get("type") != "WP_Context":
            continue
        try:
            body = Body(n)
        except EditError:
            continue
        for m in body.modules:
            if m.get("type") == "constraint":
                for tag in source_tags(m):
                    only = any(c.get("mode") == "only" for c in cells(m, tag).values())
                    out[(str(n.get("id")), str(m.get("_uid")), tag)] = (
                        f"{_row_name(m)} in {_label(n)}", only)
    return out


def _written_vars(data: dict[str, Any]) -> set[str]:
    """Every variable a row of a Context-like node writes."""
    out: set[str] = set()
    for n in _nodes(data):
        try:
            out |= Body(n).bindings()
        except EditError:
            continue
    return out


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
    if isinstance(ops, dict):
        ops = [ops]
    if not isinstance(ops, list) or not ops:
        raise EditError(
            "ops must be a non-empty list, e.g. "
            '[{"op": "move_module", "node": "5", "row": "Hair", "after": "Mood"}].'
        )
    out = copy.deepcopy(data)
    library = lib.ids() if lib is not None else None
    first = before = _problems(out, library, canvas)
    faults = _faults(out)
    surfaced: list[str] = []
    only_before = _only_rows(out)
    handlers = _handlers()
    done: list[str] = []
    for n, op in enumerate(ops, 1):
        if not isinstance(op, dict) or op.get("op") not in handlers:
            raise EditError(f"op {n}: 'op' must be one of {', '.join(OPS)}.")
        try:
            check_fields(op)
            done.append(handlers[op["op"]](out, op, lib))
        except EditError as exc:
            raise EditError(f"op {n} ({op['op']}): {exc} Nothing was changed.") from exc
        if op["op"] == "use_copy":
            # What the chosen copy has wrong was in the file already.
            before = before | _problems(out, library, canvas)
            faults |= _faults(out)
        elif op["op"] == "repair":
            # Copies with ids of their own are checked one by one from here
            # on: what that shows was wrong all along, and is said.
            now = _problems(out, library, canvas)
            had, has = _per_node(before), _per_node(now)
            surfaced += [msg for k, msg in now.items()
                         if k not in before and has[k[:2]] > had[k[:2]]]
            before = before | now
            faults |= _faults(out)
    _judge(faults, out)
    after = _problems(out, library, canvas)
    added = {k: msg for k, msg in after.items() if k not in before}
    # What only says the workflow isn't finished yet (no Assembler after a
    # new Context, no image half, Model Info's model not wired) never
    # refuses a batch: a workflow built step by step passes through them
    # (about 30 refused edits in the agent runs of 16/12). They are
    # reported as ``still_to_do``.
    written = _written_vars(out)

    def unfinished(k: tuple[str, ...], msg: str) -> bool:
        if k[0] in UNFINISHED:
            return True
        names = set(re.findall(r"\$([A-Za-z_]\w*)", msg))
        return k[0] == NOT_YET_SET and bool(names) and not names & written

    new = [f"{k[1]} {k[0]}: {msg}" for k, msg in added.items() if not unfinished(k, msg)]
    if new and not force:
        raise EditError(
            "These edits would add problems, so nothing was changed:\n- "
            + "\n- ".join(new)
            + "\nFix the plan (wp_order_explain helps with order), or pass force=true."
        )
    result = EditResult(out, done)
    result.old = sum(1 for k, msg in after.items() if k in before and not unfinished(k, msg))
    only_after = _only_rows(out)
    rows_after = {k[:2] for k in only_after}
    result.watch = [
        f"{name}: {k[2]} no longer has an 'only', so every tag it kept out can roll again."
        for k, (name, only) in only_before.items()
        if only and not only_after.get(k, ("", False))[1] and k[:2] in rows_after
    ]
    if surfaced:
        result.watch.append("The repair made problems visible that were hidden before: "
                            + "; ".join(surfaced[:6]))
    was, now = _per_node(first), _per_node(after)
    result.fixed = sum(max(0, n - now[k]) for k, n in was.items())
    result.left = [f"{k[1]} {k[0]}: {msg}" for k, msg in after.items() if not unfinished(k, msg)]
    result.still = [f"{k[1]} {k[0]}: {msg}" for k, msg in after.items() if unfinished(k, msg)]
    return result, new

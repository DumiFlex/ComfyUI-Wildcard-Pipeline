"""Edits to one part of a node: a switch row, a rule cell, one option.

``set_widget`` and a whole new payload make an agent send back everything it
read, which costs a lot and loses rows when it slips (one wrote a script to
rewrite the JSON instead). These operations name the part and the new value:

- ``set_row`` / ``add_row`` / ``remove_row`` / ``move_row``: the rows of WP
  Toggles, WP Slider, WP Seeds and WP Context Injector;
- ``set_cell``: one source tag → target tag cell of a constraint;
- ``set_part``: anything else, by path, in a module's payload or a node's
  JSON widget;
- ``use_copy``: settles a node whose two saved copies differ (`wp_agent.copies`).

Every one says in its answer what the part is now.
"""
from __future__ import annotations

import copy
import json
import math
import re
import secrets
from typing import Any

from wp_agent import copies
from wp_agent import edit as E
from wp_agent.edit import EditError
from wp_agent.icons import ROW_WIDGETS, clean, icon_names, suggest

VAR = re.compile(r"^[A-Za-z][A-Za-z0-9_]*$")
HEX = re.compile(r"^#[0-9a-fA-F]{6}$")

# What each kind of row takes. "flag" is stored only as true; "text?" goes
# away when empty; the rest is checked by `_value`.
_LOOKS = {"icon": "icon", "icon_color": "color", "text_color": "color", "tint": "color"}
_LABEL = {"name": "name", "icon": "icon", "hex": "color", "color": "1-8", "collapsed": "bool"}
FIELDS: dict[str, dict[str, str]] = {
    "toggle": {
        "name": "name", "var": "var", "on": "bool", "value": "text?", "negative": "text?",
        "off_value": "text?", "off_negative": "text?", "on_label": "text?", "off_label": "text?",
        "needs": "needs", "visible": "flag", "upstream": "flag", "hide_var": "flag",
        "style": "switch|checkbox|buttons|chip", "frames": "frames", **_LOOKS,
    },
    "slider": {
        "name": "name", "var": "var", "value": "number", "min": "number", "max": "number",
        "step": "number", "decimals": "0-6", "mode": "number|text|words", "text": "text?",
        "negative": "text?", "words": "words", "internal": "flag", "free": "flag",
        "marks": "flag", "hide_var": "flag", "style": "row|bar|fader", "frames": "frames",
        **_LOOKS,
    },
    "seed": {
        "name": "name", "mode": "follow|random|fixed", "value": "seed",
        "per_frame": "new|same", **_LOOKS,
    },
    "row": {
        "binding": "var", "template": "text?", "negative": "text?", "enabled": "bool",
        "internal": "bool",
    },
    "label": _LABEL,
}
#: Fields that go with wires or other nodes, which only the canvas keeps in step.
CANVAS_ONLY = frozenset({
    "pin", "out", "out_type", "control", "groups", "invert", "hide_dot", "lock", "lock_targets",
    "levels", "locks", "slot_name", "slot_label", "id", "_uid", "kind",
})
_KIND = {"WP_Toggles": "toggle", "WP_Seeds": "seed", "WP_ContextInjector": "row"}


def _show(v: Any, most: int = 80) -> str:
    text = json.dumps(v, ensure_ascii=False)
    return text if len(text) <= most else text[:most] + "…"


# ── rows of Toggles, Slider, Seeds and the Injector ──────────────────────


class Rows:
    """One node's rows, read from and written back to its widget."""

    def __init__(self, data: dict[str, Any], op: dict[str, Any]):
        self.node = E.find_node(data, op.get("node"))
        kind = str(self.node.get("type"))
        self.widget = ROW_WIDGETS.get(kind, "")
        if not self.widget:
            extra = " A WP Context's rows change with set_enabled, set_instance, set_part, " \
                "set_cell, move_module …" if kind == "WP_Context" else ""
            raise EditError(
                f"{E._label(self.node)} is a {kind}: row operations work on WP Toggles, "
                f"WP Slider, WP Seeds and WP Context Injector.{extra}"
            )
        E.settled(self.node, self.widget)
        self.kind = _KIND.get(kind, "slider")
        self.fixed = kind in ("WP_Slider2D", "WP_Slider3D")
        raw = E.widget_get(self.node, self.widget)
        self.was_text = not isinstance(raw, (dict, list))
        try:
            cfg = json.loads(raw) if isinstance(raw, str) and raw.strip() else copy.deepcopy(raw)
        except ValueError as exc:
            raise EditError(f"{E._label(self.node)}'s {self.widget} isn't JSON ({exc}).") from exc
        cfg = {"rows": cfg} if isinstance(cfg, list) else (cfg or {})
        if not isinstance(cfg, dict) or not isinstance(cfg.get("rows", []), list):
            raise EditError(f"{E._label(self.node)}'s {self.widget} isn't in the expected shape.")
        self.cfg = {"version": 1, **cfg}
        self.rows: list[dict[str, Any]] = [r for r in cfg.get("rows") or [] if isinstance(r, dict)]

    def kind_of(self, row: dict[str, Any]) -> str:
        return "label" if row.get("kind") == "label" else self.kind

    def name(self, row: dict[str, Any]) -> str:
        var = row.get("var") or row.get("binding")
        name = row.get("name") or var or row.get("id") or row.get("_uid")
        return f"{name} (${var})" if var and var != name else str(name)

    def find(self, ref: Any) -> int:
        key = str(ref if ref is not None else "").strip()
        if key.startswith("#") and key[1:].isdigit() and 0 < int(key[1:]) <= len(self.rows):
            return int(key[1:]) - 1
        low = key.lstrip("$").lower()
        for fields in (("id", "_uid"), ("name",), ("var", "binding")):
            hits = [i for i, r in enumerate(self.rows)
                    if low and low in (str(r.get(f) or "").strip().lower() for f in fields)]
            if len(hits) == 1:
                return hits[0]
            if hits:
                raise EditError(
                    f"{len(hits)} rows in {E._label(self.node)} are called {ref!r}: name one by "
                    f"#N ({', '.join(f'#{i + 1} {self.name(self.rows[i])}' for i in hits)})."
                )
        shown = ", ".join(f"#{i + 1} {self.name(r)}" for i, r in enumerate(self.rows[:30]))
        raise EditError(f"No row {ref!r} in {E._label(self.node)}. Its rows: {shown or 'none'}.")

    def write(self) -> None:
        self.cfg["rows"] = self.rows
        value: Any = json.dumps(self.cfg, ensure_ascii=False) if self.was_text else self.cfg
        E.widget_set(self.node, self.widget, value)

    # one field
    def set(self, row: dict[str, Any], given: Any) -> list[str]:
        kind = self.kind_of(row)
        table = FIELDS[kind]
        if not isinstance(given, dict) or not given:
            raise EditError(f"fields is an object, e.g. {{\"icon\": \"star\"}}. A {kind} row "
                            f"takes {', '.join(table)}.")
        said: list[str] = []
        for key, value in given.items():
            if key in CANVAS_ONLY:
                raise EditError(f"{key} goes with wires or other nodes: change it in ComfyUI.")
            want = table.get(key)
            if want is None:
                raise EditError(f"A {kind} row has no {key!r}. It takes {', '.join(table)}.")
            old = row.get(key)
            new = self._value(row, key, want, value)
            if new is None:
                row.pop(key, None)
            else:
                row[key] = new
            if old != new:
                said.append(f"{key} {_show(old) if old is not None else 'unset'} → "
                            f"{_show(new) if new is not None else 'unset'}")
        return said

    def _value(self, row: dict[str, Any], key: str, want: str, v: Any) -> Any:
        """The value to store for one field (None: leave the field out)."""
        def bad(need: str) -> EditError:
            return EditError(f"{key} is {need}, not {_show(v)}.")

        if v is None:
            if want in ("name", "var", "bool", "number", "seed", "0-6") or "|" in want:
                raise EditError(f"{key} can't be cleared, give it a value.")
            return None
        if want in ("bool", "flag"):
            if not isinstance(v, bool):
                raise bad("true or false")
            return (v or None) if want == "flag" else v
        if want in ("number", "seed", "0-6", "1-8"):
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
                raise bad("a number")
            if want == "number":
                return v
            lo, hi = {"seed": (0, 2**50 - 1), "0-6": (0, 6), "1-8": (1, 8)}[want]
            if v != int(v) or not lo <= v <= hi:
                raise bad(f"a whole number from {lo} to {hi}")
            return int(v)
        if want == "frames":
            ok = bool if self.kind == "toggle" else (int, float)
            if not isinstance(v, dict) or not all(
                str(k).isdigit() and isinstance(x, ok)
                and (self.kind == "toggle" or not isinstance(x, bool)) for k, x in v.items()
            ):
                raise bad('an object of 0-based frames, e.g. {"0": '
                          + ("true}" if self.kind == "toggle" else "0.5}"))
            if v and (row.get("control") or row.get("levels")):
                raise EditError("This row switches other nodes, which works for the whole run, "
                                "so it can't have a value per frame.")
            return {str(k): x for k, x in v.items()} or None
        if want == "words":
            if not isinstance(v, list) or not all(
                isinstance(w, dict) and isinstance(w.get("word"), str)
                and not set(w) - {"word", "upto", "negative"}
                and isinstance(w.get("upto", 0), (int, float)) for w in v
            ):
                raise bad('a list like [{"word": "close", "upto": 0.3}, {"word": "far"}]')
            return v
        if not isinstance(v, str):
            raise bad("text")
        text = v.strip()
        if want == "name":
            if not text:
                raise bad("a name")
            same = [r for r in self.rows if r is not row and self.kind == "seed"
                    and " ".join(str(r.get("name") or "").split()).lower()
                    == " ".join(text.split()).lower()]
            if same:
                raise EditError(f"Another seed is called {text!r}; seeds are told apart by name.")
            return text
        if want == "var":
            text = text.lstrip("$")
            if not VAR.match(text):
                raise bad("a variable name like rain")
            if any(r is not row and (r.get("var") or r.get("binding")) == text
                   for r in self.rows):
                raise EditError(f"Another row of {E._label(self.node)} already writes ${text}.")
            return text
        if want == "icon":
            if text and clean(text) not in icon_names():
                raise EditError(f"There is no icon {v!r}, so it would draw blank. Use a real "
                                f"name{suggest(text)} (wp_guide topic=icons lists them all).")
            return clean(text) if text else None
        if want == "color":
            if text and not HEX.match(text):
                raise bad("a colour like #8ab4f8")
            return text.lower() or None
        if want == "needs":
            if not text:
                return None
            other = self.rows[self.find(text)]
            if other is row or other.get("kind") == "label":
                raise bad("another toggle of this node")
            return other.get("id")
        if "|" in want:
            if text not in want.split("|"):
                raise bad(f"one of {want.replace('|', ', ')}")
            return text
        return v or None  # text?

    def tidy(self, row: dict[str, Any], given: dict[str, Any]) -> str:
        """Keep the node's own rules after a change; returns what to add to
        the answer."""
        note = ""
        if self.kind == "slider" and self.kind_of(row) == "slider":
            lo, hi = float(row.get("min", 0)), float(row.get("max", 1))
            if lo >= hi:
                raise EditError(f"min {lo:g} must be below max {hi:g}.")
            values = [row.get("value", lo), *(row.get("frames") or {}).values()]
            out = [v for v in values if not lo <= float(v) <= hi]
            if out:
                raise EditError(f"{self.name(row)}: {out[0]:g} is outside {lo:g} to {hi:g}; "
                                "set min or max too.")
            if float(row.get("step", 0.05)) <= 0:
                raise EditError("step must be above 0.")
        if self.kind == "toggle" and self.cfg.get("mode") == "one" and "on" in given:
            if row.get("on"):
                off = [r for r in self.rows if r is not row and r.get("on") is True]
                for r in off:
                    r["on"] = False
                if off:
                    note += f"; {', '.join(self.name(r) for r in off)} went off (Pick one)"
            elif self.cfg.get("pick_required") and not any(r.get("on") for r in self.rows):
                raise EditError("This node always has one on: switch another one on instead.")
        if given.get("on") is not None and row.get("upstream"):
            note += "; a yes/no value upstream still wins over this switch"
        if given.get("on") is not None and row.get("frames") and "frames" not in given:
            note += "; its per-frame values still win on their frames"
        if "on" in given and row.get("control"):
            note += (f"; on the canvas this toggle also {row['control']}s nodes, which follows "
                     "when the file is opened (test with modes)")
        if self.kind == "seed" and "name" in given:
            note += ("; a Follow seed is made from its name, so its numbers change, and a "
                     "Context that takes it by the old name has to be pointed at the new one")
        return note


def _slug(name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    return slug if slug[:1].isalpha() else f"t_{slug}" if slug else ""


def op_set_row(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    rows = Rows(data, op)
    row = rows.rows[rows.find(op.get("row"))]
    was = rows.name(row)
    fields = op.get("fields")
    said = rows.set(row, fields)
    note = rows.tidy(row, fields if isinstance(fields, dict) else {})
    rows.write()
    return f"{was} in {E._label(rows.node)}: {', '.join(said) or 'already like that'}{note}"


def _spot(rows: Rows, op: dict[str, Any]) -> int:
    if op.get("before") is not None:
        return rows.find(op["before"])
    if op.get("after") is not None:
        return rows.find(op["after"]) + 1
    return 0 if op.get("position") == "start" else len(rows.rows)


def _grow(rows: Rows) -> None:
    if rows.fixed:
        raise EditError(f"{E._label(rows.node)} has its axes only: set_row changes them, rows "
                        "can't be added, removed or moved.")


def op_add_row(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    rows = Rows(data, op)
    _grow(rows)
    fields = op.get("fields")
    if not isinstance(fields, dict):
        raise EditError('add_row needs fields, e.g. {"name": "Rain", "var": "rain"}.')
    fields = dict(fields)
    label = fields.pop("kind", None) == "label"
    if label and rows.kind == "row":
        raise EditError("The Injector has no groups.")
    row: dict[str, Any] = {"id": secrets.token_hex(4), "kind": "label" if label else rows.kind}
    if label:
        row |= {"name": "Group", "color": 1}
    elif rows.kind == "row":
        if not fields.get("binding") or not fields.get("template"):
            raise EditError("An Injector row added here writes a text to a variable: it needs "
                            "binding and template. A row for a wired input comes from wiring "
                            "it in ComfyUI.")
        row = {"_uid": secrets.token_hex(6), "kind": "general", "slot_name": "",
               "enabled": True, "internal": False, "_collapsed": True}
    else:
        if not str(fields.get("name") or "").strip():
            fields["name"] = str(fields.get("var") or "").strip("$ ").replace("_", " ").capitalize()
        if rows.kind != "seed" and not fields.get("var"):
            fields["var"] = _slug(str(fields["name"]))
        row |= {"pin": False, "out": 0}
        row |= {
            "toggle": {"on": False, "style": "switch"},
            "slider": {"min": 0, "max": 1, "step": 0.05, "decimals": 2, "mode": "number",
                       "style": "row"},
            "seed": {"mode": "follow", "value": secrets.randbelow(2**50), "per_frame": "new"},
        }[rows.kind]
    at = _spot(rows, op)
    rows.set(row, fields)
    if row.get("kind") == "slider":
        row.setdefault("value", row["min"])
    rows.rows.insert(at, row)
    note = rows.tidy(row, fields)
    rows.write()
    return f"added {rows.name(row)} to {E._label(rows.node)} as row {at + 1}{note}"


def op_remove_row(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    rows = Rows(data, op)
    _grow(rows)
    i = rows.find(op.get("row"))
    row = rows.rows[i]
    if row.get("pin") or row.get("control") or row.get("levels") or row.get("lock") or (
        rows.kind == "row" and row.get("slot_name")
    ):
        raise EditError(f"{rows.name(row)} has a wire or drives other nodes: remove it in "
                        "ComfyUI, or switch it off with set_row.")
    users = [rows.name(r) for r in rows.rows if row.get("id") and r.get("needs") == row["id"]]
    if users:
        raise EditError(f"{', '.join(users)} needs {rows.name(row)}: clear that first "
                        '(set_row fields {"needs": null}).')
    del rows.rows[i]
    if row.get("on") and rows.cfg.get("mode") == "one" and rows.cfg.get("pick_required"):
        raise EditError("This node always has one on: switch another one on first.")
    rows.write()
    return f"removed {rows.name(row)} (row {i + 1}) from {E._label(rows.node)}"


def op_move_row(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    rows = Rows(data, op)
    _grow(rows)
    i = rows.find(op.get("row"))
    row = rows.rows.pop(i)
    try:
        at = _spot(rows, op)
    except EditError as exc:
        raise EditError(f"{exc} (A row can't be placed beside itself.)") from exc
    rows.rows.insert(at, row)
    rows.write()
    return f"moved {rows.name(row)} in {E._label(rows.node)} from row {i + 1} to row {at + 1}"


# ── a constraint's cells ─────────────────────────────────────────────────

MODES = ("exclude", "only", "boost", "reduce", "allow")
_FACTOR = {"exclude": 0, "only": 1, "allow": 1, "boost": 2, "reduce": 0.5}


def _linked(m: dict[str, Any], lib: Any) -> bool:
    """The row is a copy of a library module, whose payload should stay as
    the library has it."""
    if m.get("payload_hash") or m.get("bundle_origin"):
        return True
    return lib is not None and lib.module(str(m.get("id") or "")) is not None


def cells(m: dict[str, Any], source: str) -> dict[str, dict[str, Any]]:
    """One source tag's cells as the run sees them: the payload's, with this
    row's per-use changes on top (`constraint_handler.resolve`)."""
    from engine.modules._keys import encode_key

    payload = m.get("payload") if isinstance(m.get("payload"), dict) else {}
    inst = m.get("instance") if isinstance(m.get("instance"), dict) else {}
    base = (payload.get("matrix") or {}).get(source)
    out = {t: dict(c) for t, c in (base or {}).items() if isinstance(c, dict)}
    modes, factors = (inst.get(f"cell_{k}_overrides") or {} for k in ("mode", "factor"))
    for field, given in (("mode", modes), ("factor", factors)):
        for key, v in given.items():
            try:
                src, tgt = json.loads(key)
            except ValueError:
                continue
            if src == source:
                out.setdefault(tgt, {"mode": "allow", "factor": 1})[field] = v
    off = set(inst.get("disabled_matrix_cells") or [])
    return {t: c for t, c in out.items() if encode_key([source, t]) not in off}


def source_tags(m: dict[str, Any]) -> list[str]:
    payload = m.get("payload") if isinstance(m.get("payload"), dict) else {}
    inst = m.get("instance") if isinstance(m.get("instance"), dict) else {}
    out = list(payload.get("matrix") or {})
    for key in inst.get("cell_mode_overrides") or {}:
        try:
            out.append(json.loads(key)[0])
        except (ValueError, IndexError, TypeError):
            continue
    return list(dict.fromkeys(out))


def _tags(wildcard: dict[str, Any] | None) -> tuple[list[str], dict[str, list[str]]]:
    """A wildcard payload's tags, and its ``accepts`` groups → members."""
    if not wildcard:
        return [], {}
    tags = [str(t) for t in wildcard.get("sub_categories") or []]
    for o in wildcard.get("options") or []:
        tags += [str(t) for t in (o.get("sub_categories") or [] if isinstance(o, dict) else [])]
    kinds = wildcard.get("tag_group_kinds") or {}
    groups: dict[str, list[str]] = {}
    for g, members in (wildcard.get("tag_groups") or {}).items():
        if isinstance(members, list):
            tags += [str(t) for t in members]
            if kinds.get(g) == "accepts":
                groups[str(g)] = [str(t) for t in members]
    return list(dict.fromkeys(tags)), groups


def _wildcard(data: dict[str, Any], lib: Any, wid: str) -> dict[str, Any] | None:
    for n in E._nodes(data):
        if n.get("type") == "WP_Context":
            try:
                mods = E.Body(n).modules
            except EditError:
                continue
            for m in mods:
                if m.get("id") == wid and isinstance(m.get("payload"), dict):
                    return m["payload"]
    mod = lib.module(wid) if lib is not None else None
    return (mod or {}).get("payload")


def effect(source: str, row: dict[str, dict[str, Any]], tags: list[str],
           groups: dict[str, list[str]]) -> str:
    """What one source tag does to the target's tags, in words."""
    ruled = {t: c for t, c in row.items() if c.get("mode") != "allow"}
    if not ruled:
        return f"{source} now changes nothing"

    def word(t: str) -> str:
        c = ruled[t]
        return f"{t} ×{c.get('factor', 1):g}" if c.get("mode") in ("boost", "reduce") else t

    out = [t for t, c in ruled.items() if c.get("mode") == "exclude"]
    kept = [t for t in ruled if t not in out]
    if not any(c.get("mode") == "only" for c in ruled.values()):
        text = f"with {source}: " + ", ".join(
            [f"never {t}" for t in out] + [word(t) for t in kept])
        return text + "; every other tag rolls as usual"
    free = {t for g in groups.values() if not any(m in ruled for m in g) for t in g}
    shut = [t for t in tags if t not in kept and t not in free]
    text = f"with {source}: only {', '.join(word(t) for t in kept)}"
    if shut:
        text += f"; shut out: {', '.join(shut)}"
    return text + " (and options with no tag)" if shut or not tags else text


def read_cell(
    op: dict[str, Any], src_w: dict[str, Any] | None, tgt_w: dict[str, Any] | None,
) -> tuple[str, str, Any, float, list[str], dict[str, list[str]]]:
    """A cell as asked for: ``(source, target, mode, factor, the target's
    tags, its accepts groups)``, checked against the two wildcards."""
    ends: dict[str, str] = {}
    known: list[str] = []
    groups: dict[str, list[str]] = {}
    for end, w in (("source", src_w), ("target", tgt_w)):
        tag = str(op.get(end) or "").strip()
        known, groups = _tags(w)
        if not tag or (known and tag not in known):
            raise EditError(
                f"{end} must be a tag of the {end} wildcard"
                + (f", not {tag!r}" if tag else "")
                + (f". It has: {', '.join(known)}." if known else ".")
            )
        ends[end] = tag
    mode = op.get("mode")
    if mode is not None and mode not in MODES:
        raise EditError(f"mode is {', '.join(MODES)}, or null for no rule; not {mode!r}.")
    factor = op.get("factor")
    if factor is None:
        factor = _FACTOR.get(str(mode), 1)
    elif isinstance(factor, bool) or not isinstance(factor, (int, float)) \
            or not math.isfinite(factor) or factor < 0:
        raise EditError("factor is a number from 0 up (2 = twice as likely).")
    elif mode not in ("boost", "reduce"):
        raise EditError("Only boost and reduce take a factor.")
    elif (mode == "boost") != (factor > 1):
        raise EditError("boost takes a factor above 1, reduce one below 1.")
    return ends["source"], ends["target"], mode, factor, known, groups


def write_cell(payload: dict[str, Any], source: str, target: str, mode: Any,
               factor: float) -> None:
    """One cell of a payload's matrix; a null mode takes it out."""
    matrix = payload.setdefault("matrix", {})
    row = matrix.setdefault(source, {})
    row.pop(target, None)
    if mode is not None:
        row[target] = {"mode": mode, "factor": factor}
    if not row:
        del matrix[source]


def cell_effect(m: dict[str, Any], source: str, had_only: bool, tags: list[str],
                groups: dict[str, list[str]]) -> str:
    now = cells(m, source)
    text = effect(source, now, tags, groups)
    if had_only and not has_only(m, source):
        text += ". That was its last 'only', so the tags it kept out can roll again"
    return text


def has_only(m: dict[str, Any], source: str) -> bool:
    return any(c.get("mode") == "only" for c in cells(m, source).values())


def op_set_cell(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    from engine.modules._keys import encode_key

    body = E.open_body(data, op)
    m = body.modules[body.row_index(op.get("row"))]
    if m.get("type") != "constraint":
        raise EditError(f"{E._row_name(m)} is a {m.get('type')}; set_cell changes a constraint.")
    payload = m.setdefault("payload", {})
    source, target, mode, factor, target_tags, groups = read_cell(
        op, _wildcard(data, lib, str(payload.get("source_wildcard_id"))),
        _wildcard(data, lib, str(payload.get("target_wildcard_id"))))
    had_only = has_only(m, source)
    key = encode_key([source, target])
    where = ""
    if _linked(m, lib):
        where = " (for this use; the library item stays as it is)"
        inst = m.setdefault("instance", {})
        for name, value in (("cell_mode_overrides", mode), ("cell_factor_overrides", factor)):
            given = dict(inst.get(name) or {})
            given.pop(key, None)
            if mode is not None:
                given[key] = value
            inst[name] = given
        off = [k for k in inst.get("disabled_matrix_cells") or [] if k != key]
        if mode is None and target in ((payload.get("matrix") or {}).get(source) or {}):
            off.append(key)
        inst["disabled_matrix_cells"] = off
        for name in ("cell_mode_overrides", "cell_factor_overrides", "disabled_matrix_cells"):
            if not inst[name]:
                del inst[name]
    else:
        write_cell(payload, source, target, mode, factor)
        E._check_payload("constraint", payload)
    body.write()
    text = cell_effect(m, source, had_only, target_tags, groups)
    return f"{E._row_name(m)} in {E._label(body.node)}{where}: {text}"


# ── any other part, by path ──────────────────────────────────────────────

#: Keys a payload may gain though the part doesn't have them yet.
_NEW_KEYS = frozenset({
    "value", "weight", "sub_categories", "negative", "is_null", "fallback", "name", "condition",
    "action", "extra_actions", "else", "branches", "target_var", "mode", "keep", "var", "op",
    "match", "conditions", "template", "output_var", "input_vars", "tag_groups",
    "tag_group_kinds", "target_select", "count", "picks", "exceptions", "matrix", "factor",
    "source_value", "target_value",
})
#: Objects whose keys are the user's own words.
_FREE = frozenset({"matrix", "tag_groups", "tag_group_kinds"})
_NAMES = ("id", "_uid", "name", "value", "var", "word")
#: Per-use fields that can stand over what a payload says.
_OVER = ("enabled_options", "option_weights", "values_overrides", "template_override",
         "negative_override", "action_value_overrides", "condition_value_overrides",
         "disabled_rule_ids", "disabled_branch_keys", "cell_mode_overrides",
         "cell_factor_overrides", "exception_mode_overrides", "exception_factor_overrides",
         "locked_option_id", "locked_option_ids", "locked_refs")


# A path as code writes it: options[0].weight (counts from 0, unlike #N).
_CODE_PATH = re.compile(r"[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*(?:\[\d+\](?:\.[A-Za-z_]\w*)*)+")


def _path(raw: Any) -> list[str]:
    if isinstance(raw, str) and _CODE_PATH.fullmatch(raw.strip()):
        raw = re.sub(r"\[(\d+)\]", lambda m: f"/#{int(m[1]) + 1}", raw.strip()).replace(".", "/")
    parts = raw if isinstance(raw, list) else str(raw or "").split("/")
    out = [str(p) for p in parts if str(p).strip()]
    if not out:
        raise EditError('path says where, e.g. "options/red hair/weight" or '
                        '["rules", "#1", "branches", "#1", "action", "value"].')
    return out


def _item(items: list[Any], ref: str, at: str) -> int:
    if re.match(r"^#\d+$", ref):
        if 0 < int(ref[1:]) <= len(items):
            return int(ref[1:]) - 1
        raise EditError(f"{at} has {len(items)} items; {ref} is out of range.")
    low = ref.strip().lower()
    for name in _NAMES:
        hits = [i for i, it in enumerate(items)
                if isinstance(it, dict) and str(it.get(name, "")).strip().lower() == low]
        if len(hits) == 1:
            return hits[0]
        if hits:
            raise EditError(f"{len(hits)} items of {at} are {ref!r}: use "
                            f"{' or '.join(f'#{i + 1}' for i in hits)}.")
    hits = [i for i, it in enumerate(items) if str(it).strip().lower() == low]
    if len(hits) == 1:
        return hits[0]
    shown = ", ".join(
        f"#{i + 1} " + _show(next((it[n] for n in _NAMES[2:] if it.get(n)), "…")
                             if isinstance(it, dict) else it, 40)
        for i, it in enumerate(items[:20]))
    raise EditError(f"No {ref!r} in {at}. It has: {shown or 'nothing'}"
                    + (" …" if len(items) > 20 else "") + ". Name an item by its text, name, "
                    "id or #N.")


def _walk(root: Any, path: list[str]) -> tuple[Any, Any, str]:
    """The holder of the last step, its key or index there, and where it is."""
    here: Any = root
    at = "it"
    for n, step in enumerate(path):
        last = n == len(path) - 1
        key: Any
        if isinstance(here, list):
            key = _item(here, step, at)
        elif isinstance(here, dict):
            key = step
            if key not in here:
                free = bool(set(path[:n]) & _FREE)
                if not (last and (free or key in _NEW_KEYS)):
                    raise EditError(f"No {key!r} in {at}. It has: {', '.join(map(str, here))}.")
        else:
            raise EditError(f"{at} is {_show(here)}: nothing is inside it.")
        if last:
            return here, key, at
        here, at = here[key], "/".join(path[: n + 1])
    raise EditError("path is empty.")  # pragma: no cover


def _change(root: Any, op: dict[str, Any], path: list[str]) -> tuple[str, Any]:
    """Do one set / add / remove; returns the words for it and the old value."""
    what = [k for k in ("value", "add", "remove") if k in op]
    if len(what) != 1:
        raise EditError("set_part takes one of value (set it), add (to a list) or remove: true.")
    holder, key, at = _walk(root, path)
    where = "/".join(path)
    there = isinstance(holder, list) or key in holder
    old = copy.deepcopy(holder[key]) if there else None
    if what[0] == "remove":
        if op["remove"] is not True:
            raise EditError("remove is true: the path names what goes.")
        if not there:
            raise EditError(f"No {key!r} in {at}.")
        del holder[key]
        return f"removed {where} (was {_show(old)})", old
    if what[0] == "add":
        if not there:
            holder[key] = []
        target = holder[key]
        if not isinstance(target, list):
            raise EditError(f"{where} isn't a list, so nothing can be added; set its value.")
        target.append(copy.deepcopy(op["add"]))
        return f"added {_show(op['add'])} to {where} ({len(target)} now)", old
    new = copy.deepcopy(op["value"])
    if isinstance(old, (dict, list)) and type(old) is not type(new):
        raise EditError(f"{where} is {'an object' if isinstance(old, dict) else 'a list'}: "
                        "go one step further in the path, or give the same kind of value.")
    holder[key] = new
    return f"{where}: {_show(old) if there else 'unset'} → {_show(new)}", old


def _mentions(data: dict[str, Any], text: str, skip: Any) -> list[str]:
    """Rows whose rules test or name this exact text."""
    def holds(v: Any) -> bool:
        if isinstance(v, dict):
            return any(
                (k in ("source_value", "target_value", "source", "target") and x == text)
                or (k == "condition" and isinstance(x, dict) and x.get("value") == text)
                or holds(x) for k, x in v.items())
        return isinstance(v, list) and any(holds(x) for x in v)

    out = []
    for n in E._nodes(data):
        if n.get("type") == "WP_Context":
            for m in E.Body(n).modules:
                if m.get("_uid") != skip and m.get("type") in ("constraint", "derivation") \
                        and holds(m.get("payload")):
                    out.append(f"{E._row_name(m)} in {E._label(n)}")
    return out


def op_set_part(data: dict[str, Any], op: dict[str, Any], lib: Any) -> str:
    path = _path(op.get("path"))
    if op.get("row") is None:
        return _widget_part(data, op, path)
    body = E.open_body(data, op)
    m = body.modules[body.row_index(op["row"])]
    kind = str(m.get("type") or "")
    if path[0] == "payload":
        path = path[1:] or path
    payload = m.setdefault("payload", {})
    said, old = _change(payload, op, path)
    E.fill_ids(kind, payload)
    # The engine checks the payload once the whole batch is done (`E._judge`):
    # a tag used and then listed is fine.
    if kind == "fixed_values":
        m["entries"] = E._entries(kind, payload)
    note = ""
    if m.get("payload_hash"):
        from engine.modules.snapshot import payload_hash

        m["payload_hash"] = payload_hash(payload)
    if _linked(m, lib):
        note += ". Only this workflow's copy changed: the library item is as it was, and the " \
            "canvas marks the row as different from it"
    over = [k for k in _OVER if (m.get("instance") or {}).get(k)]
    if over:
        note += f". This row also has per-use settings that can win over it ({', '.join(over)})"
    body.write()
    if kind == "wildcard" and path[0] == "options":
        was = old.get("value") if isinstance(old, dict) else old if path[-1] == "value" else None
        gone = isinstance(was, str) and was and not any(
            isinstance(o, dict) and o.get("value") == was for o in payload.get("options") or [])
        users = _mentions(data, str(was), m.get("_uid")) if gone else []
        if users:
            note += f". Still naming the old text {was!r}: {', '.join(users[:6])}"
    return f"{E._row_name(m)} in {E._label(body.node)}: {said}{note}"


def _widget_part(data: dict[str, Any], op: dict[str, Any], path: list[str]) -> str:
    node = E.find_node(data, op.get("node"))
    spec = E._spec(str(node.get("type")))
    name = str(op.get("widget") or "")
    if name == "wp_modules" or (not name and node.get("type") == "WP_Context"):
        raise EditError("Name the row: set_part {node, row, path, value} changes a module.")
    if not name:
        name = ROW_WIDGETS.get(str(node.get("type")), "")
    if name not in spec.widgets:
        raise EditError(f"Name the widget: {', '.join(spec.widgets)}.")
    E.settled(node, name)
    raw = E.widget_get(node, name)
    try:
        root = json.loads(raw) if isinstance(raw, str) else copy.deepcopy(raw)
    except ValueError:
        root = None
    if not isinstance(root, (dict, list)):
        raise EditError(f"{name} is a plain value: use set_widget.")
    # A widget's settings are mostly stored only when they're on, so a new
    # key at its top is fine and the answer says so.
    fresh = False
    if len(path) == 1 and isinstance(root, dict) and path[0] not in root and "value" in op:
        fresh = True
        root[path[0]] = None
    said, _old = _change(root, op, path)
    E.op_set_widget(data, {"node": node.get("id"), "widget": name,
                           "value": json.dumps(root, ensure_ascii=False)
                           if isinstance(raw, str) else root}, None)
    return f"{name} on {E._label(node)}: {said}" + (" (a new setting)" if fresh else "")


# ── two copies that differ ───────────────────────────────────────────────


def op_use_copy(data: dict[str, Any], op: dict[str, Any], _lib: Any) -> str:
    node = E.find_node(data, op.get("node"))
    which = op.get("copy")
    if which not in (copies.BY_NAME, copies.BY_POSITION):
        raise EditError("copy is by_name (what ComfyUI opens) or by_position.")
    spec = E._spec(str(node.get("type")))
    values, named = node.get("widgets_values"), node.get("widgets_values_named")
    diff = copies.differences(values, named, spec.widgets)
    only = op.get("widget")
    if only is not None:
        diff = {k: v for k, v in diff.items() if k == only}
    if not diff:
        raise EditError(f"{E._label(node)}'s two copies already match"
                        + (f" for {only}." if only else "."))
    source: dict[str, Any] = (named or {}) if which == copies.BY_NAME \
        else copies.by_position(values, spec.widgets)
    for widget in diff:
        if widget not in source:
            raise EditError(f"The by-name copy has no {widget}: use by_position.")
        E.widget_set(node, widget, copy.deepcopy(source[widget]), settle=True)
    lost = "; ".join(f"{w}: {'; '.join(d)}" for w, d in diff.items())
    return f"{E._label(node)} now has the {which.replace('_', '-')} copy twice (before: {lost})"


HANDLERS = {
    "set_row": op_set_row,
    "add_row": op_add_row,
    "remove_row": op_remove_row,
    "move_row": op_move_row,
    "set_cell": op_set_cell,
    "set_part": op_set_part,
    "use_copy": op_use_copy,
}

"""A bundle as the parts a version is made of, and the texts in each."""
from __future__ import annotations

import copy
import re
from dataclasses import dataclass, field
from typing import Any

from engine.ai import adult, safety, text_items
from engine.ai import refs as ai_refs
from engine.modules.derivation_handler import (
    NEGATIVE_MODES,
    action_override_key,
    clause_actions,
    condition_leaves,
)
from engine.modules.fixed_values_handler import FixedValuesHandler
from engine.syntax.tokenize import tokenize_text
from engine.syntax.types import split_var_accessor

MAX_PARTS = 80
MAX_TEXT = 2000
_ID = re.compile(r"^[0-9a-f]{8}$")
#: A `$name` or `$name.K` read; `$$` is a plain dollar sign.
VAR = re.compile(r"(?<!\$)\$[A-Za-z_]\w*(?:\.\w+)*")
REF = re.compile(r"@\{[^{}]*\}")
_REF_ID = re.compile(r"@\{([0-9a-f]{8})")
_WRITERS = ("wildcard", "fixed_values", "combine", "derivation")


class TreeError(ValueError):
    """The bundle can't be worked on; the message is for the user."""


@dataclass
class Slot:
    """One text of a part: where it is, and what it was."""

    key: str
    label: str
    box: dict[str, Any]
    name: str
    surface: str
    negative: bool = False
    was: str = ""

    @property
    def text(self) -> str:
        got = self.box.get(self.name)
        return got if isinstance(got, str) else ""

    def write(self, text: str) -> None:
        # An empty negative is stored as no negative, except on an override,
        # where "" means "none here" and no key means "the library's".
        if self.negative and not text and not self.key.startswith("c"):
            self.box.pop(self.name, None)
        else:
            self.box[self.name] = text


@dataclass
class Part:
    """One library item of the version: a child of the bundle (or of one of
    its sub-bundles), a wildcard they reach by ``@{…}``, or the template."""

    key: str
    id: str
    kind: str
    name: str
    about: str
    payload: dict[str, Any]
    section: str = ""
    nested: bool = False
    children: list[dict[str, Any]] = field(default_factory=list)
    slots: list[Slot] = field(default_factory=list)
    #: The payload and the uses as they were.
    old_payload: dict[str, Any] = field(default_factory=dict)
    old_uses: list[dict[str, Any]] = field(default_factory=list)

    @property
    def payload_changed(self) -> bool:
        return self.payload != self.old_payload

    @property
    def uses_changed(self) -> bool:
        return [c.get("instance") for c in self.children] != self.old_uses


@dataclass
class Tree:
    """Copies of the rows, free to change; nothing here is the library's."""

    root: dict[str, Any]
    subs: dict[str, dict[str, Any]]
    parts: dict[str, Part]
    rows: dict[str, dict[str, Any]]
    notes: list[str] = field(default_factory=list)

    @property
    def template(self) -> Part | None:
        return next((p for p in self.parts.values() if p.kind == "template"), None)

    def wildcard(self, item_id: Any) -> Part | None:
        p = self.parts.get(str(item_id))
        return p if p is not None and p.kind == "wildcard" else None


def wordy(text: str) -> bool:
    """Whether a text holds words of its own, not only reads and refs."""
    return bool(re.search(r"[^\W\d_]", REF.sub(" ", VAR.sub(" ", text))))


def _slot(key: str, label: str, box: dict[str, Any], name: str, surface: str,
          negative: bool = False) -> Slot:
    s = Slot(key, label, box, name, surface, negative)
    s.was = s.text
    return s


def _wildcard_slots(p: dict[str, Any]) -> list[Slot]:
    out = []
    for o in p.get("options") or []:
        if not isinstance(o, dict) or o.get("is_null") is True or not isinstance(o.get("id"), str):
            continue
        out.append(_slot(f"o:{o['id']}", "option", o, "value", "option"))
        out.append(_slot(f"on:{o['id']}", f"negative of \"{_short(o.get('value'))}\"", o,
                         "negative", "option", True))
    return out


def _short(text: Any, n: int = 40) -> str:
    t = " ".join(str(text or "").split())
    return t if len(t) <= n else t[:n - 1] + "…"


def _value_slots(rows: Any, prefix: str) -> list[Slot]:
    out = []
    for i, v in enumerate(rows if isinstance(rows, list) else []):
        if not isinstance(v, dict):
            continue
        key = str(v.get("id") or i)
        out.append(_slot(f"{prefix}v:{key}", f"${v.get('name', '')}", v, "value", "fixed"))
        out.append(_slot(f"{prefix}vn:{key}", f"negative of ${v.get('name', '')}", v, "negative",
                         "fixed", True))
    return out


_MODE_WORDS = {"append": "adds to", "prepend": "goes before", "negative": "adds to the negative of",
               "negative_replace": "replaces the negative of"}


def test_words(condition: Any) -> str:
    """A branch's condition in a few words, for a label."""
    parts = []
    for leaf in condition_leaves(condition):
        op = str(leaf.get("op") or "").replace("_", " ")
        value = _short(leaf.get("value"), 30)
        parts.append(f"${leaf.get('var', '')} {op}" + (f" \"{value}\"" if value else ""))
    word = " or " if isinstance(condition, dict) and condition.get("match") == "any" else " and "
    return word.join(parts[:3]) + ("…" if len(parts) > 3 else "")


def clauses(rule: dict[str, Any]) -> list[tuple[int | str, dict[str, Any]]]:
    """A rule's branches and else with the key overrides name them by."""
    out: list[tuple[int | str, dict[str, Any]]] = [
        (i, b) for i, b in enumerate(rule.get("branches") or []) if isinstance(b, dict)]
    if isinstance(rule.get("else"), dict):
        out.append(("else", rule["else"]))
    return out


def _derivation_slots(p: dict[str, Any]) -> list[Slot]:
    out = []
    for rule in p.get("rules") or []:
        if not isinstance(rule, dict):
            continue
        for key, clause in clauses(rule):
            when = "otherwise" if key == "else" else f"when {test_words(clause.get('condition'))}"
            for n, a in enumerate(clause_actions(clause)):
                mode = a.get("mode", "replace")
                what = f"{_MODE_WORDS.get(mode, 'sets')} ${a.get('target_var', '')}"
                out.append(_slot(f"a:{rule.get('id')}:{action_override_key(key, n)}",
                                 f"{what} {when}", a, "value", "action",
                                 mode in NEGATIVE_MODES))
    return out


def _use_slots(kind: str, inst: dict[str, Any], n: int) -> list[Slot]:
    """The texts a use overrides on its row in the bundle."""
    c, tail = f"c{n}:", " (changed in this bundle)"
    out: list[Slot] = []
    if kind == "fixed_values":
        out = _value_slots(inst.get("values_overrides"), c)
    elif kind == "combine":
        if isinstance(inst.get("template_override"), str):
            out.append(_slot(f"{c}t", "text", inst, "template_override", "combine"))
        if isinstance(inst.get("negative_override"), str):
            out.append(_slot(f"{c}tn", "negative", inst, "negative_override", "combine", True))
    elif kind == "derivation":
        for rid, texts in (inst.get("action_value_overrides") or {}).items():
            if isinstance(texts, dict):
                out += [_slot(f"{c}a:{rid}:{k}", "rule text", texts, k, "action")
                        for k in texts if isinstance(texts[k], str)]
    for s in out:
        s.label += tail
    return out


def _slots(part: Part) -> list[Slot]:
    p = part.payload
    if part.kind == "wildcard":
        out = _wildcard_slots(p)
    elif part.kind == "fixed_values":
        out = _value_slots(p.get("values"), "")
    elif part.kind == "derivation":
        out = _derivation_slots(p)
    elif part.kind == "combine":
        out = [_slot("t", "text", p, "template", "combine"),
               _slot("tn", "negative", p, "negative", "combine", True)]
    elif part.kind == "template":
        out = [_slot("t", "prompt", p, "template_string", "template"),
               _slot("tn", "negative prompt", p, "negative_template", "template", True)]
    else:
        out = []
    for n, c in enumerate(part.children):
        out += _use_slots(part.kind, c["instance"], n)
    return [s for s in out if s.was]


def asked(part: Part) -> list[Slot]:
    """The texts the model writes: the ones with words of their own."""
    return [s for s in part.slots if wordy(s.was)]


def base_var(name: Any) -> str:
    return split_var_accessor(str(name or "").lstrip("$"))[0]


def part_vars(part: Part) -> list[str]:
    """The variables a part sets, a use's own binding first."""
    p = part.payload
    own: list[str] = []
    for c in part.children:
        bound = c["instance"].get("variable_binding")
        if isinstance(bound, str) and bound.strip():
            own.append(bound.lstrip("$").strip())
    if part.kind == "wildcard":
        own.append(str(p.get("var_binding") or ""))
    elif part.kind == "combine":
        own.append(str(p.get("output_var") or ""))
    elif part.kind == "fixed_values":
        own += [str(v.get("name") or "") for v in p.get("values") or [] if isinstance(v, dict)]
    elif part.kind == "derivation":
        own += [base_var(a.get("target_var")) for r in p.get("rules") or [] if isinstance(r, dict)
                for _, c in clauses(r) for a in clause_actions(c)
                if a.get("mode") not in NEGATIVE_MODES]
    return list(dict.fromkeys(v for v in own if v))


def ref_ids(payload: Any) -> list[str]:
    """Ids of the wildcards a payload's texts point at."""
    if isinstance(payload, str):
        return _REF_ID.findall(payload)
    if isinstance(payload, dict):
        payload = list(payload.values())
    return [i for x in payload for i in ref_ids(x)] if isinstance(payload, list) else []


def _best_template(templates: list[dict[str, Any]], sets: set[str]) -> dict[str, Any] | None:
    best, score = None, 0
    for t in templates:
        text = f"{t.get('template_string') or ''} {t.get('negative_template') or ''}"
        hits = len(sets & set(text_items.reads(text)))
        if hits > score:
            best, score = t, hits
    return best


def read_tree(bundle: dict[str, Any], modules: list[dict[str, Any]],
              bundles: list[dict[str, Any]], templates: list[dict[str, Any]]) -> Tree:
    """The bundle, its sub-bundles, the wildcards they reach by ``@{…}`` and
    the prompt template that prints most of what they set."""
    rows = {m["id"]: m for m in modules if isinstance(m.get("id"), str)}
    by_id = {b["id"]: b for b in bundles if isinstance(b.get("id"), str)}
    root = copy.deepcopy(bundle)
    subs: dict[str, dict[str, Any]] = {}
    parts: dict[str, Part] = {}
    notes: list[str] = []

    def take(child: dict[str, Any], section: str) -> None:
        mid = str(child.get("id") or "")
        if not _ID.match(mid) or not isinstance(child.get("payload"), dict):
            return
        if not isinstance(child.get("instance"), dict):
            child["instance"] = {}
        row = rows.get(mid) or {}
        meta = child["meta"] if isinstance(child.get("meta"), dict) else {}
        part = parts.get(mid)
        if part is None:
            part = parts[mid] = Part(
                mid, mid, str(child.get("type") or row.get("type") or ""),
                str(row.get("name") or meta.get("name") or mid),
                str(row.get("description") or ""), child["payload"], section)
        elif part.payload != child["payload"]:
            notes.append(f"{part.name} is in the bundle twice with different contents; the "
                         "first one is used for both.")
        part.children.append(child)

    for c in root.get("children") or []:
        if not isinstance(c, dict):
            continue
        if c.get("type") != "bundle":
            take(c, "")
            continue
        sub = by_id.get(str(c.get("id")))
        if sub is None:
            notes.append(f"The sub-bundle {c.get('name') or c.get('id')} isn't in the library "
                         "any more, so it is left as it is.")
            continue
        if sub["id"] not in subs:
            subs[sub["id"]] = copy.deepcopy(sub)
            for g in subs[sub["id"]].get("children") or []:
                if isinstance(g, dict) and g.get("type") != "bundle":
                    take(g, str(sub.get("name") or ""))
    if not parts:
        raise TreeError("this bundle has no items to change")
    # Wildcards reached by `@{…}`, all the way down.
    todo = [i for p in parts.values() for i in ref_ids([p.payload, [
        c["instance"] for c in p.children]])]
    while todo:
        i = todo.pop(0)
        row = rows.get(i)
        if i in parts or row is None or row.get("type") != "wildcard":
            continue
        parts[i] = Part(i, i, "wildcard", str(row.get("name") or i),
                        str(row.get("description") or ""),
                        copy.deepcopy(row.get("payload") or {}), nested=True)
        todo += ref_ids(parts[i].payload)
    if len(parts) > MAX_PARTS:
        raise TreeError(f"this bundle reaches {len(parts)} items; a version takes at most "
                        f"{MAX_PARTS}. Make a version of its sub-bundles instead")
    best = _best_template(templates, {v for p in parts.values() for v in part_vars(p)})
    if best is not None:
        payload = {k: best.get(k) or "" for k in ("template_string", "negative_template")}
        parts[f"t:{best['id']}"] = Part(
            f"t:{best['id']}", best["id"], "template", str(best.get("name") or ""),
            str(best.get("description") or ""), payload)
    for p in parts.values():
        p.old_payload = copy.deepcopy(p.payload)
        for c in p.children:
            c["payload"] = p.payload
        p.old_uses = [copy.deepcopy(c["instance"]) for c in p.children]
        p.slots = _slots(p)
    return Tree(root, subs, parts, rows, notes)


def marks(text: str) -> set[str]:
    """The reads and refs a text holds, which every rewrite must keep."""
    return {*VAR.findall(REF.sub(" ", text)), *REF.findall(text)}


def text_problem(slot: Slot, text: str) -> str:
    """Why ``text`` can't replace the slot's; "" when it can."""
    if not text.strip():
        return "" if slot.negative else "it came back empty"
    if len(text) > MAX_TEXT:
        return "it is too long"
    lost = marks(slot.was) - marks(text)
    if lost:
        return "it lost " + ", ".join(sorted(lost))
    extra = marks(text) - marks(slot.was)
    if extra:
        return "it added " + ", ".join(sorted(extra))
    why = adult.blocked(text)
    if why:
        return why
    if slot.surface != "template":
        try:
            ai_refs.compile_text(VAR.sub("x", REF.sub("x", text)), surface=slot.surface)
        except ValueError as e:
            return str(e)
    elif any(t.kind.name.startswith("DP_") for t in tokenize_text(text)):
        return "a prompt template can't pick with {a|b}"
    return ""


def apply_texts(tree: Tree, texts: Any) -> list[str]:
    """Writes the accepted texts (``{part: {slot: text}}``) into the tree,
    each checked again. Returns a line per text that was refused."""
    refused = []
    for key, part in tree.parts.items():
        got = texts.get(key) if isinstance(texts, dict) else None
        if not isinstance(got, dict):
            continue
        for s in part.slots:
            text = got.get(s.key)
            if not isinstance(text, str):
                continue
            text = " ".join(safety.strip_invisible(text).split()) if part.kind != "template" \
                else safety.strip_invisible(text).strip()
            if text == s.was:
                continue
            why = text_problem(s, text)
            if why:
                refused.append(f"{part.name}: \"{_short(s.was)}\" keeps its wording: {why}.")
            else:
                s.write(text)
        if part.kind == "fixed_values":
            FixedValuesHandler.validate_payload(part.payload)
    return refused

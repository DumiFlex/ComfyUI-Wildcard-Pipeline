"""Bringing a version's rules in step with its new wording, by code.

Constraint exceptions and derivation tests name an option by its text. The
old and new text of every option is known, so a test is right when it still
holds for the same options as before; where it doesn't, it is moved to the
new wording, and where no wording tells the options apart it is left and
said so.
"""
from __future__ import annotations

import re
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from engine.ai.version.tree import Part, Tree, base_var, clauses, part_vars, ref_ids, test_words
from engine.modules._keys import decode_key, encode_key
from engine.modules.derivation_handler import (
    NEGATIVE_MODES,
    clause_actions,
    condition_override_key,
    is_condition_group,
)
from engine.syntax.types import parse_var_reference

#: Tests one test may become when no shared words are left.
MAX_ANY = 12
_WORD = re.compile(r"[^\s,;]+")
_SPECIAL = re.compile(r"[{}$@|\\]")
#: Words that say nothing about an option on their own.
_EMPTY = {"a", "an", "the", "and", "or", "of", "in", "on", "with", "at", "to", "by", "for", "from",
          "her", "his", "their", "wearing", "is", "very"}
_TEXT_OPS = {"equals", "contains", "matches"}


@dataclass(frozen=True)
class Pair:
    """One text a variable can hold, before and after."""

    old: str
    new: str


@dataclass
class Values:
    """What a variable can hold: whole values, and texts that are a piece of
    a longer one (what a combine reads, an appended word)."""

    whole: list[Pair]
    pieces: list[Pair]


def _slot_pairs(part: Part, prefix: str) -> list[Pair]:
    return [Pair(s.was, s.text) for s in part.slots
            if not s.negative and s.key.split(":", 1)[0] == prefix]


def _is_plain(p: Pair) -> bool:
    return not _SPECIAL.search(p.old)


class _Reader:
    """The values of each variable the bundle sets."""

    def __init__(self, tree: Tree) -> None:
        self.tree = tree
        self.writers: dict[str, list[Part]] = {}
        for p in tree.parts.values():
            if not p.nested and p.kind != "template":
                for v in part_vars(p):
                    self.writers.setdefault(v, []).append(p)

    def of(self, var: str, seen: frozenset[str] = frozenset()) -> Values:
        out = Values([], [])
        if var in seen:
            return out
        seen = seen | {var}
        for part in self.writers.get(var, []):
            if part.kind == "wildcard":
                self._options(part, out, seen)
            elif part.kind == "fixed_values":
                self._fixed(part, var, out)
            elif part.kind == "combine":
                texts = [Pair(s.was, s.text) for s in part.slots
                         if s.key == "t" or s.key.endswith(":t")]
                self._text(part, texts, out, seen, whole=False)
            elif part.kind == "derivation":
                self._actions(part, var, out, seen)
        return out

    def _options(self, part: Part, out: Values, seen: frozenset[str]) -> None:
        pairs = _slot_pairs(part, "o")
        multi = any(int(c["instance"].get("pick_max") or 1) > 1 for c in part.children)
        self._text(part, pairs, out, seen, whole=not multi)

    def _fixed(self, part: Part, var: str, out: Values) -> None:
        for s in part.slots:
            if not s.negative and s.box.get("name") == var:
                p = Pair(s.was, s.text)
                (out.whole if _is_plain(p) else out.pieces).append(p)

    def _actions(self, part: Part, var: str, out: Values, seen: frozenset[str]) -> None:
        by_box = {id(s.box): s for s in part.slots if s.key.startswith("a:")}
        for rule in part.payload.get("rules") or []:
            for _, clause in clauses(rule):
                for a in clause_actions(clause):
                    if base_var(a.get("target_var")) != var or a.get("mode") in NEGATIVE_MODES:
                        continue
                    s = by_box.get(id(a))
                    text = str(a.get("value") or "")
                    pair = Pair(s.was, s.text) if s else Pair(text, text)
                    self._text(part, [pair], out, seen,
                               whole=a.get("mode", "replace") == "replace")

    def _text(self, part: Part, pairs: list[Pair], out: Values, seen: frozenset[str],
              *, whole: bool) -> None:
        """Each text as a value or a piece, plus the pieces it reads."""
        for p in pairs:
            (out.whole if whole and _is_plain(p) else out.pieces).append(p)
            for name in re.findall(r"(?<!\$)\$([A-Za-z_]\w*)", p.old):
                inner = self.of(name, seen)
                out.pieces += [*inner.whole, *inner.pieces]
            for i in ref_ids(p.old):
                ref = self.tree.wildcard(i)
                if ref is not None and f"@{i}" not in seen:
                    inner = Values([], [])
                    self._text(ref, _slot_pairs(ref, "o"), inner, seen | {f"@{i}"}, whole=True)
                    out.pieces += [*inner.whole, *inner.pieces]


def _holds(op: str, value: str, text: str) -> bool:
    if op == "equals":
        return text == value
    if op == "contains":
        return value in text
    try:
        return re.search(value, text) is not None
    except re.error:
        return False


def _shared_words(news: list[str], misses: list[str]) -> str:
    """The longest run of words every one of ``news`` has and none of
    ``misses`` does; "" when there is none."""
    first = min(news, key=len)
    spots = [m.span() for m in _WORD.finditer(first)]
    for n in range(len(spots), 0, -1):
        for i in range(len(spots) - n + 1):
            run = first[spots[i][0]:spots[i + n - 1][1]]
            words = {w.lower() for w in _WORD.findall(run)}
            if words <= _EMPTY or _SPECIAL.search(run) or len(run) < 3:
                continue
            if all(run in t for t in news) and not any(run in t for t in misses):
                return run
    return ""


def _escape(text: str) -> str:
    return re.sub(r"([.^$*+?()\[\]{}|\\])", r"\\\1", text)


def _moved(op: str, value: str, values: Values) -> list[str] | None:
    """The values a test needs now: ``[value]`` when it still holds for the
    same texts, one or more new ones when it doesn't, None when no wording
    can do it. A test needing several holds when any of them does."""
    pairs = list(dict.fromkeys(values.whole + (values.pieces if op != "equals" else [])))
    hits = [p for p in pairs if _holds(op, value, p.old)]
    if all(_holds(op, value, p.new) == _holds(op, value, p.old) for p in pairs):
        return [value]
    news = list(dict.fromkeys(p.new for p in hits))
    misses = [p.new for p in pairs if p not in hits]
    if not news:
        # It held for nothing and a new text now sets it off.
        return None
    if op == "equals":
        return news if not set(news) & set(misses) and len(news) <= MAX_ANY else None
    run = _shared_words(news, misses)
    if run:
        return [_escape(run) if op == "matches" else run]
    if len(news) > MAX_ANY or any(_SPECIAL.search(t) for t in news) \
            or any(t in m for t in news for m in misses):
        return None
    if op == "matches":
        return ["|".join(_escape(t) for t in news)]
    return news


class _Sync:
    def __init__(self, tree: Tree) -> None:
        self.tree = tree
        self.values = _Reader(tree)
        self.changes: list[dict[str, str]] = []
        self.warnings: list[dict[str, str]] = []

    def changed(self, part: Part, where: str, before: str, after: str) -> None:
        self.changes.append({"key": part.key, "name": part.name, "kind": part.kind,
                             "where": where, "before": before, "after": after})

    def warn(self, part: Part, text: str) -> None:
        self.warnings.append({"key": part.key, "name": part.name, "text": text})

    # ── derivation tests ──

    def _values_for(self, var: str) -> Values | None:
        base, _, axis = parse_var_reference(var.lstrip("$"))
        if axis and axis != "prev":
            return None  # a tag, a switch or a number: no wording in it
        return self.values.of(base)

    def _leaf(self, part: Part, leaf: dict[str, Any], *, may_split: bool) -> dict[str, Any]:
        """The test on the new wording (itself when nothing moves)."""
        op, value = str(leaf.get("op") or ""), leaf.get("value")
        negated = op.startswith("not_")
        plain_op = op.removeprefix("not_")
        if plain_op not in _TEXT_OPS or not isinstance(value, str) or not value:
            return leaf
        values = self._values_for(str(leaf.get("var") or ""))
        if values is None:
            return leaf
        news = _moved(plain_op, value, values)
        if news == [value]:
            return leaf
        if news is None or (len(news) > 1 and not may_split):
            self.warn(part, f"The test {test_words(leaf)} doesn't fit the new wording, and no "
                            "words tell those options apart. Check it by hand.")
            return leaf
        if len(news) == 1:
            out = {**leaf, "value": news[0]}
        else:
            out = {"match": "all" if negated else "any",
                   "conditions": [{**leaf, "value": n} for n in news]}
        self.changed(part, f"test on ${leaf.get('var')}", _said(leaf), _said(out))
        return out

    def _condition(self, part: Part, cond: Any, *, may_split: bool) -> Any:
        if is_condition_group(cond):
            return {**cond, "conditions": [self._condition(part, c, may_split=may_split)
                                           for c in cond.get("conditions") or []]}
        return self._leaf(part, cond, may_split=may_split) if isinstance(cond, dict) else cond

    def derivation(self, part: Part) -> None:
        uses = [c["instance"].get("condition_value_overrides") or {} for c in part.children]
        for rule in part.payload.get("rules") or []:
            own = [u[rule.get("id")] for u in uses if isinstance(u.get(rule.get("id")), dict)]
            for key, clause in clauses(rule):
                if key == "else":
                    continue
                cond = clause.get("condition")
                # A use's own test values are kept by position, so a branch
                # that has some keeps its number of tests.
                for texts in own:
                    self._overrides(part, cond, texts, int(key))
                clause["condition"] = self._condition(part, cond, may_split=not own)

    def _overrides(self, part: Part, cond: Any, texts: dict[str, Any], branch: int) -> None:
        for n, leaf in enumerate(_leaves(cond)):
            k = condition_override_key(branch, n)
            if isinstance(texts.get(k), str):
                got = self._leaf(part, {**leaf, "value": texts[k]}, may_split=False)
                texts[k] = got.get("value", texts[k])

    # ── constraint exceptions ──

    def _renames(self, item_id: Any) -> dict[str, str]:
        part = self.tree.wildcard(item_id)
        return {p.old: p.new for p in _slot_pairs(part, "o") if p.old != p.new} if part else {}

    def constraint(self, part: Part) -> None:
        p = part.payload
        source, target = self._renames(p.get("source_wildcard_id")), \
            self._renames(p.get("target_wildcard_id"))
        if not source and not target:
            return

        def move(e: dict[str, Any]) -> None:
            was = _pair_words(e)
            for names, field, legacy in ((source, "source_value", "source"),
                                         (target, "target_value", "target")):
                at = field if e.get(field) is not None else legacy
                if e.get(at) in names:
                    e[at] = names[e[at]]
            if _pair_words(e) != was:
                self.changed(part, "exception", was, _pair_words(e))

        def key(k: str) -> str:
            try:
                a, b = decode_key(k)
            except ValueError:
                return k
            return encode_key([source.get(a, a), target.get(b, b)])

        for e in p.get("exceptions") or []:
            if isinstance(e, dict):
                move(e)
        for c in part.children:
            inst = c["instance"]
            for e in inst.get("extra_exceptions") or []:
                if isinstance(e, dict):
                    move(e)
            if isinstance(inst.get("disabled_exception_keys"), list):
                inst["disabled_exception_keys"] = [key(k) for k in inst["disabled_exception_keys"]]
            for field in ("exception_mode_overrides", "exception_factor_overrides"):
                if isinstance(inst.get(field), dict):
                    inst[field] = {key(k): v for k, v in inst[field].items()}

    # ── a pick that follows a variable ──

    def follow_variable(self, part: Part) -> None:
        """A wildcard told to pick the option a variable names: the options
        that matched one of its texts take that text's new wording."""
        for c in part.children:
            var = c["instance"].get("match_variable")
            if not isinstance(var, str) or not var:
                continue
            new = {p.old.strip().lower(): p.new for p in self.values.of(base_var(var)).whole}
            for s in part.slots:
                got = new.get(s.was.strip().lower()) if s.key.startswith("o:") else None
                if got is not None and s.text != got:
                    self.changed(part, f"option matched to ${base_var(var)}", s.text, got)
                    s.write(got)


def _leaves(cond: Any) -> list[dict[str, Any]]:
    if is_condition_group(cond):
        return [x for c in cond.get("conditions") or [] for x in _leaves(c)]
    return [cond] if isinstance(cond, dict) else []


def _said(cond: dict[str, Any]) -> str:
    leaves = _leaves(cond)
    op = str(leaves[0].get("op") or "").replace("_", " ")
    join = " and " if cond.get("match") == "all" else " or "
    return f"{op} " + join.join(f"\"{x.get('value')}\"" for x in leaves)


def _pair_words(e: dict[str, Any]) -> str:
    a = e.get("source_value") if e.get("source_value") is not None else e.get("source")
    b = e.get("target_value") if e.get("target_value") is not None else e.get("target")
    return f"\"{a}\" with \"{b}\""


def sync_rules(tree: Tree) -> dict[str, list[dict[str, str]]]:
    """Moves every rule of the tree to the new wording, in place:
    ``{changes: [{key, name, kind, where, before, after}], warnings:
    [{key, name, text}]}``."""
    s = _Sync(tree)
    run: dict[str, Callable[[Part], None]] = {
        "wildcard": s.follow_variable, "constraint": s.constraint, "derivation": s.derivation}
    for kind, sync in run.items():
        for p in tree.parts.values():
            if p.kind == kind:
                sync(p)
    return {"changes": s.changes, "warnings": s.warnings}

"""Cleaning a JSON prompt (WP Prompt Assembler's *Format: JSON*, or any JSON
wired into WP Prompt Cleaner).

The rules know tags and prose, not JSON: run over the whole text they would
drop a repeated ``"type": "obj"`` as a duplicate tag. So each rule runs inside
each value on its own, and names, numbers, colours and the words an image
should show stay as they are. A value the rules emptied leaves with its name.
"""
from __future__ import annotations

import re
from typing import Any

from engine.cleaner.types import RunReport
from engine.json_prompt import Arr, Node, Obj, Text, dump, try_parse

#: Values under these names are exact: the words to letter, an element's kind.
EXACT_NAMES = frozenset({"text", "type"})
_COLOUR = re.compile(r"\s*#[0-9a-fA-F]{3,8}\s*")


class JsonText:
    """A JSON prompt being cleaned."""

    def __init__(self, text: str, root: Obj | Arr) -> None:
        self.source = text
        self.root: Node | None = root
        # On one line stays on one line; a laid-out one stays laid out.
        self.indent = 2 if "\n" in text.strip() else 0
        self.changed = False

    @property
    def text(self) -> str:
        if not self.changed:
            return self.source
        return "" if self.root is None else dump(self.root, indent=self.indent)

    def values(self) -> list[str]:
        """The texts the rules clean, in order."""
        out: list[str] = []

        def see(node: Node | None, name: str) -> None:
            if isinstance(node, Text):
                if _cleanable(node, name):
                    out.append(node.value)
            elif isinstance(node, Obj):
                for key, child in node.items:
                    see(child, key)
            elif isinstance(node, Arr):
                for child in node.items:
                    see(child, name)

        see(self.root, "")
        return out

    def apply(self, rule: Any, mode: str, cfg: dict[str, Any]) -> dict[str, Any]:
        """Run one rule inside every value; its stats, added up."""
        stats: dict[str, Any] = dict(rule("", mode, cfg)["stats"])

        def run(node: Node, name: str) -> Node | None:
            if isinstance(node, Text):
                if not _cleanable(node, name):
                    return node
                result = rule(node.value, mode, cfg)
                _add(stats, result["stats"])
                if result["text"] == node.value:
                    return node
                self.changed = True
                return Text(result["text"]) if result["text"].strip() else None
            if isinstance(node, Obj):
                kept = [(key, got) for key, child in node.items
                        if (got := run(child, key)) is not None]
                return Obj(kept) if kept or not node.items else None
            if isinstance(node, Arr):
                items = []
                for child in node.items:
                    got = run(child, name)
                    # An item that lost its words ("type": "obj" is left)
                    # stands for nothing any more.
                    if got is None or (_has_words(child, name) and not _has_words(got, name)):
                        continue
                    items.append(got)
                objects = any(isinstance(c, Obj) for c in node.items)
                return Arr(items) if items or not node.items or objects else None
            return node

        if self.root is not None:
            self.root = run(self.root, "")
        return stats


def _has_words(node: Node, name: str) -> bool:
    if isinstance(node, Text):
        return _cleanable(node, name)
    if isinstance(node, Obj):
        return any(_has_words(child, key) for key, child in node.items)
    return isinstance(node, Arr) and any(_has_words(child, name) for child in node.items)


def _cleanable(node: Text, name: str) -> bool:
    return bool(node.value.strip()) and name.lower() not in EXACT_NAMES \
        and not _COLOUR.fullmatch(node.value)


def _add(total: dict[str, Any], stats: dict[str, Any]) -> None:
    for key, value in stats.items():
        have = total.get(key)
        if isinstance(value, list) and isinstance(have, list):
            # A rule's own notes (bad regex entries) repeat for every value.
            total[key] = have + ([v for v in value if v not in have] if key == "errors" else value)
        elif isinstance(value, (int, float)) and not isinstance(value, bool) \
                and isinstance(have, (int, float)):
            total[key] = have + value
        else:
            total[key] = value


def read(text: str) -> JsonText | None:
    """``text`` as a JSON prompt, or None when it is ordinary text."""
    root = try_parse(text)
    # A bare "[]" or "{}" is an empty bracket group, not a prompt.
    return JsonText(text, root) if root is not None and root.items else None


def run_rules(
    doc: JsonText, rules: list[tuple[Any, Any]], mode: str, cfg: dict[str, Any],
) -> tuple[str, RunReport, list[tuple[str, str, str]]]:
    """The cleaned JSON, each rule's stats, and ``(rule, before, after)`` steps."""
    report: RunReport = {}
    steps: list[tuple[str, str, str]] = []
    for rule_id, fn in rules:
        before = doc.text
        report[rule_id] = doc.apply(fn, mode, cfg)
        steps.append((rule_id, before, doc.text))
    return doc.text, report, steps

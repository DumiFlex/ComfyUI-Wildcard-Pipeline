"""JSON prompts: a JSON template whose variables can't break the JSON.

WP Prompt Assembler's *Format: JSON* reads its template as JSON first and
fills the ``$variables`` inside each text afterwards, so a quote or a line
break in a rolled value is written as JSON wants it. A value whose variables
all came out empty leaves with its name; a list item leaves when every
variable in it did.

A variable can also stand on its own, without quotes: ``"steps": $steps``.
Then a number, ``true`` or a whole JSON object goes in as what it is, any
other text as text, and a pick of several as a list.

The parser is ours rather than ``json.loads`` for three reasons: it takes
those bare variables, it forgives what people type (a comma after the last
item, a real line break or a ``\\(`` inside a text), and it says where a
mistake is in plain words. Numbers keep their spelling. Mirrored in TS at
``src/extension/json-prompt.ts``; both run
``tests/fixtures/json-prompt-corpus.json``. WP Prompt Cleaner reads a JSON
prompt with it too (``engine/cleaner/json_text.py``).

Pure: no ComfyUI imports.
"""
from __future__ import annotations

import json
import re
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from engine.syntax.math_expr import has_math_block
from engine.syntax.tokenize import _VAR_RE, _matching_brace, tokenize_text
from engine.syntax.types import ListVar, TokenKind

#: Deepest nesting of objects and lists.
MAX_DEPTH = 64

_NUMBER_RE = re.compile(r"-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][-+]?\d+)?(?![\w.])")
_WORD_RE = re.compile(r"true|false|null")
_WORD_CHARS = re.compile(r"[^\s,:{}\[\]\"]+")
_BARE_NAME_RE = re.compile(r"\$[A-Za-z_][A-Za-z0-9_]*")
_ESCAPES = {'"': '"', "\\": "\\", "/": "/", "b": "\b", "f": "\f",
            "n": "\n", "r": "\r", "t": "\t"}


class JsonPromptError(ValueError):
    """A template that isn't JSON. ``line`` is 1-based."""

    def __init__(self, message: str, line: int) -> None:
        super().__init__(message)
        self.message = message
        self.line = line


@dataclass
class Text:
    """A quoted text (escapes already read)."""

    value: str


@dataclass
class Raw:
    """A number, ``true``, ``false`` or ``null``, as written."""

    value: str


@dataclass
class Slot:
    """A variable or math block outside quotes, as written."""

    value: str


@dataclass
class Obj:
    items: list[tuple[str, Node]] = field(default_factory=list)


@dataclass
class Arr:
    items: list[Node] = field(default_factory=list)


Node = Text | Raw | Slot | Obj | Arr


def _joined(text: str) -> str:
    """Two ``\\ud83d\\ude00`` halves as the one character they spell."""
    if not any("\ud800" <= c <= "\udfff" for c in text):
        return text
    return text.encode("utf-16-le", "surrogatepass").decode("utf-16-le", "replace")


class _Parser:
    def __init__(self, text: str, slots: bool) -> None:
        self.s = text
        self.i = 0
        self.slots = slots

    def fail(self, message: str, at: int | None = None) -> JsonPromptError:
        end = self.i if at is None else at
        return JsonPromptError(message, self.s.count("\n", 0, end) + 1)

    def skip(self) -> str:
        """Past any space; the character there (``""`` at the end)."""
        while self.i < len(self.s) and self.s[self.i] in " \t\r\n\ufeff":
            self.i += 1
        return self.s[self.i] if self.i < len(self.s) else ""

    def text(self) -> str:
        start = self.i
        self.i += 1
        out: list[str] = []
        while self.i < len(self.s):
            c = self.s[self.i]
            if c == '"':
                self.i += 1
                return _joined("".join(out))
            if c == "\\" and self.i + 1 < len(self.s):
                e = self.s[self.i + 1]
                code = self.s[self.i + 2:self.i + 6]
                if e in _ESCAPES:
                    out.append(_ESCAPES[e])
                    self.i += 2
                elif e == "u" and re.fullmatch(r"[0-9a-fA-F]{4}", code):
                    out.append(chr(int(code, 16)))
                    self.i += 6
                else:
                    # `\(`, as prompts escape a bracket: both characters stay.
                    out.append("\\")
                    self.i += 1
                continue
            out.append(c)
            self.i += 1
        raise self.fail("This text has no closing quote", start)

    def value(self, depth: int) -> Node:
        if depth > MAX_DEPTH:
            raise self.fail("Too many { and [ inside each other")
        c = self.skip()
        if c == "":
            raise self.fail("The JSON ends too early")
        if c == '"':
            return Text(self.text())
        if self.slots and c == "$":
            m = _VAR_RE.match(self.s, self.i)
            if m:
                self.i = m.end()
                return Slot(m.group(0))
        if self.slots and self.s.startswith("{=", self.i):
            close = _matching_brace(self.s, self.i)
            if close is not None:
                raw = self.s[self.i:close + 1]
                self.i = close + 1
                return Slot(raw)
        if c == "{":
            return self.obj(depth)
        if c == "[":
            return self.arr(depth)
        m = _NUMBER_RE.match(self.s, self.i) or _WORD_RE.match(self.s, self.i)
        word = _WORD_CHARS.match(self.s, self.i)
        if m and word and m.end() == word.end():
            self.i = m.end()
            return Raw(m.group(0))
        if word:
            raise self.fail(f"Put quotes around {word.group(0)[:40]}")
        raise self.fail(f"A value is missing before {c}")

    def obj(self, depth: int) -> Obj:
        out = Obj()
        self.i += 1
        while True:
            c = self.skip()
            if c == "}":
                self.i += 1
                return out
            if c == "":
                raise self.fail("A closing } is missing")
            if c != '"':
                raise self.fail("A name in quotes should come here")
            name = self.text()
            if self.skip() != ":":
                raise self.fail(f'A : is missing after "{name[:40]}"')
            self.i += 1
            out.items.append((name, self.value(depth + 1)))
            self.separator("}")

    def arr(self, depth: int) -> Arr:
        out = Arr()
        self.i += 1
        while True:
            c = self.skip()
            if c == "]":
                self.i += 1
                return out
            if c == "":
                raise self.fail("A closing ] is missing")
            out.items.append(self.value(depth + 1))
            self.separator("]")

    def separator(self, close: str) -> None:
        end = self.i
        c = self.skip()
        if c == ",":
            self.i += 1
        elif c == "":
            raise self.fail(f"A closing {close} is missing")
        elif c != close:
            raise self.fail(f"A comma or {close} is missing", end)


def parse(text: str, *, slots: bool = True) -> Obj | Arr:
    """``text`` as JSON; :class:`JsonPromptError` when it isn't. ``slots``
    takes variables and math blocks without quotes (a template)."""
    p = _Parser(text or "", slots)
    c = p.skip()
    if c not in ("{", "[") or (slots and p.s.startswith("{=", p.i)):
        raise p.fail("A JSON prompt starts with {")
    node = p.value(1)
    if p.skip():
        raise p.fail("There is text after the end of the JSON")
    assert isinstance(node, (Obj, Arr))
    return node


def try_parse(text: str, *, slots: bool = False) -> Obj | Arr | None:
    """The JSON object or list ``text`` is, else None."""
    if not isinstance(text, str) or not text.lstrip("\ufeff \t\r\n").startswith(("{", "[")):
        return None
    try:
        return parse(text, slots=slots)
    except JsonPromptError:
        return None


def _parse_any(text: str) -> Node | None:
    """What a bare variable's text is as JSON (a number, a word, an object,
    a list), or None when it is plain text."""
    p = _Parser(text, False)
    try:
        node = p.value(1)
    except JsonPromptError:
        return None
    return None if p.skip() else node


def dump(node: Node, *, indent: int = 0, _level: int = 0) -> str:
    """The node as JSON text: on one line, or ``indent`` spaces a level."""
    if isinstance(node, Text):
        return json.dumps(node.value, ensure_ascii=False)
    if isinstance(node, (Raw, Slot)):
        return node.value
    opening, closing = ("{", "}") if isinstance(node, Obj) else ("[", "]")
    if isinstance(node, Obj):
        colon = ": " if indent else ":"
        parts = [f"{json.dumps(k, ensure_ascii=False)}{colon}"
                 f"{dump(v, indent=indent, _level=_level + 1)}" for k, v in node.items]
    else:
        parts = [dump(v, indent=indent, _level=_level + 1) for v in node.items]
    if not parts:
        return opening + closing
    if not indent:
        return opening + ",".join(parts) + closing
    pad = "\n" + " " * (indent * (_level + 1))
    return f"{opening}{pad}{(',' + pad).join(parts)}\n{' ' * (indent * _level)}{closing}"


# ── filling a template ───────────────────────────────────────────────────


@dataclass
class _Count:
    """Texts with a variable under a node, and how many of them say something."""

    reads: int = 0
    said: int = 0


def _reads_variables(text: str) -> bool:
    if "$" not in text and not has_math_block(text):
        return False
    return any(t.kind in (TokenKind.VAR, TokenKind.MATH) for t in tokenize_text(text))


class _Filler:
    def __init__(self, resolve: Callable[[str, bool], str],
                 value_of: Callable[[str], Any]) -> None:
        self.resolve = resolve
        self.value_of = value_of

    def fill(self, node: Node, count: _Count) -> Node | None:
        """The node with its variables filled in; None when it goes."""
        if isinstance(node, Text):
            reads = _reads_variables(node.value)
            out = self.resolve(node.value, reads)
            if not reads:
                return Text(out)
            count.reads += 1
            if not out.strip():
                return None
            count.said += 1
            return Text(out)
        if isinstance(node, Slot):
            count.reads += 1
            got = self.slot(node)
            count.said += got is not None
            return got
        if isinstance(node, Obj):
            obj = Obj()
            for name, child in node.items:
                got = self.fill(child, count)
                if got is not None:
                    obj.items.append((name, got))
            return obj if obj.items or not node.items else None
        if isinstance(node, Arr):
            return self.items(node, count)
        return node

    def items(self, node: Arr, count: _Count) -> Arr | None:
        arr = Arr()
        for child in node.items:
            own = _Count()
            got = self.fill(child, own)
            count.reads += own.reads
            count.said += own.said
            # A list item stands for one thing: with every variable in it
            # empty, what's left ("type": "obj") describes nothing.
            if got is None or (own.reads and not own.said):
                continue
            if isinstance(child, Slot) and isinstance(got, Arr) and self.several(child) is not None:
                arr.items.extend(got.items)
            else:
                arr.items.append(got)
        # A list of objects may be one the model always expects ("elements").
        if arr.items or not node.items or any(isinstance(c, Obj) for c in node.items):
            return arr
        return None

    def several(self, node: Slot) -> list[str] | None:
        """The picks of a bare ``$name`` that rolled several, else None."""
        if not _BARE_NAME_RE.fullmatch(node.value):
            return None
        value = self.value_of(node.value[1:])
        return [str(v) for v in value.items] if isinstance(value, ListVar) else None

    def slot(self, node: Slot) -> Node | None:
        text = self.resolve(node.value, True).strip()
        picks = self.several(node)
        if picks is not None:
            said = [p.strip() for p in picks if p.strip()]
            return Arr([Text(p) for p in said]) if said else None
        if not text:
            return None
        return _parse_any(text) or Text(text)


def render(
    template: str,
    resolve: Callable[[str, bool], str],
    value_of: Callable[[str], Any],
) -> str:
    """``template`` filled in, as one line of JSON (``""`` for an empty one).

    ``resolve(text, reads)`` renders one text; ``reads`` says it holds a
    variable or a math block, so it may need its commas and spaces tidied.
    ``value_of`` gives a variable's own value (a multi-pick is a list)."""
    if not (template or "").strip():
        return ""
    filled = _Filler(resolve, value_of).fill(parse(template), _Count())
    return "" if filled is None else dump(filled)

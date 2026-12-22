"""WP File Name: a file name (or folder path) written from the picks.

A template such as ``$character/$outfit_%date%`` is filled in one piece at a
time, so what a value holds can never change the path: a slash *typed* in the
template starts a folder, a slash inside a value is only a character that has
to go. Everything a file system refuses is dropped from the values, long ones
are cut at a word, and a value that came out empty leaves with the separator
next to it.

ComfyUI's Save Image adds ``_00001_`` and the extension itself, and fills
``%width%`` / ``%height%`` (they pass through here as written).

Pure Python: the node (``wp_nodes/file_name_node.py``) and the canvas preview
(``wp_api/file_name.py``) both call :func:`render`.
"""
from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any

from engine.syntax.tokenize import tokenize_text
from engine.syntax.types import TokenKind
from engine.template import resolve_variables_raw

#: What a new node starts with: one folder per day.
DEFAULT_TEMPLATE = "%date%/image"
#: Save Image's own default, used when nothing is left of the name.
FALLBACK = "ComfyUI"
SEPARATORS = ("-", "_", " ")
DEFAULT_SEPARATOR = "-"
DEFAULT_MAX = 40
MIN_MAX, MAX_MAX = 5, 200
#: The most bytes one folder or file name may take. File systems allow 255;
#: Save Image still adds its counter and extension.
PART_BYTES = 200

# `%word%` and `%date:format%`. ComfyUI's own words are here too, because a
# wired name reaches Save Image without the frontend having filled them in.
_WORD = re.compile(
    r"%(?:(date|time)(?::([^%\n]+))?|(seed|frame|year|month|day|hour|minute|second))%"
)
_DATE_PART = re.compile(r"yyyy|yy|MM|M|dd|d|hh|HH|h|H|mm|m|ss|s")
_PLAIN_WORDS = {
    "year": "yyyy", "month": "MM", "day": "dd", "hour": "hh", "minute": "mm", "second": "ss",
}

# Control characters, zero-width and bidi marks, and the private-use area.
_INVISIBLE = re.compile(
    "[\x00-\x1f\x7f-\x9f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ue000-\uf8ff\ufeff]"
)
_FORBIDDEN = re.compile(r'[<>:"|?*]')
_MODEL_TAG = re.compile(r"<(?:lora|lyco|lycoris|hypernet):([^:>]+)[^>]*>", re.I)
_EMBEDDING = re.compile(r"\bembedding:", re.I)
_WEIGHT = re.compile(r":\s*-?\d+(?:\.\d+)?\s*\)")
_APOSTROPHE = re.compile(r"['’‘`]")
_WORD_BREAK = re.compile(r'[<>:"/\\|?*%,;()\[\]{}“”]')
_ONLY_MARKS = re.compile(r"^[-_.]+$")
_SEP_END = re.compile(r"[ _\-.,+~]+$")
_SEP_START = re.compile(r"^[ _\-.,+~]+")
_RESERVED = re.compile(r"^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)", re.I)


@dataclass
class FileNameConfig:
    template: str = DEFAULT_TEMPLATE
    #: What joins the words of one value: ``-``, ``_`` or a space.
    separator: str = DEFAULT_SEPARATOR
    #: The most characters one value may add.
    max_length: int = DEFAULT_MAX


@dataclass
class FileName:
    name: str
    #: Variables the template reads that nothing upstream sets.
    missing: list[str] = field(default_factory=list)
    #: Variables that are set but came out empty.
    empty: list[str] = field(default_factory=list)


def parse_config(raw: Any) -> FileNameConfig:
    """The node's widget value; anything unusable falls back to its default."""
    data = raw
    if isinstance(raw, str):
        try:
            data = json.loads(raw) if raw.strip() else {}
        except json.JSONDecodeError:
            data = {}
    if not isinstance(data, dict):
        data = {}
    cfg = FileNameConfig()
    if isinstance(data.get("template"), str):
        cfg.template = data["template"]
    if data.get("separator") in SEPARATORS:
        cfg.separator = data["separator"]
    longest = data.get("max_length")
    if isinstance(longest, (int, float)) and not isinstance(longest, bool):
        cfg.max_length = min(MAX_MAX, max(MIN_MAX, int(longest)))
    return cfg


def format_date(fmt: str, now: datetime) -> str:
    """``yyyy-MM-dd hh.mm.ss`` in the letters ComfyUI's ``%date:…%`` uses."""
    parts = {
        "yyyy": f"{now.year:04d}", "yy": f"{now.year % 100:02d}",
        "MM": f"{now.month:02d}", "M": str(now.month),
        "dd": f"{now.day:02d}", "d": str(now.day),
        "hh": f"{now.hour:02d}", "HH": f"{now.hour:02d}", "h": str(now.hour), "H": str(now.hour),
        "mm": f"{now.minute:02d}", "m": str(now.minute),
        "ss": f"{now.second:02d}", "s": str(now.second),
    }
    return _DATE_PART.sub(lambda m: parts[m.group(0)], fmt)


def _date_word(m: re.Match[str], now: datetime) -> str | None:
    """The text of a date / time word, or None for ``%seed%`` / ``%frame%``."""
    kind, fmt, plain = m.group(1), m.group(2), m.group(3)
    if kind:
        return format_date(fmt or ("yyyy-MM-dd" if kind == "date" else "hh-mm-ss"), now)
    return format_date(_PLAIN_WORDS[plain], now) if plain in _PLAIN_WORDS else None


def clock_text(template: str, now: datetime) -> str:
    """Every date / time word of the template filled in: what changes when
    only the clock moved, so the node runs again exactly then."""
    return "|".join(t for m in _WORD.finditer(template) if (t := _date_word(m, now)) is not None)


#: A checkpoint's name wired in as text keeps its name, not its file ending.
_MODEL_FILE = re.compile(r"\.(?:safetensors|sft|ckpt|gguf|pth?|bin)$", re.I)


def clean_value(
    value: str, separator: str = DEFAULT_SEPARATOR, max_length: int = DEFAULT_MAX,
) -> str:
    """One value made safe for a file name: no path, no forbidden character,
    no prompt weights or tags, at most ``max_length`` characters, cut at a
    word where it can be."""
    text = unicodedata.normalize("NFC", value)
    # A LoRA tag says nothing about the picture, unless it is all there is.
    tags = [
        re.split(r"[/\\]", n)[-1].removesuffix(".safetensors") for n in _MODEL_TAG.findall(text)
    ]
    without = _MODEL_TAG.sub(" ", text)
    text = without if without.strip(" ,\n\t") or not tags else " ".join(tags)
    text = _EMBEDDING.sub("", _MODEL_FILE.sub("", text.strip()))
    text = _WEIGHT.sub(")", text)
    text = _APOSTROPHE.sub("", text)
    text = _INVISIBLE.sub(" ", _WORD_BREAK.sub(" ", text))
    words = [w for w in text.split() if not _ONLY_MARKS.match(w)]
    while len(words) > 1 and len(separator.join(words)) > max_length:
        words.pop()
    return separator.join(words)[:max_length].lstrip(" .").rstrip(" .-_")


def _clean_typed(text: str) -> str:
    return _FORBIDDEN.sub("-", _INVISIBLE.sub("", text))


_READ = re.compile(r"\$([A-Za-z_]\w*)(?:\.(\w+)(?:\.(\w+))?)?", re.A)
_ACCESSORS = frozenset({"neg", "bool", "num", "prev"})


def _split_read(raw: str, ctx: dict[str, Any]) -> tuple[str, str, str]:
    """``$outfit_$style`` reads a variable called ``outfit_`` to the ordinary
    grammar. In a file name the underscore is a separator: a name nothing sets
    gives up its tail at an underscore, longest set name first, and so does
    the accessor (``$outfit.SHOES_``). Returns the variable, the read to
    resolve and the typed text left over."""
    m = _READ.match(raw)
    if m is None:
        return raw, raw, ""
    name = m.group(1)
    if name not in ctx:
        cut = len(name)
        while (cut := name.rfind("_", 0, cut)) > 0 and name[:cut] not in ctx:
            pass
        if cut <= 0:
            cut = len(name.rstrip("_")) or len(name)
        if cut < len(name):
            return name[:cut], raw[:1 + cut], raw[1 + cut:]
    table = ctx.get("__wp_axes__")
    rolled = table.get(name) if isinstance(table, dict) else None
    axes = {k for row in (rolled if isinstance(rolled, list) else [rolled]) if isinstance(row, dict)
            for k in row}
    for group in (2, 3):
        word = m.group(group)
        if not word or word.isdigit() or word in axes or word in _ACCESSORS:
            continue
        cut = len(word)
        while (cut := word.rfind("_", 0, cut)) > 0:
            if word[:cut] in axes or word[:cut] in _ACCESSORS:
                at = m.start(group) + cut
                return name, raw[:at], raw[at:]
    return name, raw, ""


class _Path:
    """The path being written: folders done so far and the part in hand."""

    def __init__(self) -> None:
        self.parts: list[str] = []
        self.text = ""
        # The last value came out empty, so one separator beside it goes too.
        self._after_empty = False
        # Whether `text` ends in something typed (only those separators go).
        self._typed_end = False

    def typed(self, text: str) -> None:
        for i, piece in enumerate(re.split(r"[/\\]", text)):
            if i:
                self.close()
            piece = _clean_typed(piece)
            if not piece:
                continue
            if self._after_empty and _SEP_START.match(piece):
                if not self.text:
                    piece = _SEP_START.sub("", piece)
                elif self._typed_end:
                    self.text = _SEP_END.sub("", self.text)
            self._after_empty = False
            if piece:
                self.text += piece
                self._typed_end = True
            else:
                # The name still hasn't begun: `$a-$b-$c` with only `$c` set.
                self._after_empty = True

    def value(self, text: str) -> None:
        if not text:
            self._after_empty = True
            return
        self.text += text
        self._after_empty = self._typed_end = False

    def close(self) -> None:
        if self._after_empty and self._typed_end:
            self.text = _SEP_END.sub("", self.text)
        part = self.text.strip(" .")
        raw = part.encode("utf-8")
        if len(raw) > PART_BYTES:
            part = raw[:PART_BYTES].decode("utf-8", "ignore").rstrip(" .-_")
        self.parts.append(f"_{part}" if _RESERVED.match(part) else part)
        self.text = ""
        self._after_empty = self._typed_end = False


def render(
    cfg: FileNameConfig, ctx: dict[str, Any], now: datetime, *,
    seed: int | None = None, frame: int | None = None, count: int = 1,
) -> FileName:
    """The name ``cfg.template`` gives. ``ctx`` holds the variables and the
    resolver tables; ``frame`` is the 0-based loop frame (None: no loop)."""
    path = _Path()
    missing: list[str] = []
    empty: list[str] = []

    def value_of(raw: str) -> str:
        return clean_value(resolve_variables_raw(raw, ctx), cfg.separator, cfg.max_length)

    def add_text(text: str) -> None:
        for tok in tokenize_text(text):
            if tok.kind is TokenKind.VAR:
                name, raw, rest = _split_read(tok.raw, ctx)
                got = value_of(raw)
                if not got:
                    where = empty if name in ctx else missing
                    if name not in where:
                        where.append(name)
                path.value(got)
                path.typed(rest)
            elif tok.kind is TokenKind.MATH:
                path.value(value_of(tok.raw))
            elif tok.kind is TokenKind.ESCAPE:
                path.typed(str(tok.meta["literal"]))
            else:
                path.typed(tok.raw)

    at = 0
    for m in _WORD.finditer(cfg.template):
        add_text(cfg.template[at:m.start()])
        at = m.end()
        text = _date_word(m, now)
        if text is not None:
            path.typed(text)
        elif m.group(3) == "seed":
            path.value("" if seed is None else str(seed))
        else:
            path.value("" if frame is None else str(frame + 1).zfill(len(str(count))))
    add_text(cfg.template[at:])
    path.close()

    folders = [p for p in path.parts[:-1] if p]
    return FileName("/".join([*folders, path.parts[-1] or FALLBACK]), missing, empty)

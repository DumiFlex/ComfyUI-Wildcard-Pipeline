"""Notices a model that writes the same passage over and over, while it
streams (research note: `/pr-drafts/ai-loop-breaker-2026-12-22.md`).

Lists, tables and prompts repeat words on purpose, so a reply only counts
as looping when it ends in several exact copies of one passage back to
back. Thinking is also stopped for near copies (a counter, a reworded
sentence): nobody reads it, and the step is asked again without it.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

#: Copies in a row that make a loop, and the longest passage looked for.
MIN_COPIES = 4
MAX_PERIOD = 1200
#: Characters the copies cover at least: short words need many of them.
MIN_SPAN = 600
#: The same for a passage without a letter or digit: a wide table rule is
#: hundreds of dashes, a stuck JSON grammar writes blank lines forever.
MIN_SPAN_BLANK = 1500
_TAIL = max(MIN_COPIES * MAX_PERIOD, MIN_SPAN_BLANK)
_NEEDLE = 32

#: Near copies in thinking: under `NEAR_NEW` of the `NEAR_GRAM`-character
#: runs in the last `NEAR_WINDOW` letters are different ones.
NEAR_WINDOW = 6000
NEAR_GRAM = 18
NEAR_NEW = 0.2

#: New characters between two checks.
CHECK_EVERY = 200
NEAR_EVERY = 1000

_WORDS = re.compile(r"\w", re.UNICODE)
#: Digits go too, so "Step 41: …" and "Step 42: …" are the same sentence.
_NOT_LETTERS = re.compile(r"[\W\d_]+", re.UNICODE)


def period(text: str) -> int:
    """The length of the passage `text` ends in copies of, 0 for no loop."""
    tail = text[-_TAIL:]
    n = len(tail)
    if n < MIN_SPAN:
        return 0
    at = n - _NEEDLE
    needle = tail[at:]
    while True:
        # The next earlier place the last characters also stand.
        at = tail.rfind(needle, 0, at + _NEEDLE - 1)
        p = n - _NEEDLE - at
        if at < 0 or p > MAX_PERIOD:
            return 0
        least = MIN_SPAN if _WORDS.search(tail[-p:]) else MIN_SPAN_BLANK
        span = max(MIN_COPIES * p, least)
        if span <= n and tail[n - span:n - p] == tail[n - span + p:]:
            return p


def trimmed(text: str) -> str:
    """`text` with one copy of the passage it ends in repeating."""
    p = period(text)
    if not p:
        return text
    start = len(text) - p
    while start > 0 and text[start - 1] == text[start - 1 + p]:
        start -= 1
    end = start + p
    # "One. Two. Two. …" loops from the first full stop on: keep the last.
    while end < len(text) and text[end] in ".!?…":
        end += 1
    return text[:end].rstrip()


def nearly(text: str) -> bool:
    """Whether the end of `text` (thinking) says little but the same again."""
    # Twice the window: spaces, digits and punctuation go.
    kept = _NOT_LETTERS.sub("", text[-2 * NEAR_WINDOW:]).lower()[-NEAR_WINDOW:]
    grams = len(kept) - NEAR_GRAM + 1
    if len(kept) < NEAR_WINDOW:
        return False
    return len({kept[i:i + NEAR_GRAM] for i in range(grams)}) < NEAR_NEW * grams


#: A reply said again in other words: the least a passage holds, how much of
#: its opening must come back, and how alike the two passages are.
MIN_RESTATED = 150
_OPENING = 24
_ALIKE = 0.6
_ITEM = re.compile(r"[ \t]*(?:[-*+|>#]|\d+[.)])")


def _grams(text: str) -> set[str]:
    kept = _NOT_LETTERS.sub(" ", text).lower()
    return {kept[i:i + 12] for i in range(len(kept) - 11)}


def restated(text: str) -> str:
    """`text` without the passages that say its answer again in slightly
    other words. Only a run of them up to the end goes: each opens with the
    words the first one opened with (a line that isn't a list item, heading
    or table row) and shares most of its wording."""
    if "```" in text or len(text) < 2 * MIN_RESTATED:
        return text
    at = 0
    for line in text.splitlines(keepends=True):
        start, at = at, at + len(line)
        opening = line.strip()[:_OPENING]
        if len(opening) < _OPENING or _ITEM.match(line):
            continue
        marks = [start + len(line) - len(line.lstrip())]
        while (nxt := text.find(opening, marks[-1] + _OPENING)) >= 0:
            marks.append(nxt)
        if len(marks) < 2:
            continue
        ends = [*marks[1:], len(text)]
        parts = [text[a:b] for a, b in zip(marks, ends, strict=True)]
        first = _grams(parts[0])
        if len(parts[0]) >= MIN_RESTATED and all(
                len(p) >= MIN_RESTATED and (g := _grams(p))
                and len(g & first) >= _ALIKE * len(g) for p in parts[1:]):
            return text[:marks[1]].rstrip()
    return text


@dataclass
class Watch:
    """The text of one model call as it comes, per channel ("text",
    "thinking", or a tool call's arguments)."""

    parts: dict[str, list[str]] = field(default_factory=dict)
    _tails: dict[str, str] = field(default_factory=dict)
    _new: dict[str, int] = field(default_factory=dict)
    _near: dict[str, int] = field(default_factory=dict)

    def text(self, channel: str) -> str:
        return "".join(self.parts.get(channel, []))

    def feed(self, channel: str, delta: str) -> bool:
        """Add `delta`; whether the channel is repeating itself now."""
        self.parts.setdefault(channel, []).append(delta)
        tail = self._tails[channel] = (self._tails.get(channel, "") + delta)[
            -max(_TAIL, 2 * NEAR_WINDOW):]
        self._new[channel] = self._new.get(channel, 0) + len(delta)
        if self._new[channel] < CHECK_EVERY:
            return False
        self._near[channel] = self._near.get(channel, 0) + self._new[channel]
        self._new[channel] = 0
        if period(tail):
            return True
        if channel != "thinking" or self._near[channel] < NEAR_EVERY:
            return False
        self._near[channel] = 0
        return nearly(tail)

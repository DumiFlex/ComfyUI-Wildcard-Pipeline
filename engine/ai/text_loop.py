"""Notices a model that writes the same passage over and over, while it
streams (research note: `/pr-drafts/ai-loop-breaker-2026-12-22.md`).

Lists, tables and prompts repeat words on purpose, so a reply only counts
as looping when it ends in several exact copies of one passage back to
back. Thinking is also stopped for near copies (a counter, a reworded
sentence): nobody reads it, and the step is asked again without it. A reply
that starts itself over in other words (`reworded`) keeps its first version.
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


#: A line that says the answer is over, or that starts the step's JSON again:
#: a model that never closes its message goes on after it ("(End of answer.)",
#: "(Final.)", "{"calls": []}", "(Sayonara.)", Qwen 4 on 22/12/2026).
_OVER = re.compile(
    r"^[ \t]*(?:\((?:the )?(?:end(?: of (?:the |this )?(?:answer|message|reply|response))?|final|"
    r"finished|(?:all )?done|(?:answer )?complete|stop|ok|no (?:more|further) (?:tool )?calls?"
    r"[^)\n]{0,80})[ \t]*[.!]?\)[.]?[ \t]*$"
    r"|end of (?:the |this )?(?:answer|message|reply|response)\b"
    r"|no (?:more|further) (?:tool )?calls? (?:are |is )?(?:needed|required|necessary)\b"
    r"|\{\s*\"(?:calls|message|plan)\"\s*:"
    # Its next step in words, or thinking on inside the answer.
    r"|(?:plan:[^\n]*\n\s*)?calls:|[^<\n]*(?P<tag></?(?:calls|call tool)\b)"
    r"|(?:wait|hmm+)\b[ \t]*(?:[—–,.!:…-]|$))", re.I | re.M)


def over(text: str) -> int:
    """Where the answer in `text` ended although it goes on, -1 when it
    doesn't. What is in a code block doesn't count."""
    for m in _OVER.finditer(text):
        at = m.start("tag") if m.group("tag") else m.start()
        before = text[:at]
        if before.strip() and before.count("```") % 2 == 0:
            return at
    return -1


def restated(text: str, settled: bool = False) -> str:
    """`text` without the passages that say its answer again in slightly
    other words. Only a run of them up to the end goes: each opens with the
    words the first one opened with (a line that isn't a list item, heading
    or table row) and shares most of its wording. `settled`: the cards are
    there, so words that add nothing go too (`idle`)."""
    if (end := over(text)) >= 0:
        text = text[:end].rstrip()
    if settled and (end := idle(text)) >= 0:
        text = text[:end].rstrip()
    if again := reworded(text):
        text = text[:again[0]].rstrip()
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
                and len(g & first) >= _ALIKE * len(g)
                and not _new_subject(p, _plain(parts[0])) for p in parts[1:]):
            return text[:marks[1]].rstrip()
    return text


#: Three passages or more: how much of each one was said before it, and how
#: alike the lines they open with are ("I've proposed adding a negative to
#: both…" / "I've proposed adding `bright` as a negative on both…").
_SAID_BEFORE = 0.5
_ALIKE_OPENING = 0.5
#: From this many passages on, single sentences count too.
_MANY = 6
#: Paragraphs looked at as the start of such a run.
_OPENINGS = 40
_PARAGRAPH = re.compile(r"(?:\A|\n[ \t]*\n)[ \t]*(?=\S)")
_LIST_ITEM = re.compile(r"^[ \t]*(?:[-*+]|\d+[.)])[ \t]+(.+)$", re.M)
_ITEM_NAME = re.compile(r"(.+?)(?:\s*(?:→|->|—|:|\()|$)")
_MARKED = re.compile(r"\[\[(.+?)\]\]|`([^`\n]+)`|\*\*([^*\n]+)\*\*")


def _plain(text: str) -> str:
    return re.sub(r"[*_`\s]+", " ", text).strip().lower()


def _new_subject(passage: str, before: str) -> bool:
    """Whether a passage is about something else than the text before it: its
    first line marks a name (a chip, code, bold) not said yet, or most of its
    list items are new ones."""
    opening = passage.strip().split("\n", 1)[0]
    if any(_plain(next(filter(None, m.groups()))) not in before
           for m in _MARKED.finditer(opening)):
        return True
    items = [_plain(m.group(1)) for raw in _LIST_ITEM.findall(passage)
             if (m := _ITEM_NAME.match(raw.replace("**", "")))]
    return sum(i not in before for i in items) * 2 > len(items)


def reworded(text: str) -> list[int]:
    """Where `text` starts its answer over in other words, again and again:
    the places from the second passage on, up to the end; [] unless there are
    at least two (three passages). Seen with Qwen 4 on 22/12/2026: one answer
    written 13 times, two openings taking turns."""
    if "```" in text or len(text) < 3 * MIN_RESTATED:
        return []
    starts = [m.end() for m in _PARAGRAPH.finditer(text) if not _ITEM.match(text, m.end())]
    lines = [text[a:].split("\n", 1)[0] for a in starts]
    for n, first in enumerate(lines[:_OPENINGS]):
        if n and text.count(lines[n - 1][:_OPENING]) > 1:
            break  # the passage starts earlier, and that one was no repeat
        # Behind a few words of hello, or after a good answer (then once more).
        least = 3 if starts[n] < MIN_RESTATED else 4
        words, grams = _plain(first).split()[:2], _grams(first)
        if len(words) < 2 or not grams:
            continue
        marks = [starts[n]] + [
            a for a, line in zip(starts[n + 1:], lines[n + 1:], strict=True)
            if _plain(line).split()[:2] == words and (g := _grams(line))
            and len(g & grams) >= _ALIKE_OPENING * min(len(g), len(grams))]
        if len(marks) < least:
            continue
        said: set[str] = set()
        for k, (a, b) in enumerate(zip(marks, [*marks[1:], len(text)], strict=True)):
            part, g = text[a:b], _grams(text[a:b])
            # The last one may still be on its way.
            last = k == len(marks) - 1
            short = len(part) < (MIN_RESTATED if len(marks) < _MANY else _OPENING)
            if (short and not last) or k and (
                    len(g & said) < _SAID_BEFORE * len(g)
                    or _new_subject(part, _plain(text[:a]))):
                break
            said |= g
        else:
            return marks[1:]
    return []


#: Once the cards or a test are there: characters without anything new that
#: mean the model only keeps talking, and how much of that stays.
IDLE = 700
_IDLE_KEPT = 200
#: The same for an answer that keeps finding something to add (notes, tips and
#: checklists for 12,000 characters): good ones ended before 2,100, so past
#: `LONGEST` only the paragraphs within `_LONG_KEPT` stay.
LONGEST = 5000
_LONG_KEPT = 2500
_FACT = re.compile(r"\[\[(?:.+?)\]\]|`[^`\n]+`|\*\*[^*\n]+\*\*|\]\([^)\n]+\)"
                   r"|\$[A-Za-z_]\w*|\d+(?:[.,]\d+)?%|\d{2,}(?:[.,]\d+)?")
_SENTENCE = re.compile(r".+?(?:[.!?…]+[\"')*_]*(?=\s|$)|$)", re.S)


def idle(text: str) -> int:
    """Where an answer whose cards are there stops saying anything new, -1
    when it doesn't: from there on, at least `IDLE` characters name no item,
    variable, code, number or list entry that wasn't named before ("Ready."
    "Standing by." "Over to you." for 8,000 tokens, Qwen 4 on 22/12/2026)."""
    if len(text) > LONGEST:
        ends = [m.start() for m in _PARAGRAPH.finditer(text) if 0 < m.start() <= _LONG_KEPT
                and text[:m.start()].count("```") % 2 == 0]
        text = text[:ends[-1] if ends else _LONG_KEPT]
        short = idle(text)
        return len(text) if short < 0 else short
    if len(text) < IDLE or "```" in text:
        return -1
    seen: set[str] = set()
    last = 0
    found = [(m.end(), _plain(m.group(0))) for m in _FACT.finditer(text)]
    found += [(m.end(), _plain(n.group(1))) for m in _LIST_ITEM.finditer(text)
              if (n := _ITEM_NAME.match(m.group(1).replace("**", "")))]
    for end, name in sorted(found):
        if name not in seen:
            seen.add(name)
            last = end
    if len(text) - last < IDLE:
        return -1
    # The sentence of the last new thing, then a closing sentence or two.
    at = last
    for n, m in enumerate(_SENTENCE.finditer(text, last)):
        said = m.group(0).strip()
        if n and (len(said) < _OPENING or m.end() - last > _IDLE_KEPT):
            break
        at = m.end()
    return at


@dataclass
class Watch:
    """The text of one model call as it comes, per channel ("text",
    "thinking", or a tool call's arguments)."""

    parts: dict[str, list[str]] = field(default_factory=dict)
    _tails: dict[str, str] = field(default_factory=dict)
    _new: dict[str, int] = field(default_factory=dict)
    _near: dict[str, int] = field(default_factory=dict)
    _size: dict[str, int] = field(default_factory=dict)

    def text(self, channel: str) -> str:
        return "".join(self.parts.get(channel, []))

    def size(self, channel: str) -> int:
        return self._size.get(channel, 0)

    def feed(self, channel: str, delta: str) -> bool:
        """Add `delta`; whether the channel is repeating itself now."""
        self.parts.setdefault(channel, []).append(delta)
        tail = self._tails[channel] = (self._tails.get(channel, "") + delta)[
            -max(_TAIL, 2 * NEAR_WINDOW):]
        self._new[channel] = self._new.get(channel, 0) + len(delta)
        self._size[channel] = self._size.get(channel, 0) + len(delta)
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

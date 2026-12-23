"""An answer with no call that announces work instead of doing it.

`chat.unfinished` catches an answer that ENDS on a promise to look. Small
models also put a list, a quote or a drawn "step" after it, promise a change
("I'll rename one so they differ"), or write the call out as text. Qwen 4 on
23/12/2026 did all three in one answer. The turn sends such an answer back
once; a wrong catch costs one step and the answer still stands after it.
English only.
"""
from __future__ import annotations

import re

#: A look-up this far from the end led to the answer that follows it ("Let me
#: compare the two. …"), so it isn't left hanging.
MAX_AFTER = 300

_LOOK = (r"(?:check|look|search|read|find|fetch|pull up|open|compare|inspect|review|go through|"
         r"start by (?:reading|checking|looking)|take a (?:\w+ )?look)")
_CHANGE = (r"(?:rename|give|change|update|edit|remove|delete|replace|move|create|fix|merge|split|"
           r"retag|tag|propose|draft|add|set|make)")
_WHO = (r"(?:let me|I(?:'ll|’ll| will)|I(?:'m|’m| am) going to|I(?: still)? (?:need|have) to"
        r"|next step:)")
_SOON = r"(?:(?:now|just|first|quickly|then|also|go ahead and)\s+)*"
_PROMISE = re.compile(rf"\b{_WHO}\s+{_SOON}(?:(?P<look>{_LOOK})|(?P<change>{_CHANGE}))\b", re.I)
#: "Reading both items now…", a status line; not "Reading order matters".
_DOING = re.compile(r"^\W*(?:now\s+)?(?:reading|checking|looking|searching|fetching|opening|"
                    r"comparing)\b[^.!?]{0,100}?"
                    r"(?:\bnow\b[^.!?\w]*(?:\.{3}|…|[.!])?|\.{3}|…)\W*$", re.I)
#: Waiting on the user, or not about their library.
_NOT_YET = re.compile(r"\b(?:if|once|when|whenever|after|unless|until|as soon as|want|would you|"
                      r"should I|shall I)\b", re.I)
_SAYING = re.compile(r"\b(?:give|show) you\b|\bmake (?:it|this|that) (?:short|quick|simple|clear)\b"
                     r"|\b(?:add|set|make) (?:that|a (?:note|point))\b", re.I)
#: A call written out: "<tool_call>…", '{"tool": "read", …}'.
_CALL_TEXT = re.compile(r"</?(?:tool_calls?|function_calls?|function|calls?|tool|invoke)\b[^>]*>"
                        r"|[{,]\s*\"tool\"\s*:\s*\"\w+\"", re.I)
_CODE = re.compile(r"```.*?(?:```|\Z)", re.S)
_SENTENCE = re.compile(r"[^.!?…\n]+(?:[.!?…]+|\n|\Z)")


def announced(said: str, *, worked: bool) -> str:
    """``"look"`` or ``"change"`` when an answer with no call only announces
    one, else ``""``. ``worked``: a tool already ran in this answer, so
    "let me compare them" introduces what it found; a promised change with
    no card is still missing."""
    said = (said or "").strip()
    look = bool(_CALL_TEXT.search(said))
    prose = _CODE.sub("\n", said)
    for m in _SENTENCE.finditer(prose):
        sentence = m.group(0)
        if _NOT_YET.search(sentence) or _SAYING.search(sentence):
            continue
        promises = list(_PROMISE.finditer(sentence))
        if any(p.group("change") for p in promises):
            return "change"
        if (promises or _DOING.match(sentence)) and not worked \
                and len(prose) - m.end() <= MAX_AFTER:
            look = True
    return "look" if look else ""


CHANGE_NUDGE = (
    "You said you would change something, but you made no call, so nothing was proposed. If "
    "you haven't read the item yet, read it first; then make the change with its tool. Each "
    "change is a card the user applies or dismisses. If no change is needed, answer without "
    "announcing one.")

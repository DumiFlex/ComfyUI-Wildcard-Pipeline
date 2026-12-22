"""Look-ups that ask the same thing again in slightly different words.

An exact repeat of a call is caught by its arguments (`_ai_turn._repeated`).
A small model also searches "hair colors", then "color of hair", then "hair
color list": here the words are compared without order, case, plurals and
filler, and what a look-up found with what an earlier one found.
"""
from __future__ import annotations

import re
from typing import Any

#: Look-ups in the user's words, and the argument that holds them.
WORDED = {"search": "query", "docs_search": "query", "explain": "topic", "lookup": "query",
          "web_search": "query"}
_WORD = re.compile(r"\w+", re.UNICODE)
_FILLER = frozenset("a an the of for in on to and or my with all any".split())
#: What only says how a hit was found, not what was found.
_HOW = re.compile(r"(?:; )?matched in [^;)\n]*(?:\(\d\.\d+\)[^;)\n]*)?")


def words(tool: str, args: dict[str, Any]) -> frozenset[str]:
    """The words a look-up asks for, folded; empty for any other tool."""
    text = args.get(WORDED.get(tool, ""))
    if not isinstance(text, str):
        return frozenset()
    found = (w for w in _WORD.findall(text.lower()) if w not in _FILLER)
    return frozenset(w[:-1] if len(w) > 3 and w.endswith("s") and not w.endswith("ss") else w
                     for w in found)


def key(tool: str, args: dict[str, Any]) -> tuple[Any, ...] | None:
    """Equal for two calls that ask the same in other words; None for a
    call that isn't a worded look-up."""
    asked = words(tool, args)
    if not asked:
        return None
    rest = sorted((k, str(v).strip().lower()) for k, v in args.items()
                  if k != WORDED[tool] and v not in (None, ""))
    return (tool, asked, tuple(rest))


def found(out: str) -> str:
    """A look-up's results without its count line and how each one matched,
    to compare with an earlier one's; "" when it found nothing."""
    if out.lstrip().startswith("no matches"):
        return ""
    lines = out.strip().splitlines()
    if len(lines) > 1 and lines[0].endswith(":"):
        lines = lines[1:]
    return _HOW.sub("", "\n".join(lines))

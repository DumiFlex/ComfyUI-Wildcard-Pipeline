"""Keeps a tool's answer short enough to be read.

Agents pay for every character of a tool result and many cut it blindly
past about 25,000 tokens. :func:`fit` shortens an answer that is too long by
its longest lists and texts, a step at a time, and says so in ``cut`` along
with how to ask for less.
"""
from __future__ import annotations

import json
from typing import Any

#: Characters one answer may have (about 8,000 tokens).
MAX_CHARS = 30_000
#: (list items, characters of a text) tried in turn until the answer fits.
STEPS = (
    (200, 4000), (120, 2500), (80, 1500), (60, 1000), (40, 700), (30, 500), (20, 350), (15, 300),
    (12, 250), (10, 200), (8, 180), (6, 150), (5, 120), (4, 100), (3, 80),
)


def size(data: Any) -> int:
    return len(json.dumps(data, ensure_ascii=False, default=str))


def _cut(data: Any, items: int, chars: int) -> Any:
    if isinstance(data, str):
        return data if len(data) <= chars else \
            f"{data[:chars]}… ({len(data) - chars} more characters)"
    if isinstance(data, list):
        out = [_cut(v, items, chars) for v in data[:items]]
        return [*out, f"… {len(data) - items} more"] if len(data) > items else out
    if isinstance(data, dict):
        pairs = list(data.items())
        out_d = {k: _cut(v, items, chars) for k, v in pairs[:items]}
        if len(pairs) > items:
            out_d["…"] = f"{len(pairs) - items} more"
        return out_d
    return data


def fit(data: dict[str, Any], how: str, most: int = MAX_CHARS) -> dict[str, Any]:
    """``data``, shortened until it is at most ``most`` characters.

    ``how`` tells the caller what to ask for to see the rest."""
    full = size(data)
    if full <= most:
        return data
    note = f"This answer was {full:,} characters, so long lists and texts are cut. {how}"
    out: dict[str, Any] = {}
    for items, chars in STEPS:
        # The top level's own keys always stay: only what they hold is cut.
        out = {"cut": note, **{k: _cut(v, items, chars) for k, v in data.items()}}
        if size(out) <= most:
            return out
    return out

"""Before and after: what a change did to the values, in words.

Both sides run on the same seeds. A share that moved by less than twice its
standard error is what rolling again would do as well, and is said to be so:
read as an effect, a 40% → 50% over 20 runs is how a model ends up
"confirming" a change that did nothing.
"""
from __future__ import annotations

import math
from collections import Counter
from typing import Any

#: Values listed per variable, those of them that may be chance, and how long
#: one may be.
MAX_VALUES, MAX_CHANCE = 8, 3
VALUE_CHARS = 50
#: A variable with more different values than this, seen about once each, is a
#: text put together from others: its shares mean nothing.
FREE_TEXT = 12


def _name(v: str) -> str:
    v = v or "(empty)"
    return v if len(v) <= VALUE_CHARS else v[:VALUE_CHARS] + "…"


def by_chance(a: float, b: float, runs: int, errors: float = 2) -> bool:
    """Rolling ``runs`` times again could move the share from a to b as well."""
    p = (a + b) / 2
    return abs(a - b) < errors * math.sqrt(p * (1 - p) * 2 / runs)


def _pct(share: float) -> str:
    return f"{100 * share:.0f}%" if share >= 0.01 or not share else "<1%"


def values(
    was: dict[str, Counter[str]], now: dict[str, Counter[str]], runs: int,
    show: list[str] | None = None,
) -> dict[str, Any]:
    """What moved, per variable: ``changed`` lines, ``may_be_chance`` (moved no
    more than rolling again would), ``texts`` (put-together texts, not counted value by
    value) and ``same``.

    ``runs`` is how often the picks were rolled. The counts may hold several
    frames of each run, and frames that hold a pick are no further evidence."""
    want = {v.strip().lstrip("$") for v in show or []}
    out: dict[str, list[str]] = {"changed": [], "may_be_chance": [], "texts": [], "same": [],
                                 "never_set": sorted(want - was.keys() - now.keys())}
    for name in sorted(was.keys() | now.keys()):
        if want and name not in want:
            continue
        a, b = was.get(name), now.get(name)
        if not a or not b:
            held = a or b or Counter()
            top = ", ".join(f"{_name(v)} {_pct(n / held.total())}" for v, n in held.most_common(4))
            out["changed"].append(
                f"${name}: {'no longer set (it was ' if a else 'new ('}{top})")
            continue
        if a == b:
            out["same"].append(f"${name}")
            continue
        if all(len(c) > FREE_TEXT and runs / len(c) < 3 for c in (a, b)):
            out["texts"].append(f"${name}")
            continue
        shares = {v: (a[v] / a.total(), b[v] / b.total()) for v in a.keys() | b.keys()}
        # The more values there are, the likelier one of them strays by luck.
        errors = 2 if len(shares) <= 4 else 3
        real: list[str] = []
        luck: list[str] = []
        for v in sorted(shares, key=lambda v: (-abs(shares[v][0] - shares[v][1]), v)):
            x, y = shares[v]
            if _pct(x) == _pct(y):
                continue
            tag = "" if x and y else " (new)" if y else " (gone)"
            (luck if by_chance(x, y, runs, errors) else real).append(
                f"{_name(v)} {_pct(x)} → {_pct(y)}{tag}")
        shown = [*real[:MAX_VALUES], *(f"{x} [may be chance]" for x in luck[:MAX_CHANCE])]
        if not shown:
            out["same"].append(f"${name}")
            continue
        more = len(real) + len(luck) - len(shown)
        if not real:  # the list they are in says it for all of them
            shown = luck[:MAX_CHANCE]
        out["changed" if real else "may_be_chance"].append(
            f"${name}: " + ", ".join(shown) + (f", +{more} smaller" if more else ""))
    return {k: v for k, v in out.items() if v}


def differing(was: list[Any], now: list[Any]) -> list[int]:
    return [i for i, (a, b) in enumerate(zip(was, now, strict=False)) if a != b]


def example(was: list[tuple[str, str]], now: list[tuple[str, str]]) -> dict[str, Any]:
    """The first frame of a run whose prompt (or negative) came out different."""
    for i in range(max(len(was), len(now))):
        a, b = (side[i] if i < len(side) else None for side in (was, now))
        if a == b:
            continue
        which = 1 if a and b and a[0] == b[0] else 0
        return {**({"prompt": i + 1} if len(now) > 1 else {}),
                "was": a[which] if a else "(none)", "now": b[which] if b else "(none)",
                **({"negative": True} if which else {})}
    return {}


def verdict(res: dict[str, Any], runs: int, differ: int | None = None) -> str:
    """The one sentence to read first. ``differ``: how many runs' prompts
    came out different, where the caller has them."""
    if not any(res.get(k) for k in ("changed", "may_be_chance", "texts")) and not differ:
        return f"No difference over {runs} runs."
    head = f"{runs} runs on the same seeds" + (
        f", {differ} of them with a different prompt" if differ is not None else "") + ": "
    n = len(res.get("changed", []))
    if n:
        return head + f"{n} variable{'s' if n > 1 else ''} changed."
    return head + "no value's share moved more than chance would" + (
        "; more runs would tell." if res.get("may_be_chance") and runs < 500 else ".")

"""No repeats across a Context Loop run (a wildcard row's ``no_repeat``).

With the switch on, a frame never takes an option an earlier frame of the
same run took while an unused one is still allowed; once every allowed option
has been used, the round starts over. How:

- Each WP Context remembers how often each option was used
  (:data:`USED_KEY`, one table per row, carried from frame to frame by
  ``engine/frames.py``). It exists only inside a Loop run, so a single image,
  or the switch off, takes the plain path and rolls exactly as before.
- A frame rolls on its own seed as usual. A roll that lands on a used option
  is thrown away and the row rolls again on another seed derived from the
  first, until it lands on one of the least used options. So frames that
  would not repeat keep their pick, weights still decide among the unused
  options, and the seed that did land is what the row lock captures: locking
  a frame gives back the same pick, axes and nested text.
- The empty option ("nothing") doesn't count as a repeat and keeps its odds.
- An option value-locked on a LATER frame counts as used up front, so the
  frames before it leave it alone.

A row on Hold or a seed lock keeps its pick: both ask for the same one again.
"""
from __future__ import annotations

import hashlib
from collections.abc import Callable
from typing import Any

#: ``{row key: {"n": {option key: uses}, "last": [option keys]}}``. Set by
#: ``frames.start_frame``; this node only, never sent on.
USED_KEY = "__wp_used_options__"

#: The options a later frame of the row running now has value-locked.
RESERVED_KEY = "__wp_reserved_options__"

#: The seed the row running now really rolled on, when it isn't the node's.
ROLLED_SEED_KEY = "__wp_rolled_seed__"

#: How many frames the Loop run has (cross-node).
LOOP_COUNT_KEY = "__wp_loop_count__"

#: Rolls to try before drawing straight from the unused options. Only a row
#: whose unused options are very unlikely gets there.
MAX_TRIES = 400

_SEED_MASK = 2**50 - 1

Option = dict[str, Any]


def wants(instance: Any) -> bool:
    return isinstance(instance, dict) and instance.get("no_repeat") is True


def _key(option: Option) -> str:
    oid = option.get("id")
    return str(oid) if oid else f"={option.get('value', '')}"


def later_locks(module: Any, ctx: dict[str, Any]) -> list[str]:
    """Option ids a frame after this one has value-locked on ``module``."""
    overrides = module.get("iteration_overrides") if isinstance(module, dict) else None
    if not isinstance(overrides, dict):
        return []
    now = int(ctx.get("__wp_loop_index__", 0) or 0)
    total = int(ctx.get(LOOP_COUNT_KEY, 0) or 0)
    out: list[str] = []
    for frame in range(now + 1, total):
        patch = overrides.get(str(frame))
        if not isinstance(patch, dict):
            continue
        one, many = patch.get("locked_option_id"), patch.get("locked_option_ids")
        if isinstance(one, str) and one:
            out.append(one)
        elif isinstance(many, list):
            out += [i for i in many if isinstance(i, str) and i]
    return out


class Round:
    """The options a row has used so far, as this frame sees them."""

    def __init__(self, ctx: dict[str, Any], row: str) -> None:
        table = ctx.get(USED_KEY)
        got = table.get(row) if isinstance(table, dict) else None
        entry = got if isinstance(got, dict) else {}
        self.uses: dict[str, int] = dict(entry.get("n") or {})
        self.last: set[str] = set(entry.get("last") or ())
        self.reserved = set(ctx.get(RESERVED_KEY) or ())

    def rank(self, option: Option) -> tuple[int, bool]:
        """Least used first; among those, not what the last frame took (a new
        round never opens with the pick that closed the old one)."""
        key = _key(option)
        return self.uses.get(key, 0) + (key in self.reserved), key in self.last

    def fits(self, picks: list[Option], live: list[Option], repeats: bool) -> bool:
        """Whether ``picks`` are as unused as ``live`` allows. ``repeats``:
        the row may take one option twice in the same frame."""
        ranks = sorted(self.rank(o) for o in live)
        if repeats:
            return all(self.rank(p) == ranks[0] for p in picks)
        return sorted(self.rank(p) for p in picks) == ranks[: len(picks)]

    def tiers(self, live: list[Option]) -> list[list[Option]]:
        """``live`` in groups of equal rank, least used first."""
        groups: dict[tuple[int, bool], list[Option]] = {}
        for o in live:
            groups.setdefault(self.rank(o), []).append(o)
        return [groups[r] for r in sorted(groups)]


def reroll(
    seed: int, row: str, draw: Callable[[int], list[Option]],
    live: list[Option], used: Round, repeats: bool,
) -> tuple[int, bool]:
    """``(seed, landed)``: the first seed, starting with ``seed`` itself,
    whose ``draw`` fits the round. An empty first draw (the null option, or a
    count of 0) stands, so nothing keeps its odds; a later one is rolled
    again. ``landed`` is False when no try fitted (the seed is then the last
    one tried)."""
    picks = draw(seed)
    if not picks or not live or used.fits(picks, live, repeats):
        return seed, True
    trial = seed
    for n in range(1, MAX_TRIES + 1):
        digest = hashlib.sha256(f"{seed}:{row}::again:{n}".encode()).hexdigest()
        trial = int(digest[:16], 16) & _SEED_MASK
        picks = draw(trial)
        if picks and used.fits(picks, live, repeats):
            return trial, True
    return trial, False


def note(ctx: Any, row: str, picks: list[Option]) -> None:
    """File what this frame took, for the frames after it."""
    table = ctx.get(USED_KEY) if isinstance(ctx, dict) else None
    if not isinstance(table, dict):
        return
    entry = table.get(row)
    uses = dict(entry.get("n") or {}) if isinstance(entry, dict) else {}
    keys = [_key(o) for o in picks if not o.get("is_null")]
    for key in dict.fromkeys(keys):
        uses[key] = uses.get(key, 0) + 1
    table[row] = {"n": uses, "last": keys}

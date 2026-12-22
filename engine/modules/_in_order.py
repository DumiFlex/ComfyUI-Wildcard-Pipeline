"""Roll in order (a wildcard row's ``in_order``).

With the switch on, the row doesn't roll the dice: it takes the option at its
*position* in the list, wrapping round at the end. The position comes from the
seed the node runs on, before anything mixes it: seed 0 is the first option,
seed 1 the second. So with the seed's *control after generate* on increment,
every press of Queue takes the next option, a restart carries on where it
stopped, and nothing has to be stored.

- The list is what this use can draw: after the filter, the switched-off
  options and the constraints, with a weight above 0, in the library's order.
  Weights only switch options on or off here. The empty option counts as one.
- In a WP Context Loop each frame is one step, and the next queue press goes
  on after the last frame (``seed * frames + frame``). Held rows (*Hold across
  run*) and a sweep's "hold other picks" step once per queue press instead.
- A row that picks several takes the next ``pick_max`` of them each step.
- The position doubles as the row's seed (nested text and axes roll on it), so
  a seed lock keeps the option and its text, and a locked Loop frame or WP
  Seeds row is a position too.

Value locks, sweep pins and a matched *Match variable* win, and No repeats has
nothing to do here. ``engine/seed_derive.py`` works the positions out.
"""
from __future__ import annotations

from typing import Any

#: ``(this frame, held)`` positions, set per node by WP Context (and the
#: preview). Without it the node's seeds stand in.
ORDER_KEY = "__wp_order_seeds__"

Option = dict[str, Any]


def wants(instance: Any) -> bool:
    return isinstance(instance, dict) and instance.get("in_order") is True


def position(ctx: dict[str, Any], held: bool) -> int:
    """Where the row is in its list, before wrapping."""
    pair = ctx.get(ORDER_KEY)
    if isinstance(pair, (list, tuple)) and len(pair) == 2:
        value = pair[1 if held else 0]
        if isinstance(value, int) and not isinstance(value, bool):
            return value
    seed = ctx.get("__wp_node_seed__", 0)
    return int((ctx.get("__wp_node_seed_hold__", seed) if held else seed) or 0)


def take(live: list[Option], at: int, count: int = 1, step: int = 1) -> list[Option]:
    """The ``count`` options at position ``at``; each position is ``step``
    options on from the one before. Never the same option twice."""
    if not live or count <= 0:
        return []
    start = at * max(1, step)
    return [live[(start + i) % len(live)] for i in range(min(count, len(live)))]

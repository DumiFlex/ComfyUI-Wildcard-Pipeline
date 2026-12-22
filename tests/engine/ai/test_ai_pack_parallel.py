"""`build_waits`: which items may be written side by side."""
from __future__ import annotations

from engine.ai.pack.plan import build_order, build_waits


def _plan(items, graph=None):
    return {"items": [{"var": "", "source": "", "target": "", **i} for i in items],
            "graph": graph}


ITEMS = [
    {"key": "tpl", "kind": "template"},
    {"key": "hair", "kind": "wildcard", "var": "hair"},
    {"key": "pose", "kind": "wildcard", "var": "pose"},
    {"key": "shoes", "kind": "wildcard", "var": "shoes"},
    {"key": "d1", "kind": "derivation"},
    {"key": "d2", "kind": "derivation"},
    {"key": "colors", "kind": "wildcard"},
]


def test_kinds_wait_for_what_they_read():
    plan = _plan(ITEMS)
    order = build_order(plan)
    waits = build_waits(plan, order)
    assert waits["colors"] == set()
    assert waits["hair"] == waits["pose"] == waits["shoes"] == {"colors"}
    assert waits["d1"] == {"colors", "hair", "pose", "shoes"}
    assert "d1" in waits["d2"]
    assert waits["tpl"] == set(order) - {"tpl"}


def test_tied_wildcards_are_written_in_order():
    plan = _plan([*ITEMS, {"key": "c", "kind": "constraint", "source": "shoes", "target": "hair"}])
    waits = build_waits(plan, build_order(plan))
    assert waits["shoes"] == {"colors", "hair"} and waits["pose"] == {"colors"}

    graph = {"slots": [{"name": "Hair", "var": "hair"}, {"name": "Pose", "var": "pose"}],
             "relations": [{"kind": "exclude", "from": {"slot": "Pose"}, "to": {"slot": "Hair"}},
                           {"kind": "derive", "from": {"slot": "Hair"}}]}
    plan = _plan(ITEMS, graph)
    waits = build_waits(plan, build_order(plan))
    assert waits["pose"] == {"colors", "hair"} and waits["shoes"] == {"colors"}

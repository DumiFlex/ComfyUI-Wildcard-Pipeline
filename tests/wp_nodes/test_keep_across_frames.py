"""Keep across frames + `$name.prev` (schema v15, engine/frames.py).

A Context Loop hands ComfyUI a list, and each WP Context runs once per frame
in frame order. Each Context remembers how its last frame ended, so a
derivation action with ``keep: true`` starts the next frame from the value it
ended this one with, and ``$name.prev`` reads last frame's value.
"""
import json
import sys
from pathlib import Path
from types import SimpleNamespace

import pytest

from engine import frames
from engine.modules.derivation_handler import DerivationHandler
from wp_nodes.assembler_node import WPPromptAssembler
from wp_nodes.context_loop import WPContextLoop
from wp_nodes.context_node import WPContext
from wp_nodes.toggles_node import WPToggles
from wp_nodes.types import GHOSTS_KEY, ContextPayload

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "example_workflows"))
from packs import Bundle, branch, context_value, derivation, eq, put, rule  # noqa: E402


@pytest.fixture(autouse=True)
def _fresh_memory():
    frames.MEMORY.clear()
    yield
    frames.MEMORY.clear()
    if hasattr(WPContext, "hidden"):
        del WPContext.hidden


def keep(var: str, value: str, mode: str = "replace") -> dict:
    return {**put(var, value, mode), "keep": True}


def is_set(var: str) -> dict:
    return {"var": var, "op": "is_set", "value": ""}


def loop(count: int, bypass: list[int] | None = None) -> list[ContextPayload]:
    cfg = json.dumps({"bypass_frames": bypass or []})
    return WPContextLoop.execute(seed=7, count=count, wp_context_loop_config=cfg).values[0]


def run(node: str, modules: str, up: ContextPayload | None) -> ContextPayload:
    WPContext.hidden = SimpleNamespace(unique_id=node, prompt=None)
    return WPContext.execute(1, modules, upstream=up).values[0]


def chain(node_modules: list[tuple[str, str]], ups: list[ContextPayload]) -> list[ContextPayload]:
    """Run each Context over every frame (ComfyUI's order: node by node,
    frames in order within a node)."""
    for node, modules in node_modules:
        ups = [run(node, modules, up) for up in ups]
    return ups


COUNTER = context_value(Bundle("Count", "#888888", [derivation("Counter", [
    rule("count", [branch(is_set("count"), keep("count", "{= $count + 1}"))], keep("count", "1")),
])]))


def test_a_kept_counter_climbs_frame_by_frame():
    out = chain([("A", COUNTER)], loop(4))
    assert [p.context["count"] for p in out] == ["1", "2", "3", "4"]


def test_bypassed_frames_still_count():
    out = chain([("A", COUNTER)], loop(6, bypass=[1, 2, 4]))
    assert [p.context["iteration"] for p in out] == ["1", "4", "6"]
    assert [p.context["count"] for p in out] == ["1", "4", "6"]


def test_first_frame_bypassed_still_counts():
    out = chain([("A", COUNTER)], loop(3, bypass=[0]))
    assert [p.context["count"] for p in out] == ["2", "3"]


def test_without_a_loop_keep_is_just_a_write():
    out = run("A", COUNTER, None)
    assert out.context["count"] == "1"
    again = run("A", COUNTER, None)
    assert again.context["count"] == "1"


def test_a_plain_write_is_not_kept():
    plain = context_value(Bundle("Count", "#888888", [derivation("Counter", [
        rule("count", [branch(is_set("count"), put("count", "{= $count + 1}"))],
             put("count", "1")),
    ])]))
    out = chain([("A", plain)], loop(3))
    assert [p.context["count"] for p in out] == ["1", "1", "1"]


PREV = context_value(Bundle("Prev", "#888888", [derivation("Prev", [
    rule("pose", [branch(is_set("iteration"), put("pose", "pose{= $iteration * 10}"))]),
    rule("last", [branch(is_set("pose.prev"), put("last", "after $pose.prev"))],
         put("last", "first")),
])]))


def test_prev_reads_last_frames_value():
    out = chain([("A", PREV)], loop(3))
    assert [p.context["last"] for p in out] == ["first", "after pose10", "after pose20"]


def test_prev_reaches_the_assembler():
    out = chain([("A", PREV)], loop(3))
    text = [WPPromptAssembler.execute(p, "$pose / $pose.prev").values[0] for p in out]
    assert text == ["pose10 /", "pose20 / pose10", "pose30 / pose20"]


def test_a_later_node_reads_this_frames_kept_value():
    reader = context_value(Bundle("Read", "#888888", [derivation("Read", [
        rule("seen", [branch(is_set("count"), put("seen", "count $count"))]),
    ])]))
    out = chain([("A", COUNTER), ("B", reader)], loop(3))
    assert [p.context["seen"] for p in out] == ["count 1", "count 2", "count 3"]
    assert [p.context["count"] for p in out] == ["1", "2", "3"]


def test_two_nodes_keep_their_own_variables():
    doubler = context_value(Bundle("Double", "#888888", [derivation("Double", [
        rule("d", [branch(is_set("d"), keep("d", "{= $d * 2}"))], keep("d", "1")),
    ])]))
    out = chain([("A", COUNTER), ("B", doubler)], loop(4))
    assert [(p.context["count"], p.context["d"]) for p in out] == [
        ("1", "1"), ("2", "2"), ("3", "4"), ("4", "8")]


# ── something else writes the kept variable ─────────────────────────────────
# The keep goes by variable name and carries what the variable holds when the
# node's frame ends. The docs and the editor's tooltip promise these four.


def _writes(name: str, *rules: dict) -> str:
    return context_value(Bundle(name, "#888888", [derivation(name, list(rules))]))


_COUNT = rule("count", [branch(is_set("count"), keep("count", "{= $count + 1}"))],
              keep("count", "1"))
_TEN = rule("ten", [branch(is_set("iteration"), put("count", "10"))])
_SEEN = rule("seen", [branch(is_set("count"), put("seen", "$count"))])


def test_a_later_write_in_the_node_is_what_the_next_frame_starts_with():
    out = chain([("A", _writes("After", _COUNT, _SEEN, _TEN))], loop(3))
    assert [p.context["count"] for p in out] == ["10", "10", "10"]
    assert [p.context["seen"] for p in out] == ["1", "11", "11"]


def test_an_earlier_write_in_the_node_replaces_the_kept_value():
    out = chain([("A", _writes("Before", _TEN, _COUNT))], loop(3))
    assert [p.context["count"] for p in out] == ["11", "11", "11"]


def test_a_kept_value_beats_a_plain_write_in_a_node_above():
    out = chain([("A", _writes("Up", _TEN)), ("B", _writes("Count", _COUNT))], loop(3))
    assert [p.context["count"] for p in out] == ["11", "12", "13"]


def test_a_plain_write_in_a_node_below_is_not_carried_back():
    ups = chain([("A", _writes("Count", _COUNT))], loop(3))
    assert [p.context["count"] for p in ups] == ["1", "2", "3"]
    down = chain([("B", _writes("Down", _TEN))], ups)
    assert [p.context["count"] for p in down] == ["10", "10", "10"]


def test_reading_a_value_only_a_later_node_keeps_sees_nothing():
    # The one real circle: A reads $count, which only B keeps. A runs every
    # frame before B runs any, so A never sees it (the scanner warns).
    reader = context_value(Bundle("Read", "#888888", [derivation("Read", [
        rule("seen", [branch(is_set("count"), put("seen", "yes"))], put("seen", "no")),
    ])]))
    out = chain([("A", reader), ("B", COUNTER)], loop(3))
    assert [p.context["seen"] for p in out] == ["no", "no", "no"]
    assert [p.context["count"] for p in out] == ["1", "2", "3"]


def test_ghost_frames_go_through_a_toggles_node():
    pick = {"version": 1, "rows": [
        {"id": "00000001", "kind": "toggle", "name": "Lit", "var": "lit", "value": "lit",
         "on": True, "pin": False, "out": 0, "style": "chip"}]}
    WPToggles.hidden = SimpleNamespace(unique_id="T")
    try:
        ups = [WPToggles.execute(upstream=up, wp_toggles=json.dumps(pick)).values[0]
               for up in loop(5, bypass=[1, 2])]
    finally:
        del WPToggles.hidden
    ghosts = ups[1].internals[GHOSTS_KEY]
    assert [g["context"]["iteration"] for g in ghosts] == ["2", "3"]
    assert all(g["context"]["lit"] == "lit" for g in ghosts)
    out = chain([("A", COUNTER)], ups)
    assert [p.context["count"] for p in out] == ["1", "4", "5"]


def test_a_kept_value_keeps_its_internal_flag():
    hidden = context_value(Bundle("Count", "#888888", [derivation("Counter", [
        rule("count", [branch(eq("iteration", "1"), keep("count", "secret"))]),
    ])]))
    data = json.loads(hidden)
    for m in data["modules"]:
        m.setdefault("instance", {})["internal"] = True
    out = chain([("A", json.dumps(data))], loop(3))
    assert [p.context.get("count") for p in out] == ["secret"] * 3
    for p in out:
        assert p.internals["__wp_internal_flags__"].get("count") is True
        assert WPPromptAssembler.execute(p, "[$count]").values[0] == "[]"


def test_keep_must_be_a_boolean():
    payload = {"rules": [{"id": "r", "branches": [
        {"condition": is_set("x"), "action": {"target_var": "x", "value": "1", "keep": "yes"}},
    ]}]}
    with pytest.raises(ValueError, match="keep must be a boolean"):
        DerivationHandler.validate_payload(payload)


def test_prompt_scan_finds_keep_and_prev():
    assert frames.prompt_uses_frames({"1": {"inputs": {"wp_modules": COUNTER}}})
    assert frames.prompt_uses_frames({"1": {"inputs": {"template": "a $x.prev"}}})
    assert not frames.prompt_uses_frames({"1": {"inputs": {"template": "a $x.preview"}}})
    plain = PREV.replace(".prev", "")
    assert not frames.prompt_uses_frames({"1": {"inputs": {"wp_modules": plain}}})


def test_ghosts_are_skipped_when_the_prompt_never_keeps():
    WPContext.hidden = SimpleNamespace(unique_id="A", prompt={"1": {"inputs": {"template": "x"}}})
    frames._PROMPT_SCAN = None
    ups = loop(4, bypass=[1, 2])
    out = [WPContext.execute(1, COUNTER, upstream=up).values[0] for up in ups]
    # The bypassed frames never ran, so the count jumps straight on.
    assert [p.context["count"] for p in out] == ["1", "2"]
    assert GHOSTS_KEY not in out[1].internals


def test_prompt_scan_remembers_the_prompt_not_its_id():
    # A freed prompt's id can come back for the next prompt, so the scan
    # keeps the prompt itself and answers only for that same object.
    frames._PROMPT_SCAN = None
    plain = {"1": {"inputs": {"template": "x"}}}
    assert not frames.frames_wanted(plain)
    assert frames._PROMPT_SCAN is not None and frames._PROMPT_SCAN[0] is plain
    keeps = {"1": {"inputs": {"template": "a $x.prev"}}}
    assert frames.frames_wanted(keeps)
    assert frames.frames_wanted(keeps)
    assert not frames.frames_wanted(plain)

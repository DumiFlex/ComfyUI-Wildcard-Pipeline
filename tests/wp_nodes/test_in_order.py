"""Roll in order: a wildcard row's `in_order` (engine/modules/_in_order.py)."""
import json
from types import SimpleNamespace

import pytest

from engine import frames
from engine.scenario import run_scenario
from engine.seed_derive import MAX_SAFE_SEED, order_position
from wp_api.preview import _FrameRun, _resolve
from wp_nodes.context_loop import WPContextLoop
from wp_nodes.context_node import WPContext
from wp_nodes.seeds_node import WPSeeds


@pytest.fixture(autouse=True)
def _fresh_memory():
    frames.MEMORY.clear()
    yield
    frames.MEMORY.clear()
    if hasattr(WPContext, "hidden"):
        del WPContext.hidden


def option(oid, weight=1.0, value=None, tags=(), **extra):
    return {"id": oid, "value": oid if value is None else value, "weight": weight,
            "sub_categories": list(tags), **extra}


def row(options, inst=None, uid="row1", var="x", lib="aaaa0001", **extra):
    return {
        "id": lib, "_uid": uid, "type": "wildcard", "enabled": True, "name": var,
        "payload": {"options": options, "var_binding": var},
        "instance": {"in_order": True, **(inst or {})}, **extra,
    }


def loop(count, seed=7, **cfg):
    return WPContextLoop.execute(
        seed=seed, count=count, wp_context_loop_config=json.dumps(cfg),
    ).values[0]


def run(modules, ups=(None,), seed=0, seed_from=None):
    widget = {"modules": modules, **({"seed_from": seed_from} if seed_from else {})}
    text = json.dumps(widget)
    WPContext.hidden = SimpleNamespace(
        unique_id="A", prompt={"A": {"inputs": {"wp_modules": text}}},
    )
    return [WPContext.execute(seed, text, upstream=up) for up in ups]


def values(outs, name="x"):
    return [str(o.values[0].context.get(name, "")) for o in outs]


def presses(modules, n, start=0, **kw):
    """One value per queue press, the seed going up by one each time."""
    return [values(run(modules, seed=start + i, **kw))[0] for i in range(n)]


FOUR = [option(o) for o in "abcd"]


def detail(out):
    return next(t["detail"] for t in out.values[0].debug["__wp_trace__"] if t.get("detail"))


def test_each_press_takes_the_next_option_and_wraps():
    assert presses([row(FOUR)], 6) == ["a", "b", "c", "d", "a", "b"]
    assert presses([row(FOUR)], 3, start=1001) == ["b", "c", "d"]


def test_weights_only_switch_options_off():
    options = [option("a", 0.1), option("b", 0), option("c", 50)]
    assert presses([row(options)], 4) == ["a", "c", "a", "c"]
    assert presses([row(options, {"option_weights": {"b": 2}})], 3) == ["a", "b", "c"]


def test_filter_and_toggles_narrow_the_list():
    options = [option("a", tags=["warm"]), option("b"), option("c", tags=["warm"]), option("d")]
    assert presses([row(options, {"category_filter": "warm and not wet"})], 3)[0:1] == ["a"]
    assert presses([row(options, {"enabled_options": ["b", "d"]})], 3) == ["b", "d", "b"]


def test_the_empty_option_is_one_of_the_list():
    options = [option("a"), option("none", value="", is_null=True), option("b")]
    assert presses([row(options)], 4) == ["a", "", "b", "a"]
    assert presses([row(options, {"exclude_null": True})], 3) == ["a", "b", "a"]


def test_only_that_row_changes():
    other = row(FOUR, {"in_order": False}, uid="row2", var="y", lib="aaaa0002")
    for seed in range(12):
        alone = values(run([other], seed=seed), "y")
        assert values(run([row(FOUR), other], seed=seed), "y") == alone


def test_several_picks_take_the_next_ones():
    six = [option(o) for o in "abcdef"]
    two = row(six, {"pick_min": 2, "pick_max": 2})
    assert presses([two], 4) == ["a, b", "c, d", "e, f", "a, b"]
    got = presses([row(six, {"pick_min": 1, "pick_max": 2})], 6)
    assert [g[0] for g in got] == list("aceace")
    assert presses([row(FOUR, {"pick_min": 9, "pick_max": 9})], 1) == ["a, b, c, d"]


def test_loop_frames_go_on_across_presses():
    six = [option(o) for o in "abcdef"]
    first = values(run([row(six)], loop(4), seed=0))
    second = values(run([row(six)], loop(4), seed=1))
    assert first + second == ["a", "b", "c", "d", "e", "f", "a", "b"]


@pytest.mark.parametrize("strategy", ["hash_index", "sequential", "prime_stride"])
def test_counts_from_the_loop_seed_when_the_loop_sets_the_seeds(strategy):
    six = [option(o) for o in "abcdef"]
    got = [
        v for press in range(2)
        for v in values(run([row(six)], loop(4, press, override_seed=True, strategy=strategy), 99))
    ]
    assert got == ["a", "b", "c", "d", "e", "f", "a", "b"]
    assert values(run([row(six)], loop(4, 0), 99, seed_from="loop")) == ["a", "b", "c", "d"]


def test_a_locked_loop_frame_keeps_its_option():
    six = [option(o) for o in "abcdef"]
    for press in range(3):
        got = values(run([row(six)], loop(4, press, override_seed=True, seed_locks={"2": 5}), 0))
        assert got[2] == "f"


def test_counts_from_a_seeds_row_and_its_base():
    def seeds_up(base, mode="follow", value=0, up=None):
        return WPSeeds.execute(up, base, json.dumps({"rows": [
            {"id": "1a2b3c4d", "kind": "seed", "name": "Look", "mode": mode, "value": value},
        ]})).values[0]

    got = [values(run([row(FOUR)], [seeds_up(i)], 99, seed_from="row:look"))[0] for i in range(5)]
    assert got == ["a", "b", "c", "d", "a"]
    fixed = [
        values(run([row(FOUR)], [seeds_up(i, "fixed", 2)], 99, seed_from="row:look"))[0]
        for i in range(3)
    ]
    assert fixed == ["c", "c", "c"]
    ups = [seeds_up(1, up=u) for u in loop(3)]
    assert values(run([row(FOUR)], ups, 99, seed_from="row:look")) == ["d", "a", "b"]


def test_hold_steps_once_per_press():
    held = row(FOUR, {"seed_scope": "hold"})
    assert [values(run([held], loop(3), seed=s)) for s in range(3)] == [
        ["a"] * 3, ["b"] * 3, ["c"] * 3,
    ]


def test_a_bypassed_frame_keeps_its_place():
    assert values(run([row(FOUR)], loop(4, bypass_frames=[1]), 0)) == ["a", "c", "d"]


def test_locking_the_seed_a_run_reports_keeps_the_pick():
    six = [option(o, value=f"{o} {{1|2|3|4|5|6|7|8|9}}") for o in "abcdef"]
    outs = run([row(six)], loop(5), seed=3)
    for out in outs:
        frame = out.ui["frame_seeds"][0]
        seed = frame.get("rows", {}).get("row1", frame["seed"])
        again = run([row(six, {"locked_seed": seed})], seed=1234)
        assert values(again) == values([out])


def test_a_value_lock_wins_and_no_repeats_has_no_say():
    assert presses([row(FOUR, {"locked_option_id": "c"})], 3) == ["c"] * 3
    both = row(FOUR, {"no_repeat": True})
    assert values(run([both], loop(5), 0)) == ["a", "b", "c", "d", "a"]


def test_constraints_choose_the_list_and_see_the_pick():
    source = row([option("s1"), option("s2")], uid="src", var="s", lib="aaaa0009")
    rule = {
        "id": "cccc0001", "type": "constraint", "enabled": True, "name": "rule", "_uid": "r",
        "payload": {
            "source_wildcard_id": "aaaa0009", "target_wildcard_id": "aaaa0001",
            "matrix": {}, "exceptions": [
                {"source_value": "s1", "target_value": "a", "mode": "exclude", "factor": 0},
                {"source_value": "s2", "target_value": "b", "mode": "exclude", "factor": 0},
            ],
        },
    }
    outs = [run([source, rule, row(FOUR)], seed=s)[0] for s in range(6)]
    got = list(zip(values(outs, "s"), values(outs), strict=True))
    assert got == [
        ("s1", "b"), ("s2", "c"), ("s1", "d"), ("s2", "a"), ("s1", "c"), ("s2", "d"),
    ]


def test_debug_says_where_it_stands():
    d = detail(run([row(FOUR)], seed=6)[0])
    assert d["in_order"] == {"at": 3, "of": 4}
    assert d["chance"] is None


def test_the_preview_takes_the_positions_it_is_sent():
    def preview(frame, order):
        return _resolve(
            [[row(FOUR)]], 42, [5], frame, [5], ({"iteration": str(frame + 1)}, []),
            orders=[order],
        )["resolved"]["x"]

    assert [preview(f, (4 + f, 1, 4)) for f in range(4)] == ["a", "b", "c", "d"]
    # Without them it stands on the step's own seed.
    assert _resolve([[row(FOUR)]], 42, [5])["resolved"]["x"] == "b"
    held = [[row(FOUR, {"seed_scope": "hold"})]]
    out = _resolve(held, 42, [9], 2, [5], ({"iteration": "3"}, []), orders=[(6, 3, 4)])
    assert out["resolved"]["x"] == "d"
    past = [_FrameRun(k, [5], ({}, []), orders=[(k, 0, 0)]) for k in range(2)]
    out = _resolve([[row(FOUR)]], 42, [5], 2, [5], ({}, []), past, orders=[(2, 0, 0)])
    assert (out["resolved"]["x"], out["prev"]["x"]) == ("c", "b")


def test_the_test_runner_steps_with_its_seeds():
    got = run_scenario([row(FOUR)], seeds=[0, 1, 2, 3, 4], track=["x"])
    assert got["tracked"]["values"]["x"] == ["a", "b", "c", "d", "a"]


def test_positions_stay_inside_the_seed_range():
    assert order_position(3, 1, 0) == 3
    assert order_position(3, 4, 2) == 14
    assert order_position(MAX_SAFE_SEED, 8, 7) == MAX_SAFE_SEED

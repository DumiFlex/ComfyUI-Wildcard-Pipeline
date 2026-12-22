"""No repeats: a wildcard row's `no_repeat` across a Context Loop run
(engine/modules/_no_repeat.py)."""
import json
from collections import Counter
from types import SimpleNamespace

import pytest

from engine import frames
from engine.modules import _no_repeat as nr
from engine.scenario import run_scenario
from wp_api.preview import _FrameRun, _resolve
from wp_nodes.context_loop import WPContextLoop
from wp_nodes.context_node import WPContext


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
        "instance": {"no_repeat": True, **(inst or {})}, **extra,
    }


def loop(count, seed=7, **cfg):
    return WPContextLoop.execute(
        seed=seed, count=count, wp_context_loop_config=json.dumps(cfg),
    ).values[0]


def run(modules, ups, seed=1, node="A"):
    text = json.dumps({"modules": modules})
    outs = []
    for up in ups:
        WPContext.hidden = SimpleNamespace(unique_id=node, prompt={
            node: {"inputs": {"wp_modules": text}},
        })
        outs.append(WPContext.execute(seed, text, upstream=up))
    return outs


def values(outs, name="x"):
    return [str(o.values[0].context.get(name, "")) for o in outs]


TEN = [option(f"o{i}") for i in range(10)]


@pytest.mark.parametrize("seed", range(20))
def test_every_option_once_before_any_twice(seed):
    got = values(run([row(TEN)], loop(25), seed))
    assert len(set(got[:10])) == 10
    assert len(set(got[10:20])) == 10
    assert all(a != b for a, b in zip(got, got[1:], strict=False)), "never twice in a row"


def test_same_seed_gives_the_same_set():
    assert values(run([row(TEN)], loop(12), 5)) == values(run([row(TEN)], loop(12), 5))


def test_frames_that_would_not_repeat_keep_their_pick():
    for seed in range(10):
        plain = values(run([row(TEN, {"no_repeat": False})], loop(8), seed))
        spaced = values(run([row(TEN)], loop(8), seed))
        seen: set[str] = set()
        for a, b in zip(plain, spaced, strict=True):
            if a not in seen:
                assert a == b
            seen.add(b)


def test_weights_decide_which_comes_first():
    options = [option("often", 8), option("rare", 1), option("rarer", 1)]
    first = Counter()
    for seed in range(300):
        got = values(run([row(options)], loop(3), seed))
        assert sorted(got) == ["often", "rare", "rarer"]
        first[got[0]] += 1
    assert first["often"] > 200


def test_no_loop_and_switch_off_roll_as_before():
    for seed in range(20):
        on = run([row(TEN)], [None], seed)
        off = run([row(TEN, {"no_repeat": False})], [None], seed)
        assert values(on) == values(off)


def test_the_empty_option_keeps_its_odds():
    options = [*TEN[:4], option("none", 4, "", is_null=True)]
    got: list[str] = []
    for seed in range(150):
        frame = values(run([row(options)], loop(4), seed))
        picked = [v for v in frame if v]
        assert len(set(picked)) == len(picked)
        got += frame
    share = got.count("") / len(got)
    assert 0.44 < share < 0.56


def test_a_filter_narrows_and_the_rest_wait_their_turn():
    options = [option("a", tags=["warm"]), option("b", tags=["warm"]), option("c"), option("d")]
    mod = row(options, iteration_overrides={
        str(k): {"enabled_options": ["a", "b"]} for k in range(3)
    })
    got = values(run([mod], loop(5), 3))
    assert set(got[:2]) == {"a", "b"} and got[2] in {"a", "b"} and got[2] != got[1]
    assert set(got[3:]) == {"c", "d"}


def test_a_bypassed_frame_still_takes_its_pick():
    full = values(run([row(TEN)], loop(8), 4))
    some = values(run([row(TEN)], loop(8, bypass_frames=[1, 2, 5]), 4))
    assert some == [full[i] for i in (0, 3, 4, 6, 7)]


def test_held_and_seed_locked_rows_keep_their_pick():
    assert len(set(values(run([row(TEN, {"seed_scope": "hold"})], loop(6), 2)))) == 1
    assert len(set(values(run([row(TEN, {"locked_seed": 99})], loop(6), 2)))) == 1


def test_a_value_locked_on_a_later_frame_is_left_alone_before_it():
    mod = row(TEN[:6], iteration_overrides={"4": {"locked_option_id": "o2"}})
    for seed in range(30):
        got = values(run([mod], loop(6), seed))
        assert got[4] == "o2"
        assert len(set(got)) == 6
        # Frames past the end of the run reserve nothing.
        assert len(set(values(run([mod], loop(3), seed)))) == 3


def test_the_seed_it_reports_locks_the_same_pick():
    options = [option(f"c{i}", value=f"{{red|blue|green|teal}} {i}") for i in range(6)]
    outs = run([row(options)], loop(6), 11)
    for k, out in enumerate(outs):
        seeds = out.ui["module_seeds"][0]
        frame = out.ui["frame_seeds"][0]
        assert frame.get("rows", {}).get("row1", frame["seed"]) == seeds["row1"]
        locked = row(options, iteration_overrides={str(k): {"locked_seed": seeds["row1"]}})
        assert values(run([locked], loop(6), 11))[k] == values(outs)[k]


def test_multi_pick_shares_the_round():
    for seed in range(20):
        outs = run([row(TEN[:7], {"pick_min": 3, "pick_max": 3})], loop(4), seed)
        got = [v.split(", ") for v in values(outs)]
        assert all(len(set(p)) == 3 for p in got)
        assert len({*got[0], *got[1]}) == 6
        # One left: it comes with two of the used ones.
        assert ({f"o{i}" for i in range(7)} - {*got[0], *got[1]}) <= set(got[2])


def test_allow_repeats_only_repeats_inside_its_own_frame():
    inst = {"pick_min": 2, "pick_max": 2, "pick_independent": True}
    for seed in range(20):
        got = [set(v.split(", ")) for v in values(run([row(TEN[:6], inst)], loop(3), seed))]
        assert not (got[0] & got[1] or got[1] & got[2] or got[0] & got[2])


def test_an_option_too_rare_to_roll_is_still_taken():
    options = [option("common", 100000), option("rare", 0.01)]
    assert values(run([row(options)], loop(2), 1)) == ["common", "rare"]


def test_two_rows_and_two_nodes_count_on_their_own():
    a, b = row(TEN[:4]), row(TEN[:4], uid="row2", var="y")
    ups = loop(4)
    outs = run([a, b], ups, 3)
    assert len(set(values(outs))) == 4 and len(set(values(outs, "y"))) == 4
    assert nr.USED_KEY not in outs[-1].values[0].internals
    later = run([row(TEN[:4], var="z")], [o.values[0] for o in outs], 3, node="B")
    assert len(set(values(later, "z"))) == 4


def test_constraints_still_rule_and_a_held_target_follows_frame_one():
    source = row(TEN[:3], var="a", iteration_overrides={"2": {"locked_option_id": "o0"}})
    target = row(
        [option("t0"), option("t1"), option("t2")], {"no_repeat": False, "seed_scope": "hold"},
        uid="row2", var="t", lib="aaaa0002",
    )
    rule = {
        "id": "aaaa0003", "_uid": "rule1", "type": "constraint", "enabled": True, "name": "r",
        "payload": {
            "source_wildcard_id": "aaaa0001", "target_wildcard_id": "aaaa0002", "matrix": {},
            "exceptions": [
                {"source_value": f"o{i}", "target_value": f"t{i}", "mode": "only", "factor": 1}
                for i in range(3)
            ],
        }, "instance": {},
    }
    for seed in range(15):
        outs = run([source, rule, target], loop(3), seed)
        a, t = values(outs, "a"), values(outs, "t")
        assert len(set(a)) == 3 and a[2] == "o0"
        assert set(t) == {"t" + a[0][1:]}


def test_debug_says_how_many_were_left():
    outs = run([row(TEN[:3])], loop(3), 1)
    left = [o.values[0].debug["__wp_trace__"][-1]["detail"] for o in outs]
    assert [d["no_repeat"]["left"] for d in left] == [3, 2, 1]
    assert left[2]["chance"] == pytest.approx(1)


def test_frames_wanted_sees_the_switch():
    def prompt(mod):
        return {"1": {"inputs": {"wp_modules": json.dumps({"modules": [mod]})}}}
    assert frames.frames_wanted(prompt(row(TEN)))
    assert not frames.frames_wanted(prompt(row(TEN, {"no_repeat": False})))


def test_the_preview_and_the_test_runner_agree_with_the_run():
    mod = row(TEN[:5], iteration_overrides={"4": {"locked_option_id": "o1"}})
    ups = loop(5)
    outs = run([mod], ups, 21)
    want = values(outs)
    seeds = [o.ui["frame_seeds"][0]["seed"] for o in outs]
    past = [
        _FrameRun(k, [seeds[k]], ({"iteration": str(k + 1), "iteration_total": "5"}, []))
        for k in range(5)
    ]
    for k in range(1, 5):
        got = _resolve([[mod]], 0, [seeds[k]], k, [seeds[0]], past[k].start, past[:k])
        assert got["resolved"]["x"] == want[k]
    report = run_scenario(
        [mod], seeds=[21],
        frames=[{"context": dict(u.context), "internals": dict(u.internals)} for u in ups],
    )
    assert [s["vars"]["x"] for s in report["samples"]] == want

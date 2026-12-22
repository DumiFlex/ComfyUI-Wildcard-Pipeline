"""engine/scenario.py — seeded scenario runs for the Test Runner."""
from __future__ import annotations

import random

import pytest

from engine.context import strip_engine_internals
from engine.pipeline import PipelineEngine
from engine.scenario import MAX_SEEDS, ScenarioError, resolve_seeds, run_scenario


def _wildcard(uuid: str, binding: str, options: list[dict], uid: str | None = None) -> dict:
    return {
        "id": uuid,
        "_uid": uid or uuid,
        "type": "wildcard",
        "enabled": True,
        "name": binding,
        "payload": {"var_binding": binding, "options": options},
        "instance": {},
    }


def _combine(uuid: str, template: str, out: str) -> dict:
    return {
        "id": uuid,
        "_uid": uuid,
        "type": "combine",
        "enabled": True,
        "name": out,
        "payload": {"template": template, "output_var": out},
        "instance": {},
    }


COLOR = _wildcard("c0000001", "color", [
    {"id": "o_red", "value": "red", "weight": 1},
    {"id": "o_blue", "value": "blue", "weight": 1},
    {"id": "o_green", "value": "green", "weight": 2},
])


# ── resolve_seeds ─────────────────────────────────────────────────────

def test_seed_range_is_consecutive():
    assert resolve_seeds({"from": 40, "count": 3}) == [40, 41, 42]


def test_seed_list_is_kept_in_order():
    assert resolve_seeds({"list": [9, 3, 9]}) == [9, 3, 9]


def test_random_seeds_are_distinct_and_js_safe():
    seeds = resolve_seeds({"random": True, "count": 50}, rng=random.Random(1))
    assert len(set(seeds)) == 50
    assert all(0 <= s <= 2**53 - 1 for s in seeds)


@pytest.mark.parametrize("spec", [
    None,
    {"count": 0},
    {"count": MAX_SEEDS + 1},
    {"from": "x", "count": 2},
    {"list": []},
    {"list": ["a"]},
    {"list": [-1]},
])
def test_bad_seed_specs_raise(spec):
    with pytest.raises(ScenarioError):
        resolve_seeds(spec)


# ── run_scenario ──────────────────────────────────────────────────────

def test_each_seed_matches_a_plain_pipeline_run():
    """The whole point: seed N here is seed N on the canvas."""
    modules = [COLOR, _combine("b0000001", "a $color car", "phrase")]
    out = run_scenario(modules, seeds=[5, 6, 7])
    for sample in out["samples"]:
        direct = strip_engine_internals(
            PipelineEngine().run([dict(m) for m in modules], seed=sample["seed"])
        )
        assert sample["vars"] == direct


def test_counts_cover_every_seed():
    out = run_scenario([COLOR], seeds=list(range(300)))
    counts = out["variables"]["color"]["counts"]
    assert sum(counts.values()) == 300
    assert set(counts) == {"red", "blue", "green"}
    # green carries half the weight
    assert counts["green"] > counts["red"]
    assert out["runs"] == 300 and out["failed"] == 0


def test_inline_choices_are_counted_by_expanded_value():
    """A single option `{a|b}` shows up as two values, not one bin."""
    wc = _wildcard("d0000001", "size", [{"id": "o1", "value": "{small|large}", "weight": 1}])
    out = run_scenario([wc], seeds=list(range(60)))
    assert set(out["variables"]["size"]["counts"]) == {"small", "large"}
    assert out["picks"]["d0000001"] == {"o1": 60}


def test_pick_counts_are_by_option_id():
    out = run_scenario([COLOR], seeds=list(range(100)))
    picks = out["picks"]["c0000001"]
    assert set(picks) == {"o_red", "o_blue", "o_green"}
    assert sum(picks.values()) == 100


def test_pins_act_like_upstream_values():
    out = run_scenario(
        [_combine("b0000001", "$subject in $place", "phrase")],
        seeds=[1, 2], pins={"subject": "a fox", "place": "snow"},
    )
    assert out["variables"]["phrase"]["counts"] == {"a fox in snow": 2}


def test_stack_module_overrides_a_pin_of_the_same_name():
    out = run_scenario([COLOR], seeds=[1], pins={"color": "pinned"})
    assert out["samples"][0]["vars"]["color"] != "pinned"


def test_sample_limit_caps_samples_not_counts():
    out = run_scenario([COLOR], seeds=list(range(50)), sample_limit=3)
    assert [s["seed"] for s in out["samples"]] == [0, 1, 2]
    assert sum(out["variables"]["color"]["counts"].values()) == 50


def test_value_limit_folds_the_tail_into_other():
    wc = _wildcard("e0000001", "n", [
        {"id": f"o{i}", "value": f"v{i}", "weight": 1} for i in range(20)
    ])
    out = run_scenario([wc], seeds=list(range(400)), value_limit=5)
    var = out["variables"]["n"]
    assert len(var["counts"]) == 5
    assert var["distinct"] == 20
    assert sum(var["counts"].values()) + var["other"] == 400


def test_trace_rows_carry_stack_names_and_writes():
    out = run_scenario([COLOR], seeds=[3])
    (row,) = out["samples"][0]["trace"]
    assert row["name"] == "color"
    assert row["_uid"] == "c0000001"
    assert row["writes"][0]["variable"] == "color"
    assert row["seed"] == 3


def test_warnings_are_grouped_with_their_seeds():
    """A constraint whose target never runs warns on every seed; the run
    reports it once with a count and the seeds it fired on."""
    constraint = {
        "id": "f0000001", "_uid": "f0000001", "type": "constraint", "enabled": True,
        "name": "orphan",
        "payload": {
            "source_wildcard_id": "c0000001",
            "target_wildcard_id": "99999999",
            "matrix": {}, "exceptions": [],
        },
        "instance": {},
    }
    out = run_scenario([COLOR, constraint], seeds=list(range(30)))
    groups = [g for g in out["warnings"] if g["type"] == "constraint_never_applied"]
    assert len(groups) == 1
    assert groups[0]["count"] == 30
    assert groups[0]["seeds"] == list(range(20))  # capped list, full count
    assert isinstance(groups[0]["detail"], dict)  # kept as data, not a repr


def test_a_failing_seed_is_recorded_not_fatal(monkeypatch):
    real_run = PipelineEngine.run

    def flaky(self, modules, ctx=None, seed=0, **kw):
        if seed == 2:
            raise RuntimeError("boom")
        return real_run(self, modules, ctx=ctx, seed=seed, **kw)

    monkeypatch.setattr(PipelineEngine, "run", flaky)
    out = run_scenario([COLOR], seeds=[1, 2, 3])
    assert out["failed"] == 1
    assert sum(out["variables"]["color"]["counts"].values()) == 2
    bad = next(s for s in out["samples"] if s["seed"] == 2)
    assert bad["error"] == "RuntimeError: boom"


def test_stack_is_not_mutated_between_seeds():
    modules = [COLOR, _combine("b0000001", "$color", "x")]
    before = repr(modules)
    run_scenario(modules, seeds=list(range(10)))
    assert repr(modules) == before


def _catalog_entry(uuid: str, name: str, options: list[dict]) -> dict:
    return {"uuid": uuid, "type": "wildcard", "name": name, "payload": {
        "var_binding": name, "sub_categories": [], "options": options,
    }}


def test_nested_refs_are_recorded_on_the_owning_trace_row():
    shade = _catalog_entry("eeeeeeee", "shade", [{"id": "c1", "value": "navy", "weight": 1}])
    outfit = _catalog_entry(
        "cccccccc", "outfit", [{"id": "o1", "value": "a @{eeeeeeee} coat", "weight": 1}],
    )
    probe = _wildcard(
        "dddddddd", "probe", [{"id": "p1", "value": "wearing @{cccccccc}", "weight": 1}], uid="s0",
    )
    res = run_scenario([probe], seeds=[1], catalog={"cccccccc": outfit, "eeeeeeee": shade})
    row = res["samples"][0]["trace"][0]
    assert res["samples"][0]["vars"]["probe"] == "wearing a navy coat"
    assert row["refs"] == [
        {"uuid": "cccccccc", "name": "outfit", "option_id": "o1", "depth": 0,
         "value": "a navy coat"},
        {"uuid": "eeeeeeee", "name": "shade", "option_id": "c1", "depth": 1, "value": "navy"},
    ]
    # Wildcards reached only through refs still get pick counts.
    assert res["picks"]["cccccccc"] == {"o1": 1}
    assert res["picks"]["eeeeeeee"] == {"c1": 1}


def test_multi_pick_refs_are_recorded_with_their_option_ids():
    shade = _catalog_entry("eeeeeeee", "shade", [
        {"id": "c1", "value": "navy", "weight": 1}, {"id": "c2", "value": "olive", "weight": 1},
    ])
    probe = _wildcard(
        "dddddddd", "probe", [{"id": "p1", "value": "{2$$ and $$@{eeeeeeee}}", "weight": 1}],
        uid="s0",
    )
    res = run_scenario([probe], seeds=[3], catalog={"eeeeeeee": shade})
    refs = res["samples"][0]["trace"][0]["refs"]
    assert sorted(r["option_id"] for r in refs) == ["c1", "c2"]
    assert {r["value"] for r in refs} == {"navy", "olive"}


def test_ref_log_does_not_change_the_result():
    shade = _catalog_entry("eeeeeeee", "shade", [
        {"id": "c1", "value": "navy", "weight": 1},
        {"id": "c2", "value": "{olive|teal}", "weight": 2},
    ])
    probe = _wildcard(
        "dddddddd", "probe", [{"id": "p1", "value": "a @{eeeeeeee} coat", "weight": 1}], uid="s0",
    )
    catalog = {"eeeeeeee": shade}
    res = run_scenario([probe], seeds=list(range(40)), catalog=catalog)
    for sample in res["samples"]:
        plain = PipelineEngine().run(
            [dict(probe)], ctx={"__wp_catalog__": catalog}, seed=sample["seed"],
        )
        assert plain["probe"] == sample["vars"]["probe"]
        assert "__wp_ref_log__" not in plain


# ── tracked values (baselines) ────────────────────────────────────────

def test_tracked_values_follow_seed_order_and_limit():
    stack = [COLOR, _combine("d0000001", "a $color hat", "hat")]
    out = run_scenario(stack, seeds=[5, 1, 9, 2], track=["$hat", "missing"], track_limit=3)
    assert out["tracked"]["seeds"] == [5, 1, 9]
    hats = out["tracked"]["values"]["hat"]
    by_seed = {s["seed"]: s["vars"]["hat"] for s in out["samples"]}
    assert hats == [by_seed[5], by_seed[1], by_seed[9]]
    assert out["tracked"]["values"]["missing"] == [None, None, None]


def test_tracking_is_off_by_default():
    assert run_scenario([COLOR], seeds=[1])["tracked"] is None


def test_a_failed_seed_tracks_none(monkeypatch):
    def boom(self, modules, ctx=None, seed=0, **kw):
        raise RuntimeError("bad")
    monkeypatch.setattr(PipelineEngine, "run", boom)
    out = run_scenario([COLOR], seeds=[3], track=["color"])
    assert out["tracked"] == {
        "seeds": [3], "values": {"color": [None]}, "negatives": {"color": [None]},
    }
    assert out["samples"][0]["negatives"] == {}


# ── negatives (send-to-negative) ──────────────────────────────────────

NEG_HAIR = _wildcard("h0000001", "hair", [
    {"id": "o_blonde", "value": "strawberry blonde", "weight": 1, "negative": "strawberry, fruit"},
])
NEG_MOOD = _wildcard("m0000001", "mood", [
    {"id": "o_gloomy", "value": "gloomy", "weight": 1, "negative": "smiling"},
])


def test_samples_carry_each_variables_negatives():
    stack = [NEG_HAIR, NEG_MOOD, _combine("d0000001", "$hair, $mood", "look")]
    out = run_scenario(stack, seeds=[1])
    negs = out["samples"][0]["negatives"]
    assert [e["text"] for e in negs["hair"]] == ["strawberry, fruit"]
    assert negs["hair"][0]["source"] == "hair"
    # The combine inherits the negatives of the variables it read, and each
    # entry keeps the binding it came from.
    assert [(e["text"], e["source"]) for e in negs["look"]] == [
        ("strawberry, fruit", "hair"), ("smiling", "mood"),
    ]


def test_a_variable_without_negatives_is_left_out():
    out = run_scenario([COLOR], seeds=[1])
    assert out["samples"][0]["negatives"] == {}


def test_tracked_negatives_join_and_dedupe_per_seed():
    stack = [NEG_HAIR, _combine("d0000001", "$hair $hair", "look"), COLOR]
    out = run_scenario(stack, seeds=[1, 2], track=["look", "color", "missing"])
    assert out["tracked"]["negatives"]["look"] == ["strawberry, fruit", "strawberry, fruit"]
    assert out["tracked"]["negatives"]["color"] == ["", ""]
    assert out["tracked"]["negatives"]["missing"] == [None, None]


def test_negatives_do_not_change_values():
    plain = _wildcard("h0000001", "hair", [
        {"id": "a", "value": "red", "weight": 1}, {"id": "b", "value": "blue", "weight": 1},
    ])
    with_neg = _wildcard("h0000001", "hair", [
        {"id": "a", "value": "red", "weight": 1, "negative": "{pale|dark}"},
        {"id": "b", "value": "blue", "weight": 1, "negative": "green"},
    ])
    seeds = list(range(20))
    a = run_scenario([plain], seeds=seeds)
    b = run_scenario([with_neg], seeds=seeds)
    assert [s["vars"] for s in a["samples"]] == [s["vars"] for s in b["samples"]]


def test_trace_writes_pass_a_negative_through():
    from engine.scenario import _slim_trace

    rows = _slim_trace([{"writes": [
        {"variable": "hair", "value": "red", "negative": "blonde"},
        {"variable": "mood", "value": "calm"},
    ]}], {})
    assert rows[0]["writes"][0]["negative"] == "blonde"
    assert "negative" not in rows[0]["writes"][1]


def test_a_variable_says_in_how_many_runs_it_was_set():
    rule = {"id": "e0000009", "type": "derivation", "meta": {"name": "Cloak"}, "payload": {
        "rules": [{"id": "r1", "branches": [{
            "condition": {"var": "color", "op": "equals", "value": "red"},
            "action": {"target_var": "cloak", "mode": "replace", "value": "fur cloak"}}]}]}}
    out = run_scenario([COLOR, rule], seeds=list(range(40)))["variables"]
    assert out["color"]["set"] == 40
    assert 0 < out["cloak"]["set"] == sum(out["cloak"]["counts"].values()) < 40

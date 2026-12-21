"""Combine + derivation value lock: `locked_refs` holds their `@{}` picks
and the seed their text rolled on, while `$vars` stay live."""
import random

from engine.modules.combine_handler import CombineHandler
from engine.modules.derivation_handler import DerivationHandler
from engine.modules.wildcard_handler import REF_SITES_KEY

_COLORS = "abcdef01"
_UID = "row-uid"


def _ctx(seed: int, **extra) -> dict:
    ctx: dict = {
        "__wp_rng__": random.Random(seed),
        "__wp_warnings__": [],
        "__wp_catalog__": {_COLORS: {"var_binding": "", "options": [
            {"id": f"c{i}", "value": f"color{i}", "weight": 1, "sub_categories": []}
            for i in range(8)
        ]}},
        "__wp_max_ref_depth__": 8,
        "__wp_node_seed__": seed,
        "__wp_current_module_uid__": _UID,
        "__wp_current_module_id__": "lib-id",
    }
    ctx.update(extra)
    return ctx


_COMBINE = {"template": f"$mood {{soft|hard}} @{{{_COLORS}}}, @{{{_COLORS}}} trim",
            "output_var": "look", "input_vars": ["mood"]}


def _combine(seed: int, instance: dict | None = None, mood: str = "calm") -> tuple[str, dict]:
    ctx = _ctx(seed, mood=mood)
    out = CombineHandler.resolve(_COMBINE, instance or {}, ctx)
    return out["look"], ctx


def test_combine_run_reports_its_ref_sites():
    _, ctx = _combine(5)
    rec = ctx[REF_SITES_KEY][_UID]
    assert rec["seed"] == 5
    assert len(rec["picks"]) == 2
    assert all(v.startswith("c") for v in rec["picks"].values())


def test_combine_value_lock_holds_picks_and_dice_while_vars_stay_live():
    first, ctx = _combine(5)
    lock = {"locked_refs": ctx[REF_SITES_KEY][_UID]}
    seen = {_combine(s, lock, mood="calm")[0] for s in range(20, 40)}
    assert seen == {first}
    # $mood still reads live.
    moody, _ = _combine(77, lock, mood="angry")
    assert moody == first.replace("calm", "angry", 1)


def test_combine_without_lock_varies():
    assert len({_combine(s)[0] for s in range(20, 40)}) > 1


def test_combine_held_option_gone_rolls_again_with_a_warning():
    _, ctx = _combine(5)
    rec = ctx[REF_SITES_KEY][_UID]
    lock = {"locked_refs": {"seed": rec["seed"],
                            "picks": {k: "gone" for k in rec["picks"]}}}
    out, ctx2 = _combine(9, lock)
    assert "color" in out
    assert ctx2["__wp_warnings__"]


def test_combine_value_lock_beats_locked_seed():
    first, ctx = _combine(5)
    lock = {"locked_refs": ctx[REF_SITES_KEY][_UID], "locked_seed": 999}
    assert _combine(11, lock)[0] == first


_DERIVATION = {"rules": [{
    "id": "r1",
    "branches": [{
        "condition": {"var": "x", "op": "exists"},
        "action": {"target_var": "out", "mode": "replace",
                   "value": f"$x @{{{_COLORS}}}"},
        "extra_actions": [{"target_var": "out2", "mode": "replace",
                           "value": f"{{a|b}} @{{{_COLORS}}}"}],
    }],
    "else": {"action": {"target_var": "out", "mode": "replace",
                        "value": f"none @{{{_COLORS}}}"}},
}]}


def _derive(seed: int, instance: dict | None = None, x: str | None = "1") -> dict:
    ctx = _ctx(seed, **({"x": x} if x is not None else {}))
    DerivationHandler.resolve(_DERIVATION, instance or {}, ctx)
    return ctx


def test_derivation_reports_sites_per_action():
    ctx = _derive(5)
    picks = ctx[REF_SITES_KEY][_UID]["picks"]
    assert sorted(k.split(":", 2)[0] + ":" + k.split(":", 2)[1].split("/")[0] for k in picks) \
        == ["r1:0", "r1:0"]
    assert {k.split("/")[1].split(":")[0] for k in picks} == {"a0", "a1"}


def test_derivation_value_lock_holds_each_action_while_conditions_stay_live():
    ctx = _derive(5)
    lock = {"locked_refs": ctx[REF_SITES_KEY][_UID]}
    want = (ctx["out"], ctx["out2"])
    for s in range(20, 35):
        got = _derive(s, lock)
        assert (got["out"], got["out2"]) == want
    # The condition still decides: x unset → the else branch runs.
    other = _derive(21, lock, x=None)
    assert other["out"].startswith("none ")
    # $x reads live.
    assert _derive(22, lock, x="2")["out"].startswith("2 ")

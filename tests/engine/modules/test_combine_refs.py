"""Combine surface: `@{}` refs resolve in the template (schema v17)."""
import random

from engine.modules import build_resolve_ctx
from engine.modules.combine_handler import COMBINE_CARRIER_KEY, CombineHandler
from engine.syntax import resolve_text

_TARGET_ID = "abcdef01"
_SOURCE_ID = "12345678"
_UID = "comb-uid"


def _ctx(*, target_select: dict | None = None, constrained: bool = True) -> dict:
    catalog = {
        _TARGET_ID: {"var_binding": "hat", "options": [
            {"id": "yes", "value": "straw hat", "weight": 1, "sub_categories": [],
             "negative": "bare head"},
            {"id": "no", "value": "beret", "weight": 1, "sub_categories": ["bad_opt"]},
        ]},
    }
    ctx: dict = {
        "__wp_rng__": random.Random(1),
        "__wp_warnings__": [],
        "__wp_catalog__": catalog,
        "__wp_max_ref_depth__": 8,
        "__wp_node_seed__": 3,
        "__wp_current_module_uid__": _UID,
        "__wp_current_module_id__": "comb-lib",
    }
    if constrained:
        ctx.update({
            "__wp_constraints__": [{
                "source_wildcard_id": _SOURCE_ID, "target_wildcard_id": _TARGET_ID,
                "matrix": {"src_tag": {"bad_opt": {"mode": "exclude", "factor": 0.0}}},
                "exceptions": [],
                "target_select": target_select or {"mode": "all"},
                "__constraint_module_id__": "cn-uid",
            }],
            "__wp_picks__": {_SOURCE_ID: {
                "value": "sv", "sub_categories": ["src_tag"],
                "picks": [{"value": "sv", "tags": ["src_tag"]}],
            }},
            "__wp_constraint_hits__": {},
        })
    return ctx


def _payload(template: str, **extra) -> dict:
    return {"template": template, "output_var": "line", "input_vars": [], **extra}


def test_ref_resolves_on_combine_surface():
    rctx = build_resolve_ctx(_ctx(constrained=False), surface="combine")
    out = resolve_text(f"a @{{{_TARGET_ID}}} b", rctx)
    assert out in ("a straw hat b", "a beret b")
    assert not [w for w in rctx.warnings if w["type"] == "ref_out_of_surface"]


def test_combine_template_ref_is_constrained():
    ctx = _ctx()
    for seed in range(12):
        ctx["__wp_node_seed__"] = seed
        out = CombineHandler.resolve(_payload(f"wearing a @{{{_TARGET_ID}}}"), {}, ctx)
        assert out == {"line": "wearing a straw hat"}


def test_pick_reach_matches_combine_carrier():
    ts = {"mode": "pick", "picks": [
        {"kind": "nested", "carrier_uid": _UID, "option_id": COMBINE_CARRIER_KEY},
    ]}
    for seed in range(12):
        ctx = _ctx(target_select=ts)
        ctx["__wp_node_seed__"] = seed
        out = CombineHandler.resolve(_payload(f"@{{{_TARGET_ID}}}"), {}, ctx)
        assert out == {"line": "straw hat"}
        assert ctx["__wp_constraint_hits__"].get("cn-uid") == 1


def test_pick_reach_on_another_carrier_leaves_combine_alone():
    ts = {"mode": "pick", "picks": [
        {"kind": "nested", "carrier_uid": "someone-else", "option_id": COMBINE_CARRIER_KEY},
    ]}
    seen = set()
    for seed in range(24):
        ctx = _ctx(target_select=ts)
        ctx["__wp_node_seed__"] = seed
        seen.add(CombineHandler.resolve(_payload(f"@{{{_TARGET_ID}}}"), {}, ctx)["line"])
    assert seen == {"straw hat", "beret"}


def test_ref_pick_negative_follows_the_phrase():
    ctx = _ctx()
    CombineHandler.resolve(_payload(f"@{{{_TARGET_ID}}}", negative="blurry"), {}, ctx)
    texts = [e["text"] for e in ctx["__wp_negatives__"]["line"]]
    assert texts == ["bare head", "blurry"]


def test_multi_pick_lone_ref_picks_distinct_options():
    for seed in range(12):
        ctx = _ctx(constrained=False)
        ctx["__wp_node_seed__"] = seed
        out = CombineHandler.resolve(_payload(f"{{2$$ and $$@{{{_TARGET_ID}}}}}"), {}, ctx)
        assert sorted(out["line"].split(" and ")) == ["beret", "straw hat"]


def test_same_seed_same_pick():
    a = CombineHandler.resolve(_payload(f"@{{{_TARGET_ID}}}"), {}, _ctx(constrained=False))
    b = CombineHandler.resolve(_payload(f"@{{{_TARGET_ID}}}"), {}, _ctx(constrained=False))
    assert a == b


def test_negative_ref_resolves_quietly():
    ctx = _ctx(constrained=False)
    CombineHandler.resolve(_payload("plain", negative=f"no @{{{_TARGET_ID}}}"), {}, ctx)
    (entry,) = ctx["__wp_negatives__"]["line"]
    assert entry["text"] in ("no straw hat", "no beret")

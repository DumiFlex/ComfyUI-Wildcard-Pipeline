"""Lock value holds the nested picks too (`locked_refs`).

A value-locked option's `@{}` refs, at any depth, keep the picks the run it
was taken from made, whatever the seed or the filters and rules around them
do now. The run records them per spot (`__wp_ref_sites__`) for the lock.
"""
from __future__ import annotations

import copy

from engine.modules.wildcard_handler import OPTION_PICKS_KEY, REF_SITES_KEY
from engine.pipeline import PipelineEngine
from tests.engine.test_backward_rules import _opt, _wildcard

SHADES = [_opt(s) for s in ("light", "pale", "deep", "dark", "bright", "dusty")]
COLOURS = [
    _opt("@{5ade0001} red", ["warm"]), _opt("@{5ade0001} orange", ["warm"]),
    _opt("@{5ade0001} yellow", ["warm"]), _opt("@{5ade0001} blue", ["cool"]),
    _opt("@{5ade0001} green", ["cool"]), _opt("@{5ade0001} teal", ["cool"]),
]


def _catalog() -> dict:
    return {
        "5ade0001": {"id": "5ade0001", "name": "Shade", "payload": {"options": SHADES}},
        "c0100001": {"id": "c0100001", "name": "Colour", "payload": {"options": COLOURS}},
    }


def _tones() -> dict:
    return _wildcard("ton00001", "tone", [_opt("warm", ["warm"]), _opt("cool", ["cool"])])


def _rule() -> dict:
    # A warm tone only takes warm colours, a cool one only cool ones: the
    # colour refs nested in the top are narrowed by it.
    return {
        "type": "constraint", "id": "con00001", "_uid": "con00001",
        "payload": {
            "source_wildcard_id": "ton00001", "target_wildcard_id": "c0100001",
            "matrix": {
                "warm": {"warm": {"mode": "only", "factor": 1}},
                "cool": {"cool": {"mode": "only", "factor": 1}},
            },
            "exceptions": [],
        },
        "instance": {},
    }


def _tops(instance: dict | None = None) -> dict:
    return _wildcard("top00001", "top", [
        _opt("@{c0100001} shirt, {plain|striped} @{c0100001} skirt"),
        _opt("@{c0100001} sweater"),
    ], instance)


def _run(modules: list[dict], seed: int) -> dict:
    return PipelineEngine().run(
        copy.deepcopy(modules), ctx={"__wp_catalog__": _catalog()}, seed=seed,
    )


def _lock_from(ctx: dict, uid: str) -> dict:
    pick = ctx[OPTION_PICKS_KEY][uid]
    key = "locked_option_id" if isinstance(pick, str) else "locked_option_ids"
    return {key: pick, "locked_refs": ctx[REF_SITES_KEY][uid]}


def test_the_run_records_every_nested_pick_by_spot():
    ctx = _run([_tones(), _rule(), _tops()], 4)
    refs = ctx[REF_SITES_KEY]["top00001"]
    assert isinstance(refs["seed"], int)
    # Every colour ref and the shade ref inside each colour, at any depth.
    colour_sites = [k for k in refs["picks"] if k.count("@{") == 1]
    shade_sites = [k for k in refs["picks"] if k.count("@{") == 2]
    assert colour_sites and len(shade_sites) == len(colour_sites)


def test_value_lock_holds_nested_refs_across_seeds_and_filters():
    first = _run([_tones(), _rule(), _tops()], 7)
    lock = _lock_from(first, "top00001")
    seen_tones = set()
    for seed in range(40):
        ctx = _run([_tones(), _rule(), _tops(lock)], seed)
        seen_tones.add(ctx["tone"])
        # The tone filter changes under it; the locked text never does.
        assert ctx["top"] == first["top"], seed
    assert seen_tones == {"warm", "cool"}


def test_without_held_refs_the_nested_refs_still_roll():
    first = _run([_tones(), _rule(), _tops()], 7)
    lock = {"locked_option_id": first[OPTION_PICKS_KEY]["top00001"]}
    texts = {_run([_tones(), _rule(), _tops(lock)], s)["top"] for s in range(30)}
    assert len(texts) > 1


def test_a_held_option_that_is_gone_rolls_again_and_warns():
    first = _run([_tones(), _rule(), _tops()], 3)
    lock = _lock_from(first, "top00001")
    lock["locked_refs"] = {
        "seed": lock["locked_refs"]["seed"],
        "picks": {k: "gone" for k in lock["locked_refs"]["picks"]},
    }
    ctx = _run([_tones(), _rule(), _tops(lock)], 5)
    assert ctx["top"]
    assert any(w.get("type") == "locked_ref_missing" for w in ctx["__wp_warnings__"])


def test_multi_pick_value_lock_holds_each_picks_nested_refs():
    inst = {"pick_min": 2, "pick_max": 2}
    first = _run([_tones(), _rule(), _tops(inst)], 11)
    assert isinstance(first[OPTION_PICKS_KEY]["top00001"], list)
    lock = {**inst, **_lock_from(first, "top00001")}
    assert all(k[0] in "01" and k[1] == ">" for k in lock["locked_refs"]["picks"])
    for seed in range(20):
        assert str(_run([_tones(), _rule(), _tops(lock)], seed)["top"]) == str(first["top"])


def test_seed_lock_is_unchanged():
    # A seed lock still reproduces the same roll as before (no held refs).
    a = _run([_tones(), _rule(), _tops({"locked_seed": 5})], 1)["top"]
    b = _run([_tones(), _rule(), _tops({"locked_seed": 5})], 2)["top"]
    assert a == b


def _frames(modules: list[dict], n: int = 4) -> list[dict]:
    return [
        PipelineEngine().run(
            copy.deepcopy(modules), ctx={"__wp_catalog__": _catalog()},
            seed=10 + i * 31, hold_seed=10, loop_index=i,
        )
        for i in range(n)
    ]


def test_held_and_value_locked_row_keeps_frame_0_text():
    # An old value lock (no held refs) on a held row: every frame shows
    # frame 0's text, nested colours included.
    first = _run([_tones(), _rule(), _tops()], 10)
    inst = {"seed_scope": "hold", "locked_option_id": first[OPTION_PICKS_KEY]["top00001"]}
    tops = {c["top"] for c in _frames([_tones(), _rule(), _tops(inst)])}
    assert len(tops) == 1


def test_value_locked_target_counts_as_reached():
    # A constraint whose target is value-locked reached it: no "never
    # applied" (nor "source missing") warning, and it counts once.
    from tests.engine.test_backward_rules import _places, _poses
    from tests.engine.test_backward_rules import _rule as _place_rule

    for inst in ({"locked_option_id": "bed"},
                 {"locked_option_id": "bed", "seed_scope": "hold"},
                 {"locked_option_ids": ["bed", "hammock"], "pick_min": 2, "pick_max": 2}):
        for frame in (0, 1):
            ctx = PipelineEngine().run(
                [_poses(), _place_rule(), _places(inst)],
                seed=10 + frame, hold_seed=10, loop_index=frame,
            )
            types = {w.get("type") for w in ctx["__wp_warnings__"]}
            assert not types & {"constraint_never_applied", "constraint_source_missing"}, inst
            assert ctx["__wp_constraint_hits__"]["con00001"] == 1, (inst, frame)

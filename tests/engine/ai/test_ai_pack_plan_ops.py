"""The plan loop: check in code, repair with edit operations (`plan_ops.py`)."""
from __future__ import annotations

import asyncio

from engine.ai import pack as ai_pack
from engine.ai.pack import plan_ops as po
from tests.engine.ai.test_ai_pack_graph import GRAPH

EMPTY = {"note": "", "remove_slots": [], "replace_slots": [], "add_slots": [],
         "remove_relations": [], "add_relations": [], "remove_fixed": [], "add_fixed": [],
         "set_template": []}


def _plan():
    return ai_pack.compile_graph_plan(GRAPH, request="fantasy heroes")


def _slot(name, var, axes=()):
    return {"name": name, "var": var, "what": name.lower(), "section": "", "count": 4,
            "show": "prompt", "pick": "", "hold": False, "sweep": False, "sometimes_none": 0,
            "axes": [{"name": a, "values": v} for a, v in axes]}


def test_outline_numbers_relations_for_the_ops():
    text = po.plan_outline(_plan())
    assert "1. exclude: Race.kind=elf -> Weapon.type=gun words: musket" in text
    assert "- Season ($season, show internal): season: winter, summer" in text


def test_apply_ops_edits_and_reports_what_it_couldnt_do():
    plan = _plan()
    raw, errors, changed = po.apply_ops(plan, {
        **EMPTY,
        "remove_slots": ["Season", "Dragon"],
        "replace_slots": [_slot("Class", "class", [("role", ["caster", "martial", "rogue"])]),
                          _slot("Nope", "nope")],
        "add_slots": [_slot("Hero", "hero", [("kind", ["knight", "ranger"])]),
                      _slot("Race", "race")],
        "remove_relations": [1, 99],
        "add_relations": [{"kind": "exclude", "from_slot": "Hero", "from_axis": "kind",
                           "from_value": "knight", "to_slot": "Weapon", "to_axis": "type",
                           "to_value": "gun", "factor": 0, "var": "", "text": "",
                           "otherwise": "", "words": []}],
    })
    assert changed
    assert errors == ["remove_relations: there is no relation 99",
                      "remove_slots: there is no slot Dragon",
                      "replace_slots: there is no slot Nope (use add_slots for a new one)",
                      "add_slots: Race is already a slot (use replace_slots)"]
    names = [s["name"] for s in raw["slots"]]
    assert names == ["Race", "Class", "Weapon", "Outfit", "Hero"]
    # Season's relations went with it; relation 1 was removed.
    kinds = [(r["kind"], r["from_slot"]) for r in raw["relations"]]
    assert ("agree", "Season") not in kinds and ("exclude", "Race") not in kinds
    assert ("exclude", "Hero") in kinds and "Hero" in raw["template"]["order"]
    new = ai_pack.compile_graph_plan(raw, previous=plan, request="fantasy heroes")
    assert "rogue" in next(s for s in new["graph"]["slots"] if s["name"] == "Class")["axes"][0][
        "values"]
    # Keys and ids of slots that stayed are kept.
    old = {(i["kind"], i["var"]): i["id"] for i in plan["items"] if i["kind"] == "wildcard"}
    assert all(old[(i["kind"], i["var"])] == i["id"] for i in new["items"]
               if (i["kind"], i["var"]) in old)


def test_empty_ops_change_nothing():
    raw, errors, changed = po.apply_ops(_plan(), EMPTY)
    assert not changed and not errors


def test_plan_loop_fixes_with_ops_and_stops_when_clean():
    asked = []

    async def complete(**kw):
        asked.append(kw)
        assert kw["schema_name"] == "pack_ops" and "heroes" in kw["user"]
        return {**EMPTY, "note": "added heroes",
                "add_slots": [_slot("Hero", "hero", [("kind", ["heroes"])])]}

    async def compile_raw(raw, previous):
        return ai_pack.compile_graph_plan(raw, previous=previous, request="fantasy heroes")

    log: list[str] = []
    plan, history = asyncio.run(po.plan_loop(
        complete, _plan(), compile_raw=compile_raw, system="s", history=[("first", {})],
        request="fantasy heroes", log=log))
    assert len(asked) == 1 and len(history) == 2
    assert any(s["name"] == "Hero" for s in plan["graph"]["slots"])
    assert po.check_plan(plan, [], "fantasy heroes") == []
    assert log[0].startswith("plan loop 1: 2 problem(s); changed (added heroes)")


def test_plan_loop_stops_on_no_change_and_on_a_failed_call():
    async def nothing(**_kw):
        return {**EMPTY, "note": "it is right"}

    async def down(**_kw):
        raise RuntimeError("down")

    async def compile_raw(raw, previous):
        raise AssertionError("never compiled")

    for complete in (nothing, down):
        calls: list = []

        async def counted(calls=calls, complete=complete, **kw):
            calls.append(kw)
            return await complete(**kw)

        start = _plan()
        log: list[str] = []
        plan, _ = asyncio.run(po.plan_loop(counted, start, compile_raw=compile_raw, system="s",
                                           history=[], request="fantasy heroes", log=log))
        assert plan is start and len(calls) == 1 and log


def test_test_run_findings_start_the_loop_and_refused_ops_go_back():
    answers = [{**EMPTY, "remove_relations": [42]},
               {**EMPTY, "remove_relations": [1]}]
    asked = []

    async def complete(**kw):
        asked.append(kw["user"])
        return answers.pop(0)

    async def compile_raw(raw, previous):
        return ai_pack.compile_graph_plan(raw, previous=previous)

    plan, _ = asyncio.run(po.plan_loop(
        complete, _plan(), compile_raw=compile_raw, system="s", history=[],
        findings=["Rule broken in 3 of 200 runs: elves get guns"], rounds=2))
    assert "Rule broken in 3 of 200 runs" in asked[0]
    # The first answer changed nothing (relation 42 isn't there): the loop
    # stops there, as a round that changes nothing ends it.
    assert len(asked) == 1
    assert len(plan["graph"]["relations"]) == 5


def test_a_slot_repair_shows_the_last_options_to_keep():
    plan = _plan()
    key = next(i["key"] for i in plan["items"] if i["kind"] == "wildcard" and i["var"] == "weapon")
    built = {key: {"id": "x", "payload": {"options": [
        {"value": "longsword", "sub_categories": ["blade"]},
        {"value": "musket", "sub_categories": ["gun"]},
        {"value": "", "is_null": True}]}}}
    req = ai_pack.item_request(plan, key, built, "musket says gun twice")
    assert "Your last options:\n- longsword [blade]\n- musket [gun]" in req["user"]
    assert "word for word" in req["user"]
    # A first build has nothing to keep.
    assert "Your last options" not in ai_pack.item_request(plan, key, {}, "")["user"]
    assert ai_pack.keep_line({"options": []}) == "" and ai_pack.keep_line(None) == ""


def test_applied_note_tells_the_planner_what_the_code_changed():
    assert po.applied_note({"applied": []}) == "" and po.applied_note(None) == ""
    note = po.applied_note({"applied": ["Matched to your request: Hat shows 30%"]})
    assert note.startswith("The code changed your last plan")
    assert "- Matched to your request: Hat shows 30%" in note


def test_model_review_findings_are_advice_only():
    plan = _plan()
    got = ai_pack.compile_review({"findings": [
        {"item": "Weapon", "type": "dead_end", "severity": "fix", "text": "Elves get nothing"}]},
        plan)
    assert all(f["level"] == "tip" for f in got)

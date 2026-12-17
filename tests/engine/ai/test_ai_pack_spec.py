"""The request as a checklist (`engine/ai/pack/spec.py`)."""
from __future__ import annotations

import asyncio
import copy

from engine.ai import pack as ai_pack
from engine.ai.pack import spec as ps
from tests.engine.ai.test_ai_pack_graph import GRAPH


def test_parse_spec_keeps_ids_numbers_new_lines_and_drops_repeats():
    got = ps.parse_spec([{"id": "s2", "kind": "rule", "text": "Elves never carry guns"},
                         {"kind": "bogus", "text": "  A hat   30% of the time "},
                         "elves never carry guns", 5, {"text": ""}])
    assert got == [{"id": "s2", "kind": "rule", "text": "Elves never carry guns"},
                   {"id": "s1", "kind": "other", "text": "A hat 30% of the time"}]
    assert ps.parse_spec({"lines": [{"text": "x" * 500}]})[0]["text"] == "x" * ps.MAX_TEXT


def test_from_request_makes_a_line_per_clause():
    got = ps.from_request("Fantasy heroes. Elves never carry guns; a hat 30% of the time")
    assert [(x["kind"], x["text"]) for x in got] == [
        ("other", "Fantasy heroes"), ("rule", "Elves never carry guns"),
        ("share", "a hat 30% of the time")]


def test_make_spec_falls_back_to_the_code_when_the_call_fails():
    async def down(**_kw):
        raise RuntimeError("down")

    async def answers(**kw):
        assert kw["schema_name"] == "pack_spec" and kw["quick"]
        return {"lines": [{"kind": "subject", "text": "fantasy heroes"}]}

    assert asyncio.run(ps.make_spec(down, "Elves never carry guns"))[0]["kind"] == "rule"
    assert asyncio.run(ps.make_spec(answers, "x")) == [
        {"id": "s1", "kind": "subject", "text": "fantasy heroes"}]


def _plan(spec):
    plan = ai_pack.compile_graph_plan(GRAPH, request="fantasy heroes")
    plan["spec"] = spec
    return plan


def test_check_spec_on_the_plan_and_the_prompts():
    plan = _plan([
        {"kind": "rule", "text": "Elves never carry guns"},        # a relation does it
        {"kind": "rule", "text": "Dwarves never wear a winter outfit"},  # nothing does
        {"kind": "part", "text": "a weapon"},                      # a slot names it
        {"kind": "subject", "text": "dragons"},                    # nothing names it
    ])
    notes = ps.check_spec(plan, ["elf, mage, staff"])
    assert len(notes) == 2 and all(n.startswith("Checklist") for n in notes)
    assert "Dwarves never wear" in notes[0] and "no rule runs between" in notes[0]
    assert '"dragons": no slot of the plan names it and no sample prompt shows it' in notes[1]
    # A word the prompts show meets a part line no slot names.
    assert ps.check_spec(_plan([{"kind": "subject", "text": "dragons"}]), ["a red dragon"]) == []


def test_a_never_empty_line_is_met_by_the_fallback():
    plan = _plan([
        {"kind": "rule", "text": "The narrowed colour set must never come out empty"},
        {"kind": "rule", "text": "Dwarves never wear a winter outfit"},
    ])
    notes = ps.check_spec(plan, ["elf, mage, staff"])
    assert len(notes) == 1 and "Dwarves" in notes[0]


def test_the_plan_keeps_its_checklist_across_refines():
    spec = [{"id": "s1", "kind": "rule", "text": "Elves never carry guns"}]
    plan = _plan(spec)
    again = ai_pack.compile_graph_plan(GRAPH, previous=plan, request="fantasy heroes")
    assert again["spec"] == spec
    # The plan the manager sends back (``_pack_body``) keeps it too.
    assert ai_pack.compile_graph_plan(plan, previous=plan)["spec"] == spec


def test_spec_note_and_changed_note():
    spec = ps.parse_spec(["Elves never carry guns"])
    assert "- Elves never carry guns" in ps.spec_note(spec)
    assert ps.spec_note([]) == ""
    assert ps.changed_note(spec).startswith("The user changed the checklist.")


def test_an_item_plan_meets_a_part_line_by_the_item_that_is_the_part():
    # A weather wildcard prints "rain" or "fog", never the word weather:
    # its item's name or variable meets the line (2026-12-15 items-mode run).
    plan = {"items": [{"key": "a", "kind": "wildcard", "name": "Weather",
                       "variable": "weather"},
                      {"key": "b", "kind": "wildcard", "name": "Time of day",
                       "variable": "time_of_day"}],
            "spec": [{"kind": "part", "text": "a weather wildcard"},
                     {"kind": "part", "text": "time of day"},
                     {"kind": "part", "text": "a season"}]}
    notes = ps.check_spec(plan, ["rain, dusk, castle"])
    assert len(notes) == 1 and '"a season": no sample prompt shows it' in notes[0]


def test_lines_about_the_pack_itself_are_not_parts():
    rows = ps.parse_spec([{"kind": "part", "text": t} for t in (
        "a prompt template that accepts the two wildcards", "each part that varies",
        "the subject is typed in by the user", "the preset is an anime-style preset",
        "a weather wildcard")])
    assert [r["kind"] for r in rows] == ["other", "other", "other", "style", "part"]
    plan = {"items": [], "graph": copy.deepcopy(GRAPH), "spec": rows}
    notes = ps.check_spec(plan, ["a sunny field"])
    assert not any("varies" in n or "template" in n for n in notes)

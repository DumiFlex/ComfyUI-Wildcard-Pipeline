"""The chat's saved tests (`engine/ai/chat_tests.py`) and `run_test` stand-ins."""
from __future__ import annotations

import copy
import json
from pathlib import Path
from typing import Any

import pytest

from engine.ai import chat as ai_chat
from engine.ai.chat_tests import as_baseline, compare
from engine.ai.tools import catalog
from wp_api.test_runner import node_args


def _opt(i: str, value: str, **kw: Any) -> dict[str, Any]:
    return {"id": i, "value": value, "weight": 1, "sub_categories": [], **kw}


def _wild(mid: str, name: str, var: str, values: list[str]) -> dict[str, Any]:
    return {"id": mid, "type": "wildcard", "name": name, "description": "", "tags": [],
            "category_id": None, "payload": {
                "var_binding": var, "options": [_opt(f"{mid}{n}", v)
                                                for n, v in enumerate(values)]}}


WEATHER = _wild("aaaaaaaa", "Weather", "weather", ["rain", "sun", "fog"])
HAT = _wild("bbbbbbbb", "Hat", "hat", ["cap", "beret"])
LINE = {"id": "cccccccc", "type": "combine", "name": "Line", "tags": [], "description": "",
        "category_id": None, "payload": {"template": "$weather, $hat", "output_var": "line"}}


def _test(tid: str, name: str, stack: list[dict[str, Any]], **kw: Any) -> dict[str, Any]:
    return {"id": tid, "name": name, "description": "", "is_pinned": False, "stack": stack,
            "pins": {}, "seeds": {"from": 0, "count": 40}, "output_var": None,
            "baseline": None, "last_run": None, **kw}


STACK = [{"module": "aaaaaaaa"}, {"module": "bbbbbbbb"}, {"module": "cccccccc"}]


def _lib(tests: list[dict[str, Any]], *mods: dict[str, Any]) -> ai_chat.Library:
    lib = ai_chat.Library([copy.deepcopy(m) for m in mods or (WEATHER, HAT, LINE)], [], [], [])
    lib.tests = tests
    lib.nodes = node_args
    return lib


def _with_baseline(test: dict[str, Any]) -> dict[str, Any]:
    report, _ = _lib([test])._run_one(test, list(range(40)), ["line"], False)
    base = {**as_baseline(report, "line"), "saved_at": "2026-12-20T10:00:00Z"}
    return {**test, "baseline": json.loads(json.dumps(base))}


def test_lists_what_each_test_runs():
    kept = _with_baseline(_test("11111111", "Street", STACK, output_var="line"))
    loop = _test("22222222", "Loop", [{"standin": {"kind": "loop", "count": 3}},
                                      {"module": "bbbbbbbb"}, {"module": "deadbeef"}])
    lib = _lib([kept, loop])
    out = lib.run("saved_tests", {})
    assert '"Street" [11111111]: runs Weather, Hat, Line; seeds 0 to 39; shows $line' in out
    assert "saved result from 2026-12-20" in out
    assert "runs (loop stand-in), Hat, (deleted deadbeef)" in out and "no saved result" in out
    only = lib.run("saved_tests", {"item": "Weather"})
    assert "Street" in only and "Loop" not in only
    assert "No saved tests" in _lib([]).run("saved_tests", {})


def test_a_rerun_says_same_until_something_changes():
    test = _with_baseline(_test("11111111", "Street", STACK, output_var="line"))
    lib = _lib([test])
    assert "same as the saved result (40 runs)" in lib.run("run_saved_test", {})
    assert lib.last_card["tests"][0]["status"] == "same"

    edited = _wild("bbbbbbbb", "Hat", "hat", ["cap", "straw hat"])
    lib = _lib([test], WEATHER, edited, LINE)
    out = lib.run("run_saved_test", {"item": "Hat"})
    assert "CHANGED from the saved result" in out and "seeds give a different $line" in out
    assert '$hat: now also "straw hat"; no longer "beret"' in out
    card = lib.last_card["tests"][0]
    assert card["status"] == "changed" and card["changed"] and len(card["seeds"]) == 3
    assert "beret" in card["seeds"][0]["was"] and "straw hat" in card["seeds"][0]["now"]


def test_proposed_changes_compare_even_without_a_saved_result():
    lib = _lib([_test("11111111", "Street", STACK, output_var="line")])
    out = lib.run("run_saved_test", {"test": "street"})
    assert "no saved result to compare with" in out and "$hat: 2 different" in out
    with pytest.raises(ValueError, match="no unapplied change"):
        lib.run("run_saved_test", {"proposed": True})
    lib._pending["bbbbbbbb"] = ("p1", _wild("bbbbbbbb", "Hat", "hat", ["cap"]))
    out = lib.run("run_saved_test", {"proposed": True})
    assert "CHANGED from the library before the changes" in out and 'no longer "beret"' in out


def test_stand_ins_and_broken_tests():
    loop = _test("22222222", "Loop", [{"standin": {"kind": "loop", "count": 3}},
                                      {"module": "bbbbbbbb"}], seeds={"from": 0, "count": 5})
    gone = _test("33333333", "Gone", [{"module": "deadbeef"}])
    lib = _lib([loop, gone])
    out = lib.run("run_saved_test", {})
    assert '"Loop": ran 15 times' in out and "\"Gone\": couldn't run: nothing left" in out
    for args, why in (({"test": "nope"}, "no saved test"), ({"item": "Weather"}, "no saved test"),
                      ({"test": "o"}, "several tests match")):
        with pytest.raises(ValueError, match=why):
            lib.run("run_saved_test", args)


def test_run_test_takes_stand_ins():
    rain = {"id": "dddddddd", "type": "derivation", "name": "Rain gear", "tags": [],
            "description": "", "category_id": None, "payload": {"rules": [{
                "id": "r", "branches": [{"id": "b", "condition": {
                    "var": "rain", "op": "equals", "value": "on"},
                    "action": {"target_var": "prop", "mode": "replace", "value": "umbrella"}}],
                "else": {"action": {"target_var": "prop", "mode": "replace",
                                    "value": "none"}}}]}}
    lib = _lib([], HAT, rain)
    toggle = {"kind": "toggles", "rows": [{"var": "rain", "on": True, "value": "on"}]}
    out = lib.run("run_test", {"stack": ["Rain gear", "Hat"], "seeds": 10,
                               "standins": [{"kind": "loop", "count": 3}, toggle]})
    assert "Ran 30 seeds" in out and "umbrella" in out
    assert lib.last_card["standins"][1] == toggle
    with pytest.raises(ValueError, match="count must be"):
        lib.run("run_test", {"stack": ["Hat"], "standins": [{"kind": "loop", "count": 0}]})


def test_compare_leaves_other_seeds_and_trimmed_tails_alone():
    base = {"version": 1, "seeds": [1, 2], "runs": 2, "failed": 0, "output_var": "x",
            "outputs": ["a", None], "variables": {"y": {"counts": {"p": 1}, "other": 1}},
            "warnings": []}
    run = {"runs": 2, "failed": 0, "warnings": [], "variables": {"y": {
        "counts": {"p": 1, "q": 1}, "other": 0}}, "tracked": {
            "seeds": [1, 2], "values": {"x": ["a", None]}, "negatives": {"x": ["", None]}}}
    assert compare(base, run)["same"]
    run["tracked"]["seeds"] = [8, 9]
    diff = compare(base, run)
    assert diff["compared"] == 0 and not diff["variables"] and not diff["same_seeds"]


def test_words_and_library_loading(tmp_path: Path):
    for text in ("did my edit break anything?", "rerun my saved tests", "compare with the "
                 "baseline"):
        assert "test" in catalog.groups_for(text), text
    from engine.db.connection import get_connection
    from engine.db.migrations import migrate
    from engine.db.repositories import ScenarioRepository
    from wp_api._ai_context import load_library

    conn = get_connection(tmp_path / "lib.db")
    migrate(conn)
    ScenarioRepository(conn).create(name="Street", stack=STACK)
    lib = load_library(conn)
    assert [t["name"] for t in lib.tests] == ["Street"] and lib.nodes is node_args

"""The workflow agent eval's prepare and score (scripts/ai_agent_evals.py)."""
import importlib.util
import json
import shutil
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("ai_agent_evals",
                                               ROOT / "scripts" / "ai_agent_evals.py")
assert _spec and _spec.loader
ev = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ev)


def _frames(*texts, neg=""):
    return [[{"positive": t, "negative": neg} for t in texts]]


def test_checks_never_every_held_rising():
    assert ev._checks({"never": [["nude", "robe"]]}, _frames("nude, bed", "robe, bed")) == []
    assert ev._checks({"never": [["nude", "robe"]]}, _frames("nude, robe"))
    assert ev._checks({"every": ["hair"]}, _frames("red hair", "cap"))[0].startswith("1/2")
    assert ev._checks({"held": r"^[^,]*hair"}, _frames("red hair, a", "red hair, b")) == []
    assert ev._checks({"held": r"^[^,]*hair"}, _frames("red hair, a", "blue hair, b"))
    assert ev._checks({"rising": r"intensity (\d+)"},
                      _frames("intensity 1", "intensity 2", "intensity 3")) == []
    assert ev._checks({"rising": r"intensity (\d+)"}, _frames("intensity 2", "intensity 2"))
    assert ev._checks({"negative_has": ["coat"]}, _frames("x", neg="winter clothes, coat")) == []
    assert ev._checks({}, [[]]) == ["no prompt printed"]


def test_prepare_and_score_repair(tmp_path):
    ev.prepare(tmp_path, {"T7", "T1"}, None)
    for name in ("task.txt", "task.json", "workflow.json", "library.db", "original.json"):
        assert (tmp_path / "T7" / name).exists()
    assert "wp_workflow_edit" in (tmp_path / "T1" / "task.txt").read_text()
    broken = ev.score_task(tmp_path / "T7")
    assert not broken["pass"] and any("differ" in f for f in broken["fails"])
    shutil.copy(tmp_path / "T7" / "original.json", tmp_path / "T7" / "workflow.edited.json")
    assert ev.score_task(tmp_path / "T7")["pass"]
    untouched = ev.score_task(tmp_path / "T1")
    assert "the agent saved no edited workflow" in untouched["fails"]
    assert "Passed 1/2" in ev.report([ev.score_task(tmp_path / "T7"), untouched])


def test_saving_over_the_start_counts_as_an_edit(tmp_path):
    ev.prepare(tmp_path, {"T7"}, None)
    wf = tmp_path / "T7" / "workflow.json"
    assert not ev.score_task(tmp_path / "T7")["edited"]
    shutil.copy(tmp_path / "T7" / "original.json", wf)
    row = ev.score_task(tmp_path / "T7")
    assert row["edited"] and row["replaced"] and row["pass"]


def test_log_stats_reads_dsh_events(tmp_path):
    rows = [
        {"type": "tool_call", "callId": "a", "tool": "mcp__wp__wp_guide", "input": {}},
        {"type": "tool_result", "callId": "a", "status": "completed", "result": "{}"},
        {"type": "tool_call", "callId": "b", "tool": "mcp__wp__wp_workflow_edit", "input": {}},
        {"type": "tool_result", "callId": "b", "status": "error", "result": "Error: no"},
        {"type": "tool_call", "callId": "c", "tool": "pwsh", "input": {}},
        {"type": "tool_result", "callId": "c", "status": "error", "result": "x"},
    ]
    (tmp_path / "run.jsonl").write_text("\n".join(json.dumps(r) for r in rows))
    assert ev._log_stats(tmp_path) == {
        "tool_calls": 2, "tool_errors": 1, "own_tool_calls": 1, "read_chars": 11}


def test_varies_wants_a_change_across_frames():
    same = [[{"positive": "castle", "negative": ""}, {"positive": "castle", "negative": ""}]]
    moved = [[{"positive": "castle", "negative": ""}, {"positive": "forest", "negative": ""}]]
    assert ev._checks({"varies": r"castle|forest"}, same)
    assert ev._checks({"varies": r"castle|forest"}, moved) == []


#: Tasks from real failures, each with the edit that does it and one that
#: goes wrong the way agents did.
REAL = {
    "T16": ([{"op": "set_part", "node": "Clothes", "row": "Accessory",
              "path": "options/a scarf/weight", "value": 1}],
            [{"op": "set_cell", "node": "Clothes", "row": "Season fits accessory",
              "source": "cold", "target": "warm", "mode": "boost", "factor": 6}]),
    "T17": ([{"op": "set_row", "node": "Place", "row": "Rain", "fields": {"on": True}}],
            [{"op": "set_row", "node": "Switches", "row": "Rain", "fields": {"on": True}}]),
    "T18": ([{"op": "set_title", "node": "Clothes", "title": "Clothes 2"}], [{"op": "repair"}]),
    "T19": ([{"op": "set_cell", "node": "Clothes", "row": "Season fits coat", "source": "cold",
              "target": "thick", "mode": None},
             {"op": "set_part", "node": "Clothes", "row": "Coat", "path": "options",
              "add": {"value": "a padded parka", "weight": 1, "sub_categories": ["thick"]}}],
            [{"op": "set_part", "node": "Clothes", "row": "Coat", "path": "options",
              "add": {"value": "a padded parka", "weight": 1, "sub_categories": ["thick"]}},
             {"op": "set_cell", "node": "Clothes", "row": "Season fits coat", "source": "warm",
              "target": "thick", "mode": "exclude"}]),
    "T20": ([{"op": "set_widget", "node": "Print", "widget": "template",
              "value": "a old painting of a $person in $coat and $accessory, $season"}],
            [{"op": "set_widget", "node": "Print", "widget": "template", "value":
              "an old painting of a $person in $coat and $accessory, (soft light), $season"}]),
}


@pytest.mark.parametrize("task", list(REAL))
def test_tasks_from_real_failures(tmp_path, task):
    from wp_agent.tools import Agent, ToolProblem

    ev.prepare(tmp_path, {task}, None)
    d = tmp_path / task
    assert not ev.score_task(d)["pass"], "untouched must fail"
    bad, good = REAL[task]
    agent = Agent(library_path=str(d / "library.db"))
    try:
        agent.edit(str(d / "workflow.json"), bad)
        assert not ev.score_task(d)["pass"]
    except ToolProblem:
        pass  # the tools refuse it already
    agent.edit(str(d / "workflow.json"), good, replace=True)
    row = ev.score_task(d)
    assert row["pass"], row["fails"]

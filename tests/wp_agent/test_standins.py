"""Node stand-ins (`wp_nodes/standins.py`) + `run_scenario(frames=...)`.

The parity tests run the same stack two ways: as a real workflow (stand-in
nodes wired into a WP Context, through the headless runner) and as a Test
Runner scenario with stand-ins. Both must give the same variables per frame,
or the Test Runner would test something the canvas never runs.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any

import pytest

from wp_agent.nodes import install_stub
from wp_agent.runner import run_workflow
from wp_agent.workflow import load_workflow

install_stub()

from engine.scenario import run_scenario  # noqa: E402
from wp_nodes.standins import StandinError, build_frames  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "example_workflows"))
from graph import Workflow  # noqa: E402
from packs import (  # noqa: E402
    branch,
    context_value,
    derivation,
    eq,
    fixed,
    opts,
    put,
    rule,
    wildcard,
)


@pytest.fixture(autouse=True)
def _empty_library(tmp_path, monkeypatch):
    monkeypatch.setenv("WP_DB_PATH", os.fspath(tmp_path / "wp.db"))


MOOD = wildcard("Mood", "mood", opts("calm", "angry", "sleepy", "curious", "proud"))
HELD = wildcard("Hair", "hair", opts("red", "blue", "green", "black"), hold=True)
RAIN = derivation("Weather", [rule("w", [branch(eq("rain", "true"), put("sky", "rainy"))],
                                    put("sky", "clear"))])
LOOP_CFG = {"strategy": "hash_index", "override_seed": False, "iteration_var_name": "iteration"}


def _stack(*mods: Any) -> list[dict[str, Any]]:
    return json.loads(context_value(*mods))["modules"]


def _workflow_vars(body: str, seed: int, count: int, toggles: dict[str, Any]) -> list[dict]:
    wf = Workflow("t")
    loop = wf.add("WP_ContextLoop", (0, 0), widgets={
        "count": count, "seed": 0, "wp_context_loop_config": json.dumps(LOOP_CFG)})
    tog = wf.add("WP_Toggles", (200, 0), widgets={"wp_toggles": json.dumps(toggles)})
    ctx = wf.add("WP_Context", (400, 0), widgets={"seed": seed, "wp_modules": body})
    asm = wf.add("WP_PromptAssembler", (700, 0),
                 widgets={"template": "$mood", "negative_template": ""})
    wf.link(loop, "context", tog, "upstream")
    wf.link(tog, "context", ctx, "upstream")
    wf.link(ctx, "context", asm, "context")
    res = run_workflow(load_workflow({"nodes": wf.nodes, "links": wf.links}))
    assert not res.errors, res.errors
    [ctx_report] = [c for c in res.contexts if c["node"].endswith(f"#{ctx['id']}")]
    return [f["vars"] for f in ctx_report["frames"]]


def test_loop_and_toggles_match_a_real_workflow():
    mods = (MOOD, HELD, RAIN)
    toggles = {"mode": "any", "rows": [{"kind": "toggle", "id": "t0", "var": "rain", "on": True}]}
    frames = build_frames([
        {"kind": "loop", "count": 3, "config": LOOP_CFG},
        {"kind": "toggles", "config": toggles},
    ])
    assert len(frames) == 3
    for seed in (1, 42, 999):
        want = _workflow_vars(context_value(*mods), seed, 3, toggles)
        res = run_scenario(_stack(*mods), seeds=[seed], frames=frames, sample_limit=10)
        got = [s["vars"] for s in res["samples"]]
        assert [s["frame"] for s in res["samples"]] == [0, 1, 2]
        keys = ("mood", "hair", "sky", "rain", "iteration")
        assert [{k: v.get(k) for k in keys} for v in got] == [
            {k: v.get(k) for k in keys} for v in want
        ], seed
        assert len({v["hair"] for v in got}) == 1  # held across frames
        assert {v["sky"] for v in got} == {"rainy"}


def test_shorthands():
    [frame] = build_frames([
        {"kind": "toggles", "rows": [{"var": "rain", "on": False}]},
        {"kind": "slider", "rows": [{"var": "age", "value": 30, "min": 18, "max": 80}]},
        {"kind": "seeds", "rows": [{"name": "Pose", "seed": 7}]},
        {"kind": "model", "family": "sdxl", "variant": "pony"},
        {"kind": "values", "values": {"$subject": "a cat"}},
    ])
    ctx = frame["context"]
    assert ctx["rain"] == "false" and ctx["age"] == "30" and ctx["subject"] == "a cat"
    assert ctx["model_family"] == "sdxl" and ctx["model_variant"] == "pony"
    assert frame["internals"]["__wp_slider_nums__"]["age"] in (30, 30.0, "30")
    assert "pose" in json.dumps(frame["internals"]["__wp_seed_rows__"])


def test_seeds_rows_run():
    stack = _stack(MOOD)
    frames = build_frames([{"kind": "seeds", "rows": [{"name": "pose", "seed": 7}]}])
    a = run_scenario(stack, seeds=[1, 2, 3], frames=frames, seed_from="row:pose")
    b = run_scenario(stack, seeds=[4, 5, 6], frames=frames, seed_from="row:pose")
    # Every seed runs on the row's seed, so every pick is the same.
    picks = {s["vars"]["mood"] for s in a["samples"] + b["samples"]}
    assert len(picks) == 1 and not a["failed"]
    assert not any(w["type"] == "seed_source_missing" for w in a["warnings"])


def test_pins_win_over_standins():
    frames = build_frames([{"kind": "values", "values": {"sky": "pinned?"}}])
    res = run_scenario(_stack(fixed("Who", [("who", "a cat")])), seeds=[1], frames=frames,
                       pins={"sky": "by hand"})
    assert res["samples"][0]["vars"]["sky"] == "by hand"


@pytest.mark.parametrize("bad, msg", [
    ([{"kind": "nope"}], "kind must be"),
    ([{"kind": "toggles", "rows": [{}]}, {"kind": "loop"}], "must come first"),
    ([{"kind": "loop", "count": 0}], "count"),
    ([{"kind": "slider", "rows": [{"var": "x", "value": "a"}]}], "number"),
    ([{"kind": "seeds", "rows": [{"name": "", "seed": 1}]}], "name"),
    ("loop", "list"),
])
def test_bad_specs(bad, msg):
    with pytest.raises(StandinError, match=msg):
        build_frames(bad)

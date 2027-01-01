"""Headless workflow runner (`wp_agent`): loads saved workflows, runs their
WP nodes the way ComfyUI would, reports prompts, guesses and skips."""
from __future__ import annotations

import copy
import json
import os
import sys
from pathlib import Path
from typing import Any

import pytest

from wp_agent.__main__ import main
from wp_agent.nodes import node_specs
from wp_agent.report import run_text
from wp_agent.runner import run_workflow
from wp_agent.workflow import WorkflowError, load_workflow

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "example_workflows"))
from graph import BYPASS, MUTE, Workflow  # noqa: E402
from packs import context_value, fixed, opts, wildcard  # noqa: E402

EXAMPLES = sorted((ROOT / "example_workflows").glob("*.json"))


@pytest.fixture(autouse=True)
def _empty_library(tmp_path, monkeypatch):
    monkeypatch.setenv("WP_DB_PATH", os.fspath(tmp_path / "wp.db"))


def _chain(loop: bool = False) -> tuple[Workflow, dict[str, dict[str, Any]]]:
    """[Loop →] Context (fixed $who + wildcard $mood) → Assembler."""
    wf = Workflow("test")
    nodes: dict[str, dict[str, Any]] = {}
    mods = context_value(
        fixed("Who", [("who", "a cat")]),
        wildcard("Mood", "mood", opts("calm", "angry", "sleepy", "curious")),
    )
    if loop:
        cfg = json.dumps({"strategy": "hash_index", "override_seed": False,
                          "iteration_var_name": "iteration"})
        nodes["loop"] = wf.add("WP_ContextLoop", (0, 0), widgets={
            "count": 3, "seed": 5, "wp_context_loop_config": cfg})
    nodes["ctx"] = wf.add("WP_Context", (300, 0), widgets={"seed": 11, "wp_modules": mods})
    nodes["asm"] = wf.add("WP_PromptAssembler", (700, 0),
                          widgets={"template": "$who, $mood", "negative_template": ""})
    if loop:
        wf.link(nodes["loop"], "context", nodes["ctx"], "upstream")
    wf.link(nodes["ctx"], "context", nodes["asm"], "context")
    return wf, nodes


def _data(wf: Workflow) -> dict[str, Any]:
    return {"nodes": wf.nodes, "links": wf.links}


def _prompts(result) -> list[str]:
    return [fr["positive"] for out in result.outputs for fr in out["frames"]]


def test_widget_names_cover_saved_workflows():
    specs = node_specs()
    for path in EXAMPLES:
        for node in json.loads(path.read_text(encoding="utf-8"))["nodes"]:
            spec = specs.get(node["type"])
            if spec is None:
                continue
            values = node.get("widgets_values") or []
            # Frontend helpers may add values after the schema's own.
            assert len(values) >= len(spec.widgets), (path.name, node["type"])


def test_runs_a_simple_chain():
    wf, _ = _chain()
    res = run_workflow(load_workflow(_data(wf)))
    [prompt] = _prompts(res)
    assert prompt.startswith("a cat, ")
    assert prompt.split(", ")[1] in {"calm", "angry", "sleepy", "curious"}
    assert not res.needs and not res.skipped and not res.errors
    assert res.contexts[0]["frames"][0]["vars"]["who"] == "a cat"


def test_loop_frames_and_count_override():
    wf, nodes = _chain(loop=True)
    g = load_workflow(_data(wf))
    assert len(_prompts(run_workflow(g))) == 3
    res = run_workflow(g, overrides={f"{nodes['loop']['id']}.count": 5})
    assert len(_prompts(res)) == 5
    assert res.needs[0]["how"] == "override"


def test_later_runs_roll_again_and_repeat_exactly():
    wf, _ = _chain()
    g = load_workflow(_data(wf))
    first = [_prompts(run_workflow(g, run=i))[0] for i in range(12)]
    again = [_prompts(run_workflow(g, run=i))[0] for i in range(12)]
    assert first == again
    assert len(set(first)) > 1
    assert not run_workflow(g, run=3).needs  # moved seeds are no guess


def test_bypassed_context_passes_its_upstream_on():
    wf, nodes = _chain()
    ctx2 = wf.add("WP_Context", (500, 0), widgets={
        "seed": 1, "wp_modules": context_value(fixed("Who2", [("who", "a dog")]))}, mode=BYPASS)
    wf.links.clear()
    for n in wf.nodes:
        for i in n["inputs"]:
            i["link"] = None
    wf.link(nodes["ctx"], "context", ctx2, "upstream")
    wf.link(ctx2, "context", nodes["asm"], "context")
    assert _prompts(run_workflow(load_workflow(_data(wf))))[0].startswith("a cat")
    ctx2["mode"] = 0
    assert _prompts(run_workflow(load_workflow(_data(wf))))[0].startswith("a dog")


def test_muted_context_feeds_nothing():
    wf, nodes = _chain()
    nodes["ctx"]["mode"] = MUTE
    res = run_workflow(load_workflow(_data(wf)))
    assert not res.outputs
    assert any("context" in s["reason"] for s in res.skipped)
    res = run_workflow(load_workflow(_data(wf)), modes={str(nodes["ctx"]["id"]): 0})
    assert _prompts(res)


def test_foreign_seed_is_read_from_its_widget_and_reported():
    wf, nodes = _chain()
    seed = {"id": 99, "type": "PixaromaSeed", "mode": 0, "inputs": [],
            "outputs": [{"name": "seed", "type": "INT", "links": []}],
            "properties": {"seedState": json.dumps({"seed": 1234})}, "widgets_values": []}
    wf.nodes.append(seed)
    nodes["ctx"]["inputs"][1]["widget"] = {"name": "seed"}
    wf.link(seed, "seed", nodes["ctx"], "seed")
    res = run_workflow(load_workflow(_data(wf)))
    assert _prompts(res)
    [need] = res.needs
    assert need["input"] == "seed" and need["used"] == 1234 and "PixaromaSeed" in need["from"]


def test_unreadable_foreign_value_names_the_override():
    wf, nodes = _chain()
    other = {"id": 98, "type": "SomeSeed", "mode": 0, "inputs": [],
             "outputs": [{"name": "INT", "type": "INT", "links": []}], "widgets_values": ["x"]}
    wf.nodes.append(other)
    wf.link(other, "INT", nodes["ctx"], "seed")
    res = run_workflow(load_workflow(_data(wf)))
    assert not res.outputs
    assert any(f"{nodes['ctx']['id']}.seed" in s["reason"] for s in res.skipped)
    res = run_workflow(load_workflow(_data(wf)), overrides={f"{nodes['ctx']['id']}.seed": 3})
    assert _prompts(res)


def test_injector_row_from_a_node_that_cant_run_headless_is_named():
    wf, nodes = _chain()
    rows = json.dumps({"version": 1, "rows": [{
        "_uid": "r1", "kind": "socket", "slot_name": "input_0", "binding": "lora_words",
        "enabled": True,
    }]})
    inj = wf.add("WP_ContextInjector", (500, 0), widgets={"wp_rows": rows})
    lora = {"id": 97, "type": "TriggerWord Toggle (LoraManager)", "mode": 0, "inputs": [],
            "outputs": [{"name": "trigger_words", "type": "STRING", "links": []}],
            "widgets_values": [{"text": "x"}]}
    wf.nodes.append(lora)
    # Rewire ctx → injector → assembler, the injector's row fed by the LoRA node.
    wf.links = [lk for lk in wf.links if lk[3] != nodes["asm"]["id"]]
    for i in nodes["asm"]["inputs"]:
        i["link"] = None
    wf.link(nodes["ctx"], "context", inj, "upstream")
    wf.link(lora, "trigger_words", inj, "input_0")
    wf.link(inj, "context", nodes["asm"], "context")
    nodes["asm"]["widgets_values"][0] = "$who $lora_words"
    nodes["asm"]["widgets_values_named"]["template"] = "$who $lora_words"
    res = run_workflow(load_workflow(_data(wf)))
    [need] = res.needs
    assert need["input"] == "input_0" and need["used"] == ""
    assert "can't run headless" in need["how"] and f"{inj['id']}.input_0" in need["how"]
    assert _prompts(res) == ["a cat"]
    res = run_workflow(load_workflow(_data(wf)), overrides={f"{inj['id']}.input_0": "glowing eyes"})
    assert _prompts(res) == ["a cat glowing eyes"]


def test_reroute_is_followed():
    wf, nodes = _chain()
    wf.links.clear()
    nodes["asm"]["inputs"][0]["link"] = None
    reroute = {"id": 50, "type": "Reroute", "mode": 0,
               "inputs": [{"name": "", "type": "*", "link": None}],
               "outputs": [{"name": "", "type": "PIPELINE_CONTEXT", "links": []}]}
    wf.nodes.append(reroute)
    wf.link(nodes["ctx"], "context", reroute, "")
    wf.link(reroute, "", nodes["asm"], "context")
    assert _prompts(run_workflow(load_workflow(_data(wf))))


def test_subgraph_is_flattened():
    wf, nodes = _chain()
    ctx = copy.deepcopy(nodes["ctx"])
    ctx["id"] = 1
    ctx["inputs"][0]["link"] = None
    sub = {
        "id": "sub-uuid", "name": "Pack",
        "inputs": [], "outputs": [{"name": "context", "type": "PIPELINE_CONTEXT"}],
        "nodes": [ctx],
        "links": [{"id": 1, "origin_id": 1, "origin_slot": 0, "target_id": -20,
                   "target_slot": 0, "type": "PIPELINE_CONTEXT"}],
    }
    instance = {"id": 7, "type": "sub-uuid", "mode": 0, "inputs": [],
                "outputs": [{"name": "context", "type": "PIPELINE_CONTEXT", "links": []}]}
    asm = nodes["asm"]
    asm["inputs"][0]["link"] = None
    data = {"nodes": [instance, asm], "links": [[1, 7, 0, asm["id"], 0, "PIPELINE_CONTEXT"]],
            "definitions": {"subgraphs": [sub]}}
    g = load_workflow(data)
    assert "7:1" in g.nodes
    assert _prompts(run_workflow(g))[0].startswith("a cat")


def test_not_a_workflow():
    with pytest.raises(WorkflowError, match="saved ComfyUI workflow"):
        load_workflow({"1": {"class_type": "KSampler", "inputs": {}}})


def test_model_setting_reaches_model_info():
    wf = Workflow("m")
    mi = wf.add("WP_ModelInfo", (0, 0))
    asm = wf.add("WP_PromptAssembler", (300, 0),
                 widgets={"template": "$model_family", "negative_template": ""})
    wf.link(mi, "context", asm, "context")
    res = run_workflow(load_workflow(_data(wf)), model={"family": "SDXL"})
    [info] = [c for c in res.contexts if "WP_ModelInfo" in c["node"]]
    assert info["frames"][0]["vars"]["model_family"] == "SDXL"
    assert res.needs[0]["how"] == "model setting"


@pytest.mark.parametrize("path", EXAMPLES, ids=lambda p: p.stem)
def test_examples_match_the_example_test_harness(path: Path):
    """Same prompts as `tests/test_example_workflows.py`'s hand-written
    executor, frame for frame, with every muted mode switched on."""
    from tests.test_example_workflows import Graph as Harness

    data = json.loads(path.read_text(encoding="utf-8"))
    unmute = {str(n["id"]): 0 for n in data["nodes"] if n.get("mode") == MUTE}
    res = run_workflow(load_workflow(data), modes=unmute)
    ours = {out["node"].rsplit("#", 1)[1]: [f["positive"] for f in out["frames"]]
            for out in res.outputs if out["type"] == "WP_PromptAssembler"}
    harness = Harness(data, unmute=True)
    checked = 0
    for loop, assemblers in harness.per_loop():
        for asm in assemblers:
            theirs = harness.run_frames(loop, asm)
            assert ours[str(asm["id"])] == theirs, asm.get("title")
            checked += 1
    assert checked
    assert not res.errors


def test_cli_prints_prompts(capsys):
    assert main(["run", str(EXAMPLES[0])]) == 0
    out = capsys.readouterr().out
    assert "+ " in out
    assert main(["run", str(EXAMPLES[0]), "--json", "--runs", "2"]) == 0
    assert len(json.loads(capsys.readouterr().out)) == 2


def test_cli_skill_prints_and_installs(tmp_path, capsys):
    assert main(["skill"]) == 0
    text = capsys.readouterr().out
    assert text.startswith("---\nname: wildcard-pipeline")
    assert main(["skill", "--to", str(tmp_path)]) == 0
    assert (tmp_path / "wildcard-pipeline" / "SKILL.md").read_text(encoding="utf-8") == text


def test_skill_names_only_real_tools_and_cards():
    import re
    from pathlib import Path

    from wp_agent.guide import CARDS

    root = Path(__file__).resolve().parents[2] / "wp_agent"
    skill = (root / "SKILL.md").read_text(encoding="utf-8")
    tools = set(re.findall(r"def (wp_\w+)\(", (root / "server.py").read_text(encoding="utf-8")))
    named = set(re.findall(r"`(wp_[a-z_]+)", skill))
    assert named and named <= tools, named - tools
    for topic in re.findall(r"`(\w+)`", skill.split("## The loop")[1].split("\n2.")[0]):
        if not topic.startswith("wp_"):
            assert topic in CARDS, topic


def test_input_spec_reads_comfyuis_own_slots():
    """Under ComfyUI's embedded Python the real comfy_api is imported, whose slots have
    io_type / get_io_type() and socketless=None instead of the stub's type_name."""
    from wp_agent.nodes import _input_spec, _type_of

    class _Input:
        io_type = "STRING"

        def __init__(self, id: str, **kw: Any) -> None:
            self.id = id
            self.optional = kw.get("optional", False)
            self.socketless = None
            self.force_input = kw.get("force_input")
            self.control_after_generate = kw.get("control_after_generate")

        def get_io_type(self) -> str:
            return self.io_type

    class _Int(_Input):
        io_type = "INT"

    class _Context(_Input):
        io_type = "PIPELINE_CONTEXT"

    spec, names = _input_spec(_Int("seed", control_after_generate=True))
    assert spec.type == "INT" and spec.widget and names == ["seed", "control_after_generate"]
    assert _input_spec(_Input("wp_modules"))[1] == ["wp_modules"]
    assert _input_spec(_Context("upstream", optional=True))[1] == []
    assert _input_spec(_Int("count", force_input=True))[1] == []
    assert _type_of(_Context("x")) == "PIPELINE_CONTEXT"


def test_file_names_are_reported_per_frame():
    wf, nodes = _chain(loop=True)
    name = wf.add("WP_PromptAssembler", (700, 500))
    value = json.dumps({"template": "$who/%frame%"})
    name.update({
        "type": "WP_FileName", "title": "WP File Name", "widgets_values": [value],
        "inputs": [{"name": "context", "type": "PIPELINE_CONTEXT", "link": None}],
        "outputs": [{"name": "name", "type": "STRING", "links": []}],
    })
    name.pop("widgets_values_named", None)
    wf.link(nodes["ctx"], "context", name, "context")
    res = run_workflow(load_workflow(_data(wf)))
    assert res.file_names[0]["names"] == ["a-cat/1", "a-cat/2", "a-cat/3"]
    assert "file name: a-cat/2" in run_text([res])

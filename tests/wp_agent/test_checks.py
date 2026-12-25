"""Workflow checks (`wp_agent.checks`): structure findings in Python and the
canvas scans run through `wp_agent/checks.mjs` in Node."""
from __future__ import annotations

import json
import os
import shutil
import sys
from pathlib import Path
from typing import Any

import pytest

from wp_agent.__main__ import main
from wp_agent.checks import (
    CHECKS_JS,
    check_workflow,
    plain_graph,
    structure_findings,
    widget_values,
)
from wp_agent.workflow import load_workflow, load_workflow_file

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "example_workflows"))
from graph import MUTE, Workflow  # noqa: E402
from packs import Bundle, constraint, context_value, fixed, opts, wildcard  # noqa: E402

EXAMPLES = sorted((ROOT / "example_workflows").glob("*.json"))
CAN_RUN_NODE = bool(shutil.which("node")) and CHECKS_JS.is_file()
# CI's frontend job builds checks.mjs and sets this, so the Node half can't
# silently skip there.
needs_node = pytest.mark.skipif(
    not CAN_RUN_NODE and not os.environ.get("WP_AGENT_REQUIRE_NODE"),
    reason="needs node + wp_agent/checks.mjs (pnpm build:agent)",
)


@pytest.fixture(autouse=True)
def _empty_library(tmp_path, monkeypatch):
    monkeypatch.setenv("WP_DB_PATH", os.fspath(tmp_path / "wp.db"))


def _wf(body: str, template: str = "$who", *, wire_asm: bool = True) -> Workflow:
    wf = Workflow("t")
    ctx = wf.add("WP_Context", (0, 0), widgets={"seed": 1, "wp_modules": body})
    asm = wf.add("WP_PromptAssembler", (400, 0),
                 widgets={"template": template, "negative_template": ""})
    if wire_asm:
        wf.link(ctx, "context", asm, "context")
    return wf


def _graph(wf: Workflow):
    return load_workflow({"nodes": wf.nodes, "links": wf.links})


def _checks(findings) -> set[str]:
    return {f.check for f in findings}


def _body(*items: Any) -> dict[str, Any]:
    return json.loads(context_value(*items))


WHO = fixed("Who", [("who", "a cat")])
MOOD = wildcard("Mood", "mood", opts("calm", "angry"))


def test_examples_have_no_structure_errors():
    for path in EXAMPLES:
        found = structure_findings(load_workflow_file(path))
        assert not [f for f in found if f.severity == "error"], (path.name, found)


def test_unreadable_body():
    found = structure_findings(_graph(_wf("{not json")))
    assert "body_unreadable" in _checks(found)


def test_duplicate_uid_and_bad_id():
    body = _body(WHO, MOOD)
    body["modules"][1]["_uid"] = body["modules"][0]["_uid"]
    body["modules"][0]["id"] = "WHO-1"
    found = structure_findings(_graph(_wf(json.dumps(body))))
    assert {"duplicate_uid", "bad_module_id"} <= _checks(found)
    dup = next(f for f in found if f.check == "duplicate_uid")
    assert dup.row == body["modules"][0]["_uid"] and dup.fix


def test_bad_payload_is_reported_with_the_engine_message():
    body = _body(MOOD)
    opts_ = body["modules"][0]["payload"]["options"]
    opts_[1]["id"] = opts_[0]["id"]
    found = structure_findings(_graph(_wf(json.dumps(body))))
    bad = next(f for f in found if f.check == "bad_payload")
    assert "duplicates" in bad.message


def test_bundle_problems():
    inner = Bundle("Inner", "#123456", [MOOD])
    body = _body(Bundle("Outer", "#654321", [WHO, inner]))
    assert not structure_findings(_graph(_wf(json.dumps(body))))  # well formed

    broken = json.loads(json.dumps(body))
    broken["modules"][0]["bundle_origin"] = "nope00000000"
    found = structure_findings(_graph(_wf(json.dumps(broken))))
    assert "bundle_origin_dangling" in _checks(found)

    same = json.loads(json.dumps(body))
    same["bundles"][1]["_uid"] = same["bundles"][0]["_uid"]
    assert "duplicate_bundle_uid" in _checks(structure_findings(_graph(_wf(json.dumps(same)))))

    out_of_range = json.loads(json.dumps(body))
    out_of_range["bundles"][0]["end_idx"] = 9
    assert "bundle_range" in _checks(structure_findings(_graph(_wf(json.dumps(out_of_range)))))


def test_unwired_assembler_and_unread_context():
    found = structure_findings(_graph(_wf(context_value(WHO), wire_asm=False)))
    assert {"assembler_unwired", "no_assembler"} <= _checks(found)


def test_glued_variables_warn():
    found = structure_findings(_graph(_wf(context_value(WHO), template="$who$who.0, $who")))
    glued = [f for f in found if f.check == "glued_variables"]
    assert len(glued) == 1 and glued[0].severity == "warning" and "$who$who" in glued[0].message
    clean = structure_findings(_graph(_wf(context_value(WHO), template="$who, $who $who")))
    assert "glued_variables" not in _checks(clean)


def test_broken_json_template_is_an_error():
    def found(template: str, frames: str) -> list:
        wf = _wf(context_value(WHO), template=template)
        graph = _graph(wf)
        for node in graph.nodes.values():
            if node.type == "WP_PromptAssembler":
                node.widgets_values = {**widget_values(node), "wp_frames": frames}
        return [f for f in structure_findings(graph) if f.check == "json_template"]

    [broken] = found('{"a": "$who"\n"b": 1}', '{"format": "json"}')
    assert broken.severity == "error" and "line 1" in broken.message
    assert found('{"a": "$who"}', '{"format": "json"}') == []
    assert found("a $who", "") == []
    [frame] = found('{"a": 1}', '{"format": "json", "1": {"template": "a $who"}}')
    assert "Frame 2" in frame.message


def test_plain_graph_splices_reroutes():
    wf = Workflow("t")
    ctx = wf.add("WP_Context", (0, 0), widgets={"seed": 1, "wp_modules": context_value(WHO)})
    rr = {"id": 50, "type": "Reroute", "mode": 0,
          "inputs": [{"name": "", "type": "*", "link": None}],
          "outputs": [{"name": "", "type": "PIPELINE_CONTEXT", "links": []}]}
    wf.nodes.append(rr)
    asm = wf.add("WP_PromptAssembler", (400, 0),
                 widgets={"template": "$who", "negative_template": ""})
    wf.link(ctx, "context", rr, "")
    wf.link(rr, "", asm, "context")
    plain, back = plain_graph(_graph(wf))
    assert {n["type"] for n in plain["nodes"]} == {"WP_Context", "WP_PromptAssembler"}
    [link] = plain["links"]
    assert back[link["origin_id"]] == str(ctx["id"]) and back[link["target_id"]] == str(asm["id"])
    by_type = {n["type"]: n for n in plain["nodes"]}
    assert {"name": "template", "value": "$who"} in by_type["WP_PromptAssembler"]["widgets"]


@needs_node
def test_canvas_missing_variable_on_assembler():
    res = check_workflow(_graph(_wf(context_value(WHO), "$who, $where")))
    assert res.canvas_ran, res.canvas_note
    [miss] = [f for f in res.findings if f.check == "missing_template_variable"]
    assert miss.source == "canvas" and "$where" in miss.message and miss.fix


@needs_node
def test_canvas_constraint_needs_its_source_first():
    hair = wildcard("Hair", "hair", opts("red", "blue", tags=["bright"]),
                    accepts={"tone": ["bright"]})
    eyes = wildcard("Eyes", "eyes", opts("green", "grey"))
    rule = constraint("Hair vs eyes", hair, eyes, {}, exceptions=[("red", "green", "exclude", 0)])
    good = check_workflow(_graph(_wf(context_value(hair, rule, eyes), "$hair $eyes")))
    assert not [f for f in good.findings if f.check.startswith("constraint_orphan")], good.findings
    bad = check_workflow(_graph(_wf(context_value(rule, eyes, hair), "$hair $eyes")))
    assert "constraint_orphan_source" in _checks(bad.findings)


@needs_node
def test_canvas_skips_muted_nodes():
    wf = _wf(context_value(WHO), "$who, $where")
    wf.nodes[1]["mode"] = MUTE
    res = check_workflow(_graph(wf))
    assert "missing_template_variable" not in _checks(res.findings)


def test_without_node_the_structure_checks_still_run(monkeypatch):
    monkeypatch.setattr(shutil, "which", lambda _name: None)
    res = check_workflow(_graph(_wf(context_value(WHO), "$who, $where", wire_asm=False)))
    assert not res.canvas_ran and "Node.js" in res.canvas_note
    assert "assembler_unwired" in _checks(res.findings)


def test_cli_check(tmp_path, capsys):
    path = tmp_path / "wf.json"
    wf = _wf(context_value(WHO), wire_asm=False)
    path.write_text(json.dumps({"nodes": wf.nodes, "links": wf.links}), encoding="utf-8")
    assert main(["check", str(path), "--no-canvas"]) == 1
    out = capsys.readouterr().out
    assert "assembler_unwired" not in out and "context input isn't wired" in out and "fix:" in out
    assert main(["check", str(path), "--no-canvas", "--json"]) == 1
    data = json.loads(capsys.readouterr().out)
    assert any(f["check"] == "assembler_unwired" for f in data["findings"])


def test_assembler_reads_include_frame_texts():
    """A Loop frame's own prompt / negative is read too (`wp_frames`)."""
    from wp_agent.explain import node_reads
    from wp_agent.workflow import Node

    node = Node(
        id="7", type="WP_PromptAssembler",
        widgets_values={
            "template": "$hair",
            "negative_template": "$negatives",
            "wp_frames": json.dumps(
                {"2": {"template": "$hair at $night"}, "3": {"negative": "$blur"}},
            ),
        },
    )
    assert node_reads(node) == ["blur", "hair", "night"]

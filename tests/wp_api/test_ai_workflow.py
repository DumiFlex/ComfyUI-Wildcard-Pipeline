"""`read_workflow` (`wp_api/_ai_workflow.py`): the open canvas as text."""
from __future__ import annotations

import json
import time
from typing import Any

import pytest

from engine.ai import client_tools
from engine.ai.tools import catalog
from wp_api import _ai_workflow as wf


def _fixed(uid: str, name: str, var: str, value: str, **kw: Any) -> dict[str, Any]:
    return {"id": uid[:8], "_uid": uid, "type": "fixed_values", "enabled": True,
            "meta": {"name": name}, "entries": [], "instance": {},
            "payload": {"values": [{"id": "v1", "name": var, "value": value}]}, **kw}


def _combine(uid: str, name: str, template: str, var: str) -> dict[str, Any]:
    return {"id": uid[:8], "_uid": uid, "type": "combine", "enabled": True,
            "meta": {"name": name}, "entries": [], "instance": {},
            "payload": {"template": template, "output_var": var}}


def _ctx(nid: int, title: str, rows: list[dict[str, Any]], link: int | None,
         out: list[int]) -> dict[str, Any]:
    return {"id": nid, "type": "WP_Context", "title": title, "mode": 0,
            "inputs": [{"name": "upstream", "type": "PIPELINE_CONTEXT", "link": link}],
            "outputs": [{"name": "context", "type": "PIPELINE_CONTEXT", "links": out}],
            "properties": {}, "widgets_values": {
                "seed": 5, "wp_modules": json.dumps({"version": 1, "modules": rows})}}


def _sent(**kw: Any) -> dict[str, Any]:
    rows1 = [_fixed("a" * 12, "Subject", "who", "a cat"),
             _combine("b" * 12, "Line", "$who in $outfit", "line")]
    rows2 = [_fixed("c" * 12, "Outfit", "outfit", "a coat"),
             _fixed("d" * 12, "Night", "night", "moonlight", enabled=False)]
    return {"workflow": {"nodes": [
        _ctx(1, "People", rows1, None, [1]), _ctx(2, "Clothes", rows2, 1, [2]),
        {"id": 3, "type": "WP_PromptAssembler", "title": "", "mode": 0, "properties": {},
         "inputs": [{"name": "context", "type": "PIPELINE_CONTEXT", "link": 2}],
         "outputs": [{"name": "positive", "type": "STRING", "links": []}],
         "widgets_values": {"template": "$line, $night", "negative_template": ""}},
    ], "links": [[1, 1, 0, 2, 0, "PIPELINE_CONTEXT"], [2, 2, 0, 3, 0, "PIPELINE_CONTEXT"]]},
        "findings": [{"node": "1", "row": "b" * 12, "variable": "outfit",
                      "type": "missing_template_variable", "severity": "warning",
                      "label": "missing"}],
        "selected": ["2"], "left_out": 7, **kw}


def test_the_whole_chain_in_run_order():
    text, card = wf.read(_sent(), {})
    assert text.index('#1 Context "People"') < text.index('#2 Context "Clothes"') \
        < text.index("#3 PromptAssembler")
    assert "SELECTED by the user" in text and "2. fixed values Night [dddddddd] OFF" in text
    assert "1. fixed values Subject [aaaaaaaa] sets $who" in text
    assert "template: $line, $night" in text
    assert "row Line: missing $outfit" in text
    assert card == {"kind": "workflow", "left_out": 7, "nodes": [
        {"id": "1", "name": 'Context "People"', "rows": 2},
        {"id": "2", "name": 'Context "Clothes"', "rows": 2},
        {"id": "3", "name": "PromptAssembler", "rows": 0}]}


def test_a_variable_says_who_sets_it_and_what_it_came_out_as():
    text, _ = wf.read(_sent(), {"about": "$outfit"})
    assert text.index("read by Line (People #1 row 2)") < text.index("set by Outfit (Clothes #2")
    assert '"a coat" 100%' in text and "People #1, row Line" in text
    text, _ = wf.read(_sent(), {"about": "$night"})
    assert "(OFF, so it does nothing)" in text and "Nothing that runs sets $night" in text
    assert "not set 100%" in text


def test_a_node_a_row_and_the_selection():
    text, _ = wf.read(_sent(), {"about": "selected"})
    assert "Clothes" in text and "Subject" not in text
    text, _ = wf.read(_sent(), {"about": "Line"})
    assert "PROBLEM: $outfit is read here but only written later" in text
    for about, why in (("Hat", "nothing in the open workflow"), ("context", "2 nodes match")):
        with pytest.raises(wf.WorkflowProblem, match=why):
            wf.read(_sent(), {"about": about})
    with pytest.raises(wf.WorkflowProblem, match="no WP node is selected"):
        wf.read(_sent(selected=[]), {"about": "selected"})


def test_a_run_shows_the_prompts():
    text, _ = wf.read(_sent(), {"runs": 2})
    assert "a cat in" in text and "Values over 2 frame(s)" in text


def test_odd_input_is_refused_or_cut(monkeypatch: pytest.MonkeyPatch):
    for sent in ({}, {"workflow": {"nodes": "x"}}):
        with pytest.raises(wf.WorkflowProblem):
            wf.read(sent, {})
    with pytest.raises(wf.WorkflowProblem, match="no WP nodes"):
        wf.read({"workflow": {"nodes": [{"id": 1, "type": "KSampler"}], "links": []}}, {})
    monkeypatch.setattr(wf, "MAX_TEXT", 120)
    assert wf.read(_sent(), {})[0].endswith("(cut: ask about one node, row or $variable)")


def test_the_tool_waits_for_an_open_canvas_and_asks_when_online():
    assert "read_workflow" not in catalog.toolset("wildcards", scoped=False)
    assert "read_workflow" not in catalog.toolset("wildcards", scoped=True, wide=True)
    for text in ("why is $outfit empty?", "what runs before this node?", "check my workflow"):
        assert "canvas" in catalog.groups_for(text), text

    class Lib:
        canvas_to = ""

    lib = Lib()
    assert client_tools.prepare(lib, "read_workflow", {"about": "$x", "runs": 99})[0] == {
        "about": "$x", "runs": 20}
    lib.canvas_to = "api.openai.com"
    assert client_tools.prepare(lib, "read_workflow", {})[0] == {"to": "api.openai.com"}


async def _turn(wp_client, fake_llm, answer: dict[str, Any], **cfg: Any):
    from tests.wp_api.test_ai_api import _chat
    from tests.wp_api.test_ai_client_tools import _on, _resume

    _on(fake_llm, **cfg)
    fake_llm.chat_steps.extend([
        {"message": "", "calls": [{"tool": "read_workflow", "args": '{"about": "$outfit"}'}]},
        {"message": "Outfit sits one node too late.", "calls": []},
    ])
    first = await _chat(wp_client, "why is $outfit empty?", canvas=[])
    (call,) = first["pending"]
    return first, call, await _resume(wp_client, first["chat_id"], [{"id": call["id"], **answer}])


async def test_a_turn_reads_the_workflow_the_browser_sends(wp_client, fake_llm):
    first, call, done = await _turn(wp_client, fake_llm, _sent())
    assert first["steps"] == []  # told once, on the answer, with what was read
    assert call["args"] == {"about": "$outfit"}  # a local model: nothing to ask
    assert done["message"] == "Outfit sits one node too late."
    assert done["steps"][0]["card"]["left_out"] == 7
    sent = json.dumps(fake_llm.seen[-1]["body"])
    assert "read by Line" in sent and "wp_modules" not in sent


async def test_no_open_canvas_is_said(wp_client, fake_llm):
    _, _, done = await _turn(wp_client, fake_llm, {"text": "couldn't: no tab answered"})
    assert done["steps"][0]["ok"] is False


async def test_an_online_model_asks_first_and_remembers_for_the_chat(
        wp_client, fake_llm, monkeypatch):
    from tests.wp_api.test_ai_api import _chat
    from wp_api import _ai_turn

    cloud = {"provider": "openai", "base_url": ""}
    assert _ai_turn._canvas_to(cloud, {}) and not _ai_turn._canvas_to(
        cloud, {"canvas_ok": time.time()})
    assert _ai_turn._canvas_to({"provider": "lmstudio", "base_url": "https://openrouter.ai/api/v1"},
                               {}) == "openrouter.ai"
    real = _ai_turn._canvas_to
    monkeypatch.setattr(_ai_turn, "_canvas_to", lambda _cfg, meta: real(cloud, meta))
    first, call, _ = await _turn(wp_client, fake_llm, {**_sent(), "approve": "chat"})
    assert call["args"]["to"]
    fake_llm.chat_steps.append(
        {"message": "", "calls": [{"tool": "read_workflow", "args": "{}"}]})
    again = await _chat(wp_client, "and the whole workflow?", chat_id=first["chat_id"], canvas=[])
    assert again["pending"][0]["args"] == {}

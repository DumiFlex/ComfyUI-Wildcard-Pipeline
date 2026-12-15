"""Plans may think (`complete_json`'s `think`, default for `PLAN_SCHEMAS`):
Claude through structured outputs with adaptive thinking instead of a
forced tool, Ollama with `think` on, a local server with room to think that
a thought-out item call never switches off for plans."""
from __future__ import annotations

import pytest
from aiohttp import web

from tests.wp_api.test_ai_chats import _cfg, streamer  # noqa: F401
from wp_api import _ai_chat, _ai_client

_SCHEMA = {
    "type": "object", "required": ["name", "slots"],
    "properties": {
        "name": {"type": "string", "maxLength": 80, "minLength": 1},
        "slots": {"type": "array", "minItems": 3, "maxItems": 9,
                  "items": {"type": "object", "properties": {
                      "n": {"type": "integer", "minimum": 1, "maximum": 5}}}},
    },
}
_OK = {"choices": [{"message": {"content": '{"ok": true}'}, "finish_reason": "stop"}]}
_CLAUDE = {"stop_reason": "end_turn", "content": [
    {"type": "thinking", "thinking": "Three slots fit."},
    {"type": "text", "text": '{"name": "Pack", "slots": []}'}]}


@pytest.fixture(autouse=True)
def _clean():
    for s in (_ai_client._JSON_THINK_OFF, _ai_client._QUICK_OFF_REFUSED, _ai_chat._NO_STREAM):
        s.clear()
    _ai_client._CLAUDE_DROPPED.clear()
    yield
    for s in (_ai_client._JSON_THINK_OFF, _ai_client._QUICK_OFF_REFUSED, _ai_chat._NO_STREAM):
        s.clear()
    _ai_client._CLAUDE_DROPPED.clear()


def test_structured_schema_drops_what_claude_refuses_and_closes_objects():
    out = _ai_client.structured_schema(_SCHEMA)
    assert out["additionalProperties"] is False
    assert "maxLength" not in out["properties"]["name"]
    slots = out["properties"]["slots"]
    assert slots["minItems"] == 1 and "maxItems" not in slots
    item = slots["items"]
    assert item["additionalProperties"] is False
    assert item["properties"]["n"] == {"type": "integer"}
    # The caller's schema is left as it was.
    assert _SCHEMA["properties"]["name"]["maxLength"] == 80


async def test_a_claude_plan_thinks_through_structured_outputs(streamer):  # noqa: F811
    streamer.state["plain"] = _CLAUDE
    cfg = _cfg(streamer, api="anthropic", model="claude-opus-5-5")
    answer = await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                            schema_name="pack_graph", temperature=0.4)
    assert answer == {"name": "Pack", "slots": []}
    sent = streamer.state["seen"][0]
    assert sent["thinking"] == {"type": "adaptive"}
    assert sent["output_config"]["format"]["type"] == "json_schema"
    assert "tools" not in sent and "tool_choice" not in sent and "temperature" not in sent
    assert sent["max_tokens"] >= _ai_client.CLAUDE_THINKING_TOKENS
    assert _ai_client.last_thinking() == "Three slots fit."


async def test_a_claude_item_call_keeps_the_forced_tool(streamer):  # noqa: F811
    streamer.state["plain"] = {"stop_reason": "tool_use", "content": [
        {"type": "tool_use", "name": "submit", "input": {"ok": True}}]}
    cfg = _cfg(streamer, api="anthropic", model="claude-sonnet-4-6")
    answer = await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                            schema_name="pack_slot")
    assert answer == {"ok": True}
    sent = streamer.state["seen"][0]
    assert sent["tool_choice"] == {"type": "tool", "name": "submit"} and "thinking" not in sent


async def test_a_claude_plan_with_thinking_off_keeps_the_tool(streamer):  # noqa: F811
    streamer.state["plain"] = {"stop_reason": "tool_use", "content": [
        {"type": "tool_use", "name": "submit", "input": {"ok": True}}]}
    cfg = {**_cfg(streamer, api="anthropic", model="claude-sonnet-4-6"), "thinking": "off"}
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_graph")
    assert "thinking" not in streamer.state["seen"][0]


async def test_a_picked_level_goes_as_the_claude_effort(streamer):  # noqa: F811
    streamer.state["plain"] = _CLAUDE
    cfg = {**_cfg(streamer, api="anthropic", model="claude-opus-5-5"), "thinking": "high"}
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_plan")
    assert streamer.state["seen"][0]["output_config"]["effort"] == "high"


async def test_a_claude_model_that_refuses_falls_back_to_the_tool_and_remembers(
        aiohttp_server):
    seen: list = []

    async def handler(request):
        body = await request.json()
        seen.append(body)
        if "output_config" in body:
            return web.json_response({"error": {"message": "thinking: adaptive not supported"}},
                                     status=400)
        return web.json_response({"stop_reason": "tool_use", "content": [
            {"type": "tool_use", "name": "submit", "input": {"ok": True}}]})

    app = web.Application()
    app.router.add_post("/v1/messages", handler)
    server = await aiohttp_server(app)
    cfg = _cfg(server, api="anthropic", model="claude-haiku-4-5")
    for _ in range(2):
        answer = await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                                schema_name="pack_graph")
        assert answer == {"ok": True}
    # The first plan tried thinking once; the second went straight to the tool.
    assert ["output_config" in b for b in seen] == [True, False, False]


async def test_a_claude_plan_that_thought_out_says_so(streamer):  # noqa: F811
    streamer.state["plain"] = {"stop_reason": "max_tokens", "content": [
        {"type": "thinking", "thinking": "long"}]}
    cfg = _cfg(streamer, api="anthropic", model="claude-opus-5-5")
    with pytest.raises(_ai_client.AIError) as e:
        await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                       schema_name="pack_graph")
    assert e.value.message == _ai_client.THOUGHT_OUT_MESSAGE


async def test_an_ollama_plan_thinks_with_room(streamer):  # noqa: F811
    streamer.state["plain"] = {"message": {"content": '{"ok": true}', "thinking": "hm"},
                               "done_reason": "stop"}
    cfg = {**_cfg(streamer, api="ollama"), "context_max": 65536}
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_graph", max_tokens=8192)
    sent = streamer.state["seen"][0]
    assert sent["think"] is True
    assert sent["options"]["num_predict"] == _ai_client.thinking_room(cfg)
    streamer.state["seen"].clear()
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_slot", max_tokens=900)
    sent = streamer.state["seen"][0]
    assert sent["think"] is False and sent["options"]["num_predict"] == 900


async def test_a_local_plan_thinks_after_an_item_call_thought_out(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    cfg = {**_cfg(streamer), "provider": "llamacpp", "local": True, "thinking": "auto",
           "context_max": 65536}
    _ai_client._JSON_THINK_OFF.add((cfg["base_url"], cfg["model"]))
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_graph", max_tokens=8192)
    plan = streamer.state["seen"][0]
    assert "chat_template_kwargs" not in plan
    assert plan["max_tokens"] == _ai_client.thinking_room(cfg)
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_slot", max_tokens=900)
    item = streamer.state["seen"][1]
    assert item["chat_template_kwargs"] == {"enable_thinking": False}
    assert item["max_tokens"] == 900


async def test_a_local_plan_that_thinks_out_is_asked_once_without_and_not_for_good(
        streamer):  # noqa: F811
    seen = streamer.state["seen"]
    thought = {"choices": [{"message": {"content": "", "reasoning_content": "x" * 50},
                            "finish_reason": "length"}]}
    real = _ai_client._answer

    async def fake(cfg_, path, body, kind, **kw):
        streamer.state["plain"] = thought if len(seen) % 2 == 0 else _OK
        return await real(cfg_, path, body, kind, **kw)

    _ai_client._answer = fake
    try:
        cfg = {**_cfg(streamer), "provider": "llamacpp", "local": True, "thinking": "auto"}
        answer = await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                                schema_name="pack_graph")
        assert answer == {"ok": True}
        assert seen[1]["chat_template_kwargs"] == {"enable_thinking": False}
        assert (cfg["base_url"], cfg["model"]) not in _ai_client._JSON_THINK_OFF
    finally:
        _ai_client._answer = real

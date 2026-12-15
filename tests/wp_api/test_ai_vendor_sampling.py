"""A local model of a family with published sampling gets it on JSON calls
(`vendor_sampling`), with the user's own samplers winning."""
from __future__ import annotations

import pytest
from aiohttp import web

from tests.wp_api.test_ai_chats import _cfg, streamer  # noqa: F401
from wp_api import _ai_chat, _ai_client

_SCHEMA = {"type": "object", "properties": {"ok": {"type": "boolean"}}}
_OK = {"choices": [{"message": {"content": '{"ok": true}'}, "finish_reason": "stop"}]}


@pytest.fixture(autouse=True)
def _clean():
    for s in (_ai_client._JSON_THINK_OFF, _ai_chat._NO_STREAM):
        s.clear()
    _ai_client._MODEL_FILES.clear()
    yield
    _ai_client._MODEL_FILES.clear()


def _local(server, **extra):
    return {**_cfg(server, model="Qwen3.8-27B-IQ3_S"), "provider": "llamacpp", "local": True,
            "thinking": "auto", **extra}


async def test_a_qwen_plan_samples_as_its_card_says(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    await _ai_client.complete_json(_local(streamer), system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_graph", temperature=0.4)
    sent = streamer.state["seen"][0]
    assert (sent["temperature"], sent["top_p"], sent["top_k"], sent["min_p"]) == (
        0.6, 0.95, 20, 0.0)


async def test_without_thinking_the_plain_numbers_and_the_users_own_win(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    cfg = _local(streamer, sampling={"top_k": 40})
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_slot", quick=True, max_tokens=500)
    sent = streamer.state["seen"][0]
    assert sent["temperature"] == 0.7 and sent["top_p"] == 0.8
    assert sent["top_k"] == 40


async def test_switched_off_or_unknown_keeps_the_assistants_temperature(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    for cfg in (_local(streamer, vendor_sampling=False),
                {**_local(streamer), "model": "llama-3.1-8b", "provider": "lmstudio"}):
        streamer.state["seen"].clear()
        await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                       schema_name="pack_slot", temperature=0.2)
        sent = streamer.state["seen"][0]
        assert sent["temperature"] == 0.2 and "top_k" not in sent


async def test_cloud_models_get_none(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    cfg = {**_cfg(streamer, model="qwen/qwen3-235b"), "provider": "openrouter"}
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_slot", temperature=0.2)
    assert "top_k" not in streamer.state["seen"][0]


async def test_llamacpp_under_another_name_is_known_by_its_file(aiohttp_server):
    seen: list = []

    async def props(request):
        return web.json_response({"model_path": "/models/Qwen3.8-27B-ByteShape-IQ3_S.gguf"})

    async def chat(request):
        seen.append(await request.json())
        return web.json_response(_OK)

    app = web.Application()
    app.router.add_get("/props", props)
    app.router.add_post("/v1/chat/completions", chat)
    server = await aiohttp_server(app)
    cfg = {**_cfg(server, model="bonsai25"), "provider": "llamacpp", "local": True}
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_graph")
    assert seen[0]["top_k"] == 20


async def test_ollama_options_carry_them(streamer):  # noqa: F811
    streamer.state["plain"] = {"message": {"content": '{"ok": true}'}, "done_reason": "stop"}
    cfg = {**_cfg(streamer, api="ollama", model="qwen3.5:9b")}
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_graph")
    opts = streamer.state["seen"][0]["options"]
    assert opts["temperature"] == 0.6 and opts["top_k"] == 20

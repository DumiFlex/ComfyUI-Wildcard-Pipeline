"""JSON calls to a local server leave the temperature to the server unless
the user picks the assistant's own (`server_sampling` off)."""
from __future__ import annotations

import pytest

from tests.wp_api.test_ai_chats import _cfg, streamer  # noqa: F401
from wp_api import _ai_chat, _ai_client

_SCHEMA = {"type": "object", "properties": {"ok": {"type": "boolean"}}}
_OK = {"choices": [{"message": {"content": '{"ok": true}'}, "finish_reason": "stop"}]}


@pytest.fixture(autouse=True)
def _clean():
    for s in (_ai_client._JSON_THINK_OFF, _ai_chat._NO_STREAM):
        s.clear()


def _local(server, **extra):
    return {**_cfg(server, model="Qwen3.8-27B-IQ3_S"), "provider": "llamacpp", "local": True,
            "thinking": "auto", **extra}


async def test_by_default_the_server_samples(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    await _ai_client.complete_json(_local(streamer), system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_graph", temperature=0.4)
    sent = streamer.state["seen"][0]
    assert not {"temperature", "top_p", "top_k", "min_p"} & set(sent)


async def test_the_users_own_samplers_still_go(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    cfg = _local(streamer, sampling={"top_k": 40})
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                   schema_name="pack_slot", quick=True, max_tokens=500)
    sent = streamer.state["seen"][0]
    assert sent["top_k"] == 40 and "temperature" not in sent


async def test_switched_off_sends_the_assistants_temperature(streamer):  # noqa: F811
    streamer.state["plain"] = _OK
    await _ai_client.complete_json(_local(streamer, server_sampling=False), system="s",
                                   user="u", schema=_SCHEMA, schema_name="pack_slot",
                                   temperature=0.2)
    sent = streamer.state["seen"][0]
    assert sent["temperature"] == 0.2 and "top_k" not in sent

"""Requests at once: what Automatic reads from each server, and the place
every model call takes."""
from __future__ import annotations

import pytest
from aiohttp import web

from engine.ai import config as ai_config
from tests.wp_api.test_ai_pack_v2_api import PLAN, _on, _plan
from wp_api import _ai_client


@pytest.fixture(autouse=True)
def _fresh():
    _ai_client._found_parallel.clear()
    yield
    _ai_client._found_parallel.clear()


@pytest.fixture
async def says(aiohttp_server):
    """`await says({path: json})` → a config for a server answering just that."""
    async def make(answers: dict, **cfg):
        app = web.Application()
        for path, body in answers.items():
            async def reply(_request, body=body):
                return web.json_response(body)
            app.router.add_get(path, reply)
        server = await aiohttp_server(app)
        return {"api": "openai", "provider": "llamacpp", "local": True, "api_key": "",
                "model": "q", "base_url": str(server.make_url("/v1")), "parallel": 0, **cfg}
    return make


def _props(slots, n_ctx):
    return {"/props": {"total_slots": slots, "default_generation_settings": {"n_ctx": n_ctx}}}


async def test_llama_cpp_slots_with_room_for_an_item(says):
    assert await _ai_client.parallel_limit(await says(_props(3, 32768))) == 3
    assert await _ai_client.parallel_limit(await says(_props(4, 16384))) == 2
    assert await _ai_client.parallel_limit(await says(_props(4, 4096))) == 1
    assert await _ai_client.parallel_limit(await says(_props(16, 262144))) == 4


async def test_basalt_says_what_it_serves(says):
    cfg = await says({"/v1/status": {"concurrency": {"serving": 3}}, **_props(1, 8192)})
    assert await _ai_client.parallel_limit(cfg) == 3


async def test_lm_studio_reads_the_loaded_model(says):
    models = {"models": [
        {"key": "other", "loaded_instances": [{"id": "other", "config": {"parallel": 4}}]},
        {"key": "q", "loaded_instances": [
            {"id": "q", "config": {"parallel": 4, "context_length": 24576}}]},
    ]}
    assert await _ai_client.parallel_limit(
        await says({"/api/v1/models": models}, provider="lmstudio")) == 3
    assert await _ai_client.parallel_limit(
        await says({"/api/v1/models": models}, provider="lmstudio", model="gone")) == 1


async def test_a_server_that_says_nothing_gets_one(says):
    assert await _ai_client.parallel_limit(await says({})) == 1
    assert await _ai_client.parallel_limit(
        await says({"/v1/status": {"concurrency": "busy"}, "/props": {"total_slots": True}})) == 1
    assert await _ai_client.parallel_limit(await says({}, api="ollama", provider="ollama")) == 1


async def test_cloud_and_the_users_number(says):
    cloud = await says({}, provider="claude", api="claude", local=False)
    assert await _ai_client.parallel_limit(cloud) == _ai_client.CLOUD_PARALLEL
    assert await _ai_client.parallel_limit({**cloud, "parallel": 6}) == 6


def test_a_call_takes_a_place():
    def take(cfg, n):
        if n:
            with _ai_client.call_slot(cfg):
                take(cfg, n - 1)
    cfg = {"api": "openai", "base_url": "x", "model": "q", "parallel": 0}
    take(cfg, 2)
    with pytest.raises(_ai_client.AIError, match="busy"):
        take(cfg, 3)
    # A build of three leaves a place for a chat.
    take({**cfg, "parallel": 3}, 4)
    with pytest.raises(_ai_client.AIError) as e:
        take({**cfg, "parallel": 3}, 5)
    assert e.value.status == 429 and _ai_client.running() == 0


def test_the_setting_is_kept_per_model(tmp_path):
    ai_config.update({"enabled": True, "provider": "llamacpp", "model": "a", "parallel": 3})
    assert ai_config.load_effective()["parallel"] == 3
    assert ai_config.update({"model": "b", "parallel": 99})["parallel"] == ai_config.PARALLEL_MAX
    assert ai_config.update({"model": "a"})["parallel"] == 3
    assert ai_config.update({"parallel": "x"})["parallel"] == 3


@pytest.mark.usefixtures("items_planner")
async def test_the_route_and_reading_an_answer_again(wp_client, fake_llm):
    _on(fake_llm)
    ai_config.update({"parallel": 5})
    said = await (await wp_client.get("/wp/api/ai/parallel")).json()
    assert said["limit"] == 5 and said["auto"] == 1

    fake_llm.overrides["pack_plan"] = PLAN
    plan = (await _plan(wp_client))["plan"]
    key = plan["items"][0]["key"]
    body = {"plan": plan, "built": {}, "key": key}
    first = await (await wp_client.post("/wp/api/ai/pack/item",
                                        json={**body, "keep_answer": True})).json()
    assert first["answer"]
    calls = len(fake_llm.seen)
    again = await (await wp_client.post("/wp/api/ai/pack/item",
                                        json={**body, "answer": first["answer"]})).json()
    assert len(fake_llm.seen) == calls  # no model call
    assert again["id"] == first["id"] and "answer" not in again
    assert [o["value"] for o in again["payload"]["options"]] == [
        o["value"] for o in first["payload"]["options"]]

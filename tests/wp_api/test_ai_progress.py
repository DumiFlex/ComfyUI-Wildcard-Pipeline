"""wp_api/_ai_progress.py — what a plain AI request is doing while it runs."""
from __future__ import annotations

from tests.wp_api.test_ai_chats import _cfg, _sse, streamer  # noqa: F401
from wp_api import _ai_chat, _ai_client, _ai_progress

_SCHEMA = {"type": "object", "properties": {"ok": {"type": "boolean"}}}


async def test_complete_json_streams_and_records_phases_when_watched(streamer):  # noqa: F811
    _ai_chat._NO_STREAM.clear()
    streamer.state["body"] = _sse(
        {"choices": [{"delta": {"reasoning_content": "hmm"}}]},
        {"choices": [{"delta": {"content": '{"ok": tr'}}]},
        {"choices": [{"delta": {"content": "ue}"}, "finish_reason": "stop"}]},
    )
    seen: list = []
    real = _ai_progress.on_event

    async def spy(ev):
        await real(ev)
        seen.append(_ai_progress.view("watched-1")["phase"])

    _ai_progress.begin("watched-1")
    token = _ai_progress.current.set("watched-1")
    _ai_progress.on_event = spy
    try:
        answer = await _ai_client.complete_json(
            _cfg(streamer), system="s", user="u", schema=_SCHEMA, schema_name="t")
    finally:
        _ai_progress.on_event = real
        _ai_progress.current.reset(token)
    assert answer == {"ok": True}
    assert streamer.state["seen"][0]["stream"] is True
    assert seen[0] == "thinking" and seen[-1] == "writing"
    view = _ai_progress.view("watched-1")
    assert view["calls"] == 1 and view["tokens"] == len('{"ok": true}') // 4
    _ai_progress.finish("watched-1")
    assert _ai_progress.view("watched-1")["done"] is True


async def test_complete_json_stays_plain_when_nobody_watches(streamer):  # noqa: F811
    _ai_chat._NO_STREAM.clear()
    streamer.state["plain"] = {"choices": [{"message": {"content": '{"ok": true}'},
                                            "finish_reason": "stop"}]}
    answer = await _ai_client.complete_json(
        _cfg(streamer), system="s", user="u", schema=_SCHEMA, schema_name="t")
    assert answer == {"ok": True}
    assert "stream" not in streamer.state["seen"][0]


async def test_thinking_off_reaches_the_draft_panels_too(streamer):  # noqa: F811
    streamer.state["plain"] = {"choices": [{"message": {"content": '{"ok": true}'}}]}
    cfg = {**_cfg(streamer), "provider": "lmstudio", "local": True, "thinking": "off"}
    await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA, schema_name="t")
    assert streamer.state["seen"][0]["reasoning_effort"] == "none"


async def test_an_answer_that_was_all_thinking_is_asked_again_without(streamer):  # noqa: F811
    _ai_client._JSON_THINK_OFF.clear()
    cfg = {**_cfg(streamer), "provider": "lmstudio", "local": True, "thinking": "auto"}
    answers = [
        {"choices": [{"message": {"content": "", "reasoning_content": "hmm " * 50},
                      "finish_reason": "length"}]},
        {"choices": [{"message": {"content": '{"ok": true}'}, "finish_reason": "stop"}]},
        {"choices": [{"message": {"content": '{"ok": false}'}, "finish_reason": "stop"}]},
    ]
    streamer.state["plain"] = answers[0]
    seen = streamer.state["seen"]

    real = _ai_client._answer

    async def fake(cfg_, path, body, kind):
        streamer.state["plain"] = answers[len(seen)]
        return await real(cfg_, path, body, kind)

    _ai_client._answer = fake
    try:
        answer = await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                                schema_name="t")
        assert answer == {"ok": True}
        assert "reasoning_effort" not in seen[0] and seen[1]["reasoning_effort"] == "none"
        # Remembered: the next JSON call for this model starts with it off.
        answer = await _ai_client.complete_json(cfg, system="s", user="u", schema=_SCHEMA,
                                                schema_name="t")
        assert answer == {"ok": False} and seen[2]["reasoning_effort"] == "none"
    finally:
        _ai_client._answer = real
        _ai_client._JSON_THINK_OFF.clear()
    assert _ai_client._all_thought({"content": "<think>still going"})
    assert not _ai_client._all_thought({"content": '{"a": 1}', "reasoning": "x"})


def test_ids_are_checked_and_old_entries_dropped():
    assert not _ai_progress.valid("../etc") and not _ai_progress.valid("short")
    assert _ai_progress.valid("abcDEF12-_x")
    for i in range(_ai_progress._KEEP + 5):
        _ai_progress.begin(f"many-ids-{i:04d}")
    assert len(_ai_progress._entries) <= _ai_progress._KEEP
    assert _ai_progress.view("many-ids-0000") is None


async def test_the_progress_route(wp_client):
    resp = await wp_client.get("/wp/api/ai/progress/not-a-real-id")
    assert resp.status == 404
    await wp_client.get("/wp/api/ai/vision", headers={"X-WP-Progress": "route-check-1"})
    resp = await wp_client.get("/wp/api/ai/progress/route-check-1")
    assert resp.status == 200
    assert (await resp.json())["done"] is True


async def test_steps_and_each_call_are_traced(streamer):  # noqa: F811
    _ai_chat._NO_STREAM.clear()
    streamer.state["body"] = _sse(
        {"choices": [{"delta": {"reasoning_content": "weighing the slots"}}]},
        {"choices": [{"delta": {"content": '{"ok": true}'}, "finish_reason": "stop"}]},
        {"choices": [], "usage": {"prompt_tokens": 120, "completion_tokens": 9}},
    )
    _ai_progress.begin("traced-1")
    token = _ai_progress.current.set("traced-1")
    try:
        _ai_progress.step("Writing the plan")
        await _ai_client.complete_json(
            _cfg(streamer), system="s", user="u", schema=_SCHEMA, schema_name="t")
        _ai_progress.step("Checking the plan")
        trace = _ai_progress.trace()
    finally:
        _ai_progress.current.reset(token)
    assert [s["label"] for s in trace["steps"]] == ["Writing the plan", "Checking the plan"]
    assert "seconds" in trace["steps"][0]
    [call] = trace["calls"]
    assert call["for"] == "Writing the plan" and call["finish"] == "stop"
    assert call["reasoning"] == "weighing the slots"
    assert call["tokens_in"] == 120 and call["tokens_out"] == 9
    assert _ai_progress.view("traced-1")["steps"] == ["Writing the plan", "Checking the plan"]
    _ai_progress.finish("traced-1")


def test_no_trace_without_an_id():
    assert _ai_progress.trace() is None
    _ai_progress.step("nobody is watching")  # does nothing


def test_call_finished_reads_each_provider():
    _ai_progress.begin("providers-1")
    token = _ai_progress.current.set("providers-1")
    try:
        for data, finish, tin, tout in [
            ({"stop_reason": "end_turn", "usage": {"input_tokens": 5, "output_tokens": 2}},
             "end_turn", 5, 2),
            ({"done_reason": "length", "prompt_eval_count": 7, "eval_count": 3}, "length", 7, 3),
            ({"status": "incomplete", "incomplete_details": {"reason": "max_output_tokens"}},
             "max_output_tokens", None, None),
            ({"choices": [{"finish_reason": "stop"}], "_early": True}, "stopped early",
             None, None),
        ]:
            _ai_progress.call_started()
            _ai_progress.call_finished(data)
            c = _ai_progress._entries["providers-1"]["log"][-1]
            assert c["finish"] == finish and c.get("tokens_in") == tin \
                and c.get("tokens_out") == tout
        # A call that raised is closed as stopped by the next one.
        _ai_progress.call_started()
        _ai_progress.call_started()
        assert _ai_progress._entries["providers-1"]["log"][-2]["finish"] == "stopped"
    finally:
        _ai_progress.current.reset(token)
        _ai_progress.finish("providers-1")


async def test_a_streamed_route_sends_its_steps_then_the_answer(aiohttp_client):
    import json

    from aiohttp import web

    async def handler(request):
        _ai_progress.step("Writing the plan")
        await _ai_progress.on_event({"type": "thinking", "v": "first the hair"})
        if request.query.get("fail"):
            return web.json_response({"error": "no model"}, status=502)
        return web.json_response({"plan": {"title": "Heroes"}})

    app = web.Application()
    app.router.add_post("/t", _ai_progress.track(handler))
    client = await aiohttp_client(app)
    headers = {"X-WP-Progress": "streamed-1", "X-WP-Stream": "1"}
    resp = await client.post("/t", headers=headers)
    assert resp.headers["Content-Type"].startswith("application/x-ndjson")
    events = [json.loads(line) for line in (await resp.text()).splitlines() if line]
    kinds = [e["type"] for e in events]
    assert kinds[0] == "step" and events[0]["label"] == "Writing the plan"
    assert {"type": "thinking", "v": "first the hair"} in events
    assert events[-1] == {"type": "done", "result": {"plan": {"title": "Heroes"}}}
    resp = await client.post("/t?fail=1", headers={**headers, "X-WP-Progress": "streamed-2"})
    last = json.loads((await resp.text()).splitlines()[-1])
    assert last == {"type": "error", "status": 502, "message": "no model"}
    # Without the stream header: the plain JSON answer.
    resp = await client.post("/t", headers={"X-WP-Progress": "streamed-3"})
    assert await resp.json() == {"plan": {"title": "Heroes"}}

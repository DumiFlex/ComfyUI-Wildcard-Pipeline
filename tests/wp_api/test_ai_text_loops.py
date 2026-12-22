"""A model that writes the same passage over and over is stopped while it
streams, asked once more, and its good part kept (`engine/ai/text_loop.py`)."""
from __future__ import annotations

import json

import pytest

from tests.wp_api.test_ai_api import _chat
from tests.wp_api.test_ai_chats import _cfg, _on, _sse, streamer  # noqa: F401
from wp_api import _ai_chat, _ai_client, _ai_progress, _ai_thinking

LOOP = "Let me check the hair wildcard once more before I answer you. "
GOOD = "Your library has two wildcards.\n"
_SCHEMA = {"type": "object", "properties": {"text": {"type": "string"}}}


@pytest.fixture(autouse=True)
def _clean():
    sets = (_ai_client._JSON_THINK_OFF, _ai_client._QUICK_OFF_REFUSED, _ai_chat._NO_STREAM)
    for s in sets:
        s.clear()
    yield
    for s in sets:
        s.clear()


def _text(text: str, end: str | None = "stop", field: str = "content") -> list[dict]:
    out: list[dict] = [{"choices": [{"delta": {field: text[i:i + 40]}}]}
                       for i in range(0, len(text), 40)]
    return out + ([{"choices": [{"delta": {}, "finish_reason": end}]}] if end else [])


async def _posted(server, objs, api="openai", kind="openai", path="/chat/completions", **kw):
    server.state["body"] = _sse(*objs) if kind != "ollama" else "".join(
        json.dumps(o) + "\n" for o in objs)
    if kind == "ollama":
        server.state["ctype"] = "application/x-ndjson"
    return await _ai_chat._post(_cfg(server, api), path, {"model": "m"}, kind=kind,
                                emit=None, show=kw.pop("show", True), **kw)


# ── one call ────────────────────────────────────────────────────────────


async def test_a_looping_reply_is_cut_and_one_copy_kept(streamer):  # noqa: F811
    data = await _posted(streamer, _text(GOOD + LOOP * 400))
    choice = data["choices"][0]
    assert choice["message"]["content"] == GOOD + LOOP.strip()
    assert choice["finish_reason"] == "length"
    assert _ai_client.looped() == "text"


async def test_an_ordinary_reply_is_not_marked(streamer):  # noqa: F811
    data = await _posted(streamer, _text(GOOD))
    assert data["choices"][0]["message"]["content"] == GOOD
    assert _ai_client.looped() == ""


async def test_looping_thinking_is_told_apart_from_the_reply(streamer):  # noqa: F811
    await _posted(streamer, _text(LOOP * 400, field="reasoning_content"))
    assert _ai_client.looped() == "thinking"
    await _posted(streamer, _text("<think>" + LOOP * 400))
    assert _ai_client.looped() == "thinking"


async def test_a_call_whose_arguments_loop_is_dropped(streamer):  # noqa: F811
    first = {"index": 0, "id": "c1", "function": {
        "name": "create_wildcard", "arguments": '{"name": "'}}
    data = await _posted(streamer, [
        {"choices": [{"delta": {"tool_calls": [first]}}]},
        *({"choices": [{"delta": {"tool_calls": [
            {"index": 0, "function": {"arguments": LOOP}}]}}]} for _ in range(100)),
    ])
    assert data["choices"][0]["message"]["tool_calls"] == []
    assert _ai_client.looped() == "args"


async def test_ollama_claude_and_openai_streams_are_watched(streamer):  # noqa: F811
    data = await _posted(streamer, [
        {"message": {"content": GOOD}}, *({"message": {"content": LOOP}} for _ in range(100)),
    ], api="ollama", kind="ollama", path="/api/chat")
    assert data["message"]["content"] == GOOD + LOOP.strip()
    assert data["done_reason"] == "length" and not data.get("_early")
    streamer.state["ctype"] = "text/event-stream"
    data = await _posted(streamer, [
        {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}},
        *({"type": "content_block_delta", "index": 0,
           "delta": {"type": "text_delta", "text": t}} for t in [GOOD, *[LOOP] * 100]),
    ], api="anthropic", kind="anthropic", path="/messages")
    assert data["content"] == [{"type": "text", "text": GOOD + LOOP.strip()}]
    assert data["stop_reason"] == "max_tokens"
    data = await _posted(streamer, [
        {"type": "response.output_text.delta", "delta": t} for t in [GOOD, *[LOOP] * 100]
    ], kind="responses", path="/responses")
    assert data["status"] == "incomplete"
    assert data["output"][-1]["content"][0]["text"] == GOOD + LOOP.strip()


async def test_a_claude_json_step_keeps_the_message_it_wrote(streamer):  # noqa: F811
    data = await _posted(streamer, [
        {"type": "content_block_start", "index": 0, "content_block": {
            "type": "tool_use", "id": "t1", "name": _ai_client._TOOL_NAME}},
        *({"type": "content_block_delta", "index": 0,
           "delta": {"type": "input_json_delta", "partial_json": t}}
          for t in ['{"message": "Two wildcards. ', *[LOOP] * 100]),
    ], api="anthropic", kind="anthropic", path="/messages", show=False)
    assert data["stop_reason"] == "max_tokens"
    assert _ai_client.before_loop() == '{"message": "Two wildcards. ' + LOOP.strip()


# ── JSON answers (panels, Pack builder) ─────────────────────────────────


async def _json(server, streams, partial=False, **extra):
    server.overrides["_stream"] = streams
    n = len(server.seen)
    cfg = {**_cfg(server), "provider": "lmstudio", "local": True, "thinking": "auto", **extra}
    _ai_thinking._cache.clear()
    # Panels stream only while the browser watches their progress.
    _ai_progress.begin("text-loops")
    token = _ai_progress.current.set("text-loops")
    try:
        answer = await _ai_client.complete_json(
            cfg, system="s", user="Write it.", schema=_SCHEMA, schema_name="t",
            max_tokens=700, partial=partial)
    finally:
        _ai_progress.current.reset(token)
        _ai_progress.finish("text-loops")
    return answer, [x["body"] for x in server.seen[n:]]


async def test_a_looping_json_answer_is_asked_once_more(fake_llm):
    answer, sent = await _json(fake_llm, [_text('{"text": "' + LOOP * 400),
                                          _text('{"text": "red"}')])
    assert answer == {"text": "red"}
    assert len(sent) == 2
    assert "repeating itself" in sent[1]["messages"][-1]["content"]


async def test_a_json_answer_that_loops_twice_says_so(fake_llm):
    with pytest.raises(_ai_client.AIError, match="repeating itself"):
        await _json(fake_llm, [_text('{"text": "' + LOOP * 400)] * 2)


async def test_a_partial_json_answer_keeps_what_came_before(fake_llm):
    answer, sent = await _json(
        fake_llm, [_text('{"text": "red", "more": "' + LOOP * 400)], partial=True)
    assert answer["text"] == "red" and answer[_ai_client.CUT_OFF]
    assert len(sent) == 1


# ── the chat ────────────────────────────────────────────────────────────


async def test_the_chat_asks_again_and_answers(wp_client, fake_llm):
    _on(fake_llm, model_size="large", tool_format="native")
    fake_llm.overrides["_stream"] = [_text(GOOD + LOOP * 400), _text("Two wildcards.")]
    out = await _chat(wp_client, "what do I have?")
    assert out["message"] == "Two wildcards."
    assert "stopped" not in out
    assert any(s["tool"] == "retry" and "repeating itself" in s["note"] for s in out["steps"])
    last = fake_llm.seen[-1]["body"]["messages"][-1]["content"]
    assert "what do I have?" in last and "repeating itself" in last


async def test_the_chat_stops_after_two_loops_and_keeps_the_good_part(wp_client, fake_llm):
    _on(fake_llm, model_size="large", tool_format="native")
    fake_llm.overrides["_stream"] = [_text(GOOD + LOOP * 400), _text(GOOD + LOOP * 400)]
    n = len(fake_llm.seen)
    out = await _chat(wp_client, "what do I have?")
    assert out["message"] == GOOD + LOOP.strip()
    assert out["stopped"] == "repeating"
    assert len([x for x in fake_llm.seen[n:] if x["path"].endswith("completions")]) == 2
    # Reopened, the chat still says why it stopped.
    chat = (await (await wp_client.get(f"/wp/api/ai/chats/{out['chat_id']}")).json())
    assert chat["turns"][-1]["view"]["stopped"] == "repeating"


async def test_looping_json_steps_keep_the_message(wp_client, fake_llm):
    _on(fake_llm, model_size="large", tool_format="json")
    step = '{"plan": "", "message": "Two wildcards. ' + LOOP * 400
    fake_llm.overrides["_stream"] = [_text(step), _text(step)]
    out = await _chat(wp_client, "what do I have?")
    assert out["message"] == "Two wildcards. " + LOOP.strip()
    assert out["stopped"] == "repeating"


async def test_looping_thinking_is_asked_again_with_thinking_off(wp_client, fake_llm):
    _on(fake_llm, model="hybrid", model_size="large", tool_format="native", thinking="on")
    fake_llm.overrides["_stream"] = [_text(LOOP * 400, field="reasoning_content"),
                                     _text("Two wildcards.")]
    out = await _chat(wp_client, "what do I have?")
    assert out["message"] == "Two wildcards."
    first, again = [x["body"] for x in fake_llm.seen if "tools" in x["body"]][-2:]
    assert first.get("reasoning_effort") != "none"
    assert again["reasoning_effort"] == "none"


async def test_thinking_that_loops_twice_leaves_no_made_up_answer(wp_client, fake_llm):
    _on(fake_llm, model_size="large", tool_format="native")
    fake_llm.overrides["_stream"] = [_text(LOOP * 400, field="reasoning_content")] * 2
    out = await _chat(wp_client, "what do I have?")
    assert out["message"] == "" and out["stopped"] == "repeating"


FIRST = ("There is a rule between your two wildcards:\n\n- red goes with roses\n"
         "- blue goes with the sea\n\nOpen the constraint to change the pairs, then roll a few "
         "seeds to see how often each colour comes up with its own picture.")
AGAIN = FIRST.replace("a rule", "one rule").replace("then roll", "and roll")


@pytest.mark.parametrize("fmt", ["native", "json"])
async def test_an_answer_that_starts_over_reworded_is_finished_at_its_first(
        wp_client, fake_llm, fmt):
    _on(fake_llm, model_size="large", tool_format=fmt)
    said = "\n\n".join([FIRST, *[AGAIN, FIRST] * 20])
    if fmt == "json":
        said = json.dumps({"plan": "", "message": said, "calls": []})
    fake_llm.overrides["_stream"] = [_text(said)]
    out = await _chat(wp_client, "what goes with what?")
    assert out["message"].startswith(FIRST)
    assert out["message"].count("goes with roses") == 1
    assert "stopped" not in out
    assert not any(s["tool"] == "retry" for s in out["steps"])


async def test_a_step_that_goes_on_after_its_end_is_stopped_there(wp_client, fake_llm):
    _on(fake_llm, model_size="large", tool_format="json")
    good = "Red goes with roses and blue goes with the sea."
    ends = "\n\n".join(f"({w}.)" for w in ("Done", "OK", "Final", "Stop", "Halt", "Ciao") * 90)
    fake_llm.overrides["_stream"] = [_text(json.dumps(
        {"plan": "", "message": f"{good}\n\n{ends}", "calls": []}))]
    out = await _chat(wp_client, "what goes with what?")
    assert out["message"] == good and "stopped" not in out


async def test_an_answer_that_keeps_talking_after_its_card_is_stopped(wp_client, fake_llm):
    _on(fake_llm, model_size="large", tool_format="json")
    make = {"plan": "", "message": "", "calls": [{"tool": "create_wildcard", "args": {
        "name": "Sky", "var": "sky", "options": [{"text": "pale dawn"}, {"text": "red dusk"}]}}]}
    good = "I've proposed `$sky` with two options. Apply the card to save it."
    idle = "\n\n".join(f"{a} {b}." for a in ("Ready", "Standing by", "All set", "Over to you")
                       for b in ("now", "here", "then", "as said", "for real", "friend",
                                 "at last", "again", "whenever you are", "with open arms",
                                 "for the next step", "until you apply it") * 5)
    fake_llm.overrides["_stream"] = [_text(json.dumps(make)), _text(json.dumps(
        {"plan": "", "message": f"{good}\n\n{idle}", "calls": []}))] + [_text(json.dumps(
            {"plan": "", "message": good, "calls": []}))] * 3
    out = await _chat(wp_client, "make a sky wildcard")
    assert len(out["proposals"]) == 1 and "stopped" not in out
    assert out["message"].startswith(good) and len(out["message"]) < len(good) + 220


@pytest.mark.parametrize("asked", [
    "Let me check that the stack runs before you apply it. <calls> <call tool=\"a test run\"> "
    "</call> </calls>", "Let me run a test to check it first."])
async def test_an_announced_test_keeps_the_answer_before_it(wp_client, fake_llm, asked):
    _on(fake_llm, model_size="large", tool_format="json")
    make = {"plan": "", "message": "", "calls": [{"tool": "create_wildcard", "args": {
        "name": "Sky", "var": "sky", "options": [{"text": "pale dawn"}, {"text": "red dusk"}]}}]}
    good = "I've proposed `$sky` with two options."
    echoed = f'The user\'s message you are answering: "make a sky wildcard"\n\n{good}'
    fake_llm.overrides["_stream"] = [_text(json.dumps(s)) for s in (
        make, {"plan": "", "message": echoed, "calls": []},
        {"plan": "", "message": asked, "calls": []})]
    out = await _chat(wp_client, "make a sky wildcard")
    assert len(out["proposals"]) == 1
    assert out["message"] == good

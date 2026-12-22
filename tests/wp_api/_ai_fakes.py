"""Fake model servers and isolation shared by the AI route tests (loaded
as fixtures from conftest.py)."""
from __future__ import annotations

import json

import pytest
from aiohttp import web

ANSWER = {"options": [
    {"text": "silver hair", "weight": 1, "tags": ["cool"], "negative": ""},
    {"text": "red hair", "weight": 1, "tags": [], "negative": ""},  # duplicate
]}


EDIT_ANSWERS = {
    "wildcard_remove": {"remove": [{"id": "2", "reason": "modern"}, {"id": "99", "reason": "?"}]},
    "wildcard_rewrite": {"options": [{"id": "1", "text": "a long red cloak"}]},
    "derivation_rules": {"rules": [{
        "summary": "Mages get a title",
        "branches": [{"match": "all",
                      "conditions": [{"var": "$class", "op": "equals", "value": "MAGE"}],
                      "actions": [{"target_var": "title", "mode": "replace",
                                   "value": "Archmage"}]}],
        "else_actions": [],
    }]},
    "describe": {"description": "Fantasy classes.", "tags": ["rpg", "Portrait"]},
    "organize": {"items": [
        {"id": "1", "category": "Characters", "tags_add": ["rpg"], "tags_remove": [],
         "rating": "keep", "reason": "classes"},
        {"id": "2", "category": "Gear", "tags_add": [], "tags_remove": [], "rating": "nsfw",
         "reason": "?"},
    ]},
    "constraint_rules": {"rules": [
        {"source": "#magic", "target": "#blade", "effect": "exclude", "factor": 0,
         "reason": "no swords"},
        {"source": "S1", "target": "T1", "effect": "boost", "factor": 3, "reason": "classic"},
    ]},
}


def _chat_step(schema: dict, chat_steps: list) -> object:
    """The next scripted chat step for a JSON-mode ask. Steps are written
    whole ({plan, message, calls}); a split step (small and medium models)
    asks for them in two parts: the act ask ({plan, calls}) takes a step
    with calls and leaves a plain reply for the answer ask ({message})."""
    props = schema["properties"]
    nxt = chat_steps[0] if chat_steps else {"message": "Done.", "calls": []}
    if "tool" in props and "calls" not in props:
        # Choose-then-fill's choose ask: the next step's first tool, or answer.
        calls = [] if isinstance(nxt, str) else nxt.get("calls") or []
        return {"plan": "", "tool": calls[0]["tool"] if calls else "answer"}
    if "calls" in props and "message" not in props:
        if isinstance(nxt, str) or nxt.get("calls"):
            if chat_steps:
                chat_steps.pop(0)
            return nxt if isinstance(nxt, str) else {"plan": nxt.get("plan", ""),
                                                     "calls": nxt["calls"]}
        return {"plan": nxt.get("plan", ""), "calls": []}
    if chat_steps:
        chat_steps.pop(0)
    if "calls" not in props:
        return nxt if isinstance(nxt, str) else {"message": nxt.get("message", "")}
    return nxt


async def _write_stream(request, objs: list) -> web.StreamResponse:
    """`objs` as server-sent events. A client that hangs up ends it."""
    resp = web.StreamResponse(headers={"Content-Type": "text/event-stream"})
    await resp.prepare(request)
    try:
        for o in objs:
            await resp.write(f"data: {json.dumps(o)}\n\n".encode())
        await resp.write(b"data: [DONE]\n\n")
        await resp.write_eof()
    except ConnectionError:
        pass
    return resp


def _id_enum(node) -> bool:
    """Whether a JSON schema limits some "id" field to an enum."""
    if isinstance(node, dict):
        props = node.get("properties")
        if isinstance(props, dict) and isinstance(props.get("id"), dict) \
                and "enum" in props["id"]:
            return True
        return any(_id_enum(v) for v in node.values())
    if isinstance(node, list):
        return any(_id_enum(v) for v in node)
    return False


@pytest.fixture(autouse=True)
def _isolated_ai(tmp_path, monkeypatch):
    monkeypatch.setenv("WP_AI_CONFIG_PATH", str(tmp_path / "ai.json"))
    # The fake servers answer on random ports. The owner's list has its own
    # tests, which put the real check back (test_ai_allowed_servers.py).
    from engine.ai import addresses
    monkeypatch.setattr(addresses, "refusal", lambda url: None)
    from wp_api import _ai_thinking
    _ai_thinking._cache.clear()
    _ai_thinking._refused.clear()
    from wp_api import _ai_client
    _ai_client._found_context.clear()
    for var in ("WP_AI_API_KEY", "ANTHROPIC_API_KEY", "OPENAI_API_KEY"):
        monkeypatch.delenv(var, raising=False)


@pytest.fixture
async def fake_llm(aiohttp_server):
    """One server speaking all three formats; records what it was sent."""
    seen: list[dict] = []
    chat_steps: list[dict] = []
    overrides: dict[str, dict] = {}

    async def openai_models(request):
        return web.json_response({"data": [{"id": "m1"}, {"id": "m2"}]})

    async def openai_chat(request):
        body = await request.json()
        seen.append({"path": request.path, "headers": dict(request.headers), "body": body})
        if overrides.get("_stream") and body.get("stream"):
            # Raw server-sent events, one scripted stream per request.
            return await _write_stream(request, overrides["_stream"].pop(0))
        if overrides.get("_overflow"):
            # LM Studio refusing a prompt longer than the loaded window.
            overrides["_overflow"] -= 1
            detail = json.dumps({"error": {
                "code": 400, "message": "request (17339 tokens) exceeds the available context "
                "size (16384 tokens), try increasing it", "type": "exceed_context_size_error",
                "n_prompt_tokens": 17339, "n_ctx": 16384}})
            return web.json_response(
                {"error": "Engine protocol predict request returned 400: " + detail}, status=500)
        if overrides.get("_no_enums") and _id_enum(body.get("response_format")):
            # A grammar builder that can't take a long enum on an id.
            return web.json_response({"error": {
                "message": "failed to parse grammar from json schema"}}, status=400)
        if "tools" in body and overrides.get("_peg"):
            # LM Studio with a chat template its tool-call parser can't
            # read (the stock Qwen3.5 template): it takes the tools, then
            # fails on what the model wrote.
            overrides["_peg"] -= 1
            return web.json_response({"error": (
                "The model produced output that does not match the expected peg-native "
                "format. Error: Unexpected token at position 0")}, status=500)
        if overrides.get("_thought_out") and body.get("reasoning_effort") != "none":
            # A thinking model that spent the whole output limit reasoning.
            overrides["_thought_out"] -= 1
            return web.json_response({"choices": [{"message": {
                "content": "", "reasoning_content": "Let me think. " * 50},
                "finish_reason": "length"}]})
        if body.get("model") == "no-effort" and "reasoning_effort" in body:
            # A server that takes no thinking field for this model.
            return web.json_response({"error": {
                "message": "Invalid 'reasoning_effort' for this model."}}, status=400)
        if "tools" in body and body.get("model") == "refuser":
            return web.json_response({"error": {"message": "this model has no tool support"}},
                                     status=400)
        if "tools" in body and body.get("model") == "no-choice" \
                and body.get("tool_choice") not in (None, "auto"):
            # A server whose tool calling only takes tool_choice "auto".
            return web.json_response({"error": {
                "message": f"tool_choice '{body['tool_choice']}' is not supported"}}, status=400)
        if "tools" in body:
            if body.get("tool_choice") == "required":
                # A split step's act ask: a real call, or `answer` when the
                # next scripted step is a plain reply (left for the answer ask).
                nxt = chat_steps[0] if chat_steps else {"content": "Done."}
                if not nxt.get("tool_calls"):
                    nxt = {"content": "", "tool_calls": [{
                        "id": "call_ready", "type": "function",
                        "function": {"name": "answer", "arguments": "{}"}}]}
                else:
                    chat_steps.pop(0)
                step = nxt
            else:
                step = chat_steps.pop(0) if chat_steps else {"content": "Done."}
            return web.json_response({"choices": [{"message": {"role": "assistant", **step}}],
                                      "usage": {"prompt_tokens": 900, "completion_tokens": 20,
                                                "prompt_tokens_details": {"cached_tokens": 800}}})
        schema_name = body["response_format"]["json_schema"]["name"]
        if body.get("model") == "no-grammar" and "anyOf" in json.dumps(body["response_format"]):
            # A grammar builder that can't take the typed step schema.
            return web.json_response({"error": {
                "message": "failed to convert JSON schema to grammar"}}, status=400)
        content = {"ok": True} if schema_name == "probe" else EDIT_ANSWERS.get(schema_name, ANSWER)
        if schema_name in overrides:
            content = overrides[schema_name]
            if isinstance(content, list):  # answers in turn, the last one repeated
                content = content.pop(0) if len(content) > 1 else content[0]
        if schema_name == "chat_step":
            content = _chat_step(body["response_format"]["json_schema"]["schema"], chat_steps)
        text = content if isinstance(content, str) else json.dumps(content)
        choice = {"message": {"content": text}}
        if overrides.get("_finish"):
            choice["finish_reason"] = overrides["_finish"]
        return web.json_response({"choices": [choice]})

    async def openai_responses(request):
        """OpenAI's Responses API. `chat_steps` entries are written in the
        Chat Completions shape and turned into Responses output items."""
        body = await request.json()
        seen.append({"path": request.path, "headers": dict(request.headers), "body": body})
        if body.get("model") == "gpt-must-think" and "reasoning" in body:
            return web.json_response({"error": {
                "message": "Unsupported value: 'reasoning.effort' does not support 'none'."}},
                status=400)
        if "tools" in body:
            step = chat_steps.pop(0) if chat_steps else {"content": "Done."}
            if "output" in step:  # already Responses-shaped
                return web.json_response({"status": "completed", **step})
            out = [{"type": "reasoning", "id": "rs_1", "summary": [],
                    "encrypted_content": "ENC1"}]
            if step.get("content"):
                out.append({"type": "message", "id": "msg_1", "role": "assistant",
                            "phase": "final_answer",
                            "content": [{"type": "output_text", "text": step["content"]}]})
            for tc in step.get("tool_calls") or []:
                out.append({"type": "function_call", "id": "fc_" + tc["id"],
                            "call_id": tc["id"], "name": tc["function"]["name"],
                            "arguments": tc["function"]["arguments"]})
            return web.json_response({"status": "completed", "output": out, "usage": {
                "input_tokens": 900, "output_tokens": 20,
                "input_tokens_details": {"cached_tokens": 800}}})
        schema_name = body["text"]["format"]["name"]
        content = {"ok": True} if schema_name == "probe" else EDIT_ANSWERS.get(schema_name, ANSWER)
        if schema_name in overrides:
            content = overrides[schema_name]
        if schema_name == "chat_step":
            content = _chat_step(body["text"]["format"]["schema"], chat_steps)
        text = content if isinstance(content, str) else json.dumps(content)
        return web.json_response({"status": "completed", "output": [
            {"type": "message", "role": "assistant",
             "content": [{"type": "output_text", "text": text}]}]})

    async def lmstudio_model(request):
        mid = request.match_info["mid"]
        caps = ["tool_use"] if mid.startswith("tooly") else []
        # A roomy window unless a test sets a small one (`overrides["_ctx"]`).
        out = {"id": mid, "loaded_context_length": overrides.get("_ctx", 65536),
               "capabilities": caps}
        if mid in ("eyes", "blind"):
            out["type"] = "vlm" if mid == "eyes" else "llm"
        return web.json_response(out)

    async def lmstudio_v1_models(request):
        # LM Studio 0.4's native list: each model's thinking options.
        return web.json_response({"models": [
            {"key": "hybrid", "type": "llm", "capabilities": {
                "reasoning": {"allowed_options": ["off", "on"], "default": "on"}}},
            {"key": "leveled", "type": "llm", "capabilities": {
                "reasoning": {"allowed_options": overrides.get(
                    "_leveled_options", ["off", "low", "medium", "high"]),
                              "default": "medium"}}},
            {"key": "plain", "type": "llm", "capabilities": {"vision": False}},
        ]})

    async def ollama_tags(request):
        return web.json_response({"models": [{"name": "qwen:9b"}]})

    async def ollama_chat(request):
        body = await request.json()
        seen.append({"path": request.path, "headers": dict(request.headers), "body": body})
        # Some models wrap JSON in a fence even with `format` set.
        fenced = "```json\n" + json.dumps(ANSWER) + "\n```"
        return web.json_response({"message": {"content": fenced}})

    async def ollama_show(request):
        # What the model was trained for (`overrides["_trained"]`).
        return web.json_response({"model_info": {
            "general.architecture": "qwen3",
            "qwen3.context_length": overrides.get("_trained", 131072)}})

    async def anthropic_model(request):
        return web.json_response({"id": request.match_info["mid"],
                                  "max_input_tokens": overrides.get("_claude_ctx", 1000000)})

    async def anthropic_models(request):
        return web.json_response({"data": [{"id": "claude-x"}]})

    async def anthropic_messages(request):
        body = await request.json()
        seen.append({"path": request.path, "headers": dict(request.headers), "body": body})
        if request.headers.get("x-api-key") != "sk-ant":
            return web.json_response({"error": {"message": "invalid x-api-key"}}, status=401)
        if str(body.get("model")).startswith(("claude-strict", "claude-opus-5-5")):
            # The newest models: no sampling settings, no forced tool choice.
            if "temperature" in body:
                return web.json_response({"error": {
                    "message": "temperature is deprecated for this model."}}, status=400)
            if (body.get("tool_choice") or {}).get("type") in ("tool", "any"):
                return web.json_response({"error": {
                    "message": "tool_choice: forced tool use is not supported."}}, status=400)
            if body.get("tool_choice") == {"type": "auto"}:
                return web.json_response({"content": [
                    {"type": "text", "text": "```json\n" + json.dumps(ANSWER) + "\n```"}]})
        if any(t.get("name") == "search" for t in body.get("tools") or []):
            return web.json_response({
                "content": [{"type": "text", "text": "Hi from Claude."}],
                "usage": {"input_tokens": 50, "cache_read_input_tokens": 4000,
                          "cache_creation_input_tokens": 0, "output_tokens": 9}})
        return web.json_response({"content": [
            {"type": "text", "text": "Here you go"},
            {"type": "tool_use", "name": "submit", "input": ANSWER},
        ]})

    app = web.Application()
    app.router.add_get("/v1/models", openai_models)
    app.router.add_post("/v1/chat/completions", openai_chat)
    app.router.add_post("/v1/responses", openai_responses)
    app.router.add_get("/api/v0/models/{mid}", lmstudio_model)
    app.router.add_get("/api/v1/models", lmstudio_v1_models)
    app.router.add_get("/api/tags", ollama_tags)
    app.router.add_post("/api/chat", ollama_chat)
    app.router.add_post("/api/show", ollama_show)
    app.router.add_get("/anthropic/v1/models", anthropic_models)
    app.router.add_get("/anthropic/v1/models/{mid}", anthropic_model)
    app.router.add_post("/anthropic/v1/messages", anthropic_messages)
    server = await aiohttp_server(app)
    server.seen = seen
    server.chat_steps = chat_steps
    server.overrides = overrides
    return server

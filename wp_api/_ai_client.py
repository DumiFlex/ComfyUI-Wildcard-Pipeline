"""Talk to the model the user configured. Three wire formats cover them all.

- ``anthropic``: Claude's Messages API. Structured output is a forced tool
  call (``tool_choice`` names our one tool). The newest Claude models refuse a
  forced choice and any sampling setting, so ``claude_body`` fits each request
  to the model (see there).
- ``openai``: Chat Completions with ``response_format: json_schema``. OpenAI,
  LM Studio, llama.cpp's ``llama-server``, vLLM, OpenRouter and most other
  local servers speak it.
- ``ollama``: Ollama's native ``/api/chat``. Its ``format`` takes a JSON
  schema, and it is the only route that honours ``keep_alive``, which is how
  the model leaves the GPU to ComfyUI after a short idle.

THREAT MODEL
------------
ComfyUI has no authentication, so whoever can reach its port can call these
routes. What that person can and cannot do:

  Read the key — no. The key lives in `ai.json` (or the environment) and no
  route returns it. Responses carry the model's answer and short error
  messages only; an upstream error body is never echoed in full.

  Choose the URL per request — no. Requests take a task and its inputs; the
  address comes from the saved config. Changing the saved address is a
  Settings action, which on an open ComfyUI is reachable by the same people
  who can already queue arbitrary workflows on it.

  Have the key sent to their own server — no. A key is bound to the origin
  it was saved for (engine/ai/config.py) and sent nowhere else, so changing
  the address stops the key being sent; redirects are never followed. The
  `/wp/api/ai/*` routes also refuse cross-site requests, `Origin: null`,
  DNS-rebinding hosts and non-JSON bodies (wp_api/_ai_guard.py), whatever
  ComfyUI's own flags are.

  Spend the user's credits — yes, while the feature is enabled. That is the
  cost of the feature on an exposed ComfyUI, and why it is off by default and
  the Settings page says so. A semaphore caps concurrent calls at two, and
  inputs are size-capped, so it can't be turned into a firehose.

  Exhaust memory with a huge upstream reply — no. Bodies are read up to
  `_MAX_BODY` and refused beyond it.

Proxy handling: requests to loopback hosts ignore HTTP(S)_PROXY (a proxy
can't reach the user's own 127.0.0.1); requests elsewhere honour it, so
users behind a corporate proxy can still reach a cloud provider.
"""
from __future__ import annotations

import asyncio
import contextlib
import contextvars
import ipaddress
import json
import re
import socket
import time
import urllib.parse
from collections.abc import Iterator
from typing import Any

import aiohttp
from aiohttp.abc import AbstractResolver

from engine.ai import addresses, budget
from wp_api import _ai_debug, _ai_progress

_MAX_BODY = 4 * 1024 * 1024
_LIST_TIMEOUT = aiohttp.ClientTimeout(total=15)
#: Local models on a busy GPU can take minutes for a long list.
_COMPLETE_TIMEOUT = aiohttp.ClientTimeout(total=300, sock_connect=10)
_ANTHROPIC_VERSION = "2023-06-01"
_TOOL_NAME = "submit"

#: Model calls running now (`call_slot`).
_running = 0
#: Most requests at once a server is sent, whatever it says it can take.
MAX_PARALLEL = 8
#: On Automatic: the most sent to a local server, and to a cloud one (which
#: never says; more runs into rate limits on small plans).
AUTO_PARALLEL = 4
CLOUD_PARALLEL = 3
#: Context one pack item needs. Servers that share their window between
#: requests (llama.cpp's unified KV, LM Studio) get no more than fit in it.
PARALLEL_ROOM = 8192


def running() -> int:
    """How many model calls are running now."""
    return _running


@contextlib.contextmanager
def call_slot(cfg: dict[str, Any]) -> Iterator[None]:
    """One model call's place. A server takes as many as it answers at once
    (`parallel_limit`), plus one so a chat still works during a pack build,
    and never fewer than two; past that the call is refused."""
    global _running
    most = max(2, _known_parallel(cfg) + 1)
    if _running >= most:
        raise AIError(f"the assistant is already busy with {_running} requests", status=429)
    _running += 1
    try:
        yield
    finally:
        _running -= 1

#: Claude models that answer 400 to `temperature` (removed, or only the
#: default allowed) and models that answer 400 to a forced `tool_choice`
#: (`tool` / `any`). Models not listed here are fitted after their first 400
#: (`claude_send`), which is remembered per address + model.
_CLAUDE_NO_SAMPLING = re.compile(
    r"claude-(?:fable|mythos|opus-5|opus-4-[78]|sonnet-5|haiku-5)", re.I)
_CLAUDE_NO_FORCED_TOOL = re.compile(
    r"claude-(?:fable-5-1|mythos-5-1|opus-5-5|sonnet-5-5|haiku-5-5)", re.I)
_CLAUDE_DROPPED: dict[tuple[str, str], set[str]] = {}


class AIError(Exception):
    """Anything that stopped a model call. `message` is shown to the user."""

    def __init__(self, message: str, *, status: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status = status
        #: The model server's own HTTP status, when it answered one.
        self.upstream: int | None = None
        #: What the server answered with that status (for the debug log).
        self.body: Any = None


def _is_loopback(url: str) -> bool:
    host = (urllib.parse.urlsplit(url).hostname or "").lower()
    if host == "localhost":
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


def require_allowed(base_url: str) -> None:
    """Raise unless the machine's owner approved this server address
    (`engine/ai/addresses.py`). Every request to a saved address asks first."""
    why = addresses.refusal(base_url)
    if why:
        raise AIError(why, status=400)


class _Resolver(AbstractResolver):
    """The default resolver, minus link-local and metadata answers, so an
    approved name can't be pointed at one."""

    def __init__(self) -> None:
        self._inner = aiohttp.ThreadedResolver()

    async def resolve(self, host: str, port: int = 0,
                      family: socket.AddressFamily = socket.AF_INET) -> list[Any]:
        found = await self._inner.resolve(host, port, family)
        ok = [r for r in found if not addresses.forbidden_ip(str(r["host"]))]
        if not ok:
            raise OSError(f"{host} leads to a link-local or metadata address")
        return ok

    async def close(self) -> None:
        await self._inner.close()


def _session(url: str, timeout: aiohttp.ClientTimeout) -> aiohttp.ClientSession:
    """A session for one address, which the caller has checked."""
    return aiohttp.ClientSession(timeout=timeout, trust_env=not _is_loopback(url),
                                 connector=aiohttp.TCPConnector(resolver=_Resolver()))


def _headers(cfg: dict[str, Any]) -> dict[str, str]:
    key = cfg.get("api_key") or ""
    if cfg["api"] == "anthropic":
        h = {"anthropic-version": _ANTHROPIC_VERSION, "content-type": "application/json"}
        if key:
            h["x-api-key"] = key
        return h
    h = {"content-type": "application/json"}
    if key:
        h["authorization"] = f"Bearer {key}"
    return h


def _url(cfg: dict[str, Any], path: str) -> str:
    base = cfg["base_url"].rstrip("/")
    if cfg["api"] == "anthropic" and not base.endswith("/v1"):
        base += "/v1"
    return base + path


async def _read_json(resp: aiohttp.ClientResponse) -> Any:
    chunks: list[bytes] = []
    total = 0
    async for chunk in resp.content.iter_chunked(64 * 1024):
        total += len(chunk)
        if total > _MAX_BODY:
            raise AIError("the model's reply was too large")
        chunks.append(chunk)
    raw = b"".join(chunks)
    try:
        return json.loads(raw.decode("utf-8", errors="replace"))
    except ValueError as e:
        raise AIError("the server didn't answer with JSON. Is the address right?") from e


def _model_key(cfg: dict[str, Any]) -> tuple[str, str]:
    return (str(cfg.get("base_url")), str(cfg.get("model")))


def claude_body(cfg: dict[str, Any], body: dict[str, Any], *,
                forced_tool: str | None = None) -> dict[str, Any]:
    """`body` as this Claude model accepts it: no `temperature` where it is
    refused, and `forced_tool` asked for in words with `tool_choice: auto`
    where a forced choice is refused (the answer then may come as text,
    which the callers parse as JSON)."""
    model = str(cfg.get("model") or "")
    dropped = _CLAUDE_DROPPED.get(_model_key(cfg), set())
    out = dict(body)
    if "temperature" in dropped or _CLAUDE_NO_SAMPLING.search(model):
        out.pop("temperature", None)
    if "output_config" in dropped:
        # An older model without the effort setting: its default.
        out.pop("output_config", None)
    if forced_tool:
        if "tool_choice" in dropped or _CLAUDE_NO_FORCED_TOOL.search(model):
            out["tool_choice"] = {"type": "auto"}
            ask = (f"Always answer by calling the {forced_tool} tool once, "
                   "never with plain text.")
            system = out.get("system")
            # After the cached block, so the cached prefix stays the same.
            out["system"] = ([*system, {"type": "text", "text": ask}]
                             if isinstance(system, list)
                             else f"{system or ''}\n\n{ask}".strip())
        else:
            out["tool_choice"] = {"type": "tool", "name": forced_tool}
    return out


def claude_refused(e: AIError) -> str | None:
    """The request field a Claude 400 complains about, when it is one
    `claude_body` can leave out."""
    if not e.message.startswith("the server answered 400"):
        return None
    m = e.message.lower()
    if "tool_choice" in m:
        return "tool_choice"
    if re.search(r"effort|output_config", m):
        return "output_config"
    if re.search(r"temperature|top_p|top_k|sampling", m):
        return "temperature"
    return None


async def claude_send(cfg: dict[str, Any], body: dict[str, Any], send: Any, *,
                      forced_tool: str | None = None) -> Any:
    """`send(body)` with the body fitted to the model. A 400 naming a field
    we can leave out is asked again without it, and remembered."""
    key = _model_key(cfg)
    while True:
        try:
            return await send(claude_body(cfg, body, forced_tool=forced_tool))
        except AIError as e:
            field = claude_refused(e)
            dropped = _CLAUDE_DROPPED.setdefault(key, set())
            if not field or field in dropped:
                raise
            dropped.add(field)


def _upstream_error(status: int, body: Any) -> AIError:
    """A short, user-facing message for a non-2xx reply."""
    detail = ""
    if isinstance(body, dict):
        err = body.get("error")
        if isinstance(err, dict):
            detail = str(err.get("message") or "")
        elif isinstance(err, str):
            detail = err
        elif isinstance(body.get("message"), str):
            detail = body["message"]
    detail = detail.strip().replace("\n", " ")[:240]
    if status in (401, 403):
        msg = "the server refused the API key"
    elif status == 404:
        msg = "not found. Check the address and the model name"
    elif status == 429:
        msg = "the provider is rate-limiting or out of credit"
    else:
        msg = f"the server answered {status}"
    err = AIError(f"{msg}{': ' + detail if detail else ''}")
    err.upstream = status
    err.body = body
    return err


#: A streamed answer may take as long as it likes while it keeps sending;
#: it fails only after this long with nothing arriving (a large prompt on a
#: local GPU can take minutes before the first token).
STREAM_IDLE_S = 180
_STREAM_TIMEOUT = aiohttp.ClientTimeout(total=None, sock_connect=10, sock_read=STREAM_IDLE_S)
_MAX_STREAM = 16 * 1024 * 1024


async def stream_request(
    cfg: dict[str, Any], path: str, *, body: dict[str, Any],
    on_obj: Any,
) -> Any:
    """POST with streaming on. Each server-sent event (`data: {…}`) or JSON
    line is parsed and passed to `on_obj` (awaited). Returns None after a
    stream, or the parsed body when the server answered with plain JSON
    instead (it ignored `stream`). Raises AIError like `_request`; the
    status is on the error for the caller's fallback."""
    require_allowed(cfg["base_url"])
    url = _url(cfg, path)
    try:
        async with _session(url, _STREAM_TIMEOUT) as s:
            async with s.post(url, json=body, headers=_headers(cfg),
                              allow_redirects=False) as resp:
                if 300 <= resp.status < 400:
                    where = resp.headers.get("Location", "")[:200]
                    raise AIError(f"the server redirected to {where or 'another address'}. "
                                  "Use that address in Settings instead.")
                ctype = resp.headers.get("Content-Type", "").split(";")[0].strip().lower()
                if resp.status >= 400:
                    try:
                        data = await _read_json(resp)
                    except AIError:
                        data = None
                    err = _upstream_error(resp.status, data)
                    err.upstream = resp.status
                    raise err
                if ctype == "application/json":
                    return await _read_json(resp)
                total = 0
                buf = b""
                async for chunk in resp.content.iter_any():
                    total += len(chunk)
                    if total > _MAX_STREAM:
                        raise AIError("the model's reply was too large")
                    buf += chunk
                    while b"\n" in buf:
                        line, buf = buf.split(b"\n", 1)
                        await _stream_line(line, on_obj)
                if buf.strip():
                    await _stream_line(buf, on_obj)
                return None
    except AIError:
        raise
    except asyncio.TimeoutError as e:
        raise AIError(f"the model sent nothing for {STREAM_IDLE_S} seconds", status=504) from e
    except aiohttp.ClientConnectorError as e:
        raise AIError(
            f"couldn't connect to {urllib.parse.urlsplit(url).netloc}. "
            "Is the server running?",
        ) from e
    except aiohttp.ClientError as e:
        raise AIError(f"connection failed: {type(e).__name__}") from e


async def _stream_line(raw: bytes, on_obj: Any) -> None:
    line = raw.decode("utf-8", errors="replace").strip()
    if not line or line.startswith((":", "event:", "id:", "retry:")):
        return
    if line.startswith("data:"):
        line = line[5:].strip()
    if line == "[DONE]":
        return
    try:
        obj = json.loads(line)
    except ValueError:
        return
    if isinstance(obj, dict):
        await on_obj(obj)


async def _request(
    cfg: dict[str, Any], method: str, path: str, *,
    body: dict[str, Any] | None = None, timeout: aiohttp.ClientTimeout,
) -> Any:
    if method == "POST" and _ai_debug.records(path):
        started = time.monotonic()
        try:
            data = await _send(cfg, method, path, body=body, timeout=timeout)
        except AIError as e:
            _ai_debug.record_call(cfg, path, body=body, started=started, error=e,
                                  response=getattr(e, "body", None))
            raise
        _ai_debug.record_call(cfg, path, body=body, started=started, response=data)
        return data
    return await _send(cfg, method, path, body=body, timeout=timeout)


async def _send(
    cfg: dict[str, Any], method: str, path: str, *,
    body: dict[str, Any] | None, timeout: aiohttp.ClientTimeout,
) -> Any:
    require_allowed(cfg["base_url"])
    url = _url(cfg, path)
    try:
        async with _session(url, timeout) as s:
            # Never follow a redirect: aiohttp drops `Authorization` on one
            # but keeps Claude's `x-api-key`, and the key belongs to this
            # address only.
            async with s.request(method, url, json=body, headers=_headers(cfg),
                                 allow_redirects=False) as resp:
                if 300 <= resp.status < 400:
                    where = resp.headers.get("Location", "")[:200]
                    raise AIError(f"the server redirected to {where or 'another address'}. "
                                  "Use that address in Settings instead.")
                data = await _read_json(resp)
                if resp.status >= 400:
                    raise _upstream_error(resp.status, data)
                return data
    except AIError:
        raise
    except asyncio.TimeoutError as e:
        raise AIError("the model took too long to answer", status=504) from e
    except aiohttp.ClientConnectorError as e:
        raise AIError(
            f"couldn't connect to {urllib.parse.urlsplit(url).netloc}. "
            "Is the server running?",
        ) from e
    except aiohttp.ClientError as e:
        raise AIError(f"connection failed: {type(e).__name__}") from e


def _require_model(cfg: dict[str, Any]) -> None:
    if not cfg.get("base_url"):
        raise AIError("set a server address in Settings › AI assistant", status=400)
    if not cfg.get("model"):
        raise AIError("pick a model in Settings › AI assistant", status=400)


async def list_models(cfg: dict[str, Any]) -> list[str]:
    if not cfg.get("base_url"):
        raise AIError("set a server address first", status=400)
    if cfg["api"] == "ollama":
        data = await _request(cfg, "GET", "/api/tags", timeout=_LIST_TIMEOUT)
        items = data.get("models") if isinstance(data, dict) else None
        names = [m.get("name") for m in items or [] if isinstance(m, dict)]
    else:
        data = await _request(cfg, "GET", "/models", timeout=_LIST_TIMEOUT)
        items = data.get("data") if isinstance(data, dict) else None
        names = [m.get("id") for m in items or [] if isinstance(m, dict)]
    return sorted({n for n in names if isinstance(n, str) and n})


#: Words a server uses for a model that is in memory now.
_LOADED_WORDS = {"loaded", "running", "ready", "active"}


def entry_loaded(entry: Any) -> bool | None:
    """Whether one model-list entry says its model is loaded: llama.cpp's
    router (`status: {value: "loaded"}`), LM Studio (`state: "loaded"`),
    a model launcher's status list (`loaded: true` or `status: "loaded"`).
    None when the entry doesn't say."""
    if not isinstance(entry, dict):
        return None
    if isinstance(entry.get("loaded"), bool):
        return entry["loaded"]
    for key in ("status", "state"):
        v = entry.get(key)
        if isinstance(v, dict):
            v = v.get("value") if isinstance(v.get("value"), str) else v.get("state")
        if isinstance(v, str) and v:
            return v.lower() in _LOADED_WORDS
    inst = entry.get("loaded_instances")
    if isinstance(inst, list):
        return bool(inst)
    return None


def _loaded_from(items: Any, key: str = "id") -> list[str] | None:
    """The loaded models a list says, or None when no entry says either way."""
    said = False
    out: list[str] = []
    for m in items or []:
        state = entry_loaded(m)
        if state is None:
            continue
        said = True
        name = m.get(key) or m.get("id") or m.get("model") or m.get("key") or m.get("name")
        if state and isinstance(name, str) and name:
            out.append(name)
    return sorted(set(out)) if said else None


def _status_list(data: Any) -> list[str] | None:
    """A launcher's own summary, when it gives one: `loaded_model_ids`
    (the models in memory), or `backend_available: false` (nothing is
    running, so nothing is loaded, whatever the entries say)."""
    if not isinstance(data, dict):
        return None
    ids = data.get("loaded_model_ids")
    if isinstance(ids, list):
        return sorted({i for i in ids if isinstance(i, str) and i})
    if data.get("backend_available") is False:
        return []
    return None


async def loaded_models(cfg: dict[str, Any]) -> list[str] | None:
    """The models a local server has in memory now, for the model list's
    green dot; None when it can't say (cloud providers, older servers).
    Ollama: `/api/ps`. Others: a model launcher's `/v1/model-status`
    (a proxy in front of llama.cpp), else the model list's own status
    (llama.cpp's router, LM Studio's `/api/v0/models`)."""
    if not cfg.get("local") or not cfg.get("base_url"):
        return None
    if cfg["api"] == "ollama":
        try:
            data = await _request(cfg, "GET", "/api/ps", timeout=_LIST_TIMEOUT)
        except AIError:
            return None
        items = data.get("models") if isinstance(data, dict) else None
        if not isinstance(items, list):
            return None
        return sorted({str(m.get("name") or m.get("model")) for m in items
                       if isinstance(m, dict) and (m.get("name") or m.get("model"))})
    root = {**cfg, "base_url": re.sub(r"/v1$", "", str(cfg["base_url"]).rstrip("/"))}
    for c, path in ((cfg, "/model-status"), (cfg, "/models"), (root, "/api/v0/models")):
        try:
            data = await _request(c, "GET", path, timeout=_LIST_TIMEOUT)
        except AIError:
            continue
        found = _status_list(data)
        if found is None:
            items = data.get("data") if isinstance(data, dict) else data
            found = _loaded_from(items if isinstance(items, list) else None)
        if found is not None:
            return found
    return None


_FENCE = re.compile(r"^\s*```(?:json)?\s*(.*?)\s*```\s*$", re.DOTALL)
_THINK = re.compile(r"<think>.*?</think>", re.DOTALL | re.IGNORECASE)
_TRAILING_COMMA = re.compile(r",(\s*[}\]])")


def claude_text(blocks: Any) -> str:
    return "\n".join(str(b.get("text") or "") for b in blocks or []
                     if isinstance(b, dict) and b.get("type") == "text")


def strip_think(text: str) -> str:
    """The answer without a reasoning block. Qwen-style templates open
    <think> in the prompt, so only "</think>" comes back; an answer cut off
    while thinking has only "<think>"."""
    text = _THINK.sub("", text)
    low = text.lower()
    if "</think>" in low:
        text = text[low.rindex("</think>") + len("</think>"):]
    elif "<think>" in low:
        text = text[:low.index("<think>")]
    return text.strip()


def repair_json(text: str) -> Any:
    """Common breakage in a local model's JSON, fixed: trailing commas, and
    an answer that stops mid-way (cut back to the last complete value, then
    the open arrays and objects are closed). Raises ValueError when it still
    isn't JSON."""
    start = text.find("{")
    if start == -1:
        raise ValueError("no object")
    text = text[start:]
    # Each open container: [closer, expecting_key] (expecting_key only
    # matters for objects).
    stack: list[list[Any]] = []
    in_str = esc = False
    str_is_key = False
    safe: tuple[int, list[str]] | None = None  # (cut position, closers)

    def mark(pos: int) -> None:
        nonlocal safe
        safe = (pos, [f[0] for f in stack])

    for i, ch in enumerate(text):
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
                if not str_is_key:
                    mark(i + 1)
            continue
        if ch == '"':
            in_str = True
            str_is_key = bool(stack) and stack[-1][0] == "}" and stack[-1][1]
        elif ch in "{[":
            stack.append(["}" if ch == "{" else "]", ch == "{"])
        elif ch in "}]":
            if not stack:
                break
            stack.pop()
            if not stack:
                return json.loads(_TRAILING_COMMA.sub(r"\1", text[:i + 1]))
            mark(i + 1)
        elif ch == ":" and stack:
            stack[-1][1] = False
        elif ch == "," and stack:
            if stack[-1][0] == "}":
                stack[-1][1] = True
            mark(i)
    if safe is None:
        raise ValueError("nothing complete")
    pos, closers = safe
    return json.loads(_TRAILING_COMMA.sub(r"\1", text[:pos].rstrip().rstrip(","))
                      + "".join(reversed(closers)))


#: Set on an answer repaired after the server cut it off at its limit.
CUT_OFF = "_cut_off"
CUT_OFF_MESSAGE = ("the model's answer was cut off at its output limit. Ask for less, or "
                   "raise the context size in Settings › AI assistant.")


def _parse_text_json(text: Any, *, cut_off: bool = False) -> Any:
    """The JSON in a model's text answer. Models that ignore the schema wrap
    it in a code fence or chat around it; reasoning models put a <think>
    block first; a small model may leave a trailing comma or stop mid-way.
    `cut_off` says the server stopped the answer at its token limit."""
    if not isinstance(text, str) or not text.strip():
        raise AIError("the model's answer was cut off before it wrote anything: give it a "
                      "larger context or output limit" if cut_off
                      else "the model returned an empty answer")
    text = strip_think(text)
    m = _FENCE.match(text)
    if m:
        text = m.group(1)
    try:
        return json.loads(text)
    except ValueError:
        pass
    # The outermost {...} in a chatty answer.
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        try:
            return json.loads(text[start:end + 1])
        except ValueError:
            pass
    try:
        fixed = repair_json(text)
    except ValueError:
        pass
    else:
        if cut_off and isinstance(fixed, dict):
            # What came before the cut, marked so a caller that can't use
            # a partial answer can say why.
            fixed[CUT_OFF] = True
        return fixed
    if cut_off:
        raise AIError(CUT_OFF_MESSAGE)
    raise AIError("the model's answer wasn't valid JSON. A larger model may do better.")


def _anthropic_messages(
    history: list[tuple[str, Any]], user: str, images: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """Earlier answers go back as the tool calls they were, each followed by
    its tool result, which is how the Messages API expects a forced tool
    conversation to continue. Images go with the last request, before its
    text (Claude reads them best that way)."""
    messages: list[dict[str, Any]] = []
    pending: str | None = None
    for i, (asked, answer) in enumerate(history):
        content: list[dict[str, Any]] = []
        if pending:
            content.append({"type": "tool_result", "tool_use_id": pending, "content": "Shown."})
        content.append({"type": "text", "text": asked})
        messages.append({"role": "user", "content": content})
        pending = f"toolu_wp{i}"
        messages.append({"role": "assistant", "content": [{
            "type": "tool_use", "id": pending, "name": _TOOL_NAME, "input": answer,
        }]})
    pics = [{"type": "image", "source": {"type": "base64", "media_type": im["media_type"],
                                         "data": im["data"]}} for im in images or []]
    if pending is None:
        messages.append({"role": "user", "content": [*pics, {"type": "text", "text": user}]
                         if pics else user})
    else:
        messages.append({"role": "user", "content": [
            {"type": "tool_result", "tool_use_id": pending, "content": "Shown."},
            *pics, {"type": "text", "text": user},
        ]})
    return messages


def _chat_messages(
    system: str, history: list[tuple[str, Any]], user: str,
    images: list[dict[str, Any]] | None = None, api: str = "openai",
) -> list[dict[str, Any]]:
    messages: list[dict[str, Any]] = [{"role": "system", "content": system}]
    for asked, answer in history:
        messages.append({"role": "user", "content": asked})
        messages.append({"role": "assistant", "content": json.dumps(answer, ensure_ascii=False)})
    if not images:
        messages.append({"role": "user", "content": user})
    elif api == "ollama":
        messages.append({"role": "user", "content": user,
                         "images": [im["data"] for im in images]})
    else:
        messages.append({"role": "user", "content": [
            {"type": "text", "text": user},
            *({"type": "image_url",
               "image_url": {"url": f"data:{im['media_type']};base64,{im['data']}"}}
              for im in images)]})
    return messages


def sampling_fields(cfg: dict[str, Any]) -> dict[str, Any]:
    """The user's optional samplers (`config.SAMPLING`) as this server's
    request takes them: OpenAI-compatible body fields (OpenRouter spells
    the repeat penalty `repetition_penalty`) or, for Ollama, `options`
    entries. Claude and OpenAI's own API get none: their newest models
    refuse samplers."""
    got = cfg.get("sampling")
    if not isinstance(got, dict) or not got or cfg.get("api") == "anthropic" \
            or _official_openai(cfg):
        return {}
    out = dict(got)
    if cfg.get("provider") == "openrouter" and "repeat_penalty" in out:
        out["repetition_penalty"] = out.pop("repeat_penalty")
    return out


def _official_openai(cfg: dict[str, Any]) -> bool:
    """OpenAI's own API, which gets the Responses API (as `_ai_chat.uses_responses`)."""
    if cfg.get("api") != "openai" or cfg.get("local"):
        return False
    host = (urllib.parse.urlsplit(str(cfg.get("base_url") or "")).hostname or "").lower()
    return cfg.get("provider") == "openai" or host == "api.openai.com"


async def _answer(cfg: dict[str, Any], path: str, body: dict[str, Any], kind: str,
                  meter: Any = None) -> Any:
    """`complete_json`'s request. Streamed when the browser is watching its
    progress (`_ai_progress`), so it can say whether the model is reading
    the prompt, thinking or writing; a plain request otherwise. `meter`
    (`_meter`) sees the stream as it comes."""
    if not _ai_progress.active():
        return await _request(cfg, "POST", path, timeout=_COMPLETE_TIMEOUT, body=body)
    from wp_api import _ai_chat  # imports this module
    _ai_progress.call_started()
    data = await _ai_chat._post(cfg, path, body, kind=kind, emit=_ai_progress.on_event,
                                show=True, meter=meter or _meter(0))
    _ai_progress.call_finished(data)
    return data


def _early(data: Any) -> bool:
    """A streamed answer that stopped before its end marker."""
    return isinstance(data, dict) and bool(data.get("_early"))


async def _responses_json(
    cfg: dict[str, Any], *, system: str, user: str, schema: dict[str, Any],
    schema_name: str, history: list[tuple[str, Any]],
    images: list[dict[str, Any]] | None = None,
) -> Any:
    """`complete_json` on OpenAI's Responses API: the schema as `text.format`,
    nothing stored on OpenAI's side, no temperature (reasoning models refuse
    it). Images go with the last request as `input_image` parts."""
    items: list[dict[str, Any]] = []
    for asked, answer in history:
        items.append({"role": "user", "content": asked})
        items.append({"role": "assistant", "content": json.dumps(answer, ensure_ascii=False)})
    items.append({"role": "user", "content": [
        {"type": "input_text", "text": user},
        *({"type": "input_image",
           "image_url": f"data:{im['media_type']};base64,{im['data']}"} for im in images)]}
        if images else {"role": "user", "content": user})
    data = await _answer(cfg, "/responses", kind="responses", body={
        "model": cfg["model"],
        "instructions": system,
        "input": items,
        "store": False,
        "text": {"format": {"type": "json_schema", "name": schema_name, "schema": schema,
                            "strict": True}},
    })
    if not isinstance(data, dict):
        raise AIError("the model didn't return an answer")
    details = data.get("incomplete_details") if isinstance(data.get("incomplete_details"),
                                                           dict) else {}
    texts: list[str] = []
    for it in data.get("output") or []:
        if not isinstance(it, dict) or it.get("type") != "message":
            continue
        for c in it.get("content") or []:
            if isinstance(c, dict) and c.get("type") == "refusal":
                raise AIError("the model declined this request", status=422)
            if isinstance(c, dict) and c.get("type") == "output_text":
                texts.append(str(c.get("text") or ""))
    if details.get("reason") == "content_filter":
        raise AIError("the model declined this request", status=422)
    return _parse_text_json("".join(texts),
                            cut_off=details.get("reason") == "max_output_tokens" or _early(data))


#: What the model thought on this request's last `complete_json` (its
#: reasoning field, or the <think> part of the text), for the Pack builder's
#: "Thinking". Per request: every aiohttp handler runs in its own task.
_THOUGHT: contextvars.ContextVar[str] = contextvars.ContextVar("wp_ai_thought", default="")


def last_thinking() -> str:
    return _THOUGHT.get()


#: Reasoning kept per JSON answer (the plan's Thinking, the trace's "Its
#: reasoning"): a high effort writes tens of thousands of characters, and
#: the start is where the model lays the plan out.
MAX_KEPT_THINKING = 200_000


def _keep_thinking(text: Any, reasoning: Any = "") -> None:
    from wp_api import _ai_chat  # imports this module
    thought = _ai_chat.thinking_text(text, reasoning, MAX_KEPT_THINKING)
    _THOUGHT.set(thought)
    _ai_progress.reasoning(thought)


#: The output limit for an answer that may think first: a `quick` answer's
#: own limit is only used once its reasoning is off.
THINKING_MAX_TOKENS = 8192
#: Output limit of a JSON answer while thinking the user turned on runs:
#: the reasoning comes out of it too. At most half the context window.
THINKING_ROOM = 32768
#: An answer that was all reasoning, even after asking without.
THOUGHT_OUT_MESSAGE = ("the model spent its whole output limit thinking and never wrote "
                       "the answer: set Thinking lower for this model in Settings › AI "
                       "assistant, or give it a larger output limit")


def thinking_room(cfg: dict[str, Any]) -> int:
    """`THINKING_ROOM`, kept to half the context window the user set."""
    try:
        window = int(cfg.get("context_max") or 0)
    except (TypeError, ValueError):
        window = 0
    return min(THINKING_ROOM, window // 2) if window > 0 else THINKING_ROOM


#: Reasoning a `quick` answer may write before its answer starts (about 4k
#: tokens): past it the stream is stopped and asked again without. A 9B on
#: LM Studio thought 7,368 tokens over 3 minutes for 3 wildcard options
#: with Thinking on Auto (2026-10-23).
QUICK_THINK_CHARS = 16000


class _Overthought(Exception):
    """Raised from the stream meter: a `quick` answer is still thinking."""


def _meter(limit: int) -> Any:
    """The `_ai_chat._post` meter: counts the reasoning for the working line
    and stops a stream that thought past `limit` characters without
    starting its answer (0: count only)."""
    def meter(reasoning: int, text: str) -> None:
        low = text.lower()
        if "<think>" in low and "</think>" not in low:
            reasoning = max(reasoning, len(text))
        _ai_progress.thought(reasoning)
        if limit and reasoning > limit and not strip_think(text).strip():
            raise _Overthought
    return meter


#: The JSON answers that are plans: they may think first (`complete_json`'s
#: `think`). A forced Claude tool and a JSON call switched off for good
#: never thought, so every plan was written without reasoning.
PLAN_SCHEMAS = frozenset({"pack_graph", "pack_plan", "pack_graph_change", "pack_change"})
#: Output limit of a Claude plan that thinks: the reasoning comes out of it.
CLAUDE_THINKING_TOKENS = 32000
_EFFORTS = ("low", "medium", "high", "xhigh", "max")
#: Schema keywords Claude's structured outputs refuse; the plan's own
#: checks still hold the answer to them.
_UNSTRUCTURED = frozenset({"minLength", "maxLength", "maxItems", "minimum", "maximum",
                           "exclusiveMinimum", "exclusiveMaximum", "multipleOf",
                           "minProperties", "maxProperties"})
_NOT_TAKEN = object()


def structured_schema(schema: Any) -> Any:
    """`schema` as Claude's structured outputs take it: no length or range
    keywords, `minItems` only 0 or 1, and every object closed."""
    if isinstance(schema, list):
        return [structured_schema(x) for x in schema]
    if not isinstance(schema, dict):
        return schema
    out: dict[str, Any] = {}
    for k, v in schema.items():
        if k in _UNSTRUCTURED:
            continue
        if k == "minItems":
            if isinstance(v, int) and v > 1:
                v = 1
        elif k in ("properties", "$defs", "definitions") and isinstance(v, dict):
            v = {name: structured_schema(sub) for name, sub in v.items()}
        else:
            v = structured_schema(v)
        out[k] = v
    if out.get("type") == "object" and "properties" in out:
        out["additionalProperties"] = False
    return out


async def _claude_thinking_json(
    cfg: dict[str, Any], send: Any, *, system: str, schema: dict[str, Any],
    max_tokens: int, messages: list[dict[str, Any]],
) -> Any:
    """A plan on Claude with adaptive thinking and the schema as structured
    output (`output_config.format`). No temperature: thinking refuses one.
    `_NOT_TAKEN` when the model refuses either (an older model): it is
    remembered, and the caller asks with the forced tool."""
    output: dict[str, Any] = {"format": {"type": "json_schema",
                                         "schema": structured_schema(schema)}}
    level = str(cfg.get("thinking") or "")
    if level in _EFFORTS:
        output["effort"] = level
    body = {
        "model": cfg["model"],
        "max_tokens": max(max_tokens, CLAUDE_THINKING_TOKENS),
        "system": system,
        "messages": messages,
        "thinking": {"type": "adaptive"},
        "output_config": output,
    }
    try:
        data = await send(body)
    except AIError as e:
        if not str(e.message).startswith("the server answered 400"):
            raise
        _CLAUDE_DROPPED.setdefault(_model_key(cfg), set()).add("structured")
        return _NOT_TAKEN
    blocks = data.get("content") if isinstance(data, dict) else None
    _keep_thinking("", "\n\n".join(
        str(b.get("thinking") or "") for b in blocks or []
        if isinstance(b, dict) and b.get("type") == "thinking"))
    if isinstance(data, dict) and data.get("stop_reason") == "refusal":
        raise AIError("the model declined this request", status=422)
    text = claude_text(blocks)
    cut = isinstance(data, dict) and (data.get("stop_reason") == "max_tokens" or _early(data))
    if cut and not text.strip():
        raise AIError(THOUGHT_OUT_MESSAGE)
    return _parse_text_json(text, cut_off=cut)


#: What kept repeating in the last streamed call of this task ("text",
#: "thinking" or "args"; "" for nothing) and the reply up to there, set by
#: `_ai_chat._post`.
_LOOPED: contextvars.ContextVar[tuple[str, str]] = contextvars.ContextVar(
    "wp_ai_looped", default=("", ""))
#: A model that repeated itself twice in a row.
LOOP_MESSAGE = ("the model kept repeating itself, so it was stopped. Try again, or pick "
                "another model")
#: Added to the request when it is asked again after a loop.
LOOP_NOTE = ("(Your last answer was stopped: it kept repeating itself. Write it again from the "
             "start, say each thing once, and end when it is done.)")


def looped() -> str:
    """What the last call was stopped for repeating, "" for nothing."""
    return _LOOPED.get()[0]


def before_loop() -> str:
    """The reply that call wrote, with one copy of what it repeated."""
    return _LOOPED.get()[1]


async def complete_json(
    cfg: dict[str, Any], *, system: str, user: str, schema: dict[str, Any],
    schema_name: str, temperature: float = 0.8, max_tokens: int = 8192,
    history: list[tuple[str, Any]] | None = None, num_ctx: int | None = None,
    images: list[dict[str, Any]] | None = None, partial: bool = False,
    quick: bool = False, think: bool | None = None,
) -> Any:
    """One request, one JSON object back, shaped by `schema` where supported.

    `history` holds earlier turns of the same conversation, oldest first, as
    (what was asked, the JSON the model answered). `user` is then the
    follow-up, and the model sees its own earlier answers. `images` are
    checked images (`_ai_images.clean`: ``{media_type, data}``) sent with
    the request; the caller decides whether the model can see them.

    `temperature` is the caller's old per-call hint and is no longer sent:
    the server's own sampling applies, or the user's Sampling settings
    (`sampling_fields`, which may hold a temperature).

    An answer the server cut off at its limit is an error, unless `partial`
    says the caller can use what came before the cut (marked `CUT_OFF`).

    `quick` marks a short answer that gains little from reasoning (the
    editor panels): on a local server with Thinking on Auto the server is
    asked to skip it, as Ollama always is, and a model that thinks anyway
    is stopped past `QUICK_THINK_CHARS` and asked again without.
    `max_tokens` is then the answer's own size; while reasoning may run the
    limit is at least `THINKING_MAX_TOKENS`.

    `think` lets the model reason before it answers (default: the plan
    calls, `PLAN_SCHEMAS`), unless Thinking is off: Claude through
    structured outputs with adaptive thinking instead of a forced tool
    (a forced tool never thinks), Ollama with `think` on, a local server
    with room to think and never switched off for good because one plan
    thought out (`_JSON_THINK_OFF` stays for the item and panel calls).
    """
    _THOUGHT.set("")
    thinks = (schema_name in PLAN_SCHEMAS if think is None else think) \
        and not quick and cfg.get("thinking") != "off"
    from wp_api import _ai_thinking  # imports this module
    cfg = await _ai_thinking.fitted(cfg)
    for again in (False, True):
        _LOOPED.set(("", ""))
        failed: AIError | None = None
        answer: Any = None
        try:
            answer = await _complete_json(
                cfg, system=system, user=f"{user}\n\n{LOOP_NOTE}" if again else user,
                schema=schema, schema_name=schema_name, temperature=temperature,
                max_tokens=max_tokens, history=history, num_ctx=num_ctx, images=images,
                quick=quick, think=thinks)
        except AIError as e:
            failed = e
        loop = looped()
        if not loop:
            if failed is not None:
                raise failed
            break
        # It was stopped for repeating itself: once more, unless the caller
        # can use what came before.
        if partial and isinstance(answer, dict):
            return answer
        if again:
            raise AIError(LOOP_MESSAGE)
        if loop == "thinking" and cfg.get("thinking") != "off":
            cfg, thinks = _ai_thinking.unfitted(cfg, "off"), False
            cfg = await _ai_thinking.fitted(cfg)
    if not partial and isinstance(answer, dict) and answer.get(CUT_OFF):
        raise AIError(CUT_OFF_MESSAGE)
    return answer


async def _complete_json(
    cfg: dict[str, Any], *, system: str, user: str, schema: dict[str, Any],
    schema_name: str, temperature: float, max_tokens: int,
    history: list[tuple[str, Any]] | None, num_ctx: int | None,
    images: list[dict[str, Any]] | None, quick: bool = False, think: bool = False,
) -> Any:
    _require_model(cfg)
    history = history or []
    with call_slot(cfg):
        if cfg["api"] == "anthropic":
            async def send(body: dict[str, Any]) -> Any:
                return await _answer(cfg, "/messages", body, "anthropic")
            if think and "structured" not in _CLAUDE_DROPPED.get(_model_key(cfg), set()):
                answer = await _claude_thinking_json(
                    cfg, send, system=system, schema=schema, max_tokens=max_tokens,
                    messages=_anthropic_messages(history, user, images))
                if answer is not _NOT_TAKEN:
                    return answer
            data = await claude_send(cfg, {
                "model": cfg["model"],
                "max_tokens": max_tokens,
                "system": system,
                "messages": _anthropic_messages(history, user, images),
                "tools": [{
                    "name": _TOOL_NAME,
                    "description": f"Submit the {schema_name}.",
                    "input_schema": schema,
                }],
            }, send, forced_tool=_TOOL_NAME)
            if isinstance(data, dict) and (data.get("stop_reason") == "max_tokens"
                                           or _early(data)):
                # A tool call cut off mid-way is not the answer it started.
                raise AIError(CUT_OFF_MESSAGE)
            blocks = data.get("content") if isinstance(data, dict) else None
            _keep_thinking("", "\n\n".join(
                str(b.get("thinking") or "") for b in blocks or []
                if isinstance(b, dict) and b.get("type") == "thinking"))
            for block in blocks or []:
                if isinstance(block, dict) and block.get("type") == "tool_use":
                    return block.get("input")
            if isinstance(data, dict) and data.get("stop_reason") == "refusal":
                raise AIError("the model declined this request", status=422)
            text = claude_text(blocks)
            if text.strip():
                # A model asked in words (no forced choice) may answer in text.
                return _parse_text_json(text)
            raise AIError("the model didn't return the expected answer")

        if cfg["api"] == "ollama":
            data = await _answer(cfg, "/api/chat", kind="ollama", body={
                "model": cfg["model"],
                "stream": False,
                "format": schema,
                "keep_alive": f"{int(cfg.get('unload_after_s', 60))}s",
                # Ollama thinks by default when `think` is left out, so a
                # JSON answer waited on a long hidden essay first.
                # A plan may think (`think`): its limit then covers that too.
                "think": think,
                "options": {
                    **sampling_fields(cfg),
                    "num_predict": max(max_tokens, thinking_room(cfg)) if think else max_tokens,
                    # Ollama's default window is 2-4k tokens and it cuts a
                    # longer prompt without saying so, so size it per request.
                    # A chat's own window when given: a new size reloads the
                    # model and throws its cache away.
                    "num_ctx": num_ctx or budget.num_ctx(
                        budget.prompt_chars(system, history, user, schema)
                        # An image costs about a thousand tokens.
                        + 4000 * len(images or []),
                        await context_cap(cfg),
                    ),
                },
                "messages": _chat_messages(system, history, user, images, "ollama"),
            })
            msg = data.get("message") if isinstance(data, dict) else None
            if isinstance(msg, dict):
                _keep_thinking(msg.get("content"), msg.get("thinking"))
            return _parse_text_json(
                msg.get("content") if isinstance(msg, dict) else None,
                cut_off=isinstance(data, dict) and data.get("done_reason") == "length"
                or _early(data))

        if _official_openai(cfg):
            return await _responses_json(cfg, system=system, user=user, schema=schema,
                                         schema_name=schema_name, history=history, images=images)

        body: dict[str, Any] = {
            "model": cfg["model"],
            "messages": _chat_messages(system, history, user, images),
            # Without a cap a local model that loops writes until the
            # request times out (LM Studio ran 25k tokens into a 16k window);
            # a cut answer comes back as finish_reason "length" instead.
            "max_tokens": max_tokens,
            "response_format": {
                "type": "json_schema",
                "json_schema": {"name": schema_name, "schema": schema, "strict": True},
            },
        }
        body.update(sampling_fields(cfg))
        if cfg.get("local"):
            # LM Studio unloads a JIT-loaded model after `ttl` idle seconds.
            # Other servers ignore unknown fields.
            ttl = int(cfg.get("unload_after_s", 60))
            if ttl > 0:
                body["ttl"] = ttl
        think_keys: tuple[str, ...] = ()
        key = (str(cfg.get("base_url") or ""), str(cfg.get("model") or ""))
        setting = cfg.get("thinking", "auto")
        # A quick answer on a local server skips the reasoning on Auto,
        # unless this model refused the off switch before.
        quick_off = (quick and setting == "auto" and bool(cfg.get("local"))
                     and key not in _QUICK_OFF_REFUSED)
        # A plan thinks even when this model's other JSON calls run with
        # thinking off since one of them thought out (`_JSON_THINK_OFF`).
        sticky_off = key in _JSON_THINK_OFF and not think
        if setting != "auto" or sticky_off or quick_off:
            from wp_api import _ai_chat  # imports this module
            off = (_ai_chat._no_thinking(cfg) if sticky_off or quick_off
                   else _ai_chat._thinking_fields(cfg))
            body.update(off)
            think_keys = tuple(off)
        thinks_off = bool(think_keys) and (sticky_off or quick_off or setting == "off")
        if quick and not thinks_off:
            body["max_tokens"] = max(max_tokens, THINKING_MAX_TOKENS)
        elif think and not thinks_off and cfg.get("local"):
            # A plan on a local server, Thinking on Auto or a level: the
            # model's own default may think, so the limit covers it.
            body["max_tokens"] = max(max_tokens, thinking_room(cfg))
        elif think_keys and not thinks_off:
            # Thinking turned on by the user (a level or "on"): the limit
            # covers the reasoning too, and a high effort spent a whole
            # 8k plan limit thinking (llama.cpp, xhigh, 2026-12-01).
            body["max_tokens"] = max(max_tokens, thinking_room(cfg))
        try:
            try:
                # Not for a model whose switch doesn't work: stopping it
                # would only ask again the same way.
                watch = ({"meter": _meter(QUICK_THINK_CHARS)}
                         if quick and not thinks_off and key not in _QUICK_OFF_REFUSED else {})
                data = await _answer(cfg, "/chat/completions", body, "openai", **watch)
            except _Overthought:
                # Still thinking, no answer begun: ask again with the off
                # switch, sized to the answer, and keep it off for this
                # model's JSON calls.
                from wp_api import _ai_chat  # imports this module
                off = _ai_chat._no_thinking(cfg)
                if not off:
                    raise AIError(CUT_OFF_MESSAGE) from None
                for k in think_keys:
                    body.pop(k, None)
                body.update(off)
                body["max_tokens"] = max_tokens
                think_keys = tuple(off)
                quick_off = True
                data = await _answer(cfg, "/chat/completions", body, "openai")
                _JSON_THINK_OFF.add(key)
        except AIError as e:
            # A server or model that won't take the thinking switch: ask
            # again as is, as the chat does.
            if not (think_keys and 400 <= (e.upstream or 0) < 500):
                raise
            for k in think_keys:
                body.pop(k, None)
            if quick:
                body["max_tokens"] = max(max_tokens, THINKING_MAX_TOKENS)
            data = await _answer(cfg, "/chat/completions", body, "openai")
            if quick_off:
                _QUICK_OFF_REFUSED.add(key)
            elif not sticky_off:
                from wp_api import _ai_thinking  # imports this module
                _ai_thinking.refused(cfg, str(cfg.get("thinking")))
        choices = data.get("choices") if isinstance(data, dict) else None
        if not choices or not isinstance(choices[0], dict):
            raise AIError("the model didn't return an answer")
        message = choices[0].get("message") or {}
        if message.get("refusal"):
            raise AIError("the model declined this request", status=422)
        cut = choices[0].get("finish_reason") == "length" or _early(data)
        if cut and quick and thinks_off and _all_thought(message):
            # The off switch was sent and the model thought anyway (LM Studio
            # 0.4.15 ignored `enableThinking` / `chat_template_kwargs` for
            # Qwen3.5 9B, bug tracker #1990): the answer's own limit went on
            # thinking. Ask once more with room
            # to think, and send its quick answers that way from now on.
            _QUICK_OFF_REFUSED.add(key)
            _JSON_THINK_OFF.discard(key)
            for k in think_keys:
                body.pop(k, None)
            body["max_tokens"] = max(max_tokens, THINKING_MAX_TOKENS)
            data = await _answer(cfg, "/chat/completions", body, "openai")
            choices = data.get("choices") if isinstance(data, dict) else None
            if not choices or not isinstance(choices[0], dict):
                raise AIError("the model didn't return an answer")
            message = choices[0].get("message") or {}
            cut = choices[0].get("finish_reason") == "length" or _early(data)
        elif cut and not thinks_off and _all_thought(message):
            # The model spent its whole output limit thinking (a 9B under
            # LM Studio with thinking on lost 32 of 39 pack plans this
            # way; a level the user picked did the same with the room
            # above): ask once more with the server's off switch, and keep
            # it off for this model's JSON calls until Thinking changes.
            # The chat keeps the Thinking setting as it is.
            for k in think_keys:
                body.pop(k, None)
            from wp_api import _ai_chat  # imports this module
            off = _ai_chat._no_thinking(cfg)
            again: Any = None
            if off:
                try:
                    again = await _answer(cfg, "/chat/completions", {**body, **off}, "openai")
                except AIError as e:
                    if not (400 <= (e.upstream or 0) < 500):
                        raise
            retry = again.get("choices") if isinstance(again, dict) else None
            if retry and isinstance(retry[0], dict):
                if not think:
                    # A plan is asked this way once; the next plan thinks again.
                    _JSON_THINK_OFF.add(key)
                data, choices = again, retry
                message = choices[0].get("message") or {}
                cut = choices[0].get("finish_reason") == "length" or _early(data)
        _keep_thinking(message.get("content"),
                       message.get("reasoning_content") or message.get("reasoning"))
        if cut and _all_thought(message):
            raise AIError(THOUGHT_OUT_MESSAGE)
        return _parse_text_json(message.get("content"), cut_off=cut)


#: (base_url, model) pairs whose JSON answer was once all reasoning: their
#: JSON calls (plans, items, panels) go with the thinking switch off.
_JSON_THINK_OFF: set[tuple[str, str]] = set()
#: (base_url, model) pairs whose off switch a quick answer can't use: the
#: server refused it (a model that must reason) or ignored it. Their quick
#: answers go as they are, with room to think and no watchdog.
_QUICK_OFF_REFUSED: set[tuple[str, str]] = set()


def _all_thought(message: dict[str, Any]) -> bool:
    """Whether a cut-off answer is reasoning and nothing else: an empty
    (or never-closed <think>) content next to a reasoning field, or a
    content that is only an open <think>."""
    content = message.get("content")
    text = content if isinstance(content, str) else ""
    reasoned = bool(message.get("reasoning_content") or message.get("reasoning"))
    return not strip_think(text).strip() and (reasoned or "<think>" in text.lower())


_PROBE_SCHEMA = {
    "type": "object", "additionalProperties": False,
    "required": ["ok"], "properties": {"ok": {"type": "boolean"}},
}


#: Below this the chat's instructions, a few turns and its answer don't fit.
CONTEXT_WARN = 16384


async def server_context(cfg: dict[str, Any]) -> int | None:
    """The context window a local OpenAI-compatible server loaded the model
    with, when it says: LM Studio (`/api/v0/models/<id>`) or llama.cpp's
    llama-server (`/props`). These fix the window at load time, so a model
    loaded with 4k quietly loses most of the chat's prompt. Ollama takes
    `num_ctx` per request instead, and cloud providers need no check."""
    if cfg["api"] != "openai" or not cfg.get("local"):
        return None
    root = re.sub(r"/v1$", "", cfg["base_url"].rstrip("/"))
    rooted = {**cfg, "base_url": root}
    model = urllib.parse.quote(str(cfg.get("model") or ""), safe="")
    for path, read in (
        (f"/api/v0/models/{model}", lambda d: d.get("loaded_context_length")),
        (props_path(cfg), lambda d: (d.get("default_generation_settings") or {}).get("n_ctx")
            or d.get("n_ctx")),
    ):
        try:
            data = await _request(rooted, "GET", path, timeout=_LIST_TIMEOUT)
        except AIError:
            continue
        value = read(data) if isinstance(data, dict) else None
        if isinstance(value, int) and not isinstance(value, bool) and value > 0:
            return value
    return None


def is_openrouter(url: str) -> bool:
    host = (urllib.parse.urlsplit(url or "").hostname or "").lower()
    return host == "openrouter.ai" or host.endswith(".openrouter.ai")


async def cloud_context(cfg: dict[str, Any]) -> int | None:
    """A cloud model's window when its provider lists it: OpenRouter's
    `/models` gives each model's `context_length` (they range from 4k to
    over 1M, so the usual-size guess is often wrong there)."""
    if cfg["api"] != "openai" or not is_openrouter(cfg.get("base_url", "")):
        return None
    data = await _request(cfg, "GET", "/models", timeout=_LIST_TIMEOUT)
    for m in (data.get("data") if isinstance(data, dict) else None) or []:
        if isinstance(m, dict) and m.get("id") == cfg.get("model"):
            value = m.get("context_length")
            if isinstance(value, int) and not isinstance(value, bool) and value > 0:
                return value
    return None


async def ollama_context(cfg: dict[str, Any]) -> int | None:
    """The window an Ollama model was trained for (`/api/show`'s
    `<arch>.context_length`). Ollama loads whatever `num_ctx` it is sent,
    so this is the most it can take, not what it has loaded."""
    if cfg["api"] != "ollama":
        return None
    data = await _request(cfg, "POST", "/api/show", body={"model": cfg.get("model")},
                          timeout=_LIST_TIMEOUT)
    info = data.get("model_info") if isinstance(data, dict) else None
    for key, value in (info or {}).items():
        if str(key).endswith(".context_length") and isinstance(value, int) \
                and not isinstance(value, bool) and value > 0:
            return value
    return None


async def claude_context(cfg: dict[str, Any]) -> int | None:
    """A Claude model's window, from the Models API (`max_input_tokens`)."""
    if cfg["api"] != "anthropic" or not cfg.get("model"):
        return None
    model = urllib.parse.quote(str(cfg["model"]), safe="")
    data = await _request(cfg, "GET", f"/models/{model}", timeout=_LIST_TIMEOUT)
    value = data.get("max_input_tokens") if isinstance(data, dict) else None
    return value if isinstance(value, int) and not isinstance(value, bool) and value > 0 else None


#: (api, address, model) → (when, window or None): asked again after this long.
_CONTEXT_TTL_S = 600.0
_found_context: dict[tuple[str, str, str], tuple[float, int | None]] = {}


#: (api, address, model) → (when, requests the server answers at once).
_found_parallel: dict[tuple[str, str, str], tuple[float, int]] = {}


def _server_key(cfg: dict[str, Any]) -> tuple[str, str, str]:
    return (str(cfg.get("api")), str(cfg.get("base_url") or ""), str(cfg.get("model") or ""))


def _known_parallel(cfg: dict[str, Any]) -> int:
    """`parallel_limit` without asking the server: what it said last."""
    chosen = int(cfg.get("parallel") or 0)
    if chosen > 0:
        return min(chosen, MAX_PARALLEL)
    hit = _found_parallel.get(_server_key(cfg))
    return hit[1] if hit else 1


def _count(value: Any) -> int | None:
    return value if isinstance(value, int) and not isinstance(value, bool) and value > 0 else None


async def _server_parallel(cfg: dict[str, Any]) -> int:
    """How many requests a local OpenAI-compatible server answers at once,
    where it says: Basalt (`/v1/status`), LM Studio (the loaded model's
    `parallel`), llama.cpp (`/props`). 1 when nothing says."""
    root = {**cfg, "base_url": re.sub(r"/v1$", "", cfg["base_url"].rstrip("/"))}

    async def get(path: str) -> dict[str, Any]:
        try:
            data = await _request(root, "GET", path, timeout=_LIST_TIMEOUT)
        except AIError:
            return {}
        return data if isinstance(data, dict) else {}

    def fits(slots: int, window: Any) -> int:
        room = _count(window)
        return min(slots, max(1, room // PARALLEL_ROOM)) if room else slots

    if cfg.get("provider") == "lmstudio":
        model = cfg.get("model")
        for m in (await get("/api/v1/models")).get("models") or []:
            for run in (m.get("loaded_instances") or []) if isinstance(m, dict) else []:
                if isinstance(run, dict) and model in (m.get("key"), run.get("id")):
                    conf = run.get("config") if isinstance(run.get("config"), dict) else {}
                    return fits(_count(conf.get("parallel")) or 1, conf.get("context_length"))
        return 1
    serving = (await get("/v1/status")).get("concurrency")
    slots = _count(serving.get("serving")) if isinstance(serving, dict) else None
    if slots:
        # Every slot reaches the whole window from one pool; a request the
        # pool can't hold waits on the server.
        return slots
    props = await get(props_path(cfg))
    conf = props.get("default_generation_settings")
    window = conf.get("n_ctx") if isinstance(conf, dict) else None
    return fits(_count(props.get("total_slots")) or 1, window)


async def parallel_limit(cfg: dict[str, Any]) -> int:
    """How many pack items are written at once: the user's number, or on
    Automatic what the server says it can answer side by side. Ollama
    doesn't say, so it gets one. Remembered for a few minutes per model."""
    chosen = int(cfg.get("parallel") or 0)
    if chosen > 0:
        return min(chosen, MAX_PARALLEL)
    key = _server_key(cfg)
    hit = _found_parallel.get(key)
    if hit and time.monotonic() - hit[0] < _PARALLEL_TTL_S:
        return hit[1]
    if not cfg.get("local"):
        found = CLOUD_PARALLEL
    elif cfg["api"] == "openai":
        found = min(AUTO_PARALLEL, await _server_parallel(cfg))
    else:
        found = 1
    _found_parallel[key] = (time.monotonic(), found)
    return found


#: Short: a server restarted with more slots counts at the next build.
_PARALLEL_TTL_S = 30.0


def props_path(cfg: dict[str, Any]) -> str:
    """llama.cpp's `/props` for the chosen model: a llama-server in router
    mode (several models behind one address, as model launchers and
    proxies run it) answers `/props` only with `?model=`; a single-model
    server ignores it."""
    model = str(cfg.get("model") or "")
    return f"/props?model={urllib.parse.quote(model, safe='')}" if model else "/props"


async def model_context(cfg: dict[str, Any]) -> int | None:
    """The window the model reports, or None when nothing says: what LM
    Studio or llama.cpp loaded it with, what an Ollama model was trained
    for, or what Claude's or OpenRouter's model list gives. Remembered for
    a few minutes per model."""
    key = (str(cfg.get("api")), str(cfg.get("base_url") or ""), str(cfg.get("model") or ""))
    hit = _found_context.get(key)
    if hit and time.monotonic() - hit[0] < _CONTEXT_TTL_S:
        return hit[1]
    found: int | None = None
    for ask in (server_context, ollama_context, claude_context, cloud_context):
        try:
            found = await ask(cfg)
        except AIError:
            found = None
        if found:
            break
    _found_context[key] = (time.monotonic(), found)
    return found


async def context_cap(cfg: dict[str, Any]) -> int:
    """The most context the assistant uses: the user's size, or on
    Automatic (`context_auto`) the model's own window. Ollama reserves
    memory for the whole window it is sent, so Automatic stays at
    `budget.AUTO_OLLAMA_CAP` there; a larger size is the user's call."""
    setting = int(cfg.get("context_max") or budget.CONTEXT_DEFAULT)
    if not cfg.get("context_auto"):
        return setting
    found = await model_context(cfg)
    if not found:
        return setting
    if cfg["api"] == "ollama":
        found = min(found, budget.AUTO_OLLAMA_CAP)
    return max(budget.CONTEXT_MIN, min(found, budget.CONTEXT_MAX))


#: Test connection's second try, for a model that thinks before it answers
#: even with thinking off.
PROBE_THINK_ROOM = 1024


async def probe(cfg: dict[str, Any]) -> dict[str, Any]:
    """Test connection: list models, then (if one is chosen) a tiny JSON call."""
    result: dict[str, Any] = {"ok": False, "models": [], "model_found": None,
                              "json_ok": None, "latency_ms": None, "error": None,
                              "context": None, "context_low": False}
    try:
        result["models"] = await list_models(cfg)
    except AIError as e:
        result["error"] = e.message
        return result
    if not cfg.get("model"):
        result["ok"] = True
        return result
    # Some servers (llama.cpp) serve whatever is loaded and list it under a
    # file name, so a miss here is a hint, not a failure.
    result["model_found"] = cfg["model"] in result["models"]
    started = time.monotonic()
    # A model that thinks even when asked not to (Inkling, some hybrids)
    # spends 64 tokens on its reasoning and leaves no answer: the server
    # answered, so it is asked once more with room to think.
    for cap in (64, PROBE_THINK_ROOM):
        try:
            answer = await complete_json(
                cfg, system="Answer with JSON only.", user='Reply with {"ok": true}.',
                schema=_PROBE_SCHEMA, schema_name="probe", temperature=0, max_tokens=cap,
            )
            result["json_ok"] = isinstance(answer, dict) and answer.get("ok") is True
            result["ok"] = True
            result["error"] = None
            if cap != 64:
                result["thinks_anyway"] = True
            break
        except AIError as e:
            result["error"] = e.message
            # The server itself refused or failed: no second try.
            if e.upstream is not None:
                break
    result["latency_ms"] = int((time.monotonic() - started) * 1000)
    if result["ok"]:
        result["context"] = await server_context(cfg)
        result["context_low"] = (
            result["context"] is not None and result["context"] < CONTEXT_WARN
        )
    return result

"""What a running AI request is doing, for the "working" line in the browser.

The chat streams its own events. The draft panels and the pack builder wait
on one plain request that can take a minute on a local model, so the browser
names that request with an ``X-WP-Progress`` id and polls
``GET /wp/api/ai/progress/{id}`` while it waits. `complete_json` streams the
model's answer when an id is set and records here what it sees: the prompt
sent and not answered yet (the model is reading it), reasoning arriving, or
the answer being written (with its length so far).

A route can also mark its steps (`step`: "Writing the plan", "Draft 2 of
3"); each model call is logged under the step it ran in, with its time,
tokens, how it finished and its reasoning (`trace`), so the
pack builder can show how a plan was made. A request that also sends
``X-WP-Stream: 1`` gets all of it as NDJSON events while it runs (`step`,
`status`, `thinking`), then `done` with the route's JSON or `error`.

Nothing here is needed for the answer itself: no id, no streaming, no entry.
"""
from __future__ import annotations

import asyncio
import contextlib
import contextvars
import functools
import json
import re
import time
from typing import Any

from aiohttp import web

#: The id of the request being served, set by `track`.
current: contextvars.ContextVar[str | None] = contextvars.ContextVar(
    "wp_ai_progress", default=None)

_ID = re.compile(r"^[A-Za-z0-9_-]{8,64}$")
#: Entries kept, oldest dropped first; a finished one lingers for a poll.
_KEEP = 64
_LINGER_S = 30.0
#: The reasoning sent live: its last characters. A finished call keeps all
#: of it (`reasoning`).
THINK_TAIL = 4000
#: Steps and model calls one request keeps (a plan takes 2 to 8 calls).
MAX_STEPS = 24
MAX_CALLS = 12
#: How often a live `status` event goes out while only a count moves.
STATUS_EVERY_S = 0.4

_entries: dict[str, dict[str, Any]] = {}


def valid(pid: str | None) -> bool:
    return bool(pid) and bool(_ID.match(pid or ""))


def begin(pid: str) -> None:
    now = time.monotonic()
    for k in [k for k, v in _entries.items()
              if v["done"] and now - v["updated"] > _LINGER_S]:
        del _entries[k]
    while len(_entries) >= _KEEP:
        del _entries[next(iter(_entries))]
    _entries[pid] = {"phase": "starting", "chars": 0, "calls": 0, "done": False,
                     "started": now, "updated": now, "steps": [], "log": [],
                     "listeners": [], "status_at": 0.0}


def finish(pid: str) -> None:
    e = _entries.get(pid)
    if e is not None:
        _close(e, time.monotonic())
        e.update(done=True, phase="done", updated=time.monotonic())


def _entry() -> dict[str, Any] | None:
    return _entries.get(current.get() or "")


def _push(e: dict[str, Any], event: dict[str, Any]) -> None:
    for q in e["listeners"]:
        q.put_nowait(event)


def _status(e: dict[str, Any], force: bool = False) -> None:
    now = time.monotonic()
    if not e["listeners"] or (not force and now - e["status_at"] < STATUS_EVERY_S):
        return
    e["status_at"] = now
    _push(e, {"type": "status", **_view(e)})


def _set(**fields: Any) -> None:
    e = _entry()
    if e is not None:
        moved = "phase" in fields and fields["phase"] != e["phase"]
        e.update(fields, updated=time.monotonic())
        _status(e, force=moved)


def _call(e: dict[str, Any]) -> dict[str, Any] | None:
    """The model call running now, if any."""
    log = e["log"]
    return log[-1] if log and "seconds" not in log[-1] else None


def _close(e: dict[str, Any], now: float) -> None:
    """Ends the step and the call still open (a call that raised)."""
    steps = e["steps"]
    if steps and "seconds" not in steps[-1]:
        steps[-1]["seconds"] = round(now - steps[-1]["_t"], 1)
    c = _call(e)
    if c is not None:
        c.update(seconds=round(now - c["_t"], 1), finish=c.get("finish") or "stopped")


def step(label: str) -> None:
    """The request moved on to `label` ("Writing the plan", "Draft 2 of 3")."""
    e = _entry()
    if e is None:
        return
    now = time.monotonic()
    steps = e["steps"]
    if steps and "seconds" not in steps[-1]:
        steps[-1]["seconds"] = round(now - steps[-1]["_t"], 1)
    if len(steps) >= MAX_STEPS:
        return
    at = round(now - e["started"], 1)
    steps.append({"label": label[:160], "at": at, "_t": now})
    _push(e, {"type": "step", "label": label[:160], "at": at})


def call_started() -> None:
    """A model request went out: its prompt is being read."""
    e = _entry()
    if e is None:
        return
    now = time.monotonic()
    c = _call(e)
    if c is not None:
        c.update(seconds=round(now - c["_t"], 1), finish=c.get("finish") or "stopped")
    if len(e["log"]) < MAX_CALLS:
        what = e["steps"][-1]["label"] if e["steps"] else ""
        e["log"].append({"for": what, "_t": now, "thought": 0, "wrote": 0, "reasoning": ""})
    _set(phase="reading", chars=0, calls=e["calls"] + 1)


def _count(v: Any) -> int | None:
    return int(v) if isinstance(v, int) and not isinstance(v, bool) and v >= 0 else None


def call_finished(data: Any) -> None:
    """The model's answer to the running call (any provider's JSON): its
    time, how it finished and the tokens it says it used."""
    e = _entry()
    c = _call(e) if e is not None else None
    if c is None or not isinstance(data, dict):
        return
    usage = data.get("usage") if isinstance(data.get("usage"), dict) else {}
    tokens_in = _count(usage.get("prompt_tokens")) or _count(usage.get("input_tokens")) \
        or _count(data.get("prompt_eval_count"))
    tokens_out = _count(usage.get("completion_tokens")) or _count(usage.get("output_tokens")) \
        or _count(data.get("eval_count"))
    choices = data.get("choices")
    finish: Any = None
    if isinstance(choices, list) and choices and isinstance(choices[0], dict):
        finish = choices[0].get("finish_reason")
    finish = finish or data.get("stop_reason") or data.get("done_reason")
    details = data.get("incomplete_details")
    if not finish and isinstance(details, dict):
        finish = details.get("reason")
    if not finish and data.get("status") == "completed":
        finish = "stop"
    if data.get("_early"):
        finish = "stopped early"
    c.update(seconds=round(time.monotonic() - c["_t"], 1), finish=str(finish or ""),
             **({"tokens_in": tokens_in} if tokens_in is not None else {}),
             **({"tokens_out": tokens_out} if tokens_out is not None else {}))


async def on_event(ev: dict[str, Any]) -> None:
    """The emit given to `_ai_chat._post`: its `thinking` / `text` events."""
    e = _entry()
    if e is None:
        return
    if ev.get("type") == "thinking":
        if e["phase"] != "thinking":
            _set(phase="thinking", chars=0)
        v = ev.get("v")
        if isinstance(v, str) and v.strip():
            tail = v[-THINK_TAIL:]
            c = _call(e)
            if c is not None:
                c["reasoning"] = tail
            _push(e, {"type": "thinking", "v": tail})
    elif ev.get("type") == "text":
        n = len(str(ev.get("v") or ""))
        c = _call(e)
        if c is not None:
            c["wrote"] = n
        _set(phase="writing", chars=n)


def reasoning(text: str) -> None:
    """The latest call's whole reasoning, once its answer is in (the live
    events carry only its tail)."""
    e = _entry()
    if e is not None and e["log"] and text:
        e["log"][-1]["reasoning"] = text


def thought(chars: int) -> None:
    """The reasoning so far is `chars` long (`_ai_client`'s meter), so the
    working line can count it while the model thinks."""
    e = _entry()
    if e is None:
        return
    c = _call(e)
    if c is not None:
        c["thought"] = max(c["thought"], chars)
    if e["phase"] in ("reading", "thinking") and chars > e["chars"] + 200:
        _set(phase="thinking", chars=chars)


def active() -> bool:
    return (current.get() or "") in _entries


def _view(e: dict[str, Any]) -> dict[str, Any]:
    return {
        "phase": e["phase"],
        # About four characters a token; enough to see it moving.
        "tokens": e["chars"] // 4,
        "calls": e["calls"],
        "seconds": round(time.monotonic() - e["started"], 1),
        "done": e["done"],
    }


def view(pid: str) -> dict[str, Any] | None:
    e = _entries.get(pid)
    if e is None:
        return None
    return {**_view(e), "steps": [s["label"] for s in e["steps"]]}


def trace() -> dict[str, Any] | None:
    """How the running request went so far: its steps with their times and
    each model call (what it was for, seconds, tokens, how it finished, its
    reasoning). None without an id."""
    e = _entry()
    if e is None:
        return None
    now = time.monotonic()
    steps = [{"label": s["label"], "at": s["at"],
              "seconds": s.get("seconds", round(now - s["_t"], 1))} for s in e["steps"]]
    calls = []
    for c in e["log"]:
        out: dict[str, Any] = {"for": c["for"], "seconds": c.get("seconds",
                                                                 round(now - c["_t"], 1)),
                               "finish": c.get("finish", "")}
        for k in ("tokens_in", "tokens_out"):
            if k in c:
                out[k] = c[k]
        if "tokens_out" not in out and c["wrote"]:
            out["tokens_out_about"] = (c["wrote"] + c["thought"]) // 4
        if c["thought"]:
            out["thought_about"] = c["thought"] // 4
        if c["reasoning"]:
            out["reasoning"] = c["reasoning"]
        calls.append(out)
    return {"seconds": round(now - e["started"], 1), "steps": steps, "calls": calls}


_STREAM_HEADERS = {"Content-Type": "application/x-ndjson", "Cache-Control": "no-store",
                   "X-Content-Type-Options": "nosniff"}


async def _streamed(request: Any, handler: Any, pid: str) -> Any:
    """The route's events as NDJSON while it runs, then `done` / `error`."""
    q: asyncio.Queue[dict[str, Any]] = asyncio.Queue()
    _entries[pid]["listeners"].append(q)
    resp = web.StreamResponse(headers=_STREAM_HEADERS)
    await resp.prepare(request)

    async def send(event: dict[str, Any]) -> None:
        await resp.write((json.dumps(event, ensure_ascii=False) + "\n").encode("utf-8"))

    task = asyncio.ensure_future(handler(request))
    try:
        while not task.done():
            getter = asyncio.ensure_future(q.get())
            done, _ = await asyncio.wait({task, getter}, return_when=asyncio.FIRST_COMPLETED)
            if getter in done:
                await send(getter.result())
            else:
                getter.cancel()
        while not q.empty():
            await send(q.get_nowait())
        out = task.result()
    except BaseException:
        task.cancel()
        with contextlib.suppress(asyncio.CancelledError, Exception):
            await task
        raise
    status = getattr(out, "status", 500)
    if status == 499:  # the browser went away: nobody reads the end
        return resp
    try:
        data = json.loads(out.text or "{}") if isinstance(out, web.Response) else {}
    except ValueError:
        data = {}
    if status >= 400:
        await send({"type": "error", "status": status,
                    "message": str(data.get("error") or "something went wrong")})
    else:
        await send({"type": "done", "result": data})
    await resp.write_eof()
    return resp


def track(handler: Any) -> Any:
    """Wraps an AI route: a request carrying ``X-WP-Progress`` records its
    progress under that id while it runs; with ``X-WP-Stream: 1`` too, the
    progress comes back as NDJSON events ahead of the answer."""
    @functools.wraps(handler)
    async def wrapped(request: Any) -> Any:
        pid = request.headers.get("X-WP-Progress")
        if not valid(pid):
            return await handler(request)
        begin(pid)
        token = current.set(pid)
        try:
            if request.headers.get("X-WP-Stream") == "1":
                return await _streamed(request, handler, pid)
            return await handler(request)
        finally:
            current.reset(token)
            finish(pid)

    return wrapped

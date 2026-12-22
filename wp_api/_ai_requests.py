"""Saved requests: messages the user keeps under a short name and picks again
with "/" in the chat and the AI panels."""
from __future__ import annotations

import re
from typing import Any

from aiohttp import web

from engine.ai import safety as ai_safety
from engine.ai.chat import MAX_TURN_CHARS
from engine.db.repositories import SavedRequestRepository
from wp_api._ai_common import _body
from wp_api._helpers import db_session, json_error, json_ok

MAX_NAME = 40
#: Enough for anyone's habits; the "/" menu searches them.
MAX_REQUESTS = 200


def _slug(name: str) -> str:
    """The word typed after "/": lower case, dashes for anything else."""
    return re.sub(r"[^\w]+", "-", name.lower()).strip("-_")[:MAX_NAME].strip("-_")


def _clean(body: dict[str, Any]) -> tuple[str, str] | str:
    name, text = body.get("name"), body.get("text")
    slug = _slug(ai_safety.strip_invisible(name)) if isinstance(name, str) else ""
    if not slug:
        return "give the request a name"
    said = ai_safety.strip_invisible(text).strip() if isinstance(text, str) else ""
    if not said:
        return "a saved request needs its text"
    if len(said) > MAX_TURN_CHARS:
        return f"a saved request holds at most {MAX_TURN_CHARS} characters"
    return slug, said


async def get_requests(request: web.Request) -> web.Response:
    with db_session(request) as conn:
        return json_ok({"requests": SavedRequestRepository(conn).list()})


async def post_request(request: web.Request) -> web.Response:
    """Body: {name, text}. A name that is taken is a 409."""
    body = await _body(request)
    if isinstance(body, web.Response):
        return body
    got = _clean(body)
    if isinstance(got, str):
        return json_error(got, status=400)
    with db_session(request) as conn:
        repo = SavedRequestRepository(conn)
        if len(repo.list()) >= MAX_REQUESTS:
            return json_error(f"{MAX_REQUESTS} saved requests is the most; delete one first",
                              status=409)
        saved = repo.save(None, *got)
    if saved is None:
        return json_error(f"/{got[0]} is taken; pick another name", status=409)
    return json_ok(saved)


async def put_request(request: web.Request) -> web.Response:
    """Body: {name, text}: the request as edited."""
    body = await _body(request)
    if isinstance(body, web.Response):
        return body
    got = _clean(body)
    if isinstance(got, str):
        return json_error(got, status=400)
    rid = str(request.match_info.get("request_id") or "")[:40]
    with db_session(request) as conn:
        repo = SavedRequestRepository(conn)
        if not any(r["id"] == rid for r in repo.list()):
            return json_error("that saved request is gone", status=404)
        saved = repo.save(rid, *got)
    if saved is None:
        return json_error(f"/{got[0]} is taken; pick another name", status=409)
    return json_ok(saved)


async def delete_request(request: web.Request) -> web.Response:
    rid = str(request.match_info.get("request_id") or "")[:40]
    with db_session(request) as conn:
        SavedRequestRepository(conn).delete(rid)
    return json_ok({"deleted": True})

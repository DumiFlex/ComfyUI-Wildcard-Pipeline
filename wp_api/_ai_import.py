"""`/wp/api/ai/import/*`: **Check with AI** on the Wildcard packs review
(`engine/ai/import_check.py`).

Nothing is read from or written to the library: the browser sends what the
converter's report says, a small batch per request, and turns the ticked
suggestions into options of the next conversion.
"""
from __future__ import annotations

from typing import Any

from aiohttp import web

from engine.ai import import_check as check
from wp_api import _ai_client
from wp_api._ai_common import _MAX_PACK_BODY_BYTES, _body, _enabled_cfg
from wp_api._helpers import json_error, json_ok


async def _start(request: web.Request) -> tuple[dict[str, Any], dict[str, Any]] | web.Response:
    cfg = _enabled_cfg()
    if isinstance(cfg, web.Response):
        return cfg
    body = await _body(request, limit=_MAX_PACK_BODY_BYTES)
    return body if isinstance(body, web.Response) else (cfg, body)


async def post_import_lines(request: web.Request) -> web.Response:
    """Body: {lines: up to 12 of the report's `fix_lines`, wildcards: [{id,
    name, tags}]}. → {fixes: [{option, wildcard, name, before, after, text}],
    left: [{before, why}]}; `text` null leaves the option out."""
    got = await _start(request)
    if isinstance(got, web.Response):
        return got
    cfg, body = got
    rows = check.read_lines(body.get("lines"))
    if not rows:
        return json_error("no lines to check", status=400)
    pack = check.Pack(body.get("wildcards"))
    user = check.lines_prompt(rows, pack)
    ask: dict[str, Any] = {
        "system": check.LINES_SYSTEM, "schema": check.lines_schema(rows),
        "schema_name": "import_lines", "temperature": 0.2, "quick": True,
        "max_tokens": check.lines_tokens(rows)}
    try:
        fixes, problems = check.read_fixes(
            await _ai_client.complete_json(cfg, user=user, **ask), rows, pack)
        if problems:
            # One re-ask, for the lines that can't be used only.
            again, still = check.read_fixes(await _ai_client.complete_json(
                cfg, user=f"{user}\n\n{check.again_note(rows, problems)}", **ask), rows, pack)
            open_ = {rows[i]["option"] for i in problems}
            fixes += [f for f in again if f["option"] in open_]
            problems = {i: still.get(i, why) if still.get(i) != "it wasn't answered" else why
                        for i, why in problems.items() if i in still}
    except _ai_client.AIError as e:
        return json_error(e.message, status=e.status)
    return json_ok({
        "fixes": fixes,
        "left": [{"name": rows[i].get("name"), "before": rows[i]["source"], "why": why}
                 for i, why in problems.items()],
        "model": cfg["model"],
    })


async def post_import_plan(request: web.Request) -> web.Response:
    """Body: {pack, rows: up to 30 wildcards, taken: [every name of the
    pack]}. → {names, groups, joins, apart}."""
    got = await _start(request)
    if isinstance(got, web.Response):
        return got
    cfg, body = got
    rows = check.read_rows(body.get("rows"))
    if not rows:
        return json_error("no wildcards to check", status=400)
    raw = body.get("taken")
    taken = {n.lower() for n in raw if isinstance(n, str)} if isinstance(raw, list) else set()
    try:
        answer = await _ai_client.complete_json(
            cfg, system=check.PLAN_SYSTEM,
            user=check.plan_prompt(rows, str(body.get("pack") or "")),
            schema=check.plan_schema(rows), schema_name="import_plan", temperature=0.2,
            quick=True, max_tokens=check.plan_tokens(rows))
    except _ai_client.AIError as e:
        return json_error(e.message, status=e.status)
    return json_ok({**check.read_plan(answer, rows, taken), "model": cfg["model"]})


async def post_import_summary(request: web.Request) -> web.Response:
    """Body: {pack, counts, rows: [{id, name, role, samples}], lost}. →
    {text, start: [ids]}."""
    got = await _start(request)
    if isinstance(got, web.Response):
        return got
    cfg, body = got
    facts = check.read_facts(body)
    if not facts["rows"]:
        return json_error("nothing to describe", status=400)
    try:
        answer = await _ai_client.complete_json(
            cfg, system=check.SUMMARY_SYSTEM, user=check.summary_prompt(facts),
            schema=check.summary_schema(facts), schema_name="import_summary", temperature=0.3,
            quick=True, max_tokens=500)
        return json_ok({**check.read_summary(answer, facts), "model": cfg["model"]})
    except _ai_client.AIError as e:
        return json_error(e.message, status=e.status)
    except ValueError as e:
        return json_error(f"the model's answer couldn't be used ({e})", status=502)

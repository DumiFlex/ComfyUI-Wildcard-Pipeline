"""POST /wp/api/preview/file-name — the name WP File Name will write.

The canvas already knows (or previews) every variable, so it sends their
values and this fills the template with the node's own code
(``engine/file_name.py``); the preview can't drift from the run.

Body:
    {
      "config": {"template", "separator", "max_length"},
      "vars": {<name>: <text> | {"items": [...], "sep": ...}},
      "axes", "negatives", "bools", "nums", "prev": the accessor tables,
      "seed": <int | null>, "frame": <0-based int | null>, "count": <int>
    }

Returns ``{"name", "missing": [...], "empty": [...]}``.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any

from aiohttp import web

from engine.file_name import parse_config, render
from engine.syntax.types import ListVar
from wp_api._helpers import json_error, json_ok

_TABLES = {
    "axes": "__wp_axes__",
    "negatives": "__wp_negatives__",
    "bools": "__wp_toggle_bools__",
    "nums": "__wp_slider_nums__",
}


def _vars(raw: Any) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for name, value in (raw.items() if isinstance(raw, dict) else []):
        if name.startswith("__"):
            continue
        if isinstance(value, dict):
            items = value.get("items")
            if isinstance(items, list):
                out[name] = ListVar(items=[str(v) for v in items], sep=str(value.get("sep", ", ")))
        elif isinstance(value, (str, int, float)):
            out[name] = str(value)
    return out


def _int(raw: Any) -> int | None:
    return raw if isinstance(raw, int) and not isinstance(raw, bool) else None


async def file_name_preview(request: web.Request) -> web.Response:
    try:
        body = await request.json()
    except Exception:
        return json_error("invalid JSON body", status=400)
    if not isinstance(body, dict):
        return json_error("body must be a JSON object", status=400)
    ctx = _vars(body.get("vars"))
    for key, table in _TABLES.items():
        value = body.get(key)
        if isinstance(value, dict):
            ctx[table] = value
    if isinstance(body.get("prev"), dict):
        ctx["__wp_prev__"] = _vars(body["prev"])
    got = render(
        parse_config(body.get("config")), ctx, datetime.now(),
        seed=_int(body.get("seed")), frame=_int(body.get("frame")),
        count=_int(body.get("count")) or 1,
    )
    return json_ok({"name": got.name, "missing": got.missing, "empty": got.empty})


def register(router) -> None:
    router.add_post("/wp/api/preview/file-name", file_name_preview)

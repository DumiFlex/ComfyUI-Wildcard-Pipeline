"""/wp/api/mascots: the settings and progress of the manager's mascots.

Values are the player's own JSON. What is in them is its business, and it
cleans and merges them itself; the server only keeps them and makes sure a
write never lands on something its sender hasn't seen.
"""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from typing import Any

from aiohttp import web

from wp_api._helpers import in_db_thread, json_error, json_ok

#: on: the switch. settings, save: the player's. pages: the manager's own easter eggs.
KINDS = ("on", "settings", "save", "pages")
#: Seven mascots with everything found are about 30 KB.
MAX_BYTES = 512 * 1024


def _read(conn: sqlite3.Connection, kind: str | None = None) -> dict[str, dict[str, Any]]:
    rows = conn.execute(
        "SELECT kind, value, rev FROM mascots WHERE ? IS NULL OR kind = ?", (kind, kind),
    ).fetchall()
    return {k: {"value": json.loads(value), "rev": rev} for k, value, rev in rows}


def _write(conn: sqlite3.Connection, kind: str, text: str, base: int | None) -> dict[str, Any]:
    now = datetime.now(timezone.utc).isoformat()
    with conn:
        conn.execute("BEGIN IMMEDIATE")
        now_kept = _read(conn, kind).get(kind) or {"value": None, "rev": 0}
        if base is not None and base != now_kept["rev"]:
            return {"saved": False, **now_kept}
        rev = now_kept["rev"] + 1
        conn.execute(
            "INSERT INTO mascots (kind, value, rev, updated_at) VALUES (?, ?, ?, ?) "
            "ON CONFLICT(kind) DO UPDATE SET value = excluded.value, rev = excluded.rev, "
            "updated_at = excluded.updated_at",
            (kind, text, rev, now),
        )
    return {"saved": True, "rev": rev}


async def get_mascots(request: web.Request) -> web.Response:
    """`?kind=on` asks for one of them only."""
    return json_ok(await in_db_thread(request, _read, request.query.get("kind")))


async def put_mascots(request: web.Request) -> web.Response:
    """Body: {value, rev?}. With `rev`, the write only counts when that is
    still the newest one (0: nothing there yet); otherwise the answer is
    `saved: false` with what is there, for the sender to merge."""
    kind = request.match_info["kind"]
    if kind not in KINDS:
        return json_error(f"kind must be one of {', '.join(KINDS)}", status=404)
    if (request.content_length or 0) > MAX_BYTES:
        return json_error("that is too much for a mascot", status=413)
    try:
        body = await request.json()
    except Exception:
        return json_error("invalid JSON body", status=400)
    if not isinstance(body, dict):
        return json_error("body must be a JSON object", status=400)
    value, rev = body.get("value"), body.get("rev")
    if not isinstance(value, bool if kind == "on" else dict):
        return json_error("value has the wrong type", status=400)
    if rev is not None and (not isinstance(rev, int) or isinstance(rev, bool)):
        return json_error("rev must be a number", status=400)
    text = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    if len(text) > MAX_BYTES:
        return json_error("that is too much for a mascot", status=413)
    return json_ok(await in_db_thread(request, _write, kind, text, rev))


def register(router) -> None:
    router.add_get("/wp/api/mascots", get_mascots)
    router.add_put("/wp/api/mascots/{kind}", put_mascots)

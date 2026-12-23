"""/wp/api/community/links: the share links of link-only community posts the
library holds, so the manager can ask the community about them.

The browser talks to the community itself. This only remembers, per post,
the token that opens it.
"""
from __future__ import annotations

import re
from datetime import datetime, timezone

from aiohttp import web

from wp_api._helpers import db_session, json_error, json_ok

_SLUG_RE = re.compile(r"[^/\s?#]{1,100}/[^/\s?#]{1,100}")
_TOKEN_RE = re.compile(r"[A-Za-z0-9_-]{16,64}")


async def get_links(request: web.Request) -> web.Response:
    with db_session(request) as conn:
        rows = conn.execute("SELECT slug, token FROM community_links").fetchall()
    return json_ok({"links": {slug: token for slug, token in rows}})


async def put_link(request: web.Request) -> web.Response:
    """Body: {slug, token}. A post has one link; a new one replaces it."""
    try:
        body = await request.json()
    except Exception:
        return json_error("invalid JSON body", status=400)
    if not isinstance(body, dict):
        return json_error("body must be a JSON object", status=400)
    slug, token = body.get("slug"), body.get("token")
    if not isinstance(slug, str) or not _SLUG_RE.fullmatch(slug):
        return json_error("slug must look like owner/name", status=400)
    if not isinstance(token, str) or not _TOKEN_RE.fullmatch(token):
        return json_error("that isn't a share link's token", status=400)
    now = datetime.now(timezone.utc).isoformat()
    with db_session(request) as conn, conn:
        conn.execute(
            "INSERT INTO community_links (slug, token, updated_at) VALUES (?, ?, ?) "
            "ON CONFLICT(slug) DO UPDATE SET token = excluded.token, "
            "updated_at = excluded.updated_at",
            (slug, token, now),
        )
    return json_ok({"slug": slug})


def register(router) -> None:
    router.add_get("/wp/api/community/links", get_links)
    router.add_put("/wp/api/community/links", put_link)

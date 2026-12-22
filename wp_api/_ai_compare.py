"""`POST /wp/api/ai/compare`: one prompt before and after the chat's proposed
changes, for the review window (`engine/ai/compare.py`). No model call."""
from __future__ import annotations

from typing import Any

from aiohttp import web

from engine.ai import compare as ai_compare
from engine.db.repositories import BundleRepository, ModuleRepository, TemplateRepository
from wp_api._ai_common import _MAX_PACK_BODY_BYTES, _body
from wp_api._helpers import in_db_thread, json_error, json_ok


async def post_compare(request: web.Request) -> web.Response:
    """Body: {changes: [{kind, id, type?, body, was?}], seed?, focus?}.
    `seed` is where the search for a seed that shows the change starts,
    `focus` the id of the change being looked at."""
    body = await _body(request, limit=_MAX_PACK_BODY_BYTES)
    if isinstance(body, web.Response):
        return body
    seed = body.get("seed", 1)
    if isinstance(seed, bool) or not isinstance(seed, int) \
            or not 0 < seed < ai_compare.MAX_SEED:
        return json_error("seed must be a whole number above 0", status=400)
    try:
        changes = ai_compare.clean_changes(body.get("changes"))
    except ai_compare.CompareError as e:
        return json_error(str(e), status=400)

    def run(conn: Any) -> dict[str, Any]:
        return ai_compare.compare(
            ModuleRepository(conn).list(), BundleRepository(conn).list(),
            TemplateRepository(conn).list(), changes, seed,
            str(body.get("focus") or "")[:8])

    try:
        return json_ok(await in_db_thread(request, run))
    except ai_compare.CompareError as e:
        return json_error(str(e), status=422)

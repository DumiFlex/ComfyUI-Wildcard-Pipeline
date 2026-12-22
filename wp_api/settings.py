"""/wp/api/settings — server-side preferences (see `engine/prefs.py`).

Settings that the server acts on (the `@{uuid}` recursion limit, database
backups) live here rather than in the browser, so every surface — canvas
runs, preview, Test Runner, boot-time backups — reads the same value.
"""
from __future__ import annotations

import json as _json
import sys
from pathlib import Path

from aiohttp import web

from engine import prefs
from wp_api._helpers import json_error, json_ok


async def get_settings(request: web.Request) -> web.Response:
    return json_ok(prefs.load())


async def put_settings(request: web.Request) -> web.Response:
    """Deep-merge a partial body. Invalid values are clamped or replaced by
    defaults (engine/prefs.py:normalize) rather than rejected, and the full
    resulting shape is returned so the client can show what actually stuck."""
    try:
        body = await request.json()
    except _json.JSONDecodeError:
        return json_error("invalid JSON body", status=400)
    if not isinstance(body, dict):
        return json_error("body must be an object", status=400)
    try:
        return json_ok(prefs.update(body))
    except OSError as e:
        return json_error(f"could not save settings: {e}", status=500)


def agent_setup() -> dict[str, str]:
    """The paths an MCP client needs to start `wp_agent` on this install:
    the Python ComfyUI runs on (the portable build's own) and the extension's
    `wp_agent` folder. Forward slashes, which every OS reads and JSON needs
    no escapes for."""
    agent = Path(__file__).resolve().parent.parent / "wp_agent"
    return {
        "python": Path(sys.executable).as_posix(),
        "agent": agent.as_posix(),
    }


async def get_agent_setup(request: web.Request) -> web.Response:
    return json_ok(agent_setup())


#: The routes each ComfyUI Manager registers (see the SPA's
#: `utils/comfy-manager-api.ts`): the custom node under `/manager`, the
#: Manager built into ComfyUI under `/v2/manager`.
MANAGER_PROBES = {"v3": "/manager/queue/status", "v4": "/v2/manager/queue/status"}


def manager_routes(app: web.Application) -> dict[str, bool]:
    """Which Managers have their routes on this server, read off the router.

    The SPA used to find out by fetching each Manager's routes, which left a
    404 in the browser console on every page of an install without one."""
    paths: set[str] = set()
    for resource in app.router.resources():
        info = resource.get_info()
        path = info.get("path") or info.get("formatter")
        if isinstance(path, str):
            paths.add(path)
    return {flavor: route in paths for flavor, route in MANAGER_PROBES.items()}


async def get_manager(request: web.Request) -> web.Response:
    return json_ok(manager_routes(request.app))


def register(router: web.UrlDispatcher) -> None:
    router.add_get("/wp/api/settings", get_settings)
    router.add_put("/wp/api/settings", put_settings)
    router.add_get("/wp/api/agent/setup", get_agent_setup)
    router.add_get("/wp/api/system/manager", get_manager)

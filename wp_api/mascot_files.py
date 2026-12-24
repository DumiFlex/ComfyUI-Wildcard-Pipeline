"""/wp/api/mascots/files: the mascots people add as files.

They are kept as `mascots/<id>.mascot` in our data folder, so every browser has
them and a file put in there by hand shows up too. The player asks for them
with the same four calls as in the DeepSeek Harness plugin:

    GET    /wp/api/mascots/files          {files: [names]}
    GET    /wp/api/mascots/files/<name>   one of them
    PUT    /wp/api/mascots/files/<name>   keep one
    DELETE /wp/api/mascots/files/<name>   take one out

Nothing here opens a file or runs anything from it. The page checks what is in
it before it uses anything, and only reads pictures and lists of steps.
"""
from __future__ import annotations

import asyncio
import os
import re
import uuid
from collections.abc import Awaitable, Callable
from pathlib import Path

from aiohttp import web

from wp_api._helpers import json_error, json_ok

MAX_BYTES = 8 * 1024 * 1024
MAX_FILES = 60
#: Names that are no path to anywhere else, and none that Windows keeps for itself.
_NAME = re.compile(
    r"(?!(?:con|prn|aux|nul|com\d|lpt\d)\.)[a-z0-9_][a-z0-9_-]{0,40}\.mascot", re.IGNORECASE)
#: How every zip starts.
_ZIP = b"PK\x03\x04"

Handler = Callable[[web.Request], Awaitable[web.StreamResponse]]


class _Full(Exception):
    pass


def folder() -> Path:
    """`mascots` in our data folder, or beside the library when that is
    somewhere of its own. Not created before there is something to keep."""
    from engine.db.connection import resolve_db_path_with_source, wp_data_dir

    base = None if os.environ.get("WP_DB_PATH") else wp_data_dir()
    return (base or resolve_db_path_with_source()[0].parent) / "mascots"


def _names(root: Path) -> list[str]:
    try:
        found = sorted(p.name for p in root.iterdir() if _NAME.fullmatch(p.name) and p.is_file())
    except FileNotFoundError:
        return []
    return found[:MAX_FILES]


def _load(file: Path) -> bytes | None:
    """None when it isn't there; one byte too many when it is too large."""
    if not file.is_file():
        return None
    with file.open("rb") as f:
        return f.read(MAX_BYTES + 1)


def _keep(root: Path, name: str, data: bytes) -> None:
    there = _names(root)
    if len(there) >= MAX_FILES and name not in there:
        raise _Full
    root.mkdir(parents=True, exist_ok=True)
    # First beside it, so a full disk never leaves half a mascot.
    part = root / f".{name}.{uuid.uuid4().hex}"
    try:
        part.write_bytes(data)
        part.replace(root / name)
    finally:
        part.unlink(missing_ok=True)


async def _body(request: web.Request) -> bytes | None:
    """What was sent, or None when it is too much. Counted while it comes in:
    the length a request states may be missing or wrong."""
    if (request.content_length or 0) > MAX_BYTES:
        return None
    data = bytearray()
    async for chunk in request.content.iter_chunked(64 * 1024):
        data += chunk
        if len(data) > MAX_BYTES:
            return None
    return bytes(data)


def _ours(handler: Handler) -> Handler:
    """Only the manager's own page. Another page in the same browser can send
    requests here too, but not with a header of its own."""
    async def guarded(request: web.Request) -> web.StreamResponse:
        site = request.headers.get("Sec-Fetch-Site", "same-origin")
        if request.headers.get("X-Pixel-Mascots") != "1" or site != "same-origin":
            return json_error("not from here", status=403)
        name = request.match_info.get("name")
        if name is not None and not _NAME.fullmatch(name):
            return json_error("not a name for a mascot", status=400)
        try:
            return await handler(request)
        except OSError as e:
            return json_error(e.strerror or "the mascots' folder can't be used", status=500)
    return guarded


async def list_files(_request: web.Request) -> web.Response:
    return json_ok({"files": await asyncio.to_thread(_names, folder())})


async def get_file(request: web.Request) -> web.Response:
    data = await asyncio.to_thread(_load, folder() / request.match_info["name"])
    if data is None:
        return json_error("not here", status=404)
    if len(data) > MAX_BYTES:
        return json_error("too large", status=413)
    return web.Response(body=data, content_type="application/octet-stream", headers={
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "attachment",
    })


async def put_file(request: web.Request) -> web.Response:
    data = await _body(request)
    if data is None:
        return json_error("too large", status=413)
    if not data.startswith(_ZIP):
        return json_error("not a .mascot", status=400)
    try:
        await asyncio.to_thread(_keep, folder(), request.match_info["name"], data)
    except _Full:
        return json_error(f"there are {MAX_FILES} already", status=409)
    return json_ok({"ok": True})


async def delete_file(request: web.Request) -> web.Response:
    file = folder() / request.match_info["name"]
    await asyncio.to_thread(file.unlink, missing_ok=True)
    return json_ok({"ok": True})


def register(router: web.UrlDispatcher) -> None:
    router.add_get("/wp/api/mascots/files", _ours(list_files))
    router.add_get("/wp/api/mascots/files/{name}", _ours(get_file))
    router.add_put("/wp/api/mascots/files/{name}", _ours(put_file))
    router.add_delete("/wp/api/mascots/files/{name}", _ours(delete_file))

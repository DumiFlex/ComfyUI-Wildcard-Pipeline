"""The workflow inside a picture ComfyUI saved (a PNG's ``workflow`` text)."""
from __future__ import annotations

import struct
import zlib

#: Most characters a text chunk may unpack to; a workflow has a few hundred
#: thousand, a small file made to fill the memory has billions.
MAX_TEXT = 64_000_000
SIGNATURE = b"\x89PNG\r\n\x1a\n"


class PictureError(ValueError):
    """The file isn't a PNG, or holds no workflow."""


def _unzip(data: bytes) -> bytes:
    d = zlib.decompressobj()
    out = d.decompress(data, MAX_TEXT + 1)
    if len(out) > MAX_TEXT:
        raise PictureError("The text in this picture is too large to be a workflow.")
    return out


def _text(kind: bytes, data: bytes) -> tuple[bytes, bytes]:
    """(keyword, text) of one text chunk."""
    key, _, rest = data.partition(b"\0")
    if kind == b"zTXt":
        return key, _unzip(rest[1:]) if key == b"workflow" else b""
    if kind == b"iTXt" and len(rest) >= 2:
        packed, body = rest[0], rest[2:]
        for _ in range(2):  # language, translated keyword
            body = body.partition(b"\0")[2]
        return key, _unzip(body) if packed and key == b"workflow" else body
    return key, rest


def workflow_text(raw: bytes) -> str:
    """The saved workflow (JSON) in a PNG's bytes."""
    if not raw.startswith(SIGNATURE):
        raise PictureError("This isn't a PNG. Only PNG pictures saved by ComfyUI hold their "
                           "workflow.")
    at = len(SIGNATURE)
    while at + 8 <= len(raw):
        size, kind = struct.unpack(">I4s", raw[at:at + 8])
        if kind in (b"tEXt", b"zTXt", b"iTXt"):
            try:
                key, text = _text(kind, raw[at + 8:at + 8 + size])
            except zlib.error as exc:
                raise PictureError(f"The text in this picture is damaged ({exc}).") from exc
            if key == b"workflow":
                # A tEXt chunk is Latin-1 by the book; ComfyUI writes plain
                # ASCII there, other tools UTF-8.
                return text.decode("utf-8", "replace")
        at += 12 + size
    raise PictureError("This picture holds no workflow: ComfyUI puts one in when Save Image writes "
                       "it, and many sites and apps take it out again.")

"""Per-frame prompt and negative for WP_PromptAssembler.

Inside a WP Context Loop a frame may have its own template and / or negative
template (the node's ``wp_frames`` input, JSON
``{"<0-based frame>": {"template"?: str, "negative"?: str}}``); every other
frame uses the node's own. TS mirror: ``src/extension/assembler-frames.ts``.
Pure: no ComfyUI imports.
"""
from __future__ import annotations

import json
from typing import Any

KEYS = ("template", "negative")


def parse(raw: Any) -> dict[int, dict[str, str]]:
    """The stored value as ``{frame: {key: text}}``; anything broken is
    dropped quietly, an unreadable value is no frames."""
    data = raw
    if isinstance(raw, str):
        if not raw.strip():
            return {}
        try:
            data = json.loads(raw)
        except ValueError:
            return {}
    if not isinstance(data, dict):
        return {}
    out: dict[int, dict[str, str]] = {}
    for k, v in data.items():
        if not isinstance(k, str) or not k.isdigit() or not isinstance(v, dict):
            continue
        entry = {key: v[key] for key in KEYS if isinstance(v.get(key), str)}
        if entry:
            out[int(k)] = entry
    return out


def at_frame(template: Any, negative: Any, raw: Any, index: int | None) -> tuple[Any, Any]:
    """``(template, negative)`` as frame ``index`` uses them: a text of the
    frame's own wins (over a wired template too), else the node's."""
    if index is None:
        return template, negative
    entry = parse(raw).get(int(index))
    if not entry:
        return template, negative
    return entry.get("template", template), entry.get("negative", negative)

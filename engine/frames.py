"""Variables kept from one loop frame to the next (schema v15).

A WP Context Loop hands ComfyUI a LIST of frames, and every later node runs
once per frame, so on its own frame k knows nothing of how frame k-1 ended.
Three features need exactly that:

- **Keep across frames**: a derivation action with ``keep: true``. The
  variable it writes starts the next frame with the value it ended this one
  with; a later keep write overrides it from there on.
- **``$name.prev``**: the value ``name`` had at the end of the previous frame
  (empty on the first frame and on a single image). Reserved like ``neg`` /
  ``bool`` / ``num``.
- **No repeats**: a wildcard row with ``no_repeat``, which leaves out the
  options the earlier frames took (``engine/modules/_no_repeat.py``). Its
  table stays with the node.

How it runs: ComfyUI calls a list-mapped node once per frame, in frame order
(docs.comfy.org › Lists), so each WP Context remembers its own last frame in
:data:`MEMORY`, keyed by its graph id and the Loop run. At the start of a
frame it puts the remembered kept values back (an upstream node's own keep
of the same frame wins, being more recent) and files the remembered
variables as ``__wp_prev__``. Both tables also ride on to later nodes, so an
Assembler can read ``$name.prev``.

Frames a Loop bypasses still have to happen for this to stay true, so when a
chain uses one of them the Loop sends them along as *ghost* frames
(``__wp_ghosts__``) on the next kept frame; each Context runs them quietly
first and hands its ghost outputs on.

One case stays a real circle: a node reading a variable that only a LATER
node keeps. In a true loop it would see the later node's last write; here
that node has not run yet. The conflict scanner warns about it
(``keep_written_later``).
"""
from __future__ import annotations

import copy
import json
import re
import threading
from collections import OrderedDict
from typing import Any

from engine.modules._no_repeat import USED_KEY

#: The accessor that reads a variable's value at the end of the previous
#: frame (`$name.prev`). Reserved: no `accepts` tag group may use it.
PREV_ACCESSOR = "prev"

#: ``{name: value}`` the variables a derivation kept this frame (and the
#: kept ones an earlier node handed on). Cross-node internal.
KEEP_KEY = "__wp_keep__"

#: ``{name: value}``: every variable as this node saw it at the end of the
#: previous frame. What `$name.prev` reads. Cross-node internal.
PREV_KEY = "__wp_prev__"

#: Frames the Loop bypassed just before this one, as payloads
#: (``{"context", "internals"}``), oldest first. Cross-node internal.
GHOSTS_KEY = "__wp_ghosts__"

#: One token per Loop run, so a Context's frame memory never mixes runs.
LOOP_RUN_KEY = "__wp_loop_run__"

_SAFE_NAME = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")
#: `$name.prev` / `$name.K.prev` in text, the way the tokenizer reads it.
PREV_READ_RE = re.compile(r"(?<!\$)\$[A-Za-z_][A-Za-z0-9_]*(?:\.\d+)?\.prev\b")


def mark_keep(ctx: Any, name: str, value: Any) -> None:
    """File ``name`` as kept across frames with its current value."""
    if not isinstance(ctx, dict) or not name:
        return
    table = ctx.get(KEEP_KEY)
    if not isinstance(table, dict):
        table = {}
    else:
        table = dict(table)
    table[name] = value
    ctx[KEEP_KEY] = table


def refresh_keep(ctx: dict[str, Any]) -> dict[str, Any]:
    """The keep table with each name's value as the frame ended (a later
    plain write to a kept variable is what the next frame starts from)."""
    table = ctx.get(KEEP_KEY)
    if not isinstance(table, dict) or not table:
        return {}
    out = {name: ctx.get(name, value) for name, value in table.items()}
    ctx[KEEP_KEY] = out
    return out


def prev_value(table: Any, name: str) -> Any:
    """`$name.prev`: the value from the previous frame, or None."""
    if not isinstance(table, dict):
        return None
    return table.get(name)


def public_vars(ctx: dict[str, Any]) -> dict[str, Any]:
    """The user-facing variables of ``ctx`` (no ``__`` engine keys)."""
    return {k: v for k, v in ctx.items() if isinstance(k, str) and not k.startswith("__")}


# ── does a chain use it? ────────────────────────────────────────────────────


def _action_keeps(node: Any) -> bool:
    if isinstance(node, dict):
        if node.get("keep") is True and isinstance(node.get("target_var"), str):
            return True
        if node.get("no_repeat") is True:
            return True
        var = node.get("var")
        if isinstance(var, str) and var.endswith("." + PREV_ACCESSOR):
            return True
        return any(_action_keeps(v) for v in node.values())
    if isinstance(node, list):
        return any(_action_keeps(v) for v in node)
    if isinstance(node, str):
        return PREV_READ_RE.search(node) is not None
    return False


def uses_frames(node: Any) -> bool:
    """Whether a module list / payload (or any JSON-ish value) keeps a
    variable across frames, reads ``$name.prev`` or has a No repeats row."""
    return _action_keeps(node)


def prompt_uses_frames(prompt: Any) -> bool:
    """Whether any node of a ComfyUI prompt (API graph) uses one of them: a
    WP Context module that keeps a variable, reads `.prev` or has No repeats
    on, or any text
    input (an Assembler template, an Injector row) that reads `.prev`."""
    if not isinstance(prompt, dict):
        return False
    for node in prompt.values():
        inputs = node.get("inputs") if isinstance(node, dict) else None
        if not isinstance(inputs, dict):
            continue
        for value in inputs.values():
            if not isinstance(value, str):
                continue
            if PREV_READ_RE.search(value):
                return True
            if '"keep"' in value or '"no_repeat"' in value:
                try:
                    if uses_frames(json.loads(value)):
                        return True
                except (ValueError, TypeError):
                    continue
    return False


_PROMPT_SCAN: tuple[dict[str, Any], bool] | None = None


def frames_wanted(prompt: Any) -> bool:
    """Whether bypassed frames must still run quietly in this prompt: some
    node keeps a variable, reads `.prev` or has No repeats on. Without a prompt (tests, direct
    calls) the answer is yes. Remembers the last prompt it scanned, by the
    object itself (an ``id`` can be reused once a prompt is freed)."""
    global _PROMPT_SCAN
    if not isinstance(prompt, dict):
        return True
    if _PROMPT_SCAN is not None and _PROMPT_SCAN[0] is prompt:
        return _PROMPT_SCAN[1]
    used = prompt_uses_frames(prompt)
    _PROMPT_SCAN = (prompt, used)
    return used


# ── a Context's memory of its last frame ────────────────────────────────────


class FrameMemory:
    """What each WP Context ended its last frame with, per Loop run.

    Process-local and small (the newest ``cap`` node runs). A frame only
    reads a memory from an EARLIER frame of the same run, so a stale entry
    (a cached Loop re-using its token) is ignored rather than trusted.
    """

    def __init__(self, cap: int = 256) -> None:
        self._data: OrderedDict[tuple[str, str], dict[str, Any]] = OrderedDict()
        self._cap = cap
        self._lock = threading.Lock()

    def last(self, node_id: str, run: str, frame: int) -> dict[str, Any] | None:
        """The memory of a frame before ``frame``, or None."""
        if not run:
            return None
        with self._lock:
            got = self._data.get((node_id, run))
        if not isinstance(got, dict) or int(got.get("frame", -1)) >= frame:
            return None
        return got

    def put(self, node_id: str, run: str, frame: int, ctx: dict[str, Any]) -> None:
        """Remember how ``frame`` ended at this node."""
        if not run:
            return
        keep = refresh_keep(ctx)
        flags = ctx.get("__wp_internal_flags__")
        negs = ctx.get("__wp_negatives__")
        entry = {
            "frame": frame,
            "used": ctx.pop(USED_KEY, None) or {},
            "vars": public_vars(ctx),
            "keep": dict(keep),
            "flags": {k: True for k in keep if isinstance(flags, dict) and flags.get(k)},
            "negs": {
                k: list(negs[k]) for k in keep
                if isinstance(negs, dict) and isinstance(negs.get(k), list)
            },
        }
        with self._lock:
            self._data[(node_id, run)] = entry
            self._data.move_to_end((node_id, run))
            while len(self._data) > self._cap:
                self._data.popitem(last=False)

    def clear(self) -> None:
        with self._lock:
            self._data.clear()


MEMORY = FrameMemory()


def start_frame(ctx: dict[str, Any], memory: dict[str, Any] | None) -> list[str]:
    """Open a frame at a node: put back the variables it kept last frame,
    file last frame's variables for `$name.prev` and hand on which options
    its No repeats rows have used. Returns the names it put
    back.

    An upstream node's keep of the same variable on THIS frame is more recent
    than this node's memory of the last one, so it wins.
    """
    upstream_keep = ctx.get(KEEP_KEY)
    upstream_keep = dict(upstream_keep) if isinstance(upstream_keep, dict) else {}
    restored: list[str] = []
    if memory is None:
        ctx[PREV_KEY] = {}
        ctx[USED_KEY] = {}
        if upstream_keep:
            ctx[KEEP_KEY] = upstream_keep
        return restored
    ctx[PREV_KEY] = dict(memory.get("vars") or {})
    ctx[USED_KEY] = copy.deepcopy(memory.get("used") or {})
    own = memory.get("keep") or {}
    merged = dict(own)
    merged.update(upstream_keep)
    flags = memory.get("flags") or {}
    negs = memory.get("negs") or {}
    for name, value in own.items():
        if name in upstream_keep:
            continue
        ctx[name] = value
        restored.append(name)
        if flags.get(name):
            table = ctx.get("__wp_internal_flags__")
            table = dict(table) if isinstance(table, dict) else {}
            table[name] = True
            ctx["__wp_internal_flags__"] = table
        if name in negs:
            table = ctx.get("__wp_negatives__")
            table = dict(table) if isinstance(table, dict) else {}
            table[name] = list(negs[name])
            ctx["__wp_negatives__"] = table
    if merged:
        ctx[KEEP_KEY] = merged
    return restored


def safe_name(name: str) -> bool:
    return bool(_SAFE_NAME.fullmatch(name or ""))

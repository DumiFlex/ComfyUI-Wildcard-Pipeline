"""POST /wp/api/preview/resolve — assembler-preview RNG-faithful resolve.

Frontend assembler widget calls this to get the same `(name → value)`
map a real WP_Context chain would produce at run time when every node
is seeded with the supplied seed (default 42). Returning ground truth
from the engine guarantees the preview matches what the user sees on
queue without porting Python's MT19937 to JS.

Body shape:
    {
      "chain": [<modules-list-step-1>, <modules-list-step-2>, ...],
      "seed": <int, default 42>,
      "seeds": [<int | null per step>, ...],  (optional)
      "frame": <int, 0-based Context Loop frame>,  (optional)
      "holds": [<int | null per step>, ...],  (optional)
      "orders": [[<this frame>, <held>, <frame 0>] | null per step, ...],  (optional)
      "start": {"vars": {<name>: <text>}, "internal": [<name>, ...]},  (optional)
      "history": [{"seeds": [...], "start": {...}, "chain"?: [...]}, ...],  (optional)
      "sweep": <the Loop config's `sweep` block>,  (optional)
      "internal": <true: keep variables marked internal>  (optional)
    }

`seeds[i]` is step i's own seed (the Assembler sends each Context's seed
widget, so the preview is what Run prints and follows a seed change);
a missing or null entry uses `seed`.

Inside a WP Context Loop the Assembler previews one frame: `frame` is its
0-based index, `holds[i]` step i's frame-0 seed (what its held rows roll on)
and `start` what the Loop writes on that frame (`$iteration` …), which the
run starts from, as each frame of a real run does. `history` holds frames
0..frame-1 the same way: when the chain keeps a variable across frames or
reads `$name.prev`, or a wildcard row has No repeats on, they run first so
frame `frame` starts from what they kept and used (the answer then carries
`prev`, last frame's variables). `sweep` pins the swept wildcards per frame
and, with "hold other picks", rolls the rest on frame 0's seed, as the Loop
does. `orders[i]` says where step i's rows in order stand (`_orders`);
history entries carry their own.

Each `modules-list-step-N` is the same list shape ContextWidget
serialises into a node's `modules` widget value: list of module dicts
with `id`, `type`, `enabled`, `payload`, `entries`, `instance`, ...

Returns:
    {"resolved": {<name>: <value>, ...},
     "axes": {<binding>: {<AXIS>: <tag>} | [{<AXIS>: <tag>}, ...], ...},
     "negatives": {<binding>: [{"text", "pick", "source"}, ...], ...}}

Empty chain or any malformed step → empty resolved map (never 500).
"""
from __future__ import annotations

import asyncio
import logging
import sqlite3
from typing import Any, cast

from aiohttp import web

from engine import frames as frames_mod
from engine.context import strip_engine_internals, strip_internals
from engine.db.connection import get_connection
from engine.db.migrations import migrate_once
from engine.db.repositories import ModuleNotFound, ModuleRepository
from engine.log_once import log_once
from engine.modules._in_order import ORDER_KEY
from engine.modules._no_repeat import LOOP_COUNT_KEY, USED_KEY
from engine.modules.snapshot import ref_seed_uuids, walk_transitive_refs
from engine.pipeline import FRAME0_CTX_KEY, PipelineEngine
from engine.seed_derive import MAX_SAFE_SEED
from engine.sweep import PIN_KEY, parse_sweep, sweep_frames
from engine.syntax.types import ListVar
from wp_api._helpers import json_error, json_ok

logger = logging.getLogger(__name__)


def _build_catalog(modules: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    """Wildcard subset → SnapshotEntry-shaped catalog keyed by uuid.

    Mirrors `wp_nodes/types.py:deserialize_node_input` so the engine
    sees the same shape it gets at run time.
    """
    catalog: dict[str, dict[str, Any]] = {}
    for m in modules:
        if not isinstance(m, dict) or m.get("type") != "wildcard":
            continue
        mid = m.get("id")
        if not isinstance(mid, str):
            continue
        payload = m.get("payload")
        if not isinstance(payload, dict):
            continue
        meta = _got if isinstance(_got := m.get("meta"), dict) else {}
        catalog[mid] = {
            "snapshot_version": 1,
            "uuid": mid,
            "type": "wildcard",
            "name": meta.get("name", "") if isinstance(meta, dict) else "",
            "payload": payload,
            "payload_hash": m.get("payload_hash") or "",
            "source": {"kind": "user"},
        }
    return catalog


class _LibraryReader:
    """One library connection for a whole preview request, opened on first
    use (and migrated once per process, `migrate_once`), closed by `close`.
    A preview used to open a connection and run the full `migrate` for every
    chain step of every keystroke."""

    def __init__(self) -> None:
        self._conn: sqlite3.Connection | None = None
        self._repo: ModuleRepository | None = None
        self._failed = False

    def repo(self) -> ModuleRepository | None:
        if self._repo is None and not self._failed:
            try:
                self._conn = get_connection()
            except Exception:
                self._failed = True
                return None
            try:
                migrate_once(self._conn)
                self._repo = ModuleRepository(self._conn)
            except Exception:
                self.close()
                self._failed = True
        return self._repo

    def close(self) -> None:
        if self._conn is not None:
            self._conn.close()
        self._conn = None
        self._repo = None


def _expand_with_db(
    catalog: dict[str, dict[str, Any]],
    modules: list[dict[str, Any]] | None = None,
    reader: _LibraryReader | None = None,
) -> dict[str, dict[str, Any]]:
    """Pull in nested `@{uuid}` refs from the live DB so preview can
    resolve them — mirrors `wp_nodes/context_node.py:_expand_catalog_via_live_db`.

    `modules` matters for the same reason it does there: a `@{uuid}` written on
    a derivation action (or its per-instance override) is invisible to a walk
    seeded from wildcard uuids alone. Preview has to seed identically or it
    reports a pool the engine will not use — which is exactly how the
    "SPA says 1 of 11, the graph says 0 of 10" split arose.

    Failure-tolerant: any DB hiccup returns the embedded catalog
    unchanged and the resolver falls back to the standard
    "unknown ref" warning at expand time.
    """
    seeds = ref_seed_uuids(modules)
    if not catalog and not seeds:
        return catalog
    own = reader is None
    lib = reader if reader is not None else _LibraryReader()
    repo = lib.repo()
    if repo is None:
        return catalog

    def _fetch(uuid: str) -> dict[str, Any] | None:
        embedded = catalog.get(uuid)
        if embedded is not None:
            return {
                "id": uuid,
                "type": embedded["type"],
                "name": embedded.get("name", ""),
                "payload": embedded["payload"],
                "payload_hash": embedded.get("payload_hash", ""),
            }
        try:
            return repo.get(uuid)
        except ModuleNotFound:
            return None
        except Exception:
            return None

    roots = list(catalog.keys()) + [u for u in sorted(seeds) if u not in catalog]
    try:
        walk = walk_transitive_refs(roots, fetch_module=_fetch)
    finally:
        # Every preview request used to leave this connection open.
        if own:
            lib.close()
    return cast("dict[str, dict[str, Any]]", walk.snapshots)


def _jsonify_resolved(resolved: dict[str, Any]) -> dict[str, Any]:
    """Make a resolved ctx map JSON-serialisable. A multi-pick var is a
    `ListVar` dataclass (engine/syntax/types.py) that aiohttp's JSON encoder
    can't handle — without this the endpoint 500s. Emit it as
    ``{"items": [...], "sep": ...}`` so the TS preview can join (bare $name)
    or index ($name.K) it, matching the engine's resolution exactly."""
    out: dict[str, Any] = {}
    for k, v in resolved.items():
        out[k] = {"items": list(v.items), "sep": v.sep} if isinstance(v, ListVar) else v
    return out


async def resolve_preview(request: web.Request) -> web.Response:
    try:
        body = await request.json()
    except Exception:
        return json_error("invalid JSON body", status=400)
    if not isinstance(body, dict):
        return json_error("body must be a JSON object", status=400)

    chain = body.get("chain")
    if not isinstance(chain, list):
        return json_error("chain must be a list", status=400)

    try:
        seed = int(body.get("seed", 42))
    except (TypeError, ValueError):
        return json_error("seed must be an integer", status=400)

    # Optional per-step seeds (the Assembler sends each Context's own seed so
    # the preview is what Run prints); a missing / null / bad entry falls back
    # to `seed`. Masked to 50 bits like `effective_chain_seed`.
    step_seeds = _seeds(body.get("seeds"), seed)

    frame = body.get("frame", 0)
    if not isinstance(frame, int) or isinstance(frame, bool) or frame < 0:
        frame = 0
    hold_seeds: list[int | None] = []
    raw_holds = body.get("holds")
    if isinstance(raw_holds, list):
        for v in raw_holds:
            ok = isinstance(v, int) and not isinstance(v, bool)
            hold_seeds.append((v & MAX_SAFE_SEED) if ok else None)
    start = _start_frame(body.get("start"))
    orders = _orders(body.get("orders"))
    history = _history(body.get("history"), seed, frame)
    sweep = _Sweep(body.get("sweep"))

    # The engine run reads the library and rolls every step: off the event
    # loop, since previews run on every keystroke.
    return json_ok(await asyncio.to_thread(
        _resolve, chain, seed, step_seeds, frame, hold_seeds, start, history, sweep,
        body.get("internal") is True, orders,
    ))


def _orders(raw: Any) -> list[tuple[int, int, int] | None]:
    """Per step, where its rows in order stand (engine/modules/_in_order.py):
    ``[this frame, held, frame 0]``; None falls back to the step's seeds."""
    out: list[tuple[int, int, int] | None] = []
    for item in raw if isinstance(raw, list) else []:
        ok = isinstance(item, list) and len(item) == 3 and all(
            isinstance(v, int) and not isinstance(v, bool) and v >= 0 for v in item
        )
        out.append((item[0], item[1], item[2]) if ok else None)
    return out


def _seeds(raw: Any, seed: int) -> list[int]:
    """Per-step seeds, masked to 50 bits like `effective_chain_seed`; a
    missing / null / bad entry falls back to `seed`."""
    out: list[int] = []
    if isinstance(raw, list):
        for v in raw:
            ok = isinstance(v, int) and not isinstance(v, bool)
            out.append((v & MAX_SAFE_SEED) if ok else seed)
    return out


def _history(raw: Any, seed: int, frame: int) -> list[_FrameRun]:
    """Frames 0..frame-1 as sent (each `{"seeds", "start", "chain"?}`), for keep across
    frames and `$name.prev`. Anything but exactly that many frames (capped
    at MAX_HISTORY) is no history."""
    if not isinstance(raw, list) or frame < 1 or frame > MAX_HISTORY or len(raw) != frame:
        return []
    out: list[_FrameRun] = []
    for k, item in enumerate(raw):
        entry = item if isinstance(item, dict) else {}
        own = entry.get("chain")
        out.append(_FrameRun(
            k, _seeds(entry.get("seeds"), seed), _start_frame(entry.get("start")),
            own if isinstance(own, list) else None, _orders(entry.get("orders")),
        ))
    return out


def _start_frame(raw: Any) -> tuple[dict[str, str], list[str]]:
    """The Loop's variables for the frame previewed (`$iteration` …) and the
    ones it marks internal; empty for a bad or missing `start`."""
    if not isinstance(raw, dict):
        return {}, []
    vars_raw = raw.get("vars")
    names = raw.get("internal")
    out = {
        str(k): str(v) for k, v in (vars_raw.items() if isinstance(vars_raw, dict) else [])
        if isinstance(k, str) and k and not k.startswith("__") and isinstance(v, (str, int, float))
        and not isinstance(v, bool)
    }
    listed = names if isinstance(names, list) else []
    internal = [n for n in listed if isinstance(n, str) and n in out]
    return out, internal


def _start_ctx(start: tuple[dict[str, str], list[str]], first_frame: bool) -> dict[str, Any]:
    """The context a frame's run starts from: the Loop's variables (frame 0's
    counter for the held rows' base pass) and their internal flags."""
    values, internal = start
    ctx: dict[str, Any] = dict(values)
    total = next((v for name, v in values.items() if name.endswith("_total")), "")
    if total.isdigit():
        ctx[LOOP_COUNT_KEY] = int(total)
    if first_frame:
        for name in values:
            if name.endswith("_total") or name.endswith("_value"):
                continue
            ctx[name] = "1"
    if internal:
        ctx["__wp_internal_flags__"] = {n: True for n in internal}
    return ctx


def _holds_any(chain: list[Any]) -> bool:
    return any(
        isinstance(m, dict) and isinstance(m.get("instance"), dict)
        and m["instance"].get("seed_scope") == "hold"
        for step in chain if isinstance(step, list) for m in step
    )


#: Earlier frames a preview may replay for keep across frames / `.prev`.
MAX_HISTORY = 64


class _Sweep:
    """A Context Loop sweep as the run applies it to frame ``k``: the swept
    wildcards' pins (``engine/sweep.py``) and, with "hold other picks", every
    step rolling on its frame-0 seed."""

    def __init__(self, raw: Any) -> None:
        cfg = parse_sweep(raw)
        self.pins: list[dict[str, str]] = (
            sweep_frames(cfg["axes"], cfg["limit"]) if cfg["enabled"] and cfg["axes"] else []
        )
        self.hold = bool(cfg["hold_others"]) and bool(self.pins)

    def at(self, frame: int) -> dict[str, str] | None:
        return dict(self.pins[frame % len(self.pins)]) if self.pins else None


_NO_SWEEP = _Sweep(None)


class _FrameRun:
    """What one frame's preview run needs: its 0-based index, each step's
    seed, what the Loop writes on it (`$iteration` …) and, when the frame's
    modules differ from the frame previewed (a row switched per frame), its
    own chain."""

    def __init__(
        self, frame: int, step_seeds: list[int],
        start: tuple[dict[str, str], list[str]],
        chain: list[Any] | None = None,
        orders: list[tuple[int, int, int] | None] | None = None,
    ) -> None:
        self.frame = frame
        self.step_seeds = step_seeds
        self.start = start
        self.chain = chain
        self.orders = orders or []


def _resolve(
    chain: list[Any],
    seed: int,
    step_seeds: list[int],
    frame: int = 0,
    hold_seeds: list[int | None] | None = None,
    start: tuple[dict[str, str], list[str]] = ({}, []),
    history: list[_FrameRun] | None = None,
    sweep: _Sweep = _NO_SWEEP,
    keep_internal: bool = False,
    orders: list[tuple[int, int, int] | None] | None = None,
) -> dict[str, Any]:
    """Resolve frame ``frame``. With ``history`` (frames 0..frame-1, sent
    when the chain keeps a variable across frames, reads `.prev` or has a No
    repeats row) those
    frames run first, each step remembering how it ended, as a real run's
    WP Context nodes do (``engine/frames.py``)."""
    reader = _LibraryReader()
    memory = frames_mod.FrameMemory() if history else None
    try:
        for past in history or []:
            _run_frame(chain, seed, past, hold_seeds or [], sweep, reader, memory)
        ctx = _run_frame(
            chain, seed, _FrameRun(frame, step_seeds, start, orders=orders),
            hold_seeds or [], sweep, reader, memory,
        )
    finally:
        reader.close()

    # The rolled `accepts` axes ride alongside, keyed by binding exactly as
    # `__wp_axes__` stores them. `strip_internals` drops that table, and
    # without it the preview could only guess `$var.AXIS` from the wildcard's
    # tag list — printing "sandals" beside an option that carries no shoes.
    axes = ctx.get("__wp_axes__")
    # Send-to-negative: each variable's negatives, so the Assembler preview
    # can build its negative locally from whatever its template uses.
    negs = ctx.get("__wp_negatives__")
    out: dict[str, Any] = {
        "resolved": _jsonify_resolved(
            # A file name may use a variable that is only hidden from the prompt.
            strip_engine_internals(ctx) if keep_internal else strip_internals(ctx),
        ),
        "axes": axes if isinstance(axes, dict) else {},
        "negatives": negs if isinstance(negs, dict) else {},
    }
    # `$name.prev`: what each variable ended the previous frame with.
    prev = ctx.get(frames_mod.PREV_KEY)
    if memory is not None and isinstance(prev, dict):
        out["prev"] = _jsonify_resolved(frames_mod.public_vars(prev))
    return out


def _run_frame(
    chain: list[Any],
    seed: int,
    run: _FrameRun,
    holds: list[int | None],
    sweep: _Sweep,
    reader: _LibraryReader,
    memory: frames_mod.FrameMemory | None,
) -> dict[str, Any]:
    """One frame through every step, upstream → downstream. Each step's
    modules run in their own PipelineEngine.run() with its step seed; the
    earlier ctx feeds the next step. The catalog accumulates wildcards from
    every step + their nested refs from the live DB."""
    frame = run.frame
    chain = run.chain if run.chain is not None else chain
    ctx: dict[str, Any] = _start_ctx(run.start, frame == 0)
    pins = sweep.at(frame)
    if pins is not None:
        ctx[PIN_KEY] = pins
    # A later frame with held rows: run frame 0 beside it, so each held row's
    # base pass starts from what that step saw on frame 0 (as a real run's
    # `__wp_frame0__` does) and keeps frame 0's pick.
    ctx0: dict[str, Any] | None = (
        _start_ctx(run.start, True) if frame > 0 and _holds_any(chain) else None
    )
    pins0 = sweep.at(0)
    if ctx0 is not None and pins0 is not None:
        ctx0[PIN_KEY] = pins0
    accum_catalog: dict[str, dict[str, Any]] = {}
    for i, step in enumerate(chain):
        if not isinstance(step, list):
            continue
        step_seed = run.step_seeds[i] if i < len(run.step_seeds) else seed
        hold = holds[i] if i < len(holds) else None
        # Sweep with "hold other picks": every frame rolls the rest on the
        # frame-0 seed (wp_nodes/context_node.py), so only the pins change.
        if sweep.hold and hold is not None:
            step_seed = hold
        order = run.orders[i] if i < len(run.orders) else None
        for target, here in ((ctx, 0), (ctx0, 2)):
            if target is None:
                continue
            target.pop(ORDER_KEY, None)
            if order is not None:
                target[ORDER_KEY] = (order[1] if sweep.hold else order[here], order[1])
        modules = [m for m in step if isinstance(m, dict)]
        accum_catalog.update(_build_catalog(modules))
        # Re-expand each step so newly-introduced wildcards pull their
        # nested deps too. walk_transitive_refs is idempotent.
        accum_catalog = _expand_with_db(accum_catalog, modules, reader)
        ctx["__wp_catalog__"] = accum_catalog
        if memory is not None:
            frames_mod.start_frame(ctx, memory.last(str(i), "preview", frame))
        try:
            if ctx0 is not None:
                ctx0["__wp_catalog__"] = accum_catalog
                if memory is not None:
                    ctx0[USED_KEY] = {}
                ctx[FRAME0_CTX_KEY] = {**ctx0}
                ctx0 = PipelineEngine().run(
                    modules, ctx=ctx0, seed=hold if hold is not None else step_seed,
                )
            ctx = PipelineEngine().run(
                modules, ctx=ctx, seed=step_seed,
                hold_seed=hold if frame > 0 else None, loop_index=frame,
            )
        except Exception as e:
            # Previews run on every keystroke: one traceback per distinct error.
            log_once(logger, logging.ERROR, ("preview", type(e).__name__, str(e)),
                     "preview resolve: pipeline run failed", exc_info=True)
            # Don't return 500 — the user is just typing. Surface
            # whatever we resolved up to this point.
            break
        if memory is not None:
            memory.put(str(i), "preview", frame, ctx)
    return ctx


def register(router) -> None:
    router.add_post("/wp/api/preview/resolve", resolve_preview)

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
      "start": {"vars": {<name>: <text>}, "internal": [<name>, ...]}  (optional)
    }

`seeds[i]` is step i's own seed (the Assembler sends each Context's seed
widget, so the preview is what Run prints and follows a seed change);
a missing or null entry uses `seed`.

Inside a WP Context Loop the Assembler previews one frame: `frame` is its
0-based index, `holds[i]` step i's frame-0 seed (what its held rows roll on)
and `start` what the Loop writes on that frame (`$iteration` …), which the
run starts from, as each frame of a real run does.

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

from engine.context import strip_internals
from engine.db.connection import get_connection
from engine.db.migrations import migrate_once
from engine.db.repositories import ModuleNotFound, ModuleRepository
from engine.log_once import log_once
from engine.modules.snapshot import ref_seed_uuids, walk_transitive_refs
from engine.pipeline import FRAME0_CTX_KEY, PipelineEngine
from engine.seed_derive import MAX_SAFE_SEED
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
    raw_seeds = body.get("seeds")
    step_seeds: list[int] = []
    if isinstance(raw_seeds, list):
        for v in raw_seeds:
            ok = isinstance(v, int) and not isinstance(v, bool)
            step_seeds.append((v & MAX_SAFE_SEED) if ok else seed)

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

    # The engine run reads the library and rolls every step: off the event
    # loop, since previews run on every keystroke.
    return json_ok(await asyncio.to_thread(
        _resolve, chain, seed, step_seeds, frame, hold_seeds, start,
    ))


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


def _resolve(
    chain: list[Any],
    seed: int,
    step_seeds: list[int],
    frame: int = 0,
    hold_seeds: list[int | None] | None = None,
    start: tuple[dict[str, str], list[str]] = ({}, []),
) -> dict[str, Any]:
    # Walk chain steps upstream → downstream; each step's modules run
    # in their own PipelineEngine.run() with its step seed. Earlier
    # ctx feeds the next step as upstream. Catalog accumulates wildcards
    # from every step + their nested refs from the live DB.
    holds = hold_seeds or []
    ctx: dict[str, Any] = _start_ctx(start, frame == 0)
    # A later frame with held rows: run frame 0 beside it, so each held row's
    # base pass starts from what that step saw on frame 0 (as a real run's
    # `__wp_frame0__` does) and keeps frame 0's pick.
    ctx0: dict[str, Any] | None = (
        _start_ctx(start, True) if frame > 0 and _holds_any(chain) else None
    )
    accum_catalog: dict[str, dict[str, Any]] = {}
    reader = _LibraryReader()
    try:
        for i, step in enumerate(chain):
            if not isinstance(step, list):
                continue
            step_seed = step_seeds[i] if i < len(step_seeds) else seed
            hold = holds[i] if i < len(holds) else None
            modules = [m for m in step if isinstance(m, dict)]
            accum_catalog.update(_build_catalog(modules))
            # Re-expand each step so newly-introduced wildcards pull their
            # nested deps too. walk_transitive_refs is idempotent.
            accum_catalog = _expand_with_db(accum_catalog, modules, reader)
            ctx["__wp_catalog__"] = accum_catalog
            try:
                if ctx0 is not None:
                    ctx0["__wp_catalog__"] = accum_catalog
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
    return {
        "resolved": _jsonify_resolved(strip_internals(ctx)),
        "axes": axes if isinstance(axes, dict) else {},
        "negatives": negs if isinstance(negs, dict) else {},
    }


def register(router) -> None:
    router.add_post("/wp/api/preview/resolve", resolve_preview)

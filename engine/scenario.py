"""Scenario runs — the Test Runner's engine side.

A scenario is an ordered module stack (the same list shape a WP_Context node
feeds ``PipelineEngine.run``), optional pinned ``$var`` values standing in for
whatever an upstream node would pass in, and a set of seeds. Running it means
one real ``PipelineEngine.run`` per seed and a summary of what came out:

  - per-variable value counts (fully expanded values, so ``{a|b}`` branches
    and ``@{ref}`` expansions are counted separately),
  - per-wildcard option pick counts (by option id, before expansion),
  - per-constraint downstream hit totals,
  - engine warnings grouped by (type, message) with the seeds they fired on,
  - the first ``sample_limit`` samples in full, each with its trace and
    each variable's negatives (send-to-negative),
  - optionally, the rendered value of a few ``track`` variables for each of
    the first ``track_limit`` seeds (what a stored baseline compares against).

Every seed is a real chain seed: the same seed on a canvas Context node holding
the same modules produces the same values. That is the point of running here
instead of in a browser-side mirror of the engine.

Pure Python, no ComfyUI or DB imports — the API layer resolves library rows
into the module list + catalog and hands them in.
"""
from __future__ import annotations

import copy
import random
import time
from collections import Counter
from collections.abc import Callable, Iterator
from typing import Any

from engine import frames as frames_mod
from engine import negatives as neg
from engine.context import strip_engine_internals
from engine.modules._in_order import ORDER_KEY
from engine.pipeline import FRAME0_CTX_KEY, PipelineEngine
from engine.seed_derive import resolve_context_seed, resolve_order_positions
from engine.syntax.types import ListVar

MAX_SEEDS = 10_000
DEFAULT_SAMPLE_LIMIT = 200
DEFAULT_VALUE_LIMIT = 500
# Seeds that survive a round-trip through JavaScript numbers (2**53 - 1).
_MAX_SEED = 2**53 - 1
_WARNING_SEED_LIMIT = 20
MAX_TRACK_VARS = 8
DEFAULT_TRACK_LIMIT = 1000
MAX_TRACK_LIMIT = 2000


class ScenarioError(ValueError):
    """A scenario request that can't run (bad seed spec, too many seeds)."""


def resolve_seeds(spec: Any, *, rng: random.Random | None = None) -> list[int]:
    """Turn a seed spec into the concrete list of chain seeds.

    Accepted shapes:
      - ``{"from": S, "count": N}`` → ``S, S+1, … S+N-1``
      - ``{"random": true, "count": N}`` → N distinct random seeds
      - ``{"list": [s1, s2, …]}`` → exactly those seeds, in order
    """
    if not isinstance(spec, dict):
        raise ScenarioError("seeds must be an object")
    if "list" in spec:
        raw = spec["list"]
        if not isinstance(raw, list) or not raw:
            raise ScenarioError("seeds.list must be a non-empty list")
        try:
            seeds = [int(s) for s in raw]
        except (TypeError, ValueError) as exc:
            raise ScenarioError("seeds.list must hold integers") from exc
    else:
        try:
            count = int(spec.get("count", 0))
        except (TypeError, ValueError) as exc:
            raise ScenarioError("seeds.count must be an integer") from exc
        if count < 1:
            raise ScenarioError("seeds.count must be at least 1")
        if count > MAX_SEEDS:
            raise ScenarioError(f"seeds.count must be at most {MAX_SEEDS}")
        if spec.get("random"):
            r = rng or random.SystemRandom()
            picked: set[int] = set()
            seeds = []
            while len(seeds) < count:
                s = r.randint(0, _MAX_SEED)
                if s not in picked:
                    picked.add(s)
                    seeds.append(s)
        else:
            try:
                start = int(spec.get("from", 0))
            except (TypeError, ValueError) as exc:
                raise ScenarioError("seeds.from must be an integer") from exc
            seeds = list(range(start, start + count))
    if len(seeds) > MAX_SEEDS:
        raise ScenarioError(f"at most {MAX_SEEDS} seeds per run")
    for s in seeds:
        if s < 0 or s > _MAX_SEED:
            raise ScenarioError(f"seed {s} is outside 0..{_MAX_SEED}")
    return seeds


def _render(value: Any) -> str:
    """The string a value renders as in a prompt (a multi-pick joins)."""
    if isinstance(value, ListVar):
        return str(value)
    return value if isinstance(value, str) else str(value)


def _json_value(value: Any) -> Any:
    """JSON-safe form of a resolved value; a multi-pick keeps its items so a
    UI can index it the way ``$name.K`` does."""
    if isinstance(value, ListVar):
        return {"items": list(value.items), "sep": value.sep}
    return value if isinstance(value, (str, int, float, bool)) or value is None else str(value)


def _sample_negatives(ctx: Any, names: Any) -> dict[str, list[dict[str, Any]]]:
    """Each public variable's negative entries (send-to-negative), as the
    engine filed them: ``{binding: [{text, pick, source}]}``. Variables
    without negatives are left out."""
    out: dict[str, list[dict[str, Any]]] = {}
    for name in names:
        rows = [
            {
                "text": str(e.get("text", "")),
                "pick": e.get("pick"),
                "source": str(e.get("source") or ""),
            }
            for e in neg.get_entries(ctx, name)
            if str(e.get("text", "")).strip()
        ]
        if rows:
            out[name] = rows
    return out


def _joined_negative(ctx: Any, name: str) -> str:
    """A variable's negatives as the one line an Assembler rendering only
    ``$name`` would emit (tag-level dedupe)."""
    return neg.join_unique(str(e.get("text", "")) for e in neg.get_entries(ctx, name))


def _refs_by_owner(log: Any) -> dict[str, list[dict[str, Any]]]:
    """Group the engine's nested-ref log by the stack uid whose resolve made
    each pick, keeping pre-order so `depth` draws the tree."""
    grouped: dict[str, list[dict[str, Any]]] = {}
    if not isinstance(log, list):
        return grouped
    for row in log:
        if not isinstance(row, dict):
            continue
        grouped.setdefault(str(row.get("owner") or ""), []).append({
            "uuid": row.get("uuid", ""),
            "name": row.get("name", ""),
            "option_id": row.get("option_id"),
            "depth": int(row.get("depth") or 0),
            "value": _json_value(row.get("value", row.get("raw", ""))),
        })
    return grouped


def _slim_trace(
    trace: Any, names: dict[str, str], refs: dict[str, list[dict[str, Any]]] | None = None,
) -> list[dict[str, Any]]:
    """The engine trace, trimmed to what a per-seed view needs. The engine
    doesn't carry display names on trace rows, so they come from the stack
    (keyed by `_uid`, falling back to the library id). ``refs`` adds the
    nested `@{ref}` picks each row's resolve made, as a pre-order list."""
    refs = refs or {}
    out: list[dict[str, Any]] = []
    if not isinstance(trace, list):
        return out
    for row in trace:
        if not isinstance(row, dict):
            continue
        writes = []
        for w in row.get("writes") or []:
            if isinstance(w, dict):
                write = {
                    "variable": w.get("variable"),
                    "value": _json_value(w.get("value")),
                    "overwrite": bool(w.get("overwrite", False)),
                }
                # The negatives the variable carries after this write (the
                # engine only stamps it when non-empty).
                if isinstance(w.get("negative"), str) and w["negative"]:
                    write["negative"] = w["negative"]
                writes.append(write)
        out.append({
            "id": row.get("id", ""),
            "_uid": row.get("_uid", ""),
            "type": row.get("type", ""),
            "name": names.get(row.get("_uid") or "") or names.get(row.get("id") or "", ""),
            "binding": row.get("binding") or "",
            "status": row.get("status", ""),
            "seed": row.get("seed"),
            "error": row.get("error"),
            "writes": writes,
            "refs": refs.get(str(row.get("_uid") or ""), []),
        })
    return out


def _slim_warning(w: Any) -> dict[str, Any]:
    if not isinstance(w, dict):
        return {"type": "unknown", "message": str(w)}
    return {k: _json_detail(v) for k, v in w.items()}


def _json_detail(value: Any) -> Any:
    """``_json_value`` that keeps dicts and lists (a warning's ``detail``)."""
    if isinstance(value, dict):
        return {str(k): _json_detail(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_json_detail(v) for v in value]
    return _json_value(value)


def _option_id_by_value(modules: list[dict[str, Any]]) -> dict[str, dict[str, str]]:
    """module id → {option value → option id}, for counting multi-pick
    records (which carry values, not ids) against their options."""
    table: dict[str, dict[str, str]] = {}
    for m in modules:
        if not isinstance(m, dict) or m.get("type") != "wildcard":
            continue
        payload = m.get("payload")
        options = payload.get("options") if isinstance(payload, dict) else None
        if not isinstance(options, list):
            continue
        by_value: dict[str, str] = {}
        for opt in options:
            if isinstance(opt, dict) and isinstance(opt.get("id"), str):
                by_value.setdefault(str(opt.get("value", "")), opt["id"])
        table[str(m.get("id", ""))] = by_value
    return table


FRAME0_KEY = "__wp_frame0__"  # wp_nodes.types.FRAME0_KEY (engine can't import it)


def _input_ctx(frame: dict[str, Any], catalog: dict[str, Any],
               pins: dict[str, str]) -> dict[str, Any]:
    """What a WP Context starts a frame from: the upstream variables, the
    pins (values given by hand win over the stand-ins'), the catalog, and
    copies of the upstream internals."""
    ctx: dict[str, Any] = {**dict(frame.get("context") or {}), **pins}
    ctx["__wp_catalog__"] = catalog
    for key, value in (frame.get("internals") or {}).items():
        if key == FRAME0_KEY or key == frames_mod.GHOSTS_KEY:
            continue
        ctx[key] = copy.deepcopy(value) if isinstance(value, (dict, list, set)) else value
    ctx["__wp_ref_log__"] = []
    return ctx


#: Nodes standing between two parts of the stack: the number of stack modules
#: above them, and what they make of one frame: the ctx the part above left
#: → the payload (``{"context", "internals"}``) the part below starts from,
#: as a WP Context hands its run on to the next node
#: (``wp_nodes.standins.run_between`` over ``context_payload``).
Stage = tuple[int, Callable[[dict[str, Any]], dict[str, Any]]]

#: Per-run rows each part of a split stack writes; the parts' rows are joined
#: so the trace, warnings and refs cover the whole stack.
_RUN_LOGS = ("__wp_trace__", "__wp_warnings__", "__wp_ref_log__")


def _parts(
    modules: list[dict[str, Any]], stages: list[Stage] | None,
) -> list[tuple[list[dict[str, Any]], list[Callable[[dict[str, Any]], dict[str, Any]]]]]:
    """Split the stack at its stages: ``(modules, nodes after them)`` each."""
    cuts: dict[int, list[Callable[[dict[str, Any]], dict[str, Any]]]] = {}
    for at, fn in stages or []:
        cuts.setdefault(max(1, min(int(at), len(modules))), []).append(fn)
    parts = []
    start = 0
    for at in sorted(cuts):
        parts.append((modules[start:at], cuts[at]))
        start = at
    parts.append((modules[start:], []))
    return parts


def _frame_runs(
    modules: list[dict[str, Any]], seeds: list[int], frames: list[dict[str, Any]] | None,
    catalog: dict[str, Any], pins: dict[str, str], seed_from: str = "auto",
    stages: list[Stage] | None = None,
) -> Any:
    """Yield ``(seed, frame index, ctx or the exception)`` for every run.

    With ``stages`` the stack runs in parts, as if each part were its own
    WP Context and each stage the node wired between them: the part's ctx
    becomes the payload a Context hands on, the stage runs on it, and the
    next part starts from what the stage hands over."""
    if not frames and not stages:
        for seed in seeds:
            ctx: dict[str, Any] = dict(pins)
            ctx["__wp_catalog__"] = catalog
            # Ask the resolver to record nested @{ref} picks for the trace.
            ctx["__wp_ref_log__"] = []
            try:
                # The engine mutates module dicts in places (coercion, per-run
                # stamps); a deep copy keeps every seed starting from the same
                # stack.
                yield seed, 0, PipelineEngine().run(copy.deepcopy(modules), ctx=ctx, seed=seed)
            except Exception as exc:  # noqa: BLE001
                yield seed, 0, exc
        return
    parts = _parts(modules, stages)
    for seed in seeds:
        # Each seed is its own Loop run: its own frame memory.
        memory = frames_mod.FrameMemory(cap=4 * len(parts))
        run_token = f"scenario-{seed}"
        # Each part's frame-0 input, for its held rows on later frames.
        part_frame0: dict[int, dict[str, Any]] = {}
        for frame in frames or [{"context": {}, "internals": {}}]:
            internals = frame.get("internals") or {}
            index = int(internals.get("__wp_loop_index__", 0) or 0)
            try:
                payload = frame
                logs: dict[str, list[Any]] = {key: [] for key in _RUN_LOGS}
                ctx = {}
                for p, (part, nodes) in enumerate(parts):
                    p_int = payload.get("internals") or {}
                    chain_seed, hold_seed, source = resolve_context_seed(
                        widget_seed=seed, seed_from=seed_from, internals=p_int,
                    )
                    ctx = _input_ctx(payload, catalog, pins if p == 0 else {})
                    ctx[ORDER_KEY] = resolve_order_positions(
                        widget_seed=seed, seed_source=source, internals=p_int,
                        chain_seed=chain_seed, hold_seed=hold_seed,
                    )
                    if p == 0:
                        frame0 = p_int.get(FRAME0_KEY)
                    else:
                        frame0 = part_frame0.get(p)
                        if index == 0:
                            part_frame0[p] = payload
                    if index != 0 and isinstance(frame0, dict):
                        ctx0 = _input_ctx(frame0, catalog, pins if p == 0 else {})
                        ctx0[ORDER_KEY] = resolve_order_positions(
                            widget_seed=seed, seed_source=source,
                            internals=frame0.get("internals") or {},
                            chain_seed=hold_seed, hold_seed=hold_seed,
                        )
                        ctx[FRAME0_CTX_KEY] = ctx0
                    if internals.get(frames_mod.LOOP_RUN_KEY):
                        ctx[frames_mod.LOOP_RUN_KEY] = run_token
                        frames_mod.start_frame(ctx, memory.last(f"stack{p}", run_token, index))
                    if part:
                        ctx = PipelineEngine().run(
                            copy.deepcopy(part), ctx=ctx, seed=chain_seed,
                            hold_seed=hold_seed, loop_index=index,
                        )
                        memory.put(f"stack{p}", run_token, index, ctx)
                    for key in _RUN_LOGS:
                        rows = ctx.get(key)
                        if isinstance(rows, list):
                            logs[key].extend(rows)
                    if nodes:
                        for fn in nodes:
                            payload = fn(ctx)
                            ctx = _input_ctx(payload, catalog, {})
                for key in _RUN_LOGS:
                    ctx[key] = logs[key]
                yield seed, index, ctx
            except Exception as exc:  # noqa: BLE001
                yield seed, index, exc


def scenario_contexts(
    modules: list[dict[str, Any]], *, seeds: list[int], catalog: dict[str, Any],
    pins: dict[str, str] | None = None, frames: list[dict[str, Any]] | None = None,
    seed_from: str = "auto", stages: list[Stage] | None = None,
) -> Iterator[Any]:
    """Each run's context (or the exception it raised), in order: what a
    template is rendered on. Same arguments as `run_scenario`."""
    for _seed, _frame, ctx in _frame_runs(modules, seeds, frames, catalog, dict(pins or {}),
                                          seed_from, stages):
        yield ctx


def run_scenario(
    modules: list[dict[str, Any]],
    *,
    seeds: list[int],
    catalog: dict[str, Any] | None = None,
    pins: dict[str, str] | None = None,
    sample_limit: int = DEFAULT_SAMPLE_LIMIT,
    value_limit: int = DEFAULT_VALUE_LIMIT,
    track: list[str] | None = None,
    track_limit: int = DEFAULT_TRACK_LIMIT,
    frames: list[dict[str, Any]] | None = None,
    seed_from: str = "auto",
    stages: list[Stage] | None = None,
) -> dict[str, Any]:
    """Run ``modules`` once per seed and summarise the results.

    ``frames`` (from node stand-ins, ``wp_nodes/standins.py``) is what an
    upstream chain hands the stack, one ``{"context", "internals"}`` per Loop
    frame: each seed then runs every frame in order, the way a WP Context
    does (Loop seed, frame-0 hold pass, keep across frames), and counts and
    samples cover every frame (each sample says its ``frame``). ``seed_from``
    is the Context's "Seed from" (``auto`` / ``loop`` / ``own`` /
    ``row:<name>`` for a WP Seeds stand-in's row).

    ``stages`` are nodes that sit between modules of the stack (see
    :data:`Stage`): the stack then runs in parts, each like its own WP
    Context, so a stand-in placed after a module sees what it wrote and the
    modules after it see what the stand-in writes.

    ``pins`` are written into the context before each run, exactly like
    values arriving from an upstream Context node; a module in the stack that
    writes the same variable replaces the pin, as it would at run time.

    A seed whose run raises is recorded as a failed sample (and counted in
    ``failed``) rather than aborting the whole scenario.

    ``track`` names variables whose rendered value is recorded per seed, for
    the first ``track_limit`` seeds, under ``tracked``: ``{"seeds": [...],
    "values": {name: [value or None, ...]}}``. ``None`` means the variable
    wasn't set on that seed (or the seed failed).
    """
    catalog = catalog or {}
    pins = {str(k): str(v) for k, v in (pins or {}).items()}
    option_ids = _option_id_by_value(modules)
    names: dict[str, str] = {}
    for m in modules:
        if isinstance(m, dict):
            meta = _got if isinstance(_got := m.get("meta"), dict) else {}
            name = str(m.get("name") or meta.get("name") or "")
            for key in (m.get("_uid"), m.get("id")):
                if isinstance(key, str) and key:
                    names.setdefault(key, name)

    var_counts: dict[str, Counter[str]] = {}
    pick_counts: dict[str, Counter[str]] = {}
    constraint_hits: Counter[str] = Counter()
    warnings: dict[tuple[str, str], dict[str, Any]] = {}
    internal_vars: set[str] = set()
    samples: list[dict[str, Any]] = []
    failed = 0
    track = [str(t).lstrip("$") for t in (track or [])][:MAX_TRACK_VARS]
    tracked_seeds: list[int] = []
    tracked: dict[str, list[str | None]] = {name: [] for name in track}
    tracked_neg: dict[str, list[str | None]] = {name: [] for name in track}

    def record(seed: int, resolved: dict[str, Any] | None, run_ctx: Any = None) -> None:
        if not track or len(tracked_seeds) >= track_limit:
            return
        tracked_seeds.append(seed)
        for name in track:
            if resolved is None or name not in resolved:
                tracked[name].append(None)
                tracked_neg[name].append(None)
            else:
                tracked[name].append(_render(resolved[name]))
                tracked_neg[name].append(_joined_negative(run_ctx, name))

    started = time.perf_counter()
    multi = frames is not None and len(frames) > 1
    for seed, frame_i, ran in _frame_runs(modules, seeds, frames, catalog, pins, seed_from, stages):
        where = {"frame": frame_i} if multi else {}
        if isinstance(ran, Exception):  # one bad seed must not sink the run
            failed += 1
            record(seed, None)
            if len(samples) < sample_limit:
                samples.append({
                    "seed": seed, **where, "vars": {}, "trace": [], "warnings": [],
                    "negatives": {},
                    "error": f"{type(ran).__name__}: {ran}",
                })
            continue
        ctx = ran

        resolved = strip_engine_internals(ctx)
        record(seed, resolved, ctx)
        flags = ctx.get("__wp_internal_flags__")
        if isinstance(flags, dict):
            internal_vars.update(k for k, v in flags.items() if v)
        for name, value in resolved.items():
            var_counts.setdefault(name, Counter())[_render(value)] += 1

        picks = ctx.get("__wp_picks__")
        if isinstance(picks, dict):
            for mid, entry in picks.items():
                if not isinstance(entry, dict):
                    continue
                bucket = pick_counts.setdefault(str(mid), Counter())
                if isinstance(entry.get("values"), list):
                    lookup = option_ids.get(str(mid), {})
                    for v in entry["values"]:
                        bucket[lookup.get(str(v), str(v))] += 1
                elif entry.get("id") is not None:
                    bucket[str(entry["id"])] += 1

        # Nested @{ref} picks count toward their wildcard's option counts
        # too, so a wildcard reached only through refs still shows up.
        ref_log = ctx.get("__wp_ref_log__")
        if isinstance(ref_log, list):
            for row in ref_log:
                if isinstance(row, dict) and row.get("uuid"):
                    oid = row.get("option_id")
                    key = str(oid) if oid is not None else str(row.get("raw", ""))
                    pick_counts.setdefault(str(row["uuid"]), Counter())[key] += 1

        hits = ctx.get("__wp_constraint_hits__")
        if isinstance(hits, dict):
            for cid, n in hits.items():
                constraint_hits[str(cid)] += int(n or 0)

        sample_warnings = [_slim_warning(w) for w in ctx.get("__wp_warnings__") or []]
        for w in sample_warnings:
            key = (str(w.get("type", "")), str(w.get("message", "")))
            group = warnings.get(key)
            if group is None:
                group = warnings[key] = {**w, "count": 0, "seeds": []}
            group["count"] += 1
            if seed not in group["seeds"] and len(group["seeds"]) < _WARNING_SEED_LIMIT:
                group["seeds"].append(seed)

        if len(samples) < sample_limit:
            samples.append({
                "seed": seed,
                **where,
                "vars": {k: _json_value(v) for k, v in resolved.items()},
                "trace": _slim_trace(
                    ctx.get("__wp_trace__"), names, _refs_by_owner(ctx.get("__wp_ref_log__")),
                ),
                "warnings": sample_warnings,
                "negatives": _sample_negatives(ctx, resolved.keys()),
                "error": None,
            })
    elapsed_ms = round((time.perf_counter() - started) * 1000, 1)

    variables: dict[str, Any] = {}
    for name, counts in var_counts.items():
        ranked = counts.most_common()
        kept = ranked[:value_limit]
        variables[name] = {
            "counts": dict(kept),
            "distinct": len(ranked),
            # Runs that set it: a rule's variable is missing where it didn't hold.
            "set": sum(counts.values()),
            "other": sum(n for _, n in ranked[value_limit:]),
            "internal": name in internal_vars,
        }

    return {
        "runs": len(seeds) * max(1, len(frames or [])),
        "frames": len(frames) if frames else 1,
        "failed": failed,
        "elapsed_ms": elapsed_ms,
        "seeds": {"first": seeds[0] if seeds else None, "count": len(seeds)},
        "variables": variables,
        "picks": {mid: dict(c) for mid, c in pick_counts.items()},
        "constraint_hits": dict(constraint_hits),
        "warnings": sorted(warnings.values(), key=lambda g: -g["count"]),
        "samples": samples,
        "tracked": (
            {"seeds": tracked_seeds, "values": tracked, "negatives": tracked_neg}
            if track else None
        ),
    }

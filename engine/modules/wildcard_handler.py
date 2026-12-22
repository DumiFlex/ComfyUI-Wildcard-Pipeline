"""Wildcard module resolver — weighted RNG over options, syntax via resolve_text.

Each option's `value` may contain $var, @{uuid}, {a|b|c}, {N$$sep$$...}, and
escapes. After picking the option, resolve_text expands the syntax against
the runtime context.

Constraint integration: when the chain has registered constraints in
``ctx["__wp_constraints__"]`` whose ``target_wildcard_id`` matches the
current module's id, this handler applies the constraint matrix +
exception list to the option pool's weights before picking. The source
wildcard MUST have already been resolved earlier in the chain — picks
are recorded in ``ctx["__wp_picks__"][module_id]`` so a downstream
constraint-aware target can look them up. If a constraint fires
against a source that hasn't been picked yet (graph ordering bug), the
constraint is skipped and an ``unknown_constraint_source`` warning is
emitted.
"""
from __future__ import annotations

import re
from typing import Any, cast

from engine import negatives
from engine.modules import _in_order as in_order
from engine.modules import _no_repeat as no_repeat
from engine.modules import build_resolve_ctx
from engine.modules._detail import module_detail
from engine.modules._seed import derive_module_rng as _derive_module_rng
from engine.modules._seed import instance_key, stream_key
from engine.modules.dispatcher import ModuleHandler
from engine.syntax import resolve_text
from engine.syntax.resolve import pick_k_unique
from engine.syntax.subcat_filter import (
    matches as _subcat_matches,
)
from engine.syntax.subcat_filter import (
    parse as _parse_subcat,
)
from engine.syntax.subcat_filter import (
    validate_subcat_name,
)
from engine.syntax.types import ListVar

_IDENT_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]*$")
_MAX_IDENT_LEN = 64

# `_derive_module_rng` lifted to engine/modules/_seed.py so combine +
# fixed_values handlers share the same helper (Phase: combine v2 +
# syntax parity cycle). The private alias preserves the existing call
# site at line ~376 unchanged.


def _coerce_pick_int(value: Any, default: int) -> int:
    """SP2a: coerce a pick-count field (`pick_min`/`pick_max`) to int, falling
    back to `default` on junk. The engine is reachable by hand-built and legacy
    instances, so a non-numeric value must degrade to single-pick rather than
    raise out of resolve() — mirrors the locked_seed coercion guard."""
    if value is None:
        return default
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def _weight(o: dict[str, Any]) -> float:
    try:
        return max(0.0, float(o.get("weight", 1)))
    except (TypeError, ValueError):
        return 0.0


def _explain_pool(detail: dict[str, Any], options: list[dict[str, Any]]) -> None:
    """Pool size and how many options can still be drawn, for WP Debug."""
    detail["pool"] = len(options)
    detail["live"] = sum(1 for o in options if _weight(o) > 0)


#: Options listed in WP Debug's options table; the rest are only counted.
OPTIONS_SHOWN = 40
_TEXT_SHOWN = 120


def _explain_options(
    detail: dict[str, Any],
    library: list[dict[str, Any]],
    after_filter: set[Any],
    after_toggles: set[Any],
    before_constraints: dict[Any, float],
    final: list[dict[str, Any]],
) -> None:
    """Every option of this use with its library weight, its final weight and
    why it can't be drawn (``filter`` / ``toggle`` / ``constraint`` /
    ``backward`` / ``weight``), so WP Debug can say why an option never comes up. Also the
    pool size after each step (library → filter → toggles → drawable).

    Only the first ``OPTIONS_SHOWN`` options get a row (the rest are counted
    in ``options_more``), so a 500-option wildcard builds 40 rows, not 500."""
    shown = library[:OPTIONS_SHOWN]
    shown_ids = {o.get("id") for o in shown}
    # Last one wins on a repeated id, as a dict built over `final` would.
    final_w = {o.get("id"): _weight(o) for o in final if o.get("id") in shown_ids}
    # Options backward rules dropped (engine/modules/_backward.py).
    back = set((detail.get("backward") or {}).get("removed") or [])
    rows: list[dict[str, Any]] = []
    for o in shown:
        oid = o.get("id")
        lib_w = _weight(o)
        if oid not in after_filter:
            cut, weight = "filter", None
        elif oid not in after_toggles:
            cut, weight = "toggle", None
        else:
            weight = final_w.get(oid, 0.0)
            pre = before_constraints.get(oid, lib_w)
            cut = None
            if weight <= 0:
                cut = "constraint" if pre > 0 else "weight"
                if oid in back:
                    cut = "backward"
        row: dict[str, Any] = {
            "id": oid,
            "value": str(o.get("value", ""))[:_TEXT_SHOWN],
            "base": lib_w,
            "weight": weight,
        }
        if cut:
            row["cut"] = cut
        pre = before_constraints.get(oid)
        if pre is not None and pre != lib_w:
            row["override"] = pre
        if o.get("is_null"):
            row["null"] = True
        if o.get("fallback"):
            row["fallback"] = True
        rows.append(row)
    detail["steps"] = {
        "library": len(library),
        "filter": len(after_filter),
        "toggles": len(after_toggles),
        "live": sum(1 for o in final if _weight(o) > 0),
    }
    detail["options"] = rows
    if len(library) > OPTIONS_SHOWN:
        detail["options_more"] = len(library) - OPTIONS_SHOWN


def _explain_constraints(
    detail: dict[str, Any], applied: list[tuple[dict[str, Any], dict[str, Any]]],
) -> None:
    """The constraints that re-weighted this pick and the source value each
    one keyed on."""
    if not applied:
        return
    detail["constraints"] = [
        {
            "id": c.get("__constraint_library_id__") or "",
            "uid": c.get("__constraint_module_id__") or "",
            "name": c.get("__constraint_library_name__") or "",
            "source": c.get("source_wildcard_id") or "",
            "source_value": src.get("value") if isinstance(src, dict) else None,
        }
        for c, src in applied
    ]


def _pick_weighted(options: list[dict[str, Any]], rng) -> dict[str, Any] | None:
    """Pick one option weighted by `weight`. Uses rng (no module-global random)."""
    if not options:
        return None
    total = sum(max(0.0, float(o.get("weight", 1))) for o in options)
    if total <= 0:
        # Nothing is selectable — every option is either weight 0 (documented
        # as "disable without deleting") or was excluded by a constraint.
        # Returning options[0] here looked like a working pick: a real option,
        # right shape, right place, and wrong. It stayed wrong silently until
        # the list was reordered. Callers turn None into an empty binding,
        # which is what the null option already means.
        return None
    r = rng.random() * total
    acc = 0.0
    for opt in options:
        acc += max(0.0, float(opt.get("weight", 1)))
        if r <= acc:
            return opt
    return options[-1]


def _draw_multi(
    pool: list[dict[str, Any]], lo: int, hi: int, independent: bool, rng,
    tiers: list[list[dict[str, Any]]] | None = None,
) -> list[dict[str, Any]]:
    """A multi-pick row's draw: a count in ``lo..hi``, then that many
    options of ``pool`` (all live). ``tiers`` (No repeats) takes them from the
    first group, moving on to the next only when one runs out."""
    if independent:
        # SP2c: independent multi-pick draws WITH replacement (repeats
        # allowed), mirroring the inline `~` flag — so the count is the
        # requested range and is NOT clamped to the pool size.
        count = lo if lo == hi else lo + int(rng.random() * (hi - lo + 1))
        source = tiers[0] if tiers else pool
        return [
            p for p in (_pick_weighted(source, rng) for _ in range(count))
            if p is not None
        ]
    lo_c, hi_c = min(lo, len(pool)), min(hi, len(pool))
    count = lo_c if lo_c == hi_c else lo_c + int(rng.random() * (hi_c - lo_c + 1))
    picks: list[dict[str, Any]] = []
    for group in tiers or [pool]:
        picks += pick_k_unique(group, [_weight(o) for o in group], count - len(picks), rng)
    return picks


def _apply_constraint_to_options(
    options: list[dict[str, Any]],
    constraint: dict[str, Any],
    source_pick: dict[str, Any],
    adjustment_warnings: list[dict[str, Any]] | None = None,
    target_axes: dict[str, list[str]] | None = None,
) -> list[dict[str, Any]]:
    """Adjust option weights according to a single constraint, given the
    already-picked source option(s).

    SP3: weight adjustment is delegated to
    :func:`engine.modules._constraint_math.combine_constraint_factor`, which
    multiplies one factor per matching matrix cell (an option on N source-tag
    rows multiplies N times — true multi-tag) across every source pick (true
    multi-pick). The exception layer (literal `(source_value, target_value)`
    pair) still overrides the matrix for that pick, and `exclude` is absorbing
    (factor 0 → weight 0, option drops out).

    `source_pick["picks"]` is the per-pick list (`[{value, tags}]`) recorded by
    `_record_pick` / `_record_pick_multi`. Legacy callers that hand-build a
    source dict without it fall back to a single synthetic pick from the
    top-level `value` + `sub_categories`.

    Returns a shallow-copied list — the input options array is never mutated,
    so the underlying snapshot stays clean across runs.

    `adjustment_warnings` (optional) collects editor-footgun warnings the
    caller forwards to the chain warning list:
      - ``constraint_factor_ignored_on_allow`` — a `mode: allow` cell carries a
        non-1 factor (user expects weight×factor, engine ignores it).
      - ``unknown_constraint_mode`` — a typo'd mode (`exlcude`/`alllow`) the
        combine fn treats as a no-op.
    These are diagnostic only; they never change the computed weight.
    """
    from engine.modules._constraint_math import combine_constraint_factor, exception_index

    matrix = constraint.get("matrix") or {}
    exceptions = constraint.get("exceptions") or []
    # Built once for the whole pool rather than once per option.
    index = exception_index(exceptions)

    # Per-pick source list (SP3). Fall back to a single synthetic pick for
    # legacy callers that pass only the top-level value + sub_categories.
    picks = source_pick.get("picks")
    if not isinstance(picks, list):
        picks = [{
            "value": source_pick.get("value", ""),
            "tags": list(source_pick.get("sub_categories") or []),
        }]

    # Pre-scan for diagnostic warnings only. The combine fn intentionally
    # treats `allow` and unknown modes as factor 1.0 (no weight change), so it
    # can't surface them — mirror its (pick × option) rule selection here,
    # exception-pair winning over matrix cell, and warn where the selected rule
    # is an ignored-factor `allow` or an unrecognised mode.
    if adjustment_warnings is not None:
        _scan_constraint_warnings(
            picks, options, matrix, exceptions, adjustment_warnings,
        )

    # A pick only carries an `axes` entry when the source declared that group
    # `accepts` (see `_axis_menus`), so the pick record IS the kind map. This
    # keeps `combine_constraint_factor` pure — it never looks up a payload —
    # and a legacy pick with no `axes` yields an empty map, which takes the
    # unchanged flat-product path.
    axis_kinds = {
        axis: "accepts"
        for p in picks
        for axis in (p.get("axes") or {})
    }

    adjusted: list[dict[str, Any]] = []
    for opt in options:
        option = {"value": opt.get("value", ""), "tags": opt.get("sub_categories") or []}
        f = combine_constraint_factor(
            picks, option, matrix, exceptions, axis_kinds, target_axes, _index=index,
        )
        # `isinstance(f, float)` rather than `f is not EXCLUDE`: identity
        # against a sentinel does not narrow the union, so the multiply below
        # was unprovable. Same test, and the type checker can follow it.
        weight = float(opt.get("weight", 1))
        weight = max(0.0, weight * f) if isinstance(f, float) else 0.0
        adjusted.append({**opt, "weight": weight})
    return adjusted


_KNOWN_CONSTRAINT_MODES = frozenset({"allow", "exclude", "boost", "reduce", "only"})


def _exc_pair_index(exceptions: list[Any]) -> dict[tuple[str, str], dict[str, Any]]:
    """Index exceptions by (source_value, target_value), mirroring the
    combine fn's key fallback (tier-2 `source_value`/`target_value` names,
    then legacy `source`/`target`). Empty string is a valid key — it's the
    null-option marker (`is_null` options carry `value: ""`)."""
    out: dict[tuple[str, str], dict[str, Any]] = {}
    for exc in exceptions or []:
        if not isinstance(exc, dict):
            continue
        s = exc.get("source_value")
        if s is None:
            s = exc.get("source")
        t = exc.get("target_value")
        if t is None:
            t = exc.get("target")
        if isinstance(s, str) and isinstance(t, str):
            out[(s, t)] = exc
    return out


def _scan_constraint_warnings(
    picks: list[dict[str, Any]],
    options: list[dict[str, Any]],
    matrix: dict[str, Any],
    exceptions: list[Any],
    adjustment_warnings: list[dict[str, Any]],
) -> None:
    """Append `constraint_factor_ignored_on_allow` / `unknown_constraint_mode`
    diagnostics for the rules that fire (per pick × option). Selection order
    matches `combine_constraint_factor`: an exception on the literal value pair
    wins over a matrix cell, and only the matched rule is inspected."""
    exc_by_pair = _exc_pair_index(exceptions)
    for pick in picks:
        p_value = str(pick.get("value", ""))
        p_tags = pick.get("tags") or []
        for opt in options:
            opt_value = str(opt.get("value", ""))
            opt_tags = opt.get("sub_categories") or []

            exc = exc_by_pair.get((p_value, opt_value))
            if exc is not None:
                _warn_for_rule(exc, p_value, opt_value, adjustment_warnings)
                continue

            for s in p_tags:
                row = matrix.get(s)
                if not isinstance(row, dict):
                    continue
                for t in opt_tags:
                    rule = row.get(t)
                    if isinstance(rule, dict):
                        _warn_for_rule(rule, p_value, opt_value, adjustment_warnings)


def _warn_for_rule(
    rule: dict[str, Any],
    src_value: str,
    opt_value: str,
    adjustment_warnings: list[dict[str, Any]],
) -> None:
    mode = rule.get("mode")
    if mode in ("allow", "only"):
        # `allow` / `only` weigh 1.0; a non-1 factor is almost certainly a
        # user expecting weight×factor and silently getting full weight.
        try:
            factor = float(rule.get("factor", 1.0))
        except (TypeError, ValueError):
            factor = 1.0
        if factor != 1.0:
            adjustment_warnings.append({
                "type": "constraint_factor_ignored_on_allow",
                "factor": factor,
                "src_value": src_value,
                "opt_value": opt_value,
            })
    elif mode not in _KNOWN_CONSTRAINT_MODES:
        # Typo like "exlcude" / "alllow". The combine fn no-ops it; bubble up
        # so the caller can surface `unknown_constraint_mode`.
        adjustment_warnings.append({
            "type": "unknown_constraint_mode",
            "mode": mode,
            "src_value": src_value,
            "opt_value": opt_value,
        })


def _file_pick_by_origin(
    ctx: Any,
    entry: dict[str, Any],
    bucket: dict[str, Any],
    module_id: Any,
) -> None:
    """Attach `entry` under `bucket[module_id]["by_origin"][origin]` when the
    active module carries a `bundle_origin` (stamped by pipeline.py). This is
    the per-instance source-pick view a constraint in the same bundle copy
    reads (task_5200c1fc); the top-level `bucket[module_id]` stays the
    last-writer-wins fallback. No-op when no origin is stamped, so a
    top-level / manual / legacy module's pick entry is byte-for-byte today's
    shape. The `by_origin` map is carried FORWARD across re-records of the
    same module_id so two origins writing the same library uuid each keep
    their own view (the 2nd record must not drop the 1st origin's bucket).
    """
    origin = ctx.get("__wp_current_module_bundle_origin__") if ctx is not None else None
    if not origin:
        return
    prev = bucket.get(module_id)
    by_origin = {}
    if isinstance(prev, dict) and isinstance(prev.get("by_origin"), dict):
        by_origin = dict(prev["by_origin"])
    by_origin[origin] = {k: v for k, v in entry.items() if k != "by_origin"}
    entry["by_origin"] = by_origin


def _axis_menus(
    payload: dict[str, Any], tags: list[str] | None
) -> dict[str, list[str]]:
    """The option's tags, grouped by `accepts` axis, in registry order.

    Only `accepts` groups appear — a `classify` group's tags stay in the flat
    bag where the constraint fold multiplies them, which is today's behaviour.
    An axis the option says nothing about is omitted rather than mapped to an
    empty list, so callers can treat presence as meaning.
    """
    kinds = payload.get("tag_group_kinds") or {}
    groups = payload.get("tag_groups") or {}
    have = set(tags or [])
    out: dict[str, list[str]] = {}
    for axis, members in groups.items():
        if kinds.get(axis) != "accepts":
            continue
        in_axis = [m for m in (members or []) if m in have]
        if in_axis:
            out[axis] = in_axis
    return out


def _accepts_axes(payload: dict[str, Any]) -> dict[str, list[str]]:
    """Every ``accepts`` axis on this payload as group → full member list
    (independent of any option). Fed to the constraint fold as the TARGET side:
    a target option's tags inside one of these groups are ALTERNATIVES, so the
    fold keeps the option viable when the source allows any of them (symmetric
    to the source's rolled-winner collapse), and the target's own roll is later
    restricted to the allowed members. Empty ⇒ the fold takes the flat product
    path, i.e. today's behaviour.
    """
    kinds = payload.get("tag_group_kinds") or {}
    groups = payload.get("tag_groups") or {}
    return {
        g: list(members or [])
        for g, members in groups.items()
        if kinds.get(g) == "accepts"
    }


def _roll_axes(menus: dict[str, list[str]], rng) -> dict[str, str]:
    """One winner per axis, uniform over the option's own menu.

    Uniform rather than weighted: option `weight` describes how often the
    OPTION is chosen, and nothing in the payload expresses a preference between
    an option's accepted tags. Inventing one would be a guess.

    Axis order is the payload's group order, so the draw sequence is stable
    across runs for a given seed.
    """
    return {
        axis: members[int(rng.random() * len(members))]
        for axis, members in menus.items()
        if members
    }


def _pick_record_for_constraint(
    chosen: dict[str, Any], payload: dict[str, Any], rolled: dict[str, str] | None
) -> dict[str, Any]:
    """The per-pick record a constraint reads. For an ``accepts`` axis the
    option offers a menu but rolls ONE winner; the constraint keys on that
    single winner (the value ``$var.AXIS`` exposes), NOT the whole menu —
    otherwise a diagonal narrows the target to the entire accepted set instead
    of the rolled tag, and ``$source.AXIS`` disagrees with the picked target
    (the reported "picks are not good"). So each accepts axis collapses to its
    winner: the axis members leave the flat ``tags`` bag and the winner is added
    back, and ``axes`` carries only the winner. Classify tags are untouched
    (they still multiply). An option with no accepts axis produces the same
    record as before the feature.
    """
    sub = list(chosen.get("sub_categories") or [])
    menus = _axis_menus(payload, sub)
    rolled = rolled or {}
    axis_members = {m for members in menus.values() for m in members}
    winners = [rolled[a] for a in menus if a in rolled]
    tags = [t for t in sub if t not in axis_members] + winners
    axes = {a: [rolled[a]] for a in menus if a in rolled}
    return {"value": chosen.get("value", ""), "tags": tags, "axes": axes}


def _restrict_menus_by_constraints(
    menus: dict[str, list[str]],
    applied_constraints: list[tuple[dict[str, Any], dict[str, Any]]] | None,
) -> dict[str, list[str]]:
    """Drop from each accepts-axis menu the tags a FIRED constraint excludes, so
    the target's own roll can only land on a constraint-allowed tag.

    Under a diagonal from a source that rolled ``sandals``, the target's
    ``{sandals, heels}`` option can no longer roll ``heels`` — so
    ``$source.SHOES`` and ``$target.SHOES`` agree. A tag survives iff EVERY
    fired constraint gives a single-tag option ``{tags: [t]}`` a positive
    factor. Never empties an axis: if every member is excluded the menu is left
    intact (the option itself survived the pool narrowing, so its axis must
    still roll something) — reachable only with a pathological matrix.
    """
    if not applied_constraints or not menus:
        return menus
    from engine.modules._constraint_math import combine_constraint_factor, exception_index
    # What each fired constraint folds with depends on the constraint alone,
    # not on the probed tag: build it once per constraint, not per member.
    probes: list[tuple[list[dict[str, Any]], dict[str, Any], list[Any], dict[str, str], Any]] = []
    for c, src_pick in applied_constraints:
        s_picks = src_pick.get("picks")
        if not isinstance(s_picks, list):
            s_picks = [{
                "value": src_pick.get("value", ""),
                "tags": list(src_pick.get("sub_categories") or []),
            }]
        axis_kinds = {
            ax: "accepts"
            for p in s_picks for ax in (p.get("axes") or {})
        }
        # The probe is a bare tag with no real value, so a
        # value-level `only` would shut it out and leave the menu
        # unrestricted. The option itself already passed that gate
        # in the pool, so only the tag rules matter here.
        probe_excs = [
            e for e in (c.get("exceptions") or [])
            if not (isinstance(e, dict) and e.get("mode") == "only")
        ]
        probes.append((
            s_picks, c.get("matrix") or {}, probe_excs, axis_kinds,
            exception_index(probe_excs),
        ))
    out: dict[str, list[str]] = {}
    for axis, members in menus.items():
        allowed: list[str] = []
        for t in members:
            ok = True
            for s_picks, matrix, probe_excs, axis_kinds, index in probes:
                f = combine_constraint_factor(
                    s_picks, {"value": "", "tags": [t]},
                    matrix, probe_excs, axis_kinds, _index=index,
                )
                if not (isinstance(f, float) and f > 0.0):
                    ok = False
                    break
            if ok:
                allowed.append(t)
        out[axis] = allowed if allowed else members
    return out


def _record_axes(
    ctx: Any, binding: str, rolled: Any, payload: dict[str, Any]
) -> None:
    """Publish the rolled axis choices under the VARIABLE binding.

    Deliberately not on the pick record: `$outfit.SHOES` addresses by binding,
    while `__wp_picks__` is keyed by module uuid. Keying each consumer the way
    it addresses things means neither has to translate, and the axis read never
    inherits the uuid-bucket collision (task_5200c1fc) that only reaches
    consumers binding by uuid.
    """
    if not isinstance(ctx, dict) or not binding:
        return
    bucket = ctx.setdefault("__wp_axes__", {})
    if isinstance(bucket, dict):
        bucket[binding] = rolled
    # Which accepts axes this binding's wildcard DECLARES, whatever the pick
    # rolled. `__wp_axes__` alone cannot tell "the picked option has no SHOES
    # tag" from "there is no SHOES axis", and the resolver's warning needs to
    # say which one happened. Always written (even empty) so a later wildcard
    # rebinding the same name replaces the earlier declaration.
    decl = ctx.setdefault("__wp_axis_decl__", {})
    if isinstance(decl, dict):
        decl[binding] = list(_accepts_axes(payload))


OPTION_PICKS_KEY = "__wp_option_picks__"


def note_option_pick(ctx: dict[str, Any] | None, option_id: Any) -> None:
    """Remember the option this wildcard use picked, by its per-use ``_uid``,
    so the Context node can hand it to the row lock (lock the value)."""
    if not isinstance(ctx, dict) or not isinstance(option_id, str) or not option_id:
        return
    uid = ctx.get("__wp_current_module_uid__")
    if not isinstance(uid, str) or not uid:
        return
    ctx.setdefault(OPTION_PICKS_KEY, {})[uid] = option_id


def note_option_picks(ctx: dict[str, Any] | None, option_ids: list[Any]) -> None:
    """The multi-pick twin of :func:`note_option_pick`: every option the use
    picked, in order (lock value on a multi-pick row)."""
    if not isinstance(ctx, dict):
        return
    ids = [i for i in option_ids if isinstance(i, str) and i]
    uid = ctx.get("__wp_current_module_uid__")
    if not ids or not isinstance(uid, str) or not uid:
        return
    ctx.setdefault(OPTION_PICKS_KEY, {})[uid] = ids


REF_SITES_KEY = "__wp_ref_sites__"


def note_ref_sites(ctx: dict[str, Any] | None, seed: int, sites: dict[str, Any]) -> None:
    """Remember the nested picks this wildcard use's text made (site →
    option id, ``locked_refs``' shape) and the seed it rolled on, by its
    per-use ``_uid``, so a value lock taken from this run holds them too."""
    if not isinstance(ctx, dict):
        return
    uid = ctx.get("__wp_current_module_uid__")
    if not isinstance(uid, str) or not uid:
        return
    ctx.setdefault(REF_SITES_KEY, {})[uid] = {"seed": int(seed), "picks": dict(sites)}


def track_sites(resolve_ctx: Any, pins: dict[str, Any], log: dict[str, Any]) -> None:
    """Have ``resolve_ctx`` take the held nested picks ``pins`` and record
    what its nested sites pick into ``log`` (no-op on a context without
    site tracking)."""
    fn = getattr(resolve_ctx, "track_sites", None)
    if callable(fn):
        fn(pins, log)


def locked_refs(instance: dict[str, Any]) -> tuple[int | None, dict[str, Any]]:
    """A value lock's held nested picks (``locked_refs``): the seed its text
    rolled on (None when absent) and site → option id (or ids), cleaned."""
    raw = instance.get("locked_refs")
    if not isinstance(raw, dict):
        return None, {}
    seed = raw.get("seed")
    held_seed = int(seed) if isinstance(seed, (int, float)) and not isinstance(seed, bool) else None
    picks = raw.get("picks")
    sites: dict[str, Any] = {}
    if isinstance(picks, dict):
        for k, v in picks.items():
            if not isinstance(k, str):
                continue
            if isinstance(v, str) and v:
                sites[k] = v
            elif isinstance(v, list):
                ids = [i for i in v if isinstance(i, str) and i]
                if ids:
                    sites[k] = ids
    return held_seed, sites


def locked_option_ids(instance: dict[str, Any]) -> list[str]:
    """A multi-pick row's value lock (``locked_option_ids``), cleaned."""
    raw = instance.get("locked_option_ids")
    return [i for i in raw if isinstance(i, str) and i] if isinstance(raw, list) else []


def _warn_pinned_missing(ctx: dict[str, Any] | None, pinned_id: Any) -> None:
    """A ``pinned`` instance whose option the library no longer has rolls
    normally; say so (a sweep frame relies on the pin, so a deleted option
    would otherwise turn its grid into random frames without a word)."""
    if ctx is None or not isinstance(ctx.get("__wp_warnings__"), list):
        return
    ctx["__wp_warnings__"].append({
        "type": "pinned_option_missing",
        "severity": "warn",
        "module_id": ctx.get("__wp_current_module_id__") or "",
        "source_field": "",
        "position": 0,
        "token_index": None,
        "detail": {"option_id": "" if pinned_id is None else str(pinned_id)},
        "message": (
            f"pinned option {pinned_id!r} is no longer in this wildcard; "
            "rolled normally"
        ),
    })


def _warn_locked_conflict(
    ctx: Any, pinned: dict[str, Any], payload: dict[str, Any], *, count: bool = True,
) -> None:
    """A locked (pinned) option skips its own constraints. Backward rules
    keep unlocked sources compatible with it, so a constraint that still rules
    it out means its source was locked too, or rolled in another node: say so
    (the lock is kept). Files nothing else.

    With ``count`` the constraints that reach this use still count it as a
    hit: it is a target they reached (backward rules kept the source fitting
    it), so `next N` counts it and it never reads as "never applied". A
    multi-pick use counts once, on its first pick."""
    if not isinstance(ctx, dict) or not isinstance(ctx.get("__wp_warnings__"), list):
        return
    my_id = ctx.get("__wp_current_module_id__")
    if not my_id:
        return
    from engine.modules import _backward
    from engine.modules._constraints import apply_constraints_for_target

    scratch: list[dict[str, Any]] = []
    hits = ctx.setdefault("__wp_constraint_hits__", {})
    out, applied = apply_constraints_for_target(
        [{**pinned, "weight": 1}], my_id, ctx.get("__wp_constraints__"),
        ctx.get("__wp_picks__"), scratch,
        hits=hits if count and isinstance(hits, dict) else dict(hits or {}),
        firing_uid=ctx.get("__wp_current_module_uid__"),
        firing_origin=ctx.get("__wp_current_module_bundle_origin__"),
        target_axes=_accepts_axes(payload),
    )
    if applied and out and _weight(out[0]) <= 0:
        ctx["__wp_warnings__"].append(
            _backward.locked_conflict_warning(my_id, pinned.get("id")),
        )


def _editor_text(value: str, catalog: dict[str, Any]) -> str:
    """``value`` as the editor shows it: each ``@{uuid…}`` ref as ``@Name``
    (the referenced wildcard's name, else the name cached in the ref)."""
    from engine.syntax.tokenize import _REF_RE

    def name(m: Any) -> str:
        row = catalog.get(m.group(1))
        got = row.get("name") if isinstance(row, dict) else None
        return "@" + str(got or m.group(2) or m.group(1)).strip()

    return _REF_RE.sub(name, value)


def _deep_match(
    options: list[dict[str, Any]], wanted: str, catalog: dict[str, Any],
) -> tuple[dict[str, Any], str, str] | None:
    """(outer option, ref uuid, inner option id) for the first option that is
    a lone ``@{uuid}`` ref whose wildcard has an option equal to ``wanted``
    (stored or editor text). One level deep."""
    from engine.syntax.tokenize import _REF_RE

    for o in options:
        m = _REF_RE.fullmatch(str(o.get("value") or "").strip())
        if not m:
            continue
        row = catalog.get(m.group(1))
        payload = row.get("payload") if isinstance(row, dict) else None
        inner = payload.get("options") if isinstance(payload, dict) else None
        for i in inner if isinstance(inner, list) else []:
            if not isinstance(i, dict) or i.get("value") is None or i.get("is_null"):
                continue
            text = str(i.get("value", ""))
            if text.strip().lower() == wanted or (
                "@{" in text and _editor_text(text, catalog).strip().lower() == wanted
            ):
                if i.get("id") is not None:
                    return o, m.group(1), str(i.get("id"))
    return None


def _match_variable_option(
    ctx: Any, options: list[dict[str, Any]], var_name: str,
) -> tuple[dict[str, Any] | None, str]:
    """Option for a ``match_variable`` instance, and how it was chosen
    (``"match_variable"`` or ``"match_fallback"``). ``(None, "")`` means roll
    normally; a ``match_variable_no_match`` warning says why."""
    from engine.modules._fallback import find_fallback

    name = var_name[1:] if var_name.startswith("$") else var_name
    raw = ctx.get(name) if ctx is not None else None
    wanted = "" if raw is None else str(raw).strip().lower()
    if wanted:
        catalog = ctx.get("__wp_catalog__") if ctx is not None else None
        catalog = catalog if isinstance(catalog, dict) else {}
        for o in options:
            if o.get("value") is None:
                continue
            if str(o.get("value", "")).strip().lower() == wanted:
                return o, "match_variable"
        # As the editor shows it: `red @Hat` for `red @{1a2b3c4d}`.
        for o in options:
            if o.get("value") is None or "@{" not in str(o.get("value")):
                continue
            if _editor_text(str(o.get("value")), catalog).strip().lower() == wanted:
                return o, "match_variable"
        # Deep: an option that is just a ref (`@Places`) matches when one of
        # the referenced wildcard's options does; the ref is then told to
        # take that option (`REF_PINS_KEY`).
        deep = _deep_match(options, wanted, catalog)
        if deep is not None:
            outer, uuid, inner_id = deep
            if isinstance(ctx, dict):
                from engine.modules import REF_PINS_KEY

                ctx[REF_PINS_KEY] = {uuid: inner_id}
            return outer, "match_deep"
    fallback = find_fallback(options)
    if fallback is not None:
        return fallback, "match_fallback"
    if ctx is not None and isinstance(ctx.get("__wp_warnings__"), list):
        module_id = ctx.get("__wp_current_module_id__") or ""
        ctx["__wp_warnings__"].append({
            "type": "match_variable_no_match",
            "severity": "warn",
            "module_id": module_id,
            "source_field": "",
            "position": 0,
            "token_index": None,
            "detail": {"variable": name, "value": "" if raw is None else str(raw)},
            "message": (
                f"no option equals ${name} ({'' if raw is None else str(raw)!r}) "
                "and none is marked fallback; rolled normally"
            ),
        })
    return None, ""


def _record_pick(
    ctx: Any,
    chosen: dict[str, Any],
    payload: dict[str, Any],
    rolled: dict[str, str] | None = None,
) -> None:
    """Stash the picked option dict in `ctx["__wp_picks__"][module_id]` so a
    downstream constraint-aware wildcard can look up its source's value +
    sub_categories. Keyed by the active module id (set by pipeline.py).
    """
    # KNOWN COLLISION (task_5200c1fc): module_id is the LIBRARY uuid
    # (pipeline.py stamps __wp_current_module_id__ = library id). Two
    # instances of one library wildcard (bundle inserted twice, or the same
    # wildcard added twice) share this bucket key — the 2nd pick clobbers the
    # 1st, and every constraint sourcing that uuid reads the survivor. Fix =
    # key on the per-instance _uid + give constraints a source-INSTANCE bind.
    # Do NOT "fix" by regenerating ids on insert: that severs drift/refresh-
    # by-id lineage (see the remapBundleUuids dead-code note + task_5200c1fc).
    module_id = ctx.get("__wp_current_module_id__") if ctx is not None else None
    if not module_id:
        return
    bucket = ctx.setdefault("__wp_picks__", {})
    if isinstance(bucket, dict):
        entry = {
            "value": chosen.get("value"),
            "sub_categories": chosen.get("sub_categories", []),
            "id": chosen.get("id"),
            # SP3: per-pick list the combine fn reads. A single pick is a
            # one-element list so the multi-tag/multi-pick applier has a
            # uniform shape regardless of single- vs multi-select source.
            # An `accepts` axis is collapsed to its rolled winner here (see
            # `_pick_record_for_constraint`) so the constraint keys on the one
            # tag `$var.AXIS` exposes, not the whole menu.
            "picks": [_pick_record_for_constraint(chosen, payload, rolled)],
        }
        # Additive per-instance view (task_5200c1fc). When this wildcard
        # carries a `bundle_origin`, ALSO file the pick under
        # `by_origin[origin]` so a constraint in the SAME bundle copy can
        # read its own source instance instead of the last-writer survivor
        # at the top-level key. The top-level entry above is left as the
        # fallback bucket (unchanged shape) — anything reading it is
        # unaffected. Omitted entirely when no origin is stamped.
        _file_pick_by_origin(ctx, entry, bucket, module_id)
        bucket[module_id] = entry


def _record_pick_multi(
    ctx: Any,
    chosen_list: list[dict[str, Any]],
    sep: str,
    payload: dict[str, Any],
    rolled_list: list[dict[str, str]] | None = None,
) -> None:
    """Multi-select counterpart to `_record_pick` (SP2a). Stash the joined
    value + the individual picked values + the union of their sub-categories,
    so the debug Picks view can render the list. Single-pick records (via
    `_record_pick`) keep their original shape."""
    # Same library-uuid bucket collision as `_record_pick` (see task_5200c1fc).
    module_id = ctx.get("__wp_current_module_id__") if ctx is not None else None
    if not module_id:
        return
    bucket = ctx.setdefault("__wp_picks__", {})
    if not isinstance(bucket, dict):
        return
    values = [str(c.get("value", "")) for c in chosen_list]
    union: list[str] = []
    for c in chosen_list:
        for t in (c.get("sub_categories") or []):
            if t not in union:
                union.append(t)
    # SP3: per-pick list (value + that pick's own tags, NOT the union) so the
    # combine fn can apply the matrix per pick. The union above stays for the
    # debug Picks view; `picks` is what constraint application reads. Each
    # pick's `accepts` axis is collapsed to its own rolled winner (parallel to
    # the single-pick path) so a multi-select source contributes one tag per
    # pick, not each pick's whole menu.
    per_pick = [
        _pick_record_for_constraint(
            c, payload, (rolled_list[i] if rolled_list and i < len(rolled_list) else None)
        )
        for i, c in enumerate(chosen_list)
    ]
    entry = {
        "value": sep.join(values),
        "values": values,
        "sub_categories": union,
        "id": chosen_list[0].get("id") if chosen_list else None,
        "picks": per_pick,
    }
    # Same per-instance view as `_record_pick` (task_5200c1fc).
    _file_pick_by_origin(ctx, entry, bucket, module_id)
    bucket[module_id] = entry


def _file_negatives(
    ctx: Any,
    binding: str,
    resolve_ctx: Any,
    seed: int,
    picks: list[tuple[dict[str, Any], list[str], int | None]],
) -> None:
    """File the negatives of this roll under `binding`.

    Each pick contributes its option's own `negative` plus the negatives of
    the options its nested `@{ref}`s picked, resolved quietly on the
    binding's negative stream so the positive picks never shift. `slot` is
    the multi-pick index (None for a single pick)."""
    if not isinstance(ctx, dict):
        return
    rng = negatives.neg_rng(seed, instance_key(ctx, binding))
    entries: list[dict[str, Any]] = []
    for opt, ref_negs, slot in picks:
        own = negatives.clean_negative(opt.get("negative"))
        texts = ([own] if own else []) + list(ref_negs)
        entries += negatives.own_entries(
            texts, resolve_ctx, rng, pick=slot, source=binding,
        )
    negatives.set_entries(ctx, binding, entries)


class WildcardHandler(ModuleHandler):
    type_id = "wildcard"

    @staticmethod
    def _apply_pool_filter(
        options: list[dict[str, Any]],
        expr: str,
        *,
        exclude_null: bool,
        bound: tuple[dict[str, Any] | None] | None = None,
    ) -> list[dict[str, Any]]:
        """Narrow an option pool by a boolean sub-category expression.

        `expr` is parsed via the shared subcat_filter matcher and tested
        against each non-null option's tag set (`sub_categories`). Empty
        / whitespace `expr` ⇒ no tag filtering. The null option
        (`is_null`) is governed solely by `exclude_null`; the expression
        never applies to it (spec §3.4). `bound` holds an already-bound
        expression (schema v11 `$name` terms, `bind_for_wildcard`).
        """
        if bound is not None:
            ast = bound[0]
        else:
            ast = _parse_subcat(expr) if isinstance(expr, str) else None
        out: list[dict[str, Any]] = []
        for o in options:
            if o.get("is_null"):
                if not exclude_null:
                    out.append(o)
                continue
            if _subcat_matches(ast, set(o.get("sub_categories") or [])):
                out.append(o)
        return out

    @classmethod
    def validate_payload(cls, payload: dict[str, Any]) -> None:
        if not isinstance(payload, dict):
            raise ValueError("wildcard payload must be an object")
        options = payload.get("options")
        if not isinstance(options, list):
            raise ValueError("wildcard payload.options must be a list")

        # Sub-category registry — the allowed tag names. Validated first
        # so each option's membership + tag_groups can be checked against
        # it. `validate_subcat_name` enforces the §3.6 name rules (single
        # token; no whitespace / boolean-grammar / ref chars; not a
        # reserved word incl. `null`).
        registry_list = payload.get("sub_categories", [])
        if not isinstance(registry_list, list):
            raise ValueError("wildcard payload.sub_categories must be a list")
        registry: set[str] = set()
        for i, sc in enumerate(registry_list):
            if not isinstance(sc, str):
                raise ValueError(
                    f"wildcard payload.sub_categories[{i}] must be a string"
                )
            name_err = validate_subcat_name(sc)
            if name_err:
                raise ValueError(
                    f"wildcard payload.sub_categories[{i}]: {name_err}"
                )
            registry.add(sc)

        # Optional UI-only grouping of registry tags into named axes. The
        # engine ignores it at resolve time; validate the shape, that
        # every member is a registry tag, and that a tag lives in at most
        # one group.
        tag_groups = payload.get("tag_groups")
        if tag_groups is not None:
            if not isinstance(tag_groups, dict):
                raise ValueError("wildcard payload.tag_groups must be an object")
            seen_grouped: set[str] = set()
            for gname, members in tag_groups.items():
                if not isinstance(gname, str) or not isinstance(members, list):
                    raise ValueError(
                        "wildcard payload.tag_groups entries must be "
                        "name -> string[]"
                    )
                for mem in members:
                    if mem not in registry:
                        raise ValueError(
                            f"wildcard payload.tag_groups[{gname!r}]: {mem!r} "
                            f"not in sub_categories registry"
                        )
                    if mem in seen_grouped:
                        raise ValueError(
                            f"wildcard payload.tag_groups: {mem!r} appears in "
                            f"more than one group"
                        )
                    seen_grouped.add(mem)

        # Group KIND (2026-08 tag axes). Additive: absence means every group
        # is `classify`, which is exactly today's behaviour, so no stored
        # payload changes meaning. `accepts` marks the group's tags as
        # alternatives the option offers — an OR-set the constraint fold reads
        # with max, and which `$var.AXIS` rolls one winner from.
        kinds = payload.get("tag_group_kinds")
        if kinds is not None:
            if not isinstance(kinds, dict):
                raise ValueError(
                    "wildcard payload.tag_group_kinds must be an object"
                )
            declared = tag_groups if isinstance(tag_groups, dict) else {}
            for gname, kind in kinds.items():
                if gname not in declared:
                    raise ValueError(
                        f"wildcard payload.tag_group_kinds[{gname!r}]: "
                        f"not a declared tag group"
                    )
                if kind not in ("classify", "accepts"):
                    raise ValueError(
                        f"wildcard payload.tag_group_kinds[{gname!r}] must be "
                        f"'classify' or 'accepts' (got {kind!r})"
                    )
                # Only an `accepts` axis is addressable as `$var.AXIS`, so only
                # it has to survive the accessor grammar. A `classify` group
                # keeps whatever name it has today.
                if kind == "accepts" and not _IDENT_RE.match(gname):
                    raise ValueError(
                        f"wildcard payload.tag_group_kinds[{gname!r}]: an "
                        f"'accepts' group name must be a valid identifier"
                    )

        seen_ids: set[str] = set()
        null_count = 0
        fallback_count = 0
        for i, opt in enumerate(options):
            if not isinstance(opt, dict):
                raise ValueError(f"wildcard payload.options[{i}] must be an object")
            # Option ids must be unique across the pool — `pinned_option_id`
            # lookup, `enabled_options` toggles, and `option_weights`
            # overrides all key by id, so dupes make those features
            # nondeterministic.
            opt_id = opt.get("id")
            if not isinstance(opt_id, str) or not opt_id:
                raise ValueError(
                    f"wildcard payload.options[{i}].id must be a string"
                )
            if opt_id in seen_ids:
                raise ValueError(
                    f"wildcard payload.options[{i}].id {opt_id!r} duplicates "
                    f"an earlier option id"
                )
            seen_ids.add(opt_id)
            value = opt.get("value", "")
            is_null = bool(opt.get("is_null"))
            if is_null:
                null_count += 1
                # Null option contract: value must be empty string, no
                # sub_category. The flag is the source of truth — see
                # docs/superpowers/specs/2026-05-24-null-wildcard-option-design.md.
                if value != "":
                    raise ValueError(
                        f"wildcard payload.options[{i}] null option "
                        f"{opt_id!r} must have empty value (got {value!r})"
                    )
                null_subs = opt.get("sub_categories", [])
                if null_subs:
                    raise ValueError(
                        f"wildcard payload.options[{i}] null option "
                        f"{opt_id!r} must have no sub_categories (got "
                        f"{null_subs!r})"
                    )
            else:
                if not isinstance(value, str) or value == "":
                    raise ValueError(
                        f"wildcard payload.options[{i}].value must be a "
                        f"non-empty string (use is_null=True for the null option)"
                    )
            # Send-to-negative (schema v8): optional words this option puts
            # in the negative prompt of any Assembler that renders it.
            neg = opt.get("negative")
            if neg is not None and not isinstance(neg, str):
                raise ValueError(
                    f"wildcard payload.options[{i}].negative must be a string"
                )
            # Fallback (schema v9): the one option used when nothing else is
            # left to pick. Stored only as `true`; absent means not.
            fb = opt.get("fallback")
            if fb is not None and not isinstance(fb, bool):
                raise ValueError(
                    f"wildcard payload.options[{i}].fallback must be a boolean"
                )
            if fb:
                if is_null:
                    raise ValueError(
                        f"wildcard payload.options[{i}] null option "
                        f"{opt_id!r} can't be the fallback"
                    )
                fallback_count += 1
            weight = opt.get("weight", 1)
            if not isinstance(weight, (int, float)) or isinstance(weight, bool):
                raise ValueError(
                    f"wildcard payload.options[{i}].weight must be a number"
                )
            if float(weight) < 0:
                raise ValueError(
                    f"wildcard payload.options[{i}].weight must not be negative"
                )
            subs = opt.get("sub_categories", [])
            if not isinstance(subs, list):
                raise ValueError(
                    f"wildcard payload.options[{i}].sub_categories must be a list"
                )
            for s in subs:
                if not isinstance(s, str):
                    raise ValueError(
                        f"wildcard payload.options[{i}].sub_categories must be "
                        f"strings"
                    )
                if s not in registry:
                    raise ValueError(
                        f"wildcard payload.options[{i}].sub_categories: {s!r} "
                        f"not in sub_categories registry"
                    )
        if null_count > 1:
            raise ValueError(
                f"wildcard payload may have at most one null option "
                f"(found {null_count})"
            )
        if fallback_count > 1:
            raise ValueError(
                f"wildcard payload may have at most one fallback option "
                f"(found {fallback_count})"
            )
        binding = payload.get("var_binding")
        if binding is not None:
            if not isinstance(binding, str):
                raise ValueError("wildcard payload.var_binding must be a string")
            # Empty string used to slip through (the old guard was
            # `if binding and not match`, which short-circuited on
            # falsy). Reject explicitly + bound length + reject the
            # `__dunder` prefix (collides with engine-internal key
            # convention — see engine/modules/types.py:strip_internals).
            if not binding:
                raise ValueError("wildcard payload.var_binding must not be empty")
            if len(binding) > _MAX_IDENT_LEN:
                raise ValueError(
                    f"wildcard payload.var_binding must be at most "
                    f"{_MAX_IDENT_LEN} chars (got {len(binding)})"
                )
            if binding.startswith("__"):
                raise ValueError(
                    "wildcard payload.var_binding must not start with '__' "
                    "(reserved for engine-internal keys)"
                )
            if not _IDENT_RE.match(binding):
                raise ValueError(
                    f"wildcard payload.var_binding {binding!r} is not a valid identifier"
                )

    @classmethod
    def resolve(
        cls,
        payload: dict[str, Any],
        instance: dict[str, Any],
        ctx: Any,
    ) -> dict[str, str]:
        binding = instance.get("variable_binding") or payload.get("var_binding") or ""
        if not binding:
            return {}

        options: list[dict[str, Any]] = list(payload.get("options", []))

        # `category_filter` narrows the option pool to entries whose tag
        # set (`sub_categories`) satisfies a boolean expression; the node's
        # option toggles (`enabled_options`) narrow it further (comments at
        # the roll below). Computed up front so `match_variable` matches only
        # what this use can pick, and its fallback only when it is enabled.
        category_filter = instance.get("category_filter")
        exclude_null = bool(instance.get("exclude_null", False))
        pool = options
        filter_vars: dict[str, Any] = {}
        if (isinstance(category_filter, str) and category_filter.strip()) or exclude_null:
            # Schema v11: `$name` terms read this run's variables, so one
            # tagged wildcard narrows per model ($model_variant) and the
            # constraints below still apply to what is left.
            from engine.syntax.subcat_filter import (
                bind_for_wildcard,
                filter_variable_warning,
                variables,
            )
            bound_ast, notes = bind_for_wildcard(
                category_filter if isinstance(category_filter, str) else "",
                lambda n: ctx.get(n),
                payload,
            )
            if isinstance(category_filter, str) and "$" in category_filter:
                parsed = _parse_subcat(category_filter)
                for name in variables(parsed):
                    raw = ctx.get(name)
                    filter_vars[name] = "" if raw is None else str(raw)
            if notes and isinstance(ctx.get("__wp_warnings__"), list):
                mid = str(ctx.get("__wp_current_module_id__") or "")
                for note in notes:
                    ctx["__wp_warnings__"].append(filter_variable_warning(note, module_id=mid))
            pool = cls._apply_pool_filter(
                pool,
                category_filter if isinstance(category_filter, str) else "",
                exclude_null=exclude_null,
                bound=(bound_ast,),
            )
        ids_after_filter = {o.get("id") for o in pool}
        enabled = instance.get("enabled_options")
        if enabled is not None:
            allowed = set(enabled)
            pool = [o for o in pool if o.get("id") in allowed]
        ids_after_toggles = {o.get("id") for o in pool}

        # `pinned` mode short-circuits the RNG: always pick the option
        # whose id matches `pinned_option_id`. Falls through to random
        # (with a warning) if the pinned id can't be found — handles
        # the case where the user pinned an option that the library
        # has since removed. Honors enabled_options + weights normally
        # in every other mode.
        mode = instance.get("mode")
        pinned: dict[str, Any] | None = None
        pin_mode = "pinned"
        if mode == "pinned":
            pinned_id = instance.get("pinned_option_id")
            pinned = next((o for o in options if o.get("id") == pinned_id), None)
            if pinned is None:
                _warn_pinned_missing(ctx, pinned_id)
        # A value lock (the row lock's second state) pins the option the last
        # run picked. A sweep pin above wins over it for its frame.
        locked_id = instance.get("locked_option_id")
        if pinned is None and isinstance(locked_id, str) and locked_id:
            pinned = next((o for o in options if o.get("id") == locked_id), None)
            if pinned is None:
                _warn_pinned_missing(ctx, locked_id)
            else:
                pin_mode = "locked"
        # `match_variable`: take the option whose text equals another
        # variable's value (case-insensitive), e.g. `$model_variant` from WP
        # Model Info, so this wildcard's pick can drive constraints. No match →
        # the fallback option if one is flagged, else a normal roll + warning.
        match_var = instance.get("match_variable")
        if pinned is None and isinstance(match_var, str) and match_var.strip():
            pinned, pin_mode = _match_variable_option(ctx, pool, match_var.strip())
        if pinned is not None and pin_mode != "pinned" and instance.get("seed_scope") == "hold":
            # Held AND locked / matched: on a loop frame past the first, take
            # frame 0's whole value from the base pass, as a held row does, so
            # the text inside the option (its nested refs) holds too. A sweep
            # pin ("pinned") is meant to change per frame, so it never holds.
            _hb = ctx.get("__wp_hold_base_ctx__")
            if isinstance(_hb, dict) and binding in _hb:
                detail = module_detail(ctx)
                if detail is not None:
                    detail.update({"mode": pin_mode, "option_id": pinned.get("id"), "held": True})
                negatives.copy_from(ctx, _hb, [binding])
                return {binding: _hb[binding]}
        if pinned is not None:
            # A pinned option still rolls its axes: pinning fixes WHICH
            # option fires, not which of the shoes it accepts. Roll BEFORE
            # recording so the pick carries the single rolled winner (the
            # constraint source-view a downstream target reads), same as the
            # random path. Pinned bypasses this wildcard's own constraint
            # application, so there's nothing to restrict the roll against.
            pinned_rolled = _roll_axes(
                _axis_menus(payload, pinned.get("sub_categories")),
                _derive_module_rng(
                    int(ctx.get("__wp_node_seed__", 0) or 0),
                    f"{instance_key(ctx, binding)}::axes",
                ),
            )
            # Track the pinned pick the same way as a random pick —
            # downstream constraint-aware wildcards need source
            # info regardless of how the source resolved its option.
            _record_pick(ctx, pinned, payload, pinned_rolled)
            _record_axes(ctx, binding, pinned_rolled, payload)
            if pin_mode in ("pinned", "locked"):
                _warn_locked_conflict(ctx, pinned, payload)
            note_option_pick(ctx, pinned.get("id"))
            if no_repeat.wants(instance):
                no_repeat.note(ctx, instance_key(ctx, binding), [pinned])
            detail = module_detail(ctx)
            if detail is not None:
                detail.update({"mode": pin_mode, "option_id": pinned.get("id")})
                # A Context Loop sweep pins through this same mode; say so.
                sweep_pins = ctx.get("__wp_pin_overrides__")
                if (
                    pin_mode == "pinned"
                    and isinstance(sweep_pins, dict)
                    and ctx.get("__wp_current_module_uid__") in sweep_pins
                ):
                    detail["swept"] = True
                if pin_mode not in ("pinned", "locked"):
                    if pin_mode == "match_deep":
                        detail["mode"] = "match_variable"
                        detail["deep"] = True
                    detail["match_variable"] = match_var.strip()
                    raw_match = ctx.get(match_var.strip())
                    detail["match_value"] = "" if raw_match is None else str(raw_match)
            value = str(pinned.get("value", ""))
            from engine.modules import REF_PINS_KEY

            if pin_mode != "match_deep":
                ctx.pop(REF_PINS_KEY, None)
            # A value lock also holds the picks inside its option (nested
            # `@{}` refs at any depth, and the seed their text rolled on), so
            # the locked text stays the same while the rules around it change.
            held_seed, held_sites = (
                locked_refs(instance) if pin_mode == "locked" else (None, {})
            )
            text_seed = (
                held_seed if held_seed is not None
                else int(ctx.get("__wp_node_seed__", 0) or 0)
            )
            try:
                resolve_ctx = build_resolve_ctx(ctx, surface="wildcard", stream=stream_key(
                    text_seed, f"{instance_key(ctx, binding)}/{pinned.get('id')}",
                ))
            finally:
                ctx.pop(REF_PINS_KEY, None)
            sites: dict[str, Any] = {}
            track_sites(resolve_ctx, held_sites, sites)
            with negatives.collecting(resolve_ctx) as col:
                out_value = resolve_text(value, resolve_ctx) if value else ""
            note_ref_sites(ctx, text_seed, sites)
            _file_negatives(
                ctx, binding, resolve_ctx,
                int(ctx.get("__wp_node_seed__", 0) or 0),
                [(pinned, col.ref_negatives, None)],
            )
            return {binding: out_value}
        # else: nothing pinned or matched — fall through to random.

        # `category_filter` narrows the option pool to entries whose tag
        # set (`sub_categories`) satisfies a boolean expression
        # (`and`/`or`/`not`/parens; comma=or). Empty / missing = no tag
        # filter. `exclude_null` is a separate flag: when true the null
        # option is dropped, otherwise it is an orthogonal "no-output"
        # slot that survives every filter (the expression never applies
        # to it). Untagged non-null options bypass the expression unless
        # a bare tag term excludes them (spec §3.4). See the shared
        # matcher in engine/syntax/subcat_filter.py.
        options = pool

        # Schema v9 fallback: the flagged option stays in the draw pool and
        # is also taken when weights + constraints leave nothing to pick. Found
        # after the node's filters + toggles, so a toggled-off one is gone.
        from engine.modules._fallback import (
            fallback_warning,
            find_fallback,
            pool_is_dead,
        )
        fallback = find_fallback(options)

        detail = module_detail(ctx)
        if detail is not None:
            if isinstance(category_filter, str) and category_filter.strip():
                detail["filter"] = category_filter.strip()
                if filter_vars:
                    detail["filter_vars"] = filter_vars
            if exclude_null:
                detail["exclude_null"] = True
            if not options:
                detail.update({"pool": 0, "live": 0})
                _explain_options(
                    detail, list(payload.get("options", [])),
                    ids_after_filter, ids_after_toggles, {}, [],
                )

        if not options:
            return {binding: ""}

        # Per-instance weight overrides — replaces (not multiplies) the
        # library weight when the option's id appears in the override
        # map. Missing/non-numeric overrides leave the library weight
        # untouched. Shallow-copy each option so we don't mutate the
        # underlying snapshot payload (which is shared across runs).
        weight_overrides = instance.get("option_weights")
        if isinstance(weight_overrides, dict) and weight_overrides:
            adjusted: list[dict[str, Any]] = []
            for o in options:
                oid = o.get("id")
                if oid in weight_overrides:
                    try:
                        new_weight = float(weight_overrides[oid])
                    except (TypeError, ValueError):
                        adjusted.append(o)
                        continue
                    o = {**o, "weight": new_weight}
                adjusted.append(o)
            options = adjusted

        # Constraint application — each constraint targeting THIS module
        # adjusts the option pool's weights based on what its source
        # wildcard already picked. Apply logic extracted to
        # `engine.modules._constraints` so the nested-`@{}` path in
        # `engine.syntax.resolve` shares the same implementation.
        from engine.modules._constraints import (
            apply_constraints_for_target,
            warn_excludes_all,
        )
        # Read only by the WP Debug explanation below.
        weights_before_constraints = (
            {o.get("id"): _weight(o) for o in options} if detail is not None else {}
        )
        my_id = ctx.get("__wp_current_module_id__") if ctx is not None else None
        any_constraint_applied = False
        # (constraint, source_pick) pairs that actually re-weighted this target.
        # Used below to restrict this wildcard's OWN accepts-axis roll to tags
        # those constraints allow, so `$source.AXIS` == `$target.AXIS` under a
        # diagonal (A). Empty when nothing constrains this instance.
        applied_constraints: list[tuple[dict[str, Any], dict[str, Any]]] = []
        if my_id:
            constraints = ctx.get("__wp_constraints__") if ctx is not None else None
            picks = ctx.get("__wp_picks__") if ctx is not None else None
            # SP3 reach selector: thread the ctx-resident per-constraint
            # hit counter so each covering constraint re-weights this
            # firing target instance (no more one-shot / consumed-set).
            # `firing_uid` identifies THIS direct top-level instance for
            # the `pick` selector's occurrence match.
            hits = (
                ctx.setdefault("__wp_constraint_hits__", {})
                if isinstance(ctx, dict) else {}
            )
            firing_uid = (
                ctx.get("__wp_current_module_uid__")
                if isinstance(ctx, dict) else None
            )
            options, any_constraint_applied = apply_constraints_for_target(
                options, my_id, constraints, picks, ctx["__wp_warnings__"],
                hits=hits, firing_uid=firing_uid,
                firing_origin=(
                    ctx.get("__wp_current_module_bundle_origin__")
                    if isinstance(ctx, dict) else None
                ),
                applied_out=applied_constraints,
                # TARGET-side accepts axes: a target option's tags in one of
                # these groups are alternatives the option offers, so the fold
                # keeps it viable when the source allows any of them (mirror of
                # the source rolled-winner collapse). The roll is then pinned to
                # the allowed member by `_restrict_menus_by_constraints`.
                target_axes=_accepts_axes(payload),
            )
        if any_constraint_applied and fallback is None:
            warn_excludes_all(options, my_id or "", ctx["__wp_warnings__"])
        # Backward rules: drop the options a NARROWED downstream target of
        # this wildcard's constraints could not accept (locked value, Match
        # variable, pool filter, toggles). A seed lock still rolls inside what
        # is left, as it does under forward constraints.
        back_removed: list[Any] = []
        if my_id and isinstance(ctx, dict) and not pool_is_dead(options):
            from engine.modules import _backward

            pruned, back_removed, back_targets = _backward.prune(
                ctx, payload, options, my_id,
                str(ctx.get("__wp_current_module_bundle_origin__") or ""),
                int(ctx.get(_backward.POS_KEY, -1)),
                binding=binding,
            )
            if back_removed:
                if pool_is_dead(pruned):
                    ctx["__wp_warnings__"].append(_backward.no_fit_warning(
                        my_id, back_targets, fallback=fallback is not None,
                    ))
                    if fallback is None:
                        back_removed = []
                    else:
                        options = pruned
                else:
                    options = pruned
                if back_removed and detail is not None:
                    detail["backward"] = {
                        "removed": back_removed, "targets": back_targets,
                    }
        if detail is not None:
            _explain_pool(detail, options)
            _explain_constraints(detail, applied_constraints)
            _explain_options(
                detail, list(payload.get("options", [])),
                ids_after_filter, ids_after_toggles,
                weights_before_constraints, options,
            )
            if instance.get("locked_seed") is not None:
                detail["locked_seed"] = True
        use_fallback = fallback is not None and pool_is_dead(options)
        if use_fallback:
            assert fallback is not None
            ctx["__wp_warnings__"].append(fallback_warning(
                my_id or "", fallback, constrained=any_constraint_applied,
            ))
            if detail is not None:
                detail["fallback"] = True

        # Effective seed selection:
        #   - locked_seed when present → reproducible per-instance
        #   - chain seed (`__wp_node_seed__`) otherwise
        # Both paths feed the SAME `_derive_module_rng(seed, instance key)`,
        # so locking with `locked_seed = chain_seed` reproduces the
        # unlocked pick exactly. This is the contract the lock UX
        # relies on: the user sees a roll, locks it, captures the
        # current chain seed, future runs reproduce the same roll.
        if instance.get("seed_scope") == "hold":
            # Held: reuse the frame-0 fully-resolved value verbatim (from the
            # pipeline's base pass). Skips the pick AND nested-ref resolution,
            # so a constrained or @{}-bearing wildcard stays frozen across the
            # whole run — "green jeans" on frame 1 stays "green jeans".
            _hb = ctx.get("__wp_hold_base_ctx__")
            if isinstance(_hb, dict) and binding in _hb:
                if detail is not None:
                    detail["held"] = True
                negatives.copy_from(ctx, _hb, [binding])
                return {binding: _hb[binding]}
            chain_seed = int(ctx.get("__wp_node_seed_hold__", ctx.get("__wp_node_seed__", 0)) or 0)
        else:
            chain_seed = int(ctx.get("__wp_node_seed__", 0) or 0)
        locked_seed = instance.get("locked_seed")
        if locked_seed is not None:
            try:
                effective_seed = int(locked_seed)
            except (TypeError, ValueError):
                effective_seed = chain_seed
                locked_seed = None
        else:
            effective_seed = chain_seed
        # The warnings write above already needs a dict here.
        ctx = cast("dict[str, Any]", ctx)
        ikey = instance_key(ctx, binding)

        # SP2a multi-select: a count range other than (1, 1) picks N options
        # without replacement and binds a ListVar. The null option is never in
        # the multi-pick pool (exclude_null is single-pick-only); "maybe
        # nothing" is min=0. (1, 1) falls through to the single-pick path
        # below unchanged — same RNG draws, so existing locked seeds reproduce.
        raw_min = _coerce_pick_int(instance.get("pick_min"), 1)
        raw_max = _coerce_pick_int(instance.get("pick_max"), raw_min)
        lo = max(0, min(raw_min, raw_max))
        hi = max(lo, raw_max)
        multi = not (lo == 1 and hi == 1)
        independent = bool(instance.get("pick_independent", False))

        # In order: the seed is a position in the list, not a roll
        # (engine/modules/_in_order.py). It stands in for this row's seed, so
        # a seed lock keeps the option and the text inside it.
        ordered = (
            in_order.wants(instance) and not use_fallback
            and not (multi and locked_option_ids(instance))
        )
        if ordered and locked_seed is None:
            effective_seed = in_order.position(ctx, instance.get("seed_scope") == "hold")
            if effective_seed != int(ctx.get("__wp_node_seed__", 0) or 0):
                ctx[no_repeat.ROLLED_SEED_KEY] = effective_seed

        # No repeats: roll again, on a seed derived from this frame's, until
        # the pick is one the earlier frames left (engine/modules/_no_repeat.py).
        # Off, outside a Loop run, or held / seed-locked: untouched.
        spaced = (
            no_repeat.wants(instance) and not ordered
            and instance.get("seed_scope") != "hold"
        )
        unused: list[list[dict[str, Any]]] | None = None
        # Each option's share, for WP Debug: the options no earlier frame took
        # share what the empty option (which keeps its odds) leaves.
        spaced_share: tuple[float, float] | None = None
        if (
            spaced and locked_seed is None and not use_fallback
            and isinstance(ctx.get(no_repeat.USED_KEY), dict)
            and not (multi and locked_option_ids(instance))
        ):
            live = [o for o in options if not o.get("is_null") and _weight(o) > 0]
            used = no_repeat.Round(ctx, ikey)

            def draw(trial: int) -> list[dict[str, Any]]:
                trial_rng = _derive_module_rng(trial, ikey)
                if multi:
                    return _draw_multi(live, lo, hi, independent, trial_rng)
                got = _pick_weighted(options, trial_rng)
                return [got] if got is not None and not got.get("is_null") else []

            first_seed = effective_seed
            effective_seed, landed = no_repeat.reroll(
                effective_seed, ikey, draw, live, used, independent and multi,
            )
            tiers = used.tiers(live)
            if effective_seed != first_seed:
                ctx[no_repeat.ROLLED_SEED_KEY] = effective_seed
            if not landed:
                unused = tiers
            if detail is not None and live:
                everything = sum(_weight(o) for o in options)
                spaced_share = (
                    sum(_weight(o) for o in live) / everything,
                    sum(_weight(o) for o in tiers[0]),
                )
                detail["no_repeat"] = {
                    "left": len(tiers[0]), "of": len(live),
                    "rerolled": effective_seed != first_seed,
                }
        rng = _derive_module_rng(effective_seed, ikey)
        next_up: list[dict[str, Any]] | None = None
        if ordered:
            live = [
                o for o in options
                if _weight(o) > 0 and not (multi and o.get("is_null"))
            ]
            if live:
                count = lo if lo == hi else lo + int(rng.random() * (hi - lo + 1))
                next_up = in_order.take(live, effective_seed, count, hi)
                if detail is not None:
                    detail["in_order"] = {
                        "at": effective_seed * max(1, hi) % len(live) + 1, "of": len(live),
                    }

        if multi:
            # Only live options (weight > 0 after overrides + constraints) can
            # be drawn, so the count is capped at those: a weight-0 option is
            # disabled or shut out and never fills a slot. The null option is
            # not in this pool, so a pool with no live non-null option is dead
            # here and takes the fallback even when the null is still live.
            pool = [o for o in options
                    if not o.get("is_null") and _weight(o) > 0]
            if not pool and fallback is not None and not use_fallback:
                use_fallback = True
                ctx["__wp_warnings__"].append(fallback_warning(
                    my_id or "", fallback, constrained=any_constraint_applied,
                ))
                if detail is not None:
                    detail["fallback"] = True
            locked_ids = locked_option_ids(instance)
            locked_picks = [
                o for o in (
                    next((x for x in options if x.get("id") == i), None) for i in locked_ids
                ) if o is not None
            ]
            if locked_ids and len(locked_picks) < len(locked_ids):
                _warn_pinned_missing(ctx, next(
                    i for i in locked_ids if not any(o.get("id") == i for o in options)
                ))
            if locked_picks:
                # Value lock on a multi-pick row: the options the last run
                # picked, in its order, whatever the count, seed or rules.
                picks = locked_picks
                for o in picks:
                    # The constraints above already counted this use.
                    _warn_locked_conflict(ctx, o, payload, count=False)
                if detail is not None:
                    detail["mode"] = "locked"
            elif use_fallback:
                # One fallback, never repeated: it stands in for the whole
                # pick, so a `2-3` range doesn't render "hair, hair".
                picks = [fallback] if hi > 0 and fallback is not None else []
            elif next_up is not None:
                picks = next_up
            else:
                picks = _draw_multi(pool, lo, hi, independent, rng, unused)
            if spaced:
                no_repeat.note(ctx, ikey, picks)
            sep = instance.get("pick_separator")
            if not isinstance(sep, str):
                sep = ", "
            items: list[str] = []
            neg_picks: list[tuple[dict[str, Any], list[str], int | None]] = []
            # A value lock holds each pick's nested picks too (keyed
            # "<slot>><site>"), and the seed their text rolled on.
            held_seed, held_sites = (
                locked_refs(instance) if locked_picks else (None, {})
            )
            text_seed = held_seed if held_seed is not None else effective_seed
            multi_sites: dict[str, Any] = {}
            saved_rng_multi = ctx.get("__wp_rng__")
            ctx["__wp_rng__"] = rng
            try:
                multi_ctx = build_resolve_ctx(ctx, surface="wildcard")
                for slot, opt in enumerate(picks):
                    # Each pick's text rolls on its own stream.
                    multi_ctx = build_resolve_ctx(ctx, surface="wildcard", stream=stream_key(
                        text_seed, f"{ikey}/{slot}:{opt.get('id')}",
                    ))
                    prefix = f"{slot}>"
                    slot_sites: dict[str, Any] = {}
                    track_sites(multi_ctx, {
                        k[len(prefix):]: v for k, v in held_sites.items()
                        if k.startswith(prefix)
                    }, slot_sites)
                    with negatives.collecting(multi_ctx) as col:
                        items.append(resolve_text(str(opt.get("value", "")), multi_ctx))
                    neg_picks.append((opt, col.ref_negatives, slot))
                    multi_sites.update({prefix + k: v for k, v in slot_sites.items()})
            finally:
                ctx["__wp_rng__"] = saved_rng_multi
            note_ref_sites(ctx, text_seed, multi_sites)
            _file_negatives(ctx, binding, multi_ctx, effective_seed, neg_picks)
            # One roll per pick, in pick order, so `$outfit.SHOES` mirrors the
            # shape of `$outfit` and `$outfit.1.SHOES` lines up with `$outfit.1`.
            # Each pick's accepts menu is first restricted to the tags the fired
            # constraints allow (A), then rolled; the winners feed BOTH the pick
            # record (source view) and the accessor. Rolled before the record —
            # the record draws no rng and the restriction consumes none + keeps
            # one draw per axis, so downstream reproducibility is unchanged.
            rolled_list = [
                _roll_axes(
                    _restrict_menus_by_constraints(
                        _axis_menus(payload, o.get("sub_categories")),
                        applied_constraints,
                    ),
                    rng,
                )
                for o in picks
            ]
            _record_pick_multi(ctx, picks, sep, payload, rolled_list)
            note_option_picks(ctx, [o.get("id") for o in picks])
            if detail is not None:
                detail["option_ids"] = [o.get("id") for o in picks]
                detail["range"] = [lo, hi]
                detail["separator"] = sep
                if independent:
                    detail["independent"] = True
            _record_axes(ctx, binding, rolled_list, payload)
            # A ListVar renders as text wherever a value is read.
            bound: dict[str, Any] = {binding: ListVar(items, sep)}
            return bound

        # The fallback is taken without a draw, so no rng is consumed where
        # the pre-v9 path returned empty.
        chosen = (
            fallback if use_fallback
            else next_up[0] if next_up
            else _pick_weighted(unused[0] if unused else options, rng)
        )
        if chosen is None:
            return {binding: ""}
        note_option_pick(ctx, chosen.get("id"))
        if spaced:
            no_repeat.note(ctx, ikey, [chosen])
        if detail is not None:
            total = sum(_weight(o) for o in options)
            detail["option_id"] = chosen.get("id")
            # No draw happened for a fallback (or a row in order), so there is no chance to show
            # (Debug reads `fallback` instead).
            detail["chance"] = (
                None if use_fallback or next_up
                else _weight(chosen) / total if total > 0 else None
            )
            if spaced_share is not None and not chosen.get("is_null"):
                detail["chance"] = spaced_share[0] * _weight(chosen) / spaced_share[1]

        # Roll the accepts axes AFTER the option draw (same rng, so a locked
        # seed still reproduces the option) but BEFORE recording the pick, so
        # the pick a downstream target reads carries the single rolled winner
        # per axis (source fix). This wildcard's OWN menu is first restricted to
        # tags the constraints that fired on it allow (A) — so a constrained
        # `$target.AXIS` agrees with the source. The restriction consumes no rng
        # and keeps one draw per axis, so downstream reproducibility holds.
        rolled = _roll_axes(
            _restrict_menus_by_constraints(
                _axis_menus(payload, chosen.get("sub_categories")),
                applied_constraints,
            ),
            rng,
        )
        # Record this wildcard's pick so a downstream constraint-aware
        # wildcard can read it. Done BEFORE resolve_text so even an
        # empty-string-value pick is registered (matters if a
        # constraint exception keys on the literal empty pick value).
        _record_pick(ctx, chosen, payload, rolled)
        _record_axes(ctx, binding, rolled, payload)

        value = str(chosen.get("value", ""))
        if not value:
            # Empty / null pick — no ref to resolve. Its own negative (a
            # "none" option that rules something out) still files.
            _file_negatives(
                ctx, binding, build_resolve_ctx(ctx, surface="wildcard"),
                effective_seed, [(chosen, [], None)],
            )
            return {binding: ""}

        # Swap `ctx['__wp_rng__']` to the per-module rng for the
        # duration of `resolve_text`. The swap is UNCONDITIONAL —
        # both locked and unlocked paths run nested resolution
        # against the per-module rng — because:
        #   - it's the only way locking can reproduce the unlocked
        #     pick (same effective_seed → same per-module rng →
        #     same pick AND same nested rolls).
        #   - it isolates wildcards from each other within one chain
        #     run: inline `{a|b|c}` picks no longer depend on
        #     module ordering / sibling picks.
        # `build_resolve_ctx` snapshots the rng reference at call
        # time, so it must be built INSIDE the swap.
        saved_rng = ctx.get("__wp_rng__")
        ctx["__wp_rng__"] = rng
        try:
            resolve_ctx = build_resolve_ctx(
                ctx, surface="wildcard",
                stream=stream_key(effective_seed, f"{ikey}/{chosen.get('id')}"),
            )
            # SP3 nested-pick reach: THIS wildcard is the carrier of any
            # `@{T}` ref inside `value`. Stamp (its per-instance uid, the
            # chosen option's id) on the resolve frame so a constraint on
            # T whose `pick` selector lists this (carrier_uid, option_id)
            # nested occurrence matches. A `pick` keyed on a DEEPER
            # carrier won't match this top-level uid — that's by design
            # (only one-hop carriers are individually pickable). Set on
            # the freshly-built ctx (carrier defaults None); no restore
            # needed — resolve_ctx is scoped to this resolve_text call.
            set_carrier = getattr(resolve_ctx, "set_carrier", None)
            if callable(set_carrier):
                set_carrier(
                    ctx.get("__wp_current_module_uid__"), chosen.get("id"),
                )
            # Record the nested picks, so a value lock taken from this run
            # holds them too.
            nested_sites: dict[str, Any] = {}
            track_sites(resolve_ctx, {}, nested_sites)
            with negatives.collecting(resolve_ctx) as col:
                resolved = resolve_text(value, resolve_ctx)
        finally:
            ctx["__wp_rng__"] = saved_rng
        note_ref_sites(ctx, effective_seed, nested_sites)
        _file_negatives(
            ctx, binding, resolve_ctx, effective_seed,
            [(chosen, col.ref_negatives, None)],
        )

        return {binding: resolved}

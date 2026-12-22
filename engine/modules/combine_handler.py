"""Combine module resolver — syntax-aware template fill.

Reads payload.template (or instance.template_override when set), resolves
all $var / {a|b|c} / {N$$sep$$...} constructs against the runtime ctx,
binds the result to payload.output_var. Its own negative is
payload.negative, or instance.negative_override when that is a string.

Nested refs (schema v17): `@{uuid}` in the template picks from that wildcard
as a wildcard option's ref does (filters, chain constraints, fallback). The
combine use is the CARRIER of its refs (carrier key `template`), so a
constraint's `pick` reach can name "the ref inside this combine", and the
picked options' negatives follow the phrase.

Seed lock: instance.locked_seed pins {a|b|c} resolution per instance;
without it, derives from chain seed via the shared
engine.modules._seed.derive_module_rng helper.
"""
from __future__ import annotations

import re
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any

from engine import negatives
from engine.modules import build_resolve_ctx
from engine.modules._detail import module_detail
from engine.modules._seed import derive_module_rng, instance_key, stream_key
from engine.modules.dispatcher import ModuleHandler
from engine.modules.wildcard_handler import locked_refs, note_ref_sites, track_sites
from engine.syntax import resolve_text

#: `$name` (not `$$`) in a template, for WP Debug's list of what it read.
_TEMPLATE_VAR_RE = re.compile(r"(?<!\$)\$([A-Za-z_][A-Za-z0-9_]*)")

_IDENT_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]*$")
_MAX_IDENT_LEN = 64
_MAX_TEMPLATE_LEN = 8000


#: The carrier key a combine's `@{}` refs are filed under (the `option_id`
#: half of a constraint `pick`'s nested occurrence). Mirrors the TS
#: `COMBINE_CARRIER_KEY` in `src/extension/constraint-pairs.ts`.
COMBINE_CARRIER_KEY = "template"


@contextmanager
def _carrying(ctx: Any, resolve_ctx: Any) -> Iterator[None]:
    """Stamp this combine use as the carrier of the refs in its template for
    the duration of the resolve, then restore the prior carrier (mirrors the
    derivation's per-branch carrier and the resolver's own save/restore)."""
    set_carrier: Any = getattr(resolve_ctx, "set_carrier", None)
    get_carrier: Any = getattr(resolve_ctx, "get_carrier", None)
    if not (callable(set_carrier) and callable(get_carrier)):
        yield
        return
    uid = None
    if isinstance(ctx, dict):
        uid = ctx.get("__wp_current_module_uid__") or ctx.get("__wp_current_module_id__")
    prev: Any = get_carrier()
    set_carrier(uid, COMBINE_CARRIER_KEY)
    try:
        yield
    finally:
        set_carrier(*prev)


class CombineHandler(ModuleHandler):
    """Template-fill module: full syntax surface, output bound."""

    type_id = "combine"

    @classmethod
    def validate_payload(cls, payload: dict[str, Any]) -> None:
        if not isinstance(payload, dict):
            raise ValueError("combine payload must be an object")
        template = payload.get("template")
        if not isinstance(template, str):
            raise ValueError("combine payload.template must be a string")
        # Empty template means the module emits an empty string for its
        # output_var — almost always a config mistake (the user removed
        # the template content but forgot the module is still in the
        # chain). Reject so the broken state surfaces at save time.
        if not template:
            raise ValueError("combine payload.template must not be empty")
        if len(template) > _MAX_TEMPLATE_LEN:
            raise ValueError(
                f"combine payload.template must be at most {_MAX_TEMPLATE_LEN} "
                f"chars (got {len(template)})"
            )
        output_var = payload.get("output_var")
        if not isinstance(output_var, str) or not output_var:
            raise ValueError("combine payload.output_var must be a non-empty string")
        if len(output_var) > _MAX_IDENT_LEN:
            raise ValueError(
                f"combine payload.output_var must be at most {_MAX_IDENT_LEN} "
                f"chars (got {len(output_var)})"
            )
        if output_var.startswith("__"):
            raise ValueError(
                "combine payload.output_var must not start with '__' "
                "(reserved for engine-internal keys)"
            )
        if not _IDENT_RE.match(output_var):
            raise ValueError(
                f"combine payload.output_var {output_var!r} is not a valid identifier"
            )
        input_vars = payload.get("input_vars", [])
        if not isinstance(input_vars, list):
            raise ValueError("combine payload.input_vars must be a list")
        for v in input_vars:
            if not isinstance(v, str):
                raise ValueError("combine payload.input_vars entries must be strings")
        neg = payload.get("negative")
        if neg is not None and not isinstance(neg, str):
            raise ValueError("combine payload.negative must be a string")

    @classmethod
    def resolve(
        cls,
        payload: dict[str, Any],
        instance: dict[str, Any],
        ctx: Any,
    ) -> dict[str, str]:
        cls.validate_payload(payload)
        # instance.template_override wins over payload.template — same
        # precedence pattern wildcard's option_weights / fixed_values'
        # values_overrides use.
        override = instance.get("template_override")
        template: str = override if isinstance(override, str) else payload["template"]
        # instance.variable_binding rebinds the produced var (mirrors
        # wildcard precedence). Empty string / non-string falls back to
        # payload.output_var. Strip leading `$` so callers can write
        # either `$foo` or `foo` in the modal.
        binding_override = instance.get("variable_binding")
        if isinstance(binding_override, str) and binding_override.strip():
            output_var: str = binding_override.lstrip("$").strip()
        else:
            output_var = payload["output_var"]

        # Effective seed selection (mirrors WildcardHandler):
        #   - locked_seed when present  → reproducible per-instance
        #   - chain seed otherwise      → re-rolls each queue
        # Both feed derive_module_rng(seed, instance key) so locking with
        # locked_seed = chain_seed reproduces the unlocked roll exactly.
        if instance.get("seed_scope") == "hold":
            # Held: reuse the frame-0 resolved value verbatim (from the
            # pipeline's base pass) so a held combine's alternation stays
            # frozen across the whole run, nested refs included.
            _hb = ctx.get("__wp_hold_base_ctx__")
            if isinstance(_hb, dict) and output_var in _hb:
                held_detail = module_detail(ctx)
                if held_detail is not None:
                    held_detail["held"] = True
                negatives.copy_from(ctx, _hb, [output_var])
                return {output_var: _hb[output_var]}
            chain_seed = int(ctx.get("__wp_node_seed_hold__", ctx.get("__wp_node_seed__", 0)) or 0)
        else:
            chain_seed = int(ctx.get("__wp_node_seed__", 0) or 0)
        locked_seed = instance.get("locked_seed")
        if isinstance(locked_seed, (int, float)):
            effective_seed = int(locked_seed)
        else:
            effective_seed = chain_seed
        # A value lock (`locked_refs`) holds the seed the template rolled on
        # (so its {a|b} picks stay) and each `@{}` pick by its spot, past the
        # rules and filters around it; $vars still read live.
        held_seed, held_sites = locked_refs(instance)
        if held_seed is not None:
            effective_seed = held_seed
        ikey = instance_key(ctx, output_var)
        rng = derive_module_rng(effective_seed, ikey)

        # Patch ctx for the scope of this resolve so build_resolve_ctx
        # picks up our derived RNG instead of the chain RNG.
        ctx_local = {**ctx, "__wp_rng__": rng}
        resolve_ctx = build_resolve_ctx(
            ctx_local, surface="combine", stream=stream_key(effective_seed, ikey),
        )
        sites: dict[str, Any] = {}
        track_sites(resolve_ctx, held_sites, sites)
        with negatives.collecting(resolve_ctx) as col, _carrying(ctx, resolve_ctx):
            result = resolve_text(template, resolve_ctx)
        # What its refs picked this run, so a value lock taken from it holds them.
        note_ref_sites(ctx, effective_seed, sites)
        # Send-to-negative: the phrase carries the negatives of every variable
        # its template rendered, plus its own (resolved quietly on the
        # combine's negative stream so its {a|b} never shifts the value's).
        # instance.negative_override wins like template_override ("" clears).
        neg_override = instance.get("negative_override")
        own = negatives.clean_negative(
            neg_override if isinstance(neg_override, str) else payload.get("negative"))
        entries = negatives.entries_for_reads(ctx, col.reads)
        # The negatives of the options its `@{}` refs picked, then its own.
        entries += negatives.own_entries(
            [*col.ref_negatives, *([own] if own else [])], resolve_ctx,
            negatives.neg_rng(effective_seed, ikey),
            pick=None, source=output_var,
        )
        negatives.set_entries(ctx, output_var, entries)
        detail = module_detail(ctx)
        if detail is not None:
            # WP Debug: the template it filled and what each `$var` read.
            detail["template"] = template[:400]
            detail["template_source"] = "override" if isinstance(override, str) else "library"
            reads: dict[str, str | None] = {}
            names = [name for name, _index in col.reads]
            # A `$var` nothing set records no read; list it from the template.
            names += _TEMPLATE_VAR_RE.findall(template)
            for name in names:
                if name in reads or name.startswith("__"):
                    continue
                val = ctx.get(name)
                reads[name] = None if val is None else str(val)[:160]
            if reads:
                detail["reads"] = reads
            if instance.get("locked_seed") is not None:
                detail["locked_seed"] = True
            if held_seed is not None or held_sites:
                detail["locked_value"] = True
        return {output_var: result}

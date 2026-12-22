"""Type-only validation schema for instance overrides per kind.

Mirrors `src/components/context/editors/_shell.ts:INSTANCE_FIELDS_PER_KIND`
on the engine side. Extending field set: add to BOTH this schema AND the
TS registry. Cross-language parity test (`tests/test_instance_schema_parity.py`)
asserts both sides have identical kind→field mappings.

See: docs/superpowers/specs/2026-05-07-instance-overrides-modal-design.md §7.6
"""
from __future__ import annotations

from typing import Any, Literal

InstanceFieldType = Literal[
    "string", "list[string]", "dict[string,number]", "dict[string,dict]",
    "dict[string,string]",
    # Generic object — used by SP3 `target_select`, whose interior shape is
    # validated by the constraint handler rather than this type-only schema.
    "dict",
    "boolean", "number", "list[dict]",
]

INSTANCE_SCHEMAS: dict[str, dict[str, InstanceFieldType]] = {
    "wildcard": {
        "variable_binding": "string",
        "enabled_options": "list[string]",
        "option_weights": "dict[string,number]",
        # `category_filter` is a boolean sub-category expression string
        # (SP1). The separate `exclude_null` instance flag is declared
        # here + in the TS `_shell.ts` twin together in the SP1 UI chunk
        # (keeps the parity guard green); the engine resolver already
        # reads it directly.
        "category_filter": "string",
        "exclude_null": "boolean",
        "locked_seed": "number",
        # Row lock, second state: always take this option (the one the last
        # run picked). A sweep pin wins over it on its frame.
        "locked_option_id": "string",
        # The same for a multi-pick row: the options it picked, in order.
        "locked_option_ids": "list[string]",
        # What a value lock holds inside its option(s): the seed the text
        # rolled on + each nested `@{}` pick by its spot ({seed, picks}).
        "locked_refs": "dict",
        # Iteration seed scope: "hold" pins RNG to the run base seed (same
        # across loop iterations, re-rolls per run); "vary" (default/absent)
        # rides the per-iteration seed. `locked_seed` takes priority when set.
        "seed_scope": "string",
        "internal": "boolean",
        # SP2a multi-select: per-instance count range (pick_min..pick_max; a
        # range other than 1..1 resolves N options without replacement into a
        # list-valued variable) + the separator used to join it for a bare
        # `$var`. Instance-local: NOT part of a standalone module's published
        # payload — but bundle children freeze the whole instance as a
        # snapshot, so a published bundle DOES carry them (intentional
        # frozen-snapshot fidelity).
        "pick_min": "number",
        "pick_max": "number",
        "pick_separator": "string",
        # SP2c: multi-pick draws WITH replacement (repeats allowed) when true,
        # without (unique) when false/absent. Mirrors the inline `~` flag.
        "pick_independent": "boolean",
        # No repeats: in a Context Loop run, a frame skips the options the
        # earlier frames took until all are used (engine/modules/_no_repeat.py).
        "no_repeat": "boolean",
        # In order: the option at the seed's position in the list, so each
        # queue press takes the next one (engine/modules/_in_order.py).
        "in_order": "boolean",
        # Model-aware pipelines: take the option whose text equals this
        # variable's value (e.g. `model_variant`), else the fallback, else
        # roll. Instance-local; makes the wildcard a constraint source.
        "match_variable": "string",
        # `mode` and `pinned_option_id` removed in v2 — resolve mode is
        # implicit in pool state. Engine handler still reads them when
        # present in legacy snapshots; the schema validator now flags
        # them as unknown fields with an advisory warning.
    },
    "fixed_values": {
        "values_overrides": "list[dict]",
        "enabled_options": "list[string]",
        # Added in 2026-05-08 syntax-parity cycle: per-value `{a|b|c}`
        # resolution gives fixed_values seed-lock parity with wildcard
        # + combine. Locked seed pins the alternation outcome.
        "locked_seed": "number",
        # Iteration seed scope: hold/vary control (parity with wildcard).
        "seed_scope": "string",
        # Hide-from-prompt toggle the node offers (the engine honours it).
        "internal": "boolean",
    },
    "combine": {
        # v2 single-pane modal exposes a richer override surface:
        #   - template_override: per-instance template string
        #   - variable_binding: rebind the produced var (mirrors wildcard)
        #   - locked_seed: pin {a|b|c} resolution
        #   - internal: hide-from-prompt toggle
        "template_override": "string",
        # Send-to-negative (schema v8): replaces payload.negative ("" clears).
        "negative_override": "string",
        "variable_binding": "string",
        "locked_seed": "number",
        # Value lock: the seed the template rolled on and each `@{}` pick by
        # its spot ({seed, picks}); $vars still read live.
        "locked_refs": "dict",
        # Iteration seed scope: hold/vary control (parity with wildcard).
        "seed_scope": "string",
        "internal": "boolean",
    },
    "derivation": {
        "disabled_rule_ids": "list[string]",
        # Tier-D modal expansion (2026-05-10 cycle):
        #   - disabled_branch_keys: list of "{rule_id}:{branch_idx}" or
        #     "{rule_id}:else" entries the engine skips during evaluation
        #   - action_value_overrides / condition_value_overrides:
        #     per-rule per-branch value swaps (engine reads override
        #     before payload value)
        #   - rule_order_override: list of rule_ids in evaluation order
        #   - locked_seed + internal: standard runtime fields the
        #     pipeline already honored on other kinds; surfaced here so
        #     RESET_FIELDS_PER_KIND + INSTANCE_FIELDS_PER_KIND keep
        #     parity with what the modal writes.
        "disabled_branch_keys": "list[string]",
        "action_value_overrides": "dict[string,dict]",
        "condition_value_overrides": "dict[string,dict]",
        "rule_order_override": "list[string]",
        "locked_seed": "number",
        # Value lock: {seed, picks} like a combine's; spots are keyed
        # "<rule>:<branch>/a<i>:<spot>".
        "locked_refs": "dict",
        "internal": "boolean",
        # Hold freezes the {a|b} dice inside each branch across Loop frames
        # (the condition is still tested every frame).
        "seed_scope": "string",
    },
    "constraint": {
        "disabled_exception_keys":     "list[string]",
        "disabled_matrix_cells":       "list[string]",
        # Tier-D modal expansion (2026-05-10 cycle):
        #   - cell_mode_overrides / cell_factor_overrides: per-cell
        #     value overrides keyed by encode_key([src_subcat, tgt_subcat]).
        #     Sparse — only override keys present in the dict.
        #   - exception_mode_overrides / exception_factor_overrides:
        #     same shape, keyed by encode_key([source_value, target_value]).
        #   - extra_exceptions: instance-only exception list, appended
        #     to the library exceptions in resolve. Never written back
        #     to library.
        "cell_mode_overrides":         "dict[string,string]",
        "cell_factor_overrides":       "dict[string,number]",
        "exception_mode_overrides":    "dict[string,string]",
        "exception_factor_overrides":  "dict[string,number]",
        "extra_exceptions":            "list[dict]",
        # SP3 reach selector override. Interior shape (mode/count/picks) is
        # validated by ConstraintHandler; here it is type-only ("is a dict").
        "target_select":               "dict",
    },
}


def _matches_type(value: Any, spec: InstanceFieldType) -> bool:
    if spec == "string":
        return isinstance(value, str)
    if spec == "boolean":
        return isinstance(value, bool)
    if spec == "number":
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if spec == "list[string]":
        return isinstance(value, list) and all(isinstance(x, str) for x in value)
    if spec == "list[dict]":
        return isinstance(value, list) and all(isinstance(x, dict) for x in value)
    if spec == "dict":
        return isinstance(value, dict)
    if spec == "dict[string,number]":
        return (
            isinstance(value, dict)
            and all(isinstance(k, str) for k in value.keys())
            and all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in value.values())
        )
    if spec == "dict[string,dict]":
        return (
            isinstance(value, dict)
            and all(isinstance(k, str) for k in value.keys())
            and all(isinstance(v, dict) for v in value.values())
        )
    if spec == "dict[string,string]":
        return (
            isinstance(value, dict)
            and all(isinstance(k, str) for k in value.keys())
            and all(isinstance(v, str) for v in value.values())
        )
    return False


def validate_instance(kind: str, instance: dict[str, Any]) -> list[str]:
    """Returns list of warnings (empty = clean). Does NOT raise — disabled-malformed
    items surface as warnings per spec §7.3/§7.4 design. Caller decides escalation."""
    schema = INSTANCE_SCHEMAS.get(kind, {})
    warnings: list[str] = []
    for field, value in instance.items():
        if field == "_ui" or field.startswith("__"):
            continue  # UI scratch / engine-internal namespace ignored
        spec = schema.get(field)
        if spec is None:
            warnings.append(f"unknown instance field: {kind}.{field}")
            continue
        if value is None:
            continue  # null = no override, always valid
        if not _matches_type(value, spec):
            warnings.append(
                f"{kind}.{field} type mismatch: expected {spec}, got {type(value).__name__}"
            )
    # SP2a advisory soft-warns for the pick range (not type errors).
    if kind == "wildcard":
        pmin = instance.get("pick_min")
        pmax = instance.get("pick_max")
        nums = (int, float)
        if (isinstance(pmin, nums) and not isinstance(pmin, bool)
                and isinstance(pmax, nums) and not isinstance(pmax, bool)):
            if pmin == 0 and pmax == 0:
                warnings.append("wildcard pick range 0..0 — always empty (resolves to nothing)")
            elif pmax < pmin:
                warnings.append(
                    f"wildcard.pick_max ({pmax}) is below pick_min ({pmin}) — clamped to pick_max"
                )
    return warnings

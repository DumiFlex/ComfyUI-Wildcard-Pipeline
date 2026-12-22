import type { ModuleEntryKind } from "../../../widgets/_shared";

export type ModuleKind = ModuleEntryKind;

export const KIND_TITLE: Record<string, string> = {
  wildcard: "wildcard",
  fixed_values: "fixed",
  combine: "combine",
  derivation: "derivation",
  constraint: "constraint",
};

export type InstanceFieldKey =
  | "variable_binding" | "enabled_options" | "option_weights" | "category_filter"
  | "exclude_null"
  | "pick_min" | "pick_max" | "pick_separator" | "pick_independent" | "no_repeat" | "in_order"
  | "mode" | "pinned_option_id" | "match_variable" | "locked_seed" | "locked_option_id" | "locked_option_ids" | "locked_refs" | "seed_scope" | "internal" | "values_overrides"
  | "template_override" | "negative_override"
  | "disabled_rule_ids"
  // Derivation tier-D modal expansion (2026-05-10 cycle)
  | "disabled_branch_keys"
  | "action_value_overrides"
  | "condition_value_overrides"
  | "rule_order_override"
  | "disabled_exception_keys" | "disabled_matrix_cells"
  // Constraint tier-D modal expansion (2026-05-10 cycle)
  | "cell_mode_overrides"
  | "cell_factor_overrides"
  | "exception_mode_overrides"
  | "exception_factor_overrides"
  | "extra_exceptions"
  // SP3 reach selector override (shape validated engine-side).
  | "target_select";

/** Single source of truth for which instance fields each kind exposes.
 *  Drives:
 *   - Modified-state computed (count populated entries from this list)
 *   - "Clear all overrides" button (iterate this list to null each)
 *   - Future validators / drift detection
 *
 *  See: docs/superpowers/specs/2026-05-07-instance-overrides-modal-design.md §5.5
 */
export const INSTANCE_FIELDS_PER_KIND: Record<ModuleEntryKind, readonly InstanceFieldKey[]> = {
  wildcard: [
    // `mode` + `pinned_option_id` dropped in v2 — resolve mode is
    // implicit in pool state. Engine handler still reads them on
    // legacy snapshots; UI never writes them.
    "variable_binding", "enabled_options",
    "option_weights", "category_filter", "exclude_null", "locked_seed", "locked_option_id", "locked_option_ids", "locked_refs", "seed_scope", "internal",
    // SP2a multi-select: count range + join separator (per-instance, local).
    // SP2c: pick_independent (allow repeats / with replacement).
    "pick_min", "pick_max", "pick_separator", "pick_independent",
    // Loop frames skip the options earlier frames took (run-level, like hold).
    "no_repeat",
    // Take the option at the seed's position instead of rolling (run-level).
    "in_order",
    // Model-aware pipelines: pick the option equal to `$<match_variable>`.
    "match_variable",
  ],
  fixed_values: ["values_overrides", "enabled_options", "locked_seed", "seed_scope", "internal"],
  combine: ["template_override", "negative_override", "variable_binding", "locked_seed", "locked_refs", "seed_scope", "internal"],
  derivation: [
    // Tier-D modal expansion (2026-05-10):
    //   - rule-group overrides (cleared by Reset btn)
    //   - runtime fields (preserved by Reset btn — wildcard-style split)
    "disabled_rule_ids",
    "disabled_branch_keys",
    "action_value_overrides",
    "condition_value_overrides",
    "rule_order_override",
    "locked_seed",
    "locked_refs",
    "internal",
    // Hold (the node offers it): freezes the {a|b} dice in each branch.
    "seed_scope",
  ],
  constraint: [
    // Existing v1 disable lists (preserved):
    "disabled_exception_keys",
    "disabled_matrix_cells",
    // Tier-D modal expansion (2026-05-10):
    //   - cell + exception overrides keyed via encodeKey of (src, tgt)
    //   - extra_exceptions: instance-only addition, never library-bound
    "cell_mode_overrides",
    "cell_factor_overrides",
    "exception_mode_overrides",
    "exception_factor_overrides",
    "extra_exceptions",
    // SP3 reach selector override (per-instance). Interior shape
    // (mode/count/picks) is validated engine-side, not by the type-only
    // instance schema. Kept in parity with engine INSTANCE_SCHEMAS.
    "target_select",
  ],
};

// Subset of INSTANCE_FIELDS_PER_KIND that is meaningful to override PER-FRAME.
// Excludes run-level (seed_scope, no_repeat, in_order), structural/reference (variable_binding), and
// internal (base-only; per-frame visibility unsupported in v1). Used only by the
// per-frame save-diff so toggling Hold/binding/Hide on a frame records no override.
export const FRAME_OVERRIDABLE_FIELDS: Record<ModuleEntryKind, readonly InstanceFieldKey[]> = {
  wildcard: ["enabled_options", "option_weights", "category_filter", "exclude_null",
    "locked_seed", "locked_option_id", "locked_option_ids", "locked_refs", "pick_min", "pick_max", "pick_separator", "pick_independent"],
  fixed_values: ["values_overrides", "enabled_options", "locked_seed"],
  combine: ["template_override", "negative_override", "locked_seed", "locked_refs"],
  derivation: ["disabled_rule_ids", "disabled_branch_keys", "action_value_overrides",
    "condition_value_overrides", "rule_order_override", "locked_seed", "locked_refs"],
  constraint: ["disabled_exception_keys", "disabled_matrix_cells", "cell_mode_overrides",
    "cell_factor_overrides", "exception_mode_overrides", "exception_factor_overrides",
    "extra_exceptions", "target_select"],
};

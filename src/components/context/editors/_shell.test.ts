import { describe, it, expect } from "vitest";
import { FRAME_OVERRIDABLE_FIELDS, INSTANCE_FIELDS_PER_KIND } from "./_shell";

describe("INSTANCE_FIELDS_PER_KIND registry", () => {
  it("lists exactly the fields each kind exposes per spec §5.5", () => {
    expect(INSTANCE_FIELDS_PER_KIND.wildcard).toEqual([
      // v2 dropped `mode` + `pinned_option_id` — see
      // docs/superpowers/specs/2026-05-08-instance-overrides-v2-design.md §6.1.
      "variable_binding", "enabled_options",
      "option_weights", "category_filter", "exclude_null", "locked_seed", "locked_option_id", "locked_option_ids", "locked_refs", "seed_scope", "internal",
      // SP2a multi-select (2026-06-08): per-instance count range + separator.
      // SP2c: pick_independent (allow repeats / with replacement).
      "pick_min", "pick_max", "pick_separator", "pick_independent", "no_repeat", "in_order",
      "match_variable",
    ]);
    expect(INSTANCE_FIELDS_PER_KIND.fixed_values).toEqual([
      // `locked_seed` added in the combine + fixed_values syntax-parity
      // cycle (2026-05-08): fixed_values now resolves `{a|b|c}` per
      // value, so it gains seed-lock parity with wildcard + combine.
      // `seed_scope` added for iteration-aware hold/vary control.
      // `internal`: the node's hide-from-prompt toggle.
      "values_overrides", "enabled_options", "locked_seed", "seed_scope", "internal",
    ]);
    expect(INSTANCE_FIELDS_PER_KIND.combine).toEqual([
      // v2 single-pane modal exposes per-instance overrides:
      //   - template_override (combine v2, this cycle)
      //   - variable_binding (matches wildcard's identity-section UX)
      //   - locked_seed (parity with wildcard + fixed_values)
      //   - seed_scope (iteration-aware hold/vary control)
      //   - internal (existing hide-from-prompt toggle)
      "template_override", "negative_override", "variable_binding", "locked_seed", "locked_refs", "seed_scope", "internal",
    ]);
    expect(INSTANCE_FIELDS_PER_KIND.derivation).toEqual([
      // Tier-D modal expansion (2026-05-10): per-rule + per-branch
      // overrides + value overrides + reorder + runtime fields. Reset
      // preserves locked_seed + internal (wildcard-style split).
      "disabled_rule_ids",
      "disabled_branch_keys",
      "action_value_overrides",
      "condition_value_overrides",
      "rule_order_override",
      "locked_seed",
      "locked_refs",
      "internal",
      "seed_scope",
    ]);
    expect(INSTANCE_FIELDS_PER_KIND.constraint).toEqual([
      // Tier-D modal expansion (2026-05-10): per-cell + per-exception
      // mode/factor overrides + extras. Existing v1 disable lists
      // preserved at the front of the array.
      "disabled_exception_keys",
      "disabled_matrix_cells",
      "cell_mode_overrides",
      "cell_factor_overrides",
      "exception_mode_overrides",
      "exception_factor_overrides",
      "extra_exceptions",
      // SP3 reach selector override (parity with engine INSTANCE_SCHEMAS).
      "target_select",
    ]);
  });
});

describe("FRAME_OVERRIDABLE_FIELDS", () => {
  const EXCLUDED = ["seed_scope", "variable_binding", "internal"] as const;
  for (const kind of Object.keys(FRAME_OVERRIDABLE_FIELDS) as Array<keyof typeof FRAME_OVERRIDABLE_FIELDS>) {
    it(`${kind}: excludes run-level/structural fields`, () => {
      for (const ex of EXCLUDED) expect(FRAME_OVERRIDABLE_FIELDS[kind]).not.toContain(ex);
    });
    it(`${kind}: is a subset of INSTANCE_FIELDS_PER_KIND`, () => {
      const sup = new Set(INSTANCE_FIELDS_PER_KIND[kind]);
      for (const f of FRAME_OVERRIDABLE_FIELDS[kind]) expect(sup.has(f)).toBe(true);
    });
  }
});

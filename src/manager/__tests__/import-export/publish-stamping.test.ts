import { describe, it, expect } from "vitest";
import {
  buildBundlePublishable,
  buildCopyableRow,
  buildPublishBody,
  isCopyableKind,
  schemaVersionForPayload,
} from "@/manager/import-export/single-row-publish";
import { parsePayload } from "@/manager/import-export/parse";
import {
  CONSTRAINT_ONLY_SCHEMA_VERSION,
  CURRENT_SCHEMA_VERSION,
  DERIVATION_CONDITIONS_SCHEMA_VERSION,
  FALLBACK_SCHEMA_VERSION,
  BOOL_ACCESSOR_SCHEMA_VERSION,
  NUM_ACCESSOR_SCHEMA_VERSION,
  MATH_SCHEMA_VERSION,
  KEEP_SCHEMA_VERSION,
  REQUIRES_SCHEMA_VERSION,
  COMBINE_REFS_SCHEMA_VERSION,
  FILTER_VARIABLES_SCHEMA_VERSION,
  NEGATED_TESTS_SCHEMA_VERSION,
  NEGATIVES_SCHEMA_VERSION,
  SP2B_SCHEMA_VERSION,
  SP3_REACH_SCHEMA_VERSION,
  TAG_AXES_SCHEMA_VERSION,
} from "@/manager/import-export/migrations";
import wildcardFixture from "@/validators/fixtures/v1/module-wildcard.json";
import axisWildcardRow from "@/validators/fixtures/engine-parity/wildcard.json";

/** Minimal engine-row constraint module carrying a `target_select`. Carries
 *  every `moduleRowBase` required field so it also passes strict v2
 *  validation inside `buildPublishBody`. The reach selector lives at
 *  `payload.target_select` (library default) — see `ConstraintPayload` in
 *  `manager/api/types.ts`. */
function constraintRow(targetSelect?: unknown): Record<string, unknown> {
  return {
    id: "cn-001abc",
    type: "constraint",
    name: "mood-constraint",
    description: "",
    category_id: null,
    tags: [],
    is_favorite: false,
    payload: {
      source_wildcard_id: "wc-aaa",
      target_wildcard_id: "wc-bbb",
      matrix: {},
      exceptions: [],
      ...(targetSelect === undefined ? {} : { target_select: targetSelect }),
    },
  };
}

// Re-import the version constant from package.json so this test
// stays in sync if the version is bumped.
import { version as PKG_VERSION } from "../../../../package.json";

describe("copied row stamping", () => {
  /** `copyPayloadToClipboard` writes exactly this — a bare engine row says
   *  nothing about which payload shape it is in, so copy used to hand the
   *  user JSON that publish would have stamped. */
  const pub = (payload: Record<string, unknown>) => ({
    payload,
    name: "demo",
    description: "",
    content_rating: "safe" as const,
    tags: [],
    community_post_slug: null,
  });

  it("stamps schema_version on the copied envelope", () => {
    const row = buildCopyableRow(pub(wildcardFixture as Record<string, unknown>));
    expect(row.schema_version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("produces an envelope the real import parser accepts", () => {
    // Copy exists so a module can be shared WITHOUT walking the Export tab,
    // so what lands on the clipboard has to be paste-able into Import. A bare
    // engine row is rejected before the parser ever looks at the entity.
    const copied = buildCopyableRow(pub(wildcardFixture as Record<string, unknown>));
    const result = parsePayload(JSON.stringify(copied));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payload.wildcards).toHaveLength(1);
    expect(result.payload.bundles).toEqual([]);
  });

  it("files each module type in its own bucket", () => {
    const constraint = buildCopyableRow(pub(constraintRow()));
    expect(constraint.constraints).toHaveLength(1);
    expect(constraint.wildcards).toEqual([]);
    expect(parsePayload(JSON.stringify(constraint)).ok).toBe(true);
  });

  it("files a bundle (children, no type) in the bundles bucket", () => {
    const bundle = { id: "bn-001abc", name: "pack", description: "", children: [] };
    const copied = buildCopyableRow(pub(bundle));
    expect(copied.bundles).toHaveLength(1);
    expect(parsePayload(JSON.stringify(copied)).ok).toBe(true);
  });

  it("refuses an unrecognised entity kind rather than copying an empty envelope", () => {
    // An envelope with every bucket empty reads as "copy worked" and then
    // imports nothing — worse than a visible failure.
    expect(isCopyableKind(pub({ id: "x", type: "not_a_module", name: "x" }))).toBe(false);
    expect(isCopyableKind(pub(wildcardFixture as Record<string, unknown>))).toBe(true);
  });

  it("agrees with the publish path on the version, feature-bumps included", () => {
    // A non-default reach selector bumps to v4 on publish; copy must not
    // report a different number for the very same payload.
    const payload = constraintRow({ mode: "first" });
    const copied = buildCopyableRow(pub(payload));
    expect(copied.schema_version).toBe(SP3_REACH_SCHEMA_VERSION);
    expect(copied.schema_version).toBe(schemaVersionForPayload(payload));
  });

  it("carries the engine row through its bucket untouched", () => {
    const payload = constraintRow();
    const row = buildCopyableRow(pub(payload));
    expect(row.schema_version).toBeTypeOf("number");
    // The entity itself must survive byte-for-byte — the envelope is
    // packaging, not a transform.
    expect(row.constraints).toEqual([payload]);
  });
});

describe("publish body stamping", () => {
  it("stamps schema_version = CURRENT_SCHEMA_VERSION", () => {
    const body = buildPublishBody({
      payload: wildcardFixture as Record<string, unknown>,
      name: "demo",
      description: "",
    });
    expect(body.schema_version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps producer_engine_version from package.json", () => {
    const body = buildPublishBody({
      payload: wildcardFixture as Record<string, unknown>,
      name: "demo",
      description: "",
    });
    expect(body.producer_engine_version).toBe(PKG_VERSION);
  });

  it("throws on payloads that fail strict v1 validation", () => {
    const broken = { ...wildcardFixture, mystery_field: 42 } as Record<string, unknown>;
    expect(() => buildPublishBody({ payload: broken, name: "demo", description: "" }))
      .toThrowError(/structural validation/);
  });

  it("identifies kind=bundle when children array is present", () => {
    const bundlePayload = {
      id: "bd-001abc",
      name: "starter-bundle",
      description: "",
      color: null,
      category_id: null,
      tags: [],
      is_favorite: false,
      children: [],
    } as Record<string, unknown>;
    const body = buildPublishBody({ payload: bundlePayload, name: "demo", description: "" });
    expect(body.schema_version).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("forwards name + description verbatim", () => {
    const body = buildPublishBody({
      payload: wildcardFixture as Record<string, unknown>,
      name: "my-thing",
      description: "long description",
    });
    expect(body.name).toBe("my-thing");
    expect(body.description).toBe("long description");
  });

  // --- SP2b: stamp the higher catalog version ONLY when the payload TEXT
  //     uses the new range / independent multi-pick grammar ---

  it("schemaVersionForPayload keeps CURRENT for a plain fixed-count multi-pick", () => {
    // `{N$$…}` has existed since SP2a — not an SP2b shape.
    expect(schemaVersionForPayload({ template: "{2$$, $$a|b}" })).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("schemaVersionForPayload bumps to SP2B for a range count", () => {
    expect(schemaVersionForPayload({ template: "{2-4$$, $$a|b}" })).toBe(SP2B_SCHEMA_VERSION);
  });

  it("schemaVersionForPayload bumps to SP2B for the independent `~` flag", () => {
    expect(schemaVersionForPayload({ template: "{3~$$, $$a|b}" })).toBe(SP2B_SCHEMA_VERSION);
  });

  it("schemaVersionForPayload keeps CURRENT when there is no multi-pick at all", () => {
    expect(schemaVersionForPayload({ template: "a {red|blue} c" })).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("finds the SP2b marker nested deep in the engine-row payload", () => {
    const deep = { id: "x", payload: { options: [{ value: "{0-2~$$ $$@{aabbccdd}}" }] } };
    expect(schemaVersionForPayload(deep)).toBe(SP2B_SCHEMA_VERSION);
  });

  it("buildPublishBody stamps the SP2B version when an option value uses range/independent", () => {
    const sp2b = JSON.parse(JSON.stringify(wildcardFixture)) as Record<string, unknown>;
    (sp2b.payload as { options: Array<{ value: string }> }).options[0].value =
      "{2-4~$$, $$@{aabbccdd}|warm}";
    const body = buildPublishBody({ payload: sp2b, name: "demo", description: "" });
    expect(body.schema_version).toBe(SP2B_SCHEMA_VERSION);
  });

  // --- SP3: stamp catalog v4 ONLY when a constraint's `target_select`
  //     reach selector is NON-DEFAULT (mode != "all" / non-empty picks /
  //     a count). An absent selector or the default `{mode:"all"}` does
  //     NOT bump — those are byte-identical to a pre-SP3 payload. ---

  it("schemaVersionForPayload bumps to SP3_REACH for a non-default `next` selector", () => {
    expect(schemaVersionForPayload(constraintRow({ mode: "next", count: 2 }))).toBe(
      SP3_REACH_SCHEMA_VERSION,
    );
  });

  it("schemaVersionForPayload bumps to SP3_REACH for a `first` selector", () => {
    expect(schemaVersionForPayload(constraintRow({ mode: "first" }))).toBe(
      SP3_REACH_SCHEMA_VERSION,
    );
  });

  it("schemaVersionForPayload bumps to SP3_REACH for a non-empty `pick` selector", () => {
    expect(
      schemaVersionForPayload(
        constraintRow({ mode: "pick", picks: [{ kind: "direct", uid: "row-1" }] }),
      ),
    ).toBe(SP3_REACH_SCHEMA_VERSION);
  });

  it("schemaVersionForPayload keeps CURRENT for the default `{mode:'all'}` selector", () => {
    expect(schemaVersionForPayload(constraintRow({ mode: "all" }))).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("schemaVersionForPayload keeps CURRENT when there is no target_select at all", () => {
    expect(schemaVersionForPayload(constraintRow())).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("schemaVersionForPayload bumps for a `pick` selector even with empty picks", () => {
    // `mode:"pick"` is itself a non-default mode — a pre-SP3 consumer can't
    // parse the `pick` shape at all, so it must bump regardless of picks
    // length (mode !== "all" is the deciding clause).
    expect(schemaVersionForPayload(constraintRow({ mode: "pick", picks: [] }))).toBe(
      SP3_REACH_SCHEMA_VERSION,
    );
  });

  it("finds a non-default target_select nested in a bundle child", () => {
    const bundle = {
      id: "bd-001abc",
      name: "reach-bundle",
      children: [
        { id: "wc-x", type: "wildcard", payload: { options: [] } },
        constraintRow({ mode: "next", count: 3 }),
      ],
    } as Record<string, unknown>;
    expect(schemaVersionForPayload(bundle)).toBe(SP3_REACH_SCHEMA_VERSION);
  });

  it("finds a non-default target_select in a constraint INSTANCE override", () => {
    // Per-instance reach lives at `instance.target_select` (full TargetSelect,
    // `pick` allowed). The deep scan must catch it wherever it sits.
    const row = {
      id: "cn-001abc",
      type: "constraint",
      payload: { target_wildcard_id: "wc-bbb", matrix: {}, exceptions: [] },
      instance: { target_select: { mode: "first" } },
    } as Record<string, unknown>;
    expect(schemaVersionForPayload(row)).toBe(SP3_REACH_SCHEMA_VERSION);
  });

  it("stamps SP3_REACH (4) when a payload uses BOTH range syntax AND non-default reach", () => {
    // range-only -> 3, reach-only -> 4, both -> max(3, 4) = 4.
    const row = constraintRow({ mode: "next", count: 2 });
    (row.payload as Record<string, unknown>).note = "{2-4~$$, $$a|b}";
    expect(schemaVersionForPayload(row)).toBe(SP3_REACH_SCHEMA_VERSION);
  });

  it("keeps SP2B (3) for range syntax when reach is absent/default", () => {
    const row = constraintRow({ mode: "all" });
    (row.payload as Record<string, unknown>).note = "{2-4~$$, $$a|b}";
    expect(schemaVersionForPayload(row)).toBe(SP2B_SCHEMA_VERSION);
  });

  it("buildPublishBody stamps SP3_REACH for a published constraint with non-default reach", () => {
    const body = buildPublishBody({
      payload: constraintRow({ mode: "next", count: 2 }),
      name: "demo",
      description: "",
    });
    expect(body.schema_version).toBe(SP3_REACH_SCHEMA_VERSION);
  });

  // --- Tag axes: stamp catalog v5 ONLY when a wildcard marks a tag group
  //     `accepts`. An absent or all-classify `tag_group_kinds` map is the
  //     pre-axes behaviour and keeps the lower stamp. ---

  function axisRow(kinds?: Record<string, string>): Record<string, unknown> {
    const row = JSON.parse(JSON.stringify(axisWildcardRow)) as {
      payload: Record<string, unknown>;
    };
    if (kinds === undefined) delete row.payload.tag_group_kinds;
    else row.payload.tag_group_kinds = kinds;
    // The parity fixture also carries a v8 `negative` and a v9 `fallback`;
    // drop them so these cases measure the axis stamp alone.
    for (const opt of row.payload.options as Record<string, unknown>[]) {
      delete opt.negative;
      delete opt.fallback;
    }
    return row as unknown as Record<string, unknown>;
  }

  it("stamps TAG_AXES (5) for a wildcard with an accepts tag group", () => {
    expect(schemaVersionForPayload(axisRow({ TEXTURE: "accepts" }))).toBe(
      TAG_AXES_SCHEMA_VERSION,
    );
  });

  it("keeps CURRENT for an all-classify or absent tag_group_kinds map", () => {
    expect(schemaVersionForPayload(axisRow({ TEXTURE: "classify" }))).toBe(
      CURRENT_SCHEMA_VERSION,
    );
    expect(schemaVersionForPayload(axisRow())).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("finds an accepts axis on a wildcard nested in a bundle child", () => {
    const bundle = {
      id: "bd-002abc",
      name: "axis-bundle",
      children: [constraintRow(), axisRow({ TEXTURE: "accepts" })],
    } as Record<string, unknown>;
    expect(schemaVersionForPayload(bundle)).toBe(TAG_AXES_SCHEMA_VERSION);
  });

  it("stamps TAG_AXES (5) over non-default reach when both are present", () => {
    const bundle = {
      id: "bd-003abc",
      name: "both-bundle",
      children: [constraintRow({ mode: "next", count: 2 }), axisRow({ TEXTURE: "accepts" })],
    } as Record<string, unknown>;
    expect(schemaVersionForPayload(bundle)).toBe(TAG_AXES_SCHEMA_VERSION);
  });

  it("buildPublishBody stamps TAG_AXES for a published wildcard with an accepts axis", () => {
    const body = buildPublishBody({
      payload: axisRow({ TEXTURE: "accepts" }),
      name: "demo",
      description: "",
    });
    expect(body.schema_version).toBe(TAG_AXES_SCHEMA_VERSION);
  });

  // --- Linked picks: stamp catalog v6 ONLY when a constraint rule uses the
  //     `only` mode, wherever it lives (library matrix/exceptions, instance
  //     extra exceptions, instance mode overrides). ---

  function withPayload(extra: Record<string, unknown>): Record<string, unknown> {
    const row = constraintRow() as { payload: Record<string, unknown> };
    return { ...row, payload: { ...row.payload, ...extra } };
  }

  it("stamps CONSTRAINT_ONLY (6) for an `only` exception", () => {
    const row = withPayload({
      exceptions: [{ source_value: "maid", target_value: "apron", mode: "only", factor: 1 }],
    });
    expect(schemaVersionForPayload(row)).toBe(CONSTRAINT_ONLY_SCHEMA_VERSION);
  });

  it("stamps CONSTRAINT_ONLY (6) for an `only` matrix cell", () => {
    const row = withPayload({ matrix: { summer: { open: { mode: "only", factor: 1 } } } });
    expect(schemaVersionForPayload(row)).toBe(CONSTRAINT_ONLY_SCHEMA_VERSION);
  });

  it("finds `only` in instance overrides and extra exceptions", () => {
    const withInstance = (instance: Record<string, unknown>) => ({ ...constraintRow(), instance });
    expect(schemaVersionForPayload(withInstance({ cell_mode_overrides: { k: "only" } })))
      .toBe(CONSTRAINT_ONLY_SCHEMA_VERSION);
    expect(schemaVersionForPayload(withInstance({ exception_mode_overrides: { k: "only" } })))
      .toBe(CONSTRAINT_ONLY_SCHEMA_VERSION);
    expect(schemaVersionForPayload(withInstance({
      extra_exceptions: [{ source: "a", target: "b", mode: "only", factor: 1 }],
    }))).toBe(CONSTRAINT_ONLY_SCHEMA_VERSION);
    expect(schemaVersionForPayload(withInstance({ cell_mode_overrides: { k: "exclude" } })))
      .toBe(CURRENT_SCHEMA_VERSION);
  });

  it("keeps the lower stamp when no rule uses `only`", () => {
    const row = withPayload({
      matrix: { summer: { open: { mode: "boost", factor: 2 } } },
      exceptions: [{ source_value: "a", target_value: "b", mode: "exclude", factor: 0 }],
    });
    expect(schemaVersionForPayload(row)).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps CONSTRAINT_ONLY (6) over an accepts axis in the same bundle", () => {
    const bundle = {
      id: "bd-004abc",
      name: "linked-bundle",
      children: [
        withPayload({ exceptions: [{ source_value: "a", target_value: "b", mode: "only", factor: 1 }] }),
        axisRow({ TEXTURE: "accepts" }),
      ],
    } as Record<string, unknown>;
    expect(schemaVersionForPayload(bundle)).toBe(CONSTRAINT_ONLY_SCHEMA_VERSION);
  });

  // --- Derivation AND / OR: stamp catalog v7 ONLY when a branch groups tests
  //     or uses `is_empty` / `is_not_empty`. ---

  function derivationRow(condition: unknown): Record<string, unknown> {
    return {
      id: "dv-001abc",
      type: "derivation",
      name: "d",
      payload: {
        rules: [{
          id: "r1",
          branches: [{ condition, action: { target_var: "t", mode: "replace", value: "v" } }],
        }],
      },
    };
  }
  const test = { var: "mood", op: "equals", value: "calm" };

  it("keeps a single-test derivation at the chain head", () => {
    expect(schemaVersionForPayload(derivationRow(test))).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload(derivationRow({ ...test, op: "is_set" }))).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps DERIVATION_CONDITIONS (7) for an AND / OR group", () => {
    expect(schemaVersionForPayload(derivationRow({ match: "all", conditions: [test, test] })))
      .toBe(DERIVATION_CONDITIONS_SCHEMA_VERSION);
    expect(schemaVersionForPayload(derivationRow({ match: "any", conditions: [test] })))
      .toBe(DERIVATION_CONDITIONS_SCHEMA_VERSION);
  });

  it("stamps DERIVATION_CONDITIONS (7) for the emptiness ops", () => {
    expect(schemaVersionForPayload(derivationRow({ ...test, op: "is_empty" })))
      .toBe(DERIVATION_CONDITIONS_SCHEMA_VERSION);
    expect(schemaVersionForPayload(derivationRow({ ...test, op: "is_not_empty" })))
      .toBe(DERIVATION_CONDITIONS_SCHEMA_VERSION);
  });

  it("stamps DERIVATION_CONDITIONS (7) over an `only` rule in the same bundle", () => {
    const bundle = {
      id: "bd-005abc",
      name: "mixed",
      children: [
        withPayload({ exceptions: [{ source_value: "a", target_value: "b", mode: "only", factor: 1 }] }),
        derivationRow({ match: "any", conditions: [test, test] }),
      ],
    } as Record<string, unknown>;
    expect(schemaVersionForPayload(bundle)).toBe(DERIVATION_CONDITIONS_SCHEMA_VERSION);
  });

  // --- Send-to-negative: stamp catalog v8 ONLY when a negative is really
  //     there (an empty one is stored as absent). ---

  function wildcardRow(negative?: string): Record<string, unknown> {
    const opt: Record<string, unknown> = { id: "o1", value: "red", weight: 1 };
    if (negative !== undefined) opt.negative = negative;
    return { id: "wc-001abc", type: "wildcard", name: "w", payload: { var_binding: "w", options: [opt] } };
  }

  it("keeps an option without a negative (or an empty one) at the chain head", () => {
    expect(schemaVersionForPayload(wildcardRow())).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload(wildcardRow(""))).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload(wildcardRow("  "))).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps NEGATIVES (8) for option, fixed value and combine negatives", () => {
    expect(schemaVersionForPayload(wildcardRow("blurry"))).toBe(NEGATIVES_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      id: "fv-001abc", type: "fixed_values", name: "f",
      payload: { values: [{ id: "v1", name: "style", value: "oil", negative: "photo" }] },
    })).toBe(NEGATIVES_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      id: "cb-001abc", type: "combine", name: "c",
      payload: { template: "$a", output_var: "c", negative: "cropped" },
    })).toBe(NEGATIVES_SCHEMA_VERSION);
  });

  it("stamps NEGATIVES (8) for a bundle child's combine negative_override", () => {
    const child = (override: string) => ({ children: [{
      id: "cb-001abc", type: "combine", name: "c",
      payload: { template: "$a", output_var: "c" },
      instance: { negative_override: override },
    }] });
    expect(schemaVersionForPayload(child("blurry"))).toBe(NEGATIVES_SCHEMA_VERSION);
    expect(schemaVersionForPayload(child(""))).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps NEGATIVES (8) for an Add to negative action, over a v7 group", () => {
    const row = derivationRow({ match: "any", conditions: [test, test] });
    const branch = ((row.payload as { rules: { branches: { action: Record<string, unknown> }[] }[] })
      .rules[0].branches[0]);
    branch.action = { ...branch.action, mode: "negative" };
    expect(schemaVersionForPayload(row)).toBe(NEGATIVES_SCHEMA_VERSION);
    branch.action = { ...branch.action, mode: "negative_replace" };
    expect(schemaVersionForPayload(row)).toBe(NEGATIVES_SCHEMA_VERSION);
  });

  it("stamps NEGATIVES (8) for a branch with more than one action", () => {
    const row = derivationRow(test);
    const branch = ((row.payload as { rules: { branches: Record<string, unknown>[] }[] })
      .rules[0].branches[0]);
    branch.extra_actions = [];
    expect(schemaVersionForPayload(row)).toBe(CURRENT_SCHEMA_VERSION);
    branch.extra_actions = [{ target_var: "u", mode: "replace", value: "w" }];
    expect(schemaVersionForPayload(row)).toBe(NEGATIVES_SCHEMA_VERSION);
  });

  it.each([
    ["$pose", CURRENT_SCHEMA_VERSION],
    ["$pose.negx", CURRENT_SCHEMA_VERSION],
    ["$pose.neg", NEGATIVES_SCHEMA_VERSION],
    ["a $pose.1.neg b", NEGATIVES_SCHEMA_VERSION],
    ["$pose.neg.0", NEGATIVES_SCHEMA_VERSION],
  ])("stamps %s in text as %i", (template, want) => {
    expect(schemaVersionForPayload({
      id: "cb-001abc", type: "combine", name: "c",
      payload: { template, output_var: "c" },
    })).toBe(want);
  });
});

describe("schemaVersionForPayload — wildcard fallback option (v9)", () => {
  function row(opt: Record<string, unknown>): Record<string, unknown> {
    return {
      id: "wc-001abc", type: "wildcard", name: "w",
      payload: { var_binding: "w", options: [{ id: "o1", value: "red", weight: 1, ...opt }] },
    };
  }

  it("stays at the chain head without a flagged option", () => {
    expect(schemaVersionForPayload(row({}))).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload(row({ fallback: false }))).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps FALLBACK (9), over a v8 negative, in a bundle child or a node copy", () => {
    expect(schemaVersionForPayload(row({ fallback: true }))).toBe(FALLBACK_SCHEMA_VERSION);
    expect(schemaVersionForPayload(row({ fallback: true, negative: "blurry" }))).toBe(
      FALLBACK_SCHEMA_VERSION,
    );
    expect(schemaVersionForPayload({ children: [row({ fallback: true })] })).toBe(
      FALLBACK_SCHEMA_VERSION,
    );
    expect(schemaVersionForPayload({
      instance: { options: [{ id: "o1", value: "x", fallback: true }] },
    })).toBe(FALLBACK_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload — NOT-toggled derivation tests (v10)", () => {
  function row(op: string, nested = false): Record<string, unknown> {
    const test = { var: "a", op, value: "x" };
    return {
      id: "dv-001abc", type: "derivation", name: "d",
      payload: { rules: [{ id: "r1", branches: [{
        condition: nested ? { match: "any", conditions: [{ var: "b", op: "equals", value: "1" }, test] } : test,
        action: { target_var: "c", mode: "replace", value: "y" },
      }] }] },
    };
  }

  it("stays at the chain head for the old negations", () => {
    expect(schemaVersionForPayload(row("not_equals"))).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload(row("not_exists"))).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps NEGATED_TESTS (10) for not_contains / not_matches, nested and in bundles", () => {
    expect(schemaVersionForPayload(row("not_contains"))).toBe(NEGATED_TESTS_SCHEMA_VERSION);
    expect(schemaVersionForPayload(row("not_matches", true))).toBe(NEGATED_TESTS_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ children: [row("not_matches")] })).toBe(NEGATED_TESTS_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload — variables in a filter (v11)", () => {
  const child = (expr: string): Record<string, unknown> => ({
    id: "wc-001abc", type: "wildcard", name: "s",
    payload: { var_binding: "s", options: [{ id: "o1", value: "x" }] },
    instance: { category_filter: expr },
  });
  const wildcard = (text: string): Record<string, unknown> => ({
    id: "wc-002abc", type: "wildcard", name: "w",
    payload: { var_binding: "w", options: [{ id: "o1", value: text }] },
  });

  it("stays at the chain head for a tag-only filter or a malformed one", () => {
    expect(schemaVersionForPayload({ children: [child("warm and not cold")] })).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ children: [child("broken $")] })).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("stamps FILTER_VARIABLES (11) for a $term in a use's pool filter", () => {
    expect(schemaVersionForPayload({ children: [child("$model_variant")] })).toBe(FILTER_VARIABLES_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ children: [child("indoor and not $season")] })).toBe(FILTER_VARIABLES_SCHEMA_VERSION);
  });

  it("stamps FILTER_VARIABLES (11) for a $term in a ref filter, not for a $ elsewhere", () => {
    expect(schemaVersionForPayload(wildcard("at @{0de11002#Setting:$model_variant}"))).toBe(FILTER_VARIABLES_SCHEMA_VERSION);
    expect(schemaVersionForPayload(wildcard("at @{0de11002:not $season!null}"))).toBe(FILTER_VARIABLES_SCHEMA_VERSION);
    expect(schemaVersionForPayload(wildcard("costs $5 at @{0de11002:indoor}"))).toBe(CURRENT_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload: $name.bool (v12)", () => {
  it("stamps BOOL_ACCESSOR (12) for a .bool read in text or a condition", () => {
    expect(schemaVersionForPayload({ template: "a $rain.bool b" })).toBe(BOOL_ACCESSOR_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "a $rain.0.bool b" })).toBe(BOOL_ACCESSOR_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ condition: { var: "rain.bool", op: "equals", value: "true" } }] }],
    })).toBe(BOOL_ACCESSOR_SCHEMA_VERSION);
  });

  it("leaves look-alikes at the chain head", () => {
    expect(schemaVersionForPayload({ template: "a $rain.boolean b" })).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "file.bool" })).toBe(CURRENT_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload: $name.num (v13)", () => {
  it("stamps NUM_ACCESSOR (13) for a .num read in text or a condition", () => {
    expect(schemaVersionForPayload({ template: "(details:$detail.num)" })).toBe(NUM_ACCESSOR_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "a $shot.0.num b" })).toBe(NUM_ACCESSOR_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "$rain.bool $shot.num" })).toBe(NUM_ACCESSOR_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ condition: { var: "shot.num", op: "equals", value: "0.5" } }] }],
    })).toBe(NUM_ACCESSOR_SCHEMA_VERSION);
  });

  it("stamps 13 for the number tests on any variable, nested too", () => {
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ condition: { match: "all", conditions: [{ var: "age", op: "is_above", value: "30" }] } }] }],
    })).toBe(NUM_ACCESSOR_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ children: [{ var: "age", op: "is_below", value: "3" }] })).toBe(NUM_ACCESSOR_SCHEMA_VERSION);
  });

  it("leaves look-alikes at the chain head", () => {
    expect(schemaVersionForPayload({ template: "a $shot.number b" })).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "file.num" })).toBe(CURRENT_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload: math blocks (v14)", () => {
  it("stamps MATH (14) for a {= … } block anywhere, picks included", () => {
    expect(schemaVersionForPayload({ template: "{= $w.num * 1.5}px" })).toBe(MATH_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "{red|{= 1 + 2}}" })).toBe(MATH_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ action: { target_var: "w", mode: "replace", value: "{= 2 * 3}" } }] }],
    })).toBe(MATH_SCHEMA_VERSION);
  });

  it("leaves unclosed and spaced braces at the chain head", () => {
    expect(schemaVersionForPayload({ template: "{= 1 + 2" })).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "{ = 1 } {word}" })).toBe(CURRENT_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload: keep across frames (v15)", () => {
  it("stamps KEEP (15) for a kept action, a .prev read or a .prev test", () => {
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ action: { target_var: "n", mode: "replace", value: "1", keep: true } }] }],
    })).toBe(KEEP_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ action: { target_var: "n", value: "1" } }],
        else: { action: { target_var: "n", value: "0" }, extra_actions: [{ target_var: "m", value: "x", keep: true }] } }],
    })).toBe(KEEP_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "same pose as $pose.prev" })).toBe(KEEP_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "$list.0.prev" })).toBe(KEEP_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ condition: { var: "stage.prev", op: "is_set" } }] }],
    })).toBe(KEEP_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ template: "{= $n.prev + 1}" })).toBe(KEEP_SCHEMA_VERSION);
  });

  it("leaves look-alikes and keep: false at the chain head", () => {
    expect(schemaVersionForPayload({ template: "$x.preview and $x.prevx" })).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload({
      rules: [{ branches: [{ action: { target_var: "n", value: "1", keep: false } }] }],
    })).toBe(CURRENT_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload: nested refs in combines (v17)", () => {
  const combine = (extra: Record<string, unknown>) => ({ output_var: "line", input_vars: [], ...extra });
  it("stamps COMBINE_REFS (17) for a combine template, override or negative with a ref", () => {
    expect(schemaVersionForPayload(combine({ template: "a @{a1b2c3d4} hat" }))).toBe(COMBINE_REFS_SCHEMA_VERSION);
    expect(schemaVersionForPayload(combine({ template: "plain", negative: "no @{a1b2c3d4}" })))
      .toBe(COMBINE_REFS_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ children: [{ id: "c1", type: "combine", payload: combine({ template: "x" }),
      instance: { template_override: "{2$$@{a1b2c3d4}}" } }] })).toBe(COMBINE_REFS_SCHEMA_VERSION);
  });

  it("leaves escapes, wildcards and look-alikes below it", () => {
    expect(schemaVersionForPayload(combine({ template: "mail @@{a1b2c3d4}" }))).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload(combine({ template: "@{zzzzzzzz}" }))).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ var_binding: "w", options: [{ id: "o", value: "@{a1b2c3d4}" }] }))
      .toBe(CURRENT_SCHEMA_VERSION);
  });
});

describe("schemaVersionForPayload: bundle run-time needs (v16)", () => {
  const need = { var: "rain", source: "toggle", about: "rain on or off" };
  it("stamps REQUIRES (16) for a bundle that lists what it needs", () => {
    expect(schemaVersionForPayload({ id: "b1", children: [], requires: [need] }))
      .toBe(REQUIRES_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ bundles: [{ id: "b1", children: [], requires: [need] }] }))
      .toBe(REQUIRES_SCHEMA_VERSION);
  });

  it("leaves an empty list and a non-bundle at the chain head", () => {
    expect(schemaVersionForPayload({ id: "b1", children: [], requires: [] })).toBe(CURRENT_SCHEMA_VERSION);
    expect(schemaVersionForPayload({ requires: [need] })).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("the bundle publish payload carries requires only when there are some", () => {
    const row = {
      id: "b1", name: "B", description: "", color: null, category_id: null, tags: [],
      is_favorite: false, children: [], payload_hash: "", version: 1,
      created_at: "", updated_at: "",
    };
    expect(buildBundlePublishable(row).payload.requires).toBeUndefined();
    const pub = buildBundlePublishable({ ...row, requires: [{ var: "rain", source: "toggle" }] });
    expect(pub.payload.requires).toEqual([{ var: "rain", source: "toggle" }]);
    expect(buildPublishBody({ payload: pub.payload, name: "B", description: "" }).schema_version)
      .toBe(REQUIRES_SCHEMA_VERSION);
  });
});

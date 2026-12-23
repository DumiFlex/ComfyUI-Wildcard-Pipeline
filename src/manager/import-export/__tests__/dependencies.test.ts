import { describe, expect, it } from "vitest";
import {
  bundleChildBundleRefs,
  bundleChildExternalRefs,
  bundleSatisfiedIds,
  listReferencedUuids,
  type ReferencingModule,
} from "../dependencies";
import type { BundleRow } from "../../api/types";

/** Minimal module-shape builder. `listReferencedUuids` reads only
 *  `id` / `type` / `payload`, so the test fixtures carry just those —
 *  matching the structural intersection of `ModuleRow` and `ModuleEntry`
 *  the helper accepts. */
function mod(parts: Partial<ReferencingModule> & { id: string; type: ReferencingModule["type"] }): ReferencingModule {
  return { payload: {}, ...parts };
}

describe("listReferencedUuids", () => {
  describe("constraint", () => {
    it("returns [source, target]", () => {
      const m = mod({
        id: "cccc1111",
        type: "constraint",
        payload: { source_wildcard_id: "aaaa1111", target_wildcard_id: "bbbb2222" },
      });
      expect(new Set(listReferencedUuids(m))).toEqual(new Set(["aaaa1111", "bbbb2222"]));
    });

    it("skips a null target (keeps the source)", () => {
      const m = mod({
        id: "cccc1111",
        type: "constraint",
        payload: { source_wildcard_id: "aaaa1111", target_wildcard_id: null },
      });
      expect(listReferencedUuids(m)).toEqual(["aaaa1111"]);
    });

    it("skips empty / whitespace-only ids", () => {
      const m = mod({
        id: "cccc1111",
        type: "constraint",
        payload: { source_wildcard_id: "", target_wildcard_id: "   " },
      });
      expect(listReferencedUuids(m)).toEqual([]);
    });

    it("combines source/target with `@{}` refs in exceptions", () => {
      const m = mod({
        id: "cccc1111",
        type: "constraint",
        payload: {
          source_wildcard_id: "aaaa1111",
          target_wildcard_id: "bbbb2222",
          exceptions: [
            { source: "see @{dddd4444}", target: "literal", mode: "exclude", factor: 0 },
            { source_value: "@{eeee5555}", target_value: "@{ffff6666}", mode: "boost", factor: 2 },
          ],
        },
      });
      expect(new Set(listReferencedUuids(m))).toEqual(
        new Set(["aaaa1111", "bbbb2222", "dddd4444", "eeee5555", "ffff6666"]),
      );
    });
  });

  describe("wildcard", () => {
    it("returns the `@{uuid}` ref inside an option value", () => {
      const m = mod({
        id: "11111111",
        type: "wildcard",
        payload: { options: [{ id: "o1", value: "a @{a1b2c3d4} b", weight: 1 }] },
      });
      expect(listReferencedUuids(m)).toEqual(["a1b2c3d4"]);
    });

    it("returns `@{uuid}` refs inside an option's negative (null option included)", () => {
      const m = mod({
        id: "11111111",
        type: "wildcard",
        payload: {
          options: [
            { id: "o1", value: "wet hair", weight: 1, negative: "dry, @{a1b2c3d4}" },
            { id: "o2", value: "", weight: 1, is_null: true, negative: "@{cccccccc}" },
          ],
        },
      });
      expect(listReferencedUuids(m)).toEqual(["a1b2c3d4", "cccccccc"]);
    });

    it("dedupes across multiple options + multiple refs", () => {
      const m = mod({
        id: "11111111",
        type: "wildcard",
        payload: {
          options: [
            { id: "o1", value: "@{aaaaaaaa} and @{bbbbbbbb}", weight: 1 },
            { id: "o2", value: "@{aaaaaaaa} again", weight: 1 },
          ],
        },
      });
      expect(new Set(listReferencedUuids(m))).toEqual(new Set(["aaaaaaaa", "bbbbbbbb"]));
      expect(listReferencedUuids(m)).toHaveLength(2);
    });
  });

  describe("derivation", () => {
    it("returns `@{}` refs from branch action values and the else action value", () => {
      const m = mod({
        id: "dddd1111",
        type: "derivation",
        payload: {
          rules: [
            {
              id: "r1",
              branches: [
                {
                  condition: { var: "mood", op: "equals", value: "x" },
                  action: { target_var: "out", mode: "replace", value: "branch @{aaaaaaaa}" },
                },
              ],
              else: { action: { target_var: "out", mode: "replace", value: "else @{bbbbbbbb}" } },
            },
          ],
        },
      });
      expect(new Set(listReferencedUuids(m))).toEqual(new Set(["aaaaaaaa", "bbbbbbbb"]));
    });

    it("returns `@{}` refs from an \"Add to negative\" action value", () => {
      const m = mod({
        id: "dddd1111",
        type: "derivation",
        payload: {
          rules: [{
            id: "r1",
            branches: [{
              condition: { var: "mood", op: "equals", value: "x" },
              action: { target_var: "mood", mode: "negative", value: "@{aaaaaaaa}, smiling" },
            }],
          }],
        },
      });
      expect(listReferencedUuids(m)).toEqual(["aaaaaaaa"]);
    });

    it("handles missing/optional rule shapes without throwing", () => {
      const m = mod({
        id: "dddd1111",
        type: "derivation",
        payload: { rules: [{ id: "r1" }, { id: "r2", branches: [] }] },
      });
      expect(listReferencedUuids(m)).toEqual([]);
    });
  });

  describe("self-reference exclusion", () => {
    it("excludes the module's OWN id", () => {
      const m = mod({
        id: "a1b2c3d4",
        type: "wildcard",
        payload: { options: [{ id: "o1", value: "self @{a1b2c3d4} and @{bbbbbbbb}", weight: 1 }] },
      });
      expect(listReferencedUuids(m)).toEqual(["bbbbbbbb"]);
    });

    it("excludes a self-referencing constraint source", () => {
      const m = mod({
        id: "cccc1111",
        type: "constraint",
        payload: { source_wildcard_id: "cccc1111", target_wildcard_id: "bbbb2222" },
      });
      expect(listReferencedUuids(m)).toEqual(["bbbb2222"]);
    });
  });

  describe("types without refs", () => {
    it("fixed_values returns []", () => {
      expect(listReferencedUuids(mod({ id: "ffff1111", type: "fixed_values", payload: { values: [{ name: "x", value: "y" }] } }))).toEqual([]);
    });

    it("combine lists the refs in its template and negative (schema v17)", () => {
      expect(
        listReferencedUuids(mod({ id: "cccc9999", type: "combine", payload: {
          template: "hi @{aaaaaaaa}", negative: "no @{bbbbbbbb}", output_var: "o", input_vars: [] } })),
      ).toEqual(["aaaaaaaa", "bbbbbbbb"]);
    });

    it("bundle returns []", () => {
      expect(
        listReferencedUuids(mod({ id: "bbbb1111", type: "bundle", payload: { children: [{ id: "aaaaaaaa", type: "wildcard" }] } })),
      ).toEqual([]);
    });

    it("a wildcard with no refs returns []", () => {
      expect(
        listReferencedUuids(mod({ id: "11111111", type: "wildcard", payload: { options: [{ id: "o1", value: "plain text", weight: 1 }] } })),
      ).toEqual([]);
    });

    it("a constraint with no ids and no exceptions returns []", () => {
      expect(listReferencedUuids(mod({ id: "cccc1111", type: "constraint", payload: {} }))).toEqual([]);
    });
  });
});

describe("bundleChildBundleRefs", () => {
  it("returns the ids of `type:\"bundle\"` children only", () => {
    const children = [
      { id: "wc001abc", type: "wildcard" },
      { id: "bd001abc", type: "bundle", name: "Inner", color: "#fff" },
      { id: "fv001abc", type: "fixed_values" },
      { id: "bd002abc", type: "bundle", name: "Inner 2" },
    ];
    expect(bundleChildBundleRefs(children)).toEqual(["bd001abc", "bd002abc"]);
  });

  it("dedupes (first occurrence wins)", () => {
    const children = [
      { id: "bd001abc", type: "bundle" },
      { id: "bd001abc", type: "bundle" },
      { id: "bd002abc", type: "bundle" },
    ];
    expect(bundleChildBundleRefs(children)).toEqual(["bd001abc", "bd002abc"]);
  });

  it("skips blank / whitespace / non-string ids", () => {
    const children = [
      { id: "", type: "bundle" },
      { id: "   ", type: "bundle" },
      { id: 42, type: "bundle" },
      { id: "bd001abc", type: "bundle" },
    ];
    expect(bundleChildBundleRefs(children)).toEqual(["bd001abc"]);
  });

  it("returns [] when there are no inner-bundle children", () => {
    expect(bundleChildBundleRefs([{ id: "wc001abc", type: "wildcard" }])).toEqual([]);
    expect(bundleChildBundleRefs([])).toEqual([]);
  });
});

/** Bundle-catalog row carrying its `children` (inner-bundle expansion). */
function bundleRowWithChildren(parts: {
  id: string;
  name: string;
  children: Array<Record<string, unknown>>;
}): BundleRow {
  return parts as unknown as BundleRow;
}

describe("bundleSatisfiedIds", () => {
  it("covers direct module children", () => {
    const children = [
      { id: "wc001abc", type: "wildcard" },
      { id: "cn001abc", type: "constraint" },
    ];
    expect(bundleSatisfiedIds(children, [])).toEqual(new Set(["wc001abc", "cn001abc"]));
  });

  it("covers an inner bundle's children (looked up in the bundle catalog)", () => {
    const children = [
      { id: "wc001abc", type: "wildcard" },
      { id: "bd001abc", type: "bundle" },
    ];
    const bundleCatalog = [
      bundleRowWithChildren({
        id: "bd001abc",
        name: "Inner",
        children: [{ id: "wc999abc", type: "wildcard" }],
      }),
    ];
    expect(bundleSatisfiedIds(children, bundleCatalog)).toEqual(
      new Set(["wc001abc", "bd001abc", "wc999abc"]),
    );
  });

  it("skips blank / non-string ids", () => {
    const children = [
      { id: "", type: "wildcard" },
      { id: 42, type: "wildcard" },
      { id: "wc001abc", type: "wildcard" },
    ];
    expect(bundleSatisfiedIds(children, [])).toEqual(new Set(["wc001abc"]));
  });
});

describe("bundleChildExternalRefs", () => {
  it("does NOT return a constraint child's source that is a sibling module child", () => {
    const children = [
      { id: "wc001abc", type: "wildcard", payload: {} },
      {
        id: "cn001abc",
        type: "constraint",
        payload: { source_wildcard_id: "wc001abc", target_wildcard_id: "wc001abc" },
      },
    ];
    expect(bundleChildExternalRefs(children, [])).toEqual([]);
  });

  it("does NOT return a constraint target that lives inside an inner bundle", () => {
    const children = [
      { id: "bd001abc", type: "bundle" },
      {
        id: "cn001abc",
        type: "constraint",
        payload: { source_wildcard_id: null, target_wildcard_id: "wc999abc" },
      },
    ];
    const bundleCatalog = [
      bundleRowWithChildren({
        id: "bd001abc",
        name: "Inner",
        children: [{ id: "wc999abc", type: "wildcard" }],
      }),
    ];
    expect(bundleChildExternalRefs(children, bundleCatalog)).toEqual([]);
  });

  it("RETURNS a constraint target absent from the bundle and every inner bundle", () => {
    const children = [
      { id: "bd001abc", type: "bundle" },
      {
        id: "cn001abc",
        type: "constraint",
        payload: { source_wildcard_id: null, target_wildcard_id: "ext99999" },
      },
    ];
    const bundleCatalog = [
      bundleRowWithChildren({
        id: "bd001abc",
        name: "Inner",
        children: [{ id: "wc999abc", type: "wildcard" }],
      }),
    ];
    expect(bundleChildExternalRefs(children, bundleCatalog)).toEqual(["ext99999"]);
  });

  it("RETURNS a wildcard child's nested @{} ref outside the closure but not a sibling one", () => {
    // Nested @{} refs are strict 8-hex (REF_TOKEN_RE), so sibling + external
    // ids here are hex; the sibling child id must match the @{} token verbatim.
    const children = [
      { id: "aaaa1111", type: "wildcard", payload: {} },
      {
        id: "bbbb2222",
        type: "wildcard",
        payload: { options: [{ id: "o1", value: "@{aaaa1111} and @{ffff9999}", weight: 1 }] },
      },
    ];
    // aaaa1111 is a sibling (satisfied); ffff9999 is external.
    expect(bundleChildExternalRefs(children, [])).toEqual(["ffff9999"]);
  });

  it("skips type:\"bundle\" children (their refs are inner-bundle deps, handled elsewhere)", () => {
    const children = [
      { id: "bd001abc", type: "bundle", payload: { source_wildcard_id: "ext99999" } },
    ];
    expect(bundleChildExternalRefs(children, [])).toEqual([]);
  });

  it("dedupes external refs (first occurrence wins)", () => {
    const children = [
      {
        id: "cn001abc",
        type: "constraint",
        payload: { source_wildcard_id: "ext11111", target_wildcard_id: "ext22222" },
      },
      {
        id: "cn002abc",
        type: "constraint",
        payload: { source_wildcard_id: "ext22222", target_wildcard_id: "ext11111" },
      },
    ];
    expect(bundleChildExternalRefs(children, [])).toEqual(["ext11111", "ext22222"]);
  });
});


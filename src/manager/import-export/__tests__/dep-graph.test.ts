import { describe, expect, it } from "vitest";
import { buildDepGraph, transitiveClosure, constraintsBothSidesIn } from "../dep-graph";
import type { RawPayload } from "../migrations";

function makePayload(parts: Partial<RawPayload>): RawPayload {
  return {
    schema_version: 1,
    bundles: parts.bundles ?? [],
    wildcards: parts.wildcards ?? [],
    fixed_values: parts.fixed_values ?? [],
    combines: parts.combines ?? [],
    derivations: parts.derivations ?? [],
    constraints: parts.constraints ?? [],
    categories: parts.categories ?? [],
    templates: parts.templates ?? [],
  };
}

describe("buildDepGraph", () => {
  it("captures wildcard @{id} refs in option values as outgoing edges", () => {
    const payload = makePayload({
      wildcards: [
        { id: "11111111", name: "x", options: [{ value: "see @{22222222} now", weight: 1 }], tags: [] },
        { id: "22222222", name: "y", options: [], tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["11111111"]).toContain("22222222");
    expect(graph["22222222"]).toEqual([]);
  });

  it("captures @{id} refs inside an option's negative (send-to-negative)", () => {
    const payload = makePayload({
      wildcards: [
        {
          id: "11111111", name: "x", tags: [],
          options: [{ value: "wet hair", weight: 1, negative: "dry, @{33333333}" }],
        },
        { id: "33333333", name: "z", options: [], tags: [] },
      ],
    });
    expect(buildDepGraph(payload)["11111111"]).toEqual(["33333333"]);
  });

  it("also reads wildcard refs from nested payload.options (import-side shape)", () => {
    // Import payloads carry options under `payload` (mirrors the server's
    // _row_to_module shape). Without the nested-lookup fallback, the
    // import-side picker's "Requires N" chip never fires because every
    // wildcard reports zero outgoing edges. Phase 8 QA fix.
    const payload = makePayload({
      wildcards: [
        {
          id: "11111111",
          name: "x",
          type: "wildcard",
          payload: { options: [{ value: "see @{22222222} now", weight: 1 }] },
        },
        {
          id: "22222222",
          name: "y",
          type: "wildcard",
          payload: { options: [] },
        },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["11111111"]).toContain("22222222");
    expect(graph["22222222"]).toEqual([]);
  });

  it("prefers top-level options over nested payload.options when both are present", () => {
    // Defensive: a malformed entity that somehow carried BOTH shapes
    // should not double-count; the explicit top-level form wins.
    const payload = makePayload({
      wildcards: [
        {
          id: "11111111",
          name: "x",
          options: [{ value: "see @{aaaaaaaa}", weight: 1 }],
          payload: { options: [{ value: "see @{bbbbbbbb}", weight: 1 }] },
        },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["11111111"]).toContain("aaaaaaaa");
    expect(graph["11111111"]).not.toContain("bbbbbbbb");
  });

  it("captures bundle children inner-bundle refs", () => {
    const payload = makePayload({
      bundles: [
        { id: "bbbb1111", name: "outer", children: [{ id: "bbbb2222", type: "bundle" }] },
        { id: "bbbb2222", name: "inner", children: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["bbbb1111"]).toContain("bbbb2222");
  });

  it("ignores bundle children with non-bundle type", () => {
    const payload = makePayload({
      bundles: [
        { id: "bbbb1111", name: "x", children: [{ id: "ddddffff", type: "module" }] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["bbbb1111"]).not.toContain("ddddffff");
  });

  it("captures constraint source + target (nested under payload) as outgoing edges", () => {
    const payload = makePayload({
      constraints: [{
        id: "cccc1111",
        type: "constraint",
        name: "c",
        payload: { source_wildcard_id: "eeee1111", target_wildcard_id: "eeee2222" },
      }],
    });
    const graph = buildDepGraph(payload);
    expect(graph["cccc1111"]).toEqual(expect.arrayContaining(["eeee1111", "eeee2222"]));
  });

  it("fixed_values have empty edge list", () => {
    const payload = makePayload({
      fixed_values: [{ id: "eeee1111", name: "v1", value: "x", tags: [] }],
    });
    const graph = buildDepGraph(payload);
    expect(graph["eeee1111"]).toEqual([]);
  });

  it("combines have empty edge list", () => {
    const payload = makePayload({
      combines: [{ id: "cccc1112", name: "cb1", template: "hello $x", tags: [] }],
    });
    const graph = buildDepGraph(payload);
    expect(graph["cccc1112"]).toEqual([]);
  });

  it("a combine's @{} refs in its template and negative are edges (schema v17)", () => {
    const payload = makePayload({
      combines: [
        { id: "cccc1113", name: "cb2", template: "a @{aaaa1111}", negative: "no @{bbbb2222}", tags: [] },
        { id: "cccc1114", name: "cb3", payload: { template: "@{aaaa1111} @{cccc1114}" }, tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["cccc1113"]).toEqual(["aaaa1111", "bbbb2222"]);
    // Nested payload form, and never itself.
    expect(graph["cccc1114"]).toEqual(["aaaa1111"]);
  });

  it("derivations have empty edge list", () => {
    const payload = makePayload({
      derivations: [{ id: "dddd1113", name: "dr1", tags: [] }],
    });
    const graph = buildDepGraph(payload);
    expect(graph["dddd1113"]).toEqual([]);
  });

  it("categories have empty edge list", () => {
    const payload = makePayload({
      categories: [{ id: "cat11111", name: "palette" }],
    });
    const graph = buildDepGraph(payload);
    expect(graph["cat11111"]).toEqual([]);
  });

  it("dedupes multiple refs to same id in same wildcard", () => {
    const payload = makePayload({
      wildcards: [
        { id: "11111111", name: "x", options: [
          { value: "@{22222222} and @{22222222}", weight: 1 },
        ], tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["11111111"]).toEqual(["22222222"]);
  });
});

describe("transitiveClosure", () => {
  it("walks outgoing refs to fixed point", () => {
    const payload = makePayload({
      wildcards: [
        { id: "aaaaaaaa", name: "a", options: [{ value: "@{bbbbbbbb}", weight: 1 }], tags: [] },
        { id: "bbbbbbbb", name: "b", options: [{ value: "@{cccccccc}", weight: 1 }], tags: [] },
        { id: "cccccccc", name: "c", options: [], tags: [] },
      ],
    });
    const closure = transitiveClosure(payload, new Set(["aaaaaaaa"]));
    expect(closure).toEqual(new Set(["aaaaaaaa", "bbbbbbbb", "cccccccc"]));
  });

  it("handles cycles without infinite loop", () => {
    const payload = makePayload({
      wildcards: [
        { id: "aaaaaaaa", name: "a", options: [{ value: "@{bbbbbbbb}", weight: 1 }], tags: [] },
        { id: "bbbbbbbb", name: "b", options: [{ value: "@{aaaaaaaa}", weight: 1 }], tags: [] },
      ],
    });
    const closure = transitiveClosure(payload, new Set(["aaaaaaaa"]));
    expect(closure).toEqual(new Set(["aaaaaaaa", "bbbbbbbb"]));
  });

  it("does not include reverse deps (constraints referencing a selected fixed_value)", () => {
    const payload = makePayload({
      constraints: [{
        id: "cccc1111",
        type: "constraint",
        name: "c",
        payload: { source_wildcard_id: "eeee1111", target_wildcard_id: "eeee2222" },
      }],
      fixed_values: [
        { id: "eeee1111", name: "v1", value: "", tags: [] },
        { id: "eeee2222", name: "v2", value: "", tags: [] },
      ],
    });
    const closure = transitiveClosure(payload, new Set(["eeee1111"]));
    expect(closure.has("cccc1111")).toBe(false);
  });

  it("empty seed returns empty closure", () => {
    const payload = makePayload({
      wildcards: [{ id: "aaaaaaaa", name: "a", options: [], tags: [] }],
    });
    expect(transitiveClosure(payload, new Set())).toEqual(new Set());
  });
});

describe("constraintsBothSidesIn", () => {
  it("returns constraints whose source AND target are in selection", () => {
    const payload = makePayload({
      constraints: [
        {
          id: "cccc1111",
          type: "constraint",
          name: "c1",
          payload: { source_wildcard_id: "eeee1111", target_wildcard_id: "eeee2222" },
        },
        {
          id: "cccc2222",
          type: "constraint",
          name: "c2",
          payload: { source_wildcard_id: "eeee1111", target_wildcard_id: "eeee3333" },
        },
      ],
    });
    const result = constraintsBothSidesIn(payload, new Set(["eeee1111", "eeee2222"]));
    expect(result).toEqual(["cccc1111"]);
  });

  it("returns empty when no constraints have both sides selected", () => {
    const payload = makePayload({
      constraints: [{
        id: "cccc1111",
        type: "constraint",
        name: "c1",
        payload: { source_wildcard_id: "eeee1111", target_wildcard_id: "eeee2222" },
      }],
    });
    const result = constraintsBothSidesIn(payload, new Set(["eeee1111"]));
    expect(result).toEqual([]);
  });
});

describe("regex strictness", () => {
  it("does NOT match @{nothex} (non-hex char)", () => {
    const payload = makePayload({
      wildcards: [
        { id: "11111111", name: "x", options: [{ value: "@{nothex01}", weight: 1 }], tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["11111111"]).toEqual([]);
  });

  it("does NOT match @{1234567} (7 chars, too short)", () => {
    const payload = makePayload({
      wildcards: [
        { id: "11111111", name: "x", options: [{ value: "@{1234567}", weight: 1 }], tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["11111111"]).toEqual([]);
  });

  it("does NOT match @{123456789} (9 chars, too long)", () => {
    const payload = makePayload({
      wildcards: [
        { id: "11111111", name: "x", options: [{ value: "@{123456789}", weight: 1 }], tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    // Regex requires exactly 8 hex chars; 9-char string doesn't match at all.
    expect(graph["11111111"]).toEqual([]);
  });

  it("matches subcategory suffix @{id:subcat}", () => {
    const payload = makePayload({
      wildcards: [
        { id: "11111111", name: "x", options: [{ value: "@{aabbccdd:color}", weight: 1 }], tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    expect(graph["11111111"]).toContain("aabbccdd");
  });
});

describe("transitiveClosure overload", () => {
  it("accepts a pre-built graph and returns identical result to the payload form", () => {
    const payload = makePayload({
      wildcards: [
        { id: "11111111", name: "a", options: [{ value: "@{22222222}", weight: 1 }], tags: [] },
        { id: "22222222", name: "b", options: [{ value: "@{33333333}", weight: 1 }], tags: [] },
        { id: "33333333", name: "c", options: [], tags: [] },
      ],
    });
    const graph = buildDepGraph(payload);
    const fromPayload = transitiveClosure(payload, new Set(["11111111"]));
    const fromGraph = transitiveClosure(graph, new Set(["11111111"]));
    expect(fromGraph).toEqual(fromPayload);
    expect(fromGraph).toEqual(new Set(["11111111", "22222222", "33333333"]));
  });

  it("graph-form does not require all ids to be keys (empty edges treated as no-deps)", () => {
    // Caller may pass a graph derived from a partial payload. Missing keys
    // should behave like empty edge lists (no-deps).
    const graph: Record<string, string[]> = { "11111111": ["22222222"] };
    const closure = transitiveClosure(graph, new Set(["11111111"]));
    expect(closure).toEqual(new Set(["11111111", "22222222"]));
  });
});

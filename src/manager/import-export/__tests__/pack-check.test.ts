import { describe, expect, it } from "vitest";
import type { AiImportPlan } from "../../api/types";
import type { RawPayload } from "../migrations";
import {
  addSuggestions, checkParts, fixSuggestions, lineCalls, planCalls, planRows, planSuggestions, withSuggestions,
} from "../pack-check";
import type { PlanItem, WildcardFilesReport } from "../wildcard-files";

const item = (id: string, name: string, extra: Partial<PlanItem> = {}): PlanItem => ({
  id, name, domain: "", role: "vocabulary", options: 2, refs: 0, referenced_by: 0, fidelity: "exact", notes: [], source: "", ...extra,
});
const PLAN = [
  item("v2", "hair_red"), item("v1", "hair_blonde"), item("g", "all", { role: "group" }), item("e", "main", { role: "entry" }),
  item("m", "clothes", { merged_from: [{ name: "a", tag: "a", options: 1 }], separate_key: "clothes", axis_key: "clothes" }),
];
const row = (id: string, name: string, tags?: Record<string, string[]>) =>
  ({ id, name, payload: { options: [{ value: `${name} 1` }], sub_categories: [], ...(tags ? { tag_groups: tags } : {}) } });
const PAYLOAD = {
  wildcards: [row("v1", "hair_blonde"), row("v2", "hair_red"), row("g", "all"), row("e", "main"), row("m", "clothes", { "clothes (2)": ["1920s"] })],
} as unknown as RawPayload;
const REPORT = { plan: PLAN, notes: [], files: [], wildcards: 5, groups: 0, options: 5, bundles: 0 } as WildcardFilesReport;

describe("pack check requests", () => {
  it("sends the wildcards a user meets first, then lists by name so parts sit together", () => {
    const rows = planRows(REPORT, PAYLOAD);
    expect(rows.map((r) => r.id)).toEqual(["m", "e", "v1", "v2"]);
    expect(rows[0]).toMatchObject({ lists: ["a"], single: false, groups: [{ name: "clothes (2)", tags: ["1920s"] }] });
    expect(rows[2]).toMatchObject({ single: true, samples: ["hair_blonde 1"] });
  });

  it("cuts a big pack into small requests and stops at the limit", () => {
    const line = { option: "o", wildcard: "v1", name: "x", source: "s", value: "s", notes: [] };
    expect(lineCalls({ ...REPORT, fix_lines: Array(25).fill(line) }).map((c) => c.length)).toEqual([12, 12, 1]);
    expect(planCalls(Array(500).fill({ id: "x", name: "x", options: 1, samples: [] }))).toHaveLength(10);
  });
});

describe("pack check suggestions", () => {
  const got: AiImportPlan = {
    names: [{ id: "m", before: "clothes", after: "Clothes" }],
    groups: [{ id: "m", wildcard: "clothes", before: "clothes (2)", after: "era", tags: ["1920s"] }],
    joins: [{ name: "Hair", group: "color", members: { v1: "blonde", v2: "red" }, lists: ["hair_blonde", "hair_red"], why: "parts" }],
    apart: [{ id: "m", name: "clothes", lists: ["a"], why: "mixed" }],
  };

  it("leaves joins and splits for the user to tick", () => {
    expect(planSuggestions(got, PLAN).map((s) => [s.kind, s.on])).toEqual([["name", true], ["group", true], ["join", false], ["apart", false]]);
  });

  it("turns the ticked ones into options, on top of what was there", () => {
    const list = [...fixSuggestions({ fixes: [{ option: "o1", wildcard: "v1", name: "x", before: "%{b}", after: "", text: null }], left: [] }), ...planSuggestions(got, PLAN)];
    const before = { packTag: "p", names: { z: "Z" } };
    expect(withSuggestions(before, list)).toEqual({
      packTag: "p", names: { z: "Z", m: "Clothes" }, repairs: { o1: null }, axisNames: { clothes: { "clothes (2)": "era" } },
    });
    for (const s of list) s.on = true;
    expect(withSuggestions({}, list)).toMatchObject({ joins: [{ name: "Hair", group: "color", members: { v1: "blonde", v2: "red" } }], keepSeparate: ["clothes"] });
    expect({ ...withSuggestions(before, list), ...checkParts(before) }).toMatchObject({ ...before, repairs: undefined, joins: undefined });
  });

  it("keeps one of two suggestions with the same new name", () => {
    const one = planSuggestions({ ...got, groups: [], joins: [], apart: [] }, PLAN);
    const two = planSuggestions({ ...got, names: [{ id: "v1", before: "c", after: "clothes" }], groups: [], joins: [], apart: [] }, PLAN);
    expect(addSuggestions(one, two)).toHaveLength(1);
  });
});

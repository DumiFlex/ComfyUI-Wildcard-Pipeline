import { describe, expect, it } from "vitest";
import type { ModuleHistoryEntry } from "../api/types";
import { onlyPart, takeBackOption, versionSummary, versionViews, type VersionNow } from "./version-diff";

const opt = (id: string, value: string, extra: Record<string, unknown> = {}) =>
  ({ id, value, weight: 1, sub_categories: [] as string[], ...extra });

const entry: ModuleHistoryEntry = {
  saved_at: "2026-12-22T10:00:00Z", name: "Outfit", tags: ["x"],
  payload: {
    var_binding: "outfit", sub_categories: ["warm"],
    options: [opt("a", "coat"), opt("b", "dress", { sub_categories: ["warm"], fallback: true }), opt("c", "jeans")],
  },
};
const now: VersionNow = {
  type: "wildcard", name: "Outfit", description: "", category_id: null, tags: ["x"],
  payload: {
    var_binding: "outfit", sub_categories: [],
    options: [opt("a", "long coat"), opt("c", "jeans", { fallback: true }), opt("d", "suit")],
  },
};
const optionsOf = (e: ModuleHistoryEntry) => (e.payload.options as Array<ReturnType<typeof opt>>);

describe("version diff", () => {
  it("shows only what differs, and counts it", () => {
    const views = versionViews(entry, now);
    expect(views.map((v) => v.kind)).toEqual(["options"]);
    expect(versionSummary(views)).toBe("1 option added, 1 option removed, 2 options changed, option tags changed");
  });

  it("lists options a version doesn't have yet, which chat cards leave to their ticks", () => {
    const grown = { ...now, payload: { ...entry.payload, options: [...optionsOf(entry), opt("d", "suit")] } };
    expect(versionSummary(versionViews(entry, grown))).toBe("1 option added");
  });

  it("is empty for the same version, whatever is left unset", () => {
    expect(versionViews(entry, { ...now, payload: entry.payload })).toEqual([]);
  });

  it("names the details that changed", () => {
    const views = versionViews(entry, { ...now, payload: entry.payload, name: "Clothes", tags: ["y"] });
    expect(versionSummary(views)).toBe("name, tags changed");
  });

  it.each([
    ["fixed_values", { values: [{ id: "1", name: "q", value: "a" }] }, { values: [{ id: "1", name: "q", value: "b" }] }, "1 value changed"],
    ["combine", { template: "$a", output_var: "x" }, { template: "$a $b", output_var: "x" }, /changed$/],
    ["derivation", { rules: [] }, { rules: [{ id: "r", branches: [], else: { action: { target_var: "x", mode: "replace", value: "y" } } }] }, "1 rule added"],
  ] as const)("reads a %s", (type, was, cur, want) => {
    const views = versionViews({ ...entry, payload: was }, { ...now, type, payload: cur });
    if (typeof want === "string") expect(versionSummary(views)).toBe(want);
    else expect(versionSummary(views)).toMatch(want);
  });

  it("puts back only the details or only the content", () => {
    const cur = { ...now, name: "Clothes" };
    expect(onlyPart(entry, cur, "details")).toMatchObject({ name: "Outfit", payload: now.payload });
    expect(onlyPart(entry, cur, "content")).toMatchObject({ name: "Clothes", payload: entry.payload });
  });

  it("puts one option back the way it was", () => {
    expect(optionsOf(takeBackOption(entry, now, "d")).map((o) => o.id)).toEqual(["a", "c"]);
    expect(optionsOf(takeBackOption(entry, now, "a"))[0].value).toBe("coat");
    const back = takeBackOption(entry, now, "b");
    // Where it stood, with its tag, and as the one fallback again.
    expect(optionsOf(back).map((o) => o.id)).toEqual(["a", "b", "c", "d"]);
    expect(back.payload.sub_categories).toEqual(["warm"]);
    expect(optionsOf(back).filter((o) => "fallback" in o).map((o) => o.id)).toEqual(["b"]);
  });
});

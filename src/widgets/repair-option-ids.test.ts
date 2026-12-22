import { describe, expect, it } from "vitest";
import { repairDuplicateOptionIds } from "./repair-option-ids";
import { parseWidgetJsonWithRecovery } from "./_shared";

const twin = () => ({
  type: "wildcard",
  payload: { options: [
    { id: "b69dd9cb", value: "strap slip", sub_categories: ["tease"] },
    { id: "aaaa0001", value: "open shirt" },
    { id: "b69dd9cb", value: "strap slip", sub_categories: ["underwear"] },
  ] },
});

describe("repairDuplicateOptionIds", () => {
  it("gives the later twin a new id and leaves the first alone", () => {
    const mods = [twin()];
    expect(repairDuplicateOptionIds(mods)).toBe(1);
    const ids = mods[0]?.payload.options.map((o) => o.id) ?? [];
    expect(ids[0]).toBe("b69dd9cb");
    expect(ids[1]).toBe("aaaa0001");
    expect(ids[2]).toMatch(/^[0-9a-f]{8}$/);
    expect(new Set(ids).size).toBe(3);
  });

  it("gives the same id on every read", () => {
    const a = [twin()];
    const b = [twin()];
    repairDuplicateOptionIds(a);
    repairDuplicateOptionIds(b);
    expect(a).toEqual(b);
  });

  it("leaves clean wildcards and other modules untouched", () => {
    const mods = [{ type: "fixed_values", payload: { values: [{ id: "x" }, { id: "x" }] } },
      { type: "wildcard", payload: { options: [{ id: "a" }, { id: "b" }] } }];
    expect(repairDuplicateOptionIds(mods)).toBe(0);
    expect(repairDuplicateOptionIds("nope")).toBe(0);
  });

  it("runs when a Context node's JSON is read", () => {
    const raw = JSON.stringify({ version: 1, modules: [twin()], bundles: [] });
    const { value } = parseWidgetJsonWithRecovery<{ modules: ReturnType<typeof twin>[] }>(raw, { modules: [] });
    const ids = value.modules[0]?.payload.options.map((o) => o.id) ?? [];
    expect(new Set(ids).size).toBe(3);
  });
});

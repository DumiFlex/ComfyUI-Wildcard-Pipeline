import { describe, it, expect } from "vitest";
import { DERIVATION_EXAMPLES, exampleRule } from "./derivation-presets";
import { clauseActions, conditionLeaves } from "../../extension/derivation-conditions";
import type { DerivationAction, DerivationCondition } from "../api/types";

function byId(id: string) {
  const found = DERIVATION_EXAMPLES.find((e) => e.id === id);
  if (!found) throw new Error(`no example ${id}`);
  return found;
}

describe("derivation examples", () => {
  it("have unique ids and labels, and sit next to their group", () => {
    expect(new Set(DERIVATION_EXAMPLES.map((e) => e.id)).size).toBe(DERIVATION_EXAMPLES.length);
    expect(new Set(DERIVATION_EXAMPLES.map((e) => e.label)).size).toBe(DERIVATION_EXAMPLES.length);
    const runs = DERIVATION_EXAMPLES.map((e) => e.group)
      .filter((g, i, all) => g !== all[i - 1]);
    expect(new Set(runs).size).toBe(runs.length);
  });

  it.each(DERIVATION_EXAMPLES.map((e) => [e.id, e] as const))(
    "%s names a variable in every test and action",
    (_id, example) => {
      const rule = exampleRule(example, "r_1");
      expect(rule.id).toBe("r_1");
      const clauses = rule.else ? [...rule.branches, rule.else] : rule.branches;
      for (const c of clauses) {
        for (const a of clauseActions<DerivationAction>(c)) expect(a.target_var).toMatch(/^\w+$/);
      }
      for (const b of rule.branches) {
        for (const t of conditionLeaves<DerivationCondition>(b.condition)) expect(t.var).toMatch(/^\w+$/);
      }
    },
  );

  it("hands out copies, so editing one leaves the example alone", () => {
    const example = byId("follow-pick");
    const rule = exampleRule(example, "r_1");
    for (const b of rule.branches) b.action.value = "changed";
    expect(example.rule.branches[0]?.action.value).toBe(", with a warm scarf");
  });

  it.each([
    ["lora-character", "subject", "replace", "$lora_character_words"],
    ["lora-outfit", "outfit", "replace", "$lora_outfit_words"],
    ["lora-style", "style", "append", ", $lora_style_words"],
  ])("%s only acts when its switch is on", (id, target, mode, value) => {
    const rule = exampleRule(byId(id), "r_1");
    expect(rule.branches).toEqual([{
      condition: { var: id.replace("-", "_"), op: "equals", value: "true" },
      action: { target_var: target, mode, value },
    }]);
    expect(rule.else).toBeUndefined();
  });

  it("LoRA by model branches on $model_variant and writes $loras", () => {
    const rule = exampleRule(byId("lora-by-model"), "r_1");
    expect(rule.branches.map((b) => b.condition)).toEqual([
      { var: "model_variant", op: "equals", value: "pony" },
      { var: "model_variant", op: "equals", value: "illustrious" },
    ]);
    expect(rule.else?.action).toEqual({ target_var: "loras", mode: "replace", value: "" });
  });

  it("the frame counter keeps its value on both paths", () => {
    const rule = exampleRule(byId("count-frames"), "r_1");
    expect(rule.branches[0]?.action.keep).toBe(true);
    expect(rule.else?.action.keep).toBe(true);
  });
});

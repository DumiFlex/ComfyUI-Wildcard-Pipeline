import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AiSavedTestsCard from "../AiSavedTestsCard.vue";
import type { AiSavedTest, AiSavedTestsCard as Card } from "../../../api/types";

const changed = (id: string): AiSavedTest => ({
  id, name: `Test ${id}`, status: "changed", runs: 40, changed: 3, compared: 40,
  lines: ['$hat: no longer "beret"'], seeds: [{ seed: 4, was: "rain, beret", now: "rain, cap" }],
});
const card = (tests: AiSavedTest[], proposed = false): Card => ({ kind: "saved_tests", proposed, tests });

describe("AiSavedTestsCard", () => {
  it("says how each test came out", () => {
    const w = mount(AiSavedTestsCard, { props: { card: card([
      { id: "a", name: "Street", status: "same", runs: 40 }, changed("b"),
      { id: "c", name: "Fresh", status: "new", runs: 5 },
      { id: "d", name: "Gone", status: "failed", note: "nothing left on its stack to run" },
    ], true) } });
    expect(w.text()).toContain("4 saved tests with the proposed changes");
    const rows = w.findAll('[data-test="ai-saved-test"]').map((r) => r.text());
    expect(rows[0]).toContain("Same as before");
    expect(rows[1]).toContain("3 of 40 seeds differ");
    expect(rows[1]).toContain('no longer "beret"');
    expect(rows[1]).toMatch(/Seed 4\s*rain, beret\s*rain, cap/);
    expect(rows[2]).toContain("no baseline to compare");
    expect(rows[3]).toContain("nothing left on its stack");
  });

  it("starts with two changed tests open, folds each and opens its scenario", async () => {
    const w = mount(AiSavedTestsCard, { props: { card: card(["a", "b", "c"].map(changed)) } });
    expect(w.findAll('[data-test="ai-saved-lines"]')).toHaveLength(2);
    const folds = w.findAll('[data-test="ai-saved-fold"]');
    await folds[0].trigger("click");
    await folds[2].trigger("click");
    expect(folds.map((f) => f.attributes("aria-expanded"))).toEqual(["false", "true", "true"]);
    await w.findAll('[data-test="ai-saved-open"]')[1].trigger("click");
    expect(w.emitted("open")).toEqual([["b"]]);
  });
});

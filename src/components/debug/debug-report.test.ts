import { describe, expect, it } from "vitest";
import { buildModel } from "./debug-model";
import { MAX_REPORT, runReport } from "./debug-report";

const wc = (id: string, variable: string, value: string, extra: Record<string, unknown> = {}) => ({
  id, _uid: `${id}u`, type: "wildcard", status: "ok", seed: 5, name: `W ${variable}`,
  writes: [{ variable, value }], ...extra,
});
const RUN = {
  mood: "calm",
  __wp_node_seed__: 7,
  __wp_trace__: [
    wc("aaaa1111", "mood", "calm", {
      detail: { pool: 3, live: 1, chance: 1, options: [
        { id: "a", value: "calm" }, { id: "b", value: "angry", cut: "constraint" }, { id: "c", value: "sad", cut: "toggle" },
      ] },
    }),
    wc("bbbb2222", "sky", "rain"),
  ],
  __wp_warnings__: [{ type: "constraint_never_applied", severity: "warning", message: "The rule reached nothing.", module_id: "aaaa1111", module_uid: "aaaa1111u" }],
};

describe("runReport", () => {
  it("gives warnings, values and steps, with library items as mentions", () => {
    const text = runReport(buildModel(RUN), { frame: "frame 2 / 4" });
    expect(text).toContain("frame 2 / 4");
    expect(text).toContain("The rule reached nothing.");
    expect(text).toContain('$mood = "calm"');
    expect(text).toContain("[[aaaa1111#W mood]]");
    expect(text).toContain("1 of 3 options could roll");
    // What couldn't roll is only for the step the question is about.
    expect(text).not.toContain("could not roll");
  });

  it("puts the warning asked about first, with its step in full", () => {
    const m = buildModel(RUN);
    const text = runReport(m, { focus: m.warnings[0] });
    expect(text.indexOf("The warning asked about")).toBeLessThan(text.indexOf("Variables at the end"));
    expect(text).toContain('"angry" excluded by a constraint');
    expect(text).toContain('"sad" switched off on the node');
    expect(text).not.toContain("Other warnings");
  });

  it("says what a constraint did to the odds, and when it did nothing", () => {
    const run = (weight: number) => runReport(buildModel({ __wp_trace__: [wc("aaaa1111", "class", "mage", {
      detail: {
        pool: 2, live: 2, options: [{ id: "a", value: "mage", base: 1, weight }, { id: "b", value: "monk", base: 1, weight: 1 }],
        constraints: [{ id: "cccc3333", name: "Race to class", source: "race", source_value: "halfling" }],
      },
    })] }));
    expect(run(1)).toContain('reached by Race to class while race was "halfling"; that changed no option\'s odds');
    expect(run(3)).toContain('that changed "mage" weight 1 to 3');
  });

  it("stays inside one message on a long run and says what it left out", () => {
    const steps = Array.from({ length: 300 }, (_, i) => wc(i.toString(16).padStart(8, "0"), `v${i}`, "x".repeat(200)));
    const text = runReport(buildModel({ __wp_trace__: steps }));
    expect(text.length).toBeLessThanOrEqual(MAX_REPORT);
    expect(text).toMatch(/and \d+ more/);
  });
});

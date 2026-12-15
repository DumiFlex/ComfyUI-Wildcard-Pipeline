import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import PackActivity from "../PackActivity.vue";
import PackTrace from "../PackTrace.vue";
import { useUiStore } from "../../../stores/uiStore";
import type { AiPackTrace } from "../../../api/types";
import type { PackActivity as Activity } from "../../../composables/usePackBuilder";

const LIVE: Activity = {
  steps: [{ label: "Writing the plan", at: 0 }, { label: "Another draft to compare (2 of 3)", at: 21.4 }],
  thought: "The request names a hero and a weapon.", phase: "thinking", tokens: 120, calls: 2,
};

const TRACE: AiPackTrace = {
  seconds: 48,
  steps: [{ label: "Writing the plan", at: 0, seconds: 21 }, { label: "Checking the plan", at: 47, seconds: 0.2 }],
  calls: [
    { for: "Writing the plan", seconds: 21, finish: "stop", tokens_in: 3200, tokens_out: 900, reasoning: "Race first." },
    { for: "Another draft to compare (2 of 3)", seconds: 19, finish: "length", tokens_out_about: 2100 },
  ],
  drafts: [{ score: 2, reasons: [], title: "Heroes", kept: true }, { score: -1, reasons: ["left out the weapon"], title: "Heroes", kept: false }],
};

describe("PackActivity", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("shows the steps so far, the last one running, and the reasoning", () => {
    const w = mount(PackActivity, { props: { activity: LIVE } });
    const steps = w.findAll(".wp-timeline__item");
    expect(steps.map((s) => s.find(".wp-timeline__title").text())).toEqual(["Writing the plan", "Another draft to compare (2 of 3)"]);
    expect(steps[0]?.find(".wp-timeline__time").text()).toBe("21s");
    expect(steps[1]?.attributes("data-pending")).toBe("true");
    expect(w.find("[data-test='pack-activity-thinking']").text()).toContain("names a hero");
  });

  it("hides the reasoning when Show thinking is off", () => {
    useUiStore().chatThinking = false;
    const w = mount(PackActivity, { props: { activity: LIVE } });
    expect(w.find("[data-test='pack-activity-thinking']").exists()).toBe(false);
  });
});

describe("PackTrace", () => {
  it("lists the steps, each model call, the drafts and the code's changes by group", async () => {
    const w = mount(PackTrace, {
      props: {
        trace: TRACE,
        groups: [{ group: "Matched to your request", lines: ["Picks per run: Race 1"] }],
        applied: ["Picks per run: Race 1", "Single images: nothing held (Race vary)", "Kept draft 1 of 2"],
      },
    });
    expect(w.text()).toContain("2 model calls · 48s · 2 code changes");
    // The drafts section says which draft was kept; that line isn't repeated.
    await w.find("[data-test='pack-trace'] button").trigger("click");
    const calls = w.find("[data-test='pack-trace-calls']").text();
    expect(calls).toContain("3.2k in · 900 out");
    expect(calls).toContain("ran out of room");
    expect(calls).toContain("about 2.1k out");
    expect(w.find("[data-test='pack-trace-drafts']").text()).toContain("left out the weapon");
    const changes = w.find("[data-test='pack-trace-changes']").text();
    expect(changes).toContain("Matched to your request");
    expect(changes).toContain("Other");
    expect(changes).toContain("nothing held");
    expect(changes).not.toContain("Kept draft");
  });

  it("shows nothing with no trace and no changes", () => {
    const w = mount(PackTrace, { props: { trace: null } });
    expect(w.find("[data-test='pack-trace']").exists()).toBe(false);
  });
});

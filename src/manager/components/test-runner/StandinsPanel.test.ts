import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import StandinsPanel from "./StandinsPanel.vue";
import type { StandinSpec } from "../../api/types";

function last(w: ReturnType<typeof mount>): StandinSpec[] {
  const ev = w.emitted("update:standins") ?? [];
  return (ev[ev.length - 1]?.[0] ?? []) as StandinSpec[];
}

describe("StandinsPanel", () => {
  it("shows the hint with none", () => {
    const w = mount(StandinsPanel, { props: { standins: [] } });
    expect(w.text()).toContain("Pretend a node sits upstream");
    expect(w.findAll('[data-test="standin"]')).toHaveLength(0);
  });

  it("draws a row editor per kind", () => {
    const standins: StandinSpec[] = [
      { kind: "loop", count: 3 },
      { kind: "toggles", rows: [{ var: "rain", on: true }] },
      { kind: "seeds", rows: [{ name: "pose", seed: 7 }], use: "pose" },
      { kind: "values", values: { subject: "a cat" } },
    ];
    const w = mount(StandinsPanel, { props: { standins } });
    expect(w.findAll('[data-test="standin"]').map((e) => e.attributes("data-kind")))
      .toEqual(["loop", "toggles", "seeds", "values"]);
    expect(w.find('[data-test="standin-loop-count"]').exists()).toBe(true);
    expect(w.findAll('[data-test="standin-row-var"]')).toHaveLength(3);
    expect(w.text()).toContain("runs first");
  });

  it("removes a stand-in", async () => {
    const standins: StandinSpec[] = [{ kind: "values", values: { a: "1" } }, { kind: "model", family: "sdxl", variant: "", name: "" }];
    const w = mount(StandinsPanel, { props: { standins } });
    await w.findAll('[data-test="standin-remove"]')[0]?.trigger("click");
    expect(last(w).map((s) => s.kind)).toEqual(["model"]);
  });

  it("keeps a config-set stand-in read-only", () => {
    const w = mount(StandinsPanel, { props: { standins: [{ kind: "slider2d", rows: [], config: { rows: [] } }] } });
    expect(w.find('[data-test="standin-config"]').exists()).toBe(true);
    expect(w.find('[data-test="standin-row-var"]').exists()).toBe(false);
  });

  it("edits a toggle row's variable", async () => {
    const w = mount(StandinsPanel, { props: { standins: [{ kind: "toggles", rows: [{ var: "", on: true }] }] } });
    await w.find('[data-test="standin-row-var"] input, input[data-test="standin-row-var"]').setValue("rain");
    expect(last(w)).toEqual([{ kind: "toggles", rows: [{ var: "rain", on: true }] }]);
  });
});

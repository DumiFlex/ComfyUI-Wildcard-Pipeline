import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import StandinEditor from "./StandinEditor.vue";
import type { StandinSpec } from "../../api/types";

function last(w: ReturnType<typeof mount>): StandinSpec {
  const ev = w.emitted("update:spec") ?? [];
  return ev[ev.length - 1]?.[0] as StandinSpec;
}

const mountSpec = (spec: StandinSpec) =>
  mount(StandinEditor, { props: { spec, index: 2, where: "runs after Hair" } });

describe("StandinEditor", () => {
  it("edits a hand-made toggle's rows", async () => {
    const w = mountSpec({ kind: "toggles", rows: [{ var: "rain", on: true }] });
    expect(w.text()).toContain("runs after Hair");
    expect(w.findAll('[data-test="standin-row-var"]')).toHaveLength(1);
    await w.find('input[data-test="standin-row-var"]').setValue("snow");
    expect(last(w)).toEqual({ kind: "toggles", rows: [{ var: "snow", on: true }] });
  });

  it("quick-edits a node's own settings and keeps the rest", async () => {
    const config = { mode: "any", rows: [{ kind: "toggle", var: "rain", on: true, negative: "sunny" }] };
    const w = mountSpec({ kind: "toggles", rows: [], config, label: "Weather" });
    expect(w.find('[data-test="standin-quick"]').exists()).toBe(true);
    expect(w.text()).toContain("$rain");
    await w.find('[data-test="standin-quick-on"]').trigger("click");
    expect(last(w).config).toEqual({ mode: "any", rows: [{ kind: "toggle", var: "rain", on: false, negative: "sunny" }] });
  });

  it("fills an injector's socket", async () => {
    const w = mountSpec({
      kind: "injector", inputs: { input_0: "" },
      config: { version: 1, rows: [{ kind: "socket", slot_name: "input_0", binding: "who", enabled: true }] },
    });
    await w.find('input[data-test="standin-input"]').setValue("a fox");
    const spec = last(w);
    expect(spec.kind === "injector" && spec.inputs).toEqual({ input_0: "a fox" });
  });

  it("closes", async () => {
    const w = mountSpec({ kind: "loop", count: 3 });
    expect(w.find('[data-test="standin-loop-count"]').exists()).toBe(true);
    await w.find('button[aria-label^="Close"]').trigger("click");
    expect(w.emitted("close")).toHaveLength(1);
  });
});

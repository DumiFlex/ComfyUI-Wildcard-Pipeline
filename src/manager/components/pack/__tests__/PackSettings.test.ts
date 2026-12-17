import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import PackSettings from "../PackSettings.vue";
import Select from "@/kit/Select.vue";
import { DEFAULT_SETTINGS, savedSettings } from "../../../composables/usePackBuilder";
import type { AiPackSettings } from "../../../api/types";

function last(e: unknown[][] | undefined): AiPackSettings {
  return e![e!.length - 1]![0] as AiPackSettings;
}

describe("PackSettings", () => {
  it("defaults to 12 options, and moves an old saved Auto to it", () => {
    expect(DEFAULT_SETTINGS.count).toBe(12);
    localStorage.setItem("wp-pack-settings", JSON.stringify({ ...DEFAULT_SETTINGS, count: 0, v: 2 }));
    expect(savedSettings().count).toBe(12);
    localStorage.setItem("wp-pack-settings", JSON.stringify({ ...DEFAULT_SETTINGS, count: 0, v: 3 }));
    expect(savedSettings().count).toBe(0);
    localStorage.removeItem("wp-pack-settings");
  });

  it("holds only preferences that apply to any pack", async () => {
    const w = mount(PackSettings, { props: { modelValue: { ...DEFAULT_SETTINGS }, detailed: true } });
    const keys = w.findAllComponents(Select).map((c) => c.attributes("data-test"));
    expect(keys).toEqual(["planner", "drafts", "thinking", "library", "negatives", "structure", "style", "rating", "model", "canvas", "youth_negative"]
      .map((k) => `pack-setting-${k}`));
    // What a pack is about (subject, LoRAs, a story) is the planner's, not a setting.
    for (const k of ["run", "loras", "inputs", "frames"]) {
      expect(w.find(`[data-test="pack-setting-${k}"]`).exists()).toBe(false);
    }
    const model = w.findAllComponents(Select).find((c) => c.attributes("data-test") === "pack-setting-model")!;
    model.vm.$emit("update:modelValue", "family");
    expect(last(w.emitted("update:modelValue")).model).toBe("family");
  });

  it("offers the thinking levels the model takes, and the chat's own", async () => {
    const { useAiThinking, _resetAiThinkingForTests } = await import("../../../composables/useAiThinking");
    _resetAiThinkingForTests();
    const { info } = useAiThinking();
    const w = mount(PackSettings, { props: { modelValue: { ...DEFAULT_SETTINGS } } });
    info.value = { kind: "switch", options: [], can_off: true, default: "on", source: "server",
      shown: ["auto", "off", "on"], sends: {}, refused: [], thought_out: false, note: "" };
    await w.vm.$nextTick();
    const sel = w.findAllComponents(Select).find((c) => c.attributes("data-test") === "pack-setting-thinking")!;
    const opts = sel.props("options") as Array<{ value: string; label: string }>;
    expect(opts.map((o) => o.value)).toEqual(["local", "chat", "auto", "off", "on"]);
    expect(opts[1]!.label).toMatch(/^Same as the chat \(/);
    sel.vm.$emit("update:modelValue", "off");
    expect(last(w.emitted("update:modelValue")).thinking).toBe("off");
    _resetAiThinkingForTests();
  });
});

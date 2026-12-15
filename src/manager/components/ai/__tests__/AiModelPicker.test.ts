import { flushPromises, mount } from "@vue/test-utils";
import { ref } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AiConfig, AiThinking, AiThinkingInfo } from "../../../api/types";
import AiModelPicker from "../AiModelPicker.vue";

const config = ref<AiConfig | null>(null);
const info = ref<AiThinkingInfo | null>(null);
const save = vi.fn(async (patch: Partial<AiConfig>) => {
  if (config.value) config.value = { ...config.value, ...patch };
  return config.value;
});

vi.mock("../../../composables/useAiConfig", () => ({ useAiConfig: () => ({ config, save }) }));
vi.mock("../../../composables/useAiThinking", () => ({ useAiThinking: () => ({ info, refresh: vi.fn() }) }));
const push = vi.fn();
vi.mock("vue-router", () => ({ useRouter: () => ({ push }) }));
vi.mock("../../../api/client", () => ({
  api: { ai: { models: vi.fn(async () => ({ models: ["m", "big-27b"], loaded: ["m"] })) } },
}));

function thinkingInfo(shown: AiThinking[]): AiThinkingInfo {
  return {
    kind: shown.includes("on") ? "switch" : "levels", options: [], can_off: true, default: null,
    source: "server", shown, sends: {}, refused: [], thought_out: false, note: "",
  };
}

async function open(thinking: AiThinking, shown: AiThinking[], hand = false) {
  config.value = {
    enabled: true, provider: "local", base_url: "", model: "m", thinking, local: true,
    presets: { local: { label: "Local", api: "openai", local: true, needs_key: false, base_url: "" } },
  } as unknown as AiConfig;
  info.value = { ...thinkingInfo(shown), hand };
  const w = mount(AiModelPicker, { attachTo: document.body });
  await flushPromises();
  await w.get('[data-test="ai-chat-model"]').trigger("click");
  await flushPromises();
  return w;
}

function cells(): string[] {
  return [...document.querySelectorAll<HTMLElement>('[role="radio"]')]
    .map((c) => c.querySelector(".wp-level-strip__name")?.textContent?.trim() ?? "");
}

describe("AiModelPicker", () => {
  beforeEach(() => { save.mockClear(); push.mockClear(); });

  it("links to Settings › Thinking levels where levels can be set by hand", async () => {
    const w = await open("on", ["auto", "off", "on"], true);
    document.querySelector<HTMLElement>('[data-test="ai-think-edit"]')?.click();
    await flushPromises();
    expect(push).toHaveBeenCalledWith({ name: "settings", params: { section: "ai" }, hash: "#ai-thinking-levels" });
    w.unmount();
    const c = await open("on", ["auto", "off", "on"], false);
    expect(document.querySelector('[data-test="ai-think-edit"]')).toBeNull();
    c.unmount();
  });

  it("shows an on/off model's three levels and the chosen one on the chip", async () => {
    const w = await open("on", ["auto", "off", "on"]);
    expect(cells()).toEqual(["Auto", "Off", "On"]);
    expect(w.get('[data-test="ai-chat-thinking"]').text()).toBe("On");
    w.unmount();
  });

  it("shows the usual five and saves a pick", async () => {
    const w = await open("auto", ["auto", "off", "low", "medium", "high"]);
    expect(cells()).toEqual(["Auto", "Off", "Low", "Med", "High"]);
    document.querySelector<HTMLElement>('[data-test="ai-think-medium"]')?.click();
    await flushPromises();
    expect(save).toHaveBeenCalledWith({ thinking: "medium" });
    expect(w.get('[data-test="ai-chat-thinking"]').text()).toBe("Med");
    w.unmount();
  });

  it("fits all eight of Inkling's levels, Min to Max", async () => {
    const w = await open("max", ["auto", "off", "minimal", "low", "medium", "high", "xhigh", "max"]);
    expect(cells()).toEqual(["Auto", "Off", "Min", "Low", "Med", "High", "XHigh", "Max"]);
    expect(w.get('[data-test="ai-chat-thinking"]').text()).toBe("Max");
    w.unmount();
  });

  it("marks the loaded model and says when a started chat is read again", async () => {
    const w = await open("auto", ["auto", "off", "low", "medium", "high"]);
    await w.setProps({ started: true });
    const rows = [...document.querySelectorAll<HTMLElement>('[data-test="ai-picker-model"]')];
    expect(rows.map((r) => r.querySelector(".wp-ai-picker__meta")?.textContent ?? "")).toEqual(["loaded", ""]);
    rows[1].click();
    await flushPromises();
    expect(save).toHaveBeenCalledWith({ model: "big-27b" });
    expect(w.emitted("model")).toEqual([["big-27b"]]);
    expect(String(w.emitted("note")?.[0]?.[0])).toContain("reads this chat again");
    w.unmount();
  });

  it("changes nothing while an answer runs", async () => {
    const w = await open("auto", ["auto", "off", "low", "medium", "high"]);
    await w.setProps({ busy: true });
    expect(w.get('[data-test="ai-chat-model"]').attributes("disabled")).toBeDefined();
    w.unmount();
  });
});

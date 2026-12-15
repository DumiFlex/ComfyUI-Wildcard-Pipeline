import { mount } from "@vue/test-utils";
import { reactive } from "vue";
import { describe, expect, it, vi } from "vitest";
import ThinkingLevels from "../ThinkingLevels.vue";
import type { AiThinkingHandLevel, AiThinkingInfo, AiThinkingTemplate } from "../../../api/types";

const info: AiThinkingInfo = {
  kind: "switch", options: [], can_off: true, default: null, source: "guess",
  shown: ["auto", "off", "on"], sends: { off: "off", on: "on" }, refused: [], thought_out: false,
  note: "", hand: true,
  fields: { off: { chat_template_kwargs: { enable_thinking: false } }, on: { chat_template_kwargs: { enable_thinking: true } } },
};

const route = reactive({ hash: "" });
vi.mock("vue-router", () => ({ useRoute: () => route }));

function make(levels: AiThinkingHandLevel[] = [], template: AiThinkingTemplate = "") {
  return mount(ThinkingLevels, { props: { levels, info, template }, attachTo: document.body });
}

const kw = (k: Record<string, unknown>) => ({ chat_template_kwargs: k });
const qwen: AiThinkingHandLevel[] = [
  { level: "off", send: kw({ enable_thinking: false }) },
  { level: "low", send: kw({ enable_thinking: true, reasoning_effort: "low" }) },
  { level: "high", send: kw({ enable_thinking: true, reasoning_effort: "high" }) },
];

describe("ThinkingLevels", () => {
  it("opens when a link lands on it, and says when only on and off were found", async () => {
    route.hash = "#ai-thinking-levels";
    const w = make();
    expect(w.find("[data-test='ai-think-level-add']").exists()).toBe(true);
    expect(w.text()).toContain("detected: on / off only");
    expect(w.text()).toContain("Only On and Off were found");
    route.hash = "";
    w.unmount();
  });

  it("saves a level once what it sends is a JSON object of non-request fields", async () => {
    const w = make([{ level: "off", send: {} }]);
    await w.find("[data-test='ai-think-level-add']").trigger("click");
    const sends = w.findAll("input[data-test='ai-think-level-send']");
    await sends[1].setValue("{not json");
    await sends[1].trigger("blur");
    expect(w.find("[data-test='ai-think-level-problem']").text()).toContain("Not JSON");
    expect(w.emitted("save")).toBeUndefined();
    await sends[1].setValue('{"model": "x"}');
    await sends[1].trigger("blur");
    expect(w.find("[data-test='ai-think-level-problem']").text()).toContain("model belongs to the request");
    await sends[1].setValue('{"reasoning_effort": "low"}');
    await sends[1].trigger("blur");
    expect(w.emitted("save")?.[0]).toEqual([[
      { level: "off", send: {} }, { level: "on", send: { reasoning_effort: "low" } }], ""]);
    w.unmount();
  });

  it("only off may send nothing, and a row comes off with its ×", async () => {
    const w = make([{ level: "off", send: {} }, { level: "on", send: { think: true } }]);
    const sends = w.findAll("input[data-test='ai-think-level-send']");
    await sends[1].setValue("");
    await sends[1].trigger("blur");
    expect(w.find("[data-test='ai-think-level-problem']").text()).toContain("Only Off may send nothing");
    await w.findAll("[data-test='ai-think-level-remove']")[1].trigger("click");
    expect(w.emitted("save")?.[0]).toEqual([[{ level: "off", send: {} }], ""]);
    await w.find("[data-test='ai-think-level-clear']").trigger("click");
    expect(w.emitted("save")?.[1]).toEqual([[], ""]);
    w.unmount();
  });

  it("a level changed or added is written by the preset the rows came from", async () => {
    // Dumi 15/12: High → Extra high kept sending "high", and a new On row was empty.
    const w = make(qwen, "template-effort");
    expect(w.find("[data-test='ai-think-level-template']").text()).toContain("Template effort");
    const names = w.findAllComponents({ name: "Select" });
    names[2]?.vm.$emit("update:modelValue", "xhigh");
    await w.vm.$nextTick();
    expect(w.emitted("save")?.[0]).toEqual([[
      qwen[0], qwen[1], { level: "xhigh", send: kw({ enable_thinking: true, reasoning_effort: "xhigh" }) }],
    "template-effort"]);
    await w.find("[data-test='ai-think-level-add']").trigger("click");
    const sends = w.findAll<HTMLInputElement>("input[data-test='ai-think-level-send']");
    expect(JSON.parse(sends[3]?.element.value ?? "")).toEqual(kw({ enable_thinking: true }));
    expect(w.find("[data-test='ai-think-level-problem']").exists()).toBe(false);
    w.unmount();
  });

  it("a row edited by hand keeps its text when its level changes", async () => {
    const w = make(qwen, "template-effort");
    const sends = w.findAll("input[data-test='ai-think-level-send']");
    await sends[1]?.setValue('{"chat_template_kwargs":{"reasoning_effort":"low","x":1}}');
    await sends[1]?.trigger("blur");
    w.findAllComponents({ name: "Select" })[1]?.vm.$emit("update:modelValue", "medium");
    await w.vm.$nextTick();
    const last = w.emitted("save")?.at(-1)?.[0] as AiThinkingHandLevel[];
    expect(last[1]).toEqual({ level: "medium", send: kw({ reasoning_effort: "low", x: 1 }) });
    w.unmount();
  });

  it("levels saved before the preset was kept still follow the one that wrote them", async () => {
    const w = make(qwen);
    expect(w.find("[data-test='ai-think-level-template']").text()).toContain("Template effort");
    w.findAllComponents({ name: "Select" })[1]?.vm.$emit("update:modelValue", "medium");
    await w.vm.$nextTick();
    expect(w.emitted("save")?.[0]).toEqual([[
      qwen[0], { level: "medium", send: kw({ enable_thinking: true, reasoning_effort: "medium" }) }, qwen[2]],
    "template-effort"]);
    w.unmount();
  });

  it("an empty new row with no preset waits without a warning until it is left", async () => {
    const w = make([{ level: "off", send: { think: false } }, { level: "on", send: { think: 1 } }]);
    expect(w.find("[data-test='ai-think-level-template']").exists()).toBe(false);
    await w.find("[data-test='ai-think-level-add']").trigger("click");
    expect(w.find("[data-test='ai-think-level-problem']").exists()).toBe(false);
    expect(w.emitted("save")).toBeUndefined();
    await w.findAll("input[data-test='ai-think-level-send']")[2]?.trigger("blur");
    expect(w.find("[data-test='ai-think-level-problem']").text()).toContain("Only Off may send nothing");
    w.unmount();
  });
});

import { mount } from "@vue/test-utils";
import { reactive } from "vue";
import { describe, expect, it, vi } from "vitest";
import ThinkingLevels from "../ThinkingLevels.vue";
import type { AiThinkingHandLevel, AiThinkingInfo } from "../../../api/types";

const info: AiThinkingInfo = {
  kind: "switch", options: [], can_off: true, default: null, source: "guess",
  shown: ["auto", "off", "on"], sends: { off: "off", on: "on" }, refused: [], thought_out: false,
  note: "", hand: true,
  fields: { off: { chat_template_kwargs: { enable_thinking: false } }, on: { chat_template_kwargs: { enable_thinking: true } } },
};

const route = reactive({ hash: "" });
vi.mock("vue-router", () => ({ useRoute: () => route }));

function make(levels: AiThinkingHandLevel[] = []) {
  return mount(ThinkingLevels, { props: { levels, info }, attachTo: document.body });
}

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
      { level: "off", send: {} }, { level: "on", send: { reasoning_effort: "low" } }]]);
    w.unmount();
  });

  it("only off may send nothing, and a row comes off with its ×", async () => {
    const w = make([{ level: "off", send: {} }, { level: "on", send: { think: true } }]);
    const sends = w.findAll("input[data-test='ai-think-level-send']");
    await sends[1].setValue("");
    await sends[1].trigger("blur");
    expect(w.find("[data-test='ai-think-level-problem']").text()).toContain("Only Off may send nothing");
    await w.findAll("[data-test='ai-think-level-remove']")[1].trigger("click");
    expect(w.emitted("save")?.[0]).toEqual([[{ level: "off", send: {} }]]);
    await w.find("[data-test='ai-think-level-clear']").trigger("click");
    expect(w.emitted("save")?.[1]).toEqual([[]]);
    w.unmount();
  });
});

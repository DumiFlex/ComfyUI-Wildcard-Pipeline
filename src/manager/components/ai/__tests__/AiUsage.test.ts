import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AiUsage from "../AiUsage.vue";

describe("AiUsage", () => {
  it("opens the answer's usage card from its token count", async () => {
    const w = mount(AiUsage, {
      attachTo: document.body,
      props: {
        spent: { prompt: 26965, cached: 22410, output: 381, calls: 2, ms: 33800, gen_ms: 7620, first_ms: 1900 },
        elapsedMs: 41200,
        context: { used: 27346, window: 200000, estimated: false, about: true, compactions: 0, parts: { messages: 12176 } },
      },
    });
    const chip = w.get('[data-test="ai-chat-usage"]');
    expect(chip.text()).toContain("27.3k");
    await chip.trigger("click");
    await flushPromises();
    const card = document.querySelector('[data-test="ai-usage-card"]')?.textContent ?? "";
    expect(card).toContain("14%");
    expect(card).toContain("from the cache22,410 · 83%");
    expect(card).toContain("Tools7.4 s");
    expect(card).toContain("Speed50 tokens/s");
    w.unmount();
  });

  it("shows the context alone from the ring, with Summarise once it fills up", async () => {
    const w = mount(AiUsage, {
      attachTo: document.body,
      props: { variant: "ring", offer: true, high: true, context: { used: 6400, window: 8192, estimated: true, about: false, compactions: 1 } },
    });
    await w.get('[data-test="ai-chat-meter"]').trigger("click");
    await flushPromises();
    const card = document.querySelector('[data-test="ai-usage-card"]')?.textContent ?? "";
    expect(card).toContain("78%");
    expect(card).not.toContain("This answer");
    expect(card).toContain("summarised once");
    document.querySelector<HTMLElement>('[data-test="ai-chat-compact"]')?.click();
    expect(w.emitted("compact")).toHaveLength(1);
    w.unmount();
  });
});

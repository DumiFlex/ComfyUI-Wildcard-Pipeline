import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AiWorkflowCard from "../AiWorkflowCard.vue";

describe("AiWorkflowCard", () => {
  it("says how much was read, lists the nodes when opened and what stayed", async () => {
    const w = mount(AiWorkflowCard, { props: { card: {
      kind: "workflow", left_out: 12, nodes: [{ id: "3", name: 'Context "People"', rows: 4 }, { id: "7:5", name: "PromptAssembler", rows: 0 }],
    } } });
    expect(w.text()).toContain("Read your open workflow: 2 WP nodes");
    expect(w.findAll('[data-test="ai-workflow-node"]')).toHaveLength(0);
    await w.get("button").trigger("click");
    expect(w.findAll('[data-test="ai-workflow-node"]').map((n) => n.text())).toEqual(['#3 Context "People" · 4 rows', "#7:5 PromptAssembler"]);
    expect(w.text()).toContain("12 other nodes stayed on the canvas");
  });
});

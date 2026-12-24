import { describe, expect, it } from "vitest";
import { readCanvasWorkflow, trimWorkflow } from "./canvas-workflow";
import type { LiteGraphLike, LiteNodeLike } from "./graph";

const io = (name: string, link: number | null, type = "PIPELINE_CONTEXT"): Record<string, unknown> => ({ name, type, link, widget: { name } });
const out = (links: number[], type = "PIPELINE_CONTEXT"): Record<string, unknown> => ({ name: "o", type, links });

const RAW = {
  extra: { secret: "x" },
  nodes: [
    { id: 1, type: "WP_Context", title: "People", mode: 0, pos: [0, 0], inputs: [io("upstream", null)], outputs: [out([1])], widgets_values: ["{}"], properties: { wp_x: 1 } },
    { id: 2, type: "Reroute", inputs: [io("", 1, "*")], outputs: [out([2])] },
    { id: 3, type: "WP_PromptAssembler", inputs: [io("context", 2)], outputs: [out([3], "STRING")], widgets_values: ["$who"] },
    { id: 4, type: "CLIPTextEncode", title: "Positive", inputs: [io("text", 3, "STRING")], outputs: [out([4], "CONDITIONING")], widgets_values: ["my private prompt"], properties: { cnr: "y" } },
    { id: 5, type: "KSampler", inputs: [io("positive", 4, "CONDITIONING")], widgets_values: [42] },
    { id: 6, type: "WP_Note", widgets_values: ["my private note"] },
    { id: 7, type: "sub-wp", properties: { proxyWidgets: [["10", "template"], ["11", "text"]] }, widgets_values: ["$a", "secret text"] },
    { id: 8, type: "sub-other", widgets_values: ["z"] },
  ],
  links: [[1, 1, 0, 2, 0, "*"], [2, 2, 0, 3, 0, "PIPELINE_CONTEXT"], [3, 3, 0, 4, 0, "STRING"], [4, 4, 0, 5, 0, "CONDITIONING"]],
  definitions: { subgraphs: [
    { id: "sub-wp", nodes: [{ id: 10, type: "WP_PromptAssembler", widgets_values: [""] }, { id: 11, type: "CLIPTextEncode", widgets_values: ["hidden"] }], links: [{ id: 1, origin_id: -10, origin_slot: 0, target_id: 10, target_slot: 0, type: "PIPELINE_CONTEXT" }] },
    { id: "sub-other", nodes: [{ id: 20, type: "LoadImage", widgets_values: ["me.png"] }], links: [] },
  ] },
};

describe("trimWorkflow", () => {
  const { workflow, left_out } = trimWorkflow(RAW);

  it("keeps WP nodes whole and what they are wired to as bare stubs", () => {
    expect(workflow.nodes.map((n) => n.id)).toEqual([1, 2, 3, 4, 7]);
    expect(workflow.nodes[0]).toMatchObject({ title: "People", widgets_values: ["{}"], properties: { wp_x: 1 } });
    expect(workflow.nodes[3]).toEqual({
      id: 4, type: "CLIPTextEncode", title: "Positive", mode: 0,
      inputs: [{ name: "text", type: "STRING", link: 3 }], outputs: [{ name: "o", type: "CONDITIONING", links: [4] }],
    });
    expect(workflow.links).toHaveLength(3);
    expect(left_out).toBe(3); // KSampler, the other subgraph, the encoder inside
  });

  it("sends nothing typed into other packs' nodes, notes or promoted widgets", () => {
    const text = JSON.stringify(workflow);
    for (const word of ["private", "secret", "hidden", "me.png", "42"]) expect(text).not.toContain(word);
    expect(workflow.nodes[4]).toMatchObject({ widgets_values: ["$a"], properties: { proxyWidgets: [["10", "template"]] } });
    expect(workflow.definitions?.subgraphs.map((s) => s.id)).toEqual(["sub-wp"]);
    expect(workflow.definitions?.subgraphs[0].links).toHaveLength(1);
  });
});

describe("readCanvasWorkflow", () => {
  it("adds the canvas findings and the selection, by path inside a subgraph", () => {
    const asm = (id: number, template: string): LiteNodeLike => ({
      id, type: "WP_PromptAssembler", mode: 0, inputs: [], outputs: [],
      widgets: [{ name: "template", value: template }],
    }) as unknown as LiteNodeLike;
    const graphOf = (nodes: LiteNodeLike[]): LiteGraphLike => {
      const g = { _nodes: nodes, links: {}, getNodeById: (id: number) => nodes.find((n) => n.id === id) ?? null } as LiteGraphLike;
      for (const n of nodes) n.graph = g;
      return g;
    };
    const inner = asm(3, "$inside");
    const box = { id: 7, type: "sub-wp", mode: 0, inputs: [], outputs: [], subgraph: graphOf([inner]) } as unknown as LiteNodeLike;
    const root = Object.assign(graphOf([asm(1, "$who"), box]), { serialize: () => RAW });
    const got = readCanvasWorkflow(root, new Set([inner, box]), new Set());
    expect(got?.selected).toEqual(["7:3"]);
    expect(got?.findings.map((f) => [f.node, f.variable, f.label])).toEqual([["1", "who", "missing"], ["7:3", "inside", "missing"]]);
    box.mode = 2;
    expect(readCanvasWorkflow(root, new Set(), new Set())?.findings).toHaveLength(1);
  });

  it("has nothing to say for a graph that can't be saved", () => {
    expect(readCanvasWorkflow({ _nodes: [], links: {}, getNodeById: () => null }, new Set(), new Set())).toBeNull();
  });
});

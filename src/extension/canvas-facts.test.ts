import { afterEach, describe, expect, it } from "vitest";
import { collectCanvasLibraryUse, collectCanvasVars, type LiteGraphLike, type LiteNodeLike } from "./graph";
import { answerCanvasFacts } from "./canvas-facts";
import { CANVAS_FACTS_CHANNEL } from "./canvas-facts-channel";
import { _resetAiContextForTests, askCanvas, askCanvasFacts, askWorkflow } from "../manager/utils/ai-context";

function graph(nodes: LiteNodeLike[]): LiteGraphLike {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return { _nodes: nodes, links: {}, getNodeById: (id) => byId[id] ?? null } as LiteGraphLike;
}

const NODES: LiteNodeLike[] = [
  {
    id: 1, type: "WP_ContextInjector", widgets: [{
      name: "wp_rows",
      value: JSON.stringify({ version: 1, rows: [
        { binding: "style_lora", enabled: true, kind: "socket", slot_label: "LoRA trigger" },
        { binding: "scene", enabled: true, kind: "general" },
        { binding: "off", enabled: false },
        { binding: "__hidden", enabled: true },
      ] }),
    }],
  },
  {
    id: 2, type: "WP_ContextLoop", widgets: [
      { name: "wp_context_loop_config", value: JSON.stringify({ iteration_var_name: "page" }) },
      { name: "count", value: 6 },
    ],
  },
  { id: 3, type: "WP_ModelInfo", widgets: [] },
  { id: 4, type: "WP_ContextInjector", mode: 4, widgets: [{
    name: "wp_rows", value: JSON.stringify({ version: 1, rows: [{ binding: "bypassed", enabled: true }] }),
  }] },
];

describe("canvas facts for the AI", () => {
  afterEach(() => _resetAiContextForTests());

  it("lists the run-time variables the canvas sets", () => {
    expect(collectCanvasVars(graph(NODES))).toEqual([
      { name: "style_lora", source: "injector", about: "from LoRA trigger" },
      { name: "scene", source: "injector", about: "a template row" },
      { name: "page", source: "loop", about: "frame number 1 to N, 6 frames" },
      { name: "page_total", source: "loop", about: "number of frames, 6 frames" },
      { name: "model_family", source: "model", about: "" },
      { name: "model_variant", source: "model", about: "" },
      { name: "model_name", source: "model", about: "" },
    ]);
  });

  it("an open canvas tab answers the manager's ask", async () => {
    const stop = answerCanvasFacts(() => ({ graph: graph(NODES) }));
    const vars = await askCanvas(50);
    expect(vars?.map((v) => v.name)).toContain("style_lora");
    stop();
  });

  it("no canvas tab: nothing comes back", async () => {
    const other = new BroadcastChannel(CANVAS_FACTS_CHANNEL);
    expect(await askCanvas(20)).toBeUndefined();
    other.close();
  });
});

describe("canvas facts for Library health", () => {
  afterEach(() => _resetAiContextForTests());

  const USE_NODES: LiteNodeLike[] = [
    {
      id: 10, type: "WP_Context", mode: 4, widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: [
            { id: "aaaa0001", type: "wildcard", payload: { options: [{ value: "@{bbbb0002#Hat} red" }] } },
          ],
          bundles: [{ _uid: "u1", library_id: "cccc0003", start_idx: 0, end_idx: 0 }],
        }),
      }],
    },
    {
      id: 11, type: "WP_PromptAssembler", widgets: [
        { name: "template", value: "$hair, $scene.neg @{dddd0004}" },
        { name: "negative_template", value: "$bad" },
        { name: "wp_frames", value: JSON.stringify({ "1": { template: "$mood @{eeee0005}" }, "4": { negative: "$grain" } }) },
      ],
    },
  ];

  it("lists library ids on the canvas (bypassed nodes too) and Assembler reads", () => {
    const use = collectCanvasLibraryUse(graph(USE_NODES));
    // A Loop frame's own prompt / negative counts as use too.
    expect(use.ids.sort()).toEqual(["aaaa0001", "bbbb0002", "cccc0003", "dddd0004", "eeee0005"]);
    expect(use.reads.sort()).toEqual(["bad", "grain", "hair", "mood", "scene"]);
  });

  it("counts what a file name reads, also before an underscore", () => {
    const name: LiteNodeLike = {
      id: 12, type: "WP_FileName", widgets: [{ name: "wp_file_name", value: JSON.stringify({ template: "$outfit_$hat" }) }],
    };
    expect(collectCanvasLibraryUse(graph([name])).reads).toEqual(expect.arrayContaining(["outfit", "hat"]));
  });

  it("the canvas answer carries ids and reads", async () => {
    const stop = answerCanvasFacts(() => ({ graph: graph(USE_NODES) }));
    const facts = await askCanvasFacts(50);
    expect(facts?.ids).toContain("cccc0003");
    expect(facts?.reads).toContain("hair");
    stop();
  });
});

describe("the open workflow for the assistant", () => {
  const RAW = { nodes: [{ id: 1, type: "WP_Context", widgets_values: ["{}"] }], links: [] };
  const live = (title: string): LiteGraphLike => Object.assign(
    graph([{ id: 1, type: "WP_Context", widgets: [] }]),
    { serialize: () => ({ ...RAW, nodes: [{ ...RAW.nodes[0], title }] }) },
  );

  it("comes from the canvas tab that was in front last", async () => {
    const old = answerCanvasFacts(() => ({ graph: live("old tab") }));
    await new Promise((r) => { setTimeout(r, 5); });
    const latest = answerCanvasFacts(() => ({ graph: live("latest tab") }));
    const got = await askWorkflow(["aaaa0001"]);
    expect(got?.workflow.nodes.map((n) => n.title)).toEqual(["latest tab"]);
    old();
    latest();
  });

  it("is null when no canvas answers, or its graph can't be saved", async () => {
    const stop = answerCanvasFacts(() => ({ graph: graph([]) }));
    expect(await askWorkflow([], 60)).toBeNull();
    stop();
  });
});

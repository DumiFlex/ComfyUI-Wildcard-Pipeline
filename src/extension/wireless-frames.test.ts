import { describe, expect, it } from "vitest";
import { wirelessLoopFrames, type LiteGraphLike, type LiteNodeLike } from "./graph";
import { assignCodenames } from "./node-codename";
import { graphWide, parseTogglesConfig, routeToggleFrameEdit, toggleRows, togglesAtFrame, type TogglesConfig } from "./toggles";

function loop(id: number, count: number, cfg: Record<string, unknown> = {}, links: number[] = []): LiteNodeLike {
  return {
    id,
    type: "WP_ContextLoop",
    inputs: [{ name: "values", link: null }],
    outputs: [{ name: "context", links, type: "PIPELINE_CONTEXT" }],
    widgets: [
      { name: "seed", value: 0 },
      { name: "count", value: count },
      { name: "wp_context_loop_config", value: JSON.stringify(cfg) },
    ],
  };
}

function graph(nodes: LiteNodeLike[], links: Record<number, { origin_id: number; target_id: number }> = {}): LiteGraphLike {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return {
    _nodes: nodes,
    links: Object.fromEntries(Object.entries(links).map(([id, l]) => [id, { id: Number(id), origin_slot: 0, target_slot: 0, ...l }])),
    getNodeById: (id) => byId.get(id as number) ?? null,
  };
}

const toggles = (id: number, upstream: number | null = null, out: number[] = []): LiteNodeLike => ({
  id,
  type: "WP_Toggles",
  inputs: [{ name: "upstream", link: upstream }],
  outputs: [{ name: "context", links: out, type: "PIPELINE_CONTEXT" }],
  widgets: [],
});

describe("wirelessLoopFrames", () => {
  it("follows the workflow's one Loop, without its bypassed frames", () => {
    const g = graph([loop(1, 5, { bypass_frames: [1, 3] }), toggles(9)]);
    expect(wirelessLoopFrames(g, toggles(9))).toEqual({ count: 5, kept: [0, 2, 4] });
  });

  it("a bypassed Loop runs frame 0 alone", () => {
    const g = graph([loop(1, 5, { bypass: true }), toggles(9)]);
    expect(wirelessLoopFrames(g, toggles(9))).toEqual({ count: 1, kept: [0] });
  });

  it("with two Loops, takes the one driving its lock targets", () => {
    const ctxA: LiteNodeLike = { id: 3, type: "WP_Context", inputs: [{ name: "upstream", link: 31 }], outputs: [], widgets: [] };
    const ctxB: LiteNodeLike = { id: 4, type: "WP_Context", inputs: [{ name: "upstream", link: 42 }], outputs: [], widgets: [] };
    const node = toggles(9);
    const g = graph([loop(1, 3, {}, [31]), loop(2, 6, {}, [42]), ctxA, ctxB, node], {
      31: { origin_id: 1, target_id: 3 },
      42: { origin_id: 2, target_id: 4 },
    });
    const names = assignCodenames([3, 4]);
    expect(wirelessLoopFrames(g, node, [names.get("4") ?? ""])?.count).toBe(6);
    expect(wirelessLoopFrames(g, node, [names.get("3") ?? ""])?.count).toBe(3);
    // No target and two Loops: no single Loop fits.
    expect(wirelessLoopFrames(g, node)).toBeNull();
  });

  it("a node in a chain or feeding one is not wireless", () => {
    const head = toggles(9, null, [77]);
    const g = graph([loop(1, 4), head]);
    expect(wirelessLoopFrames(g, head)).toBeNull();
  });

  it("no Loop, no frames", () => {
    expect(wirelessLoopFrames(graph([toggles(9)]), toggles(9))).toBeNull();
  });
});

const tog = (id: string, on: boolean, extra: Record<string, unknown> = {}) => ({ id, kind: "toggle", name: id, var: id, on, pin: true, out: 1, style: "switch", ...extra });
function cfg(rows: Record<string, unknown>[]): TogglesConfig {
  return parseTogglesConfig({ version: 1, mode: "any", group_var: "", rows });
}

describe("wireless toggle frames", () => {
  it("only lock toggles change per frame on a wireless node", () => {
    const base = cfg([tog("out", true), tog("lock", false, { lock: "seed", lock_targets: [{ node: "x", uid: "u" }] })]);
    const [plain, lock] = toggleRows(base);
    expect(plain && graphWide(plain, true)).toBe(true);
    expect(plain && graphWide(plain)).toBe(false);
    expect(lock && graphWide(lock, true)).toBe(false);
    const view = togglesAtFrame(base, 2);
    const clicked: TogglesConfig = { ...view, rows: view.rows.map((r) => (r.kind === "toggle" ? { ...r, on: !r.on } : r)) };
    const next = routeToggleFrameEdit(base, view, clicked, 2, true);
    expect(toggleRows(next).map((t) => [t.on, t.frames])).toEqual([[false, undefined], [false, { "2": true }]]);
  });
});

describe("wirelessLoopFrames and subgraphs", () => {
  it("a Loop inside a bypassed subgraph doesn't count", () => {
    const inner = graph([loop(21, 6)]);
    const sub: LiteNodeLike = { id: 20, type: "sub-uuid", mode: 4, inputs: [], outputs: [], widgets: [], subgraph: inner };
    const g = graph([loop(1, 3), sub, toggles(9)]);
    expect(wirelessLoopFrames(g, toggles(9))?.count).toBe(3);
    sub.mode = 0;
    expect(wirelessLoopFrames(g, toggles(9))).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { frameValueWidget, keepsFrameValues, moveFrameList, moveFrameMap, moveNodeFrames, type FrameMove } from "./frame-remap";
import { nodesFollowingLoop, type LiteGraphLike, type LiteNodeLike } from "./graph";
import { assignCodenames } from "./node-codename";

// ax ay bx by -> ax ay az bx by bz: 0→0, 1→1, 2→3, 3→4.
const grow: FrameMove = (i) => [0, 1, 3, 4][i];
// ax ay bx by -> ax bx: 0→0, 1 gone, 2→1, 3 gone.
const drop: FrameMove = (i) => [0, undefined, 1, undefined][i];

describe("moving frame values with a sweep", () => {
  it("moves a frame map and keeps non-frame keys", () => {
    expect(moveFrameMap({ "2": "x", "3": "y", base: "b" }, grow)).toEqual({ "3": "x", "4": "y", base: "b" });
    expect(moveFrameMap({ "1": "x", "2": "y" }, drop)).toEqual({ "1": "y" });
    const same = { "0": 1 };
    expect(moveFrameMap(same, grow)).toBe(same);
  });

  it("moves a frame list, sorted, gone frames dropped", () => {
    expect(moveFrameList([3, 2], grow)).toEqual([3, 4]);
    expect(moveFrameList([1, 3], drop)).toEqual([]);
    const same = [0, 1];
    expect(moveFrameList(same, grow)).toBe(same);
  });

  it("moves a WP Context's per-frame rows, switches and locks", () => {
    const raw = JSON.stringify({
      version: 1,
      modules: [{
        id: "a", type: "wildcard",
        iteration_overrides: { "2": { option_id: "o" } },
        frame_enabled: { "3": false },
        disabled_frames: [2],
        instance: { _ui: { locked_frames: [3], locked_frame: 2, other: true } },
        later_field: { keep: 1 },
      }],
    });
    const out = JSON.parse(moveNodeFrames("WP_Context", raw, grow) ?? "null");
    expect(out.modules[0]).toEqual({
      id: "a", type: "wildcard",
      iteration_overrides: { "3": { option_id: "o" } },
      frame_enabled: { "4": false },
      disabled_frames: [3],
      instance: { _ui: { locked_frames: [4], locked_frame: 3, other: true } },
      later_field: { keep: 1 },
    });
    const gone = JSON.parse(moveNodeFrames("WP_Context", raw, drop) ?? "null");
    expect(gone.modules[0].instance._ui).toMatchObject({ locked_frames: [], locked_frame: 1 });
    expect(gone.modules[0].frame_enabled).toEqual({});
    expect(gone.modules[0].iteration_overrides).toEqual({ "1": { option_id: "o" } });
  });

  it("moves Toggles / Slider frames, Seeds locks and Assembler frame prompts", () => {
    const rows = (key: string) => JSON.stringify({ version: 1, rows: [{ id: "r", [key]: { "3": 1 } }, { id: "l", kind: "label" }] });
    for (const type of ["WP_Toggles", "WP_Slider", "WP_Slider2D", "WP_Slider3D"]) {
      expect(JSON.parse(moveNodeFrames(type, rows("frames"), grow) ?? "null").rows[0].frames).toEqual({ "4": 1 });
    }
    expect(JSON.parse(moveNodeFrames("WP_Seeds", rows("locks"), grow) ?? "null").rows[0].locks).toEqual({ "4": 1 });
    const frames = JSON.stringify({ "2": { template: "close-up" }, "1": { negative: "blur" } });
    expect(JSON.parse(moveNodeFrames("WP_PromptAssembler", frames, grow) ?? "null")).toEqual({
      "3": { template: "close-up" }, "1": { negative: "blur" },
    });
  });

  it("leaves a node alone when nothing moved or the value isn't JSON", () => {
    expect(moveNodeFrames("WP_Toggles", JSON.stringify({ rows: [{ frames: { "0": true } }] }), grow)).toBeNull();
    expect(moveNodeFrames("WP_Toggles", "{nope", grow)).toBeNull();
    expect(moveNodeFrames("WP_Toggles", "", grow)).toBeNull();
    expect(moveNodeFrames("WP_Debug", "{}", grow)).toBeNull();
    expect(keepsFrameValues("WP_Seeds")).toBe(true);
    expect(keepsFrameValues("WP_Debug")).toBe(false);
    expect(frameValueWidget("WP_PromptAssembler")).toBe("wp_frames");
  });
});

function loop(id: number, links: number[] = []): LiteNodeLike {
  return {
    id, type: "WP_ContextLoop",
    inputs: [{ name: "values", link: null }],
    outputs: [{ name: "context", links, type: "PIPELINE_CONTEXT" }],
    widgets: [{ name: "count", value: 4 }, { name: "wp_context_loop_config", value: "{}" }],
  };
}
const ctx = (id: number, link: number | null, out: number[] = []): LiteNodeLike => ({
  id, type: "WP_Context",
  inputs: [{ name: "upstream", link }],
  outputs: [{ name: "context", links: out, type: "PIPELINE_CONTEXT" }],
  widgets: [],
});
function graph(nodes: LiteNodeLike[], links: Record<number, [number, number]>): LiteGraphLike {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return {
    _nodes: nodes,
    links: Object.fromEntries(Object.entries(links).map(([id, [o, t]]) => [id, { id: Number(id), origin_id: o, target_id: t, origin_slot: 0, target_slot: 0 }])),
    getNodeById: (id) => byId.get(id as number) ?? null,
  };
}

describe("nodesFollowingLoop", () => {
  it("finds the nodes each Loop drives, and wireless Toggles locking its Contexts", () => {
    const l1 = loop(1, [11]);
    const l2 = loop(2, [21]);
    const c1 = ctx(3, 11, [12]);
    const asm: LiteNodeLike = { id: 4, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 12 }], outputs: [], widgets: [] };
    const c2 = ctx(5, 21);
    const names = assignCodenames([3, 5]);
    const free: LiteNodeLike = {
      id: 9, type: "WP_Toggles", inputs: [{ name: "upstream", link: null }], outputs: [],
      widgets: [{ name: "wp_toggles", value: JSON.stringify({ rows: [{ lock: true, lock_targets: [{ node: names.get("5") }] }] }) }],
    };
    const g = graph([l1, l2, c1, asm, c2, free], { 11: [1, 3], 12: [3, 4], 21: [2, 5] });
    const any = (): boolean => true;
    expect(nodesFollowingLoop(g, l1, any).map((n) => n.id)).toEqual([3, 4]);
    expect(nodesFollowingLoop(g, l2, any).map((n) => n.id)).toEqual([5, 9]);
    expect(nodesFollowingLoop(g, l1, (t) => t === "WP_PromptAssembler").map((n) => n.id)).toEqual([4]);
  });
});

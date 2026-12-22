import { describe, expect, it } from "vitest";
import { chainUsesFrames, collectUpstreamChain, contextRunSeeds, loopFrameVars, upstreamLoopSweep, type LiteGraphLike, type LiteNodeLike } from "./graph";
import { applySeedLocks, deriveLoopSeeds, effectiveChainSeed } from "../components/shared/seed-derive";
import { rowSeed, type SeedRow } from "./seeds";

const ROW: SeedRow = { id: "r1", kind: "seed", name: "Stage", mode: "fixed", value: 777, per_frame: "new", pin: false, out: 0 };

/** Loop (1) → WP Seeds (4) → Context (2) → Assembler (3). */
function build(opts: { seedFrom?: string; override?: boolean; ownSeed?: number; count?: number; iterationInternal?: boolean; sweep?: unknown; bypass?: boolean } = {}) {
  const loop: LiteNodeLike = {
    id: 1,
    type: "WP_ContextLoop",
    inputs: [{ name: "values", link: null }],
    outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
    widgets: [
      { name: "seed", value: 5 },
      { name: "count", value: opts.count ?? 4 },
      {
        name: "wp_context_loop_config",
        value: JSON.stringify({
          iteration_var_name: "beat",
          override_seed: opts.override === true,
          strategy: "hash_index",
          ...(opts.iterationInternal === false ? { iteration_internal: false } : {}),
          ...(opts.sweep !== undefined ? { sweep: opts.sweep } : {}),
          ...(opts.bypass ? { bypass: true } : {}),
        }),
      },
    ],
  };
  const seeds: LiteNodeLike = {
    id: 4,
    type: "WP_Seeds",
    inputs: [{ name: "upstream", link: 100 }],
    outputs: [{ name: "context", links: [101], type: "PIPELINE_CONTEXT" }],
    widgets: [
      { name: "base_seed", value: 9 },
      { name: "wp_seeds", value: JSON.stringify({ version: 1, rows: [ROW] }) },
    ],
  };
  const ctx: LiteNodeLike = {
    id: 2,
    type: "WP_Context",
    inputs: [{ name: "upstream", link: 101 }],
    outputs: [{ name: "context", links: [200], type: "PIPELINE_CONTEXT" }],
    widgets: [
      { name: "seed", value: opts.ownSeed ?? 1234 },
      {
        name: "wp_modules",
        value: JSON.stringify({ version: 1, modules: [], ...(opts.seedFrom ? { seed_from: opts.seedFrom } : {}) }),
      },
    ],
  };
  const asm: LiteNodeLike = { id: 3, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 200 }], outputs: [], widgets: [] };
  const nodes: Record<number, LiteNodeLike> = { 1: loop, 2: ctx, 3: asm, 4: seeds };
  const g: LiteGraphLike = {
    _nodes: [loop, seeds, ctx, asm],
    links: {
      100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 4, target_slot: 0 },
      101: { id: 101, origin_id: 4, origin_slot: 0, target_id: 2, target_slot: 0 },
      200: { id: 200, origin_id: 2, origin_slot: 0, target_id: 3, target_slot: 0 },
    },
    getNodeById: (id) => nodes[id as number] ?? null,
  };
  return { g, ctx, asm };
}

describe("contextRunSeeds", () => {
  it("auto without the Loop's override shifts the Context's own seed per frame", () => {
    const { g, ctx } = build();
    expect(contextRunSeeds(g, ctx, 0)).toEqual({ seed: 1234, hold: 1234 });
    const f2 = contextRunSeeds(g, ctx, 2);
    expect(f2).toEqual({ seed: effectiveChainSeed(1234, null, 2), hold: 1234 });
    expect(f2?.seed).not.toBe(1234);
  });

  it("auto with the override and Seed from Loop take the Loop's series", () => {
    const series = applySeedLocks(deriveLoopSeeds(5, 4, "hash_index"), {});
    const { g, ctx } = build({ override: true });
    expect(contextRunSeeds(g, ctx, 3)).toEqual({ seed: series[3], hold: series[0] });
    const own = build({ override: true, seedFrom: "own" });
    expect(contextRunSeeds(own.g, own.ctx, 3)).toEqual({ seed: effectiveChainSeed(1234, null, 3), hold: 1234 });
    const loop = build({ seedFrom: "loop" });
    expect(contextRunSeeds(loop.g, loop.ctx, 1)).toEqual({ seed: series[1], hold: series[0] });
  });

  it("a WP Seeds row gives each frame that row's seed", () => {
    const { g, ctx } = build({ seedFrom: "row:stage" });
    expect(contextRunSeeds(g, ctx, 2)).toEqual({ seed: rowSeed(ROW, 9, 2), hold: rowSeed(ROW, 9, 0) });
    expect(rowSeed(ROW, 9, 2)).not.toBe(rowSeed(ROW, 9, 0));
  });

  it("a row no WP Seeds node has falls back to auto", () => {
    const { g, ctx } = build({ seedFrom: "row:Missing" });
    expect(contextRunSeeds(g, ctx, 1)).toEqual({ seed: effectiveChainSeed(1234, null, 1), hold: 1234 });
  });

  it("collectUpstreamChain fills each step's frame seed and hold seed", () => {
    const { g, asm } = build({ seedFrom: "row:Stage" });
    const seeds: (number | null)[] = [];
    const holds: (number | null)[] = [];
    collectUpstreamChain(g, asm, { modelSteps: true, seeds, holds, frame: 3 });
    expect(seeds).toEqual([rowSeed(ROW, 9, 3)]);
    expect(holds).toEqual([rowSeed(ROW, 9, 0)]);
  });
});

describe("loopFrameVars", () => {
  it("writes the Loop's counter for the frame under its own name", () => {
    const { g, asm } = build();
    expect(loopFrameVars(g, asm, 2)).toEqual({ vars: { beat: "3", beat_total: "4" }, internal: ["beat", "beat_total"] });
    expect(loopFrameVars(g, asm, 9)?.vars.beat).toBe("4");
  });

  it("leaves a counter the user shows out of the internal list", () => {
    const { g, asm } = build({ iterationInternal: false });
    expect(loopFrameVars(g, asm, 0)?.internal).toEqual(["beat_total"]);
  });
});

describe("upstreamLoopSweep", () => {
  const sweep = { enabled: true, limit: 64, hold_others: true, axes: [{ uid: "u1", option_ids: ["a", "b"] }] };
  it("hands on the Loop's running sweep", () => {
    const { g, asm } = build({ sweep });
    expect(upstreamLoopSweep(g, asm)).toEqual(sweep);
  });
  it("is null when the sweep is off or the Loop bypasses its frames", () => {
    const off = build({ sweep: { ...sweep, enabled: false } });
    expect(upstreamLoopSweep(off.g, off.asm)).toBeNull();
    const bypassed = build({ sweep, bypass: true });
    expect(upstreamLoopSweep(bypassed.g, bypassed.asm)).toBeNull();
    const none = build();
    expect(upstreamLoopSweep(none.g, none.asm)).toBeNull();
  });
});

describe("chainUsesFrames", () => {
  it("spots a kept action or a .prev read in the chain or the texts", () => {
    expect(chainUsesFrames([[{ payload: { rules: [{ else: { action: { keep: true } } }] } }]])).toBe(true);
    expect(chainUsesFrames([[{ payload: { value: "was $count.prev" } }]])).toBe(true);
    expect(chainUsesFrames([[]], ["now $n.2.prev"])).toBe(true);
    expect(chainUsesFrames([[{ instance: { no_repeat: true } }]])).toBe(true);
    expect(chainUsesFrames([[{ instance: { no_repeat: false } }]])).toBe(false);
    expect(chainUsesFrames([[{ payload: { value: "$$count.prev and $previous" } }]], ["$n.previous"])).toBe(false);
  });
});

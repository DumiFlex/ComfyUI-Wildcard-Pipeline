import { describe, it, expect, beforeEach } from "vitest";
import {
  collectDownstreamNestedReachUuids,
  collectDownstreamWildcardUuids,
  collectLocalResolvedForModule,
  collectUpstreamInjectorNegatives,
  collectUpstreamProducers,
  collectDownstreamContextNodes,
  collectUpstreamRenderableVariables,
  collectUpstreamResolved,
  collectUpstreamResolvedAtFrame,
  collectUpstreamChain,
  readToggleBools,
  collectUpstreamVariables,
  collectUpstreamWildcardUuids,
  findWildcardHomesElsewhere,
  findDownstreamAssemblers,
  findRootGraph,
  hasUpstreamLoopOverridingSeed,
  internalVarNames,
  resolveUpstreamLoopSeed,
  type LiteGraphLike,
  type LiteNodeLike,
} from "./graph";
import { _resetForTests, _setForTests } from "./preview-resolver";

function fakeContextNode(id: number, vars: string[], upstreamLink?: number): LiteNodeLike {
  return {
    id,
    type: "WP_Context",
    inputs: [{ name: "upstream", link: upstreamLink ?? null }],
    outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
    widgets: [{
      name: "wp_modules",
      value: JSON.stringify({
        version: 1,
        modules: [{
          id: "a",
          type: "fixed_values",
          enabled: true,
          meta: { name: "" },
          entries: vars.map((v) => ({ variable_name: v, value: "x" })),
        }],
      }),
    }],
  };
}

describe("collectUpstreamProducers", () => {
  /** Context node whose single module writes `$name`. */
  function ctxWriting(
    id: number,
    moduleName: string,
    varName: string,
    upstreamLink?: number,
  ): LiteNodeLike {
    return {
      id,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: upstreamLink ?? null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: [{
            id: "mod00001",
            type: "wildcard",
            enabled: true,
            meta: { name: moduleName },
            payload: { var_binding: varName, options: [] },
          }],
        }),
      }],
    };
  }

  function chain(nodes: LiteNodeLike[], links: Record<number, {
    origin_id: number; target_id: number;
  }>): LiteGraphLike {
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    return {
      _nodes: nodes,
      links: Object.fromEntries(Object.entries(links).map(([k, v]) => [
        k, { id: Number(k), origin_id: v.origin_id, origin_slot: 0, target_id: v.target_id, target_slot: 0 },
      ])),
      getNodeById: (id) => byId[id] ?? null,
    } as LiteGraphLike;
  }

  /** Context node holding one derivation whose branches all target `varName`. */
  function ctxDerivation(
    id: number,
    moduleName: string,
    varName: string,
    branchCount: number,
    upstreamLink?: number,
  ): LiteNodeLike {
    return {
      id,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: upstreamLink ?? null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: [{
            id: "der00001",
            type: "derivation",
            enabled: true,
            meta: { name: moduleName },
            payload: {
              rules: [{
                branches: Array.from({ length: branchCount }, () => ({
                  action: { target_var: varName },
                })),
              }],
            },
          }],
        }),
      }],
    };
  }

  it("counts PRODUCERS, not write statements — a rule's branches are one writer", () => {
    // A derivation with twelve branches all targeting `$env_fx` reported
    // "overrides 11". At most one branch fires, and nothing upstream writes
    // the name at all, so the module that CREATES the variable was described
    // as overriding eleven writes that never existed.
    const der = ctxDerivation(1, "Environment fx", "env_fx", 12);
    const pov = ctxWriting(2, "Other", "unused", 100);
    const out = collectUpstreamProducers(
      chain([der, pov], { 100: { origin_id: 1, target_id: 2 } }),
      pov,
    );
    expect(out.env_fx.moduleName).toBe("Environment fx");
    expect(out.env_fx.shadowed).toBe(0);
  });

  it("still counts a genuine override — two different modules, same name", () => {
    const up = ctxWriting(1, "Outfit", "shared");
    const mid = ctxDerivation(2, "Rewrite", "shared", 4, 100);
    const pov = ctxWriting(3, "Other", "unused", 101);
    const out = collectUpstreamProducers(
      chain([up, mid, pov], {
        100: { origin_id: 1, target_id: 2 },
        101: { origin_id: 2, target_id: 3 },
      }),
      pov,
    );
    // The derivation is closest, so it wins; its four branches still count
    // once, and the wildcard upstream is the single thing it overrode.
    expect(out.shared.moduleName).toBe("Rewrite");
    expect(out.shared.shadowed).toBe(1);
  });

  it("keeps a wildcard's accepts axes when a later node rebinds the var", () => {
    // The engine keys `__wp_axes__` by BINDING and writes it at pick time, so
    // a derivation downstream that rewrites `$shared` does not clear the
    // rolled axis — `$shared.SHOES` still resolves. The producer map replaced
    // the record wholesale, so the axis rows disappeared as soon as anything
    // downstream touched the name: true of essentially every real graph.
    const up = ctxWriting(1, "Outfit", "shared");
    const upMods = JSON.parse(String(up.widgets![0].value));
    upMods.modules[0].payload.tag_groups = { SHOES: ["sneakers", "heels"] };
    upMods.modules[0].payload.tag_group_kinds = { SHOES: "accepts" };
    up.widgets![0].value = JSON.stringify(upMods);
    const mid = ctxDerivation(2, "Rewrite", "shared", 4, 100);
    const pov = ctxWriting(3, "Other", "unused", 101);
    const out = collectUpstreamProducers(
      chain([up, mid, pov], {
        100: { origin_id: 1, target_id: 2 },
        101: { origin_id: 2, target_id: 3 },
      }),
      pov,
    );
    expect(out.shared.moduleName).toBe("Rewrite");
    expect(out.shared.axes?.map((a) => a.axis)).toEqual(["SHOES"]);
  });

  it("counts two DIFFERENT modules in one node as two writers", () => {
    // They share `nodeId` and `kind`, so keying on those alone would collapse
    // a real last-write-wins conflict into a single silent writer.
    const node: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: [
            { id: "aaa", _uid: "u1", type: "wildcard", enabled: true,
              meta: { name: "First" }, payload: { var_binding: "shared", options: [] } },
            { id: "bbb", _uid: "u2", type: "wildcard", enabled: true,
              meta: { name: "Second" }, payload: { var_binding: "shared", options: [] } },
          ],
        }),
      }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const out = collectUpstreamProducers(
      chain([node, pov], { 100: { origin_id: 1, target_id: 2 } }),
      pov,
    );
    expect(out.shared.moduleName).toBe("Second");
    expect(out.shared.shadowed).toBe(1);
  });

  it("names the module AND its node for a Context producer", () => {
    const up = ctxWriting(1, "Outfit", "outfit");
    const pov = ctxWriting(2, "Other", "unused", 100);
    const g = chain([up, pov], { 100: { origin_id: 1, target_id: 2 } });
    const out = collectUpstreamProducers(g, pov);
    expect(out.outfit.kind).toBe("wildcard");
    expect(out.outfit.moduleName).toBe("Outfit");
    expect(out.outfit.moduleId).toBe("mod00001");
    // WP_Context nodes identify by codename — the same one their header shows.
    expect(out.outfit.nodeLabel).toMatch(/^[a-z]+-[a-z]+$/);
    expect(out.outfit.shadowed).toBe(0);
  });

  it("attributes an injector row to its node, with no module", () => {
    const inj: LiteNodeLike = {
      id: 1,
      type: "WP_ContextInjector",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_rows",
        value: JSON.stringify({ version: 1, rows: [{ binding: "test", enabled: true }] }),
      }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const out = collectUpstreamProducers(chain([inj, pov], { 100: { origin_id: 1, target_id: 2 } }), pov);
    expect(out.test.kind).toBe("injector");
    expect(out.test.moduleName).toBeUndefined();
    // No codename scheme for the injector — falls back to a plain kind label.
    expect(out.test.nodeLabel).toBe("Context Injector");
  });

  it("prefers a user-set title over the fallback label", () => {
    const inj: LiteNodeLike = {
      id: 1,
      type: "WP_ContextInjector",
      title: "Scene inputs",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_rows",
        value: JSON.stringify({ version: 1, rows: [{ binding: "test", enabled: true }] }),
      }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const out = collectUpstreamProducers(chain([inj, pov], { 100: { origin_id: 1, target_id: 2 } }), pov);
    expect(out.test.nodeLabel).toBe("Scene inputs");
  });

  it("collectUpstreamInjectorNegatives: a row's negative, or null when it sets none", () => {
    const inj: LiteNodeLike = {
      id: 1,
      type: "WP_ContextInjector",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_rows",
        value: JSON.stringify({
          version: 1,
          rows: [
            { binding: "character", enabled: true, negative: " modern clothing " },
            { binding: "plain", enabled: true },
            { binding: "off", enabled: false, negative: "x" },
          ],
        }),
      }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const g = chain([inj, pov], { 100: { origin_id: 1, target_id: 2 } });
    expect(collectUpstreamInjectorNegatives(g, pov)).toEqual({
      character: "modern clothing",
      plain: null,
    });
  });

  it("a context wired into a level dot (ctl_*) is driven, not read", () => {
    const up = ctxWriting(1, "Pad", "x");
    up.outputs = [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }];
    const pov = ctxWriting(2, "Other", "unused");
    pov.inputs = [{ name: "upstream", link: null }, { name: "ctl_s1", link: 100 }];
    const g = chain([up, pov], { 100: { origin_id: 1, target_id: 2 } });
    for (const l of Object.values(g.links)) if (l) l.target_slot = 1;
    expect(collectUpstreamProducers(g, pov)).toEqual({});
    expect(collectDownstreamContextNodes(g, up)).toEqual([]);
  });

  it("collectUpstreamInjectorNegatives: slider rows add up word negatives, earlier rows and $name.neg", () => {
    const words = [{ upto: 0.5, word: "close-up", negative: "cropped" }, { word: "wide shot" }];
    const base = { kind: "slider", min: 0, max: 1, step: 0.05, decimals: 2, style: "row" };
    const sl: LiteNodeLike = {
      id: 1,
      type: "WP_Slider",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_sliders",
        value: JSON.stringify({
          version: 1,
          rows: [
            { ...base, id: "a", name: "shot", var: "shot", value: 0.2, mode: "words", words, negative: "blurry" },
            { ...base, id: "b", name: "phrase", var: "phrase", value: 0, mode: "text", text: "$shot light" },
            { ...base, id: "c", name: "copy", var: "copy", value: 0, mode: "text", text: "x", negative: "$shot.neg, extra" },
          ],
        }),
      }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const g = chain([sl, pov], { 100: { origin_id: 1, target_id: 2 } });
    expect(collectUpstreamInjectorNegatives(g, pov)).toEqual({
      shot: "blurry, cropped",
      phrase: "blurry, cropped",
      copy: "blurry, cropped, extra",
    });
  });

  it("collectUpstreamInjectorNegatives: a template row carries the negatives of what it reads", () => {
    const inj: LiteNodeLike = {
      id: 1,
      type: "WP_ContextInjector",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_rows",
        value: JSON.stringify({
          version: 1,
          rows: [
            { kind: "general", binding: "outfit", enabled: true, template: "$cloak, $input_0 $$x", negative: "dull" },
            { binding: "cloak", enabled: true, slot_name: "input_0", negative: "torn fabric" },
            { kind: "general", binding: "raw", enabled: true, template: "$input_0" },
          ],
        }),
      }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const g = chain([inj, pov], { 100: { origin_id: 1, target_id: 2 } });
    expect(collectUpstreamInjectorNegatives(g, pov)).toEqual({
      cloak: "torn fabric",
      outfit: "torn fabric, dull",
      raw: null,
    });
  });

  it("collectUpstreamInjectorNegatives: a toggle's own negative, or null when it has none", () => {
    const rows = [
      { id: "a", kind: "toggle", name: "Rain", var: "rain", on: true, pin: false, out: 0, style: "switch", value: "in the rain", negative: "sunny sky" },
      { id: "b", kind: "toggle", name: "Fog", var: "fog", on: false, pin: false, out: 0, style: "switch", off_negative: "clear air" },
      { id: "c", kind: "toggle", name: "Wind", var: "wind", on: true, pin: false, out: 0, style: "switch" },
    ];
    const tg: LiteNodeLike = {
      id: 1,
      type: "WP_Toggles",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_toggles", value: JSON.stringify({ version: 1, mode: "any", group_var: "", rows }) }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const g = chain([tg, pov], { 100: { origin_id: 1, target_id: 2 } });
    expect(collectUpstreamInjectorNegatives(g, pov)).toEqual({ rain: "sunny sky", fog: "clear air", wind: null });
  });

  it("attributes the loop's iteration vars, including the _total pair", () => {
    const loop: LiteNodeLike = {
      id: 1,
      type: "WP_ContextLoop",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_context_loop_config",
        value: JSON.stringify({ iteration_var_name: "frame", iteration_internal: true }),
      }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const out = collectUpstreamProducers(chain([loop, pov], { 100: { origin_id: 1, target_id: 2 } }), pov);
    expect(out.frame.kind).toBe("loop");
    expect(out.frame.internal).toBe(true);
    expect(out.frame_total.kind).toBe("loop");
    expect(out.frame_total.internal).toBe(false);
    expect(out.frame_value).toBeUndefined();
  });

  it("adds $<name>_value once the loop's values input is wired", () => {
    const loop: LiteNodeLike = {
      id: 1,
      type: "WP_ContextLoop",
      inputs: [{ name: "values", link: 7 }],
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_context_loop_config", value: JSON.stringify({ iteration_var_name: "frame" }) }],
    };
    const pov = ctxWriting(2, "Other", "unused", 100);
    const out = collectUpstreamProducers(chain([loop, pov], { 100: { origin_id: 1, target_id: 2 } }), pov);
    expect(out.frame_value.kind).toBe("loop");
    expect(out.frame_value.internal).toBe(false);
  });

  it("reports the LAST writer and counts the writes it shadowed", () => {
    // Runtime is last-write-wins, so the card must name the winner.
    const first = ctxWriting(1, "Early outfit", "outfit");
    const second = ctxWriting(2, "Late outfit", "outfit", 100);
    const pov = ctxWriting(3, "Other", "unused", 200);
    const g = chain([first, second, pov], {
      100: { origin_id: 1, target_id: 2 },
      200: { origin_id: 2, target_id: 3 },
    });
    const out = collectUpstreamProducers(g, pov);
    expect(out.outfit.moduleName).toBe("Late outfit");
    expect(out.outfit.shadowed).toBe(1);
  });

  it("ignores muted / bypassed nodes, matching runtime", () => {
    const up = ctxWriting(1, "Outfit", "outfit");
    up.mode = 4; // BYPASS
    const pov = ctxWriting(2, "Other", "unused", 100);
    const out = collectUpstreamProducers(chain([up, pov], { 100: { origin_id: 1, target_id: 2 } }), pov);
    expect(out.outfit).toBeUndefined();
  });

  it("a loop frame reads the WP Slider / WP Toggles value set for that frame", () => {
    const loop: LiteNodeLike = {
      id: 1,
      type: "WP_ContextLoop",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "count", value: 4 }, { name: "wp_context_loop_config", value: "{}" }],
    };
    const sl: LiteNodeLike = {
      id: 2,
      type: "WP_Slider",
      inputs: [{ name: "upstream", link: 100 }],
      outputs: [{ name: "context", links: [200], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_sliders",
        value: JSON.stringify({ version: 1, rows: [{
          kind: "slider", id: "w", name: "Width", var: "width", min: 0, max: 100, step: 1, decimals: 0,
          style: "row", mode: "number", value: 10, frames: { "2": 40 },
        }] }),
      }],
    };
    const tg: LiteNodeLike = {
      id: 3,
      type: "WP_Toggles",
      inputs: [{ name: "upstream", link: 200 }],
      outputs: [{ name: "context", links: [300], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_toggles",
        value: JSON.stringify({ version: 1, rows: [{
          id: "r", kind: "toggle", name: "Rain", var: "rain", on: false, pin: false, out: 0, style: "switch",
          value: "in the rain", visible: true, frames: { "1": true },
        }] }),
      }],
    };
    const pov = ctxWriting(4, "Other", "unused", 300);
    const g = chain([loop, sl, tg, pov], {
      100: { origin_id: 1, target_id: 2 },
      200: { origin_id: 2, target_id: 3 },
      300: { origin_id: 3, target_id: 4 },
    });
    const at = (f: number) => collectUpstreamResolvedAtFrame(g, pov, f);
    expect([0, 1, 2, 3].map((f) => at(f).width)).toEqual(["10", "10", "40", "10"]);
    expect([0, 1, 2].map((f) => at(f).rain)).toEqual(["", "in the rain", ""]);
    // The server preview gets the frame's values too.
    const steps = collectUpstreamChain(g, pov, { modelSteps: true, frame: 2 });
    expect(JSON.stringify(steps)).toContain('"value":"40"');
    expect(JSON.stringify(collectUpstreamChain(g, pov, { modelSteps: true, frame: 0 }))).not.toContain('"value":"40"');
  });
});

describe("resolveUpstreamLoopSeed", () => {
  function loopNode(seed: number, count: number, cfg: object): LiteNodeLike {
    return {
      id: 1,
      type: "WP_ContextLoop",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [
        { name: "seed", value: seed },
        { name: "count", value: count },
        { name: "wp_context_loop_config", value: JSON.stringify(cfg) },
      ],
    } as LiteNodeLike;
  }
  function mkGraph(loop: LiteNodeLike, ctx: LiteNodeLike): LiteGraphLike {
    return {
      _nodes: [loop, ctx],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: loop, 2: ctx } as Record<number, LiteNodeLike>)[id] ?? null,
    };
  }

  it("reads the Loop's NUMERIC seed + count (regression: widgetValue is string-only)", () => {
    const loop = loopNode(175588593219397, 4, { override_seed: true, strategy: "hash_index", seed_locks: {} });
    const ctx = fakeContextNode(2, [], 100);
    expect(resolveUpstreamLoopSeed(mkGraph(loop, ctx), ctx)).toEqual({
      overrideSeed: true,
      baseSeed: 175588593219397,
      count: 4,
      strategy: "hash_index",
      seedLocks: {},
    });
  });

  it("returns null when no Loop is upstream", () => {
    const ctx = fakeContextNode(2, [], undefined);
    const graph: LiteGraphLike = { _nodes: [ctx], links: {}, getNodeById: () => null };
    expect(resolveUpstreamLoopSeed(graph, ctx)).toBeNull();
  });

  it("carries override_seed=false + the Loop's per-iteration seed_locks", () => {
    const loop = loopNode(10, 3, { override_seed: false, strategy: "sequential", seed_locks: { "1": 999 } });
    const ctx = fakeContextNode(2, [], 100);
    const got = resolveUpstreamLoopSeed(mkGraph(loop, ctx), ctx);
    expect(got?.overrideSeed).toBe(false);
    expect(got?.strategy).toBe("sequential");
    expect(got?.seedLocks).toEqual({ "1": 999 });
  });
});

describe("collectUpstreamVariables", () => {
  it("returns the upstream chain's writes only — never the starting node's own", () => {
    const a = fakeContextNode(1, ["style"]);
    const b = fakeContextNode(2, ["mood"], 100);
    const graph: LiteGraphLike = {
      _nodes: [a, b],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: a, 2: b } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    // From b's POV: only "style" comes from upstream; b's own "mood" is not included.
    expect(collectUpstreamVariables(graph, b)).toEqual(["style"]);
  });

  it("returns empty when no upstream link, regardless of own writes", () => {
    const a = fakeContextNode(1, ["style"]);
    const graph: LiteGraphLike = { _nodes: [a], links: {}, getNodeById: () => null };
    expect(collectUpstreamVariables(graph, a)).toEqual([]);
  });

  it("walks via assembler's `context` input too — any PIPELINE_CONTEXT slot works", () => {
    const ctx = fakeContextNode(1, ["style", "subject"]);
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      // Note: input is named "context", not "upstream".
      inputs: [{ name: "context", link: 300 }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 300: { id: 300, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectUpstreamVariables(graph, asm).sort()).toEqual(["style", "subject"]);
  });
});

describe("collectUpstreamWildcardUuids", () => {
  // Wildcards in upstream Contexts must be discoverable so the
  // constraint scanner can validate references against them.
  function fakeWildcardContext(id: number, wildcardUuids: string[], upstreamLink?: number): LiteNodeLike {
    return {
      id,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: upstreamLink ?? null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: wildcardUuids.map((u) => ({
            id: u, type: "wildcard", enabled: true, meta: { name: "" },
            entries: [],
            payload: { var_binding: "x", options: [{ id: "o1", value: "x", weight: 1 }] },
          })),
        }),
      }],
    };
  }

  it("returns wildcard uuids from each upstream Context", () => {
    const a = fakeWildcardContext(1, ["aaaa1111", "aaaa2222"]);
    const b = fakeWildcardContext(2, ["bbbb1111"], 100);
    const graph: LiteGraphLike = {
      _nodes: [a, b],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: a, 2: b } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectUpstreamWildcardUuids(graph, b).sort()).toEqual(["aaaa1111", "aaaa2222"]);
  });

  it("excludes wildcards from muted/bypassed upstream Contexts", () => {
    const a: LiteNodeLike = { ...fakeWildcardContext(1, ["aaaa1111"]), mode: 4 }; // bypassed
    const b = fakeWildcardContext(2, [], 100);
    const graph: LiteGraphLike = {
      _nodes: [a, b],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: a, 2: b } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectUpstreamWildcardUuids(graph, b)).toEqual([]);
  });

  it("returns empty array when no upstream link", () => {
    const a = fakeWildcardContext(1, ["aaaa1111"]);
    const graph: LiteGraphLike = { _nodes: [a], links: {}, getNodeById: () => null };
    expect(collectUpstreamWildcardUuids(graph, a)).toEqual([]);
  });
});

describe("collectDownstreamWildcardUuids", () => {
  // Mirror of upstream walker — needed so the constraint scanner can
  // mark target-in-downstream as the GOOD case and detect
  // source-in-downstream as the BAD direction.
  function fakeWildcardContextWithOutgoing(
    id: number,
    wildcardUuids: string[],
    upstreamLink?: number,
    outgoingLinkIds: number[] = [],
  ): LiteNodeLike {
    return {
      id,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: upstreamLink ?? null }],
      outputs: [{ name: "context", links: outgoingLinkIds, type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: wildcardUuids.map((u) => ({
            id: u, type: "wildcard", enabled: true, meta: { name: "" },
            entries: [],
            payload: { var_binding: "x", options: [{ id: "o1", value: "x", weight: 1 }] },
          })),
        }),
      }],
    };
  }

  it("collects wildcard uuids from each downstream Context", () => {
    // a → b. Walking from a, we should see b's wildcards.
    const a = fakeWildcardContextWithOutgoing(1, [], undefined, [100]);
    const b = fakeWildcardContextWithOutgoing(2, ["bbbb1111", "bbbb2222"], 100);
    const graph: LiteGraphLike = {
      _nodes: [a, b],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: a, 2: b } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectDownstreamWildcardUuids(graph, a).sort()).toEqual(["bbbb1111", "bbbb2222"]);
  });

  it("traverses multi-hop downstream chains", () => {
    // a → b → c. From a, both b's and c's wildcards should surface.
    const a = fakeWildcardContextWithOutgoing(1, [], undefined, [100]);
    const b = fakeWildcardContextWithOutgoing(2, ["bbbb1111"], 100, [200]);
    const c = fakeWildcardContextWithOutgoing(3, ["cccc1111"], 200);
    const graph: LiteGraphLike = {
      _nodes: [a, b, c],
      links: {
        100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 },
        200: { id: 200, origin_id: 2, origin_slot: 0, target_id: 3, target_slot: 0 },
      },
      getNodeById: (id) => ({ 1: a, 2: b, 3: c } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectDownstreamWildcardUuids(graph, a).sort()).toEqual(["bbbb1111", "cccc1111"]);
  });

  it("excludes wildcards from muted/bypassed downstream Contexts", () => {
    const a = fakeWildcardContextWithOutgoing(1, [], undefined, [100]);
    const b: LiteNodeLike = {
      ...fakeWildcardContextWithOutgoing(2, ["bbbb1111"], 100),
      mode: 4,  // bypass
    };
    const graph: LiteGraphLike = {
      _nodes: [a, b],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: a, 2: b } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectDownstreamWildcardUuids(graph, a)).toEqual([]);
  });

  it("returns empty when no downstream link exists", () => {
    const a = fakeWildcardContextWithOutgoing(1, [], undefined, []);
    const graph: LiteGraphLike = { _nodes: [a], links: {}, getNodeById: () => null };
    expect(collectDownstreamWildcardUuids(graph, a)).toEqual([]);
  });
});

describe("collectUpstreamVariables — internal flag is last-write-wins", () => {
  /** One Context node, two fixed_values both binding `name`, with the given
   *  internal flags in order. Mirrors the reported canvas setup. */
  function twoWriters(
    first: { value: string; internal: boolean },
    second: { value: string; internal: boolean },
  ): LiteGraphLike {
    const mod = (uid: string, value: string, internal: boolean) => ({
      id: uid, _uid: uid, type: "fixed_values", enabled: true, meta: { name: uid },
      payload: { values: [{ id: uid + "v", name: "outfit", value }] },
      instance: { internal },
    });
    const ctx: LiteNodeLike = {
      id: 1, type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_modules", value: JSON.stringify({
        version: 1, modules: [mod("aaaaaaaa", first.value, first.internal),
                              mod("bbbbbbbb", second.value, second.internal)] }) }],
    };
    const asm: LiteNodeLike = {
      id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }],
    };
    return {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
  }

  it("REPORTED: a public writer AFTER an internal one makes the var renderable", () => {
    // internal → public. The public override is the last write, so the
    // assembler's PROMPT surface must see `outfit`. Add-only left it hidden
    // forever. (The plain variable list always keeps it; it is the renderable
    // list — the one the assembler's `$var` substitution honours — that must
    // reflect the last writer.)
    const g = twoWriters({ value: "hidden", internal: true },
                         { value: "public", internal: false });
    const asm = g.getNodeById(2)!;
    expect(collectUpstreamRenderableVariables(g, asm)).toContain("outfit");
  });

  it("an internal writer AFTER a public one hides the var from the prompt", () => {
    const g = twoWriters({ value: "public", internal: false },
                         { value: "hidden", internal: true });
    const asm = g.getNodeById(2)!;
    expect(collectUpstreamRenderableVariables(g, asm)).not.toContain("outfit");
  });
});

describe("collectUpstreamVariables — mute/bypass mode", () => {
  function makeChain(modeOnA?: number) {
    // a (writes "style") → b. If `modeOnA` is 2 (mute) or 4 (bypass),
    // a's contributions should be skipped from b's upstream view.
    const a: LiteNodeLike = {
      ...fakeContextNode(1, ["style"]),
      mode: modeOnA,
    };
    const b = fakeContextNode(2, ["mood"], 100);
    const graph: LiteGraphLike = {
      _nodes: [a, b],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: a, 2: b } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    return { a, b, graph };
  }

  it("includes upstream writes when source node is in default mode (0)", () => {
    const { b, graph } = makeChain(0);
    expect(collectUpstreamVariables(graph, b)).toEqual(["style"]);
  });

  it("excludes upstream writes when source node is muted (mode 2)", () => {
    // Muted nodes don't run; their bindings don't surface downstream.
    const { b, graph } = makeChain(2);
    expect(collectUpstreamVariables(graph, b)).toEqual([]);
  });

  it("excludes upstream writes when source node is bypassed (mode 4)", () => {
    // Bypass routes input → output topologically — node itself doesn't
    // contribute. Walker still traverses through it (link is intact)
    // but skips its module bindings.
    const { b, graph } = makeChain(4);
    expect(collectUpstreamVariables(graph, b)).toEqual([]);
  });

  it("includes upstream writes when mode is undefined (legacy nodes)", () => {
    const { b, graph } = makeChain(undefined);
    expect(collectUpstreamVariables(graph, b)).toEqual(["style"]);
  });
});

describe("findRootGraph", () => {
  it("returns the graph itself when it has no id (already root)", () => {
    const root: LiteGraphLike = { _nodes: [], links: {}, getNodeById: () => null };
    expect(findRootGraph(root)).toBe(root);
  });

  it("climbs `_subgraph_node.graph` until it lands on the rootless graph", () => {
    // Layout: root → sub1 → sub2. Each child references its wrapping
    // SubgraphNode via `_subgraph_node`, the wrapping node's `.graph`
    // points at the parent. From sub2 we should hop sub1 → root.
    const root: LiteGraphLike = { _nodes: [], links: {}, getNodeById: () => null };
    const wrapper1: LiteNodeLike = { id: 100, type: "subnode", graph: root };
    const sub1: LiteGraphLike & { _subgraph_node?: LiteNodeLike } = {
      id: "sub1", _nodes: [], links: {}, getNodeById: () => null, _subgraph_node: wrapper1,
    };
    const wrapper2: LiteNodeLike = { id: 200, type: "subnode", graph: sub1 };
    const sub2: LiteGraphLike & { _subgraph_node?: LiteNodeLike } = {
      id: "sub2", _nodes: [], links: {}, getNodeById: () => null, _subgraph_node: wrapper2,
    };
    expect(findRootGraph(sub2)).toBe(root);
    expect(findRootGraph(sub1)).toBe(root);
  });

  it("falls back to the input when a subgraph's parent chain is broken", () => {
    // Orphan subgraph (id set, but no `_subgraph_node` to climb through)
    // should be returned unchanged — a hard cap, not an infinite walk.
    const orphan: LiteGraphLike = {
      id: "orphan", _nodes: [], links: {}, getNodeById: () => null,
    };
    expect(findRootGraph(orphan)).toBe(orphan);
  });

  it("uses `rootGraph` when litegraph gives one (root carries a UUID id there)", () => {
    // Current ComfyUI frontends: the root LGraph has a UUID `id`, every
    // subgraph points at the root through `rootGraph`, and there is no
    // `_subgraph_node`. The id test alone returned the subgraph itself.
    const root: LiteGraphLike & { rootGraph?: LiteGraphLike } = {
      id: "0f1e2d3c-root", _nodes: [], links: {}, getNodeById: () => null,
    };
    root.rootGraph = root;
    const sub: LiteGraphLike & { rootGraph?: LiteGraphLike } = {
      id: "sub-uuid", _nodes: [], links: {}, getNodeById: () => null, rootGraph: root,
    };
    expect(findRootGraph(sub)).toBe(root);
    expect(findRootGraph(root)).toBe(root);
  });
});

describe("findDownstreamAssemblers", () => {
  it("returns assembler ids reachable via PIPELINE_CONTEXT outgoing links", () => {
    const ctx: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      outputs: [{ name: "context", links: [200], type: "PIPELINE_CONTEXT" }],
    };
    const asm: LiteNodeLike = { id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 200 }] };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 200: { id: 200, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(findDownstreamAssemblers(graph, ctx).map((n) => n.id)).toEqual([2]);
  });
});

// ── Subgraph boundary traversal ────────────────────────────────────────
// The chain crosses litegraph subgraph boundaries via two proxy nodes:
//   - SubgraphInputNode  (id = -10) — boundary inside the subgraph that
//     proxies external inputs.
//   - SubgraphOutputNode (id = -20) — boundary inside the subgraph that
//     proxies external outputs.
// We model both shapes here and assert the walk doesn't get stuck on either.

describe("subgraph boundaries with text ids (ComfyUI frontend 1.5x)", () => {
  // Current frontends key nodes and links by strings: the input proxy is
  // "-10", the output proxy "-20". The walkers compared against the numbers
  // and stopped at every subgraph edge.
  const sid = (n: number) => String(n) as unknown as number;

  it("steps OUT through a \"-10\" input proxy", () => {
    const ctx = fakeContextNode(1, ["time"]);
    ctx.id = sid(1);
    ctx.outputs = [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }];
    const innerAsm: LiteNodeLike = { id: sid(2), type: "WP_PromptAssembler", inputs: [{ name: "context", link: 200 }] };
    const subgraph: LiteGraphLike = {
      id: "sg-uuid",
      _nodes: [innerAsm],
      links: { 200: { id: 200, origin_id: sid(-10), origin_slot: 0, target_id: sid(2), target_slot: 0 } },
      getNodeById: (id) => (String(id) === "2" ? innerAsm : null),
      inputNode: { id: sid(-10), slots: [{ name: "upstream", linkIds: [200] }] },
      outputNode: { id: sid(-20), slots: [] },
    };
    innerAsm.graph = subgraph;
    const subNode: LiteNodeLike = {
      id: sid(4), type: "sg-uuid", inputs: [{ name: "upstream", link: 100 }], outputs: [], subgraph, isSubgraphNode: () => true,
    };
    const root: LiteGraphLike & { rootGraph?: LiteGraphLike } = {
      id: "root-uuid",
      _nodes: [ctx, subNode],
      links: { 100: { id: 100, origin_id: sid(1), origin_slot: 0, target_id: sid(4), target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 4: subNode } as Record<string, LiteNodeLike>)[String(id)] ?? null,
    };
    root.rootGraph = root;
    (subgraph as { rootGraph?: LiteGraphLike }).rootGraph = root;
    ctx.graph = root;
    subNode.graph = root;

    expect(findRootGraph(subgraph)).toBe(root);
    expect(collectUpstreamVariables(findRootGraph(subgraph), innerAsm)).toEqual(["time"]);
  });

  it("walks downstream out through a \"-20\" output proxy", () => {
    const innerCtx = fakeContextNode(1, ["hero"]);
    innerCtx.id = sid(1);
    innerCtx.outputs = [{ name: "context", links: [200], type: "PIPELINE_CONTEXT" }];
    const subgraph: LiteGraphLike = {
      id: "sg-uuid",
      _nodes: [innerCtx],
      links: { 200: { id: 200, origin_id: sid(1), origin_slot: 0, target_id: sid(-20), target_slot: 0 } },
      getNodeById: (id) => (String(id) === "1" ? innerCtx : null),
      inputNode: { id: sid(-10), slots: [] },
      outputNode: { id: sid(-20), slots: [{ name: "context", linkIds: [200] }] },
    };
    innerCtx.graph = subgraph;
    const subNode: LiteNodeLike = {
      id: sid(4), type: "sg-uuid", inputs: [],
      outputs: [{ name: "context", links: [300], type: "PIPELINE_CONTEXT" }],
      subgraph, isSubgraphNode: () => true,
    };
    const asm: LiteNodeLike = { id: sid(5), type: "WP_PromptAssembler", inputs: [{ name: "context", link: 300 }] };
    const root: LiteGraphLike = {
      id: "root-uuid",
      _nodes: [subNode, asm],
      links: { 300: { id: 300, origin_id: sid(4), origin_slot: 0, target_id: sid(5), target_slot: 0 } },
      getNodeById: (id) => ({ 4: subNode, 5: asm } as Record<string, LiteNodeLike>)[String(id)] ?? null,
    };
    subNode.graph = root;
    asm.graph = root;

    expect(findDownstreamAssemblers(root, innerCtx).map((n) => String(n.id))).toEqual(["5"]);
    expect(collectUpstreamVariables(root, asm)).toEqual(["hero"]);
  });
});

describe("collectUpstreamVariables across subgraph boundaries", () => {
  it("steps OUT of a subgraph to reach an upstream Context in the parent graph", () => {
    // Layout:
    //   root: ctx(1) ──[100]──▶ subNode(10)
    //   inside subNode.subgraph: -10 ──[200]──▶ asm(2)
    //   subNode's "ctx" input maps by name to the inputNode's "ctx" slot.
    const ctx = fakeContextNode(1, ["style"]);
    ctx.outputs = [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }];

    const innerAsm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 200 }],
    };
    const subgraph: LiteGraphLike = {
      id: "sg-1",
      _nodes: [innerAsm],
      links: { 200: { id: 200, origin_id: -10, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 2: innerAsm } as Record<number, LiteNodeLike>)[id] ?? null,
      inputNode: { id: -10, slots: [{ name: "ctx", linkIds: [200] }] },
      outputNode: { id: -20, slots: [] },
    };
    innerAsm.graph = subgraph;

    const subNode: LiteNodeLike = {
      id: 10,
      type: "Subgraph",
      inputs: [{ name: "ctx", link: 100 }],
      outputs: [{ name: "ctx_out", links: [], type: "PIPELINE_CONTEXT" }],
      subgraph,
      isSubgraphNode: () => true,
    };
    const root: LiteGraphLike = {
      _nodes: [ctx, subNode],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 10, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 10: subNode } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    ctx.graph = root;
    subNode.graph = root;

    expect(collectUpstreamVariables(root, innerAsm)).toEqual(["style"]);
  });

  it("steps INTO a subgraph when the upstream Context lives inside one", () => {
    // Layout:
    //   inside subgraph: ctx(1) ──[200]──▶ -20 (output proxy, slot "ctx_out")
    //   root:            subNode(10) ──[300]──▶ asm(2)
    const innerCtx = fakeContextNode(1, ["style"]);
    innerCtx.outputs = [{ name: "context", links: [200], type: "PIPELINE_CONTEXT" }];

    const subgraph: LiteGraphLike = {
      id: "sg-1",
      _nodes: [innerCtx],
      links: { 200: { id: 200, origin_id: 1, origin_slot: 0, target_id: -20, target_slot: 0 } },
      getNodeById: (id) => ({ 1: innerCtx } as Record<number, LiteNodeLike>)[id] ?? null,
      inputNode: { id: -10, slots: [] },
      outputNode: { id: -20, slots: [{ name: "ctx_out", linkIds: [200] }] },
    };
    innerCtx.graph = subgraph;

    const subNode: LiteNodeLike = {
      id: 10,
      type: "Subgraph",
      inputs: [],
      outputs: [{ name: "ctx_out", links: [300], type: "PIPELINE_CONTEXT" }],
      subgraph,
      isSubgraphNode: () => true,
    };
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 300 }],
    };
    const root: LiteGraphLike = {
      _nodes: [subNode, asm],
      links: { 300: { id: 300, origin_id: 10, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 10: subNode, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    subNode.graph = root;
    asm.graph = root;

    expect(collectUpstreamVariables(root, asm)).toEqual(["style"]);
  });
});

// ── Nested @{uuid} fallback through preview-resolver cache ─────────────
// Backend's `embed-bundle` deliberately doesn't transitively walk nested
// wildcard refs. The frontend preview lazily fetches them via
// preview-resolver and falls back to cache+name when the chain catalog
// lacks them. These tests pre-seed the cache to skip the network path.

function fakeWildcardContextNode(
  id: number,
  modules: Array<{ id: string; binding: string; options: Array<{ value: string }> }>,
  upstreamLink?: number,
): LiteNodeLike {
  return {
    id,
    type: "WP_Context",
    inputs: [{ name: "upstream", link: upstreamLink ?? null }],
    outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
    widgets: [{
      name: "wp_modules",
      value: JSON.stringify({
        version: 1,
        modules: modules.map((m) => ({
          id: m.id,
          type: "wildcard",
          enabled: true,
          meta: { name: "" },
          entries: [],
          payload: { var_binding: m.binding, options: m.options },
        })),
      }),
    }],
  };
}

describe("collectUpstreamResolved axis reads", () => {
  beforeEach(() => _resetForTests());

  /** Build a chain whose combine template reads `$outfit.SHOES`. */
  function axisGraph(template: string) {
    const ctx = fakeWildcardContextNode(1, [
      { id: "aaaaaaaa", binding: "$outfit", options: [{ value: "a white t-shirt" }] },
    ]);
    const mods = JSON.parse(String(ctx.widgets![0].value));
    mods.modules[0].payload.tag_groups = { SHOES: ["sneakers", "heels"], FIT: ["loose"] };
    mods.modules[0].payload.tag_group_kinds = { SHOES: "accepts" };
    mods.modules.push({
      id: "bbbbbbbb", type: "combine", enabled: true, meta: { name: "" }, entries: [],
      payload: { output_var: "scene", template },
    });
    ctx.widgets![0].value = JSON.stringify(mods);
    const asm: LiteNodeLike = {
      id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }],
    };
    return {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id: number) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    } as LiteGraphLike;
  }

  it("REPORTED: an axis read previews as a TAG, not the variable text plus a stranded accessor", () => {
    // Was "a white t-shirt.SHOES" — `$outfit` substituted, `.SHOES` left behind.
    const out = collectUpstreamResolved(axisGraph("wearing $outfit.SHOES"), {
      id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }],
    });
    expect(out.scene).toBe("wearing sneakers");
  });

  it("leaves an unknown accessor verbatim rather than swallowing it", () => {
    // FIT exists but is a classify group, so it is not readable — and BELTS
    // does not exist at all. Consuming either would silently delete text.
    const out = collectUpstreamResolved(axisGraph("wearing $outfit.BELTS"), {
      id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }],
    });
    expect(out.scene).toBe("wearing $outfit.BELTS");
  });

  it("still resolves a plain read", () => {
    const out = collectUpstreamResolved(axisGraph("wearing $outfit"), {
      id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }],
    });
    expect(out.scene).toBe("wearing a white t-shirt");
  });
});

describe("collectUpstreamResolved toggle values", () => {
  it("reads variables and prints $$ as $ in a toggle's value, as the node does", () => {
    const rows = [
      { id: "a", kind: "toggle", name: "Rain", var: "rain", on: true, pin: false, out: 0, style: "switch", value: "rain on a $$5 coat" },
      { id: "b", kind: "toggle", name: "Mail", var: "mail", on: true, pin: false, out: 0, style: "switch", value: "$zed at mail@@home" },
      { id: "c", kind: "toggle", name: "Plain", var: "plain", on: true, pin: false, out: 0, style: "switch", value: "mail@@home" },
      { id: "d", kind: "toggle", name: "Zed", var: "zed", on: true, pin: false, out: 0, style: "switch", value: "$rain, $$1" },
    ];
    const tg: LiteNodeLike = {
      id: 1,
      type: "WP_Toggles",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_toggles", value: JSON.stringify({ version: 1, mode: "any", group_var: "", rows }) }],
    };
    const asm: LiteNodeLike = { id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }] };
    const g = {
      _nodes: [tg, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id: number) => ({ 1: tg, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    } as LiteGraphLike;
    const out = collectUpstreamResolved(g, asm);
    expect(out.rain).toBe("rain on a $5 coat");
    // A value read by another is resolved first, whatever the row order.
    expect(out.zed).toBe("rain on a $5 coat, $1");
    expect(out.mail).toBe("rain on a $5 coat, $1 at mail@home");
    expect(out.plain).toBe("mail@home");
  });
});

describe("collectUpstreamResolved toggle switches", () => {
  it("carries each toggle's switch for $name.bool, whatever words it writes", () => {
    const rows = [
      { id: "a", kind: "toggle", name: "Lantern", var: "lantern", on: false, pin: false, out: 0, style: "switch", value: "holding a lantern", off_value: "with empty hands" },
      { id: "b", kind: "toggle", name: "Note", var: "note", on: true, pin: false, out: 0, style: "switch", value: "lantern on: $lantern.bool" },
    ];
    const tg: LiteNodeLike = {
      id: 1,
      type: "WP_Toggles",
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_toggles", value: JSON.stringify({ version: 1, mode: "any", group_var: "", rows }) }],
    };
    const asm: LiteNodeLike = { id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }] };
    const g = {
      _nodes: [tg, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id: number) => ({ 1: tg, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    } as LiteGraphLike;
    const out = collectUpstreamResolved(g, asm);
    expect(out.lantern).toBe("with empty hands");
    expect(readToggleBools(out)).toEqual({ lantern: false, note: true });
    // Off with an Off value is still false, not "has words, so true".
    expect(out.note).toBe("lantern on: false");
  });
});

describe("collectUpstreamResolved derivation condition groups", () => {
  beforeEach(() => _resetForTests());

  /** `$mood` = calm and `$time` = night upstream, then a derivation whose one
   *  branch tests them with the given condition and writes `$light`. */
  function groupGraph(condition: unknown, time = "night") {
    const ctx = fakeWildcardContextNode(1, [
      { id: "aaaaaaaa", binding: "$mood", options: [{ value: "calm" }] },
      { id: "cccccccc", binding: "$time", options: [{ value: time }] },
    ]);
    const mods = JSON.parse(String(ctx.widgets![0].value));
    mods.modules.push({
      id: "bbbbbbbb", type: "derivation", enabled: true, meta: { name: "" }, entries: [],
      payload: { rules: [{
        id: "r1",
        branches: [{ condition, action: { target_var: "light", mode: "replace", value: "soft" } }],
        else: { action: { target_var: "light", mode: "replace", value: "hard" } },
      }] },
    });
    ctx.widgets![0].value = JSON.stringify(mods);
    const asm: LiteNodeLike = {
      id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }],
    };
    return {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id: number) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    } as LiteGraphLike;
  }
  const asm: LiteNodeLike = { id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }] };
  const mood = { var: "mood", op: "equals", value: "calm" };
  const day = { var: "time", op: "equals", value: "day" };

  it("AND needs every test", () => {
    expect(collectUpstreamResolved(groupGraph({ match: "all", conditions: [mood, day] }), asm).light).toBe("hard");
  });

  it("OR needs any test", () => {
    expect(collectUpstreamResolved(groupGraph({ match: "any", conditions: [mood, day] }), asm).light).toBe("soft");
  });

  it("previews the emptiness ops", () => {
    expect(collectUpstreamResolved(groupGraph({ var: "time", op: "is_not_empty", value: "" }), asm).light).toBe("soft");
    expect(collectUpstreamResolved(groupGraph({ var: "time", op: "is_empty", value: "" }), asm).light).toBe("hard");
  });

  it("previews the NOT-toggled tests (schema v10)", () => {
    expect(collectUpstreamResolved(groupGraph({ var: "time", op: "not_contains", value: "day" }), asm).light).toBe("soft");
    expect(collectUpstreamResolved(groupGraph({ var: "time", op: "not_contains", value: "nig" }), asm).light).toBe("hard");
    expect(collectUpstreamResolved(groupGraph({ var: "time", op: "not_matches", value: "^n" }), asm).light).toBe("hard");
    expect(collectUpstreamResolved(groupGraph({ var: "time", op: "not_matches", value: "(" }), asm).light).toBe("hard");
  });

  it("previews the number tests: is above / is below (schema v13)", () => {
    const light = (op: string, value: string, time: string) =>
      collectUpstreamResolved(groupGraph({ var: "time", op, value }, time), asm).light;
    expect(light("is_above", "0.5", "0.75")).toBe("soft");
    expect(light("is_above", "0.5", "0.5")).toBe("hard");
    expect(light("is_below", "10", "-2")).toBe("soft");
    expect(light("is_below", "0.5", "0.5")).toBe("hard");
    // Text on either side never passes.
    expect(light("is_above", "0.5", "night")).toBe("hard");
    expect(light("is_below", "high", "0.2")).toBe("hard");
    expect(light("is_above", "1e-3", "0.2")).toBe("hard");
  });

  it("an \"Add to negative\" action leaves the variable's value alone", () => {
    const g = groupGraph(mood);
    const ctxNode = g._nodes[0];
    const mods = JSON.parse(String(ctxNode.widgets![0].value));
    mods.modules[2].payload.rules[0].branches[0].action = {
      target_var: "mood", mode: "negative", value: "bright colors",
    };
    ctxNode.widgets![0].value = JSON.stringify(mods);
    const out = collectUpstreamResolved(g, asm);
    expect(out.mood).toBe("calm");
  });
});

describe("collectUpstreamResolved nested @{uuid} fallback", () => {
  beforeEach(() => _resetForTests());

  it("expands chain-catalog miss using preview-resolver cache firstOption", () => {
    _setForTests("fc9af551", { name: "outfit_color", firstOption: "denim" });
    const ctx = fakeWildcardContextNode(1, [
      { id: "aaaaaaaa", binding: "$outfit", options: [{ value: "@{fc9af551} jeans" }] },
    ]);
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 100 }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectUpstreamResolved(graph, asm)).toEqual({ outfit: "denim jeans" });
  });

  it("falls back to `[name]` when cache has only the name (e.g. non-wildcard kind)", () => {
    _setForTests("fc9af551", { name: "outfit_color" });
    const ctx = fakeWildcardContextNode(1, [
      { id: "aaaaaaaa", binding: "$outfit", options: [{ value: "@{fc9af551} jeans" }] },
    ]);
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 100 }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectUpstreamResolved(graph, asm)).toEqual({ outfit: "[outfit_color] jeans" });
  });

  it("recurses through chained external refs (level-1 firstOption contains @{level-2})", () => {
    // Cache pre-seeded with both levels — simulates the state after two
    // polling ticks have settled. Level-1 firstOption references level-2;
    // expandValue must recurse through both.
    _setForTests("aaaaaaaa", { name: "outer", firstOption: "@{bbbbbbbb} suit" });
    _setForTests("bbbbbbbb", { name: "inner", firstOption: "navy" });
    const ctx = fakeWildcardContextNode(1, [
      { id: "00000001", binding: "$outfit", options: [{ value: "@{aaaaaaaa}" }] },
    ]);
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 100 }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectUpstreamResolved(graph, asm)).toEqual({ outfit: "navy suit" });
  });

  it("leaves the raw @{uuid} placeholder when cache is empty (fetch hasn't settled)", () => {
    const ctx = fakeWildcardContextNode(1, [
      { id: "aaaaaaaa", binding: "$outfit", options: [{ value: "@{fc9af551} jeans" }] },
    ]);
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 100 }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectUpstreamResolved(graph, asm)).toEqual({ outfit: "@{fc9af551} jeans" });
  });
});

// ── Combine v2 instance overrides — preview must reflect modal edits ──

describe("collectUpstreamResolved — wildcard instance variable_binding override", () => {
  beforeEach(() => _resetForTests());

  /** A duplicated wildcard keeps `payload.var_binding="mood"` but carries
   *  `instance.variable_binding="mood_2"` (the auto-suffix). The engine
   *  writes ctx["mood_2"]; the static walker MUST mirror that, else the
   *  upstream-resolved map keys by the library name and cross-node shadow
   *  detection misses the renamed twin (the duplicate's "override" badge
   *  goes missing — SP3 QA report). */
  function ctxWithRenamedWildcard(instanceBinding: string | null): {
    asm: LiteNodeLike;
    graph: LiteGraphLike;
  } {
    const inst: Record<string, unknown> = {};
    if (instanceBinding !== null) inst.variable_binding = instanceBinding;
    const ctx: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: [{
            id: "aaaaaaaa",
            _uid: "u-dup",
            type: "wildcard",
            enabled: true,
            meta: { name: "mood dup" },
            entries: [],
            payload: { var_binding: "mood", options: [{ id: "o1", value: "calm" }] },
            ...(Object.keys(inst).length ? { instance: inst } : {}),
          }],
        }),
      }],
    };
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 100 }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    return { asm, graph };
  }

  it("keys the resolved map by instance.variable_binding, not payload.var_binding", () => {
    const { graph, asm } = ctxWithRenamedWildcard("mood_2");
    const resolved = collectUpstreamResolved(graph, asm);
    expect(Object.keys(resolved)).toContain("mood_2");
    expect(Object.keys(resolved)).not.toContain("mood");
    expect(resolved.mood_2).toBe("calm");
  });

  it("falls back to payload.var_binding when no instance override", () => {
    const { graph, asm } = ctxWithRenamedWildcard(null);
    expect(collectUpstreamResolved(graph, asm)).toEqual({ mood: "calm" });
  });
});

describe("collectUpstreamResolved — combine instance overrides", () => {
  beforeEach(() => _resetForTests());

  function ctxWithCombine(opts: {
    template: string;
    output_var: string;
    template_override?: string | null;
    variable_binding?: string | null;
    upstream?: { binding: string; options: Array<{ value: string }> };
  }): { ctx: LiteNodeLike; asm: LiteNodeLike; graph: LiteGraphLike } {
    const upstreamMods = opts.upstream
      ? [{
          id: "src00001",
          type: "wildcard" as const,
          enabled: true,
          meta: { name: "" },
          entries: [],
          payload: { var_binding: opts.upstream.binding, options: opts.upstream.options },
        }]
      : [];
    const combineMod: Record<string, unknown> = {
      id: "cb000001",
      type: "combine",
      enabled: true,
      meta: { name: "" },
      entries: [],
      payload: { template: opts.template, output_var: opts.output_var },
    };
    const inst: Record<string, unknown> = {};
    if (opts.template_override !== undefined) inst.template_override = opts.template_override;
    if (opts.variable_binding !== undefined) inst.variable_binding = opts.variable_binding;
    if (Object.keys(inst).length > 0) combineMod.instance = inst;
    const ctx: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({ version: 1, modules: [...upstreamMods, combineMod] }),
      }],
    };
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 100 }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx, asm],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    return { ctx, asm, graph };
  }

  it("uses payload.template when no instance.template_override set", () => {
    const { graph, asm } = ctxWithCombine({
      template: "lib template",
      output_var: "out",
    });
    expect(collectUpstreamResolved(graph, asm)).toEqual({ out: "lib template" });
  });

  it("honors instance.template_override over payload.template", () => {
    const { graph, asm } = ctxWithCombine({
      template: "lib template",
      output_var: "out",
      template_override: "user override",
    });
    expect(collectUpstreamResolved(graph, asm)).toEqual({ out: "user override" });
  });

  it("honors instance.variable_binding rebinding the output", () => {
    const { graph, asm } = ctxWithCombine({
      template: "x",
      output_var: "lib_out",
      variable_binding: "renamed",
    });
    const result = collectUpstreamResolved(graph, asm);
    expect(result.renamed).toBe("x");
    expect(result.lib_out).toBeUndefined();
  });

  it("expands $vars in template_override against upstream ctx", () => {
    const { graph, asm } = ctxWithCombine({
      template: "lib has $color",
      output_var: "out",
      template_override: "override has $color",
      upstream: { binding: "$color", options: [{ value: "red" }] },
    });
    expect(collectUpstreamResolved(graph, asm)).toEqual({
      color: "red",
      out: "override has red",
    });
  });
});

// ── collectLocalResolvedForModule — sibling visibility for combine
//    modal live preview. Must include siblings in the same node so
//    `$style` resolves when typed into a combine template that lives
//    alongside a wildcard binding `$style`.

describe("collectLocalResolvedForModule", () => {
  beforeEach(() => _resetForTests());

  function singleNode(modules: unknown[]): { ctx: LiteNodeLike; graph: LiteGraphLike } {
    const ctx: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({ version: 1, modules }),
      }],
    };
    const graph: LiteGraphLike = {
      _nodes: [ctx],
      links: {},
      getNodeById: (id) => (id === 1 ? ctx : null),
    };
    return { ctx, graph };
  }

  it("includes sibling wildcard binding when no upstream chain", () => {
    const { ctx, graph } = singleNode([
      {
        id: "wc000001", type: "wildcard", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { var_binding: "$style", options: [{ id: "o1", value: "moody" }] },
      },
      {
        id: "cb000001", type: "combine", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { template: "$style portrait", output_var: "result" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx, "cb000001");
    expect(result.style).toBe("moody");
    // editing module excluded — its own binding doesn't surface
    expect(result.result).toBeUndefined();
  });

  it("prints $$ / @@ in module values as one $ / @, as the engine does", () => {
    const { ctx, graph } = singleNode([
      {
        id: "fv000009", type: "fixed_values", enabled: true, meta: { name: "" }, entries: [],
        payload: { values: [{ id: "v1", name: "price", value: "$$5" }] },
      },
      {
        id: "wc000009", type: "wildcard", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { var_binding: "$tag", options: [{ id: "o1", value: "mail@@home, $$tag" }] },
      },
      {
        id: "cb000009", type: "combine", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { template: "$$$price coin, $$tag, {2$$, $$a|b}", output_var: "line" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx);
    expect(result.price).toBe("$5");
    expect(result.tag).toBe("mail@home, $tag");
    // `$$` then a read of `$price` (already "$5"); a pick stays as written.
    expect(result.line).toBe("$$5 coin, $tag, {2$$, $$a|b}");
  });

  it("match_variable only matches options the node's toggles keep", () => {
    const wc = (enabled: string[]) => ({
      id: "wc000002", type: "wildcard", enabled: true, meta: { name: "" }, entries: [],
      instance: { match_variable: "variant", enabled_options: enabled },
      payload: { var_binding: "model", options: [
        { id: "o1", value: "pony" }, { id: "o2", value: "sdxl" },
        { id: "fb", value: "other", fallback: true },
      ] },
    });
    const fixed = (variant: string) => ({
      id: "fv000001", type: "fixed_values", enabled: true, meta: { name: "" }, entries: [],
      payload: { values: [{ id: "v1", name: "variant", value: variant }] },
    });
    // A toggled-off option doesn't match; a toggled-off fallback isn't used.
    let { ctx, graph } = singleNode([fixed("pony"), wc(["o2"])]);
    expect(collectLocalResolvedForModule(graph, ctx).model).toBe("sdxl");
    ({ ctx, graph } = singleNode([fixed("flux"), wc(["o1", "o2"])]));
    expect(collectLocalResolvedForModule(graph, ctx).model).toBe("pony");
    ({ ctx, graph } = singleNode([fixed("flux"), wc(["o1", "fb"])]));
    expect(collectLocalResolvedForModule(graph, ctx).model).toBe("other");
  });

  it("match_variable matches a ref as the editor shows it, and one level deep", () => {
    const hat = {
      id: "aaaa0001", type: "wildcard", enabled: true, meta: { name: "Hat" }, entries: [],
      payload: { var_binding: "hat", options: [{ id: "h1", value: "beret" }] },
    };
    const places = {
      id: "aaaa0002", type: "wildcard", enabled: true, meta: { name: "Places" }, entries: [],
      payload: { var_binding: "place_pool", options: [{ id: "p1", value: "beach" }, { id: "p2", value: "forest" }] },
    };
    const wc = {
      id: "wc000003", type: "wildcard", enabled: true, meta: { name: "" }, entries: [],
      instance: { match_variable: "want" },
      payload: { var_binding: "look", options: [
        { id: "o1", value: "plain" }, { id: "o2", value: "red @{aaaa0001}" }, { id: "o3", value: "@{aaaa0002}" },
      ] },
    };
    const fixed = (want: string) => ({
      id: "fv000002", type: "fixed_values", enabled: true, meta: { name: "" }, entries: [],
      payload: { values: [{ id: "v1", name: "want", value: want }] },
    });
    let { ctx, graph } = singleNode([hat, places, fixed("Red @Hat"), wc]);
    expect(collectLocalResolvedForModule(graph, ctx).look).toBe("red beret");
    ({ ctx, graph } = singleNode([hat, places, fixed("forest"), wc]));
    expect(collectLocalResolvedForModule(graph, ctx).look).toBe("forest");
  });

  it("excludes the editing module's own binding", () => {
    const { ctx, graph } = singleNode([
      {
        id: "cb000001", type: "combine", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { template: "x", output_var: "self" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx, "cb000001");
    expect(result.self).toBeUndefined();
  });

  it("includes editing module's binding when no excludeId provided", () => {
    const { ctx, graph } = singleNode([
      {
        id: "cb000001", type: "combine", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { template: "x", output_var: "self" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx);
    expect(result.self).toBe("x");
  });

  it("binds a multi-pick wildcard to a joined representative of the first N options (SP2a)", () => {
    const { ctx, graph } = singleNode([
      {
        id: "wc000001", type: "wildcard", enabled: true, meta: { name: "" }, entries: [],
        instance: { pick_min: 2, pick_max: 2, pick_separator: " / " },
        payload: { var_binding: "mood", options: [
          { id: "o1", value: "red" }, { id: "o2", value: "blue" }, { id: "o3", value: "green" },
        ] },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx);
    // Static preview isn't seed-faithful — bind a STRUCTURED ListVar of the
    // first N options so downstream `.K` can index it (runtime rolls a seeded
    // N via the engine; the API preview shows the real roll).
    expect(result.mood).toEqual({ items: ["red", "blue"], sep: " / " });
  });

  it("multi-pick representative mirrors the engine pool — drops null + filtered options (SP2a)", () => {
    const { ctx, graph } = singleNode([
      {
        id: "wc000001", type: "wildcard", enabled: true, meta: { name: "" }, entries: [],
        instance: { pick_min: 1, pick_max: 3, pick_separator: ", ", category_filter: "warm" },
        payload: { var_binding: "mood", options: [
          { id: "n", value: "", is_null: true, sub_categories: [] },
          { id: "a", value: "serene", sub_categories: ["warm"] },
          { id: "b", value: "sleepy", sub_categories: ["cold"] },
          { id: "c", value: "fierce", sub_categories: ["warm"] },
        ] },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx);
    // Pool after the engine filter: null dropped, only "warm" survives
    // (serene + fierce; sleepy is cold) — NOT the raw first-N (which leaked
    // the null's "" leading comma + the filtered-out sleepy).
    expect(result.mood).toEqual({ items: ["serene", "fierce"], sep: ", " });
  });

  it("a combine $mood.0 indexes the first picked item, not the whole list (SP2a)", () => {
    const { ctx, graph } = singleNode([
      {
        id: "wc000001", type: "wildcard", enabled: true, meta: { name: "" }, entries: [],
        instance: { pick_min: 1, pick_max: 3, pick_separator: ", " },
        payload: { var_binding: "mood", options: [
          { id: "a", value: "serene", sub_categories: [] },
          { id: "b", value: "sleepy", sub_categories: [] },
          { id: "c", value: "fierce", sub_categories: [] },
        ] },
      },
      {
        id: "cb000001", type: "combine", enabled: true, meta: { name: "" }, entries: [],
        payload: { template: "$mood.0 + $mood", output_var: "scene" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx);
    // mood = ListVar([serene, sleepy, fierce]). `$mood.0` -> "serene" (first
    // item); bare `$mood` -> the joined list. Previously `$mood.0` wrongly
    // showed the whole joined list (the bug the user reported).
    expect(result.scene).toBe("serene + serene, sleepy, fierce");
  });

  it("resolves a $style.0 accessor in a combine template without leaking the .K literal (SP2a)", () => {
    const { ctx, graph } = singleNode([
      {
        id: "wc000001", type: "wildcard", enabled: true, meta: { name: "" }, entries: [],
        payload: { var_binding: "$style", options: [{ id: "o1", value: "moody" }] },
      },
      {
        id: "cb000001", type: "combine", enabled: true, meta: { name: "" }, entries: [],
        payload: { template: "$style.0 portrait", output_var: "result" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx);
    // `$style.0` against a plain-string ctx value resolves to the value (a
    // string acts as a 1-element list); the literal ".0" must NOT survive.
    expect(result.result).toBe("moody portrait");
  });

  it("respects sibling fixed_values bindings", () => {
    const { ctx, graph } = singleNode([
      {
        id: "fv000001", type: "fixed_values", enabled: true,
        meta: { name: "" }, entries: [],
        payload: {
          values: [
            { id: "v1", name: "preset", value: "default" },
          ],
        },
      },
      {
        id: "cb000001", type: "combine", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { template: "use $preset", output_var: "out" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx, "cb000001");
    expect(result.preset).toBe("default");
  });

  it("skips disabled siblings", () => {
    const { ctx, graph } = singleNode([
      {
        id: "wc000001", type: "wildcard", enabled: false,
        meta: { name: "" }, entries: [],
        payload: { var_binding: "$style", options: [{ id: "o1", value: "moody" }] },
      },
      {
        id: "cb000001", type: "combine", enabled: true,
        meta: { name: "" }, entries: [],
        payload: { template: "$style", output_var: "out" },
      },
    ]);
    const result = collectLocalResolvedForModule(graph, ctx, "cb000001");
    expect(result.style).toBeUndefined();
  });
});

describe("hasUpstreamLoopOverridingSeed", () => {
  // Helper — fakes a WP_ContextLoop with the given override_seed flag
  // baked into its widget config. Output slot 0 is the PIPELINE_CONTEXT
  // (loop's first output, matches the real Loop node schema).
  function fakeLoopNode(id: number, overrideSeed: boolean): LiteNodeLike {
    return {
      id,
      type: "WP_ContextLoop",
      inputs: [],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_context_loop_config",
        value: JSON.stringify({ override_seed: overrideSeed }),
      }],
    };
  }

  it("returns true when upstream Loop has override_seed=true", () => {
    const loop = fakeLoopNode(1, true);
    const ctx = fakeContextNode(2, [], 100);
    const graph: LiteGraphLike = {
      _nodes: [loop, ctx],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: loop, 2: ctx } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(hasUpstreamLoopOverridingSeed(graph, ctx)).toBe(true);
  });

  it("returns false when upstream Loop has override_seed=false", () => {
    const loop = fakeLoopNode(1, false);
    const ctx = fakeContextNode(2, [], 100);
    const graph: LiteGraphLike = {
      _nodes: [loop, ctx],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: loop, 2: ctx } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(hasUpstreamLoopOverridingSeed(graph, ctx)).toBe(false);
  });

  it("returns false when no upstream Loop exists", () => {
    // Standalone Context — no upstream link at all.
    const ctx = fakeContextNode(1, []);
    const graph: LiteGraphLike = {
      _nodes: [ctx],
      links: {},
      getNodeById: () => null,
    };
    expect(hasUpstreamLoopOverridingSeed(graph, ctx)).toBe(false);
  });

  it("finds Loop through intermediate WP_Context nodes", () => {
    // Loop → Context A → Context B. Walker must climb past A to find
    // the Loop at the head.
    const loop = fakeLoopNode(1, true);
    const ctxA = fakeContextNode(2, ["x"], 100);
    const ctxB = fakeContextNode(3, ["y"], 101);
    const graph: LiteGraphLike = {
      _nodes: [loop, ctxA, ctxB],
      links: {
        100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 },
        101: { id: 101, origin_id: 2, origin_slot: 0, target_id: 3, target_slot: 0 },
      },
      getNodeById: (id) =>
        ({ 1: loop, 2: ctxA, 3: ctxB } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(hasUpstreamLoopOverridingSeed(graph, ctxB)).toBe(true);
  });

  it("treats malformed widget config as override off", () => {
    // Loop with non-JSON widget value — defensive: don't crash, treat
    // as "no override". Mirrors the parser-recovery story everywhere
    // else in the codebase.
    const loop: LiteNodeLike = {
      id: 1,
      type: "WP_ContextLoop",
      inputs: [],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_context_loop_config", value: "not json" }],
    };
    const ctx = fakeContextNode(2, [], 100);
    const graph: LiteGraphLike = {
      _nodes: [loop, ctx],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: loop, 2: ctx } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(hasUpstreamLoopOverridingSeed(graph, ctx)).toBe(false);
  });

  it("ignores Loops that are muted (mode 2)", () => {
    // A muted Loop's modules don't run, so its override shouldn't
    // grey out the downstream Context's seed widget. Matches the
    // canvas runtime which skips muted nodes entirely.
    const loop = fakeLoopNode(1, true);
    loop.mode = 2; // MUTE
    const ctx = fakeContextNode(2, [], 100);
    const graph: LiteGraphLike = {
      _nodes: [loop, ctx],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: loop, 2: ctx } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(hasUpstreamLoopOverridingSeed(graph, ctx)).toBe(false);
  });
});

describe("collectDownstreamNestedReachUuids — derivation carrier", () => {
  /** Fake a WP_Context node that carries a single derivation module whose
   *  branch action.value contains an @{uuid} nested ref. */
  function fakeDerivContextNode(
    id: number,
    refUuid: string,
    upstreamLink?: number,
    outgoingLinkIds: number[] = [],
  ): LiteNodeLike {
    return {
      id,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: upstreamLink ?? null }],
      outputs: [{ name: "context", links: outgoingLinkIds, type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: [{
            id: "d1aaaaaa",
            type: "derivation",
            enabled: true,
            meta: { name: "" },
            entries: [],
            payload: {
              rules: [{
                id: "r1",
                branches: [{ action: { value: `@{${refUuid}}` } }],
              }],
            },
          }],
        }),
      }],
    };
  }

  it("includes @{uuid} refs from derivation branch action values in downstream nodes", () => {
    const TARGET = "aabbccdd";
    const root: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [100], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_modules", value: JSON.stringify({ version: 1, modules: [] }) }],
    };
    const downstream = fakeDerivContextNode(2, TARGET, 100);
    const graph: LiteGraphLike = {
      _nodes: [root, downstream],
      links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
      getNodeById: (id) => ({ 1: root, 2: downstream } as Record<number, LiteNodeLike>)[id] ?? null,
    };
    expect(collectDownstreamNestedReachUuids(graph, root)).toContain(TARGET);
  });
});

describe("findWildcardHomesElsewhere", () => {
  // A `@{}` ref only sees its OWN node's modules plus the library — a catalog
  // is rebuilt per node and never crosses the socket. So a pool moved one node
  // away silently stops being used, which reads as a bug unless the UI says
  // so. This walker finds the node the user is probably looking at.
  function ctxWith(id: number, uuids: string[]): LiteNodeLike {
    return {
      id,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: uuids.map((u) => ({
            id: u, type: "wildcard", enabled: true, meta: { name: "" },
            entries: [], payload: { var_binding: "x", options: [] },
          })),
        }),
      }],
    };
  }
  const graphOf = (nodes: LiteNodeLike[]): LiteGraphLike => ({
    _nodes: nodes,
    links: {},
    getNodeById: (id) => nodes.find((n) => n.id === id) ?? null,
  });

  it("finds a node holding the uuid, and labels it", () => {
    const self = ctxWith(1, []);
    const other = ctxWith(2, ["aaaa1111"]);
    const homes = findWildcardHomesElsewhere(graphOf([self, other]), self, "aaaa1111");
    expect(homes).toHaveLength(1);
    expect(homes[0]).toMatch(/^[a-z]+-[a-z]+$/); // codename shape
  });

  it("EXCLUDES the node asking, whose own modules ARE the ref pool", () => {
    const self = ctxWith(1, ["aaaa1111"]);
    expect(findWildcardHomesElsewhere(graphOf([self]), self, "aaaa1111")).toEqual([]);
  });

  it("reports every holder when several nodes carry the same uuid", () => {
    const self = ctxWith(1, []);
    const a = ctxWith(2, ["aaaa1111"]);
    const b = ctxWith(3, ["aaaa1111"]);
    expect(findWildcardHomesElsewhere(graphOf([self, a, b]), self, "aaaa1111")).toHaveLength(2);
  });

  it("returns nothing when no other node holds it", () => {
    const self = ctxWith(1, []);
    const other = ctxWith(2, ["bbbb2222"]);
    expect(findWildcardHomesElsewhere(graphOf([self, other]), self, "aaaa1111")).toEqual([]);
  });

  it("ignores non-Context nodes and an empty uuid", () => {
    const self = ctxWith(1, []);
    const asm: LiteNodeLike = { id: 2, type: "WP_PromptAssembler", inputs: [], outputs: [] };
    expect(findWildcardHomesElsewhere(graphOf([self, asm]), self, "")).toEqual([]);
  });
});

/**
 * These walkers run inside `onConnectionsChange` (see `extension/reactive.ts`),
 * so a throw does not degrade to an empty preview — it escapes into litegraph's
 * connection handling and one malformed module breaks canvas interaction for
 * the whole graph. Both shapes below are things a real library payload can be:
 * `entries` is a widget-side mirror that only exists once a module has been
 * edited inline, so a row installed straight from the library has `payload`
 * and nothing else.
 */
describe("collectUpstreamResolved — malformed fixed_values rows", () => {
  /** A fixed_values module with whatever `entries` the caller wants (or none). */
  function fixedValuesGraph(module: Record<string, unknown>): {
    graph: LiteGraphLike;
    asm: LiteNodeLike;
  } {
    const ctx: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{ name: "wp_modules", value: JSON.stringify({ version: 1, modules: [module] }) }],
    };
    const asm: LiteNodeLike = {
      id: 2,
      type: "WP_PromptAssembler",
      inputs: [{ name: "context", link: 100 }],
    };
    return {
      asm,
      graph: {
        _nodes: [ctx, asm],
        links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
        getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
      },
    };
  }

  const payload = {
    values: [
      { id: "v1", name: "style", value: "cinematic" },
      { id: "v2", name: "mood", value: "brooding" },
    ],
  };

  it("resolves from payload.values when the module has no `entries` key at all", () => {
    const { graph, asm } = fixedValuesGraph({
      id: "aa11bb22", type: "fixed_values", enabled: true, meta: { name: "looks" }, payload,
    });
    expect(collectUpstreamResolved(graph, asm)).toEqual({ style: "cinematic", mood: "brooding" });
  });

  it("skips an entry with no variable_name instead of throwing", () => {
    const { graph, asm } = fixedValuesGraph({
      id: "aa11bb22", type: "fixed_values", enabled: true, meta: { name: "looks" },
      entries: [{ value: "orphaned" }, { variable_name: "$style", value: "noir" }],
      payload: { values: [] },
    });
    expect(collectUpstreamResolved(graph, asm)).toEqual({ style: "noir" });
  });

  it("tolerates `entries` being a non-array", () => {
    const { graph, asm } = fixedValuesGraph({
      id: "aa11bb22", type: "fixed_values", enabled: true, meta: { name: "looks" },
      entries: null, payload,
    });
    expect(collectUpstreamResolved(graph, asm)).toEqual({ style: "cinematic", mood: "brooding" });
  });
});

/**
 * WP_PromptAssembler runs `strip_internals` over the render context before
 * resolving, so a `$var` naming a variable the user flagged internal
 * substitutes to nothing. The flagged names still cross the socket — Combine
 * and Derivation downstream read them — so the plain variable list keeps
 * them, and only the PROMPT surface filters. Before this split the
 * assembler's `$` autocomplete offered `$iteration` and the `*_bool` toggles,
 * which outnumbered the usable names.
 */
describe("collectUpstreamRenderableVariables", () => {
  /** A Context node with one plain fixed_values module and one flagged
   *  `instance.internal`. */
  function graphWithInternalModule(): { graph: LiteGraphLike; asm: LiteNodeLike } {
    const ctx: LiteNodeLike = {
      id: 1,
      type: "WP_Context",
      inputs: [{ name: "upstream", link: null }],
      outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
      widgets: [{
        name: "wp_modules",
        value: JSON.stringify({
          version: 1,
          modules: [
            {
              id: "aa11bb22", type: "fixed_values", enabled: true, meta: { name: "looks" },
              entries: [], payload: { values: [{ id: "v1", name: "style", value: "cinematic" }] },
            },
            {
              id: "cc33dd44", type: "fixed_values", enabled: true, meta: { name: "toggles" },
              entries: [], instance: { internal: true },
              payload: { values: [{ id: "v2", name: "style_bool", value: "1" }] },
            },
          ],
        }),
      }],
    };
    const asm: LiteNodeLike = {
      id: 2, type: "WP_PromptAssembler", inputs: [{ name: "context", link: 100 }],
    };
    return {
      asm,
      graph: {
        _nodes: [ctx, asm],
        links: { 100: { id: 100, origin_id: 1, origin_slot: 0, target_id: 2, target_slot: 0 } },
        getNodeById: (id) => ({ 1: ctx, 2: asm } as Record<number, LiteNodeLike>)[id] ?? null,
      },
    };
  }

  it("drops internal-flagged names that the prompt would never substitute", () => {
    const { graph, asm } = graphWithInternalModule();
    expect(collectUpstreamRenderableVariables(graph, asm)).toEqual(["style"]);
  });

  it("keeps them in the plain variable list, which other surfaces still need", () => {
    const { graph, asm } = graphWithInternalModule();
    expect(collectUpstreamVariables(graph, asm).sort()).toEqual(["style", "style_bool"]);
  });

  it("names the internal keys from the flag blob", () => {
    const { graph, asm } = graphWithInternalModule();
    expect([...internalVarNames(collectUpstreamResolved(graph, asm))]).toEqual(["style_bool"]);
  });

  it("treats a malformed flag blob as no internals rather than throwing", () => {
    // The blob crosses the socket as an ordinary string value, so nothing
    // guarantees it parses. A broken map should cost a mis-styled chip, not
    // an exception inside a connection-change handler.
    expect([...internalVarNames({ __wp_internal_flags__: "{not json" })]).toEqual([]);
    expect([...internalVarNames({})]).toEqual([]);
  });
});

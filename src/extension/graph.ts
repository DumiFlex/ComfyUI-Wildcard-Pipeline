import {
  buildBundleEnabledMap,
  isModuleEffectivelyEnabled,
  parseWidgetJson,
  type ContextWidgetValue,
} from "../widgets/_shared";
import { applyVarAccessor, varAccessorParts, type ResolvedValue } from "../widgets/richTokenize";
import { workOutMath } from "./math-text";
import { templatePieces, templateVarReads, unescapeTemplate } from "./template-pieces";
import { bindFilterForRun } from "@/manager/parsing/subcatFilter";
// probability.ts is a pure (no-Vue) module despite its path — reused here so
// the static multi-pick representative mirrors the engine pool exactly.
import {
  isEnabled,
  type InstanceLike,
  type WildcardOption,
} from "../components/context/editors/wildcard/probability";
import {
  ensure as ensurePreviewLookup,
  lookup as previewLookup,
  cacheVersion as previewCacheVersion,
} from "./preview-resolver";
import { assignCodenames, baseCodename } from "./node-codename";
import { SLIDER_NODE, isSliderNode, SLIDER_NUMS_KEY, nodeSlidersConfig, resolveSliders, sliderNums, slidersPreviewModules, staticSliderInternals, staticSliderNegatives, staticSliderValues } from "./sliders";
import { TOGGLES_NODE, TOGGLE_BOOLS_KEY, nodeTogglesConfig, resolveToggles, staticToggleInternals, toggleBools, staticToggleNegatives, staticToggleValues, togglesPreviewModules, type TogglesConfig } from "./toggles";
import { MODEL_INFO_NODE, MODEL_VARS, internalModelVars, modelInfoPreviewModules, staticModelValues } from "./model-info";
import { clauseActions, derivationTargets, evalConditionTree, isNegativeMode, keptTargets } from "./derivation-conditions";
import { applySeedLocks, deriveLoopSeeds, effectiveChainSeed, maskSeed, orderPosition, type SeedStrategy } from "../components/shared/seed-derive";
import { SEED_FROM_LOOP, SEED_FROM_OWN, nameKey, parseSeedsConfig, rowOrder, rowSeed, seedFromRow, seedRows } from "./seeds";
import { effectiveEnabled, withFrameInstance } from "../components/context/frame-overrides";
import { inputLinkId, outputLinkIds } from "./slot-links";
import { frameTextsJoined } from "./assembler-frames";
// Re-exported for `main.ts`, which reads graph helpers off the lazy module.
export { withFrameTexts } from "./assembler-frames";

// ── Subgraph boundary primer ────────────────────────────────────────────
// ComfyUI subgraphs are nested LGraph instances attached to a parent node
// via `node.subgraph`. They have boundary proxy nodes:
//   - SubgraphInputNode  (id = -10) — sits inside the subgraph; inner nodes
//     wire INPUTs from it. Each slot maps by name to the parent SubgraphNode's
//     external input slot.
//   - SubgraphOutputNode (id = -20) — sits inside the subgraph; inner nodes
//     wire OUTPUTs into it. Each slot maps by name to the parent SubgraphNode's
//     external output slot.
//   - The IO nodes are NOT in `subgraph._nodes` — only on `subgraph.inputNode`
//     / `subgraph.outputNode`. Inner links can still reference them by id.
// To traverse the PIPELINE_CONTEXT chain across boundaries we transparently
// "step in" through SubgraphOutputNode and "step out" through SubgraphInputNode.

const SUBGRAPH_INPUT_NODE_ID = -10;
const SUBGRAPH_OUTPUT_NODE_ID = -20;

/** Node and link ids are numbers in older litegraph and strings ("-10",
 *  "4") in current ComfyUI frontends (1.5x), so `=== -10` never matched
 *  there and every walk stopped at a subgraph's edge. */
function isNodeId(id: unknown, want: number): boolean {
  return id === want || (typeof id === "string" && id !== "" && Number(id) === want);
}
const BOUNDARY_RECURSION_LIMIT = 32;

export interface LiteLink {
  id: number;
  origin_id: number;
  origin_slot: number;
  target_id: number;
  target_slot: number;
}

export interface SubgraphIOSlot {
  name: string;
  type?: string;
  /** Inner-graph link ids touching this slot. */
  linkIds?: number[];
}

export interface SubgraphIONode {
  id: number;
  slots: SubgraphIOSlot[];
}

export interface LiteNodeLike {
  id: number;
  type: string;
  inputs?: { name: string; link: number | null; type?: string }[];
  outputs?: { name: string; links?: number[] | null; type?: string }[];
  widgets?: { name: string; value: unknown }[];
  /** Inner LGraph for SubgraphNodes. Mirrors `node.subgraph` from litegraph. */
  subgraph?: LiteGraphLike;
  /** Litegraph SubgraphNode marker. Also detected via `subgraph != null`. */
  isSubgraphNode?(): boolean;
  /** Containing LGraph — set by litegraph on every node that's been added. */
  graph?: LiteGraphLike;
  /** Litegraph execution mode. 0 = ALWAYS (default), 1 = ON_EVENT,
   *  2 = NEVER (mute), 3 = ON_TRIGGER, 4 = BYPASS. Modes 2/3/4 skip
   *  the node at runtime; the walker mirrors that by ignoring their
   *  module contributions when building the upstream-vars set. */
  mode?: number;
  /** User-set node title. Litegraph sets this on every node; WP_Context
   *  identifies itself by codename instead, but the Injector and Loop have no
   *  codename scheme, so their title is the only human name available. */
  title?: string;
}

/** Modes that mean "this node does not contribute its module bindings
 *  at runtime" — `NEVER` (mute) and `BYPASS`. ON_TRIGGER (3) is
 *  technically also non-default but unused for WP_Context in practice;
 *  skip-list is intentionally narrow. */
const SKIP_MODES = new Set<number>([2, 4]);
function isSkippedMode(node: LiteNodeLike): boolean {
  return typeof node.mode === "number" && SKIP_MODES.has(node.mode);
}

/**
 * Litegraph LGraph surface we touch. Both root and subgraph instances satisfy
 * this. `id` is undefined on the root graph and a UUID on subgraphs.
 */
export interface LiteGraphLike {
  id?: string;
  _nodes: LiteNodeLike[];
  /** In current litegraph this is a Proxy over a Map; bracket access works. */
  links: Record<number, LiteLink>;
  getNodeById(id: number): LiteNodeLike | null;
  /** Boundary IO nodes — only populated on subgraph LGraphs. */
  inputNode?: SubgraphIONode;
  outputNode?: SubgraphIONode;
}

/* ── parsed-widget cache ────────────────────────────────────────────────
 *
 * The walkers below are called from `reactiveFromGraph`'s 400ms poll, and a
 * single WP_Context node installs TEN of those polls. Each walk re-reads the
 * node's `wp_modules` widget and re-parses it from scratch — and on a real
 * workflow that string is ~294 KB, so the parse costs MORE than the traversal
 * it feeds (measured: `JSON.parse` 4.64 ms/call against 4.02 ms for the whole
 * of `collectUpstreamProducers`). Ten pollers on one node parse the identical
 * string ten times every cycle; five nodes made that ~21% of a core.
 *
 * Keyed on the raw string, so it self-invalidates: edit the widget and the key
 * changes. Bounded, because every keystroke in an editor mints a new string
 * and an unbounded map would retain every intermediate state of a 294 KB
 * document.
 *
 * SAFETY: callers must treat the result as read-only — they now share one
 * object instead of each getting a private copy. Every consumer here is a
 * read-only walker, and `graph.parse-cache.test.ts` proves it by freezing what
 * the cache hands out and running each walker against it. That is also why the
 * cache is module-private rather than folded into `parseWidgetJson`, whose
 * other callers (ContextWidget) DO mutate what they get back.
 */
const PARSE_CACHE_MAX = 24;
const parseCache = new Map<string, unknown>();

/** Deep-freeze, used only to enforce the read-only contract in tests. */
function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value as Record<string, unknown>)) deepFreeze(v);
  }
  return value;
}

/** Set by the test suite to assert the walkers never write to parsed data. */
let freezeParsed = false;
/** @internal test hook */
export function _setParseCacheFreezeForTests(on: boolean): void {
  freezeParsed = on;
  parseCache.clear();
  nodeParse = new WeakMap();
}

/** @internal test hook */
export function _clearParseCacheForTests(): void {
  parseCache.clear();
  nodeParse = new WeakMap();
}

/**
 * `parseWidgetJson`, memoised on the raw string. Read-only callers only.
 */
export function parseWidgetJsonCached<T>(raw: string, fallback: T): T {
  return parseCached(raw, fallback);
}

/** Last parse per node + widget name. The string-keyed cache above is a
 *  FIFO of 24, so a graph with more distinct Context bodies than that cycled
 *  every entry out between two reads of the same node and re-parsed all of
 *  them on every poll. This slot holds exactly one parse per live widget and
 *  goes with its node. */
let nodeParse = new WeakMap<object, Map<string, { raw: string; parsed: unknown }>>();

/** The parsed JSON of `node`'s widget `name`, cached on the node. Read-only. */
export function parseNodeWidget<T>(node: LiteNodeLike, name: string, fallback: T): T {
  const raw = widgetValue(node, name);
  if (!raw) return fallback;
  let byName = nodeParse.get(node);
  const hit = byName?.get(name);
  if (hit && hit.raw === raw) return hit.parsed as T;
  const parsed = parseCached(raw, fallback);
  if (parsed === fallback) return parsed;
  if (!byName) {
    byName = new Map();
    nodeParse.set(node, byName);
  }
  byName.set(name, { raw, parsed });
  return parsed;
}

function parseCached<T>(raw: string, fallback: T): T {
  if (!raw) return fallback;
  const hit = parseCache.get(raw);
  if (hit !== undefined) return hit as T;
  const parsed = parseWidgetJson<T>(raw, fallback);
  // Never cache the fallback: it is a caller-owned object, and a miss is cheap.
  if (parsed === fallback) return parsed;
  const stored = freezeParsed ? deepFreeze(parsed) : parsed;
  // Cheap FIFO bound — insertion order is Map's iteration order.
  if (parseCache.size >= PARSE_CACHE_MAX) {
    const oldest = parseCache.keys().next().value;
    if (oldest !== undefined) parseCache.delete(oldest);
  }
  parseCache.set(raw, stored);
  return stored as T;
}

function widgetValue(node: LiteNodeLike, name: string): string {
  const w = node.widgets?.find((x) => x.name === name);
  return typeof w?.value === "string" ? w.value : "";
}

/** A Context Loop whose `values` text input is wired writes
 *  `$<iteration_var_name>_value` (its line for the frame) too. */
function loopValuesWired(node: LiteNodeLike): boolean {
  return inputLinkId(node.inputs?.find((i) => i.name === "values")) != null;
}

/** Numeric widget read — `widgetValue` is string-only (returns "" for Int /
 *  Float / combo widgets), so a numeric widget like the Loop's `seed`/`count`
 *  must be read here. Coerces the raw value; NaN when absent/unparseable. */
function widgetNumber(node: LiteNodeLike, name: string): number {
  const w = node.widgets?.find((x) => x.name === name);
  return typeof w?.value === "number" ? w.value : Number(w?.value);
}


/** A Context's seed as the run will see it: its own `seed` widget, or, when
 *  the seed input is wired (an Int / seed node feeding several Contexts),
 *  the number widget of the node at the other end. NaN when unreadable. */
function contextSeed(node: LiteNodeLike, graph: LiteGraphLike): number {
  const slot = node.inputs?.find((x) => x.name === "seed");
  const linkId = inputLinkId(slot);
  if (linkId != null) {
    const link = graph.links[linkId];
    const origin = link ? graph.getNodeById(link.origin_id) : null;
    const w = origin?.widgets?.find((x) => x.name === "value" || x.name === "seed")
      ?? origin?.widgets?.find((x) => typeof x.value === "number");
    const v = typeof w?.value === "number" ? w.value : Number(w?.value);
    return Number.isFinite(v) ? v : NaN;
  }
  return widgetNumber(node, "seed");
}

export interface ContextRunSeeds { seed: number; hold: number; order: OrderSeeds }
/** Where a step's rows in order stand: this frame, held, frame 0. */
export type OrderSeeds = [here: number, held: number, first: number];

/** The seeds a Context runs with on loop frame `frame` (0-based; 0 with no
 *  Loop): `seed`, its chain seed, and `hold`, frame 0's seed of the same
 *  source (what a held row rolls on). TS mirror of
 *  `engine/seed_derive.py::resolve_context_seed`: its "Seed from" picks a
 *  WP Seeds row, the Loop's seed or its own; auto is the Loop's seed while
 *  the Loop overrides Context seeds, else its own seed shifted per frame.
 *  A source that isn't upstream falls back to auto, as the run does. Null
 *  when the Context's own seed can't be read and nothing else picks it.
 *  `order` is where its rows in order stand: `[this frame, held, frame 0]`
 *  (`resolve_order_positions`). */
export function contextRunSeeds(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  frame: number,
): ContextRunSeeds | null {
  const k = Math.max(0, Math.trunc(frame));
  const v = parseNodeWidget<{ seed_from?: unknown }>(node, "wp_modules", {});
  const from = typeof v.seed_from === "string" ? v.seed_from.trim() : "";
  const chain = upstreamChain(rootGraph, node).filter((n) => !isSkippedMode(n));
  const row = seedFromRow(from);
  const count = chainLoopCount(chain) ?? 1;
  if (row !== null) {
    const key = nameKey(row);
    for (const n of chain) {
      if (n.type !== "WP_Seeds") continue;
      const cfg = parseSeedsConfig(widgetValue(n, "wp_seeds"));
      const r = seedRows(cfg).find((x) => nameKey(x.name) === key);
      if (!r) continue;
      const loopBase = cfg.base_from_loop ? upstreamLoopSeed(rootGraph, n) : null;
      const own = widgetNumber(n, "base_seed");
      const base = loopBase ?? (Number.isFinite(own) ? own : 0);
      return {
        seed: rowSeed(r, base, k), hold: rowSeed(r, base, 0),
        order: [rowOrder(r, base, k, count), rowOrder(r, base, 0), rowOrder(r, base, 0, count)],
      };
    }
  }
  const loop = resolveUpstreamLoopSeed(rootGraph, node);
  const series = loop
    ? applySeedLocks(deriveLoopSeeds(loop.baseSeed, loop.count, loop.strategy), loop.seedLocks)
    : null;
  const at = (i: number): number | undefined => series?.[Math.min(i, series.length - 1)];
  const loopOrder = (): OrderSeeds => {
    const base = loop?.baseSeed ?? 0;
    const locks = loop?.seedLocks ?? {};
    const spot = (i: number): number =>
      (Object.hasOwn(locks, String(i)) ? at(i) : undefined) ?? orderPosition(base, count, i);
    return [spot(k), Object.hasOwn(locks, "0") ? spot(0) : maskSeed(base), spot(0)];
  };
  if (from === SEED_FROM_LOOP && series) {
    const s = at(k);
    const h = at(0);
    if (s !== undefined && h !== undefined) return { seed: s, hold: h, order: loopOrder() };
  }
  const own = contextSeed(node, graphOf(node, rootGraph));
  if (from !== SEED_FROM_OWN && loop?.overrideSeed && series) {
    const s = at(k);
    const h = at(0);
    if (s !== undefined && h !== undefined) return { seed: s, hold: h, order: loopOrder() };
  }
  if (!Number.isSafeInteger(own)) return null;
  return {
    seed: effectiveChainSeed(own, null, k), hold: maskSeed(own),
    order: [orderPosition(own, count, k), maskSeed(own), orderPosition(own, count, 0)],
  };
}

type ControlWidget = { name: string; value?: unknown; callback?: (v: unknown) => void };

/** The *control after generate* widget of the seed a Context runs on: its
 *  own, the node wired into it, the Loop's or the WP Seeds node's
 *  (`contextRunSeeds`). Null when that seed has none; `"random"` for a Seeds
 *  row that rolls its own. */
function seedControlWidget(rootGraph: LiteGraphLike, node: LiteNodeLike): ControlWidget | "random" | null {
  const controlOf = (n: LiteNodeLike | null | undefined): ControlWidget | null =>
    (n?.widgets?.find((w) => w.name === "control_after_generate") as ControlWidget | undefined) ?? null;
  const v = parseNodeWidget<{ seed_from?: unknown }>(node, "wp_modules", {});
  const from = typeof v.seed_from === "string" ? v.seed_from.trim() : "";
  const loopUp = (n: LiteNodeLike): LiteNodeLike | undefined =>
    upstreamChain(rootGraph, n).find((x) => x.type === "WP_ContextLoop" && !isSkippedMode(x));
  const row = seedFromRow(from);
  if (row !== null) {
    for (const n of upstreamChain(rootGraph, node)) {
      if (n.type !== "WP_Seeds" || isSkippedMode(n)) continue;
      const cfg = parseSeedsConfig(widgetValue(n, "wp_seeds"));
      const r = seedRows(cfg).find((x) => nameKey(x.name) === nameKey(row));
      if (!r) continue;
      if (r.mode !== "follow") return r.mode === "random" ? "random" : null;
      const loop = cfg.base_from_loop ? loopUp(n) : undefined;
      return controlOf(loop ?? n);
    }
  }
  const loop = loopUp(node);
  if (loop && (from === SEED_FROM_LOOP
    || (from !== SEED_FROM_OWN && resolveUpstreamLoopSeed(rootGraph, node)?.overrideSeed))) {
    return controlOf(loop);
  }
  const linkId = inputLinkId(node.inputs?.find((x) => x.name === "seed"));
  if (linkId == null) return controlOf(node);
  const graph = graphOf(node, rootGraph);
  const link = graph.links[linkId];
  return controlOf(link ? graph.getNodeById(link.origin_id) : null);
}

/** Whether the seed a Context runs on is random after each run, which makes
 *  its rows in order jump about: `"control"` when {@link incrementSeed} can
 *  settle it, `"row"` for a WP Seeds row on Random. */
export function randomSeedSource(rootGraph: LiteGraphLike, node: LiteNodeLike): "control" | "row" | null {
  const w = seedControlWidget(rootGraph, node);
  if (w === "random") return "row";
  return w?.value === "randomize" ? "control" : null;
}

/** Set that seed to go up by one after each run. */
export function incrementSeed(rootGraph: LiteGraphLike, node: LiteNodeLike): boolean {
  const w = seedControlWidget(rootGraph, node);
  if (!w || w === "random") return false;
  w.value = "increment";
  w.callback?.("increment");
  return true;
}

function isSubgraphNode(n: LiteNodeLike): boolean {
  if (typeof n.isSubgraphNode === "function") {
    try { return n.isSubgraphNode() === true; } catch { /* fall through */ }
  }
  return n.subgraph != null;
}

/** Containing LGraph — falls back to passed graph when litegraph hasn't set it. */
function graphOf(node: LiteNodeLike, fallback: LiteGraphLike): LiteGraphLike {
  return node.graph ?? fallback;
}

/**
 * Derive the root LGraph from any starting graph, climbing the subgraph
 * parent chain until we hit a graph with no `id` (litegraph marks the
 * root LGraph with `id === undefined` and assigns UUIDs to every nested
 * subgraph). Falls back to the input graph if the chain can't be
 * resolved — in practice this means a graph that is NOT root but also
 * has no parent reachable via the litegraph hooks; downstream walkers
 * still operate on it but `buildSubgraphParents` won't see siblings
 * outside the starting view.
 *
 * Why this exists: `app.graph` in ComfyUI is the *currently visible*
 * graph, which can become a subgraph when the user double-clicks into
 * one. A WP_Context inside the root will then be walked against a
 * subgraph reference, `getNodeById(upstreamId)` returns null because
 * upstream lives in the actual root, and the walker reports an empty
 * upstream-vars list — the symptom QA reported as the cross-node
 * missing-var false positive. Climbing from the node's containing
 * graph dodges that misalignment.
 */
export function findRootGraph(start: LiteGraphLike): LiteGraphLike {
  // Current litegraph gives every graph a `rootGraph` (the root returns
  // itself) AND gives the root a UUID `id`, so the id test below never
  // finds it there and the old `_subgraph_node` link doesn't exist: a node
  // inside a subgraph got the SUBGRAPH back as "root", couldn't step out
  // through its inputs, and flagged every outside variable as missing.
  const declared = (start as { rootGraph?: LiteGraphLike }).rootGraph;
  if (declared && Array.isArray(declared._nodes)) return declared;
  let cur: LiteGraphLike | null = start;
  // Litegraph SubgraphLGraph instances expose `_subgraph_node` pointing
  // at the wrapping SubgraphNode in the parent graph. Climbing through
  // it gives us the parent LGraph; loop until we land on a graph with
  // no id (= root). Hard cap at BOUNDARY_RECURSION_LIMIT to fail safe
  // if the chain is somehow circular.
  for (let i = 0; cur && i < BOUNDARY_RECURSION_LIMIT; i++) {
    if (cur.id === undefined) return cur;
    const wrapped = cur as unknown as { _subgraph_node?: LiteNodeLike };
    const parentNode: LiteNodeLike | undefined = wrapped._subgraph_node;
    const parentGraph: LiteGraphLike | undefined = parentNode?.graph;
    if (!parentGraph) return cur;
    cur = parentGraph;
  }
  return start;
}

/** The canvas calls `showGraph` needs: the graph on screen and the switch. */
export interface GraphCanvasLike {
  graph?: LiteGraphLike | null;
  setGraph?: (graph: LiteGraphLike) => void;
}

/** How long ComfyUI takes to restore the viewport it keeps for a graph after
 *  `setGraph`; pan or centre after it, or the restore pans straight back. */
export const GRAPH_SWITCH_SETTLE_MS = 50;

/**
 * Put `graph` on screen, then run `then`. A graph other than the one shown
 * (a subgraph, or the root seen from inside one) is opened first, the same
 * way the breadcrumb does, and `then` waits for the viewport restore.
 * Returns false (and skips `then`) when the canvas can't switch graphs, since
 * centring a node of another graph would pan over empty canvas.
 */
export function showGraph(
  canvas: GraphCanvasLike,
  graph: LiteGraphLike | null | undefined,
  then: () => void,
): boolean {
  if (!graph || canvas.graph === graph) {
    then();
    return true;
  }
  if (typeof canvas.setGraph !== "function") return false;
  canvas.setGraph(graph);
  setTimeout(then, GRAPH_SWITCH_SETTLE_MS);
  return true;
}

type SubgraphParent = { node: LiteNodeLike; graph: LiteGraphLike };

/* ── walk cache scope ──────────────────────────────────────────────────
 *
 * A Context node runs ~10 collectors per poll and each began with its own
 * `buildSubgraphParents` and chain walk; forty chained Contexts walked the
 * same links thousands of times a second. Inside `withWalkCache` the subgraph
 * parents map and each node's upstream chain / downstream reach are walked
 * once and shared. The cache lives only for that synchronous call (the shared
 * poll flush), so a graph edit can never be served a stale walk afterwards;
 * `invalidateWalkCache` drops it when something rewires mid-flush. Only the
 * STRUCTURE is cached (which nodes, in which order): modes and widget values
 * are still read live by every collector.
 */
interface WalkScope {
  parents: Map<LiteGraphLike, Map<string, SubgraphParent>>;
  up: Map<LiteNodeLike, { root: LiteGraphLike; list: LiteNodeLike[] }>;
  down: Map<LiteNodeLike, { root: LiteGraphLike; list: LiteNodeLike[] }>;
}
let walkScope: WalkScope | null = null;
function newWalkScope(): WalkScope {
  return { parents: new Map(), up: new Map(), down: new Map() };
}

/** Run `fn` with graph walks shared between every collector it calls. */
export function withWalkCache<T>(fn: () => T): T {
  if (walkScope) return fn();
  walkScope = newWalkScope();
  try {
    return fn();
  } finally {
    walkScope = null;
  }
}

/** Forget the walks cached in the current scope (the graph just changed). */
export function invalidateWalkCache(): void {
  if (walkScope) walkScope = newWalkScope();
}

/**
 * Walk root → leaves once and record each subgraph's parent SubgraphNode +
 * the LGraph that contains it. Used to step OUT through SubgraphInputNode
 * boundaries: given a subgraph id, we know which outer node + graph to
 * resume traversal from.
 */
function buildSubgraphParents(root: LiteGraphLike): Map<string, SubgraphParent> {
  const scope = walkScope;
  const hit = scope?.parents.get(root);
  if (hit) return hit;
  const out = new Map<string, SubgraphParent>();
  scope?.parents.set(root, out);
  function descend(g: LiteGraphLike) {
    for (const n of g._nodes ?? []) {
      const sg = n.subgraph;
      if (sg && sg.id) {
        out.set(sg.id, { node: n, graph: g });
        descend(sg);
      }
    }
  }
  descend(root);
  return out;
}

interface BoundaryStep {
  graph: LiteGraphLike;
  node: LiteNodeLike;
  /** Output slot index on `node` we just arrived through. */
  originSlot: number;
}

/**
 * Step INTO a SubgraphNode: given the outer SubgraphNode and the output slot
 * we're walking against, find the inner producer feeding that output via the
 * SubgraphOutputNode slot of the same name.
 */
function stepIntoSubgraph(subNode: LiteNodeLike, originSlot: number): BoundaryStep | null {
  const out = subNode.outputs?.[originSlot];
  const subgraph = subNode.subgraph;
  const outputNode = subgraph?.outputNode;
  if (!out || !subgraph || !outputNode) return null;
  // Slot names match between the outer SubgraphNode and the inner
  // SubgraphOutputNode — that's how litegraph routes the boundary.
  const slot = outputNode.slots.find((s) => s.name === out.name);
  if (!slot || !slot.linkIds?.length) return null;
  // Take the first wired inner link. PIPELINE_CONTEXT is a single-source
  // chain so multi-write at this boundary would be a graph error anyway.
  const link = subgraph.links[slot.linkIds[0]];
  if (!link) return null;
  const inner = subgraph.getNodeById(link.origin_id);
  if (!inner) return null;
  return { graph: subgraph, node: inner, originSlot: link.origin_slot };
}

/**
 * Step OUT through a SubgraphInputNode: given the inner LGraph and the
 * input-slot index on its inputNode that the link arrived from, resolve the
 * matching named input on the parent SubgraphNode and follow ITS link in
 * the parent graph.
 */
function stepOutOfSubgraph(
  innerGraph: LiteGraphLike,
  inputNodeSlot: number,
  parents: Map<string, SubgraphParent>,
): BoundaryStep | null {
  if (!innerGraph.id) return null;
  const parent = parents.get(innerGraph.id);
  const inputNode = innerGraph.inputNode;
  if (!parent || !inputNode) return null;
  const innerSlot = inputNode.slots[inputNodeSlot];
  if (!innerSlot) return null;
  // Find the parent SubgraphNode's input slot with the same name.
  const outerSlot = parent.node.inputs?.find((s) => s.name === innerSlot.name);
  const outerId = inputLinkId(outerSlot);
  if (outerId == null) return null;
  const outerLink = parent.graph.links[outerId];
  if (!outerLink) return null;
  const outer = parent.graph.getNodeById(outerLink.origin_id);
  if (!outer) return null;
  return { graph: parent.graph, node: outer, originSlot: outerLink.origin_slot };
}

/**
 * Resolve a (graph, node, originSlot) tuple through any number of stacked
 * subgraph boundaries until it points at a real producer (not an IO proxy
 * and not a SubgraphNode wrapper). Returns null if any hop fails.
 */
function resolveThroughBoundaries(
  start: BoundaryStep,
  parents: Map<string, SubgraphParent>,
): BoundaryStep | null {
  let cur: BoundaryStep | null = start;
  for (let i = 0; cur && i < BOUNDARY_RECURSION_LIMIT; i++) {
    if (isNodeId(cur.node.id, SUBGRAPH_INPUT_NODE_ID)) {
      cur = stepOutOfSubgraph(cur.graph, cur.originSlot, parents);
      continue;
    }
    if (isSubgraphNode(cur.node)) {
      cur = stepIntoSubgraph(cur.node, cur.originSlot);
      continue;
    }
    return cur;
  }
  return null;
}

/**
 * Find the upstream PIPELINE_CONTEXT producer for `node`, transparently
 * stepping through subgraph boundaries. Returns the node WITH its containing
 * graph since the chain can leave the starting subgraph.
 */
/** A WP Toggles / WP Slider control input (`ctl_<row id>`, toggle-control.ts). */
function isControlInput(name: string | undefined): boolean {
  return !!name && name.startsWith("ctl_");
}

function pipelineUpstreamOf(
  node: LiteNodeLike,
  graph: LiteGraphLike,
  parents: Map<string, SubgraphParent>,
): { graph: LiteGraphLike; node: LiteNodeLike } | null {
  for (const slot of node.inputs ?? []) {
    // A Toggles / Slider level dot takes any wire: the node wired into it is
    // driven (muted / bypassed), not read, even when its context output fed it.
    if (isControlInput(slot.name)) continue;
    const linkId = inputLinkId(slot);
    if (linkId == null) continue;
    const link = graph.links[linkId];
    if (!link) continue;

    let step: BoundaryStep | null;
    if (isNodeId(link.origin_id, SUBGRAPH_INPUT_NODE_ID)) {
      // Boundary at this very link — step OUT before we can even read origin.
      step = stepOutOfSubgraph(graph, link.origin_slot, parents);
    } else {
      const origin = graph.getNodeById(link.origin_id);
      if (!origin) continue;
      step = { graph, node: origin, originSlot: link.origin_slot };
    }

    const resolved = step ? resolveThroughBoundaries(step, parents) : null;
    if (!resolved) continue;

    // Confirm we landed on a PIPELINE_CONTEXT producer slot.
    const out = resolved.node.outputs?.[resolved.originSlot];
    if (out?.type === "PIPELINE_CONTEXT") return { graph: resolved.graph, node: resolved.node };
  }
  return null;
}

/**
 * Walk upstream from `node` and return the unified `(name → value)`
 * map of every variable an upstream WP_Context would produce at run
 * time, with values resolved deterministically (always picks option
 * `[0]` for wildcards, applies `$var` / `@{uuid}` substitution
 * against the evolving ctx). The assembler preview consumes this
 * directly — there are no longer two parallel "names list" /
 * "values map" tracks.
 *
 * Determinism note: this is "preview-grade" resolution. Real graph
 * runs use a random-seeded RNG; the preview does not (so users can
 * type into the assembler template and see stable output as they
 * work). Constraints, derivations and pipelines are not simulated;
 * see `resolveChainStatic` for the per-kind handling.
 *
 * Crosses subgraph boundaries transparently: if the upstream
 * Context lives outside a subgraph the starting node is in, we step
 * OUT through the SubgraphInputNode proxy; if the upstream chain
 * crosses INTO a subgraph, we step IN through the SubgraphOutputNode
 * proxy. `rootGraph` should be `app.graph` (top-level). The starting
 * node may live anywhere in the nested graph tree.
 */
export function collectUpstreamResolved(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): Record<string, ResolvedValue> {
  const chain = upstreamChain(rootGraph, node);
  return resolveChainMemo(chain);
}

/**
 * Resolved-var snapshot from the perspective of a SPECIFIC module
 * inside `node`. Includes:
 *   - everything `collectUpstreamResolved(rootGraph, node)` returns
 *     (chain modules upstream of `node`)
 *   - bindings produced by other modules in `node` itself, simulated
 *     in array order (last-write-wins matches engine pipeline)
 *   - excludes the module whose id matches `excludeModuleId`, so the
 *     module being edited doesn't read its own (about-to-be-written)
 *     binding back into its template preview.
 *
 * Drives the combine modal's live-preview pane: a combine can
 * reference any var produced upstream OR by an earlier sibling in the
 * same Context node. Static preview must reflect both. The chain
 * walker alone (`collectUpstreamResolved`) misses sibling bindings
 * because it stops at `node` — fine for the assembler downstream of
 * `node` (which only sees the public socket payload), wrong for a
 * module IN `node` reaching across to a sibling.
 */
export function collectLocalResolvedForModule(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  excludeModuleId?: string,
): Record<string, ResolvedValue> {
  // Step 1: pull upstream-only resolution as the base ctx.
  const ctx = collectUpstreamResolved(rootGraph, node);

  // Step 2: walk this node's own modules in declaration order so
  // earlier siblings write before later ones. Excluded module is
  // skipped — this is the module being edited; reading its own
  // about-to-be-emitted binding would surface stale state.
  if (isSkippedMode(node)) return ctx;

  const v = parseNodeWidget<ContextWidgetValue>(node, "wp_modules", { version: 1, modules: [] });

  // Build a wildcard catalog over THIS node so refs in option values
  // (`@{uuid}`) resolve when wildcard siblings get simulated. Mirrors
  // `resolveChainStatic`'s catalog construction. Cross-node refs are
  // already in `ctx` from the upstream walk, but local catalog
  // entries need to be discoverable by `expandValue` here.
  const catalog = new Map<string, MinimalWildcard>();
  for (const m of v.modules) {
    if (m.type !== "wildcard" || !m.payload) continue;
    catalog.set(m.id, { ...(m.payload as MinimalWildcard), name: m.meta?.name });
  }

  const bundleEnabled = buildBundleEnabledMap(v.bundles);
  for (const m of v.modules) {
    if (excludeModuleId && m.id === excludeModuleId) continue;
    if (!isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
    writeBindings(ctx, m, catalog);
  }

  return ctx;
}

/**
 * Variable names known upstream of `node`. Thin alias over
 * {@link collectUpstreamResolved} for call sites (subgraph badge,
 * autocompletes) that only need the keys.
 */
export function collectUpstreamVariables(rootGraph: LiteGraphLike, node: LiteNodeLike): string[] {
  return Object.keys(collectUpstreamResolved(rootGraph, node))
    .filter((k) => !k.startsWith("__"));
}

/**
 * Names the user flagged "hide from prompt", read out of the engine's
 * `__wp_internal_flags__` blob that rides along in a resolved map.
 *
 * The blob is JSON in a string because it crosses the PIPELINE_CONTEXT socket
 * as an ordinary context value. Malformed ⇒ treat as empty; a broken flag map
 * should cost the user a mis-styled chip, not an exception in a graph walk.
 */
export function internalVarNames(resolved: Record<string, ResolvedValue>): Set<string> {
  const out = new Set<string>();
  const blob = resolved["__wp_internal_flags__"];
  if (typeof blob !== "string") return out;
  try {
    for (const [k, v] of Object.entries(JSON.parse(blob) as Record<string, boolean>)) {
      if (v) out.add(k);
    }
  } catch { /* malformed, treat as empty */ }
  return out;
}

/**
 * Upstream variables that would actually SUBSTITUTE in a rendered prompt —
 * `collectUpstreamVariables` minus the ones flagged internal.
 *
 * WP_PromptAssembler runs `strip_internals` over the render context before
 * resolving, so a `$var` naming an internal variable resolves to nothing. The
 * flagged names still travel the socket (Combine and Derivation downstream
 * read them), which is why the plain variable list keeps them — it is the
 * PROMPT surface specifically that must not offer them.
 */
export function collectUpstreamRenderableVariables(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): string[] {
  const resolved = collectUpstreamResolved(rootGraph, node);
  const internal = internalVarNames(resolved);
  return Object.keys(resolved).filter((k) => !k.startsWith("__") && !internal.has(k));
}

/**
 * Walk upstream from `node` and return true iff some WP_ContextLoop in
 * the pipeline-context chain has `override_seed=true` in its widget
 * config. Used by WP_Context's widget glue to grey out the local `seed`
 * stock widget — when a Loop upstream is overriding seeds, the local
 * widget's value is unused at runtime so editing it would mislead.
 *
 * Walker uses the same `pipelineUpstreamOf` chain as the var / uuid
 * walkers so subgraph boundaries are crossed transparently. Stops at
 * the first upstream Loop (Loop has no PIPELINE_CONTEXT input so the
 * chain naturally terminates there) — a downstream Loop wouldn't drive
 * this node's seed, so we never look in that direction.
 */
export function hasUpstreamLoopOverridingSeed(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): boolean {
  for (const up of upstreamChain(rootGraph, node)) {
    if (up.type === "WP_ContextLoop" && !isSkippedMode(up)) {
      // Loop's widget config carries the override toggle. Mute / bypass
      // skips the Loop entirely so its override shouldn't apply.
      const raw = widgetValue(up, "wp_context_loop_config");
      const cfg = parseCached<{ override_seed?: boolean }>(raw, {});
      return cfg.override_seed === true;
    }
  }
  return false;
}

export interface UpstreamLoopSeed {
  overrideSeed: boolean;
  baseSeed: number;
  count: number;
  strategy: SeedStrategy;
  /** 0-based iteration index (stringified) -> pinned seed (the Loop's own
   *  per-iteration seed-modal locks). Overlaid on the derived series. */
  seedLocks: Record<string, number>;
}

/**
 * Walk upstream to the first WP_ContextLoop and return its seed-deriving
 * config — base seed + count + strategy + override flag + per-iteration locks —
 * or null when no Loop drives this node. Lets a downstream WP_Context compute
 * the seed each iteration actually rolls (for the per-frame seed lock). Same
 * chain walk as `hasUpstreamLoopOverridingSeed`.
 */
export function resolveUpstreamLoopSeed(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): UpstreamLoopSeed | null {
  for (const up of upstreamChain(rootGraph, node)) {
    if (up.type === "WP_ContextLoop" && !isSkippedMode(up)) {
      const cfg = parseCached<{
        strategy?: string;
        override_seed?: boolean;
        seed_locks?: Record<string, number>;
      }>(widgetValue(up, "wp_context_loop_config"), {});
      const strategy: SeedStrategy =
        cfg.strategy === "sequential" || cfg.strategy === "prime_stride"
          ? cfg.strategy
          : "hash_index";
      const rawSeed = widgetNumber(up, "seed");
      const rawCount = widgetNumber(up, "count");
      const seedLocks: Record<string, number> = {};
      if (cfg.seed_locks && typeof cfg.seed_locks === "object") {
        for (const [k, v] of Object.entries(cfg.seed_locks)) {
          if (typeof v === "number" && Number.isFinite(v)) seedLocks[k] = v;
        }
      }
      return {
        overrideSeed: cfg.override_seed === true,
        baseSeed: Number.isFinite(rawSeed) ? rawSeed : 0,
        count: Number.isFinite(rawCount) && rawCount >= 1 ? Math.floor(rawCount) : 1,
        strategy,
        seedLocks,
      };
    }
  }
  return null;
}

/**
 * Variable bindings contributed by every `WP_ContextInjector` upstream
 * of `node`. Used by the assembler so the in-template preview shows
 * the injector's `$binding` placeholder for keys an injector
 * overwrites at runtime — otherwise apiResolved (which only knows
 * WP_Context modules) would surface the SHADOWED upstream value.
 */
export function collectUpstreamInjectorBindings(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): string[] {
  const chain = upstreamChain(rootGraph, node);
  const out = new Set<string>();
  for (const n of chain) {
    if (n.type === MODEL_INFO_NODE && !isSkippedMode(n)) {
      // Model Info writes at run time, like an injector row: the static
      // fallback holds the truth for these keys.
      for (const v of MODEL_VARS) out.add(v);
      continue;
    }
    if (n.type === TOGGLES_NODE && !isSkippedMode(n)) {
      for (const v of Object.keys(staticToggleValues(n))) out.add(v);
      continue;
    }
    if (isSliderNode(n.type) && !isSkippedMode(n)) {
      for (const v of Object.keys(staticSliderValues(n))) out.add(v);
      continue;
    }
    if (n.type !== "WP_ContextInjector") continue;
    if (isSkippedMode(n)) continue;
    const inj = parseCached<{
      version: 1;
      rows?: Array<{ binding?: string; enabled?: boolean }>;
    }>(widgetValue(n, "wp_rows"), { version: 1, rows: [] });
    for (const row of inj.rows ?? []) {
      if (row.enabled !== true) continue;
      const binding = (row.binding ?? "").trim();
      if (binding) out.add(binding);
    }
  }
  return [...out];
}

/**
 * Send-to-negative: the Negative each upstream `WP_ContextInjector` row sets,
 * keyed by binding. An injected value replaces the variable, so it replaces
 * the variable's negatives: `null` means the row set none (the variable
 * carries nothing from here on), a string is the row's raw negative (its
 * `$slot`s unrendered, like the preview's `$binding` placeholder value).
 * Upstream-first, so the nearest injector wins.
 */
export function collectUpstreamInjectorNegatives(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): Record<string, string | null> {
  const chain = upstreamChain(rootGraph, node);
  const out: Record<string, string | null> = {};
  for (let i = chain.length - 1; i >= 0; i--) {
    const n = chain[i];
    if (n.type === MODEL_INFO_NODE && !isSkippedMode(n)) {
      // A write replaces the variable's negatives; Model Info sets none.
      for (const v of MODEL_VARS) out[v] = null;
      continue;
    }
    if (n.type === TOGGLES_NODE && !isSkippedMode(n)) {
      // A write replaces the variable's negatives with the toggle's own, after
      // those of the `$vars` its value reads (as the node files them).
      const values = staticToggleValues(n);
      const negs = staticToggleNegatives(n);
      const before = { ...out };
      for (const v of Object.keys(negs)) out[v] = inheritNegatives(before, values[v] ?? "", negs[v] ?? "");
      continue;
    }
    if (isSliderNode(n.type) && !isSkippedMode(n)) {
      // As Toggles: a text that reads `$vars` carries theirs, then its own.
      // In row order, as the node files them, so a later row reads an
      // earlier one's (and its own negative's `$name.neg` resolves).
      const values = staticSliderValues(n);
      const negs = staticSliderNegatives(n);
      const known = { ...out };
      for (const v of Object.keys(negs)) delete known[v];
      for (const v of Object.keys(negs)) {
        const own = (negs[v] ?? "").replace(NEG_READ_RE, (_m, name: string) => known[name] ?? "");
        known[v] = inheritNegatives(known, values[v] ?? "", own.replace(/(?:\s*,){2,}\s*/g, ", ").replace(/^[\s,]+|[\s,]+$/g, ""));
        out[v] = known[v] ?? null;
      }
      continue;
    }
    if (n.type !== "WP_ContextInjector" || isSkippedMode(n)) continue;
    const inj = parseCached<{
      version: 1;
      rows?: Array<{ binding?: string; enabled?: boolean; negative?: string; kind?: string; template?: string }>;
    }>(widgetValue(n, "wp_rows"), { version: 1, rows: [] });
    // Socket rows first, then template rows in order, as the node runs them.
    const rows = inj.rows ?? [];
    const ordered = [...rows.filter((r) => r.kind !== "general"), ...rows.filter((r) => r.kind === "general")];
    for (const row of ordered) {
      if (row.enabled !== true) continue;
      const binding = (row.binding ?? "").trim();
      if (!binding) continue;
      const neg = typeof row.negative === "string" ? row.negative.trim() : "";
      // A template row carries the negatives of the variables it reads.
      out[binding] = row.kind === "general"
        ? inheritNegatives(out, row.template ?? "", neg)
        : neg || null;
    }
  }
  return out;
}

const READ_RE = /\$\$|\$([A-Za-z_][A-Za-z0-9_]*)/g;
const NEG_READ_RE = /\$([A-Za-z_][A-Za-z0-9_]*)\.neg\b/g;
const SOCKET_RE = /^input_\d+$/;

/** `own` after the negatives (in `known`) of each `$var` `text` reads, or
 *  `null` when there are none. Raw sockets (`$input_N`) carry nothing. */
function inheritNegatives(known: Record<string, string | null>, text: string, own: string): string | null {
  const parts: string[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(READ_RE)) {
    const name = m[1];
    if (!name || SOCKET_RE.test(name) || seen.has(name)) continue;
    seen.add(name);
    const got = known[name];
    if (got) parts.push(got);
  }
  if (own) parts.push(own);
  return parts.length ? parts.join(", ") : null;
}

/**
 * Walk upstream from `node` and return the set of every wildcard
 * module's uuid (8-hex `id`) reachable in the chain. Used by the
 * conflict scanner to validate constraint references — a constraint
 * targeting a wildcard whose uuid lives upstream would be applied
 * AFTER the wildcard already picked, defeating its purpose. The
 * same set + a same-node check lets the scanner emit "source
 * missing" / "target in upstream" warnings before runtime.
 *
 * Skips modules in muted/bypassed nodes (mode 2 / 4) — they don't
 * contribute at runtime, so a constraint referencing them is bound
 * to fail anyway, but the warning would mislead users who muted
 * the source intentionally during debugging. Mirroring runtime
 * keeps "fix the warning" actionable.
 */
export function collectUpstreamWildcardUuids(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): string[] {
  const chain = upstreamChain(rootGraph, node);
  const uuids = new Set<string>();
  for (const n of chain) {
    if (n.type !== "WP_Context") continue;
    if (isSkippedMode(n)) continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    const bundleEnabled = buildBundleEnabledMap(v.bundles);
    for (const m of v.modules) {
      if (!isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
      if (m.type === "wildcard") uuids.add(m.id);
    }
  }
  return [...uuids];
}

/**
 * Walk upstream from `node` and return the module list of every chain
 * `WP_Context`, ordered upstream-first → downstream-last. Used by the
 * assembler preview to POST the chain to `/wp/api/preview/resolve` —
 * the engine then runs each step's PipelineEngine on that step's own
 * seed (`opts.seeds`) so the preview matches what the user gets at
 * queue time.
 *
 * Skips non-Context nodes (boundary proxies and the assembler itself).
 * The returned arrays are the raw module dicts straight from each
 * Context's `modules` widget JSON; callers are responsible for any
 * shape normalisation.
 */
export function collectUpstreamChain(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  /** `modelSteps`: also emit a one-module step per WP_ModelInfo node carrying
   *  its known values, so a server preview's derivations can branch on
   *  `$model_variant`. Off by default: other callers zip steps with the
   *  chain's Context nodes by index.
   *  `seeds`: filled with one entry per returned step, the seed the run gives
   *  that Context on `frame` (its "Seed from" source, `contextRunSeeds`; null
   *  for a model / toggles step, or a seed it can't read), so the preview
   *  rolls each step on the seed the run will use; `holds` likewise with
   *  frame 0's seed, what its held rows roll on, and `orders` with where its
   *  rows in order stand. */
  opts: {
    modelSteps?: boolean; seeds?: (number | null)[]; holds?: (number | null)[];
    orders?: (OrderSeeds | null)[]; frame?: number | null;
  } = {},
): unknown[][] {
  const chain = upstreamChain(rootGraph, node);
  // chain[] is downstream-first (first hop = closest upstream).
  // Reverse so step 0 is the FURTHEST upstream — engine runs each
  // step's pipeline with previous ctx as input, so order matters.
  // Mute/bypass nodes are dropped from the chain so the engine
  // preview doesn't run their modules — matching the canvas runtime,
  // which skips muted/bypassed nodes entirely.
  const upstreamFirst = [...chain].reverse();
  const out: unknown[][] = [];
  for (const n of upstreamFirst) {
    if (opts.modelSteps && n.type === MODEL_INFO_NODE && !isSkippedMode(n)) {
      out.push(modelInfoPreviewModules(n));
      opts.seeds?.push(null);
      opts.holds?.push(null);
      opts.orders?.push(null);
      continue;
    }
    if (opts.modelSteps && n.type === TOGGLES_NODE && !isSkippedMode(n)) {
      out.push(togglesPreviewModules(n, loopFrame(opts.frame)));
      opts.seeds?.push(null);
      opts.holds?.push(null);
      opts.orders?.push(null);
      continue;
    }
    if (opts.modelSteps && isSliderNode(n.type) && !isSkippedMode(n)) {
      out.push(slidersPreviewModules(n, loopFrame(opts.frame)));
      opts.seeds?.push(null);
      opts.holds?.push(null);
      opts.orders?.push(null);
      continue;
    }
    if (n.type !== "WP_Context") continue;
    if (isSkippedMode(n)) continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    // The seed the run gives this step on the frame shown (its "Seed from"
    // source, shifted per frame), and frame 0's seed for its held rows.
    if (opts.seeds || opts.holds || opts.orders) {
      const run = contextRunSeeds(rootGraph, n, opts.frame ?? 0);
      opts.seeds?.push(run ? run.seed : null);
      opts.holds?.push(run ? run.hold : null);
      opts.orders?.push(run ? run.order : null);
    }
    // Apply the bundle gate before posting to `/wp/api/preview/resolve`.
    // The server runs each step as a flat module list — it doesn't see
    // bundles[] — so we mask `enabled=false` on any child whose
    // bundle is disabled before handing the chain over. Without this
    // gate, the assembler's API preview returns bindings from
    // bundle-disabled modules while the static fallback (which IS
    // gated) doesn't, and chip strip / preview disagree.
    // `frame`: the server runs a flat module list with no loop, so lay the
    // frame's switches and instance patches on before sending it.
    const frame = opts.frame;
    const modules = frame != null && frame >= 0 ? v.modules.map((m) => frameModule(m, frame)) : v.modules;
    const bundleIndex = buildBundleEnabledMap(v.bundles);
    if (bundleIndex.enabled.size === 0) {
      out.push(modules);
      continue;
    }
    const gated = modules.map((m) => {
      if (m.enabled === false) return m;
      // isModuleEffectivelyEnabled walks the parent_uid chain so a
      // disabled outer disables inner-bundle leaves too. AND with the
      // module's own enabled (which we know is true from the early
      // return above) → use directly.
      if (!isModuleEffectivelyEnabled(m, bundleIndex)) {
        return { ...m, enabled: false };
      }
      return m;
    });
    out.push(gated);
  }
  return out;
}

/** What {@link collectUpstreamChain} (no options) reads, as a flat list a
 *  caller can compare by reference to tell whether its answer could have
 *  changed: each upstream Context, its mode and its raw body. */
export function upstreamContextParts(rootGraph: LiteGraphLike, node: LiteNodeLike): unknown[] {
  const parts: unknown[] = [];
  for (const n of upstreamChain(rootGraph, node)) {
    if (n.type === "WP_Context") parts.push(n, n.mode, widgetValue(n, "wp_modules"));
  }
  return parts;
}

/** @deprecated — use {@link collectUpstreamResolved}. */
export const collectUpstreamValues = collectUpstreamResolved;

/**
 * Walk the upstream chain like {@link collectUpstreamResolved} but
 * record each binding's SOURCE MODULE KIND instead of its resolved
 * value. Used by AssemblerHelper to render a kind icon inside each
 * chip so the user reads "this var comes from a wildcard / fixed /
 * combine / derivation / injector" at a glance.
 *
 * Kinds returned: "wildcard" | "fixed_values" | "combine" |
 * "derivation" | "constraint" | "pipeline" | "injector".
 *
 * Last-write-wins: if two modules upstream both write to `$foo`, the
 * downstream-most one's kind is what the assembler sees (matches
 * runtime ctx ordering). Internal-flagged bindings are dropped on
 * the way out — same public-socket semantics
 * `collectUpstreamResolved` enforces.
 */
export function collectUpstreamKinds(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  /** A loop frame (0-based): modules as that frame runs them. */
  frame: number | null = null,
): Record<string, string> {
  const chain = upstreamChain(rootGraph, node);

  const kinds: Record<string, string> = {};
  const internalKeys = new Set<string>();
  // Internal-ness is last-write-wins, exactly like the value: the CLOSEST
  // writer of a var decides. `add`-only left a var internal forever once any
  // writer marked it so — mark $outfit internal, override with a public
  // $outfit, and the public override stayed hidden from the assembler.
  const flagInternal = (name: string, on: boolean): void => {
    if (on) internalKeys.add(name);
    else internalKeys.delete(name);
  };
  // Walk furthest-upstream → closest, so later writes override
  // earlier ones (last-write-wins matches runtime).
  for (let i = chain.length - 1; i >= 0; i--) {
    const n = chain[i];
    if (isSkippedMode(n)) continue;
    if (n.type === "WP_ContextInjector") {
      const inj = parseCached<{
        version: 1;
        rows?: Array<{ binding?: string; enabled?: boolean; internal?: boolean }>;
      }>(widgetValue(n, "wp_rows"), { version: 1, rows: [] });
      for (const row of inj.rows ?? []) {
        if (row.enabled !== true) continue;
        const b = (row.binding ?? "").trim();
        if (!b) continue;
        kinds[b] = "injector";
        flagInternal(b, row.internal === true);
      }
      continue;
    }
    if (n.type === MODEL_INFO_NODE) {
      const internal = internalModelVars(n);
      for (const v of MODEL_VARS) {
        kinds[v] = "model";
        flagInternal(v, internal.has(v));
      }
      continue;
    }
    if (n.type === TOGGLES_NODE) {
      const hidden = staticToggleInternals(n);
      for (const v of Object.keys(staticToggleValues(n))) {
        kinds[v] = "toggle";
        flagInternal(v, hidden.has(v));
      }
      continue;
    }
    if (isSliderNode(n.type)) {
      const hidden = staticSliderInternals(n);
      for (const v of Object.keys(staticSliderValues(n))) {
        kinds[v] = "slider";
        flagInternal(v, hidden.has(v));
      }
      continue;
    }
    if (n.type === "WP_ContextLoop") {
      // Loop head stamps `$<iteration_var_name>` + `$<name>_total`.
      // Tag them with the `loop` kind so the assembler chip shows the
      // loop icon — mirrors the `resolveChainStatic` branch that
      // stamps their placeholder values. Per-key internal-ness comes
      // from the widget config (same globe toggles as a module).
      const raw = widgetValue(n, "wp_context_loop_config");
      const cfg = parseCached<{
        iteration_var_name?: string;
        iteration_internal?: boolean;
        total_internal?: boolean;
      }>(typeof raw === "string" ? raw : "", {});
      const baseName = (cfg.iteration_var_name ?? "iteration").trim() || "iteration";
      const totalName = `${baseName}_total`;
      kinds[baseName] = "loop";
      kinds[totalName] = "loop";
      flagInternal(baseName, cfg.iteration_internal === true);
      flagInternal(totalName, cfg.total_internal === true);
      if (loopValuesWired(n)) {
        kinds[`${baseName}_value`] = "loop";
        flagInternal(`${baseName}_value`, false);
      }
      continue;
    }
    if (n.type !== "WP_Context") continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    const bundleEnabled = buildBundleEnabledMap(v.bundles);
    for (const entry of v.modules) {
      const m = frame != null ? frameModule(entry, frame) : entry;
      if (!isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
      // Per-kind binding emission — mirrors writeBindings, recording
      // kind instead of value. fixed_values fans out per row; the
      // others emit a single $output_var / $var_binding.
      if (m.type === "fixed_values") {
        const inst = (m.instance ?? {}) as {
          values_overrides?: Array<{ id?: string; name?: string }>;
          enabled_options?: string[] | null;
        };
        const enabledFilter = Array.isArray(inst.enabled_options)
          ? new Set(inst.enabled_options)
          : null;
        const passes = (id: string | undefined): boolean =>
          enabledFilter === null || (typeof id === "string" && enabledFilter.has(id));
        const overrides = Array.isArray(inst.values_overrides) ? inst.values_overrides : null;
        if (overrides && overrides.length > 0) {
          for (const val of overrides) {
            if (!passes(val.id)) continue;
            const name = (val.name ?? "").replace(/^\$/, "").trim();
            if (name) kinds[name] = "fixed_values";
            if (name) flagInternal(name, !!m.instance?.internal);
          }
          continue;
        }
        const payload = (m.payload ?? {}) as { values?: Array<{ id?: string; name?: string }> };
        for (const val of payload.values ?? []) {
          if (!passes(val.id)) continue;
          const name = (val.name ?? "").replace(/^\$/, "").trim();
          if (name) kinds[name] = "fixed_values";
          if (name) flagInternal(name, !!m.instance?.internal);
        }
        for (const e of m.entries ?? []) {
          const name = (e.variable_name ?? "").replace(/^\$/, "").trim();
          if (name) kinds[name] = "fixed_values";
          if (name) flagInternal(name, !!m.instance?.internal);
        }
        continue;
      }
      if (m.type === "derivation") {
        // Each branch + the optional ELSE can name a target_var. We
        // don't know statically which branch will match, so emit every
        // distinct target_var the derivation can write to. That keeps
        // the assembler's pre-run "unresolved $var" scan from false-
        // flagging derivation outputs and lets the chip strip render
        // its kind icon.
        for (const name of derivationTargets(m.payload)) {
          kinds[name] = "derivation";
          flagInternal(name, !!m.instance?.internal);
        }
        continue;
      }
      // wildcard / combine — single binding from var_binding /
      // output_var (instance.variable_binding wins when set).
      const inst = (m.instance ?? {}) as { variable_binding?: string | null };
      const payload = (m.payload ?? {}) as { var_binding?: string; output_var?: string };
      const raw = inst.variable_binding ?? payload.var_binding ?? payload.output_var ?? "";
      const name = raw.replace(/^\$/, "").trim();
      if (name) kinds[name] = m.type;
      if (name) flagInternal(name, !!m.instance?.internal);
    }
  }
  // Stash internal-flag map on the reserved slot (parallels
  // resolveChainStatic). Consumers that mirror the prompt-render
  // boundary (AssemblerHelper) drop these after reading the flags;
  // consumers that need the full view (conflict scanner) keep them.
  if (internalKeys.size > 0) {
    const flags: Record<string, boolean> = {};
    for (const k of internalKeys) flags[k] = true;
    kinds["__wp_internal_flags__"] = JSON.stringify(flags);
  }
  return kinds;
}

/**
 * Who actually writes a `$var`, for the chip hover card.
 *
 * `kind` alone ("this came from a wildcard") isn't enough to act on — with
 * near-duplicate modules across several nodes the user needs to know WHICH
 * one. This carries the owning node and module through instead of discarding
 * them.
 */
/** One `accepts` tag group a producing wildcard declares, with its member
 *  tags. A library fact, so it is safe to complete against; a pick index is
 *  not, because `pick_min`/`pick_max` live on the instance. */
export interface VarAxis {
  axis: string;
  tags: string[];
  /** Position among ALL of the wildcard's tag groups, not among the accepts
   *  ones — `axisHueAt()` is indexed that way in the wildcard editor, so
   *  filtering first would give SHOES a different colour in the two places. */
  hueIndex: number;
}

export interface VarProducer {
  /** "wildcard" | "fixed_values" | "combine" | "derivation" | "injector" | "loop" | "model" */
  kind: string;
  /** Litegraph node id of the winning writer. */
  nodeId: string;
  /** How to name that node in UI. WP_Context nodes get their stable
   *  `adjective-noun` codename (the same one their header shows); the Injector
   *  and Loop have no codename scheme, so they fall back to a user-set title
   *  and then to a plain kind label. */
  nodeLabel: string;
  /** Display name of the writing module. Absent for injector / loop, which
   *  write from node config rather than a library module. */
  moduleName?: string;
  /** `accepts` axes this variable exposes, for `$var.AXIS` completion.
   *  Wildcards only, and omitted when the wildcard declares none. */
  axes?: VarAxis[];
  /** 8-hex module id, when a module wrote it. */
  moduleId?: string;
  /** Flagged internal — resolves downstream but the assembler strips it from
   *  the rendered prompt. Worth surfacing: a var that produces nothing visible
   *  is exactly the confusion the card exists to kill. */
  internal?: boolean;
  /** How many earlier PRODUCERS this one overrode — distinct modules / nodes,
   *  not write statements. Runtime is last-write-wins, so the card names the
   *  winner and mentions that others exist. Zero when this producer creates
   *  the variable, which is the common case and carries no badge. */
  shadowed: number;
}

/**
 * Producer map for every `$var` visible upstream of `node`.
 *
 * Same chain walk + last-write-wins ordering as {@link collectUpstreamKinds} —
 * this is that function widened to keep identity. Covers all three producer
 * sources: WP_Context modules, WP_ContextInjector rows, and the WP_ContextLoop
 * iteration vars.
 */
export function collectUpstreamProducers(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): Record<string, VarProducer> {
  const chain = upstreamChain(rootGraph, node);
  // Memo on what the map reads (the chain's bodies + modes, node ids and
  // titles): a Context polls this and compared each fresh map against the
  // last by JSON. Same parts → the same (read-only) object.
  const parts: unknown[] = [node.id, ...chainParts(chain)];
  for (const n of chain) parts.push(n.id, n.title);
  const hit = producersMemo.get(node);
  if (chainMemoEnabled && hit && sameParts(hit.parts, parts)) return hit.value;
  const value = computeUpstreamProducers(node, chain);
  producersMemo.set(node, { parts, value });
  return value;
}

const producersMemo = new WeakMap<LiteNodeLike, { parts: unknown[]; value: Record<string, VarProducer> }>();

function computeUpstreamProducers(node: LiteNodeLike, chain: LiteNodeLike[]): Record<string, VarProducer> {

  // Codenames are a WP_Context concept only — assign across the Context nodes
  // in the chain plus the POV node so a name reads the same from anywhere.
  const codenames = assignCodenames([
    ...chain.filter((n) => n.type === "WP_Context").map((n) => n.id),
    node.id,
  ]);
  const labelOf = (n: LiteNodeLike): string => {
    if (n.type === "WP_Context") {
      return codenames.get(String(n.id)) ?? baseCodename(n.id);
    }
    const title = typeof n.title === "string" ? n.title.trim() : "";
    if (title) return title;
    if (n.type === MODEL_INFO_NODE) return "Model Info";
    if (n.type === TOGGLES_NODE) return "Toggles";
    if (isSliderNode(n.type)) return n.type === SLIDER_NODE ? "Slider" : "Slider 2D";
    return n.type === "WP_ContextInjector" ? "Context Injector" : "Context Loop";
  };

  const out: Record<string, VarProducer> = {};
  /** Which producer last wrote each name, so repeat writes from the SAME one
   *  do not inflate the count. See `write` below. */
  const lastWriter = new Map<string, string>();

  /**
   * Record a write, counting PRODUCERS rather than write statements.
   *
   * Several call sites fan out — a derivation writes once per branch, a
   * fixed_values once per row — because which branch fires is not knowable
   * statically and every reachable `target_var` has to appear in the var list.
   * Counting each of those as an override was wrong twice over: a rule with
   * twelve branches all targeting `$env_fx` reported "overrides 11" when at
   * most ONE branch fires, and it reported it even when nothing upstream wrote
   * `$env_fx` at all — so the module that CREATES a variable was described as
   * overriding eleven writes that never existed.
   *
   * Identity is passed in by the caller as `writerKey`, because it cannot be
   * derived from `info` alone: `moduleId` is the LIBRARY uuid, so the same
   * module dropped into two Context nodes shares it while being two genuinely
   * competing writers. Callers key on the node plus the module's per-instance
   * `_uid`. Injector rows and loop vars have no module and fall back to the
   * node plus kind, so two rows of one injector binding the same name read as
   * a single writer — the honest summary, since the injector as a whole is
   * what binds the name.
   */
  const write = (
    name: string,
    info: Omit<VarProducer, "shadowed">,
    writerKey?: string,
  ): void => {
    if (!name) return;
    const who = writerKey ?? `${info.nodeId}:${info.kind}`;
    const prev = out[name];
    const sameWriter = lastWriter.get(name) === who;
    lastWriter.set(name, who);
    out[name] = {
      ...info,
      // Axes survive being overwritten. The engine records a rolled axis in
      // `__wp_axes__` keyed by BINDING at pick time, and a later writer
      // rebinding the same `$var` — a derivation, an injector row — replaces
      // the text without touching that record, so `$outfit.SHOES` still
      // resolves. Replacing the producer wholesale dropped the wildcard's
      // axes the moment anything downstream wrote the same name, which is
      // every real graph: the axis rows vanished one node along the chain.
      ...(info.axes ?? prev?.axes ? { axes: info.axes ?? prev?.axes } : {}),
      shadowed: prev ? (sameWriter ? prev.shadowed : prev.shadowed + 1) : 0,
    };
  };

  // Furthest-upstream → closest, so later writes override earlier ones.
  for (let i = chain.length - 1; i >= 0; i--) {
    const n = chain[i];
    if (isSkippedMode(n)) continue;
    const nodeId = String(n.id);
    const nodeLabel = labelOf(n);

    if (n.type === "WP_ContextInjector") {
      const inj = parseCached<{
        version: 1;
        rows?: Array<{ binding?: string; enabled?: boolean; internal?: boolean }>;
      }>(widgetValue(n, "wp_rows"), { version: 1, rows: [] });
      for (const row of inj.rows ?? []) {
        if (row.enabled !== true) continue;
        write((row.binding ?? "").trim(), {
          kind: "injector", nodeId, nodeLabel, internal: row.internal === true,
        });
      }
      continue;
    }

    if (n.type === MODEL_INFO_NODE) {
      const internal = internalModelVars(n);
      for (const v of MODEL_VARS) write(v, { kind: "model", nodeId, nodeLabel, internal: internal.has(v) });
      continue;
    }

    if (n.type === TOGGLES_NODE) {
      const hidden = staticToggleInternals(n);
      for (const v of Object.keys(staticToggleValues(n))) write(v, { kind: "toggle", nodeId, nodeLabel, internal: hidden.has(v) });
      continue;
    }

    if (isSliderNode(n.type)) {
      const hidden = staticSliderInternals(n);
      for (const v of Object.keys(staticSliderValues(n))) write(v, { kind: "slider", nodeId, nodeLabel, internal: hidden.has(v) });
      continue;
    }

    if (n.type === "WP_ContextLoop") {
      const raw = widgetValue(n, "wp_context_loop_config");
      const cfg = parseCached<{
        iteration_var_name?: string;
        iteration_internal?: boolean;
        total_internal?: boolean;
      }>(typeof raw === "string" ? raw : "", {});
      const baseName = (cfg.iteration_var_name ?? "iteration").trim() || "iteration";
      write(baseName, {
        kind: "loop", nodeId, nodeLabel, internal: cfg.iteration_internal === true,
      });
      write(`${baseName}_total`, {
        kind: "loop", nodeId, nodeLabel, internal: cfg.total_internal === true,
      });
      if (loopValuesWired(n)) write(`${baseName}_value`, { kind: "loop", nodeId, nodeLabel, internal: false });
      continue;
    }

    if (n.type !== "WP_Context") continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    const bundleEnabled = buildBundleEnabledMap(v.bundles);
    for (const m of v.modules) {
      if (!isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
      const moduleName = (m.meta?.name ?? "").trim() || m.type;
      const base = {
        kind: m.type, nodeId, nodeLabel, moduleName, moduleId: m.id,
        internal: m.instance?.internal === true,
      };
      // `_uid` is stamped per module INSTANCE and survives reorders; `m.id` is
      // the shared library uuid, so two copies of one library module in the
      // same node would otherwise look like a single writer.
      const writerKey = `${nodeId}:${(m as { _uid?: string })._uid ?? m.id}`;

      if (m.type === "fixed_values") {
        // Fans out one binding per row.
        const inst = (m.instance ?? {}) as {
          values_overrides?: Array<{ id?: string; name?: string }>;
          enabled_options?: string[] | null;
        };
        const enabledFilter = Array.isArray(inst.enabled_options)
          ? new Set(inst.enabled_options)
          : null;
        const passes = (id: string | undefined): boolean =>
          enabledFilter === null || (typeof id === "string" && enabledFilter.has(id));
        const overrides = Array.isArray(inst.values_overrides) ? inst.values_overrides : null;
        const rows = overrides && overrides.length > 0
          ? overrides
          : ((m.payload ?? {}) as { values?: Array<{ id?: string; name?: string }> }).values ?? [];
        for (const val of rows) {
          if (!passes(val.id)) continue;
          write((val.name ?? "").replace(/^\$/, "").trim(), base, writerKey);
        }
        for (const e of m.entries ?? []) {
          write((e.variable_name ?? "").replace(/^\$/, "").trim(), base, writerKey);
        }
        continue;
      }

      if (m.type === "derivation") {
        // Which branch fires isn't knowable statically, so every reachable
        // target_var counts as a possible write.
        for (const name of derivationTargets(m.payload)) write(name, base, writerKey);
        continue;
      }

      const inst = (m.instance ?? {}) as { variable_binding?: string | null };
      const payload = (m.payload ?? {}) as {
        var_binding?: string;
        output_var?: string;
        tag_groups?: Record<string, string[]>;
        tag_group_kinds?: Record<string, string>;
      };
      const raw = inst.variable_binding ?? payload.var_binding ?? payload.output_var ?? "";
      // `accepts` axes ride along so the template editor can complete
      // `$var.AXIS`. Read from the PAYLOAD because a group's kind is a library
      // fact shared by every instance — unlike `pick_min`/`pick_max`, which are
      // per-instance and therefore cannot be suggested from a library surface.
      const axes: VarAxis[] = [];
      if (m.type === "wildcard") {
        const kinds = payload.tag_group_kinds ?? {};
        // Index over EVERY group so the hue matches the wildcard editor's.
        Object.entries(payload.tag_groups ?? {}).forEach(([axis, tags], hueIndex) => {
          if (kinds[axis] === "accepts") axes.push({ axis, tags: tags ?? [], hueIndex });
        });
      }
      write(
        raw.replace(/^\$/, "").trim(),
        axes.length > 0 ? { ...base, axes } : base,
        writerKey,
      );
    }
  }
  return out;
}

/* -------------------------------------------------------------------- *
 * Static chain resolution — builds the unified upstream-vars map
 * consumed by `collectUpstreamResolved`. Per-kind handling:
 *
 *   - `fixed_values` → literal `entries[].value` /
 *                      `payload.values[].value`.
 *   - `wildcard`     → first option of `payload.options` with
 *                      `$var` / `@{uuid}` substitution against the
 *                      evolving ctx + a wildcard catalog built from
 *                      every chain wildcard payload. Deterministic so
 *                      the preview is stable as users type; runtime
 *                      reseeds randomly each generation.
 *   - `combine`      → `payload.template` filled against ctx so far,
 *                      bound to `payload.output_var`.
 *   - `derivation` / `constraint` / `pipeline` → not simulated.
 *     Derivations depend on per-sample state we can't reproduce in a
 *     static preview; constraints adjust weights, not bindings;
 *     pipeline modules nest other kinds whose own bindings surface
 *     above.
 *
 * Cycle / depth protection: `expandValue` caps recursion at 8 levels,
 * matching the runtime walker's `max_ref_depth`.
 * -------------------------------------------------------------------- */

const MAX_REF_DEPTH = 8;

interface MinimalWildcard {
  options?: Array<{ value?: string; weight?: number; id?: string; is_null?: boolean }>;
  /** The module's name, for a ref shown as the editor shows it (`@Hat`). */
  name?: string;
  var_binding?: string;
  tag_groups?: Record<string, string[]>;
  tag_group_kinds?: Record<string, string>;
}

/** The tag a `$var.AXIS` read previews as, or undefined when no wildcard in
 *  the chain binds `name` with an `accepts` group called `axis`.
 *
 *  Runtime rolls one member of the group per pick; the static preview has no
 *  rng, so it shows the FIRST member — the same deterministic convention the
 *  `@{uuid}` expansion uses when it previews a wildcard as its first option.
 *  Returning undefined for an unknown axis is what keeps the caller from
 *  swallowing an accessor it cannot resolve: `$size.LARGE` where LARGE is not
 *  an axis stays verbatim rather than silently losing text. */
function previewAxisTag(
  catalog: Map<string, MinimalWildcard>,
  name: string,
  axis: string,
): string | undefined {
  for (const wc of catalog.values()) {
    if ((wc.var_binding ?? "").replace(/^\$/, "") !== name) continue;
    if (wc.tag_group_kinds?.[axis] !== "accepts") continue;
    const tags = wc.tag_groups?.[axis] ?? [];
    if (tags.length > 0) return tags[0];
  }
  return undefined;
}

/* ── resolved-chain memo ────────────────────────────────────────────────
 *
 * Every Context node, assembler and injector widget re-resolves its WHOLE
 * upstream chain on each refresh, so a series chain of N Context nodes costs
 * O(N²) per round of polls — and nearly every one of those polls finds nothing
 * changed. Remembering the last answer per chain turns an unchanged poll into
 * a walk plus a few `===` checks.
 *
 * Keyed on the chain's nearest upstream node, so two widgets reading the same
 * chain (a Context node's own pollers, or two nodes fed by the same upstream)
 * share one entry. The entry is valid only while every input
 * `resolveChainStatic` reads is unchanged: the chain's nodes in order, their
 * type and mode, their three widget strings, and the preview-resolver cache
 * (nested `@{uuid}` refs expand from it; it bumps `cacheVersion` on every
 * write). Widget strings compare by reference first, so an unedited 294 KB
 * `wp_modules` value costs a pointer check.
 *
 * Callers get a shallow copy because `collectLocalResolvedForModule` writes
 * sibling bindings into the map it receives.
 */
interface ChainMemo {
  parts: unknown[];
  version: number;
  ctx: Record<string, ResolvedValue>;
  externalRefs: Set<string>;
}
/** Per head node: one entry per view ("base", or "frame/count"). */
const chainMemo = new WeakMap<LiteNodeLike, Map<string, ChainMemo>>();
let chainMemoEnabled = true;

/** @internal test hook — measure or compare against the unmemoised path. */
export function _setChainMemoForTests(on: boolean): void {
  chainMemoEnabled = on;
}

function chainParts(chain: LiteNodeLike[]): unknown[] {
  const parts: unknown[] = [];
  for (const n of chain) {
    parts.push(
      n,
      n.type,
      n.mode,
      widgetValue(n, "wp_modules"),
      widgetValue(n, "wp_rows"),
      widgetValue(n, "wp_context_loop_config"),
    );
    // Model Info's preview reads ANOTHER node (the loader's file name), so
    // its own widgets alone can't key the memo.
    if (n.type === MODEL_INFO_NODE) {
      parts.push(JSON.stringify(staticModelValues(n)), [...internalModelVars(n)].join(","));
    }
    if (n.type === TOGGLES_NODE) parts.push(widgetValue(n, "wp_toggles"));
    if (isSliderNode(n.type)) parts.push(widgetValue(n, "wp_sliders"));
    // Wiring the Loop's `values` input adds `$<name>_value` without
    // touching a widget, so the link has to key the memo too.
    if (n.type === "WP_ContextLoop") parts.push(loopValuesWired(n));
  }
  return parts;
}

function sameParts(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function resolveChainMemo(chain: LiteNodeLike[], view?: FrameView): Record<string, ResolvedValue> {
  if (!chainMemoEnabled || chain.length === 0) return resolveChainStatic(chain, undefined, view);
  const head = chain[0];
  const parts = chainParts(chain);
  const version = previewCacheVersion.value;
  const key = view ? `${view.frame}/${view.count}` : "base";
  let byView = chainMemo.get(head);
  const hit = byView?.get(key);
  if (hit && hit.version === version && sameParts(hit.parts, parts)) {
    // Keep the lazy fetch alive: `ensure` is a no-op for fresh entries, but it
    // retries expired failures and refetches after `markAllStale`.
    if (hit.externalRefs.size) ensurePreviewLookup(hit.externalRefs);
    return { ...hit.ctx };
  }
  const externalRefs = new Set<string>();
  const ctx = resolveChainStatic(chain, externalRefs, view);
  if (!byView) {
    byView = new Map();
    chainMemo.set(head, byView);
  }
  // A frame view is keyed by its frame, so a long loop stepped through
  // frame by frame would grow the map without bound: keep the latest few.
  if (byView.size > 16) byView.clear();
  byView.set(key, { parts, version, ctx: { ...ctx }, externalRefs });
  return ctx;
}

/** One loop frame to resolve the chain at: `frame` is 0-based (`-1` reads
 *  every module at its base state, with no frame override), `count` the
 *  Loop's frame count. */
export interface FrameView {
  frame: number;
  count: number;
}

function resolveChainStatic(
  chain: LiteNodeLike[],
  externalRefs: Set<string> = new Set<string>(),
  view?: FrameView,
): Record<string, ResolvedValue> {
  // First pass: collect every wildcard payload across the whole chain
  // into one `id → payload` catalog so `@{}` refs inside option values
  // can resolve to picked-but-not-yet-walked siblings as well as
  // upstream cousins.
  const catalog = new Map<string, MinimalWildcard>();
  for (const n of chain) {
    if (n.type !== "WP_Context") continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    for (const m of v.modules) {
      if (m.type !== "wildcard" || !m.payload) continue;
      catalog.set(m.id, { ...(m.payload as MinimalWildcard), name: m.meta?.name });
    }
  }

  // Track keys produced by internal-flagged modules. Kept as an
  // out-param attribute on the returned ctx (`__wp_internal_flags__`)
  // so consumers that need to apply prompt-render filtering can do
  // so themselves. Engine fix landed in commit a345bd4: internal vars
  // now propagate across PIPELINE_CONTEXT sockets so downstream
  // Combine / Derivation modules can compose them, and only the final
  // PromptAssembler filters them at render time. Frontend walker
  // mirrors that — return everything, let each consumer (assembler
  // preview vs conflict scanner) decide whether to strip.
  const internalKeys = new Set<string>();

  // Discover `@{uuid}` refs inside chain wildcard options that aren't in
  // the chain catalog — these are nested references that the backend's
  // `embed-bundle` deliberately doesn't transitively walk. Kick off a
  // lazy fetch through preview-resolver so the *next* poll cycle can
  // expand them; this cycle falls back to the resolver's cache + name.
  for (const wc of catalog.values()) {
    for (const opt of wc.options ?? []) {
      const v = opt.value;
      if (typeof v !== "string") continue;
      for (const match of v.matchAll(/@\{([0-9a-f]{8})(?:#[^#:}@{]*)?(?::[^}]*)?\}/g)) {
        if (!catalog.has(match[1])) externalRefs.add(match[1]);
      }
    }
  }
  if (externalRefs.size) ensurePreviewLookup(externalRefs);

  // Second pass: walk chain upstream-first → downstream-last so later
  // writes override earlier ones (matches runtime last-write-wins).
  // Skip nodes whose litegraph mode is mute/bypass — at runtime
  // ComfyUI doesn't execute them, so their module bindings don't
  // appear in the chain's ctx. Static analysis must mirror that or
  // the upstream-vars set lights up references that would actually
  // be unbound at run time (and conversely, hides shadows that would
  // never fire). Bypass routes input → output topologically; the
  // walker already gets that for free because the link still points
  // at the bypassed node — we just skip its OWN contributions.
  const ctx: Record<string, ResolvedValue> = {};
  for (let i = chain.length - 1; i >= 0; i--) {
    const n = chain[i];
    if (isSkippedMode(n)) continue;
    if (n.type === "WP_ContextInjector") {
      // Injector writes ctx[binding] = <upstream value> at runtime.
      // Static walker doesn't have the live value, so stub with the
      // binding name itself so the chip strip + upstream-vars sees
      // the binding exists. Internal-flagged rows still emit the key
      // (it's in ctx for downstream consumers) but get stripped from
      // the public map below — same path WP_Context modules use.
      const raw = widgetValue(n, "wp_rows");
      const inj = parseCached<{
        version: 1;
        rows?: Array<{
          binding?: string;
          enabled?: boolean;
          internal?: boolean;
        }>;
      }>(raw, { version: 1, rows: [] });
      const dbg = (window as unknown as { __wp_inj_walker_log__?: boolean }).__wp_inj_walker_log__;
      if (dbg) {
        // eslint-disable-next-line no-console
        console.log("[wp-inj-walker]", n.id, "raw widget value:", raw, "parsed rows:", inj.rows);
      }
      for (const row of inj.rows ?? []) {
        if (row.enabled !== true) continue;
        const binding = (row.binding ?? "").trim();
        if (!binding) continue;
        ctx[binding] = `$${binding}`;
        if (row.internal === true) internalKeys.add(binding);
        else internalKeys.delete(binding);
      }
      continue;
    }
    if (n.type === MODEL_INFO_NODE) {
      // Real variant/name from the loader's file-name widget; family is a
      // `$model_family` placeholder until pinned or run (needs the loaded model).
      const internal = internalModelVars(n);
      for (const [k, v] of Object.entries(staticModelValues(n))) {
        ctx[k] = v;
        if (internal.has(k)) internalKeys.add(k);
        else internalKeys.delete(k);
      }
      continue;
    }
    if (n.type === TOGGLES_NODE) {
      const hidden = staticToggleInternals(n);
      const cfg = nodeTogglesConfig(n, loopFrame(view?.frame));
      // What `$name.bool` reads: the switch, not the Value it writes
      // (engine `toggles.BOOLS_KEY`, carried on across nodes). Set first, as
      // the node does, so a toggle's own value can read another's switch.
      ctx[TOGGLE_BOOLS_KEY] = JSON.stringify({ ...readToggleBools(ctx), ...toggleBools(cfg) });
      for (const [k, v] of Object.entries(resolveToggleTexts(cfg, ctx, catalog))) {
        ctx[k] = v;
        if (hidden.has(k)) internalKeys.add(k);
        else internalKeys.delete(k);
      }
      continue;
    }
    if (isSliderNode(n.type)) {
      const cfg = nodeSlidersConfig(n, loopFrame(view?.frame));
      const hidden = staticSliderInternals(n);
      // What `$name.num` reads: the number, not the text or word written
      // (engine `sliders.NUMS_KEY`, carried on across nodes). Set first, as
      // the node does, so a slider's own text can read its number.
      ctx[SLIDER_NUMS_KEY] = JSON.stringify({ ...readSliderNums(ctx), ...sliderNums(cfg) });
      const values = resolveSliders(cfg);
      const base = { ...ctx, ...values };
      for (const [k, v] of Object.entries(values)) {
        ctx[k] = hasTemplateSyntax(v) ? expandValue(v, base, catalog, 0) : v;
        if (hidden.has(k)) internalKeys.add(k);
        else internalKeys.delete(k);
      }
      continue;
    }
    if (n.type === "WP_ContextLoop") {
      // Loop stamps `$<iteration_var_name>` + `$<name>_total` into the
      // per-iteration context. Static walker doesn't know the iteration
      // index, so stub with a placeholder ("1" / count) so consumers
      // (assembler insert-var dropdown, conflict scanner) see the keys
      // exist. The runtime emits 1-based values too — keeping the
      // static placeholder aligned avoids the assembler's live-preview
      // showing "0" then a queue-time "1" jump.
      const raw = widgetValue(n, "wp_context_loop_config");
      const cfg = parseCached<{
        iteration_var_name?: string;
        iteration_internal?: boolean;
        total_internal?: boolean;
      }>(typeof raw === "string" ? raw : "", {});
      const baseName = (cfg.iteration_var_name ?? "iteration").trim() || "iteration";
      const totalName = `${baseName}_total`;
      ctx[baseName] = view && view.frame >= 0 ? String(view.frame + 1) : "1";
      ctx[totalName] = view ? String(view.count) : "1";
      if (cfg.iteration_internal === true) internalKeys.add(baseName);
      else internalKeys.delete(baseName);
      if (cfg.total_internal === true) internalKeys.add(totalName);
      else internalKeys.delete(totalName);
      if (loopValuesWired(n)) {
        // The wired text is only known at run time.
        ctx[`${baseName}_value`] = "";
        internalKeys.delete(`${baseName}_value`);
      }
      continue;
    }
    if (n.type !== "WP_Context") continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    const bundleEnabled = buildBundleEnabledMap(v.bundles);
    for (const entry of v.modules) {
      // A loop frame turns modules on or off and patches their instance
      // (`frame_enabled`, `iteration_overrides`), as the engine does per frame.
      const m = view ? frameModule(entry, view.frame) : entry;
      if (!isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
      // Snapshot VALUES, not just keys: an override rebinds an existing key,
      // so a key-presence check never sees it and the flag could not flip.
      const beforeVals = new Map(Object.entries(ctx));
      writeBindings(ctx, m, catalog);
      const isInternal = !!m.instance?.internal;
      for (const k of Object.keys(ctx)) {
        // Written by THIS module = new key or changed value. Last writer wins,
        // so its internal flag replaces whatever an earlier writer set.
        if (!beforeVals.has(k) || beforeVals.get(k) !== ctx[k]) {
          if (isInternal) internalKeys.add(k);
          else internalKeys.delete(k);
        }
      }
    }
  }
  // Internal-flagged keys stay in ctx — engine now propagates them
  // across socket boundaries, so the static walker mirrors that.
  // Stash the flag map on a reserved `__wp_internal_flags__` slot so
  // any consumer that needs the prompt-render filter (assembler) can
  // call `strip_internals` to drop them, while consumers that need
  // the full view (conflict scanner, Combine preview) get every var.
  if (internalKeys.size > 0) {
    const flags: Record<string, boolean> = {};
    for (const k of internalKeys) flags[k] = true;
    ctx["__wp_internal_flags__"] = JSON.stringify(flags);
  }
  return ctx;
}

/** A loop frame for the per-frame Toggles / Slider values: `null` (Base)
 *  without one, or for the `-1` "every module at its base state" view. */
function loopFrame(frame: number | null | undefined): number | null {
  return typeof frame === "number" && frame >= 0 ? frame : null;
}

/** `m` as loop frame `frame` runs it: the frame's instance patch laid
 *  over, and `enabled` the frame's own state. */
function frameModule<M extends ContextWidgetValue["modules"][number]>(m: M, frame: number): M {
  const on = effectiveEnabled(m, frame);
  const patched = withFrameInstance(m, frame) as M;
  if ((patched.enabled !== false) === on) return patched;
  return { ...patched, enabled: on };
}

/** The upstream chain of `node`, nearest first (the walk every collector
 *  shares). */
function upstreamChain(rootGraph: LiteGraphLike, node: LiteNodeLike): LiteNodeLike[] {
  const scope = walkScope;
  const hit = scope?.up.get(node);
  if (hit && hit.root === rootGraph) return hit.list;
  const parents = buildSubgraphParents(rootGraph);
  const seen = new Set<string>([locator(graphOf(node, rootGraph), node)]);
  const chain: LiteNodeLike[] = [];
  let cur = pipelineUpstreamOf(node, graphOf(node, rootGraph), parents);
  while (cur && !seen.has(locator(cur.graph, cur.node))) {
    seen.add(locator(cur.graph, cur.node));
    chain.push(cur.node);
    cur = pipelineUpstreamOf(cur.node, cur.graph, parents);
  }
  scope?.up.set(node, { root: rootGraph, list: chain });
  return chain;
}

/** Most frames the coverage scan looks at. Frames past it are read as the
 *  last one scanned; a loop that long is rare and the scan stays cheap. */
export const MAX_COVERAGE_FRAMES = 1000;

/** The frame count of the first running WP Context Loop in `chain`, or
 *  null when none drives it. */
function chainLoopCount(chain: LiteNodeLike[]): number | null {
  for (const n of chain) {
    if (n.type !== "WP_ContextLoop" || isSkippedMode(n)) continue;
    const raw = widgetNumber(n, "count");
    return Number.isFinite(raw) && raw >= 1 ? Math.min(Math.floor(raw), MAX_COVERAGE_FRAMES) : 1;
  }
  return null;
}

/**
 * The `seed` widget of the Context Loop upstream of `node` in its context
 * chain (WP Seeds' "Base seed from Loop" preview), or null with no Loop. A
 * wired seed reads the widget's last value: the run uses the wire.
 */
export function upstreamLoopSeed(rootGraph: LiteGraphLike, node: LiteNodeLike): number | null {
  for (const n of upstreamChain(rootGraph, node)) {
    if (n.type !== "WP_ContextLoop" || isSkippedMode(n)) continue;
    const raw = widgetNumber(n, "seed");
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  }
  return null;
}

/** 0-based frames below `count` on which some Context module in `chain`
 *  differs from its base (an on/off switch or an instance patch). Every
 *  other frame resolves like the base. */
function overrideFrames(chain: LiteNodeLike[], count: number): number[] {
  const out = new Set<number>();
  const add = (k: number) => {
    if (Number.isInteger(k) && k >= 0 && k < count) out.add(k);
  };
  for (const n of chain) {
    if (n.type !== "WP_Context" || isSkippedMode(n)) continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    for (const m of v.modules) {
      for (const k of Object.keys(m.frame_enabled ?? {})) add(Number(k));
      for (const k of m.disabled_frames ?? []) add(k);
      for (const k of Object.keys(m.iteration_overrides ?? {})) add(Number(k));
    }
  }
  return [...out].sort((a, b) => a - b);
}

/** What a WP Context Loop upstream does to `node`'s variables. */
export interface LoopFrames {
  /** Frames the Loop runs. */
  count: number;
  /** Names set on SOME frames but not all: name → the 0-based frames that
   *  set it (ascending). A name set on every frame, or on none, is absent. */
  partial: Record<string, number[]>;
  /** Every name set on at least one frame. */
  anyFrame: string[];
}

/**
 * Per-frame variable coverage when a WP Context Loop drives `node`, or null
 * when none does. A module switched on (or off) for some frames only, or a
 * frame patch that changes what a module writes, makes its names exist on
 * those frames alone; the Assembler shows them as "on some frames" instead
 * of missing, and the Run check warns only about names no frame sets.
 *
 * Resolves the chain once at its base state and once per frame that carries
 * an override, so a long loop costs as much as its overridden frames.
 */
export function collectLoopFrames(rootGraph: LiteGraphLike, node: LiteNodeLike): LoopFrames | null {
  const chain = upstreamChain(rootGraph, node);
  const count = chainLoopCount(chain);
  if (count == null) return null;
  const keysAt = (frame: number): Set<string> =>
    new Set(Object.keys(resolveChainMemo(chain, { frame, count })).filter((k) => !k.startsWith("__")));
  const base = keysAt(-1);
  const frames = overrideFrames(chain, count);
  const perFrame = new Map(frames.map((k) => [k, keysAt(k)] as const));
  const names = new Set(base);
  for (const keys of perFrame.values()) for (const k of keys) names.add(k);
  const partial: Record<string, number[]> = {};
  for (const name of names) {
    const on: number[] = [];
    for (let k = 0; k < count; k++) {
      const keys = perFrame.get(k) ?? base;
      if (keys.has(name)) on.push(k);
    }
    if (on.length > 0 && on.length < count) partial[name] = on;
  }
  return { count, partial, anyFrame: [...names] };
}

/** What the Context Loop upstream of `node` writes on frame `frame`
 *  (0-based): `$iteration` (1-based), `$iteration_total` and, with its
 *  `values` input wired, `$iteration_value` (only known at run time, so
 *  ""), under the Loop's own variable name; `internal` the ones it marks
 *  internal. Null when no Loop drives `node`. The preview run starts from
 *  these, as each frame of the run does. */
export function loopFrameVars(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  frame: number,
): { vars: Record<string, string>; internal: string[] } | null {
  const chain = upstreamChain(rootGraph, node);
  const count = chainLoopCount(chain);
  const loop = chain.find((n) => n.type === "WP_ContextLoop" && !isSkippedMode(n));
  if (count == null || !loop) return null;
  const cfg = parseCached<{
    iteration_var_name?: string;
    iteration_internal?: boolean;
    total_internal?: boolean;
  }>(widgetValue(loop, "wp_context_loop_config"), {});
  const name = (cfg.iteration_var_name ?? "iteration").trim() || "iteration";
  const k = Math.min(Math.max(0, Math.trunc(frame)), count - 1);
  const vars: Record<string, string> = { [name]: String(k + 1), [`${name}_total`]: String(count) };
  if (loopValuesWired(loop)) vars[`${name}_value`] = "";
  const internal: string[] = [];
  if (cfg.iteration_internal !== false) internal.push(name);
  if (cfg.total_internal !== false) internal.push(`${name}_total`);
  return { vars, internal };
}

/** The sweep block of the Context Loop upstream of `node`, as its config
 *  stores it, when that sweep runs (on, not bypassed); else null. The
 *  preview sends it so each frame pins its swept options and, with "hold
 *  other picks", rolls the rest on frame 0's seed, as the run does. */
export function upstreamLoopSweep(rootGraph: LiteGraphLike, node: LiteNodeLike): Record<string, unknown> | null {
  const loop = upstreamChain(rootGraph, node).find((n) => n.type === "WP_ContextLoop" && !isSkippedMode(n));
  if (!loop) return null;
  const cfg = parseCached<{ bypass?: boolean; sweep?: unknown }>(widgetValue(loop, "wp_context_loop_config"), {});
  const sweep = cfg.sweep;
  if (cfg.bypass === true || !sweep || typeof sweep !== "object" || Array.isArray(sweep)) return null;
  return (sweep as { enabled?: unknown }).enabled === true ? (sweep as Record<string, unknown>) : null;
}

/** Whether a preview of later frames must replay the earlier ones: some
 *  step keeps a variable across frames or has a No repeats row, or a step or `texts` reads
 *  `$name.prev` (engine/frames.py `uses_frames`). */
export function chainUsesFrames(chain: readonly unknown[], texts: readonly string[] = []): boolean {
  const PREV = /(?<!\$)\$[A-Za-z_][A-Za-z0-9_]*(?:\.\d+)?\.prev(?![A-Za-z0-9_])/;
  if (texts.some((t) => PREV.test(t))) return true;
  const json = JSON.stringify(chain);
  return json.includes('"keep":true') || json.includes('"no_repeat":true') || PREV.test(json);
}

/**
 * Like {@link collectUpstreamResolved}, read at one loop frame (0-based):
 * that frame's module switches and instance patches, its `$iteration` and
 * `$iteration_total`. Same as the plain walk when no Loop drives `node`.
 */
export function collectUpstreamResolvedAtFrame(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  frame: number,
): Record<string, ResolvedValue> {
  const chain = upstreamChain(rootGraph, node);
  const count = chainLoopCount(chain);
  if (count == null) return resolveChainMemo(chain);
  return resolveChainMemo(chain, { frame: Math.min(Math.max(0, frame), count - 1), count });
}

/**
 * Upstream names set on at least one frame: {@link collectUpstreamVariables}
 * for a plain chain, and every frame's names when a Loop drives `node`. What
 * the Run check and the subgraph badge test a template against, so a name a
 * frame switches on is not reported as missing.
 */
export function collectUpstreamVariablesAnyFrame(rootGraph: LiteGraphLike, node: LiteNodeLike): string[] {
  const loop = collectLoopFrames(rootGraph, node);
  const base = collectUpstreamVariables(rootGraph, node);
  if (!loop) return base;
  return [...new Set([...base, ...loop.anyFrame])];
}

/** A ref as the engine's tokenizer reads it (`_REF_RE`): uuid, `#name`. */
const MATCH_REF_RE = /@\{([0-9a-f]{8})(?:#([^#:}@{!]*))?(?::((?:[^}!]|!(?!null\}))*))?(?:!([^}]*))?\}/g;

/** `value` as the editor shows it: each `@{uuid}` ref as `@Name` (engine
 *  `_editor_text`). */
function editorText(value: string, catalog: Map<string, MinimalWildcard>): string {
  return value.replace(MATCH_REF_RE, (_m, id: string, cached?: string) =>
    `@${String(catalog.get(id)?.name || cached || id).trim()}`);
}

/** The option "Match variable" takes for `wanted` (engine
 *  `_match_variable_option`): stored text, then editor text, then one level
 *  deep through an option that is a lone ref, whose matching inner option's
 *  text (`inner`) is what the row then writes. */
function matchOption<O extends { value?: string; is_null?: boolean }>(
  pool: O[], wanted: string, catalog: Map<string, MinimalWildcard>,
): { option: O; inner?: string } | undefined {
  const live = pool.filter((o) => !o.is_null && o.value != null);
  const same = (t: string): boolean => t.trim().toLowerCase() === wanted;
  const direct = live.find((o) => same(String(o.value)))
    ?? live.find((o) => String(o.value).includes("@{") && same(editorText(String(o.value), catalog)));
  if (direct) return { option: direct };
  for (const o of live) {
    const lone = new RegExp(`^${MATCH_REF_RE.source}$`).exec(String(o.value).trim());
    const inner = lone ? catalog.get(lone[1] ?? "")?.options ?? [] : [];
    for (const i of inner) {
      if (i.value == null || i.is_null) continue;
      if (same(i.value) || (i.value.includes("@{") && same(editorText(i.value, catalog)))) {
        return { option: o, inner: i.value };
      }
    }
  }
  return undefined;
}

function writeBindings(
  ctx: Record<string, ResolvedValue>,
  m: ContextWidgetValue["modules"][number],
  catalog: Map<string, MinimalWildcard>,
): void {
  if (m.type === "fixed_values") {
    // Mirror `engine/modules/fixed_values_handler.py` two-tier read:
    // overrides win when present, else library payload, else the
    // widget-side `entries` mirror (covers inline-created modules
    // whose payload lives only in entries until first save).
    //
    // `instance.enabled_options` filters which row ids emit bindings
    // (engine `fixed_values_handler.py:64`). Apply the same filter
    // here so disabled rows don't appear in upstream-vars / preview.
    // A value prints `$$` / `@@` as one `$` / `@`, as the engine does.
    const inst = (m.instance ?? {}) as {
      values_overrides?: Array<{ id?: string; name?: string; value?: string }>;
      enabled_options?: string[] | null;
    };
    const enabledFilter = Array.isArray(inst.enabled_options)
      ? new Set(inst.enabled_options)
      : null;
    const passesFilter = (id: string | undefined): boolean =>
      enabledFilter === null || (typeof id === "string" && enabledFilter.has(id));

    const overrides = Array.isArray(inst.values_overrides) ? inst.values_overrides : null;
    if (overrides && overrides.length > 0) {
      for (const val of overrides) {
        if (!passesFilter(val.id)) continue;
        const name = (val.name ?? "").replace(/^\$/, "").trim();
        if (name) ctx[name] = unescapeTemplate(String(val.value ?? ""));
      }
      return;
    }
    // No instance-overrides → entries (UI mirror) + payload.values
    // (library) feed the ctx. `entries` lacks ids, so filter only by
    // matching variable_name back against payload.values (which has
    // the canonical ids). When entries diverge from payload, we trust
    // entries and skip the filter.
    const libValues = (m.payload as { values?: Array<{ id?: string; name?: string; value?: string }> } | undefined)?.values ?? [];
    const libNameToId = new Map<string, string>();
    for (const v of libValues) {
      if (typeof v.name === "string" && typeof v.id === "string") libNameToId.set(v.name, v.id);
    }
    // Both guards matter, and neither is theoretical. This walker runs inside
    // `onConnectionsChange` (see `extension/reactive.ts`), so a throw here does
    // not degrade to an empty preview — it escapes into litegraph's connection
    // handling, and one malformed module breaks canvas interaction for the
    // whole graph. A library payload that carries `payload.values` but no
    // `entries` is enough to trigger it. The other two `entries` readers in
    // this file (the kind scan and the producer walk) already use `?? []`;
    // this one was the outlier.
    for (const e of Array.isArray(m.entries) ? m.entries : []) {
      if (typeof e?.variable_name !== "string") continue;
      const name = e.variable_name.replace(/^\$/, "").trim();
      if (!name) continue;
      const libId = libNameToId.get(e.variable_name);
      if (!passesFilter(libId)) continue;
      ctx[name] = unescapeTemplate(String(e.value ?? ""));
    }
    for (const val of libValues) {
      if (!passesFilter(val.id)) continue;
      const name = (val.name ?? "").replace(/^\$/, "").trim();
      if (name) ctx[name] = unescapeTemplate(String(val.value ?? ""));
    }
    return;
  }
  const p = (m.payload ?? {}) as Record<string, unknown>;
  if (m.type === "wildcard") {
    // Honor `instance.variable_binding` over the library `payload.var_binding`
    // — the engine + the conflict scanner's `bindingNameOf` both resolve the
    // EFFECTIVE binding this way. Reading payload-only made a per-instance
    // rename (e.g. a duplicate's auto-suffixed `$mood_2`) collapse back to the
    // library name here, so the upstream-resolved map keyed by `mood` and
    // cross-node shadow detection missed the renamed twin (the duplicate's
    // `shadows_upstream` "override" badge went missing). Mirrors the combine
    // branch below.
    const overrideBinding = ((m.instance as { variable_binding?: string | null } | undefined)
      ?.variable_binding ?? "").replace(/^\$/, "").trim();
    const binding =
      overrideBinding || (p.var_binding as string | undefined)?.replace(/^\$/, "").trim();
    const options =
      (p.options as
        | Array<{ value?: string; id?: string; sub_categories?: string[]; is_null?: boolean }>
        | undefined) ?? [];
    if (binding && options.length > 0) {
      const inst = (m.instance ?? {}) as {
        pick_min?: unknown; pick_max?: unknown; pick_separator?: unknown;
        match_variable?: unknown;
      };
      const coerce = (v: unknown, dflt: number): number => {
        if (v == null) return dflt;
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : dflt;
      };
      const lo = coerce(inst.pick_min, 1);
      const hi = Math.max(lo, coerce(inst.pick_max, lo));
      // Schema v11: a `$name` in the pool filter reads the run's variables,
      // as the engine does, so the preview narrows by $model_variant too.
      const rawFilter = (m.instance as { category_filter?: unknown } | undefined)?.category_filter;
      const poolInst = (typeof rawFilter === "string" && rawFilter.includes("$")
        ? { ...m.instance, category_filter: bindFilterForRun(rawFilter, (n) => ctx[n], p) }
        : m.instance) as unknown as InstanceLike;
      if (lo === 1 && hi === 1) {
        // "Match variable" (engine `_match_variable_option`): the option
        // whose text equals the variable, else the fallback, else option 0.
        const matchVar = typeof inst.match_variable === "string"
          ? inst.match_variable.replace(/^\$/, "").trim()
          : "";
        let chosen = options[0];
        let deepText: string | undefined;
        if (matchVar) {
          const raw = ctx[matchVar];
          const wanted = typeof raw === "string" ? raw.trim().toLowerCase() : "";
          // Only options this use can pick (category filter + toggles), so a
          // toggled-off option never matches and a toggled-off fallback is
          // never used — as the engine does.
          const pool = options.filter((o) =>
            isEnabled(o as unknown as WildcardOption, poolInst),
          );
          const hit = wanted ? matchOption(pool, wanted, catalog) : undefined;
          deepText = hit?.inner;
          chosen = hit?.option
            ?? pool.find((o) => !o.is_null && (o as { fallback?: boolean }).fallback === true)
            ?? pool[0] ?? options[0];
        }
        ctx[binding] = expandValue(deepText ?? String(chosen.value ?? ""), ctx, catalog, 0);
      } else {
        // SP2a multi-pick: the static resolver isn't seed-faithful (the engine
        // rolls N at random), so show a representative join of the first N
        // options. Mirror the engine POOL via isEnabled — drop the null option
        // + apply enabled_options + category_filter — so the preview never
        // leaks null (a stray leading separator) or filtered-out options. The
        // API-backed preview shows the real seeded roll.
        const pool = options.filter((o) =>
          isEnabled(o as unknown as WildcardOption, poolInst, true),
        );
        const sep = typeof inst.pick_separator === "string" ? inst.pick_separator : ", ";
        const n = Math.min(hi, pool.length);
        const items: string[] = [];
        for (let i = 0; i < n; i++) {
          items.push(expandValue(String(pool[i].value ?? ""), ctx, catalog, 0));
        }
        // Bind a STRUCTURED ListVar (not a pre-joined string) so a downstream
        // `$mood.0` can index the first item — `applyVarAccessor` joins it for
        // a bare `$mood`. Pre-joining lost the per-index access.
        ctx[binding] = { items, sep };
      }
    }
    return;
  }
  if (m.type === "combine") {
    // Honor v2 instance overrides — engine reads
    // `instance.template_override` first (combine_handler.py:64) and
    // `instance.variable_binding` rebinds the output (mirroring
    // wildcard's identity section). Static preview must match so
    // downstream assemblers see the post-edit shape immediately
    // instead of waiting for a queue round-trip.
    const inst = (m.instance ?? {}) as {
      template_override?: string | null;
      variable_binding?: string | null;
    };
    const libBinding = (p.output_var as string | undefined)?.replace(/^\$/, "").trim();
    const overrideBinding = (inst.variable_binding ?? "").replace(/^\$/, "").trim();
    const out = overrideBinding || libBinding;
    const tmpl =
      typeof inst.template_override === "string" && inst.template_override !== ""
        ? inst.template_override
        : String(p.template ?? "");
    if (out) ctx[out] = expandValue(tmpl, ctx, catalog, 0);
    return;
  }
  if (m.type === "derivation") {
    // Best-effort static preview that mirrors engine/modules/
    // derivation_handler.py: each rule evaluates its branches against
    // the current static ctx in order; the first branch whose
    // condition matches fires its action; if none match, the optional
    // ELSE clause fires. Wildcard "static value = first option",
    // fixed_values literals, and the running ctx mutations from
    // earlier modules feed the condition checks, so a derivation
    // that keys off `$mood = "dramatic"` resolves correctly when
    // `$mood` is statically known. Without this, $accent etc. were
    // absent from `collectUpstreamResolved`, which made the pre-run
    // "unresolved $var" scan and the chip-strip icon path both miss
    // derivation outputs.
    const dp = (m.payload ?? {}) as { rules?: Array<{
      branches?: Array<{
        condition?: unknown;
        action?: { target_var?: string; mode?: string; value?: string };
      }>;
      else?: { action?: { target_var?: string; mode?: string; value?: string } };
    }> };
    for (const rule of dp.rules ?? []) {
      let applied = false;
      for (const branch of rule.branches ?? []) {
        if (evalConditionTree<DerivationTest>(branch.condition, (t) => matchDerivationCondition(t, ctx))) {
          for (const a of clauseActions<DerivationActionLike>(branch)) applyDerivationAction(a, ctx, catalog);
          applied = true;
          break;
        }
      }
      if (!applied && rule.else) {
        for (const a of clauseActions<DerivationActionLike>(rule.else)) applyDerivationAction(a, ctx, catalog);
      }
    }
    return;
  }
  // constraint / pipeline: no static binding for preview.
}

type DerivationTest = { var?: string; op?: string; value?: string };
type DerivationActionLike = { target_var?: string; mode?: string; value?: string };


function matchDerivationCondition(
  cond: DerivationTest | undefined,
  ctx: Record<string, ResolvedValue>,
): boolean {
  if (!cond) return false;
  const varName = cond.var ?? "";
  const op = cond.op ?? "";
  const value = cond.value ?? "";
  // SP2a: normalise the stored value to its string form (a multi-pick var is
  // a ListVar — join it; mirrors engine derivation_handler) so the string ops
  // below never run on an object.
  const actual = applyVarAccessor(ctx[varName], undefined);
  // Presence-check ops short-circuit on key presence + non-empty value.
  if (op === "exists") return varName in ctx;
  if (op === "not_exists") return !(varName in ctx);
  if (op === "is_set") return varName in ctx && actual !== "";
  if (op === "is_unset") return !(varName in ctx) || actual === "";
  if (op === "is_empty") return varName in ctx && actual === "";
  if (op === "is_not_empty") return actual !== "";
  if (op === "equals") return actual === value;
  if (op === "not_equals") return actual !== value;
  if (op === "contains") return actual.includes(value);
  if (op === "not_contains") return !actual.includes(value);
  if (op === "is_above" || op === "is_below") {
    // Mirrors engine derivation_handler: a non-number side is false.
    const a = asNumber(actual);
    const b = asNumber(value);
    if (a === null || b === null) return false;
    return op === "is_above" ? a > b : a < b;
  }
  if (op === "matches" || op === "not_matches") {
    // A broken pattern fires neither (mirrors engine derivation_handler).
    try { return new RegExp(value).test(actual) === (op === "matches"); } catch { return false; }
  }
  return false;
}

/** A plain decimal number (engine `_NUMBER_RE`), else null. */
const NUMBER_RE = /^\s*[-+]?(?:\d+(?:\.\d*)?|\.\d+)\s*$/;
function asNumber(text: string): number | null {
  return NUMBER_RE.test(text) ? Number(text) : null;
}

function applyDerivationAction(
  action: { target_var?: string; mode?: string; value?: string } | undefined,
  ctx: Record<string, ResolvedValue>,
  catalog: Map<string, MinimalWildcard>,
): void {
  if (!action) return;
  const target = (action.target_var ?? "").replace(/^\$/, "").trim();
  if (!target) return;
  const mode = action.mode ?? "replace";
  // "Add to negative" / "Replace negative" (schema v8) file words under the
  // variable's negatives and never write the variable — the preview value is
  // unchanged.
  if (isNegativeMode(mode)) return;
  const raw = action.value ?? "";
  const newValue = expandValue(raw, ctx, catalog, 0);
  // SP2a: read the existing target value in string form (join a ListVar)
  // before append/prepend so we never concatenate onto "[object Object]".
  const cur = applyVarAccessor(ctx[target], undefined);
  if (mode === "replace") ctx[target] = newValue;
  else if (mode === "append") ctx[target] = cur + newValue;
  else if (mode === "prepend") ctx[target] = newValue + cur;
}

function expandValue(
  raw: string,
  ctx: Record<string, ResolvedValue>,
  catalog: Map<string, MinimalWildcard>,
  depth: number,
): string {
  if (!raw) return raw;
  if (depth > MAX_REF_DEPTH) return raw;
  // One pass over the text as the engine reads it (`templatePieces`): `$$`
  // and `@@` print one `$` / `@`, `$var` and `@{uuid}` are substituted, and
  // a `{…}` pick stays as written (no rng here). One pass, so an escape is
  // undone exactly once and a value is never re-read as syntax.
  return templatePieces(raw).map((piece) => {
    if (piece.kind === "text") return piece.text;
    if (piece.kind === "pick") return piece.raw;
    if (piece.kind === "var") return expandVar(piece.raw, ctx, catalog);
    if (piece.kind === "math") return expandMath(piece, ctx, catalog, depth);
    return expandRef(piece.raw, piece.uuid, ctx, catalog, depth);
  }).join("");
}

/** A `{= … }` block worked out as the engine does (`workOutMath`); a
 *  block with a pick inside is kept as written (no rng here). */
function expandMath(
  piece: { raw: string; expr: string },
  ctx: Record<string, ResolvedValue>,
  catalog: Map<string, MinimalWildcard>,
  depth: number,
): string {
  return workOutMath(piece.expr, (p) =>
    p.kind === "var" ? expandVar(p.raw, ctx, catalog) : expandRef(p.raw, p.uuid, ctx, catalog, depth),
  ) ?? piece.raw;
}

/** Whether a toggle value needs resolving (mirror of the node's
 *  `_has_syntax`): plain text is left exactly as written. */
function hasTemplateSyntax(text: string): boolean {
  return text.includes("$") || text.includes("{") || text.includes("@");
}

/**
 * A WP Toggles node's variables with their values resolved as the node
 * resolves them (`wp_nodes/toggles_node.py`): a value reads upstream
 * variables and the toggles' own, `$$` / `@@` print one `$` / `@`, and a
 * value read by another is resolved first; the Pick one value goes last.
 */
function resolveToggleTexts(
  cfg: TogglesConfig,
  ctx: Record<string, ResolvedValue>,
  catalog: Map<string, MinimalWildcard>,
): Record<string, string> {
  const values = resolveToggles(cfg);
  const group = cfg.mode === "one" ? cfg.group_var : "";
  const out: Record<string, string> = { ...values };
  const done = new Set<string>();
  const busy = new Set<string>();
  const resolve = (name: string): void => {
    if (done.has(name) || busy.has(name)) return;
    const raw = values[name] ?? "";
    if (hasTemplateSyntax(raw)) {
      busy.add(name);
      for (const r of templateVarReads(raw)) {
        if (r.name !== group && Object.prototype.hasOwnProperty.call(values, r.name)) resolve(r.name);
      }
      busy.delete(name);
      out[name] = expandValue(raw, { ...ctx, ...out }, catalog, 0);
    }
    done.add(name);
  };
  for (const name of Object.keys(values)) if (name !== group) resolve(name);
  if (group && Object.prototype.hasOwnProperty.call(values, group)) resolve(group);
  return out;
}

/** The toggle switches carried in a static ctx (`TOGGLE_BOOLS_KEY`), what
 *  `$name.bool` reads; {} when no Toggles node is upstream. */
export function readToggleBools(ctx: Record<string, ResolvedValue>): Record<string, boolean> {
  const raw = ctx[TOGGLE_BOOLS_KEY];
  if (typeof raw !== "string") return {};
  try {
    const t: unknown = JSON.parse(raw);
    if (!t || typeof t !== "object" || Array.isArray(t)) return {};
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(t)) if (typeof v === "boolean") out[k] = v;
    return out;
  } catch {
    return {};
  }
}

/** The slider numbers carried in a static ctx (`SLIDER_NUMS_KEY`), what
 *  `$name.num` reads; {} when no Slider node is upstream. */
export function readSliderNums(ctx: Record<string, ResolvedValue>): Record<string, string> {
  const raw = ctx[SLIDER_NUMS_KEY];
  if (typeof raw !== "string") return {};
  try {
    const t: unknown = JSON.parse(raw);
    if (!t || typeof t !== "object" || Array.isArray(t)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(t)) if (typeof v === "string" && v) out[k] = v;
    return out;
  } catch {
    return {};
  }
}

/** `$name.num`: the slider's number, else the variable's own value when it
 *  already is a number, else null (mirror of `sliders.lookup_num`). */
export function numOf(ctx: Record<string, ResolvedValue>, name: string, own: string | undefined): string | null {
  const got = readSliderNums(ctx)[name];
  if (got) return got;
  const text = (own ?? "").trim();
  return text && Number.isFinite(Number(text)) ? text : null;
}

/** A `$var` read (+ optional `.K` / `.AXIS` accessor) with its ctx value;
 *  an unknown name (accessor included) stays as written. ctx values are
 *  strings in this static resolver, so applyVarAccessor treats `$s.0` as
 *  `$s` and `$s.K>0` as "" — never leaking the literal ".K" into the
 *  preview. */
function expandVar(
  full: string,
  ctx: Record<string, ResolvedValue>,
  catalog: Map<string, MinimalWildcard>,
): string {
  const { base: name, index, axis } = varAccessorParts(full);
  if (!Object.prototype.hasOwnProperty.call(ctx, name)) return full;
  const base = applyVarAccessor(ctx[name], index);
  // An axis read resolves to a TAG, not to the variable's text. Without
  // this the preview substituted `$outfit` and left `.SHOES` stranded, so
  // both the preview and the resolved line read
  // "a white t-shirt and denim skirt.SHOES" — the accessor looked broken
  // in exactly the editor meant to teach it.
  if (axis == null) return base;
  // `$name.neg` reads the variable's negatives, which the static preview
  // doesn't track: render nothing rather than a stray accessor.
  if (axis === "neg") return "";
  // `$name.prev` reads the previous loop frame, which a static preview of one
  // frame has none of: the first frame reads it as empty too.
  if (axis === "prev") return "";
  // `$name.bool` reads a toggle's on/off: a toggle with a value holds the
  // value while on and nothing while off.
  if (axis === "bool") {
    const on = readToggleBools(ctx)[name];
    if (on !== undefined) return on ? "true" : "false";
    const v = base.trim().toLowerCase();
    return v === "true" || v === "false" ? v : v ? "true" : "false";
  }
  // `$name.num` reads a slider's number whatever the variable holds.
  if (axis === "num") return numOf(ctx, name, base) ?? full;
  const tag = previewAxisTag(catalog, name, axis);
  return tag ?? full;
}

/**
 * Substitute `@{8hex}` with the referenced wildcard's first option,
 * recursively expanded so chains (`@{a}` → "@{b} hat" → "blue hat")
 * flatten. Resolution ladder:
 *   a. chain catalog (sibling/cousin wildcards in any chain Context)
 *   b. lazy preview-resolver cache (background-fetched from DB)
 *   c. preview-resolver name fallback → render `[name]` so users
 *      see something meaningful even before the fetch resolves
 *      a `firstOption`, or for non-wildcard kinds that have no
 *      option to expand
 *   d. raw `@{uuid}` placeholder (last resort — will resolve to
 *      the real value at runtime via the live DB walker)
 *
 * Deep-nesting note: when (b) recurses into a cached firstOption that
 * ITSELF contains `@{}` refs not yet cached, the inner expansion lands
 * back here on the next pass. Cache-miss + fire `ensure()` for that
 * nested uuid so the next 400ms poll has it ready. Chain length N
 * therefore takes ~N polling ticks to fully expand; each tick
 * surfaces one more level instead of stalling at the first miss.
 */
function expandRef(
  full: string,
  uuid: string,
  ctx: Record<string, ResolvedValue>,
  catalog: Map<string, MinimalWildcard>,
  depth: number,
): string {
  const target = catalog.get(uuid);
  const opts = target?.options ?? [];
  if (opts.length) {
    return expandValue(String(opts[0].value ?? ""), ctx, catalog, depth + 1);
  }
  const lk = previewLookup(uuid);
  if (lk?.firstOption !== undefined) {
    return expandValue(lk.firstOption, ctx, catalog, depth + 1);
  }
  if (lk === undefined) {
    // First time we see this uuid in any expansion path — queue it.
    // `ensure` is idempotent + fire-and-forget; subsequent ticks read
    // from cache via the branch above.
    ensurePreviewLookup([uuid]);
  }
  if (lk?.name) return `[${lk.name}]`;
  return full;
}

/**
 * Locator — node ids are unique only within a single LGraph; nested
 * subgraphs reuse the same id space. Pair `(graph.id, node.id)` to dedupe
 * across the whole nested tree.
 */
function locator(graph: LiteGraphLike, node: LiteNodeLike): string {
  return `${graph.id ?? "root"}:${node.id}`;
}

/**
 * BFS downstream from `node` along PIPELINE_CONTEXT edges, collecting every
 * wildcard module's uuid in any reachable WP_Context. Mirror of
 * {@link collectUpstreamWildcardUuids} for the conflict scanner's
 * constraint check — source-in-downstream is bad (source runs after
 * constraint = pick not yet recorded), target-in-downstream is good
 * (target runs after constraint = matrix gets a chance to apply).
 *
 * Skips modules in muted/bypassed nodes (mode 2 / 4) so a constraint
 * referencing a deliberately-disabled future wildcard doesn't get
 * misleading "this is fine" silence.
 *
 * Crosses subgraph boundaries the same way `findDownstreamAssemblers`
 * does (resumes from parent SubgraphNode through SubgraphOutputNode).
 */
export function collectDownstreamWildcardUuids(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): string[] {
  // Per-instance, not deduped. The conflict scanner's count-aware
  // `constraint_orphan_target` check needs the actual number of
  // downstream target instances available to claim — two constraints
  // targeting the same wildcard need two downstream slots. A Set would
  // collapse N siblings to 1, falsely orphaning every constraint past
  // the first when duplicates exist downstream.
  const out: string[] = [];
  for (const down of downstreamReach(rootGraph, node)) {
    // Harvest wildcard uuids when the downstream node is a
    // WP_Context and not muted/bypassed.
    if (down.type !== "WP_Context" || isSkippedMode(down)) continue;
    const v = parseNodeWidget<ContextWidgetValue>(down, "wp_modules", { version: 1, modules: [] });
    const bundleEnabled = buildBundleEnabledMap(v.bundles);
    for (const m of v.modules) {
      if (!isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
      if (m.type === "wildcard") out.push(m.id);
    }
  }
  return out;
}

/**
 * Every node reachable downstream of `node` along PIPELINE_CONTEXT edges, in
 * BFS order (subgraph boundaries crossed, `node` itself left out). Muted and
 * bypassed nodes are kept, since a context passes through them; callers skip
 * their contributions. Shared inside a {@link withWalkCache} scope.
 */
function downstreamReach(rootGraph: LiteGraphLike, node: LiteNodeLike): LiteNodeLike[] {
  const scope = walkScope;
  const hit = scope?.down.get(node);
  if (hit && hit.root === rootGraph) return hit.list;
  const parents = buildSubgraphParents(rootGraph);
  const out: LiteNodeLike[] = [];
  const seen = new Set<string>([locator(graphOf(node, rootGraph), node)]);
  const queue: { graph: LiteGraphLike; node: LiteNodeLike }[] = [
    { graph: graphOf(node, rootGraph), node },
  ];
  while (queue.length) {
    const cur = queue.shift();
    if (!cur) break;
    for (const o of cur.node.outputs ?? []) {
      if (o.type !== "PIPELINE_CONTEXT") continue;
      for (const linkId of outputLinkIds(o)) {
        const link = cur.graph.links[linkId];
        if (!link) continue;
        const stepped = downstreamStep(cur.graph, link, parents);
        if (!stepped) continue;
        const key = locator(stepped.graph, stepped.node);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(stepped.node);
        queue.push({ graph: stepped.graph, node: stepped.node });
      }
    }
  }
  scope?.down.set(node, { root: rootGraph, list: out });
  return out;
}

/**
 * BFS downstream from `node` along PIPELINE_CONTEXT edges, harvesting
 * `@{uuid}` nested-ref uuids found inside any downstream wildcard's
 * option values. Mirrors pair-badge logic (`carrierOptionIdsFor`) so
 * the conflict scanner agrees with the badge: a constraint targeting
 * a wildcard that has no direct downstream instance but IS referenced
 * via `@{}` from a downstream carrier shouldn't warn orphan.
 *
 * One-hop only — pair badge also doesn't transitively chase nested
 * refs across nodes. Local same-node transitive walking is still
 * handled by `localNestedReachAfter` inside `scanConflicts`. The
 * asymmetry is intentional and matches the pair-time engine semantic.
 */
export function collectDownstreamNestedReachUuids(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): string[] {
  const out: string[] = [];
  const reach = new Set<string>();
  // Same regex shape used in pair-badge + dep-graph + tokenize. Uuid
  // captured; `#name` and `:subcat` segments non-capturing.
  const REF_RE = /@\{([0-9a-f]{8})(?:#[^#:}@{]*)?(?::[^}]*)?\}/g;
  const scanValue = (val: unknown): void => {
    if (typeof val !== "string") return;
    for (const match of val.matchAll(REF_RE)) {
      if (!reach.has(match[1])) {
        reach.add(match[1]);
        out.push(match[1]);
      }
    }
  };

  for (const down of downstreamReach(rootGraph, node)) {
    if (down.type !== "WP_Context" || isSkippedMode(down)) continue;
    const v = parseNodeWidget<ContextWidgetValue>(down, "wp_modules", { version: 1, modules: [] });
    const bundleEnabled = buildBundleEnabledMap(v.bundles);
    for (const m of v.modules) {
      if (!isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
      if (m.type === "wildcard") {
        const payload = (m.payload ?? {}) as { options?: Array<{ value?: unknown }> };
        for (const opt of payload.options ?? []) scanValue(opt.value);
      } else if (m.type === "derivation") {
        // Derivation action values can host @{uuid} refs — scan
        // branches[].action.value + else.action.value with the
        // same REF_RE. Mirrors the wildcard option scan above.
        const dp = (m.payload ?? {}) as {
          rules?: Array<{
            branches?: Array<{ action?: { value?: unknown } }>;
            else?: { action?: { value?: unknown } } | null;
          }>;
        };
        for (const r of Array.isArray(dp.rules) ? dp.rules : []) {
          for (const b of Array.isArray(r?.branches) ? r.branches : []) {
            scanValue(b?.action?.value);
          }
          scanValue(r?.else?.action?.value);
        }
      } else if (m.type === "combine") {
        // A combine's template (the use's override first) hosts @{uuid}
        // refs since schema v17.
        const override = (m.instance as { template_override?: unknown } | undefined)?.template_override;
        scanValue(typeof override === "string" && override !== ""
          ? override
          : (m.payload as { template?: unknown } | undefined)?.template);
      }
    }
  }
  return out;
}

/**
 * BFS downstream from `node` along PIPELINE_CONTEXT edges, returning every
 * WP_PromptAssembler in reach. Walks through subgraph boundaries: a
 * SubgraphNode in the chain is unwrapped by following its inputNode slot
 * inside; an outgoing link to the SubgraphOutputNode (target_id === -20)
 * resumes from the parent SubgraphNode's matching named output in the
 * parent graph.
 */
export function findDownstreamAssemblers(rootGraph: LiteGraphLike, node: LiteNodeLike): LiteNodeLike[] {
  const parents = buildSubgraphParents(rootGraph);
  const out: LiteNodeLike[] = [];
  const seen = new Set<string>([locator(graphOf(node, rootGraph), node)]);
  const queue: { graph: LiteGraphLike; node: LiteNodeLike }[] = [
    { graph: graphOf(node, rootGraph), node },
  ];

  while (queue.length) {
    const cur = queue.shift();
    if (!cur) break;
    for (const o of cur.node.outputs ?? []) {
      if (o.type !== "PIPELINE_CONTEXT") continue;
      for (const linkId of outputLinkIds(o)) {
        const link = cur.graph.links[linkId];
        if (!link) continue;
        const stepped = downstreamStep(cur.graph, link, parents);
        if (!stepped) continue;
        const key = locator(stepped.graph, stepped.node);
        if (seen.has(key)) continue;
        seen.add(key);
        if (stepped.node.type === "WP_PromptAssembler") out.push(stepped.node);
        else queue.push({ graph: stepped.graph, node: stepped.node });
      }
    }
  }
  return out;
}

/**
 * The PIPELINE_CONTEXT chain above `node`, closest first (the node itself is
 * not included). Same walk the chip list and producer map use, so callers
 * that act on a writer (Assembler › Mark unused internal) see the chain the
 * Assembler sees. Muted / bypassed nodes are left in; callers skip them.
 */
export function upstreamChainOf(rootGraph: LiteGraphLike, node: LiteNodeLike): LiteNodeLike[] {
  // A copy: the walk may be shared with every other reader in a cache scope.
  return [...upstreamChain(rootGraph, node)];
}

/**
 * Resolve a downstream link target through any subgraph boundaries:
 *   - target_id === -20: link enters the SubgraphOutputNode → resume from
 *     the parent SubgraphNode's matching output in the parent graph.
 *   - target is a SubgraphNode: link enters via SubgraphInputNode proxy →
 *     fan out to each inner consumer (we pick the first; downstream walk
 *     recurses anyway via the BFS queue).
 */
function downstreamStep(
  graph: LiteGraphLike,
  link: LiteLink,
  parents: Map<string, SubgraphParent>,
): { graph: LiteGraphLike; node: LiteNodeLike } | null {
  if (isNodeId(link.target_id, SUBGRAPH_OUTPUT_NODE_ID)) {
    // Find which output of the parent SubgraphNode this proxies, then resume.
    const innerSlot = graph.outputNode?.slots[link.target_slot];
    if (!innerSlot || !graph.id) return null;
    const parent = parents.get(graph.id);
    if (!parent) return null;
    return { graph: parent.graph, node: parent.node };
  }
  const target = graph.getNodeById(link.target_id);
  if (!target) return null;
  // Into a level dot: the target is driven by this node, not fed by it.
  if (isControlInput(target.inputs?.[link.target_slot]?.name)) return null;
  if (isSubgraphNode(target)) {
    // Step into subgraph — find SubgraphInputNode slot matching the input
    // slot's name and follow its first inner link.
    const targetInputName = target.inputs?.[link.target_slot]?.name;
    const inputNode = target.subgraph?.inputNode;
    if (!targetInputName || !target.subgraph || !inputNode) return null;
    const slot = inputNode.slots.find((s) => s.name === targetInputName);
    if (!slot || !slot.linkIds?.length) return null;
    const innerLink = target.subgraph.links[slot.linkIds[0]];
    if (!innerLink) return null;
    const inner = target.subgraph.getNodeById(innerLink.target_id);
    if (!inner) return null;
    return { graph: target.subgraph, node: inner };
  }
  return { graph, node: target };
}

/**
 * BFS downstream from `node` along PIPELINE_CONTEXT edges, returning every
 * downstream WP_Context node in execution order. Walks through subgraph
 * boundaries (same as {@link findDownstreamAssemblers}). Does NOT
 * include `node` itself; the caller is responsible for splicing it in
 * when assembling a full chain (so the caller controls where the
 * "own" position sits relative to the downstream tail).
 *
 * The BFS visit order matches the engine's runtime visit order along
 * each branch — a fan-out into multiple downstream Context nodes is
 * flattened in BFS order (first link first). For the typical linear
 * Context-chain this collapses to plain forward order.
 *
 * Skips mute/bypass nodes (mode 2 / 4) so the pairing scanner doesn't
 * count a deliberately-disabled future Context's wildcards as claim
 * targets.
 */
export function collectDownstreamContextNodes(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): LiteNodeLike[] {
  return downstreamReach(rootGraph, node)
    .filter((n) => n.type === "WP_Context" && !isSkippedMode(n));
}

/**
 * Variables a DOWNSTREAM WP_Context keeps across loop frames (a derivation
 * action with "Keep across frames", schema v15). Feeds the conflict
 * scanner's `keep_set_later`: each node runs every frame before the next
 * node starts, so a node above never sees what a node below keeps.
 */
export function collectDownstreamKeptVars(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
): string[] {
  const out = new Set<string>();
  for (const n of collectDownstreamContextNodes(rootGraph, node)) {
    const v = parseCached<ContextWidgetValue>(
      widgetValue(n, "wp_modules"),
      { version: 1, modules: [] },
    );
    const bundleEnabled = buildBundleEnabledMap(v.bundles);
    for (const m of v.modules) {
      if (m.type !== "derivation" || !isModuleEffectivelyEnabled(m, bundleEnabled)) continue;
      for (const name of keptTargets(m.payload)) out.add(name);
    }
  }
  return [...out].sort();
}

/**
 * Yield every node in `rootGraph` and any nested subgraph, paired with the
 * LGraph that contains it. Use for graph-wide scans (e.g. pre-run
 * validation finding every WP_PromptAssembler regardless of nesting depth).
 */
/** Every node that can run: muted / bypassed nodes and everything inside a
 *  muted / bypassed subgraph are left out. */
function* walkLiveNodes(graph: LiteGraphLike, seen = new Set<LiteGraphLike>()): Generator<LiteNodeLike> {
  if (seen.has(graph)) return;
  seen.add(graph);
  for (const n of graph._nodes ?? []) {
    if (isSkippedMode(n)) continue;
    yield n;
    if (n.subgraph) yield* walkLiveNodes(n.subgraph, seen);
  }
}

export function* walkAllNodes(
  rootGraph: LiteGraphLike,
): Generator<{ graph: LiteGraphLike; node: LiteNodeLike }> {
  const stack: LiteGraphLike[] = [rootGraph];
  while (stack.length) {
    const g = stack.pop();
    if (!g) break;
    for (const n of g._nodes ?? []) {
      yield { graph: g, node: n };
      if (n.subgraph) stack.push(n.subgraph);
    }
  }
}

/**
 * Other `WP_Context` nodes in the graph that hold `uuid` as a wildcard module.
 *
 * A `@{uuid}` ref resolves against its OWN node's modules, then the live
 * library — a catalog never crosses a node boundary (`__wp_catalog__` is
 * rebuilt per node and is not among the cross-node internals). So a wildcard
 * sitting one node upstream is invisible to the ref, even though `$vars` from
 * that node flow downstream perfectly well.
 *
 * That asymmetry is easy to trip over: move a pool into an upstream node and
 * the ref silently switches to the library. This lookup lets the hover card
 * say WHY it fell back, naming the node the user is probably looking at.
 *
 * Walks the whole graph (subgraphs included) rather than just the chain: a
 * node holding the uuid off to one side is exactly as irrelevant to the ref,
 * and just as confusing to look at.
 *
 * Returns node labels — codenames for Context nodes, matching what the rest of
 * the UI calls them. Excludes `selfNode`, whose modules ARE the ref's pool.
 */
export function findWildcardHomesElsewhere(
  rootGraph: LiteGraphLike,
  selfNode: LiteNodeLike,
  uuid: string,
): string[] {
  if (!uuid) return [];
  const contextIds: string[] = [];
  const holders: LiteNodeLike[] = [];
  for (const { node: n } of walkAllNodes(rootGraph)) {
    if (n.type !== "WP_Context") continue;
    contextIds.push(String(n.id));
    if (String(n.id) === String(selfNode.id)) continue;
    const v = parseNodeWidget<ContextWidgetValue>(n, "wp_modules", { version: 1, modules: [] });
    // Disabled modules count: the engine still catalogs them, so a user
    // looking at a greyed-out row is looking at a real pool.
    if (v.modules.some((m) => m.type === "wildcard" && m.id === uuid)) {
      holders.push(n);
    }
  }
  if (holders.length === 0) return [];
  const codenames = assignCodenames(contextIds);
  return holders.map((n) => codenames.get(String(n.id)) ?? baseCodename(n.id));
}

/** A Context Loop's frames as the run emits them: `count` frames, of which
 *  `kept` (0-based) run; frames it bypasses are left out, and a bypassed
 *  Loop runs frame 0 alone (`wp_nodes/context_loop.py`). */
export interface LoopRunFrames { count: number; kept: number[] }

function loopRunFrames(loop: LiteNodeLike): LoopRunFrames {
  const raw = widgetNumber(loop, "count");
  const count = Number.isFinite(raw) && raw >= 1 ? Math.min(Math.floor(raw), MAX_COVERAGE_FRAMES) : 1;
  const cfg = parseCached<{ bypass?: boolean; bypass_frames?: unknown }>(widgetValue(loop, "wp_context_loop_config"), {});
  if (cfg.bypass === true) return { count: 1, kept: [0] };
  const off = new Set(Array.isArray(cfg.bypass_frames) ? cfg.bypass_frames.filter((k) => Number.isInteger(k)) : []);
  const kept = Array.from({ length: count }, (_, k) => k).filter((k) => !off.has(k));
  return { count, kept: kept.length ? kept : Array.from({ length: count }, (_, k) => k) };
}

/**
 * The Context Loop a node with no context wire follows (a "wireless" WP
 * Toggles: lock toggles, mute / bypass switches, BOOLEAN outputs into switch
 * nodes): the Loop that drives the WP Context nodes named in `targets`
 * (codenames, a lock toggle's rows), else the workflow's one running Loop.
 * Null when the node is in a context chain (its own Loop is upstream), or no
 * single Loop fits, or its context output feeds a chain (that runs once).
 */
export function wirelessLoopFrames(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  targets: readonly string[] = [],
): LoopRunFrames | null {
  const loop = wirelessLoop(rootGraph, node, targets);
  return loop ? loopRunFrames(loop) : null;
}

/** The running Context Loop upstream of `node` in its context chain, or null. */
function chainLoop(rootGraph: LiteGraphLike, node: LiteNodeLike): LiteNodeLike | null {
  return upstreamChain(rootGraph, node).find((n) => n.type === "WP_ContextLoop" && !isSkippedMode(n)) ?? null;
}

/** The Loop node a wireless node follows (see `wirelessLoopFrames`), or null. */
function wirelessLoop(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  targets: readonly string[] = [],
): LiteNodeLike | null {
  if (upstreamChain(rootGraph, node).length > 0) return null;
  // Its context output feeding a chain runs once, outside any Loop.
  const ctxOut = node.outputs?.find((o) => o.name === "context");
  if (ctxOut && outputLinkIds(ctxOut).length > 0) return null;
  const contexts: LiteNodeLike[] = [];
  const loops: LiteNodeLike[] = [];
  for (const { node: n } of walkAllNodes(rootGraph)) {
    if (n.type === "WP_Context") contexts.push(n);
  }
  // A Loop inside a muted or bypassed subgraph never runs: it doesn't count.
  for (const n of walkLiveNodes(rootGraph)) {
    if (n.type === "WP_ContextLoop" && !loops.includes(n)) loops.push(n);
  }
  if (targets.length > 0 && contexts.length > 0) {
    const names = assignCodenames(contexts.map((n) => n.id));
    const wanted = new Set(targets);
    for (const c of contexts) {
      if (!wanted.has(names.get(String(c.id)) ?? "")) continue;
      const loop = chainLoop(rootGraph, c);
      if (loop) return loop;
    }
  }
  return loops.length === 1 ? (loops[0] ?? null) : null;
}

/**
 * The nodes whose frames are `loop`'s frames: every node (of a type
 * `wanted` accepts) with `loop` as the running Loop of its context chain,
 * plus wireless WP Toggles that follow it (their lock targets' Loop, else
 * the only Loop). Graph-wide, subgraphs included. Used to move per-frame
 * values when the Loop's sweep is edited (`extension/frame-remap.ts`).
 */
export function nodesFollowingLoop(
  rootGraph: LiteGraphLike,
  loop: LiteNodeLike,
  wanted: (type: string | undefined) => boolean,
): LiteNodeLike[] {
  const out: LiteNodeLike[] = [];
  const id = String(loop.id);
  for (const { node: n } of walkAllNodes(rootGraph)) {
    if (n === loop || !wanted(n.type)) continue;
    const own = chainLoop(rootGraph, n);
    if (own) {
      if (own === loop || String(own.id) === id) out.push(n);
      continue;
    }
    if (n.type !== TOGGLES_NODE) continue;
    const cfg = parseCached<{ rows?: Array<{ lock?: boolean; lock_targets?: Array<{ node?: unknown }> }> }>(
      widgetValue(n, "wp_toggles"),
      {},
    );
    const targets = (cfg.rows ?? []).flatMap((r) =>
      r.lock ? (r.lock_targets ?? []).map((t) => String(t.node ?? "")).filter(Boolean) : [],
    );
    const free = wirelessLoop(rootGraph, n, targets);
    if (free === loop) out.push(n);
  }
  return out;
}

/** A variable this canvas sets at run time, for the manager's AI
 *  (`extension/canvas-facts.ts`). */
export interface CanvasVar {
  name: string;
  source: "injector" | "loop" | "model" | "toggle" | "slider";
  about: string;
}

/**
 * Every run-time variable the canvas sets outside the library: enabled
 * WP_ContextInjector rows, each WP_ContextLoop's (renamable) iteration
 * variables and WP_ModelInfo's. Graph-wide, subgraphs included; bypassed
 * and muted nodes are left out. Names only, plus a short "about" (the
 * row's slot label, the loop's frame count): never the values, which can
 * be anything the user wired in.
 */
export function collectCanvasVars(rootGraph: LiteGraphLike): CanvasVar[] {
  const out: CanvasVar[] = [];
  const add = (name: string, source: CanvasVar["source"], about: string): void => {
    const n = name.trim();
    if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(n) && !n.startsWith("__") && !out.some((v) => v.name === n)) {
      out.push({ name: n, source, about });
    }
  };
  for (const { node: n } of walkAllNodes(rootGraph)) {
    if (isSkippedMode(n)) continue;
    if (n.type === "WP_ContextInjector") {
      const inj = parseCached<{
        rows?: Array<{ binding?: string; enabled?: boolean; kind?: string; slot_label?: string }>;
      }>(widgetValue(n, "wp_rows"), { rows: [] });
      for (const row of inj.rows ?? []) {
        if (row.enabled !== true) continue;
        const from = row.kind === "general" ? "a template row" : `from ${row.slot_label?.trim() || "a wired socket"}`;
        add(row.binding ?? "", "injector", from);
      }
    } else if (n.type === "WP_ContextLoop") {
      const raw = widgetValue(n, "wp_context_loop_config");
      const cfg = parseCached<{ iteration_var_name?: string }>(typeof raw === "string" ? raw : "", {});
      const base = (cfg.iteration_var_name ?? "iteration").trim() || "iteration";
      const count = n.widgets?.find((w) => w.name === "count")?.value;
      const frames = typeof count === "number" ? `, ${count} frames` : "";
      add(base, "loop", `frame number 1 to N${frames}`);
      add(`${base}_total`, "loop", `number of frames${frames}`);
      if (loopValuesWired(n)) add(`${base}_value`, "loop", "this frame's line from the values input");
    } else if (n.type === MODEL_INFO_NODE) {
      for (const v of MODEL_VARS) add(v, "model", "");
    } else if (n.type === TOGGLES_NODE) {
      for (const [v, val] of Object.entries(staticToggleValues(n))) add(v, "toggle", `toggle, now ${val || "nothing picked"}`);
    } else if (isSliderNode(n.type)) {
      const nums = sliderNums(nodeSlidersConfig(n));
      for (const v of Object.keys(staticSliderValues(n))) add(v, "slider", `slider, now ${nums[v] ?? ""}; $${v}.num reads the number`);
    }
  }
  return out.slice(0, 40);
}

/** Library ids the canvas uses and variables its Assemblers read. */
export interface CanvasLibraryUse {
  ids: string[];
  reads: string[];
}

const LIBRARY_REF_RE = /@\{([0-9a-f]{8})/g;
const VAR_READ_RE = /\$([A-Za-z_][A-Za-z0-9_]*)/g;

/**
 * What the library's health page can't see from the library alone: which
 * library items sit on this canvas (each WP_Context's module ids, its
 * bundles' library ids and every `@{uuid}` inside its copies) and which
 * variables the canvas's WP_PromptAssembler templates and WP_FileName names
 * read. Bypassed and muted nodes count too: they are still on the canvas, just switched off.
 * Ids and names only, never values.
 */
export function collectCanvasLibraryUse(rootGraph: LiteGraphLike): CanvasLibraryUse {
  const ids = new Set<string>();
  const reads = new Set<string>();
  for (const { node: n } of walkAllNodes(rootGraph)) {
    if (n.type === "WP_Context") {
      const raw = widgetValue(n, "wp_modules");
      const v = parseCached<ContextWidgetValue>(raw, { version: 1, modules: [] });
      for (const m of v.modules ?? []) if (typeof m.id === "string") ids.add(m.id);
      for (const b of v.bundles ?? []) if (typeof b.library_id === "string") ids.add(b.library_id);
      for (const match of raw.matchAll(LIBRARY_REF_RE)) ids.add(match[1]);
    } else if (n.type === "WP_PromptAssembler") {
      // Each Loop frame's own prompt / negative runs too (`wp_frames`).
      const frames = widgetValue(n, "wp_frames");
      const text = [
        widgetValue(n, "template"),
        widgetValue(n, "negative_template"),
        frameTextsJoined(frames, "template"),
        frameTextsJoined(frames, "negative"),
      ].join(" ");
      for (const match of text.matchAll(VAR_READ_RE)) reads.add(match[1]);
      for (const match of text.matchAll(LIBRARY_REF_RE)) ids.add(match[1]);
    } else if (n.type === "WP_FileName") {
      // `$outfit_` in a name reads `outfit`: count every reading.
      for (const match of widgetValue(n, "wp_file_name").matchAll(VAR_READ_RE)) {
        for (let name = match[1]; name; name = name.slice(0, Math.max(0, name.lastIndexOf("_")))) reads.add(name);
      }
    }
  }
  return { ids: [...ids], reads: [...reads] };
}

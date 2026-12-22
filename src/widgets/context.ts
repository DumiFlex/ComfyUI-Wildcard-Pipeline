import { computed, defineAsyncComponent, h, ref, type Component } from "vue";
import { app } from "#comfyui/app";
import {
  createDomWidgetHost, parseWidgetJson, serializeWidgetJson, emptyContextValue,
  type ContextWidgetValue, type MountTargetNode,
} from "./_shared";
import { listenApi } from "./_listen";
import { attachThemeDetector } from "../extension/theme-detector";
import {
  collectDownstreamNestedReachUuids,
  collectLoopFrames,
  collectDownstreamKeptVars,
  collectDownstreamWildcardUuids,
  collectLocalResolvedForModule,
  collectUpstreamProducers,
  collectUpstreamResolved,
  collectUpstreamVariables,
  collectUpstreamWildcardUuids,
  contextRunSeeds,
  findRootGraph,
  incrementSeed,
  randomSeedSource,
  findWildcardHomesElsewhere,
  hasUpstreamLoopOverridingSeed,
  resolveUpstreamLoopSeed,
  upstreamChainOf,
  type LiteGraphLike,
  type LiteNodeLike,
} from "../extension/graph";
import { collectCrossNodePairingsFull, collectFullChainModules } from "../extension/cross-node-pairings";
import { deriveLoopSeeds, applySeedLocks, effectiveChainSeed } from "../components/shared/seed-derive";
import type { ChainModule, PairingBadge, RowPairings, TargetSelect } from "../extension/constraint-pairs";
import { reactiveFromGraph, stringArrayEqual } from "../extension/reactive";
import { cleanRefs, type LockedRefs } from "../components/context/lock-cycle";
import { restoreLastRun, saveLastRun } from "../extension/last-run-cache";
import { nodeFrameRowSeeds, nodeFrameSeeds, nodeLastPicks, nodeLastRefs, nodeLastUsedPerModule, nodeLastUsedSeed, nodeLoopSeeds, nodeSeedSource, type LastPick } from "../extension/_stashes";
import { parseSeedsConfig, seedRows, SEED_FROM_AUTO, SEED_FROM_OWN } from "../extension/seeds";
import { applyVarAccessor, type ResolvedValue } from "./richTokenize";
import { inputLinkId } from "../extension/slot-links";
import { useNodeFrame } from "../components/context-loop/frame-cursor";
import { frameIndex } from "../extension/frame-values";
import { lastRunOf } from "./toggle-lock-canvas";

/** Shallow-equal map comparator for `reactiveFromGraph` so the
 *  upstream-resolved snapshot only triggers a re-render when its
 *  contents actually change (not just object identity). SP2a: values may be
 *  a `ListVarValue` object (multi-pick) — compare by string form so a freshly
 *  rebuilt list with identical contents doesn't churn the snapshot each poll. */
function stringMapEqual(
  a: Record<string, ResolvedValue>,
  b: Record<string, ResolvedValue>,
): boolean {
  if (a === b) return true;
  const ak = Object.keys(a);
  if (ak.length !== Object.keys(b).length) return false;
  for (const k of ak) {
    if (applyVarAccessor(a[k], undefined) !== applyVarAccessor(b[k], undefined)) return false;
  }
  return true;
}

/** Deep-equal for a constraint's reach selector. Only the SENDER badge
 *  carries `reach` (mode + count + picks); a `target_select` edit in the
 *  modal must flip this so the gated `pairingsRef` re-renders the canvas
 *  chip's reach suffix (·all → ·first → ·n2 → ·pick). Compares mode, count,
 *  and the picks list element-by-element (order-sensitive — the UI appends
 *  picks in toggle order so identical selections share order; a reorder
 *  only costs one harmless extra render). Both-undefined short-circuits true
 *  so the common case (every contributor / carrier badge) never churns. */
function targetSelectEqual(
  a: TargetSelect | undefined,
  b: TargetSelect | undefined,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  if (a.mode !== b.mode || a.count !== b.count) return false;
  const ap = a.picks ?? [];
  const bp = b.picks ?? [];
  if (ap.length !== bp.length) return false;
  for (let i = 0; i < ap.length; i++) {
    const x = ap[i];
    const y = bp[i];
    if (x.kind !== y.kind) return false;
    if (x.kind === "direct" && y.kind === "direct") {
      if (x.uid !== y.uid) return false;
    } else if (x.kind === "nested" && y.kind === "nested") {
      if (x.carrier_uid !== y.carrier_uid || x.option_id !== y.option_id) return false;
    }
  }
  return true;
}

export function pairingBadgeEqual(a: PairingBadge, b: PairingBadge): boolean {
  if (
    a.number !== b.number ||
    a.targetUuid !== b.targetUuid ||
    a.colorIndex !== b.colorIndex ||
    a.isOrphan !== b.isOrphan
  ) return false;
  // SP3 reach: only sender `direct` badges carry it; a selector edit must
  // re-render the chip's reach suffix even when every scalar above is
  // unchanged. targetSelectEqual short-circuits both-undefined, so the
  // overwhelming majority of badges (no reach) don't pay any churn cost.
  if (!targetSelectEqual(a.reach, b.reach)) return false;
  const av = a.via;
  const bv = b.via;
  if (!av && !bv) return true;
  if (!av || !bv) return false;
  if (av.carrierRowKey !== bv.carrierRowKey) return false;
  if (av.optionIds.length !== bv.optionIds.length) return false;
  for (let i = 0; i < av.optionIds.length; i++) {
    if (av.optionIds[i] !== bv.optionIds[i]) return false;
  }
  return true;
}

/** Shallow-equal comparator for the row-pairings Map. Re-renders only
 *  when an entry's `direct` badge OR any `viaInbound` badge actually
 *  changes — gate prevents per-frame poll churn re-rendering every
 *  ContextWidget when nothing's changed. */
export function pairingMapEqual(
  a: Map<string, RowPairings>,
  b: Map<string, RowPairings>,
): boolean {
  if (a === b) return true;
  if (a.size !== b.size) return false;
  for (const [k, av] of a) {
    const bv = b.get(k);
    if (!bv) return false;
    // direct
    if (av.direct === null && bv.direct === null) {
      /* both null — equal */
    } else if (av.direct === null || bv.direct === null) {
      return false;
    } else if (!pairingBadgeEqual(av.direct, bv.direct)) {
      return false;
    }
    // viaInbound
    if (av.viaInbound.length !== bv.viaInbound.length) return false;
    for (let i = 0; i < av.viaInbound.length; i++) {
      if (!pairingBadgeEqual(av.viaInbound[i], bv.viaInbound[i])) return false;
    }
    // contributors (SP3 mark-all): the authoritative per-row coverage list
    // the badge cluster renders. A reach edit can add/drop a NON-FIRST
    // contributor without touching `direct` (which mirrors only
    // contributors[0]), so the cluster would keep a stale chip count unless
    // we compare the full list here.
    if (av.contributors.length !== bv.contributors.length) return false;
    for (let i = 0; i < av.contributors.length; i++) {
      if (!pairingBadgeEqual(av.contributors[i], bv.contributors[i])) return false;
    }
  }
  return true;
}

/** The extra fields `computeConstraintDeadEnds` depends on. Constraints
 *  are small; for wildcards only weights, tags and the fallback flag. */
function deadEndSig(m: ChainModule): string {
  const p = m.payload as {
    options?: Array<{ weight?: unknown; fallback?: unknown; sub_categories?: unknown }>;
    matrix?: unknown;
    exceptions?: unknown;
    source_wildcard_id?: unknown;
    target_wildcard_id?: unknown;
    tag_group_kinds?: unknown;
  };
  const head = `${m.enabled === false ? 0 : 1}|${m.instance ? JSON.stringify(m.instance) : ""}`;
  if (m.type === "constraint") {
    return `${head}|${JSON.stringify([p.source_wildcard_id, p.target_wildcard_id, p.matrix, p.exceptions])}`;
  }
  if (m.type !== "wildcard" || !Array.isArray(p.options)) return head;
  const opts = p.options
    .map((o) => `${String(o?.weight ?? "")}${o?.fallback === true ? "!" : ""}:${
      Array.isArray(o?.sub_categories) ? o.sub_categories.join(",") : ""}`)
    .join(";");
  return `${head}|${opts}|${p.tag_group_kinds ? JSON.stringify(p.tag_group_kinds) : ""}`;
}

/** Per-entry fingerprint for the cross-node chain gate. Only the fields
 *  the constraint modal reads off a `ChainModule` participate — id, type,
 *  display name, and the wildcard-resolution payload bits (var_binding,
 *  sub_categories, option values + ids). Cheaper + more churn-stable than
 *  deep-equal on the whole payload, while still flipping when an edit the
 *  modal can observe lands. Mirrors the gating discipline the other
 *  chain-derived polls use. The `deadEndSig` part covers what the
 *  constraint dead-end check reads (weights, fallback, tags, matrix,
 *  instance overrides), so an edit in another node re-checks it. */
function chainModuleSig(m: ChainModule): string {
  const p = m.payload as {
    var_binding?: unknown;
    sub_categories?: unknown;
    options?: Array<{ id?: unknown; value?: unknown }>;
  };
  const subs = Array.isArray(p.sub_categories) ? p.sub_categories.join("") : "";
  const opts = Array.isArray(p.options)
    ? p.options.map((o) => `${String(o?.id ?? "")}=${String(o?.value ?? "")}`).join("")
    : "";
  return [
    m.id,
    m.rowKey,
    m.type,
    m.displayName ?? "",
    typeof p.var_binding === "string" ? p.var_binding : "",
    subs,
    opts,
    deadEndSig(m),
  ].join("");
}

/** Order-sensitive equality for the flattened chain. Re-renders only
 *  when an entry appears, disappears, moves, or changes a modal-visible
 *  field — gate prevents per-poll churn re-rendering every ContextWidget
 *  when the chain is structurally unchanged. */
function chainModulesEqual(a: ChainModule[], b: ChainModule[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    // Entries are reused while their node's body is unedited
    // (`collectFullChainModules`), so most compare by reference.
    if (a[i] === b[i]) continue;
    if (chainModuleSig(a[i]) !== chainModuleSig(b[i])) return false;
  }
  return true;
}

/** Chain walkers recompute only when the graph revision moves
 *  (`reactiveFromGraph` `gated`): ten of them per node, each walking the
 *  whole chain, were what saturated a long chain's idle canvas. */
const GATED = { gated: true } as const;

const ContextWidget = defineAsyncComponent(() => import("../components/context/ContextWidget.vue"));

type ContextNode = LiteNodeLike & MountTargetNode;

export function create(node: ContextNode, inputName: string) {
  /** The value's `seed_from` (ContextWidget reports it). */
  const seedFrom = ref<string>(SEED_FROM_AUTO);
  /** The seed the last run used and where it came from. */
  const lastSeed = ref<{ seed: number; source: string } | null>(null);
  const initial = serializeWidgetJson(parseWidgetJson<ContextWidgetValue>("", emptyContextValue()));
  // Reactive `initialJson` prop — workflow load races (setValue can fire
  // before the async SFC chunk mounts) are handled by the SFC's watch on this
  // prop. No imperative remount, no focus loss on edits.
  const currentJson = ref(initial);
  /** A row rolls in order. Its own ref, because an edit in the widget doesn't
   *  move `currentJson` (that one only carries restored values in). */
  const rollsInOrder = ref(false);
  const readsInOrder = (json: string): boolean => json.includes('"in_order":true');

  // State-driven minWidth, updated by ContextWidget's
  // `onRequestMinWidth` callback (formula based on conflict + state-
  // badge presence). Initial value covers the footer-driven baseline
  // before Vue mounts and emits. Pull-based via computeLayoutSize;
  // see injector.ts + _shared.ts for the architecture.
  let dynamicMinWidth = 380;

  const wrapper: Component = {
    setup() {
      const upstreamVars = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          // `app.graph` is the *currently visible* graph in ComfyUI —
          // when the user double-clicks into a subgraph it shifts to
          // that subgraph, leaving cross-graph upstream walks broken
          // for any WP_Context still mounted in the (no-longer-active)
          // root. Climb from `node.graph` (the LGraph this node
          // actually belongs to) up to the topmost graph so the
          // walker's `getNodeById(upstream_id)` always hits the right
          // node space, regardless of canvas focus state.
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          const result = collectUpstreamVariables(rootGraph, node);
          // Diagnostic: when `window.__wp_walker_log__` is set, log every
          // walker output for this node. Use to debug "cross-node
          // missing-var false positive": pin the dot to a Context node
          // visibly upstream-wired, set the flag, and read the console
          // to see what root-graph identity the walker got + what it
          // returned. Production is silent unless the flag is on.
          const dbg = (window as unknown as { __wp_walker_log__?: boolean }).__wp_walker_log__;
          if (dbg) {
            // eslint-disable-next-line no-console
            console.log("[wp-walker]", {
              nodeId: node.id,
              nodeGraphId: startGraph?.id ?? "root",
              appGraphId: (app.graph as unknown as { id?: string })?.id ?? "root",
              rootGraphId: rootGraph?.id ?? "root",
              firstInputLink: inputLinkId(node.inputs?.[0]),
              upstreamVars: result,
            });
          }
          return result;
        },
        stringArrayEqual,
        GATED,
      );
      // Per-module seed reader. For each module we snapshot the
      // seed it ACTUALLY rolled with on the last queue:
      //   - locked module → its `instance.locked_seed`
      //   - unlocked module → the chain seed (= the Context node's
      //     `seed` widget value at the moment beforeQueued fired,
      //     before control_after_generate rotated)
      //
      // Kind-agnostic: the engine pipeline emits a `seed` field on
      // every trace entry (engine/pipeline.py:181-193), and
      // WP_Context's `module_seeds` UI payload derives the per-module
      // map from those traces. So wildcard / combine / fixed_values
      // modules all flow through the SAME path — there's no kind-
      // gated branch here. Lock-toggle defaults pull from this map
      // so re-locking after a run captures the seed THIS specific
      // module used. Falls through to chain-level snapshot for
      // callers without a module context.
      // Mirror the upstream-vars walker for wildcard uuids — needed so
      // the conflict scanner can validate constraint source/target
      // references against modules in the upstream chain. Same
      // reactivity story (poll + onConnectionsChange + graph-loaded).
      const upstreamUuids = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return collectUpstreamWildcardUuids(rootGraph, node);
        },
        stringArrayEqual,
        GATED,
      );

      // WHO writes each upstream `$var` — module + owning node, last-write-wins.
      // Feeds the var-chip hover card, which previously could only say a var
      // existed, not where its value comes from. Same walker cadence as the
      // vars/uuids readers above.
      const upstreamProducers = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return collectUpstreamProducers(rootGraph, node);
        },
        // Cheap structural compare — the walker rebuilds the object each poll,
        // so identity comparison would re-render on every tick.
        (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b),
        GATED,
      );

      // Same idea, downstream — lets the scanner distinguish
      // target-in-downstream (good) from target-missing (bad), and
      // emit `constraint_source_in_downstream` instead of the
      // catch-all "source missing" when the user wired the source
      // wildcard into a future Context node.
      const downstreamUuids = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return collectDownstreamWildcardUuids(rootGraph, node);
        },
        stringArrayEqual,
        GATED,
      );

      // Cross-node nested-reach set — pairs the pair-badge `↪×N` carrier
      // logic with the scanner so constraints landing on a downstream
      // via-nested carrier don't get a stale `constraint_orphan_target`
      // warning. Same reactivity wiring as the other walkers.
      const downstreamNestedReach = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return collectDownstreamNestedReachUuids(rootGraph, node);
        },
        stringArrayEqual,
        GATED,
      );

      // Variables a downstream Context keeps across frames, for the
      // scanner's `keep_set_later`.
      const downstreamKept = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          return collectDownstreamKeptVars(findRootGraph(startGraph), node);
        },
        stringArrayEqual,
        { gated: true },
      );

      // The seed this node runs on is random after each run: rows in order
      // jump about, so the scanner warns and the row offers to fix it. Only
      // read while a row is in order.
      const orderGraph = (): LiteGraphLike => findRootGraph(
        (node as unknown as { graph?: LiteGraphLike }).graph
        ?? (app.graph as unknown as LiteGraphLike),
      );
      const randomSeed = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => (rollsInOrder.value ? randomSeedSource(orderGraph(), node) : null),
        Object.is,
        { gated: true, triggers: [rollsInOrder] },
      );
      const onIncrementSeed = (): void => {
        if (!incrementSeed(orderGraph(), node)) return;
        randomSeed.value = randomSeedSource(orderGraph(), node);
      };

      // Cross-node pairing badges. Flat map keyed by `${nodeId}#${_uid}`
      // so duplicate library instances + cross-node rows don't collide.
      // Polled via the same `reactiveFromGraph` machinery the other
      // chain-derived props use so the badge updates on graph edits +
      // workflow loads without manual wiring. The comparator does a
      // shallow map equality check by entry — re-rendering only when a
      // badge appears, disappears, or changes shape.
      const pairingsRef = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return collectCrossNodePairingsFull(rootGraph, node);
        },
        pairingMapEqual,
        GATED,
      );

      // Flattened cross-node module chain (upstream + own + downstream
      // WP_Context modules in execution order). Threaded down to the
      // constraint modal so it can resolve a source/target wildcard that
      // lives in ANOTHER Context node, not just this node's siblings.
      //
      // Perf: this is a SECOND walk — `collectCrossNodePairingsFull`
      // above already runs `collectFullChainModules` internally, so the
      // flatten happens twice per poll tick. The flatten is O(chain
      // modules) with one widget-JSON parse per Context node in the
      // chain; bounded and cheap next to the conflict scanner. Sharing
      // one walk would mean either restructuring the gated pairing poll
      // (loses its `pairingMapEqual` re-render gate) or changing
      // cross-node-pairings.ts (out of scope here). The `chainModulesEqual`
      // gate suppresses re-render churn when the chain is unchanged, so
      // the only added cost is the recompute itself, not extra renders.
      const chainModulesRef = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return collectFullChainModules(rootGraph, node);
        },
        chainModulesEqual,
        GATED,
      );

      // Per-name resolved snapshot — drives the combine modal's
      // live-preview pane so the user sees `red portrait` instead of
      // `$style portrait` while editing. Same walker the assembler
      // preview uses, so the modal preview matches the canvas
      // assembler text. Static fallback only — when an API-backed
      // resolution is available it'd shadow this; for now this is
      // the same map AssemblerHelper renders before its async
      // /wp/api/preview/resolve roll settles.
      const upstreamResolved = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return collectUpstreamResolved(rootGraph, node);
        },
        stringMapEqual,
        GATED,
      );

      // Litegraph mode poll — when the user mutes (mode 2) or bypasses
      // (mode 4) a Context node, the body of the DOM widget should
      // visually dim so the muted state is obvious. Litegraph dims the
      // title/border natively but leaves DOM-rendered widget content at
      // full opacity. Cheap to track here via the same polling fallback
      // that already drives upstreamVars — modes only change on user
      // action, but litegraph doesn't fire an event we can hook.
      const nodeMode = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => (node as unknown as { mode?: number }).mode ?? 0,
        Object.is,
      );

      // Upstream Loop is overriding `seed`? If yes, grey out the local
      // `seed` stock widget so the user reads "this value is dead while
      // the Loop drives it". Mirrors the seed-list lock pattern.
      // The walker climbs the pipeline-context chain (subgraph-aware)
      // and checks each WP_ContextLoop's widget config — at most one
      // Loop sits upstream so the cost is bounded. Polled via the same
      // `reactiveFromGraph` machinery so the lock updates immediately
      // when the user toggles the Loop's override or wires it in.
      const upstreamLoopOverrides = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const rootGraph = findRootGraph(startGraph);
          return hasUpstreamLoopOverridingSeed(rootGraph, node);
        },
        Object.is,
        GATED,
      );
      // Frames the upstream Context Loop runs (1 without one), and the frame
      // this node shows: its own frame bar's pick, else the Loop's Edit frame.
      const loopFrames = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          return collectLoopFrames(findRootGraph(startGraph), node as unknown as LiteNodeLike)?.count || 1;
        },
        Object.is,
        GATED,
      );
      const nodeFrame = useNodeFrame();
      const shownFrame = computed(() => frameIndex(nodeFrame.frame.value, loopFrames.value));
      // What this node's "Seed from" can pick: a Loop upstream, and the rows
      // of every WP Seeds node upstream (muted / bypassed ones left out).
      const seedSources = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const startGraph =
            (node as unknown as { graph?: LiteGraphLike }).graph
            ?? (app.graph as unknown as LiteGraphLike);
          const chain = upstreamChainOf(findRootGraph(startGraph), node as unknown as LiteNodeLike);
          const live = chain.filter((n) => {
            const mode = (n as { mode?: number }).mode;
            return mode !== 2 && mode !== 4;
          });
          const rows: string[] = [];
          for (const n of live) {
            if (n.type !== "WP_Seeds") continue;
            const raw = (n as { widgets?: Array<{ name?: string; value?: unknown }> }).widgets
              ?.find((w) => w.name === "wp_seeds")?.value;
            for (const r of seedRows(parseSeedsConfig(raw))) {
              if (r.name.trim() && !rows.some((x) => x.toLowerCase() === r.name.trim().toLowerCase())) rows.push(r.name.trim());
            }
          }
          return { loop: live.some((n) => n.type === "WP_ContextLoop"), rows };
        },
        (a, b) => a.loop === b.loop && stringArrayEqual(a.rows, b.rows),
        { gated: true },
      );
      // Toggle the `seed` stock widget's `disabled` flag in lockstep
      // with the upstream-override state. Using a render-side effect
      // (call inside the render thunk) keeps the lock cheap — no
      // separate watch / dispose dance, no leak. `setDirtyCanvas`
      // forces litegraph to repaint the greyed-out style on the same
      // tick instead of waiting for the next user interaction.
      function syncSeedWidgetGate(disabled: boolean): void {
        const widgets = (node as unknown as {
          widgets?: Array<{ name?: string; disabled?: boolean }>;
        }).widgets;
        if (!widgets) return;
        const seedWidget = widgets.find((w) => w.name === "seed");
        if (!seedWidget) return;
        if (seedWidget.disabled === disabled) return;
        seedWidget.disabled = disabled;
        (node as unknown as {
          setDirtyCanvas?: (a: boolean, b: boolean) => void;
        }).setDirtyCanvas?.(true, true);
      }

      /** Resolved-var map from THIS module's perspective — includes
       *  upstream-chain bindings AND sibling bindings produced
       *  earlier in the same node, while excluding the asking module
       *  itself (so it doesn't read its own about-to-be-emitted
       *  binding). Drives the combine modal's live-preview pane.
       *  Function (vs static prop) because the answer depends on
       *  which module the modal is currently editing. */
      function localResolvedReader(moduleId?: string): Record<string, ResolvedValue> {
        const startGraph =
          (node as unknown as { graph?: LiteGraphLike }).graph
          ?? (app.graph as unknown as LiteGraphLike);
        const rootGraph = findRootGraph(startGraph);
        return collectLocalResolvedForModule(rootGraph, node, moduleId);
      }

      function lastUsedSeedReader(moduleId?: string): number | null {
        restoreLastRun(node);
        const perModule = nodeLastUsedPerModule.get(node);
        if (moduleId && perModule && typeof perModule[moduleId] === "number") {
          return perModule[moduleId];
        }
        const v = nodeLastUsedSeed.get(node);
        return typeof v === "number" && Number.isFinite(v) ? v : null;
      }

      // The option a wildcard use picked last run (lock value). With a frame
      // active, what it picked on that frame; null when unknown.
      function lastPickReader(uid: string, frame: number | null): LastPick | null {
        restoreLastRun(node);
        const picks = nodeLastPicks.get(node);
        if (!picks) return null;
        const v = frame != null ? picks.frames.get(frame)?.[uid] : picks.all[uid];
        return v ?? null;
      }

      // The picks inside that use's picked option(s) last run (nested refs
      // by spot + the text's seed), for a value lock to hold too.
      function lastRefsReader(uid: string, frame: number | null): LockedRefs | null {
        restoreLastRun(node);
        const refs = nodeLastRefs.get(node);
        if (!refs) return null;
        const v = frame != null ? refs.frames.get(frame)?.[uid] : refs.all[uid];
        return v ?? null;
      }

      // Per-frame seed reader for the iteration-frame lock. Computes the seed
      // THIS module rolls at frame #k WITHOUT a run, mirroring the engine:
      // resolve the upstream Loop's derived series (base + strategy + the Loop's
      // own per-iteration locks) and feed it through effectiveChainSeed exactly
      // like wp_nodes/context_node.py. Null when no frame active / no Loop /
      // frame out of range — caller then falls back to the stored seed.
      function frameSeedReader(frame: number, uid?: string): number | null {
        if (!Number.isInteger(frame) || frame < 0) return null;
        // A row No repeats rolled again that frame has a seed of its own.
        const own = uid ? nodeFrameRowSeeds.get(node)?.get(frame)?.[uid] : undefined;
        if (typeof own === "number") return own;
        // What this node itself ran with on that frame last run (any Seed
        // from source: Loop, own, a WP Seeds row).
        const ran = nodeFrameSeeds.get(node)?.get(frame);
        if (typeof ran === "number") return ran;
        // Prefer the seed THIS frame ACTUALLY rolled last run — captured from
        // the Loop's derived series in the run's UI payload (see onExecuted).
        // This is the PREVIOUS run's value, which is what "lock to reproduce"
        // needs; it survives control_after_generate=randomize rotating the
        // live seed widget to the NEXT run's seed.
        const captured = nodeLoopSeeds.get(node);
        if (Array.isArray(captured) && frame < captured.length
            && typeof captured[frame] === "number") {
          return captured[frame];
        }
        // No run captured yet (cold start) / Loop not driving seeds → compute
        // from the current Loop config. Exact for fixed control; for randomize
        // before any run there's nothing better than the about-to-run series.
        const startGraph =
          (node as unknown as { graph?: LiteGraphLike }).graph
          ?? (app.graph as unknown as LiteGraphLike);
        const rootGraph = findRootGraph(startGraph);
        // A row in order runs on its place in the list, not on the node's seed.
        const rows = uid
          ? parseWidgetJson<ContextWidgetValue>(currentJson.value, emptyContextValue()).modules : [];
        const row = rows.find((m) => (m._uid ?? m.id) === uid);
        if (row?.instance?.in_order === true) {
          const order = contextRunSeeds(rootGraph, node, frame)?.order;
          if (order) return row.instance.seed_scope === "hold" ? order[1] : order[0];
        }
        const loop = resolveUpstreamLoopSeed(rootGraph, node);
        const seedWidget = (node as unknown as {
          widgets?: Array<{ name?: string; value?: unknown }>;
        }).widgets?.find((w) => w.name === "seed");
        const nodeSeedRaw = Number(seedWidget?.value);
        const nodeSeed = Number.isFinite(nodeSeedRaw) ? nodeSeedRaw : 0;
        if (loop && loop.overrideSeed) {
          if (frame >= loop.count) return null;
          const series = applySeedLocks(
            deriveLoopSeeds(loop.baseSeed, loop.count, loop.strategy),
            loop.seedLocks as unknown as Record<number, number>,
          );
          return effectiveChainSeed(nodeSeed, series[frame], frame);
        }
        // No override (or no Loop): the per-node widget seed varies per
        // iteration via the loop_index XOR — same path as a base-off override.
        return effectiveChainSeed(nodeSeed, null, frame);
      }
      // Which OTHER Context nodes hold a given wildcard uuid. A `@{}` ref only
      // ever sees its own node's modules plus the library — a catalog never
      // crosses a node boundary — so a pool moved one node upstream silently
      // stops being used. The hover card calls this to say so by name.
      //
      // A plain function, not a `reactiveFromGraph` ref: it walks the WHOLE
      // graph and is only ever called while a hover card is open, so polling
      // it on the 400ms cadence would burn work nobody reads.
      const wildcardHomesReader = (uuid: string): string[] => {
        const startGraph =
          (node as unknown as { graph?: LiteGraphLike }).graph
          ?? (app.graph as unknown as LiteGraphLike);
        return findWildcardHomesElsewhere(findRootGraph(startGraph), node, uuid);
      };

      return () => {
        // Reactive lock: read the upstream-override ref inside the
        // render thunk so Vue tracks it. `syncSeedWidgetGate` is a
        // no-op when the value hasn't changed, so this is safe to
        // call on every render. Doing it here keeps the lock tied
        // to the SFC lifecycle — no separate watch/dispose to leak.
        // The seed widget is greyed out while something else picks the seed:
        // the Loop's override on Auto, or a Loop / WP Seeds row picked.
        const from = seedFrom.value;
        syncSeedWidgetGate(from === SEED_FROM_AUTO ? upstreamLoopOverrides.value : from !== SEED_FROM_OWN);
        return h(ContextWidget, {
          nodeId: node.id,
          initialJson: currentJson.value,
          upstreamVars: upstreamVars.value,
          upstreamProducers: upstreamProducers.value,
          wildcardHomesReader,
          upstreamResolved: upstreamResolved.value,
          localResolvedReader,
          upstreamWildcardUuids: upstreamUuids.value,
          downstreamWildcardUuids: downstreamUuids.value,
          downstreamNestedReachUuids: downstreamNestedReach.value,
          downstreamKeptVars: downstreamKept.value,
          randomSeed: randomSeed.value,
          onIncrementSeed,
          pairings: pairingsRef.value,
          chainModules: chainModulesRef.value,
          nodeMode: nodeMode.value,
          lastUsedSeedReader,
          frameSeedReader,
          frameCount: loopFrames.value,
          frame: shownFrame.value,
          onPickFrame: nodeFrame.pick,
          lastRunReader: () => lastRunOf(node),
          lastPickReader,
          lastRefsReader,
          seedSources: seedSources.value,
          lastSeed: lastSeed.value,
          onSeedFrom: (v: string) => {
            seedFrom.value = v;
          },
          onChange: (json: string) => {
            rollsInOrder.value = readsInOrder(json);
            host.setValue(json);
          },
          onRequestMinWidth: (w: number) => {
            if (w === dynamicMinWidth) return;
            dynamicMinWidth = w;
            host.requestRelayout();
          },
        });
      };
    },
  };

  const host = createDomWidgetHost(node, inputName, wrapper, {
    initialValue: initial,
    minHeight: 80,
    // Pull-based — getter reads the latest dynamicMinWidth on every
    // litegraph relayout. ContextWidget's `onRequestMinWidth` updates
    // the var + calls host.requestRelayout when conflict / state-badge
    // presence changes.
    minWidth: () => dynamicMinWidth,
    // Height tracks content. Without this, a user-dragged tall node
    // sticks at that height and the collapse-modules animation can't
    // shrink the node back down. Width still preserves user drag.
    autoHeight: true,
    onValueRestored: (v: string) => {
      // Workflow load — push the restored value into the reactive prop so the
      // SFC picks it up whether it has already mounted or not.
      if (v !== currentJson.value) currentJson.value = v;
      rollsInOrder.value = readsInOrder(v);
    },
  });
  host.onCleanup(attachThemeDetector(host.widget.element, app));

  // No `beforeQueued` per-module snapshot anymore. That path read
  // `seedWidget.value` which is:
  //   - WRONG when the seed input is link-driven (rgthree, etc.) —
  //     the local widget value is just a stale fallback, not the
  //     seed actually used.
  //   - STALE on rotate-after-fixed setups — by the second run,
  //     the local widget might already hold the next-up seed
  //     instead of the just-used one.
  // Both cases caused the lock toggle to capture a seed the user
  // never saw used. Per-module map is now populated only by
  // `onExecuted` below — that channel reads the engine's
  // `module_seeds` ui payload, which is the authoritative seed
  // each wildcard actually rolled with regardless of source.
  // Cold-start (no run yet this session) → lock toggle falls
  // through to `last_locked_seed` then 0.

  // ComfyUI's `executed` event fires per-node after the backend
  // finishes running it. WP_Context emits two values via its UI
  // payload that we capture here — these are AUTHORITATIVE because
  // the engine sees the real seed even when the input is link-
  // driven (rgthree, control nodes, etc.) and the local widget
  // value is just a stale fallback.
  //
  //   - `seed`         : actual chain seed used this run.
  //   - `module_seeds` : { moduleId → effectiveSeedUsed } for every
  //                       module that ran. Effective = locked_seed
  //                       when locked, chain seed otherwise. Direct
  //                       map — no need to re-derive on the client.
  //
  // ComfyUI wraps UI values in single-element arrays; both paths
  // (top-level vs nested under `ui`) are probed for cross-version
  // safety.
  type ExecutedEvent = CustomEvent<{
    node: string | number;
    output?: unknown;
  }>;
  function pickArrayValue(obj: Record<string, unknown>, key: string): unknown {
    const direct = obj[key];
    if (direct !== undefined) return Array.isArray(direct) ? direct[0] : direct;
    const ui = obj.ui as Record<string, unknown> | undefined;
    if (ui) {
      const fromUi = ui[key];
      if (fromUi !== undefined) return Array.isArray(fromUi) ? fromUi[0] : fromUi;
    }
    return undefined;
  }
  /** Row → its pick: an option id, or a multi-pick row's ids. */
  function pickMap(raw: object): Record<string, LastPick> {
    const out: Record<string, LastPick> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === "string" && v) out[k] = v;
      else if (Array.isArray(v)) {
        const ids = v.filter((i): i is string => typeof i === "string" && !!i);
        if (ids.length) out[k] = ids;
      }
    }
    return out;
  }
  function refsMap(raw: unknown): Record<string, LockedRefs> {
    const out: Record<string, LockedRefs> = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    for (const [k, v] of Object.entries(raw)) {
      const refs = cleanRefs(v);
      if (refs) out[k] = refs;
    }
    return out;
  }
  function onExecuted(ev: Event) {
    const detail = (ev as ExecutedEvent).detail;
    if (!detail || String(detail.node) !== String(node.id)) return;
    if (!detail.output || typeof detail.output !== "object") return;
    const out = detail.output as Record<string, unknown>;

    const rawSeed = pickArrayValue(out, "seed");
    const seedNum = typeof rawSeed === "number" ? rawSeed : Number(rawSeed);
    if (Number.isFinite(seedNum)) {
      nodeLastUsedSeed.set(node, Math.floor(seedNum));
    }

    const rawMap = pickArrayValue(out, "module_seeds");
    if (rawMap && typeof rawMap === "object" && !Array.isArray(rawMap)) {
      const perModule: Record<string, number> = {};
      for (const [mid, v] of Object.entries(rawMap as Record<string, unknown>)) {
        const n = typeof v === "number" ? v : Number(v);
        if (Number.isFinite(n)) perModule[mid] = Math.floor(n);
      }
      nodeLastUsedPerModule.set(node, perModule);
    }
    // The Loop's per-iteration derived series for THIS run. Stored so the
    // per-frame seed lock pins the seed each frame actually rolled — the
    // captured series is the PREVIOUS run's (the live seed widget may have
    // since rotated under control_after_generate=randomize).
    const rawSeries = pickArrayValue(out, "loop_seeds");
    if (Array.isArray(rawSeries)) {
      const series = rawSeries
        .map((v) => (typeof v === "number" ? v : Number(v)))
        .filter((n) => Number.isFinite(n));
      if (series.length) nodeLoopSeeds.set(node, series);
      else nodeLoopSeeds.delete(node);
    }
    const rawFrames = out.frame_seeds;
    if (Array.isArray(rawFrames)) {
      const frames = new Map<number, number>();
      const rowSeeds = new Map<number, Record<string, number>>();
      for (const f of rawFrames) {
        const { frame, seed, rows } = (f ?? {}) as { frame?: unknown; seed?: unknown; rows?: unknown };
        if (typeof frame !== "number" || typeof seed !== "number") continue;
        frames.set(frame, seed);
        if (!rows || typeof rows !== "object") continue;
        rowSeeds.set(frame, Object.fromEntries(
          Object.entries(rows).filter((e): e is [string, number] => typeof e[1] === "number"),
        ));
      }
      nodeFrameSeeds.set(node, frames);
      nodeFrameRowSeeds.set(node, rowSeeds);
    }
    // What each wildcard use picked (lock value). `frame_picks` holds one
    // entry per frame run; `module_picks` is the first frame's (ComfyUI joins
    // a list run's UI outputs).
    const rawPicks = pickArrayValue(out, "module_picks");
    if (rawPicks && typeof rawPicks === "object" && !Array.isArray(rawPicks)) {
      const all = pickMap(rawPicks);
      const frames = new Map<number, Record<string, LastPick>>();
      if (Array.isArray(out.frame_picks)) {
        for (const f of out.frame_picks) {
          const { frame, picks } = (f ?? {}) as { frame?: unknown; picks?: unknown };
          if (typeof frame === "number" && picks && typeof picks === "object") frames.set(frame, pickMap(picks));
        }
      }
      nodeLastPicks.set(node, { all, frames });
      // The picks inside each picked option (`module_refs` / `frame_refs`).
      const allRefs = refsMap(pickArrayValue(out, "module_refs"));
      const frameRefs = new Map<number, Record<string, LockedRefs>>();
      if (Array.isArray(out.frame_refs)) {
        for (const f of out.frame_refs) {
          const { frame, refs } = (f ?? {}) as { frame?: unknown; refs?: unknown };
          if (typeof frame === "number") frameRefs.set(frame, refsMap(refs));
        }
      }
      nodeLastRefs.set(node, { all: allRefs, frames: frameRefs });
    }
    // Kept for this tab so a reload (whose same-input rerun ComfyUI answers
    // from its cache, with no UI output) can still lock to this run.
    saveLastRun(node);
    const rawSource = pickArrayValue(out, "seed_source");
    const rawUsed = pickArrayValue(out, "seed_used");
    if (typeof rawSource === "string" && typeof rawUsed === "number") {
      nodeSeedSource.set(node, rawSource);
      lastSeed.value = { seed: rawUsed, source: rawSource };
    }
    // No fallback when `module_seeds` is missing — the chain-level
    // `nodeLastUsedSeed` already updated above gives the
    // toggle a sensible fallback via the chain-level reader path,
    // and we'd rather have no per-module data than re-introduce
    // the local-widget-value heuristic that produced wrong locks
    // for link-driven seed inputs.
  }
  listenApi(host, "executed", onExecuted);

  // Removed with the host: `createDomWidgetHost` chains `node.onRemoved`
  // (never `widget.onRemove`, whose `this` binding ComfyUI relies on during
  // graph.clear() / loadGraphData) and runs the registered cleanups.
  return host;
}

/**
 * What a node downstream of a WP Context chain will read, worked out before
 * the run: the values a preview run rolls (`/wp/api/preview/resolve`, on each
 * Context's own seed) over what the canvas alone can tell (injectors, toggles,
 * sliders). WP Prompt Assembler's preview and WP File Name's share it.
 */
import { ref, type Ref, type WatchSource } from "vue";
import { app } from "#comfyui/app";
import type { MountTargetNode } from "./_shared";
import { type ResolvedValue, type RolledAxes } from "./richTokenize";
import {
  collectUpstreamChain,
  collectUpstreamInjectorBindings,
  collectUpstreamInjectorNegatives,
  collectUpstreamProducers,
  collectUpstreamResolved,
  collectUpstreamResolvedAtFrame,
  collectLoopFrames,
  findRootGraph,
  internalVarNames,
  readSliderNums,
  readToggleBools,
  loopFrameVars,
  chainUsesFrames,
  upstreamLoopSweep,
  type LiteGraphLike,
  type LiteNodeLike,
  type OrderSeeds,
} from "../extension/graph";
import { reactiveFromGraph } from "../extension/reactive";
import type { NegativesTable } from "../extension/negatives";

/** The seed a step without one of its own previews on. */
export const PREVIEW_SEED = 42;

export interface UpstreamPreviewOptions {
  /** The loop frame the node shows (null: frame 1). */
  shownFrame: Ref<number | null>;
  /** The texts the node reads variables from. */
  texts: () => { template: string; negativeTemplate?: string };
  /** More refs that recompute the snapshot. */
  triggers?: WatchSource[];
  /** Keep the variables marked internal (hidden from the prompt only). */
  internal?: boolean;
}

export interface UpstreamValues {
  values: Record<string, ResolvedValue>;
  negatives: NegativesTable;
  /** What the preview run rolled per accepts axis (undefined before it
   *  answered). */
  axes: Record<string, RolledAxes> | undefined;
  /** `$name.prev` when the preview replayed the earlier frames. */
  prev: Record<string, ResolvedValue> | undefined;
  template: string;
  negativeTemplate: string;
}

export interface UpstreamSnapshot {
  /** Stable hash of the chain JSON — used to drive the API-backed
   *  preview fetch only when the upstream state actually shifts. */
  chainKey: string;
  /** Cached chain payload — POSTed to the preview endpoint. Kept so
   *  the fetch trigger and the fetch body share a single source of
   *  truth; the snapshot recomputes whenever the host graph changes. */
  chain: unknown[][];
  /** One seed per chain step (null = the preview's own): the seed the run
   *  gives it on the frame shown (`contextRunSeeds`). */
  seeds: (number | null)[];
  /** Each step's frame-0 seed, what its held rows roll on (null: none). */
  holds: (number | null)[];
  /** Where each step's rows in order stand (null: no Context step). */
  orders: (OrderSeeds | null)[];
  /** What the Loop writes on the frame shown (`$iteration` …), which the
   *  preview run starts from. Null without a Loop. */
  start: { vars: Record<string, string>; internal: string[] } | null;
  /** Frames 0..frame-1, sent when the chain keeps a variable across frames
   *  or reads `$name.prev`, so the preview replays them as the run does;
   *  `chain` only on a frame whose rows differ from the frame shown.
   *  Null otherwise (and with no Loop). */
  history: PreviewFrame[] | null;
  /** The upstream Loop's sweep block while its sweep runs, else null. */
  sweep: Record<string, unknown> | null;
  /** Sync fallback: client-side option-[0] resolution. Shown until
   *  the API resolves OR when the API is unreachable. */
  fallbackResolved: Record<string, ResolvedValue>;
  /** `{ varName: { AXIS: firstTag } }` for every upstream `accepts` axis, so
   *  the preview can resolve a `$var.AXIS` read to the tag it will roll. */
  varAxes: Record<string, Record<string, string>>;
  /** Each upstream toggle variable's switch, what `$name.bool` reads (a
   *  toggle with a Value writes the Value, not true / false). */
  varBools: Record<string, boolean>;
  /** Each upstream slider variable's number, what `$name.num` reads (a
   *  slider in text or words mode writes text, not the number). */
  varNums: Record<string, string>;
  /** Bindings contributed by upstream WP_ContextInjector nodes. The
   *  preview API doesn't simulate injectors — these keys must come
   *  from the static fallback even when api results are available,
   *  otherwise injector overrides silently render the SHADOWED
   *  upstream value. */
  injectorKeys: string[];
  /** Send-to-negative: the negative each upstream injector row sets
   *  (`null` = the row clears the variable's negatives). */
  injectorNegatives: Record<string, string | null>;
  template: string;
  negativeTemplate: string;
  /** A WP Context Loop upstream: the frame the preview shows (0-based, the
   *  Loop's EDIT FRAME pick, frame 1 on base), its frame count and the
   *  names only some frames set. Null when no Loop drives this node. */
  loop: { frame: number; count: number; partial: Record<string, number[]> } | null;
}

/** One earlier loop frame of a preview replay (`/wp/api/preview/resolve`
 *  `history`). */
interface PreviewFrame {
  seeds: (number | null)[];
  orders: (OrderSeeds | null)[];
  start: { vars: Record<string, string>; internal: string[] } | null;
  chain?: unknown[][];
}

/** Most earlier frames a preview replays (the server's `MAX_HISTORY`). */
const MAX_PREVIEW_HISTORY = 64;

function snapshotEqual(a: UpstreamSnapshot, b: UpstreamSnapshot): boolean {
  if (a === b) return true;
  if (JSON.stringify(a.loop) !== JSON.stringify(b.loop)) return false;
  if (a.template !== b.template) return false;
  if (a.negativeTemplate !== b.negativeTemplate) return false;
  if (JSON.stringify(a.injectorNegatives) !== JSON.stringify(b.injectorNegatives)) return false;
  if (a.chainKey !== b.chainKey) return false;
  if (JSON.stringify(a.varBools) !== JSON.stringify(b.varBools)) return false;
  if (JSON.stringify(a.varNums) !== JSON.stringify(b.varNums)) return false;
  // Injector bindings live in `fallbackResolved` only — the API
  // resolver only knows WP_Context modules, so `chainKey` misses
  // changes to injector rows. Diff the resolved map keys + values so
  // injector binding/enabled/internal edits trigger a re-render.
  const ak = Object.keys(a.fallbackResolved);
  if (ak.length !== Object.keys(b.fallbackResolved).length) return false;
  for (const k of ak) if (a.fallbackResolved[k] !== b.fallbackResolved[k]) return false;
  if (a.injectorKeys.length !== b.injectorKeys.length) return false;
  for (let i = 0; i < a.injectorKeys.length; i++) {
    if (a.injectorKeys[i] !== b.injectorKeys[i]) return false;
  }
  return true;
}

/**
 * Engine-relevant subset of a `ModuleEntry`. Whitelist (not
 * blacklist) so accidentally-added UI fields don't silently bust
 * the preview cache:
 *
 *   - id, type, enabled — module identity + skip flag
 *   - _uid, bundle_origin — the instance's random-stream key (engine
 *                            `__wp_instance_key__`); without them the
 *                            preview rolls other picks than Run
 *   - payload, entries  — what handlers actually read
 *   - meta.name         — surfaces in the wildcard catalog name
 *   - instance.{relevant subset} — overrides the handlers consume
 *
 * Excluded (and the reasons):
 *   - collapsed              UI state
 *   - meta.description/tags  display only
 *   - payload_hash           drift detection, not resolution
 *   - instance.last_locked_seed
 *                            UI persistence — survives toggle-offs
 *                            so the modal can restore the user's
 *                            last seed, but doesn't affect what the
 *                            handler picks.
 *
 * Used for BOTH the chain hash (cache key) and the preview API
 * body so edits to fields the engine ignores never trigger a
 * preview refetch.
 */
const RELEVANT_INSTANCE_KEYS = new Set([
  "variable_binding",
  "enabled_options",
  "option_weights",
  "category_filter",
  "exclude_null",
  // SP2a multi-select: changing the count range / separator alters which/how
  // many options resolve + how they join, so the preview cache must refresh.
  "pick_min",
  "pick_max",
  "pick_separator",
  "pick_independent",
  "in_order",
  "no_repeat",
  "mode",
  "pinned_option_id",
  "match_variable",
  "locked_seed",
  "locked_option_id",
  "locked_option_ids",
  "locked_refs",
  "internal",
  // combine v2 (2026-05-08 syntax-parity cycle):
  "template_override",
  "negative_override",
  // fixed_values:
  "values_overrides",
  // Tier 2:
  "disabled_rule_ids",
  "disabled_exception_keys",
  "disabled_matrix_cells",
  // Per-node edits the handlers read too: without them the preview rolled
  // the library item while Run used this node's version.
  "target_select",
  "seed_scope",
  "extra_exceptions",
  "cell_mode_overrides",
  "cell_factor_overrides",
  "exception_mode_overrides",
  "exception_factor_overrides",
  "condition_value_overrides",
  "action_value_overrides",
  "disabled_branch_keys",
  "rule_order_override",
]);

/** Test-only export. Allows whitelist invariants to be asserted without
 *  re-stringifying the chain. NOT used by production code path. */
export const RELEVANT_INSTANCE_KEYS_FOR_TEST = RELEVANT_INSTANCE_KEYS;

function relevantModule(m: unknown): unknown {
  if (!m || typeof m !== "object") return m;
  const src = m as Record<string, unknown>;
  const out: Record<string, unknown> = {
    id: src.id,
    type: src.type,
    enabled: src.enabled,
  };
  // Each instance rolls on its own stream, keyed by bundle copy + `_uid`
  // (engine/pipeline.py `__wp_instance_key__`), so the preview needs both
  // to print what Run prints for the same seed.
  if (typeof src._uid === "string" && src._uid) out._uid = src._uid;
  if (typeof src.bundle_origin === "string" && src.bundle_origin) out.bundle_origin = src.bundle_origin;
  if (src.payload !== undefined) out.payload = src.payload;
  if (src.entries !== undefined) out.entries = src.entries;
  if (src.meta && typeof src.meta === "object") {
    const meta = src.meta as Record<string, unknown>;
    if (meta.name !== undefined) out.meta = { name: meta.name };
  }
  if (src.instance && typeof src.instance === "object") {
    const inst = src.instance as Record<string, unknown>;
    const trimmed: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(inst)) {
      if (RELEVANT_INSTANCE_KEYS.has(k) && v !== undefined && v !== null) {
        trimmed[k] = v;
      }
    }
    if (Object.keys(trimmed).length > 0) out.instance = trimmed;
  }
  return out;
}

/** Test-only export of {@link relevantModule}. */
export const relevantModuleForTest = relevantModule;

function relevantChain(chain: unknown[][]): unknown[][] {
  return chain.map((step) => step.map(relevantModule));
}

/** Shallow string-map equality. Vue's ref reactivity triggers on
 *  every assignment to `.value`; reassigning to a structurally
 *  identical object still re-renders. Gating writes through this
 *  comparator avoids spurious re-renders when two distinct chains
 *  resolve to the same map (e.g. last_locked_seed-only edits). */
function shallowEqualResolved(
  a: Record<string, ResolvedValue> | null,
  b: Record<string, ResolvedValue>,
): boolean {
  if (a === null) return false;
  if (a === b) return true;
  const ak = Object.keys(a);
  if (ak.length !== Object.keys(b).length) return false;
  for (const k of ak) if (a[k] !== b[k]) return false;
  return true;
}

/** Tiny FNV-1a-ish digest over the JSON-stringified chain. Not
 *  cryptographic — just a fast change detector so we don't refetch
 *  the preview on every 400ms tick when nothing's actually changed.
 *  Length-prefixed to disambiguate `[]` from `[[]]`. Pre-trimmed to
 *  the engine-relevant whitelist so renames/description edits/etc.
 *  never bust the cache. */
function hashChain(chain: unknown[][], owner: object): string {
  // An unedited Context hands back the same parsed module array every poll,
  // so the last hash holds while every step is the same array; a step's JSON
  // is cached on its array, so one edited node re-stringifies only itself.
  // `JSON.stringify([[a], [b]])` is exactly "[" + each step's JSON + "]".
  const last = hashMemo.get(owner);
  if (last && last.steps.length === chain.length && last.steps.every((x, i) => x === chain[i])) {
    return last.hash;
  }
  let s = "[";
  for (let i = 0; i < chain.length; i++) {
    const step = chain[i];
    let json = stepJson.get(step);
    if (json === undefined) {
      json = JSON.stringify(step.map(relevantModule));
      stepJson.set(step, json);
    }
    s += (i ? "," : "") + json;
  }
  s += "]";
  const hash = fnv(s);
  hashMemo.set(owner, { steps: [...chain], hash });
  return hash;
}

const stepJson = new WeakMap<unknown[], string>();
/** Last hash per Assembler node. */
const hashMemo = new WeakMap<object, { steps: unknown[][]; hash: string }>();

function fnv(s: string): string {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `${s.length}-${h.toString(16)}`;
}

/** The loop frame (0-based) the preview shows: its own pick, else the
 *  Loop's Edit frame, else frame 1, inside the loop; null with no loop. */
export function previewFrameOf(own: number | null, edit: number | null, count: number | null): number | null {
  if (count == null) return null;
  return Math.min(Math.max(own ?? edit ?? 0, 0), count - 1);
}

/** Call in a component's `setup`; `read()` in its render (it asks the server
 *  for a new preview run when the chain changed). */
export function useUpstreamPreview(
  node: LiteNodeLike & MountTargetNode,
  opts: UpstreamPreviewOptions,
): { snapshot: Readonly<Ref<UpstreamSnapshot>>; read: () => UpstreamValues } {
  // Snapshot is cheap to compute (no fetch); the API-backed roll
  // happens out-of-band, keyed by `chainKey`, and writes its
  // result into `apiResolved`. The component reads whichever has
  // data — API result if cached, else the synchronous fallback.
  const snapshot = reactiveFromGraph<UpstreamSnapshot>(
    node as unknown as Parameters<typeof reactiveFromGraph>[0],
    () => {
      // See `widgets/context.ts` for the rationale — `app.graph`
      // becomes a subgraph reference when the user is viewing one,
      // breaking root-level walks. Climb from `node.graph` instead.
      const startGraph =
        (node as unknown as { graph?: LiteGraphLike }).graph
        ?? (app.graph as unknown as LiteGraphLike);
      const g = findRootGraph(startGraph);
      // A Loop upstream: the preview shows one real frame, so modules
      // switched on or off per frame show as the run will. It follows the
      // Loop's EDIT FRAME (frame 1 while that is on base) until the
      // preview's own arrows pick another, which never moves the Loop.
      const frames = collectLoopFrames(g, node);
      const frame = previewFrameOf(opts.shownFrame.value, null, frames?.count ?? null);
      // Each step rolls on the seed the run gives it on this frame (its
      // "Seed from" source shifted per frame), held rows on frame 0's,
      // and the run starts from the Loop's `$iteration` for the frame.
      const seeds: (number | null)[] = [];
      const holds: (number | null)[] = [];
      const orders: (OrderSeeds | null)[] = [];
      const chain = collectUpstreamChain(g, node, { modelSteps: true, seeds, holds, orders, frame });
      const start = frame == null ? null : loopFrameVars(g, node, frame);
      const { template, negativeTemplate = "" } = opts.texts();
      // Keep across frames / `$name.prev`: a later frame starts from what
      // the earlier ones kept, so replay them (each on its own seeds,
      // `$iteration` and, when they differ, its own rows).
      let history: PreviewFrame[] | null = null;
      let historyKey = "";
      if (frame != null && frame <= MAX_PREVIEW_HISTORY && chainUsesFrames(chain, [template, negativeTemplate])) {
        const here = hashChain(chain, node);
        history = [];
        for (let f = 0; f < frame; f++) {
          const fs: (number | null)[] = [];
          const fh: (number | null)[] = [];
          const fo: (OrderSeeds | null)[] = [];
          const own = collectUpstreamChain(g, node, { modelSteps: true, seeds: fs, holds: fh, orders: fo, frame: f });
          history.push({
            seeds: fs,
            orders: fo,
            start: loopFrameVars(g, node, f),
            ...(hashChain(own, node) === here ? {} : { chain: own }),
          });
          historyKey += `${fs.join(",")}|${fo.join(";")}|${hashChain(own, node)};`;
        }
      }
      const sweep = frame == null ? null : upstreamLoopSweep(g, node);
      // `collectUpstreamResolved` now returns the full ctx,
      // including user-flagged internal vars (engine commit a345bd4
      // propagates them across socket boundaries; only the prompt
      // render filters them). For the assembler fallback preview
      // we mirror runtime: drop user-flagged internal vars + the
      // engine flag map itself so chip strip + preview match the
      // server-side resolve result.
      const rawResolved = frame == null
        ? collectUpstreamResolved(g, node)
        : collectUpstreamResolvedAtFrame(g, node, frame);
      // Shared with the template editor's `$` suggestion list — both
      // surfaces on this node have to agree on which names the prompt
      // will actually render, and they disagreed while each kept its
      // own copy of the rule.
      const internalNames = opts.internal ? new Set<string>() : internalVarNames(rawResolved);
      const fallbackResolved: Record<string, ResolvedValue> = {};
      for (const [k, v] of Object.entries(rawResolved)) {
        if (k.startsWith("__")) continue;
        if (internalNames.has(k)) continue;
        fallbackResolved[k] = v;
      }
      // `$var.AXIS` resolves against a tag menu, not against the var's
      // value, so the preview needs the axes as well as the values —
      // without them it printed the value and left ".SHOES" beside it.
      const varAxes: Record<string, Record<string, string>> = {};
      for (const [name, p] of Object.entries(collectUpstreamProducers(g, node))) {
        for (const a of p.axes ?? []) {
          if (a.tags.length > 0) (varAxes[name] ??= {})[a.axis] = a.tags[0];
        }
      }
      return {
        chainKey: `${hashChain(chain, node)}:${seeds.join(",")}:${orders.join(";")}:${frame ?? ""}:${holds.join(",")}:${JSON.stringify(start)}:${history ? historyKey : "-"}:${JSON.stringify(sweep)}`,
        chain,
        seeds,
        holds,
        orders,
        start,
        history,
        sweep,
        fallbackResolved,
        varAxes,
        varBools: readToggleBools(rawResolved),
        varNums: readSliderNums(rawResolved),
        injectorKeys: collectUpstreamInjectorBindings(g, node),
        injectorNegatives: collectUpstreamInjectorNegatives(g, node),
        // The texts the shown frame uses (its own, else the node's).
        template,
        negativeTemplate,
        loop: frames && frame != null
          ? { frame, count: frames.count, partial: frames.partial }
          : null,
      };
    },
    snapshotEqual,
    // Recomputes when the graph revision moves (or the frame pick).
    { gated: true, triggers: [opts.shownFrame, ...(opts.triggers ?? [])] },
  );

  // API-backed resolved map. Updates whenever `chainKey` shifts.
  const apiResolved = ref<Record<string, ResolvedValue> | null>(null);
  // The rolled axes from the same preview run, so `$var.AXIS` agrees with
  // the values beside it. Replaced wholesale with each response.
  const apiAxes = ref<Record<string, RolledAxes> | null>(null);
  // Each variable's negatives from the same preview run (send-to-negative).
  const apiNegatives = ref<NegativesTable | null>(null);
  // `$name.prev` from the same run: last frame's variables, when the
  // preview replayed the earlier frames ({} on frame 1); null otherwise.
  const apiPrev = ref<Record<string, ResolvedValue> | null>(null);
  const apiKey = ref<string>("");
  // Inflight de-dup so a slow fetch from the previous chain doesn't
  // overwrite a fast fetch from the current one.
  let inflightKey = "";

  function refetchIfChanged() {
    const key = snapshot.value.chainKey;
    if (key === apiKey.value || key === inflightKey) return;
    inflightKey = key;
    // Trim to the engine-relevant whitelist before posting too —
    // keeps the request body in lockstep with the hash that
    // gated us here. Server only needs what the handlers will
    // read; sending UI-only fields wastes bandwidth + risks
    // server-side cache fragmentation.
    const chain = relevantChain(snapshot.value.chain);
    fetch("/wp/api/preview/resolve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chain,
        seed: PREVIEW_SEED,
        seeds: snapshot.value.seeds,
        orders: snapshot.value.orders,
        ...(opts.internal ? { internal: true } : {}),
        ...(snapshot.value.loop ? {
          frame: snapshot.value.loop.frame,
          holds: snapshot.value.holds,
          start: snapshot.value.start,
          ...(snapshot.value.history
            ? { history: snapshot.value.history.map((h) => (h.chain ? { ...h, chain: relevantChain(h.chain) } : h)) }
            : {}),
          ...(snapshot.value.sweep ? { sweep: snapshot.value.sweep } : {}),
        } : {}),
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: {
        resolved?: Record<string, ResolvedValue>;
        axes?: Record<string, RolledAxes>;
        negatives?: NegativesTable;
        prev?: Record<string, ResolvedValue>;
      } | null) => {
        // Stale-response guard: if another fetch started after us,
        // drop ours so we don't clobber the newer state.
        if (inflightKey !== key) return;
        if (body && typeof body.resolved === "object" && body.resolved !== null) {
          // Only swap the ref when the resolved map ACTUALLY differs
          // — Vue tracks the ref read, so reassigning to an
          // identical object would still trigger a re-render. The
          // FNV-keyed cache key already gates by chain payload but
          // the resolution can be identical for distinct chains
          // (e.g. last_locked_seed-only edits, no-op enables).
          if (!shallowEqualResolved(apiResolved.value, body.resolved)) {
            apiResolved.value = body.resolved;
          }
          const axes = typeof body.axes === "object" && body.axes !== null ? body.axes : {};
          if (JSON.stringify(apiAxes.value) !== JSON.stringify(axes)) {
            apiAxes.value = axes;
          }
          const negs = typeof body.negatives === "object" && body.negatives !== null
            ? body.negatives
            : {};
          if (JSON.stringify(apiNegatives.value) !== JSON.stringify(negs)) {
            apiNegatives.value = negs;
          }
          const snap = snapshot.value;
          const prev = typeof body.prev === "object" && body.prev !== null
            ? body.prev
            : snap.loop && snap.loop.frame === 0 && chainUsesFrames(snap.chain, [snap.template, snap.negativeTemplate])
              ? {}
              : null;
          if (JSON.stringify(apiPrev.value) !== JSON.stringify(prev)) apiPrev.value = prev;
          apiKey.value = key;
        }
      })
      .catch(() => {
        // Network / server error — leave previous apiResolved on
        // screen; fallback only kicks in if we never had any API
        // result.
      })
      .finally(() => {
        if (inflightKey === key) inflightKey = "";
      });
  }

  function read(): UpstreamValues {
    refetchIfChanged();
    // Stickiness: once we have ANY API result, keep showing it
    // through chain edits — even if the server hasn't responded
    // yet. The previous resolved map is almost always closer to
    // the truth than the client-side option-[0] fallback, and
    // showing the fallback for one tick caused the visible
    // "3-different-previews" flicker on lock toggles. Fallback
    // only renders when we've never had an API response (first
    // mount before /wp/api/preview/resolve has settled).
    // INJECTOR LAYERING: the API-side resolver only knows about
    // WP_Context modules — injector bindings live in the static
    // fallback only. Two-pass merge:
    //   1. Start with fallback (has injector keys + Context stubs)
    //   2. Overlay api on top (better Context values)
    //   3. Re-overlay fallback values for INJECTOR-CONTRIBUTED
    //      keys (`$<binding>` placeholder) — at runtime the
    //      injector overwrites whatever Context wrote, so the
    //      preview must reflect that ordering. Without this
    //      override, an upstream Context "test" would render its
    //      resolved value even when a downstream injector wires
    //      "test" to a different upstream value.
    const fallback = snapshot.value.fallbackResolved;
    const api = apiResolved.value;
    const injectorKeys = snapshot.value.injectorKeys;
    let fresh: Record<string, ResolvedValue>;
    if (api) {
      // Until the run for THIS chain answers, the last answer may be for
      // another loop frame: keep its values (no flicker) but only for
      // names this frame sets, or a module switched off on this frame
      // would still show its variable.
      const current = apiKey.value === snapshot.value.chainKey;
      fresh = { ...fallback };
      for (const [k, v] of Object.entries(api)) {
        if (current || k in fallback) fresh[k] = v;
      }
      for (const k of injectorKeys) {
        if (k in fallback) fresh[k] = fallback[k];
      }
      // The API returns the run ctx, engine bookkeeping included, and
      // `upstreamVars` is just `Object.keys(fresh)` — so every `__`-key
      // rendered as a variable chip (`$__wp_axes__`, `$__wp_picks__`).
      // The fallback path already filtered these; the API path never did,
      // so the chips only appeared once something put a table in the ctx.
      for (const k of Object.keys(fresh)) {
        if (k.startsWith("__")) delete fresh[k];
      }
    } else {
      fresh = fallback;
    }
    const template = snapshot.value.template;
    const negativeTemplate = snapshot.value.negativeTemplate;

    // Each variable's negatives. The preview run only knows Context
    // modules; an injector row replaces its variable's negatives, so its
    // own Negative (or none) wins for the keys it writes.
    const negatives: NegativesTable = { ...(api ? (apiNegatives.value ?? {}) : {}) };
    for (const [k, text] of Object.entries(snapshot.value.injectorNegatives)) {
      if (text) negatives[k] = [{ text, pick: null, source: "injector" }];
      else delete negatives[k];
    }
    return {
      values: fresh,
      negatives,
      axes: api ? (apiAxes.value ?? undefined) : undefined,
      prev: api ? (apiPrev.value ?? undefined) : undefined,
      template,
      negativeTemplate,
    };
  }

  return { snapshot, read };
}

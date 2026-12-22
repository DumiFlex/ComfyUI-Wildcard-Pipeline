import { defineAsyncComponent, h, ref, watch, type Component } from "vue";
import { app } from "#comfyui/app";
import { createDomWidgetHost, type MountTargetNode } from "./_shared";
import { type ResolvedValue, type RolledAxes } from "./richTokenize";
import { attachThemeDetector } from "../extension/theme-detector";
import {
  collectUpstreamChain,
  collectUpstreamInjectorBindings,
  collectUpstreamInjectorNegatives,
  collectUpstreamKinds,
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
} from "../extension/graph";
import { reactiveFromGraph } from "../extension/reactive";
import { pushToast } from "../components/shared/toast-store";
import { templateInsertAtCaret } from "../extension/_stashes";
import type { NegativesTable } from "../extension/negatives";
import { withSlot } from "../extension/assembler-vars";
import { assemblerFrameState, editShownText, shownText } from "./assembler-frame-state";
import { isJsonFormat, parseAssemblerFrames, serializeAssemblerFrames } from "../extension/assembler-frames";

const PREVIEW_SEED = 42;

const AssemblerHelper = defineAsyncComponent(() => import("../components/assembler/AssemblerHelper.vue"));
// Lazy chunks — only pulled when the user first opens a Save/Load modal,
// keeping them out of the assembler critical chunk (bundle-size gate).
const SaveTemplateModal = defineAsyncComponent(() => import("../components/assembler/SaveTemplateModal.vue"));
const LoadTemplateModal = defineAsyncComponent(() => import("../components/assembler/LoadTemplateModal.vue"));
const ConfirmModal = defineAsyncComponent(() => import("@/kit/ConfirmModal.vue"));

interface AssemblerNode extends LiteNodeLike, MountTargetNode {
  widgets?: { name: string; value: unknown }[];
}

/**
 * The `template` widget.
 *
 * Its `value` is the ONLY handle on the template string. It used to also
 * expose `inputEl`, a real `<textarea>` that these helpers spliced into, but
 * the node now renders `template` through our own editor
 * (`widgets/templateEditor.ts`) — and even for the stock multiline widget
 * that element became detached and unrendered when the frontend moved widget
 * values into a store. Writing it was a no-op that happened to sit next to
 * the `w.value` write that actually did the work.
 */
function templateWidget(node: AssemblerNode): { name: string; value: unknown } | undefined {
  return node.widgets?.find((x) => x.name === "template");
}

function templateOf(node: AssemblerNode): string {
  const w = templateWidget(node);
  return typeof w?.value === "string" ? w.value : "";
}

/** The `negative_template` widget (send-to-negative). Absent on a node
 *  built before the input existed. */
function negativeTemplateWidget(node: AssemblerNode): { name: string; value: unknown } | undefined {
  return node.widgets?.find((x) => x.name === "negative_template");
}

function negativeTemplateOf(node: AssemblerNode): string {
  const w = negativeTemplateWidget(node);
  return typeof w?.value === "string" ? w.value : "";
}

function writeNegativeTemplate(node: AssemblerNode, next: string) {
  const w = negativeTemplateWidget(node);
  if (w) w.value = next;
}

/**
 * Toolbar › Mark unused internal: flag every upstream variable neither box
 * reads as internal, keeping any another Assembler on the same context reads
 * (`extension/mark-unused.ts`). Toast with Undo.
 */
async function markUnused(node: AssemblerNode): Promise<void> {
  const start = (node as unknown as { graph?: LiteGraphLike }).graph
    ?? (app.graph as unknown as LiteGraphLike);
  const root = findRootGraph(start);
  const mu = await import("../extension/mark-unused");
  const plan = mu.planMarkUnused(root, node as unknown as LiteNodeLike);
  if (plan.wired) {
    pushToast("This Assembler's template comes from a wire, so it can't tell what the prompt uses.", { severity: "warning" });
    return;
  }
  if (!plan.marked.length) {
    pushToast(mu.summary(plan) || "Every variable here is in use.", { severity: "info", lifeMs: 8000 });
    return;
  }
  const changes = mu.applyMarkUnused(plan);
  pushToast(mu.summary(plan), {
    severity: "success",
    lifeMs: 12000,
    action: {
      label: "Undo",
      onSelect: () => {
        const skipped = mu.undoMarkUnused(changes);
        if (skipped) pushToast(`${skipped} node${skipped === 1 ? " was" : "s were"} edited since and left as they are.`, { severity: "warning" });
      },
    },
  });
}

/** `node.properties` key marking an Assembler whose negative box follows the
 *  opt-in rule (no `$negatives` = only the box's own text). Every new node
 *  gets it; a node loaded without it was saved under the old rule and gets
 *  `$negatives` added once (`withSlot`), so it prints the same negative. */
export const NEG_SLOT_PROP = "wp_negatives_opt_in";

/** Mark a freshly created Assembler: its default box already has the slot. */
export function markNegativeOptIn(node: AssemblerNode): void {
  const n = node as { properties?: Record<string, unknown> };
  if (!n.properties) n.properties = {};
  n.properties[NEG_SLOT_PROP] = true;
}

/** Start a NEW Assembler's negative box with `$negatives`. The box is our
 *  own DOM widget, which ComfyUI never fills from the input's default, so the
 *  node def's `default="$negatives"` alone left it empty. Runs from
 *  `onNodeCreated`, before a loaded workflow writes its saved value over it. */
export function prefillNegativeSlot(node: AssemblerNode): void {
  const w = negativeTemplateWidget(node);
  if (w && (w.value === "" || w.value == null)) w.value = withSlot("");
}

/** After a workflow load: an Assembler saved before negatives became opt-in
 *  (its saved properties lack the mark) gets `$negatives` added to its box. */
export function migrateNegativeOptIn(node: AssemblerNode, info: unknown): void {
  const saved = (info as { properties?: Record<string, unknown> } | null | undefined)?.properties;
  if (saved?.[NEG_SLOT_PROP] !== true) {
    const w = negativeTemplateWidget(node);
    if (w && (typeof w.value === "string" || w.value == null)) {
      w.value = withSlot(typeof w.value === "string" ? w.value : "");
    }
  }
  markNegativeOptIn(node);
}

/** Library identity of the template currently loaded into this
 *  assembler. Persisted on `node.properties` (workflow-serialized) so
 *  "Save" can offer to update the exact row the user loaded — the
 *  template-side analogue of the bundle push-to-library identity.
 *  Survives workflow reload; cleared by "Clear template". */
interface LoadedTemplateRef {
  id: string;
  name: string;
}

function loadedTemplateRef(node: AssemblerNode): LoadedTemplateRef | null {
  const props = (node as { properties?: Record<string, unknown> }).properties;
  const raw = props?.["wp_loaded_template"];
  if (raw && typeof raw === "object") {
    const r = raw as Record<string, unknown>;
    if (typeof r.id === "string" && typeof r.name === "string") {
      return { id: r.id, name: r.name };
    }
  }
  return null;
}

function setLoadedTemplateRef(node: AssemblerNode, ref: LoadedTemplateRef | null): void {
  const n = node as { properties?: Record<string, unknown> };
  if (!n.properties) n.properties = {};
  if (ref) n.properties["wp_loaded_template"] = { id: ref.id, name: ref.name };
  else delete n.properties["wp_loaded_template"];
}

/** Overwrite the whole template string. The widget's setter propagates to
 *  the editor, so nothing else has to be notified. */
function writeTemplate(node: AssemblerNode, next: string) {
  const w = templateWidget(node);
  if (w) w.value = next;
}

interface UpstreamSnapshot {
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

/** The input the preview widget stores each loop frame's own template and
 *  negative in (`wp_nodes/assembler_node.py`). */
export const FRAMES_INPUT = "wp_frames";

/** The preview, as the factory of the node's `wp_frames` input (it holds
 *  the frames' own texts). Returns the host ComfyUI destructures. */
export function create(node: AssemblerNode, inputName: string) {
  return mountHelper(node, inputName);
}

export function mountHelper(node: AssemblerNode, inputName: string = FRAMES_INPUT) {
  const frameState = assemblerFrameState(node);
  // State-driven minWidth, updated by AssemblerHelper's
  // `requestMinWidth` emit. Initial value covers the chip-strip +
  // preview baseline before the SFC mounts. Pull-based via
  // computeLayoutSize; see injector.ts for the architecture.
  let dynamicMinWidth = 320;
  const wrapper: Component = {
    setup() {
      // Save/Load template modal state. The modals render as siblings of
      // AssemblerHelper in this same wrapper tree (Teleport keeps them
      // out of the widget's layout box). `pendingWrite` carries the
      // load-replace action so the confirm-if-dirty check runs at pick
      // time against the live template.
      const saveOpen = ref(false);
      const loadOpen = ref(false);
      const saveString = ref("");
      const saveNegative = ref("");
      // Mirrors node.properties.wp_loaded_template into reactive state so
      // the Save modal's "update existing" target tracks load/save live.
      // Seeded from the persisted ref so it survives workflow reload.
      const loadedRef = ref<LoadedTemplateRef | null>(loadedTemplateRef(node));
      // Themed confirm dialog (replaces window.confirm) — drives both the
      // destructive Clear prompt and the load-over-dirty Replace prompt.
      const confirmState = ref<{
        open: boolean;
        title: string;
        body: string;
        variant: "default" | "danger";
        confirmLabel: string;
        action: () => void;
      }>({ open: false, title: "", body: "", variant: "default", confirmLabel: "Confirm", action: () => {} });
      function askConfirm(opts: {
        title: string;
        body: string;
        variant: "default" | "danger";
        confirmLabel: string;
        action: () => void;
      }): void {
        confirmState.value = { ...opts, open: true };
      }
      function closeConfirm(): void {
        confirmState.value = { ...confirmState.value, open: false };
      }

      // The frame the node shows (`assembler-frame-state.ts`): the Loop's
      // Edit frame, or the node's own pick from its frame bar or the
      // preview's arrows, which never moves the Loop. On Base the preview
      // shows frame 1.
      const shownFrame = frameState.shown;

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
          const frame = previewFrameOf(shownFrame.value, null, frames?.count ?? null);
          // Each step rolls on the seed the run gives it on this frame (its
          // "Seed from" source shifted per frame), held rows on frame 0's,
          // and the run starts from the Loop's `$iteration` for the frame.
          const seeds: (number | null)[] = [];
          const holds: (number | null)[] = [];
          const chain = collectUpstreamChain(g, node, { modelSteps: true, seeds, holds, frame });
          const start = frame == null ? null : loopFrameVars(g, node, frame);
          const template = shownText(frameState, "template", templateOf(node));
          const negativeTemplate = shownText(frameState, "negative", negativeTemplateOf(node));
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
              const own = collectUpstreamChain(g, node, { modelSteps: true, seeds: fs, holds: fh, frame: f });
              history.push({
                seeds: fs,
                start: loopFrameVars(g, node, f),
                ...(hashChain(own, node) === here ? {} : { chain: own }),
              });
              historyKey += `${fs.join(",")}|${hashChain(own, node)};`;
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
          const internalNames = internalVarNames(rawResolved);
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
            chainKey: `${hashChain(chain, node)}:${seeds.join(",")}:${frame ?? ""}:${holds.join(",")}:${JSON.stringify(start)}:${history ? historyKey : "-"}:${JSON.stringify(sweep)}`,
            chain,
            seeds,
            holds,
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
        { gated: true, triggers: [shownFrame, frameState.frames] },
      );

      // Litegraph mode tracker — instant updates via property
      // intercept in reactiveFromGraph. Drives the dim overlay on
      // the helper widget when the assembler node is muted/bypassed.
      const nodeMode = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => (node as unknown as { mode?: number }).mode ?? 0,
        Object.is,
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

      // Template variable extraction — matches the same regex AssemblerHelper
      // uses internally so chip state and preview tokenisation stay in sync.
      const TEMPLATE_VAR_RE = /(?<!\$)\$([A-Za-z_][A-Za-z0-9_]*)/g;

      /** The Format switch. */
      function setJson(on: boolean): void {
        if (frameState.json.value === on) return;
        frameState.json.value = on;
        assemblerHost.setValue(serializeAssemblerFrames(frameState.frames.value, on));
      }

      /** Put a starting layout in the template the node shows. */
      function startJson(build: (main: string) => string): void {
        const now = shownText(frameState, "template", templateOf(node));
        void import("../extension/json-prompt").then(({ isJsonTemplate }) => {
          const wasJson = isJsonTemplate(now);
          const apply = (): void => {
            // A text prompt goes into the layout, so nothing typed is lost.
            const next = build(wasJson ? "" : now.trim());
            if (!editShownText(frameState, "template", next, templateOf(node))) writeTemplate(node, next);
          };
          if (!wasJson) {
            apply();
            return;
          }
          askConfirm({
            title: "Replace the JSON template?",
            body: "The layout takes the place of the JSON in the template now.",
            variant: "default",
            confirmLabel: "Replace",
            action: apply,
          });
        });
      }

      return () => {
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

        // Compute new-layout props ----------------------------------------
        const upstreamVars = Object.keys(fresh);

        const templateVarsArr: string[] = [];
        const seen = new Set<string>();
        for (const m of template.matchAll(TEMPLATE_VAR_RE)) {
          if (m[1] && !seen.has(m[1])) {
            seen.add(m[1]);
            templateVarsArr.push(m[1]);
          }
        }

        // Pass the per-var resolved map directly. AssemblerHelper tokenises
        // the preview against this map so each var's resolved substring
        // gets its own color even when one var's value contains the
        // literal that bounds the next (e.g. `$hair_style $mood` where
        // $hair_style → "short cropped" — boundary disambiguation
        // would otherwise mis-color across the embedded space).
        // -----------------------------------------------------------------

        // Per-var module kind (wildcard/fixed_values/combine/derivation/
        // constraint/pipeline/injector). Drives the chip type-icon so
        // the user reads "this var comes from a wildcard / a fixed
        // value / a combine / an injector" at a glance — visual parity
        // with the kind chips used everywhere else in the extension.
        const rootG2 = findRootGraph(node as unknown as Parameters<typeof findRootGraph>[0]);
        const rawKindByVar = rootG2
          ? collectUpstreamKinds(rootG2, node as unknown as LiteNodeLike, snapshot.value.loop?.frame ?? null)
          : {};
        // Keep the kind for EVERY var that appears as a chip — including
        // user-flagged internal ones. The chip strip (`upstreamVars` =
        // keys of the resolved map) already lists internal vars, so
        // dropping only their kind left an iconless chip (the
        // overridden `$hair_style` + the loop `$iteration` vars). The
        // icon reflects the SOURCE kind regardless of internal status;
        // the render boundary that actually strips internal vars lives
        // in PromptAssembler, not in this chip-strip display. We still
        // drop the reserved `__wp_internal_flags__` blob (and any other
        // `__`-prefixed engine key) so it never renders as a chip.
        const kindByVar: Record<string, string> = {};
        for (const [k, v] of Object.entries(rawKindByVar)) {
          if (k.startsWith("__")) continue;
          kindByVar[k] = v;
        }
        // A name this frame doesn't set still shows as a chip (set on other
        // frames): take its kind from the first frame that sets it.
        const loop = snapshot.value.loop;
        if (loop && rootG2) {
          for (const [name, frames] of Object.entries(loop.partial)) {
            if (kindByVar[name] || frames.length === 0) continue;
            const k = collectUpstreamKinds(rootG2, node as unknown as LiteNodeLike, frames[0])[name];
            if (k) kindByVar[name] = k;
          }
        }

        return [
          h(AssemblerHelper, {
            upstreamVars,
            templateVars: templateVarsArr,
            template,
            negativeTemplate,
            negatives,
            resolvedMap: fresh,
            varAxes: snapshot.value.varAxes,
            varBools: snapshot.value.varBools,
            varNums: snapshot.value.varNums,
            rolledAxes: api ? (apiAxes.value ?? undefined) : undefined,
            prevMap: api ? (apiPrev.value ?? undefined) : undefined,
            kindByVar,
            loopFrames: loop ?? undefined,
            onPickFrame: (k: number) => frameState.view.pick(k),
            previewSeed: PREVIEW_SEED,
            nodeMode: nodeMode.value,
            json: frameState.json.value,
            onFormat: setJson,
            onStartJson: startJson,
            onInsert: (token: string) => insertIntoTemplate(node, token),
            onRemoveVar: (varname: string) => removeFromTemplate(node, varname),
            onClearTemplate: () => {
              askConfirm({
                title: "Clear the template?",
                body: "This wipes the template and the negative template. This can't be undone.",
                variant: "danger",
                confirmLabel: "Clear template",
                action: () => {
                  clearTemplate(node);
                  setLoadedTemplateRef(node, null);
                  loadedRef.value = null;
                },
              });
            },
            onSaveTemplate: () => {
              saveString.value = templateOf(node);
              saveNegative.value = negativeTemplateOf(node);
              saveOpen.value = true;
            },
            onLoadTemplate: () => {
              loadOpen.value = true;
            },
            onMarkUnused: () => { void markUnused(node); },
            onRequestMinWidth: (w: number) => {
              if (w === dynamicMinWidth) return;
              dynamicMinWidth = w;
              assemblerHost.requestRelayout();
            },
          }),
          h(SaveTemplateModal, {
            open: saveOpen.value,
            templateString: saveString.value,
            negativeTemplate: saveNegative.value,
            loadedRef: loadedRef.value,
            onClose: () => { saveOpen.value = false; },
            onSaved: (row: { id: string; name: string }) => {
              saveOpen.value = false;
              // Saving (update OR save-as-new) rebinds this assembler to
              // that row, so subsequent saves default to updating it.
              setLoadedTemplateRef(node, row);
              loadedRef.value = row;
            },
          }),
          h(LoadTemplateModal, {
            open: loadOpen.value,
            onClose: () => { loadOpen.value = false; },
            onPick: (row: {
              id: string;
              name: string;
              template_string: string;
              negative_template?: string | null;
            }) => {
              const applyLoad = () => {
                writeTemplate(node, row.template_string);
                // A saved template is only its text: JSON loads as JSON.
                void import("../extension/json-prompt")
                  .then(({ isJsonTemplate }) => { setJson(isJsonTemplate(row.template_string)); });
                // A template saved before negatives existed carries none:
                // leave the negative box as it is rather than blanking it.
                if (typeof row.negative_template === "string") {
                  writeNegativeTemplate(node, row.negative_template);
                }
                const ref = { id: row.id, name: row.name };
                setLoadedTemplateRef(node, ref);
                loadedRef.value = ref;
                pushToast(`Loaded template “${row.name}”`, { severity: "success" });
              };
              // Confirm only when overwriting non-empty work; loading
              // onto an empty template applies immediately. The negative box
              // counts only when the loaded row would overwrite it.
              const negNow = negativeTemplateOf(node).trim();
              const negativeAtRisk =
                typeof row.negative_template === "string" && negNow !== "" && negNow !== withSlot("");
              if (templateOf(node).trim() || negativeAtRisk) {
                askConfirm({
                  title: "Replace the current template?",
                  body: "The assembler's current template will be overwritten by the one you loaded.",
                  variant: "default",
                  confirmLabel: "Replace",
                  action: applyLoad,
                });
              } else {
                applyLoad();
              }
            },
          }),
          h(ConfirmModal, {
            open: confirmState.value.open,
            title: confirmState.value.title,
            body: confirmState.value.body,
            tone: confirmState.value.variant === "danger" ? "danger" : "accent",
            confirmLabel: confirmState.value.confirmLabel,
            onConfirm: () => {
              confirmState.value.action();
              closeConfirm();
            },
            onCancel: closeConfirm,
          }),
        ];
      };
    },
  };
  const assemblerHost = createDomWidgetHost(node, inputName, wrapper, {
    minHeight: 80,
    // Pull-based — getter reads the latest dynamicMinWidth each
    // litegraph relayout. AssemblerHelper's `requestMinWidth` emit
    // updates the var + calls assemblerHost.requestRelayout when
    // missing-var presence changes.
    minWidth: () => dynamicMinWidth,
    // Chip rows reflow → content min-height shrinks; without this the
    // user-stuck tall size kept a dead band below the template input.
    autoHeight: true,
    // Capped at its content, so a legacy node's spare height goes to the
    // template editor above instead of a dead band under the preview (the
    // frame bar's 30 px used to come out of the editor, cutting its last line).
    fitContent: true,
    // The frames' own texts. A workflow saved before them stored "" here.
    onValueRestored: (v: string) => {
      frameState.frames.value = parseAssemblerFrames(v);
      frameState.json.value = isJsonFormat(v);
    },
  });
  frameState.frames.value = parseAssemblerFrames(assemblerHost.getValue());
  frameState.json.value = isJsonFormat(assemblerHost.getValue());
  frameState.store = (next) => {
    frameState.frames.value = next;
    assemblerHost.setValue(serializeAssemblerFrames(next, frameState.json.value));
  };
  assemblerHost.onCleanup(attachThemeDetector(assemblerHost.widget.element, app));
  // The Loop's frame count, for the frame bar and the editors.
  assemblerHost.scope.run(() => {
    const count = reactiveFromGraph(
      node as unknown as Parameters<typeof reactiveFromGraph>[0],
      () => {
        const start = (node as unknown as { graph?: LiteGraphLike }).graph ?? (app.graph as unknown as LiteGraphLike);
        return collectLoopFrames(findRootGraph(start), node)?.count ?? 1;
      },
      Object.is,
      { gated: true },
    );
    watch(count, (n) => {
      frameState.count.value = n;
    }, { immediate: true });
  });
  return assemblerHost;
}

function insertIntoTemplate(node: AssemblerNode, token: string) {
  const w = node.widgets?.find((x) => x.name === "template") as
    | { name: string; value: unknown; inputEl?: HTMLTextAreaElement | HTMLInputElement }
    | undefined;
  if (!w || typeof w.value !== "string") return;

  // Ask the editor to splice at its own caret. It is a separate widget with
  // its own contenteditable, so this is the only way to insert anywhere but
  // the end — and the hook re-parses the result, which is what turns the
  // inserted `$name` into a chip.
  const insertAtCaret = templateInsertAtCaret.get(node);
  if (insertAtCaret) {
    insertAtCaret(token);
    return;
  }

  // The editor has not mounted yet (chips can only be clicked once it has,
  // but a workflow-load race is cheap to survive). Append with a
  // single-space separator.
  const cur = w.value;
  w.value = `${cur}${cur.endsWith(" ") || !cur ? "" : " "}${token}`;
}

/**
 * Strip every `$varname` occurrence (with word-boundary on the trailing
 * end so `$foo` doesn't match `$foobar`) from the template. Collapses
 * any double-spaces left behind. Wired to the AssemblerHelper's
 * UNRESOLVED chips so users can one-click drop names that no upstream
 * module binds.
 *
 * Unlike {@link insertIntoTemplate} this needs no caret: it rewrites the
 * whole string, so a plain value write is both sufficient and correct.
 */
function removeFromTemplate(node: AssemblerNode, varname: string) {
  const w = templateWidget(node);
  if (!w || typeof w.value !== "string") return;

  // Word-boundary `\b` after the name so `$foo` doesn't blow up `$foobar`.
  // Allow optional leading whitespace to be eaten with the var so we
  // don't leave "  " gaps; collapse any leftover doubles afterwards.
  const stripRe = new RegExp(`\\s?\\$${escapeRegex(varname)}\\b`, "g");
  const strip = (t: string): string => t.replace(stripRe, "").replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+/, "");
  // On a loop frame with a prompt of its own, the chip edits that one.
  const st = assemblerFrameState(node);
  const own = shownText(st, "template", w.value);
  if (editShownText(st, "template", strip(own), w.value)) return;
  w.value = strip(w.value);
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Wipe the entire template string. */
/** Empties the template and, with it, the negative template. */
export function clearTemplate(node: AssemblerNode) {
  const w = templateWidget(node);
  if (w) w.value = "";
  writeNegativeTemplate(node, "");
}

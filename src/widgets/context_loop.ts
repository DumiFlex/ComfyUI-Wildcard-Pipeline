/**
 * Lazy-loaded glue between ComfyUI's widget pipeline and the
 * ContextLoopWidget Vue SFC. Registered via
 * `getCustomWidgets["WP_CONTEXT_LOOP_CONFIG"]` in `src/main.ts`.
 *
 * Mirrors the WP_PromptCleaner pattern: widget value is a JSON string
 * holding the full `ContextLoopConfig`. `host.setValue` writes the
 * canonical serialised form on every SFC update so ComfyUI's widget
 * state matches what `execute()` sees.
 */
import { defineAsyncComponent, h, ref, watch, type Component, type EffectScope } from "vue";
import { attachFieldSockets, type FieldSocketNode } from "../extension/field-sockets";
import { app } from "#comfyui/app";
import { buildInScope, createDomWidgetHost, isMirrorBuild, type DomWidgetHost, type MountTargetNode } from "./_shared";
import { attachLoopSeedsCapture } from "./_seed-capture";
import { listenApi } from "./_listen";
import { reactiveFromGraph } from "../extension/reactive";
import { nodePrevSeeds } from "../extension/_stashes";
import {
  emptyContextLoopConfig,
  keepFramesWithin,
  parseContextLoopConfig,
  serializeContextLoopConfig,
  sweepFrameCount,
  sweepFrameMover,
  sweepKeepsFrames,
  type ContextLoopConfig,
} from "../components/context-loop/types";
import { frameValueWidget, keepsFrameValues, moveNodeFrames } from "../extension/frame-remap";
import type { SweepSourceRaw } from "../components/context-loop/sweep-candidates";
import { assignCodenames, baseCodename } from "../extension/node-codename";
import {
  collectDownstreamContextNodes,
  findRootGraph,
  nodesFollowingLoop,
  type LiteGraphLike,
  type LiteNodeLike,
} from "../extension/graph";
import { inputLinkId } from "../extension/slot-links";
import { isVueNodes } from "../extension/renderer";

const ContextLoopWidget = defineAsyncComponent(
  () => import("../components/context-loop/ContextLoopWidget.vue"),
);

interface ContextLoopHostNode extends MountTargetNode, LiteNodeLike {
  mode?: number;
  properties?: Record<string, unknown>;
}

export function create(node: ContextLoopHostNode, inputName: string): DomWidgetHost {
  // Run inside a host-owned effect scope: the `reactiveFromGraph` refs and
  // watchers below live outside any component setup(), so without it their
  // polls would outlive the node.
  return buildInScope((scope) => build(node, inputName, scope));
}

function build(node: ContextLoopHostNode, inputName: string, scope: EffectScope): DomWidgetHost {
  /** Shown on a subgraph node: the node's own copy keeps the count hook,
   *  the editor others call, the run capture and the dots. */
  const mirrored = isMirrorBuild(node);
  /**
   * Frame-grid collapse, persisted so it survives a workflow save.
   *
   * `node.properties` is the serialization root — transient session state
   * belongs in a WeakMap, but this has to come back on reload or the toggle is
   * pointless. Keyed `wp_*` per the extension-isolation convention.
   *
   * The ref is the source of truth for rendering (so a toggle repaints
   * immediately) and writes through to properties. `syncChipsCollapsed` re-reads
   * them after ComfyUI restores a workflow, because `create()` runs before the
   * saved properties are applied — without it a collapsed grid would come back
   * open.
   */
  const CHIPS_COLLAPSED_KEY = "wp_frame_chips_collapsed";

  function readChipsCollapsed(): boolean {
    return !!(node.properties ?? {})[CHIPS_COLLAPSED_KEY];
  }
  const chipsCollapsed = ref<boolean>(readChipsCollapsed());
  function syncChipsCollapsed(): void {
    chipsCollapsed.value = readChipsCollapsed();
  }
  function onChipsCollapsed(next: boolean): void {
    chipsCollapsed.value = next;
    node.properties = node.properties ?? {};
    node.properties[CHIPS_COLLAPSED_KEY] = next;
  }
  const initialRaw = "";
  const config = ref<ContextLoopConfig>(
    parseContextLoopConfig(initialRaw) ?? emptyContextLoopConfig(),
  );

  // Track ComfyUI's litegraph mode (0 / 2 / 4) so the SFC dims visually
  // on mute / bypass. Mirrors WP_VarTo* + WP_Cleaner widget patterns.
  const nodeMode = reactiveFromGraph(node, () => node.mode ?? 0, Object.is);

  // Read the stock seed + count widgets reactively so the seed modal
  // preview updates whenever the user edits those widgets.
  const baseSeed = reactiveFromGraph(
    node,
    () => Number((node.widgets ?? []).find((w) => w.name === "seed")?.value ?? 0),
    Object.is,
  );
  const count = reactiveFromGraph(
    node,
    () => Number((node.widgets ?? []).find((w) => w.name === "count")?.value ?? 1),
    Object.is,
  );

  // The Loop's per-iteration seed series from the PREVIOUS run, captured in
  // `onExecuted` below. Drives the seed modal's "lock previous" button.
  // Reactive so an open modal refreshes the instant a run lands; `onExecuted`
  // assigns a fresh array each run, so ref equality detects the change.
  const previousSeeds = reactiveFromGraph(
    node,
    () => nodePrevSeeds.get(node) ?? null,
    Object.is,
  );

  // Sweep mode: the WP_Context nodes downstream of this loop, as
  // (codename, raw module JSON) pairs. Re-walked on graph edits + the poll, so a
  // wildcard added to a Context shows up in the "Sweep a wildcard" list
  // without a reload. The SFC parses these into candidates, which keeps
  // that code in its lazy chunk instead of boot.
  const sweepSources = reactiveFromGraph<SweepSourceRaw[]>(
    node,
    () => {
      const startGraph =
        (node as unknown as { graph?: LiteGraphLike }).graph
        ?? (app.graph as unknown as LiteGraphLike | undefined);
      if (!startGraph) return [];
      const downstream = collectDownstreamContextNodes(findRootGraph(startGraph), node);
      const names = assignCodenames(downstream.map((n) => n.id));
      return downstream.map((n) => {
        const w = (n.widgets ?? []).find((x) => x.name === "wp_modules");
        return {
          label: names.get(String(n.id)) ?? baseCodename(n.id),
          raw: typeof w?.value === "string" ? w.value : "",
        };
      });
    },
    (a, b) =>
      a.length === b.length && a.every((x, i) => x.label === b[i].label && x.raw === b[i].raw),
    { gated: true },
  );

  // A wired `values` input sets the frame count at run time (one frame per
  // line, times any sweep's combinations). The canvas can't read wired text,
  // so the count follows the last run's `loop_values` payload.
  const valuesWired = reactiveFromGraph(
    node,
    () => inputLinkId(node.inputs?.find((i) => i.name === "values")) != null,
    Object.is,
  );
  const valuesRun = ref<{ count: number; frames: number } | null>(null);

  // While a sweep is on, the frame count comes from the combinations, so
  // keep the stock `count` widget in step: the frame chips, seed list and
  // Seed List node all read it. The Python node recomputes the same number
  // from the config, so a stale widget can't change what runs.
  watch(
    [
      () => (valuesWired.value ? (valuesRun.value?.frames ?? null) : sweepFrameCount(config.value)),
      count,
    ],
    ([frames]) => {
      const w = (node.widgets ?? []).find((x) => x.name === "count");
      if (w && syncCountToSweep(w, frames, !isVueNodes())) {
        (node as unknown as { setDirtyCanvas?: (fg: boolean, bg: boolean) => void })
          .setDirtyCanvas?.(true, true);
      }
    },
    { immediate: true },
  );

  // Lowering the count by hand drops seed locks and bypassed frames past it,
  // so raising it again starts those frames fresh. Only the user's edit
  // (the widget callback) does this, never a workflow load.
  const countWidget = (node.widgets ?? []).find((x) => x.name === "count");
  if (countWidget && !mirrored) {
    onCountEdited(countWidget, (n) => {
      const next = keepFramesWithin(config.value, n);
      if (next === config.value) return;
      config.value = next;
      host?.setValue(serializeContextLoopConfig(next));
    });
  }

  let host: DomWidgetHost | null = null;

  const wrapper: Component = {
    setup() {
      function onUpdate(next: ContextLoopConfig): void {
        moveFollowerFrames(node, config.value, next);
        config.value = next;
        // Keep ComfyUI's widget state in sync so getValue (which feeds
        // execute kwargs) returns the canonical JSON.
        host?.setValue(serializeContextLoopConfig(next));
      }
      return () =>
        h(ContextLoopWidget, {
          modelValue: config.value,
          nodeMode: nodeMode.value,
          baseSeed: baseSeed.value,
          count: count.value,
          previousSeeds: previousSeeds.value,
          sweepSources: sweepSources.value,
          valuesWired: valuesWired.value,
          valuesCount: valuesRun.value?.count ?? null,
          "onUpdate:modelValue": onUpdate,
          chipsCollapsed: chipsCollapsed.value,
          "onUpdate:chipsCollapsed": onChipsCollapsed,
        });
    },
  };

  if (!mirrored) loopEditors.set(node, (edit) => {
    const next = edit(config.value);
    moveFollowerFrames(node, config.value, next);
    config.value = next;
    host?.setValue(serializeContextLoopConfig(next));
    (node as unknown as { setDirtyCanvas?: (fg: boolean, bg: boolean) => void })
      .setDirtyCanvas?.(true, true);
  });

  host = createDomWidgetHost(node, inputName, wrapper, {
    scope,
    initialValue: serializeContextLoopConfig(config.value),
    onValueRestored: (raw: string) => {
      // Saved properties land with the workflow, after `create()` ran.
      syncChipsCollapsed();
      // ComfyUI restored the widget value from workflow JSON. Re-parse
      // through the recovery layer so a corrupt save still loads.
      config.value = parseContextLoopConfig(raw);
    },
    minHeight: 140,
    sizing: { width: { min: 240, content: true }, height: "grow", container: true },
  });

  // Capture the Loop's executed `loop_seeds` series for the modal's "lock
  // previous" button (see _seed-capture).
  if (!mirrored) attachLoopSeedsCapture(node, host);
  listenApi(host, "executed", (ev: Event) => {
    const detail = (ev as CustomEvent<{ node: string | number; output?: unknown }>).detail;
    if (!detail || String(detail.node) !== String(node.id)) return;
    const out = detail.output as { loop_values?: unknown } | undefined;
    valuesRun.value = parseLoopValues(out?.loop_values);
  });
  if (mirrored) return host;
  host.onCleanup(() => loopEditors.delete(node));

  host.onCleanup(attachFieldSockets(node as FieldSocketNode, host.element, inputName, ["values"]));
  return host;
}

/** The node's `loop_values` UI payload (`[{count, frames}]`), or null. */
export function parseLoopValues(raw: unknown): { count: number; frames: number } | null {
  const first: unknown = Array.isArray(raw) ? raw[0] : null;
  if (!first || typeof first !== "object") return null;
  const { count, frames } = first as { count?: unknown; frames?: unknown };
  if (typeof count !== "number" || typeof frames !== "number" || frames < 1) return null;
  return { count, frames };
}

/** The count widget's own bounds, kept while a legacy sweep pins them. */
const countBounds = new WeakMap<object, { min?: number | undefined; max?: number | undefined }>();

/**
 * Keep the stock `count` widget in step with a sweep: while a sweep sets the
 * frame count (`frames` not null) the widget shows it and is locked, since
 * typing a count there would do nothing. Returns true when the widget changed.
 *
 * Nodes 2.0 draws a disabled number with its value, so it is disabled there.
 * The legacy canvas draws a disabled number blank, so there (`legacy`) it
 * stays enabled with its min and max pinned to the frame count instead: the
 * value shows, the arrows grey out and a typed number snaps back.
 */
export function syncCountToSweep(
  w: { value?: unknown; disabled?: boolean; options?: { min?: number; max?: number } },
  frames: number | null,
  legacy = false,
): boolean {
  const locked = frames != null;
  const opts = w.options;
  const pinned = countBounds.has(w);
  let changed = locked && w.value !== frames;
  if (legacy && opts) {
    if (w.disabled) { w.disabled = false; changed = true; }
    if (locked && !pinned) {
      countBounds.set(w, { min: opts.min, max: opts.max });
      changed = true;
    }
    if (locked) { opts.min = frames; opts.max = frames; }
    if (!locked && pinned) {
      const b = countBounds.get(w);
      countBounds.delete(w);
      if (b?.min === undefined) delete opts.min; else opts.min = b.min;
      if (b?.max === undefined) delete opts.max; else opts.max = b.max;
      changed = true;
    }
  } else {
    changed ||= !!w.disabled !== locked;
    w.disabled = locked;
  }
  if (locked) w.value = frames;
  return changed;
}

type LoopEdit = (cfg: ContextLoopConfig) => ContextLoopConfig;

/** Per-node config editors, so other UI (the Image Filter picker) can change a
 *  loop's settings the same way its own widget does. */
const loopEditors = new WeakMap<object, (edit: LoopEdit) => void>();

/** Apply `edit` to a Context Loop node's config; false when the node has no
 *  loop widget (not a loop, or not built yet). */
export function editLoopConfig(node: object, edit: LoopEdit): boolean {
  const apply = loopEditors.get(node);
  if (!apply) return false;
  apply(edit);
  return true;
}

/** Call `onChange` with the new count after the user edits the count widget
 *  (its callback; a workflow load sets the value without it). Chains the
 *  widget's own callback. */
export function onCountEdited(
  w: { value?: unknown; callback?: (...args: never[]) => unknown },
  onChange: (count: number) => void,
): void {
  const original = w.callback as ((...args: unknown[]) => unknown) | undefined;
  w.callback = function (this: unknown, ...args: unknown[]) {
    const r = original?.apply(this, args);
    const n = Number(w.value);
    if (Number.isInteger(n) && n >= 1) onChange(n);
    return r;
  } as typeof w.callback;
}

/**
 * A sweep edit moves the Loop's own frames (`remapSweepFrames`); this moves
 * the frame values of every node the Loop drives the same way (a Context's
 * per-frame rows, Toggles / Slider frames, Seeds locks, Assembler frame
 * prompts), so each stays on the combination it was set for.
 */
function moveFollowerFrames(loop: ContextLoopHostNode, prev: ContextLoopConfig, next: ContextLoopConfig): void {
  if (sweepKeepsFrames(prev, next)) return;
  const move = sweepFrameMover(prev, next);
  if (!move) return;
  const start = (loop as unknown as { graph?: LiteGraphLike }).graph ?? (app.graph as unknown as LiteGraphLike | undefined);
  if (!start) return;
  for (const n of nodesFollowingLoop(findRootGraph(start), loop as unknown as LiteNodeLike, keepsFrameValues)) {
    const name = frameValueWidget(n.type);
    const w = (n.widgets ?? []).find((x) => x.name === name);
    if (!w || !n.type) continue;
    const moved = moveNodeFrames(n.type, w.value, move);
    if (moved === null) continue;
    w.value = moved;
    (n as unknown as { setDirtyCanvas?: (fg: boolean, bg: boolean) => void }).setDirtyCanvas?.(true, true);
  }
}

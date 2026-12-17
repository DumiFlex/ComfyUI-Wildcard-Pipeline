import { computed, defineAsyncComponent, h, ref, watch, type Component } from "vue";
import { app } from "#comfyui/app";
import {
  collectLoopFrames,
  wirelessLoopFrames,
  collectUpstreamProducers,
  collectUpstreamVariables,
  findRootGraph,
  type LiteGraphLike,
  type LiteNodeLike,
} from "../extension/graph";
import { attachRowOutputs, queueRowOutputs, type RowOutputNode } from "../extension/row-outputs";
import { attachFieldSockets, type FieldSocketNode } from "../extension/field-sockets";
import {
  applyControl,
  controlState,
  focusSpots,
  type ControlState,
  type FocusSpotView,
  groupChoices,
  sameGroupChoices,
  isCtlInput,
  layoutKey,
  releaseTargets,
  toggleTargets,
  wantedCtlInputs,
  type CtlNode,
} from "../extension/toggle-control";
import { createDomWidgetHost, isMirrorBuild, serializeWidgetJson, type MountTargetNode } from "./_shared";
import { nodeEditors } from "../extension/_stashes";
import { graphRevision, reactiveFromGraph, stringArrayEqual } from "../extension/reactive";
import { sameFingerprint } from "../extension/graph-revision";
import {
  effectiveToggles,
  defaultTogglesConfig,
  hasCtlDot,
  normalizeOuts,
  parseTogglesConfig,
  planOutputs,
  revertToggleFrame,
  routeToggleFrameEdit,
  toggleFrameMarks,
  togglesAtFrame,
  toggleRows,
  type TogglesConfig,
} from "../extension/toggles";
import { ctlInputName } from "../extension/toggle-control";
import { lockPlan, missingByToggle, withoutMissingTargets, type LockChoice } from "../extension/toggle-lock";
import { useNodeFrame } from "../components/context-loop/frame-cursor";
import { frameIndex } from "../extension/frame-values";
import { applyLockActions, findLockContext, lockChoices, setMissingBadge, type LockOutcome } from "./toggle-lock-canvas";
import { revealNode } from "./debug";
export { missingLocksOnCanvas } from "./toggle-lock-canvas";
import { pushToast } from "../components/shared/toast-store";
import { jumpToRect } from "./bookmark";

const TogglesWidget = defineAsyncComponent(
  () => import("../components/toggles/TogglesWidget.vue"),
);

interface ToggleOutput {
  name: string;
  type: string;
  label?: string;
  localized_name?: string;
  links?: number[] | null;
}

export interface TogglesHostNode extends MountTargetNode, RowOutputNode {
  mode?: number;
  outputs?: ToggleOutput[];
  addOutput?: (name: string, type: string) => unknown;
  removeOutput?: (slot: number) => void;
  addInput?: (name: string, type: string) => unknown;
  removeInput?: (slot: number) => void;
}

/** Output names this node's toggles drive (`toggle_1` … `toggle_16`). */
export const isToggleOutput = (name: string): boolean => /^toggle_\d+$/.test(name);

/** Make the node's outputs match `cfg`: context + one BOOLEAN per pin. */
function fitOutputs(node: TogglesHostNode, cfg: TogglesConfig): void {
  const outs = node.outputs;
  if (!outs || !outs.length) return;
  const want = toggleRows(cfg).filter((t) => t.pin).length + 1;
  while (outs.length > want) {
    // A node still being built has no graph and no links: drop it directly.
    if (node.graph && node.removeOutput) node.removeOutput(outs.length - 1);
    else outs.pop();
  }
  while (outs.length < want && node.addOutput) node.addOutput(`toggle_${outs.length}`, "BOOLEAN");
  relabel(node, cfg);
}

/** Make the node's `ctl_*` inputs match the toggles that mute or bypass.
 *  `names` (shared with the field sockets) is updated in place. */
function fitCtlInputs(node: TogglesHostNode, cfg: TogglesConfig, names: string[]): void {
  const want = wantedCtlInputs(cfg);
  const inputs = node.inputs ?? [];
  for (let i = inputs.length - 1; i >= 0; i--) {
    const name = inputs[i]?.name ?? "";
    if (isCtlInput(name) && !want.includes(name)) node.removeInput?.(i);
  }
  for (const name of want) {
    if (!(node.inputs ?? []).some((i) => i.name === name)) node.addInput?.(name, "*");
  }
  names.splice(0, names.length, ...want);
}

/** Toggle id → the ids of the nodes it drives right now. */
function wiring(node: TogglesHostNode, cfg: TogglesConfig): Map<string, CtlNode[]> {
  const out = new Map<string, CtlNode[]>();
  for (const t of toggleRows(cfg)) {
    if (t.control) out.set(t.id, toggleTargets(node as unknown as CtlNode, t.id, t.groups, !t.hide_dot));
  }
  return out;
}

function relabel(node: TogglesHostNode, cfg: TogglesConfig): void {
  const outs = node.outputs ?? [];
  for (const t of toggleRows(cfg)) {
    const slot = t.pin ? outs[t.out] : undefined;
    if (!slot) continue;
    slot.name = `toggle_${t.out}`;
    slot.type = "BOOLEAN";
    slot.label = t.name;
    // The hover tooltip reads `localized_name` before `name` ("toggle_4"
    // is a slot number, not `$toggle_4`).
    slot.localized_name = t.name;
  }
  // A control dot's tooltip says the toggle's name, not its `ctl_<id>`.
  for (const t of toggleRows(cfg)) {
    const input: { name: string; label?: string; localized_name?: string } | undefined = hasCtlDot(t)
      ? node.inputs?.find((i) => i.name === ctlInputName(t.id))
      : undefined;
    if (input) {
      input.label = t.name;
      input.localized_name = t.name;
    }
  }
}

/**
 * Mount glue for WP_Toggles' one widget (`WP_TOGGLES`). The value is the
 * JSON `TogglesConfig` the node parses at run time.
 *
 * Owns the node's outputs too: the schema declares 16 BOOLEANs and this
 * keeps one per pinned toggle (`planOutputs` for edits, `fitOutputs` for a
 * new or loaded node), labelled with the toggle's name, and puts each dot
 * at the right edge of its row (`extension/row-outputs.ts`).
 */
export function create(node: TogglesHostNode, inputName: string) {
  /** Shown on a subgraph node: the node's own copy keeps its outputs, dots
   *  and pencil; this one only edits the config (which reaches both). */
  const mirrored = isMirrorBuild(node);
  const config = ref<TogglesConfig>(defaultTogglesConfig());
  /** `ctl_*` input names, shared with `attachFieldSockets`. */
  const ctlNames: string[] = [];
  const ctlNode = node as unknown as CtlNode;
  /** Bumped by the pencil in ComfyUI's selection toolbar
   *  (extension/node-toolbar.ts); the widget opens its edit window. */
  const editRequest = ref(0);
  if (!mirrored) {
    nodeEditors.set(node, () => {
      editRequest.value += 1;
    });
  }

  // `app.graph` is the subgraph while inside one, so climb from the node's
  // own graph.
  const rootGraph = (): LiteGraphLike | null => {
    const start = (node as unknown as { graph?: LiteGraphLike }).graph ?? (app.graph as unknown as LiteGraphLike);
    return start ? findRootGraph(start) : null;
  };

  function store(next: TogglesConfig): void {
    config.value = next;
    host.setValue(serializeWidgetJson(next));
  }

  /** Bring outputs and config into line (new node, load, paste, merge). */
  function reconcile(): void {
    const fixed = normalizeOuts(config.value);
    fitOutputs(node, fixed);
    fitCtlInputs(node, fixed, ctlNames);
    if (JSON.stringify(fixed) !== JSON.stringify(config.value)) store(fixed);
    node.setDirtyCanvas?.(true, true);
    queueRowOutputs();
  }

  function onUpdate(next: TogglesConfig): void {
    const before = wiring(node, config.value);
    const prevRows = new Map(toggleRows(config.value).map((t) => [t.id, t]));
    const plan = planOutputs(config.value, next);
    for (const slot of plan.remove) {
      if (node.removeOutput) node.removeOutput(slot);
    }
    for (let i = 0; i < plan.add; i++) {
      const n = node.outputs?.length ?? 1;
      node.addOutput?.(`toggle_${n}`, "BOOLEAN");
    }
    relabel(node, plan.config);
    // A toggle that stops muting / bypassing (or switches which) lets go of
    // the nodes it held before the new setting takes them.
    const nextRows = new Map(toggleRows(plan.config).map((t) => [t.id, t]));
    for (const [id, targets] of before) {
      const was = prevRows.get(id);
      const now = nextRows.get(id);
      if (!was?.control) continue;
      const kept = now?.control === was.control ? new Set(wiring(node, plan.config).get(id) ?? []) : new Set<CtlNode>();
      releaseTargets(targets.filter((t) => !kept.has(t)), was.control);
    }
    fitCtlInputs(node, plan.config, ctlNames);
    const locks = lockPlan(config.value, plan.config);
    const cfg = plan.config;
    if (locks.length) tellLocks(applyLockActions(rootGraph(), node.id ?? "", locks));
    store(cfg);
    applyControl(ctlNode, cfg);
    node.setDirtyCanvas?.(true, true);
    queueRowOutputs();
  }

  const wrapper: Component = {
    setup() {
      const nodeMode = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => node.mode ?? 0,
        Object.is,
      );
      // What each controlled toggle drives, polled: links to the control
      // dots don't reliably raise onConnectionsChange on V3 nodes. A target
      // that appears gets the toggle's mode; one that goes runs again.
      // Redone only when the graph revision (links, modes, widget values)
      // or the layout (group rects, node places) moved: the group walks
      // were most of an idle canvas's cost with a Toggles node on it.
      let drivesKey: unknown[] = [];
      let drivesCfg: unknown = null;
      let drivesLast: Map<string, CtlNode[]> | null = null;
      const drives = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const key = layoutKey((node as unknown as CtlNode).graph, [graphRevision()]);
          if (drivesLast && drivesCfg === config.value && sameFingerprint(drivesKey, key)) return drivesLast;
          drivesKey = key;
          drivesCfg = config.value;
          drivesLast = wiring(node, config.value);
          return drivesLast;
        },
        sameWiring,
      );
      if (!mirrored) watch(drives, (now, was) => {
        for (const t of toggleRows(config.value)) {
          if (!t.control) continue;
          const old = new Set(was.get(t.id) ?? []);
          const cur = new Set(now.get(t.id) ?? []);
          const gone = [...old].filter((n) => !cur.has(n));
          releaseTargets(gone, t.control);
          // Another toggle may still hold a let-go node off (off wins).
          if (gone.length) applyControl(ctlNode, config.value, undefined, new Set(gone));
          if ([...cur].some((n) => !old.has(n))) applyControl(ctlNode, config.value, new Set([t.id]));
        }
      });
      const canvasGroups = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => groupChoices(ctlNode),
        sameGroupChoices,
      );
      // `$` suggestions for the Pick one Value: every upstream variable
      // (the node resolves the value against the whole upstream Context,
      // internal ones too).
      const upstreamVars = reactiveFromGraph<string[]>(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const g = rootGraph();
          return g ? collectUpstreamVariables(g, node as unknown as LiteNodeLike) : [];
        },
        stringArrayEqual,
        { gated: true },
      );
      // Rows of every WP Context the lock setting can pick (and the targets
      // that went missing), polled like the wiring.
      const choices = reactiveFromGraph<LockChoice[]>(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => lockChoices(rootGraph()),
        sameChoices,
      );
      const missing = computed(() => {
        const m: Record<string, string[]> = {};
        for (const [id, gone] of missingByToggle(config.value, choices.value)) m[id] = gone.map((t) => t.node);
        return m;
      });
      if (!mirrored) watch(missing, (now) => setMissingBadge(node, Object.values(now).reduce((n, l) => n + l.length, 0)), { immediate: true });
      // Inside a Context Loop the node shows the frame picked in the Loop's
      // Edit frame; a switch moved there goes into that frame only.
      // A node with no context wire ("wireless": lock toggles, mute / bypass
      // switches, BOOLEAN outputs) follows the Loop its lock targets' Contexts
      // run in, else the workflow's one Loop; only its lock toggles change
      // per frame (`graphWide`).
      const loopView = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const g = rootGraph();
          if (!g) return { count: 1, wireless: false };
          const up = collectLoopFrames(g, node as unknown as LiteNodeLike)?.count;
          if (up) return { count: up, wireless: false };
          const targets = toggleRows(config.value).flatMap((t) => (t.lock ? (t.lock_targets ?? []).map((x) => x.node) : []));
          const free = wirelessLoopFrames(g, node as unknown as LiteNodeLike, targets);
          return free ? { count: free.count, wireless: true } : { count: 1, wireless: false };
        },
        (a, b) => a.count === b.count && a.wireless === b.wireless,
        { gated: true, triggers: [config] },
      );
      const frames = computed(() => loopView.value.count);
      const wireless = computed(() => loopView.value.wireless);
      // This node's own frame bar picks a frame for it alone; picking one in
      // the Loop's Edit frame moves every node.
      const nodeFrame = useNodeFrame();
      const frame = computed(() => frameIndex(nodeFrame.frame.value, frames.value));
      const view = computed(() => togglesAtFrame(config.value, frame.value));
      const onWidgetUpdate = (next: TogglesConfig): void => {
        const k = frame.value;
        onUpdate(k === null ? next : routeToggleFrameEdit(config.value, view.value, next, k, wireless.value));
      };
      const varProducers = computed(() => {
        void upstreamVars.value;
        const g = rootGraph();
        return g ? new Map(Object.entries(collectUpstreamProducers(g, node as unknown as LiteNodeLike))) : undefined;
      });
      return () => {
        const controls: Record<string, ControlState> = {};
        const spots: Record<string, FocusSpotView[]> = {};
        const eff = effectiveToggles(config.value);
        for (const t of toggleRows(config.value)) {
          if (!t.control) continue;
          const st = controlState(drives.value.get(t.id) ?? [], t.control, t.groups ?? [], !!eff.get(t.id), t.invert);
          if (st) controls[t.id] = st;
          // Labels only: where each place is gets read again on the click,
          // so a node moved since still lands in view.
          spots[t.id] = focusSpots(ctlNode, t.id, t.groups ?? [], !t.hide_dot).map(({ key, label, kind, count }) => ({ key, label, kind, count }));
        }
        void drives.value;
        return h(TogglesWidget, {
          modelValue: view.value,
          frameCount: frames.value,
          frame: frame.value,
          wireless: wireless.value,
        onPickFrame: nodeFrame.pick,
          frameMarks: toggleFrameMarks(config.value, frames.value),
          onRevertFrame: (id: string) => {
            if (frame.value !== null) onUpdate(revertToggleFrame(config.value, id, frame.value));
          },
          nodeMode: nodeMode.value,
          controls,
          focusSpots: spots,
          onFocusTarget: (toggleId: string, key: string) => focusTarget(ctlNode, config.value, toggleId, key),
          onFocusLock: (key: string) => focusLock(rootGraph(), key),
          canvasGroups: canvasGroups.value,
          editRequest: editRequest.value,
          nodeTitle: (node as { title?: string }).title ?? "",
          upstreamVars: upstreamVars.value,
          varProducers: varProducers.value,
          lockChoices: choices.value,
          missingLocks: missing.value,
          "onUpdate:modelValue": onWidgetUpdate,
          onRemoveMissing: () => onUpdate(withoutMissingTargets(config.value, choices.value)),
        });
      };
    },
  };

  const host = createDomWidgetHost(node, inputName, wrapper, {
    initialValue: serializeWidgetJson(config.value),
    minHeight: 80,
    sizing: { width: { min: 300, content: true }, height: "content", container: true },
    onValueRestored: (raw: string) => {
      const parsed = normalizeOuts(parseTogglesConfig(raw));
      if (JSON.stringify(parsed) === JSON.stringify(config.value)) return;
      config.value = parsed;
      if (!mirrored) reconcile();
    },
  });

  // The constructor adds outputs after widgets, so trim them once it is done
  // (a load or paste configures the node in the same task, before this runs).
  if (mirrored) return host;
  queueMicrotask(reconcile);

  host.onCleanup(attachRowOutputs(node, host.element, inputName, isToggleOutput));
  host.onCleanup(attachFieldSockets(node as unknown as FieldSocketNode, host.element, inputName, ctlNames));
  return host;
}

/** Glide the canvas to one of a toggle's mute / bypass targets. */
function focusTarget(node: CtlNode, cfg: TogglesConfig, toggleId: string, key: string): void {
  const t = toggleRows(cfg).find((r) => r.id === toggleId);
  if (!t) return;
  const spot = focusSpots(node, t.id, t.groups ?? [], !t.hide_dot).find((s) => s.key === key);
  if (spot) jumpToRect((spot.graph ?? node.graph) as LiteGraphLike | null | undefined, spot.rect);
}

/** Glide the canvas to a locked row (`codename|uid`) and blink it. */
function focusLock(root: LiteGraphLike | null, key: string): void {
  const cut = key.lastIndexOf("|");
  if (cut < 0) return;
  const hit = findLockContext(root, key.slice(0, cut));
  if (hit) revealNode(hit.node, hit.graph, { uid: key.slice(cut + 1) });
}

/** Say what a lock change did when some rows could not follow it. */
function tellLocks(o: LockOutcome): void {
  if (o.noRun) {
    pushToast(`${o.noRun} row${o.noRun === 1 ? " has" : "s have"} no run to lock yet. Run the workflow once, then switch the toggle on again.`, { severity: "warning", lifeMs: 8000 });
  }
  if (o.kept) {
    pushToast(`${o.kept} row${o.kept === 1 ? " was" : "s were"} already locked by hand and stay${o.kept === 1 ? "s" : ""} as ${o.kept === 1 ? "it is" : "they are"}.`, { severity: "info", lifeMs: 6000 });
  }
}

function sameChoices(a: LockChoice[], b: LockChoice[]): boolean {
  return a.length === b.length && a.every((c, i) => c.node === b[i]?.node && c.uid === b[i]?.uid && c.label === b[i]?.label && c.wildcard === b[i]?.wildcard && c.kind === b[i]?.kind);
}

function sameWiring(a: Map<string, CtlNode[]>, b: Map<string, CtlNode[]>): boolean {
  if (a.size !== b.size) return false;
  for (const [id, list] of a) {
    const other = b.get(id);
    if (!other || other.length !== list.length || list.some((n, i) => n !== other[i])) return false;
  }
  return true;
}

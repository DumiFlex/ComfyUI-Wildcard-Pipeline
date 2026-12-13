import { computed, defineAsyncComponent, h, ref, watch, type Component } from "vue";
import { app } from "#comfyui/app";
import {
  collectLoopFrames,
  collectUpstreamProducers,
  collectUpstreamVariables,
  findRootGraph,
  type LiteGraphLike,
  type LiteNodeLike,
} from "../extension/graph";
import { attachFieldSockets, type FieldSocketNode } from "../extension/field-sockets";
import {
  ctlInputName,
  focusSpots,
  groupChoices,
  sameGroupChoices,
  isCtlInput,
  type ControlState,
  type CtlNode,
  type FocusSpotView,
} from "../extension/toggle-control";
import {
  applySliderControl,
  releaseSliderTargets,
  sliderWiring,
  unitControlState,
  wantedSliderCtlInputs,
  zoneUnit,
} from "../extension/slider-control";
import { hasZoneDot, padZones } from "../extension/pad-zones";
import { jumpToRect } from "./bookmark";
import { createDomWidgetHost, isMirrorBuild, serializeWidgetJson, type MountTargetNode } from "./_shared";
import { nodeEditors } from "../extension/_stashes";
import { reactiveFromGraph, stringArrayEqual } from "../extension/reactive";
import {
  padAxes,
  padConfig,
  revertSliderFrame,
  routeSliderFrameEdit,
  sliderFrameMarks,
  sliderOutputType,
  sliderRows,
  slidersAtFrame,
  type SlidersConfig,
} from "../extension/sliders";
import { useNodeFrame } from "../components/context-loop/frame-cursor";
import { frameIndex } from "../extension/frame-values";

const SliderPadWidget = defineAsyncComponent(
  () => import("../components/sliders/SliderPadWidget.vue"),
);

interface PadOutput {
  name: string;
  type: string;
  label?: string;
  localized_name?: string;
}

interface PadInput {
  name: string;
  label?: string;
  localized_name?: string;
}

export interface SliderPadHostNode extends MountTargetNode {
  setDirtyCanvas?: (fg: boolean, bg?: boolean) => void;
  mode?: number;
  outputs?: PadOutput[];
  inputs?: PadInput[];
  addInput?: (name: string, type: string) => unknown;
  removeInput?: (slot: number) => void;
}

/** Make the node's `ctl_*` inputs match the zones with a dot, each named
 *  after its zone. `names` (shared with the field sockets) is updated in
 *  place. */
export function fitZoneInputs(node: SliderPadHostNode, cfg: SlidersConfig, names: string[]): void {
  const want = wantedSliderCtlInputs(cfg);
  const inputs = node.inputs ?? [];
  for (let i = inputs.length - 1; i >= 0; i--) {
    const name = inputs[i]?.name ?? "";
    if (isCtlInput(name) && !want.includes(name)) node.removeInput?.(i);
  }
  for (const name of want) {
    if (!(node.inputs ?? []).some((i) => i.name === name)) node.addInput?.(name, "*");
  }
  for (const z of padZones(cfg)) {
    const input = hasZoneDot(z) ? node.inputs?.find((i) => i.name === ctlInputName(z.id)) : undefined;
    if (input) {
      input.label = z.name;
      input.localized_name = z.name;
    }
  }
  names.splice(0, names.length, ...want);
}

function sameWiring(a: Map<string, CtlNode[]>, b: Map<string, CtlNode[]>): boolean {
  if (a.size !== b.size) return false;
  for (const [id, list] of a) {
    const other = b.get(id);
    if (!other || other.length !== list.length || list.some((n, i) => n !== other[i])) return false;
  }
  return true;
}

/** Label and type (INT or FLOAT, `sliderOutputType`) of the x, y (and z)
 *  outputs. The schema says `*`, so any number input takes them. */
export function relabelPad(node: SliderPadHostNode, cfg: SlidersConfig, dims: 2 | 3 = 2): void {
  const outs = node.outputs ?? [];
  sliderRows(cfg).slice(0, dims).forEach((s, i) => {
    const slot = outs[i + 1];
    if (!slot) return;
    slot.type = sliderOutputType(s);
    slot.label = s.name;
    slot.localized_name = s.name;
  });
}

/**
 * Mount glue for WP_Slider2D's one widget (`WP_SLIDER_PAD`) and, with
 * `dims` 3, WP_Slider3D's (`WP_SLIDER_3D`). The value is the JSON
 * `SlidersConfig` with two rows, X then Y, or three plus an optional phrase
 * (`padConfig`); the node parses it at run time like WP Slider's. The
 * outputs are named after the axes and typed from them.
 */
export function create(node: SliderPadHostNode, inputName: string, dims: 2 | 3 = 2) {
  const mirrored = isMirrorBuild(node);
  const config = ref<SlidersConfig>(padConfig("", dims));
  const editRequest = ref(0);
  /** `ctl_*` input names (one per zone with a dot), shared with `attachFieldSockets`. */
  const ctlNames: string[] = [];
  const ctlNode = node as unknown as CtlNode;
  if (!mirrored) {
    nodeEditors.set(node, () => {
      editRequest.value += 1;
    });
  }

  function store(next: SlidersConfig): void {
    const before = mirrored ? undefined : sliderWiring(ctlNode, config.value);
    config.value = next;
    host.setValue(serializeWidgetJson(next));
    if (!mirrored) {
      relabelPad(node, next, dims);
      fitZoneInputs(node, next, ctlNames);
      // Nodes a zone stops driving (the zone or a group gone) run again; the
      // rest follow the point.
      const kept = new Set([...sliderWiring(ctlNode, next).values()].flat());
      releaseSliderTargets([...new Set([...(before?.values() ?? [])].flat())].filter((n) => !kept.has(n)));
      applySliderControl(ctlNode, next);
    }
    node.setDirtyCanvas?.(true, true);
  }

  const wrapper: Component = {
    setup() {
      const nodeMode = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => node.mode ?? 0,
        Object.is,
      );
      const rootGraph = (): LiteGraphLike | null => {
        const start = (node as unknown as { graph?: LiteGraphLike }).graph ?? (app.graph as unknown as LiteGraphLike);
        return start ? findRootGraph(start) : null;
      };
      const upstreamVars = reactiveFromGraph<string[]>(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const g = rootGraph();
          return g ? collectUpstreamVariables(g, node as unknown as LiteNodeLike) : [];
        },
        stringArrayEqual,
      );
      const varProducers = computed(() => {
        void upstreamVars.value;
        const g = rootGraph();
        return g ? new Map(Object.entries(collectUpstreamProducers(g, node as unknown as LiteNodeLike))) : undefined;
      });
      // What each zone drives, polled like WP Toggles: links into the dots
      // don't reliably raise onConnectionsChange on V3 nodes.
      const drives = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => sliderWiring(ctlNode, config.value),
        sameWiring,
      );
      if (!mirrored) watch(drives, (now, was) => {
        const cur = new Set([...now.values()].flat());
        const old = new Set([...was.values()].flat());
        releaseSliderTargets([...old].filter((n) => !cur.has(n)));
        if ([...cur].some((n) => !old.has(n))) applySliderControl(ctlNode, config.value);
      });
      const canvasGroups = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => groupChoices(ctlNode),
        sameGroupChoices,
      );
      // Inside a Context Loop the pad shows the frame picked in the Loop's
      // Edit frame; a point moved there goes into that frame only.
      const frames = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const g = rootGraph();
          return (g && collectLoopFrames(g, node as unknown as LiteNodeLike)?.count) || 1;
        },
        Object.is,
        { gated: true },
      );
      // This node's own frame bar picks a frame for it alone; picking one in
      // the Loop's Edit frame moves every node.
      const nodeFrame = useNodeFrame();
      const frame = computed(() => frameIndex(nodeFrame.frame.value, frames.value));
      const view = computed(() => slidersAtFrame(config.value, frame.value));
      const onWidgetUpdate = (raw: SlidersConfig): void => {
        const next = padConfig(raw, dims);
        const k = frame.value;
        store(k === null ? next : routeSliderFrameEdit(config.value, view.value, next, k));
      };
      return () => {
        void drives.value;
        const controls: Record<string, ControlState> = {};
        const spots: Record<string, FocusSpotView[]> = {};
        const axes = padAxes(config.value, 3);
        for (const z of padZones(config.value)) {
          const st = unitControlState(ctlNode, zoneUnit(z, axes), "outside the zone");
          if (!st) continue;
          controls[z.id] = st;
          spots[z.id] = focusSpots(ctlNode, z.id, z.groups ?? [], hasZoneDot(z)).map(({ key, label, kind, count }) => ({ key, label, kind, count }));
        }
        return h(SliderPadWidget, {
        modelValue: view.value,
        frameCount: frames.value,
        frame: frame.value,
        onPickFrame: nodeFrame.pick,
        frameMarks: sliderFrameMarks(config.value, frames.value),
        onRevertFrame: (id: string) => {
          if (frame.value !== null) store(revertSliderFrame(config.value, id, frame.value));
        },
        controls,
        focusSpots: spots,
        canvasGroups: canvasGroups.value,
        onFocusTarget: (zoneId: string, key: string) => focusZoneTarget(ctlNode, config.value, zoneId, key),
        dims,
        nodeMode: nodeMode.value,
        editRequest: editRequest.value,
        nodeTitle: (node as { title?: string }).title ?? "",
        upstreamVars: upstreamVars.value,
        varProducers: varProducers.value,
        "onUpdate:modelValue": onWidgetUpdate,
        });
      };
    },
  };

  const host = createDomWidgetHost(node, inputName, wrapper, {
    initialValue: serializeWidgetJson(config.value),
    minHeight: 60,
    // The pad's own box (size s / m) raises the floor through `content`.
    sizing: { width: { min: 240, content: true }, height: "content", container: true },
    onValueRestored: (raw: string) => {
      const parsed = padConfig(raw, dims);
      if (JSON.stringify(parsed) === JSON.stringify(config.value)) return;
      config.value = parsed;
      if (!mirrored) {
        relabelPad(node, parsed, dims);
        fitZoneInputs(node, parsed, ctlNames);
      }
    },
  });

  if (mirrored) return host;
  queueMicrotask(() => {
    relabelPad(node, config.value, dims);
    fitZoneInputs(node, config.value, ctlNames);
    node.setDirtyCanvas?.(true, true);
  });
  host.onCleanup(attachFieldSockets(node as unknown as FieldSocketNode, host.element, inputName, ctlNames));
  return host;
}

/** Glide the canvas to one of a zone's mute / bypass targets. */
function focusZoneTarget(node: CtlNode, cfg: SlidersConfig, zoneId: string, key: string): void {
  const z = padZones(cfg).find((r) => r.id === zoneId);
  if (!z) return;
  const spot = focusSpots(node, z.id, z.groups ?? [], hasZoneDot(z)).find((p) => p.key === key);
  if (spot) jumpToRect((spot.graph ?? node.graph) as LiteGraphLike | null | undefined, spot.rect);
}

<script setup lang="ts">
/**
 * SliderPadWidget — DOM widget for WP_Slider2D: one XY pad (kit `XYPad`),
 * and with `dims` 3 for WP_Slider3D: the pad plus a Z fader (kit `Slider`,
 * the pad's `ring` showing Z), or the Orbit style (kit `OrbitPad`: X turns
 * round the subject, Y is the height, Z the distance) for a camera or a
 * light, whose word presets (`orbitPreset`) add a phrase row joining the
 * three words, or the Mix style (kit `TrianglePad`: the three axes are
 * shares of a blend, `mixParts` / `mixValues`; `mixPreset` adds a weighted
 * phrase).
 *
 * The config is a `SlidersConfig` with two slider rows, X then Y
 * (`padConfig`), so each axis is a slider: its window
 * (`SliderEditWindow.vue` with `axis`) sets its name, variable, range,
 * value mode, negative and output type. The pad sets both values at once.
 *
 * The pencil in ComfyUI's selection toolbar (`editRequest`) shows the edit
 * strip: a pencil per axis, the pad's style (Pad / Size / Stick / Map),
 * shape (or Auto from the ranges), width, looks, dots (Auto = one per step)
 * with Snap to dots, and Swap.
 *
 * Zones (`pad.zones`, `extension/pad-zones.ts`): parts of the pad that mute
 * or bypass other nodes while the point is in them. Each has a dot at the
 * node's left (`ctl_<id>`, placed beside its line by `data-wp-socket`) and
 * optional canvas groups; the pad tints them amber (mute) or violet
 * (bypass). The glue (`widgets/slider-pad.ts`) does the muting.
 */
import { computed, defineAsyncComponent, onBeforeUnmount, ref, watch } from "vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import ColorField from "@/kit/ColorField.vue";
import Combobox from "@/kit/Combobox.vue";
import Input from "@/kit/Input.vue";
import WpIconButton from "@/kit/WpIconButton.vue";
import WpNumber from "@/kit/WpNumber.vue";
import OrbitPad, { type OrbitZone } from "@/kit/OrbitPad.vue";
import TrianglePad, { type TriangleZone } from "@/kit/TrianglePad.vue";
import Slider from "@/kit/Slider.vue";
import WpSegmented from "@/kit/WpSegmented.vue";
import XYPad from "@/kit/XYPad.vue";
import { stepDots } from "@/kit/xy-pad";
import { vTooltip } from "@/kit/tooltip";
import { vToggleRow } from "@/kit/toggle-row";
import { varColorClass } from "../shared/var-color";
import ToggleCtlButton from "../toggles/ToggleCtlButton.vue";
import { ctlInputName, withSavedGroups, type ControlState, type FocusSpotView, type GroupChoice } from "../../extension/toggle-control";
import { MAX_PAD_ZONES, VAR_RE, sliderGraphWide, uniqueVar, zoneRow, type PadZone, type PadZoneRange } from "../../extension/sliders";
import FrameBar from "../shared/FrameBar.vue";
import FrameMark from "../shared/FrameMark.vue";
import { ZONE_AXES, ZONE_COLOURS, hasZoneDot, newPadZone, padZones, stickZoneLabel, withZones, zoneColor, zoneEnds, zoneHas, zoneLanes, zoneShare, zoneSpan, zoneSummary, zoneZOut } from "../../extension/pad-zones";
import { SIZE_SETS, guidesFor, pointsFor, sizeSetsOf } from "../../extension/pad-sizes";
import {
  fineStepOf,
  fmtSlider,
  mixParts,
  mixPreset,
  mixStep,
  mixValues,
  orbitPreset,
  orbitReady,
  padAxes,
  padBands,
  padPhrase,
  padRatio,
  phrasePreview,
  newPadPhrase,
  PAD_DOTS_MAX,
  type OrbitKind,
  sliderProblems,
  sliderWrites,
  withPadStyle,
  wordFor,
  type PadLooks,
  type SliderRow,
  type SlidersConfig,
} from "../../extension/sliders";
import type { VarProducerLike } from "../../manager/components/RefChip.vue";

const SliderEditWindow = defineAsyncComponent(() => import("./SliderEditWindow.vue"));
const RichTextInput = defineAsyncComponent(() => import("../../manager/components/RichTextInput.vue"));

const props = withDefaults(
  defineProps<{
    modelValue: SlidersConfig;
    /** 2: WP Slider 2D (X, Y); 3: WP Slider 3D (X, Y, Z + a phrase). */
    dims?: 2 | 3;
    /** Litegraph mode: 2 = muted, 4 = bypassed (dims the widget). */
    nodeMode?: number;
    /** Bumped by the pencil in ComfyUI's selection toolbar. */
    editRequest?: number;
    upstreamVars?: string[];
    varProducers?: Map<string, VarProducerLike> | undefined;
    nodeTitle?: string;
    /** Zone id → its mute / bypass icon state (absent: drives nothing yet). */
    controls?: Record<string, ControlState>;
    /** Zone id → the places its icon can glide the canvas to. */
    focusSpots?: Record<string, FocusSpotView[]>;
    /** Canvas group titles a zone can mute or bypass. */
    canvasGroups?: GroupChoice[];
    /** Frames the upstream Context Loop runs (1 without one). */
    frameCount?: number;
    /** 0-based frame shown (the Loop's Edit frame), `null` for Base;
     *  `modelValue` is already that frame's view. */
    frame?: number | null;
    /** Axis id → frames with a value of their own. */
    frameMarks?: Record<string, number[]>;
  }>(),
  {
    dims: 2, nodeMode: 0, editRequest: 0, upstreamVars: () => [], varProducers: undefined, nodeTitle: "", controls: () => ({}), focusSpots: () => ({}), canvasGroups: () => [],
    frameCount: 1, frame: null, frameMarks: () => ({}),
  },
);
const emit = defineEmits<{
  "update:modelValue": [next: SlidersConfig];
  "focus-target": [zoneId: string, key: string];
  /** Put axis `id`'s frame shown back on Base. */
  "revert-frame": [id: string];
  /** Show frame `k` (null: Base) on this node only. */
  "pick-frame": [k: number | null];
}>();

const STYLES = [
  { value: "pad", label: "Pad", icon: "pi-stop", hint: "The plain pad" },
  { value: "size", label: "Size", icon: "pi-expand", hint: "A picture size: the box is shaded, with 1:1, 4:3, 16:9 … guide lines and a W × H readout" },
  { value: "stick", label: "Stick", icon: "pi-circle", hint: "Round, with zero in the middle (set both ranges from -1 to 1)" },
];
const ORBIT_STYLE = { value: "orbit", label: "Orbit", icon: "pi-video", hint: "A camera or a light round the subject: X turns round it, Y is the height, Z the distance" };
const MIX_STYLE = { value: "mix", label: "Mix", icon: "pi-percentage", hint: "A blend of three things: the closer the point to a corner, the more of it; the three add up to one" };
const LOOKS = [
  { value: "camera", label: "Camera", icon: "pi-camera", hint: "Drawn as a camera" },
  { value: "light", label: "Light", icon: "pi-sun", hint: "Drawn as a light (an amber sun)" },
];
const SHAPES = [
  { value: "1", label: "Square", hint: "A square pad" },
  { value: "1.5", label: "Wide", hint: "3:2, wider than tall" },
  { value: "0.6667", label: "Tall", hint: "2:3, taller than wide" },
  { value: "fit", label: "Auto", hint: "Follows the two ranges: 0–1024 across and 0–1344 up is a 3:4 pad" },
];
const SIZE_SET_CHOICES = SIZE_SETS.map((s) => ({ value: s.id as string, label: s.label, hint: s.hint }));
/** Size style: the ratio lines of the picked sets, and their sizes when marked. */
const sizeGuides = computed(() => guidesFor(sizeSetsOf(pad.value.sizes)));
const sizePoints = computed(() => (pad.value.marks ? pointsFor(sizeSetsOf(pad.value.sizes)) : undefined));
const SIZES = [
  { value: "s", label: "S", hint: "A small pad" },
  { value: "m", label: "M", hint: "A medium pad" },
  { value: "l", label: "L", hint: "Fills the node" },
];

const isSkipped = computed(() => props.nodeMode === 2 || props.nodeMode === 4);
const axes = computed(() => padAxes(props.modelValue, props.dims));
const ax = computed(() => axes.value[0]);
const ay = computed(() => axes.value[1]);
const az = computed(() => (props.dims === 3 ? axes.value[2] : undefined));
const phrase = computed(() => padPhrase(props.modelValue, props.dims));
const phraseText = computed(() => phrasePreview(props.modelValue, props.dims));
const styles = computed(() => (props.dims === 3 ? [...STYLES, ORBIT_STYLE, MIX_STYLE] : STYLES));
/** The rows to show and edit by number: the axes, then the phrase. */
const editRows = computed(() => [...axes.value, ...(phrase.value ? [phrase.value] : [])]);
const TAGS = ["X", "Y", "Z"] as const;
/** The window's kind: an axis by its tag, or "Phrase" for the template line
 *  (index past the axes; on 2D that is index 2, which is not "Z"). */
const windowAxis = computed(() => {
  const i = editing.value;
  if (i === null) return undefined;
  return i < axes.value.length ? TAGS[i] : "Phrase";
});
const pad = computed<PadLooks>(() => props.modelValue.pad ?? {});
const problems = computed(() => sliderProblems(props.modelValue));
const problemText = computed(() => [...problems.value.values()].join(" · "));

/** New axes (and the phrase kept unless `withPhrase` says otherwise). */
function emitRows(rows: SliderRow[], padNext: PadLooks = pad.value, withPhrase: SliderRow | null | undefined = phrase.value): void {
  const next: SlidersConfig = { version: 1, rows: [...rows, ...(withPhrase ? [withPhrase] : [])] };
  if (Object.keys(padNext).length) next.pad = padNext;
  emit("update:modelValue", next);
}
function setPad(p: Partial<PadLooks>): void {
  const next: Record<string, unknown> = { ...pad.value, ...p };
  for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
  emitRows(axes.value, next as PadLooks);
}
function setValues(vals: number[]): void {
  emitRows(axes.value.map((s, i) => (vals[i] === undefined ? s : { ...s, value: vals[i] ?? s.value })));
}
function setZ(v: number): void {
  const z = az.value;
  if (z) setValues([ax.value?.value ?? 0, ay.value?.value ?? 0, v]);
}
/** The mouse wheel over the pad moves Z by a step. */
function onWheel(ev: WheelEvent): void {
  const z = az.value;
  if (!z || special.value || ev.deltaY === 0) return;
  ev.preventDefault();
  ev.stopPropagation();
  const next = z.value + (ev.deltaY < 0 ? 1 : -1) * z.step;
  setZ(Math.min(z.max, Math.max(z.min, Number(next.toFixed(z.decimals)))));
}
const zMax = computed(() => (az.value && az.value.max > az.value.min ? az.value.max : (az.value?.min ?? 0) + 1));
const ring = computed(() => (az.value ? (az.value.value - az.value.min) / (zMax.value - az.value.min) : undefined));
const fmtZ = (v: number): string => fmtSlider({ value: v, decimals: az.value?.decimals ?? 2 });
/** The Z fader stands as tall as the pad (less its value and name lines).
 *  Measured in layout pixels (`offsetHeight`), never on screen: the canvas
 *  zoom scales the screen box, which made the fader change length with the
 *  zoom and grow a little on every drag at a high zoom. */
const zLen = ref(120);
/** Where the Z fader's track sits in its column (layout px), for the zone
 *  lanes beside it. */
const zTrack = ref({ top: 0, left: 0, width: 28 });
let zObs: ResizeObserver | null = null;
function measureTrack(box: HTMLElement): void {
  const track = box.querySelector<HTMLElement>(".wp-pad__z .wp-slider__track");
  const col = box.querySelector<HTMLElement>(".wp-pad__zcol");
  if (!track || !col) return;
  let top = 0;
  let left = 0;
  for (let el: HTMLElement | null = track; el && el !== col; el = el.offsetParent instanceof HTMLElement ? el.offsetParent : null) {
    top += el.offsetTop;
    left += el.offsetLeft;
  }
  zTrack.value = { top, left, width: track.offsetWidth || 28 };
}
function watchPadHeight(el: unknown): void {
  zObs?.disconnect();
  zObs = null;
  const box = el instanceof HTMLElement ? el : null;
  const padEl = box?.querySelector<HTMLElement>(".wp-xypad");
  if (!box || !padEl || typeof ResizeObserver === "undefined") return;
  zObs = new ResizeObserver(() => {
    zLen.value = Math.max(60, padEl.offsetHeight - 76);
    requestAnimationFrame(() => measureTrack(box));
  });
  zObs.observe(padEl);
}
/** Zones with a Z range, as bars in lanes beside the Z fader. */
const zLanes = computed(() => (az.value ? zoneLanes(zones.value, { min: az.value.min, max: zMax.value }) : { lanes: 0, bars: [] }));
onBeforeUnmount(() => zObs?.disconnect());
/** Orbit: the light look, and the word sets. */
const orbitLook = computed<OrbitKind>(() => (pad.value.light ? "light" : "camera"));
function usePreset(kind: OrbitKind): void {
  emit("update:modelValue", orbitPreset(props.modelValue, kind));
}
const fmtOrbit = (v: number, part: "around" | "height" | "distance"): string => {
  const s = part === "around" ? ax.value : part === "height" ? ay.value : az.value;
  if (!s) return String(v);
  const row = { ...s, value: v };
  return s.mode === "words" ? (wordFor(row)?.word ?? fmtSlider(row)) : part === "distance" ? fmtSlider(row) : `${fmtSlider(row)}°`;
};
/** Mix: the three shares, set from the triangle. */
const mixShares = computed(() => mixParts(axes.value));
const mixLabels = computed<[string, string, string]>(() => [ax.value?.name ?? "X", ay.value?.name ?? "Y", az.value?.name ?? "Z"]);
function setMix(shares: number[]): void {
  setValues(mixValues(axes.value, shares));
}
function useMixExample(): void {
  emit("update:modelValue", mixPreset(props.modelValue));
}
/** Swap the axes: X's settings go up, Y's across (outputs keep their slot). */
function swap(): void {
  const [sx, sy] = axes.value;
  if (!sx || !sy) return;
  emitRows([{ ...sy, out: 1 }, { ...sx, out: 2 }]);
}

/** One step that is finer while Shift is held (or always, with Snap off). */
function stepOf(s: SliderRow): number {
  const fine = fineStepOf(s);
  return s.free && fine ? fine : s.step;
}
const fineStep = computed(() => {
  const fx = ax.value ? fineStepOf(ax.value) : undefined;
  const fy = ay.value ? fineStepOf(ay.value) : undefined;
  return fx && fy ? Math.min(fx, fy) : undefined;
});

function holds(s: SliderRow): string {
  if (s.mode === "words") return wordFor(s)?.word ?? "";
  if (s.mode === "text") return "text";
  return "";
}
const style = computed(() => pad.value.style ?? "pad");
/** Orbit and Mix draw their own pad: no shape, dots, lines or swap. */
const special = computed(() => style.value === "orbit" || style.value === "mix");
const shape = computed(() => (pad.value.fit ? "fit" : String(pad.value.ratio ?? 1)));
const ratio = computed(() => (ax.value && ay.value ? padRatio(pad.value, ax.value, ay.value) : 1));
/** The pad's shape reaches the CSS so its width follows the height cap: a
 *  square on a wide node stays square instead of a 100% wide, 420 px tall
 *  strip. */
const boxStyle = computed<Record<string, string>>(() => {
  const out: Record<string, string> = { "--wp-pad-r": String(style.value === "stick" ? 1 : ratio.value) };
  const tint = ax.value?.tint ?? ay.value?.tint;
  if (tint) out["--wp-accent"] = tint;
  return out;
});
/** Dots along one axis: one per step (Auto), N on steps, or none. */
function dotsOf(s: SliderRow): number[] {
  const g = pad.value.grid;
  if (g === 0) return [];
  const max = s.max > s.min ? s.max : s.min + 1;
  return stepDots(s.min, max, s.step, g ?? undefined);
}
const xDots = computed(() => (ax.value ? dotsOf(ax.value) : []));
const yDots = computed(() => (ay.value ? dotsOf(ay.value) : []));
/** Show words: each Words axis's ranges as labelled sections (pad styles only). */
const showWords = computed(() => !!pad.value.words && !special.value && style.value !== "stick");
const hasWordAxis = computed(() => axes.value.slice(0, 2).some((s) => s.mode === "words" && !!s.words?.length));
const xBands = computed(() => (showWords.value && ax.value ? padBands(ax.value) : []));
const yBands = computed(() => (showWords.value && ay.value ? padBands(ay.value) : []));
function setStyle(v: string): void {
  // Orbit needs an angle round (-180..180) and a height: start from the camera words.
  if (v === "orbit" && !orbitReady(props.modelValue)) return usePreset(orbitLook.value);
  // Mix with nothing to blend yet (no phrase): start from the style example.
  if (v === "mix" && !phrase.value) return useMixExample();
  // Size and Stick also fill good axes in when X and Y are still untouched.
  emit("update:modelValue", withPadStyle(props.modelValue, props.dims, v === "pad" ? undefined : (v as PadLooks["style"])));
}
function setShape(v: string): void {
  if (v === "fit") setPad({ fit: true, ratio: undefined });
  else setPad({ fit: undefined, ratio: v === "1" ? undefined : Number(v) });
}

const fmtAxis = (v: number, axis: "x" | "y"): string => {
  const s = axis === "x" ? ax.value : ay.value;
  return s ? fmtSlider({ value: v, decimals: s.decimals }) : String(v);
};

/* ── zones (mute / bypass by where the point is) ──────────────────────── */

const zones = computed(() => padZones(props.modelValue));
const ZONE_MODES = [
  { value: "run", label: "Words", hint: "Only writes its word into the zone variable; drives no node" },
  { value: "mute", label: "Mute", hint: "Inside the zone, what it drives is muted (skipped, and what needs it too)" },
  { value: "bypass", label: "Bypass", hint: "Inside the zone, what it drives is bypassed (its inputs pass through)" },
];
/** The zones the point is in now. */
const zonesIn = computed(() => new Set(zones.value.filter((z) => zoneHas(z, axes.value)).map((z) => z.id)));
/** The zones as boxes on the X / Y pad, in % of the pad (bottom-left 0). */
const zoneBoxes = computed(() => {
  const sx = ax.value;
  const sy = ay.value;
  if (!sx || !sy) return [];
  const fit = (s: SliderRow): SliderRow => ({ ...s, max: s.max > s.min ? s.max : s.min + 1 });
  return zones.value.flatMap((z) => {
    const h = zoneSpan(z.x, fit(sx));
    const v = zoneSpan(z.y, fit(sy));
    if (!h || !v) return [];
    const box = { left: h[0], width: h[1] - h[0], bottom: v[0], height: v[1] - v[0] };
    const i = zones.value.indexOf(z);
    return [{ z, ...box, color: zoneColor(z, i), label: style.value === "stick" ? stickZoneLabel(box) : null }];
  });
});
/** Stick: the pad's circle placed inside a zone box (in % of the box). */
function roundEdge(b: { left: number; bottom: number; width: number; height: number }): Record<string, string> {
  const top = 100 - b.bottom - b.height;
  return {
    left: `${(-b.left / b.width) * 100}%`,
    top: `${(-top / b.height) * 100}%`,
    width: `${(100 / b.width) * 100}%`,
    height: `${(100 / b.height) * 100}%`,
  };
}
/** A zone's own colour (or its place's), for the pad and its rows. */
function colorOf(z: PadZone): string {
  return zoneColor(z, zones.value.indexOf(z));
}
/** Mute / bypass / words as an icon: what the zone does, whether or not
 *  anything is wired yet (wired, the icon is the button that shows it). */
function zoneGlyph(z: PadZone): string {
  return z.mode === "mute" ? "pi-volume-off" : z.mode === "bypass" ? "pi-forward" : "pi-tag";
}
function zoneGlyphHint(z: PadZone): string {
  if (z.mode === "run") return `Words: writes ${z.word ? `"${z.word}"` : "its word"} into $${zoneVar.value ?? "pad_zone"}`;
  return `${z.mode === "mute" ? "Mutes" : "Bypasses"} what it drives while the point is inside; nothing wired or picked yet`;
}
/** Orbit: each zone as a ring sector from above and a fan from the side
 *  (X = around, Y = height, Z = distance). */
const orbitZones = computed<OrbitZone[]>(() => {
  const [sx, sy, sz] = axes.value;
  if (!sx || !sy || !sz) return [];
  return zones.value.map((z) => ({
    id: z.id, color: colorOf(z), on: zonesIn.value.has(z.id),
    around: zoneEnds(z.x, sx), height: zoneEnds(z.y, sy), distance: zoneEnds(z.z, sz),
  }));
});
/** Mix: each zone as the part of the triangle whose shares fit its ranges. */
const mixZones = computed<TriangleZone[]>(() => {
  const [sx, sy, sz] = axes.value;
  if (!sx || !sy || !sz) return [];
  return zones.value.map((z) => ({
    id: z.id, color: colorOf(z), on: zonesIn.value.has(z.id),
    shares: [zoneShare(z.x, sx), zoneShare(z.y, sy), zoneShare(z.z, sz)],
  }));
});
const zoneGroupChoices = computed(() => {
  return withSavedGroups(props.canvasGroups, zones.value.flatMap((z) => z.groups ?? []));
});
function setZones(list: PadZone[]): void {
  emit("update:modelValue", withZones(props.modelValue, list));
}
function addZone(): void {
  if (zones.value.length >= MAX_PAD_ZONES) return;
  setZones([...zones.value, newPadZone(props.modelValue, props.dims)]);
}
function patchZone(id: string, p: Partial<PadZone>): void {
  setZones(zones.value.map((z) => {
    if (z.id !== id) return z;
    const next: Record<string, unknown> = { ...z, ...p };
    for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
    if (!(next.groups as string[] | undefined)?.length) delete next.hide_dot;
    return next as unknown as PadZone;
  }));
}
function setZoneEnd(z: PadZone, axis: (typeof ZONE_AXES)[number], end: "from" | "to", v: number | null): void {
  const r: PadZoneRange = { ...(z[axis] ?? {}) };
  if (v === null) delete r[end];
  else r[end] = v;
  patchZone(z.id, { [axis]: r.from === undefined && r.to === undefined ? undefined : r });
}
function removeZone(id: string): void {
  setZones(zones.value.filter((z) => z.id !== id));
}
/** Zone words: the pad variable holding the word of the zone the point is
 *  in (`zoneRow`), and what it holds now. */
const zoneVar = computed(() => pad.value.zone_var);
const zoneNow = computed(() => zoneRow(props.modelValue, axes.value));
function setZoneWords(on: boolean): void {
  if (on) setPad({ zone_var: uniqueVar("pad_zone", props.modelValue) });
  else setPad({ zone_var: undefined, zone_else: undefined, zone_else_negative: undefined, zone_internal: undefined });
}
function renameZoneVar(raw: string): void {
  const v = raw.trim().replace(/^[$]/, "");
  if (VAR_RE.test(v)) setPad({ zone_var: v });
}
function zoneModeOf(v: string): PadZone["mode"] {
  return v === "mute" ? "mute" : v === "run" ? "run" : "bypass";
}
function zoneTip(z: PadZone): string {
  const where = zoneSummary(z, axes.value);
  if (z.mode === "run") return `${z.name}: ${where}\nWrites ${z.word ? `"${z.word}"` : "nothing"} into $${zoneVar.value ?? "pad_zone"} while the point is inside`;
  const what = z.mode === "mute" ? "Mutes" : "Bypasses";
  const groups = z.groups?.length ? ` and the group${z.groups.length === 1 ? "" : "s"} ${z.groups.join(", ")}` : "";
  const targets = [hasZoneDot(z) ? "what is wired into its dot" : "", groups.trim()].filter(Boolean).join(" and ");
  return `${z.name}: ${where}\n${what} ${targets} while the point is inside`;
}

/* ── edit strip + windows ─────────────────────────────────────────────── */

const editMode = ref(false);
const editing = ref<number | null>(null);
watch(() => props.editRequest, () => {
  editMode.value = !editMode.value;
  if (!editMode.value) editing.value = null;
});
const editingRow = computed(() => (editing.value === null ? undefined : editRows.value[editing.value]));
/** What the template can read: upstream variables, the axes and the zone variable. */
const valueVars = computed(() => [...new Set([...props.upstreamVars, ...axes.value.map((s) => s.var).filter(Boolean), ...(pad.value.zone_var ? [pad.value.zone_var] : [])])]);
/** The globe beside an axis or the phrase: internal keeps its variable for
 *  rules only, out of the Assembler (as on WP Slider rows). */
function toggleInternal(i: number): void {
  if (i >= axes.value.length) {
    const p = phrase.value;
    if (p) emitRows(axes.value, pad.value, withInternal(p, !p.internal));
    return;
  }
  emitRows(axes.value.map((s, j) => (j === i ? withInternal(s, !s.internal) : s)));
}
function withInternal(s: SliderRow, on: boolean): SliderRow {
  const next = { ...s };
  if (on) next.internal = true;
  else delete next.internal;
  return next;
}
function internalHint(s: SliderRow): string {
  const v = `$${s.var}`;
  return s.internal
    ? `Internal: ${v} is for rules only and stays out of the Assembler. Click to show it there`
    : `${v} shows in the Assembler. Mark internal to keep it for rules only`;
}
/** The hover on an axis chip or the phrase: the whole name and what the
 *  variable gets, which a narrow chip or a long word cuts short. */
function chipTip(s: SliderRow): string {
  if (!s.var) return s.name || "Slider";
  const got = s === phrase.value ? phraseText.value : sliderWrites(props.modelValue, s);
  return `${s.name || "Slider"}\n$${s.var} → ${got === "" ? "(empty)" : got}`;
}

/** The other axes, for the window's "Match X" (an axis only, not the phrase). */
const matchRows = computed(() => {
  const i = editing.value;
  if (i === null || i >= axes.value.length) return [];
  return axes.value.flatMap((s, j) => (j === i ? [] : [{ label: TAGS[j] ?? "", row: s, index: j }]));
});

/** The window's "Swap with X": the open axis (with its edits) and that axis
 *  trade settings; each keeps its output slot. */
function swapWith(next: SliderRow, j: number): void {
  const i = editing.value;
  editing.value = null;
  if (i === null || i >= axes.value.length) return;
  const other = axes.value[j];
  if (!other || j === i) return;
  emitRows(axes.value.map((s, k) => {
    if (k === i) return { ...other, id: s.id, kind: "slider", pin: true, out: k + 1 };
    if (k === j) return { ...next, id: s.id, kind: "slider", pin: true, out: k + 1 };
    return s;
  }));
}

/* ── the template line ──────────────────────────────────────────────── */

/** One line that joins the axes into one variable (`$mood, $light`). */
function addPhrase(): void {
  emitRows(axes.value, pad.value, newPadPhrase(props.modelValue, props.dims));
}
function setPhraseText(text: string): void {
  const p = phrase.value;
  if (p) emitRows(axes.value, pad.value, { ...p, text });
}
function removePhrase(): void {
  if (editing.value === axes.value.length) editing.value = null;
  emitRows(axes.value, pad.value, null);
}

function applyWindow(next: SliderRow): void {
  const i = editing.value;
  editing.value = null;
  if (i === null) return;
  if (i >= axes.value.length) {
    const p = phrase.value;
    if (p) emitRows(axes.value, pad.value, { ...next, id: p.id, kind: "slider", pin: false, out: 0 });
    return;
  }
  emitRows(axes.value.map((s, j) => (j === i ? { ...next, id: s.id, kind: "slider", pin: true, out: j + 1 } : s)));
}
</script>

<template>
  <div class="wp-pad" :class="{ 'wp-pad--skipped': isSkipped }" data-wp-reveal>
    <FrameBar v-if="frameCount > 1" :count="frameCount" :frame="frame" :marks="frameMarks" @select="(k: number | null) => emit('pick-frame', k)" />
    <div class="wp-pad__read" :data-dims="dims">
      <template v-for="(s, i) in axes" :key="s.id">
        <span
          v-tooltip="editMode ? undefined : chipTip(s)"
          class="wp-pad__axis"
          :style="s.text_color ? { '--wp-pad-text': s.text_color } : undefined"
          :data-wp-vars="s.var || undefined"
          :data-test="`pad-axis-${i}`"
        >
          <span class="wp-pad__tag">{{ TAGS[i] }}</span>
          <i v-if="s.icon" class="pi wp-pad__icon" :class="`pi-${s.icon}`" :style="s.icon_color ? { color: s.icon_color } : undefined" aria-hidden="true" />
          <span class="wp-pad__name">
            <b>{{ s.name }}</b>
            <span v-if="!s.hide_var" class="wp-pad__sub">
              <span :class="s.var ? varColorClass(s.var) : 'is-dim'">{{ s.var ? `$${s.var}` : "no variable" }}</span>
              <span v-if="holds(s) && !phrase" class="wp-pad__holds">{{ holds(s) }}</span>
            </span>
          </span>
          <span class="wp-pad__num">{{ fmtSlider(s) }}</span>
          <FrameMark
            v-if="frameCount > 1"
            :frames="frameMarks[s.id] ?? []"
            :current="frame"
            :wide="sliderGraphWide(modelValue, s)"
            @revert="emit('revert-frame', s.id)"
          />
          <WpIconButton v-if="editMode" icon="pi-pencil" :pressed="editing === i" :label="`Edit ${s.name}`" :data-test="`pad-edit-${i}`" @click="editing = editing === i ? null : i" />
          <WpIconButton
            v-if="editMode && s.var"
            icon="pi-globe"
            tone="accent"
            :pressed="!!s.internal"
            :label="s.internal ? 'Unmark internal' : 'Mark internal'"
            :hint="internalHint(s)"
            :data-test="`pad-internal-${i}`"
            @click="toggleInternal(i)"
          />
        </span>
      </template>
      <i v-if="problemText" v-tooltip="problemText" class="pi pi-exclamation-triangle wp-pad__warn" role="img" :aria-label="problemText" />
    </div>
    <div v-if="phrase" v-tooltip="editMode ? undefined : chipTip(phrase)" class="wp-pad__phrase" :data-wp-vars="phrase.var || undefined" data-test="pad-phrase">
      <span :class="phrase.var ? varColorClass(phrase.var) : 'is-dim'">{{ phrase.var ? `$${phrase.var}` : "no variable" }}</span>
      <span v-if="editMode" class="wp-pad__phrase-gap" />
      <RichTextInput
        v-if="editMode"
        class="wp-pad__phrase-input"
        :model-value="phrase.text ?? ''"
        surface="combine"
        :placeholder="axes.map((a) => `$${a.var}`).join(', ')"
        :var-suggestions="valueVars"
        :var-producers="varProducers"
        :graph-aware="!!varProducers"
        aria-label="Template"
        data-test="pad-phrase-input"
        @update:model-value="setPhraseText"
      />
      <span v-else class="wp-pad__phrase-text">{{ phraseText }}</span>
      <WpIconButton v-if="editMode" icon="pi-pencil" :pressed="editing === axes.length" :label="`Edit ${phrase.name}`" data-test="pad-edit-phrase" @click="editing = editing === axes.length ? null : axes.length" />
      <WpIconButton
        v-if="editMode && phrase.var"
        icon="pi-globe"
        tone="accent"
        :pressed="!!phrase.internal"
        :label="phrase.internal ? 'Unmark internal' : 'Mark internal'"
        :hint="internalHint(phrase)"
        data-test="pad-internal-phrase"
        @click="toggleInternal(axes.length)"
      />
      <WpIconButton v-if="editMode" icon="pi-trash" tone="danger" label="Remove the template" data-test="pad-phrase-remove" @click="removePhrase" />
      <span v-if="editMode && phraseText" class="wp-pad__phrase-out" data-test="pad-phrase-out">{{ phraseText }}</span>
    </div>
    <!-- Stops the pointer here so a drag on the pad never drags the node. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div v-if="ax && ay && az && style === 'orbit'" class="wp-pad__box" :data-size="pad.size ?? 'l'" @pointerdown.stop>
      <OrbitPad
        :model-value="[ax.value, ay.value, az.value]"
        :around-step="stepOf(ax)"
        :height-min="Math.max(-90, ay.min)"
        :height-max="Math.min(90, ay.max > ay.min ? ay.max : ay.min + 1)"
        :height-step="stepOf(ay)"
        :distance-min="az.min"
        :distance-max="zMax"
        :distance-step="stepOf(az)"
        :variant="orbitLook"
        :around-label="ax.name"
        :height-label="ay.name"
        :distance-label="az.name"
        :format="fmtOrbit"
        :zones="orbitZones"
        :aria-label="phrase?.name ?? 'Orbit'"
        size="sm"
        data-test="orbit"
        @update:model-value="setValues"
      />
    </div>
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div v-else-if="ax && ay && az && style === 'mix'" class="wp-pad__box" :data-size="pad.size ?? 'l'" @pointerdown.stop>
      <TrianglePad
        :model-value="mixShares"
        :labels="mixLabels"
        :step="mixStep(axes)"
        :zones="mixZones"
        :aria-label="phrase?.name ?? 'Mix'"
        size="sm"
        data-test="mix"
        @update:model-value="setMix"
      />
    </div>
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div v-else-if="ax && ay" :ref="az ? watchPadHeight : undefined" class="wp-pad__box" :data-size="pad.size ?? 'l'" :data-z="az ? '' : undefined" :style="boxStyle" @pointerdown.stop @wheel="onWheel">
      <XYPad
        :model-value="[ax.value, ay.value]"
        :x-min="ax.min"
        :x-max="ax.max > ax.min ? ax.max : ax.min + 1"
        :x-step="stepOf(ax)"
        :y-min="ay.min"
        :y-max="ay.max > ay.min ? ay.max : ay.min + 1"
        :y-step="stepOf(ay)"
        :fine-step="fineStep"
        :ratio="ratio"
        :variant="style === 'size' || style === 'stick' ? style : 'pad'"
        :area="!!pad.area && style !== 'stick'"
        :crosshair="!pad.no_crosshair"
        :tint="showWords && !pad.no_tint"
        :x-dots="xDots"
        :y-dots="yDots"
        :snap-dots="!!pad.snap_dots"
        :guides="style === 'size' ? sizeGuides : undefined"
        :points="style === 'size' ? sizePoints : undefined"
        :x-bands="xBands"
        :y-bands="yBands"
        :x-label="ax.name"
        :y-label="ay.name"
        :format="fmtAxis"
        :aria-label="`${ax.name} and ${ay.name}`"
        :ring="ring"
        size="sm"
        data-test="pad"
        @update:model-value="setValues"
      >
        <template v-if="style !== 'stick'">
          <span
            v-for="b in zoneBoxes"
            :key="b.z.id"
            class="wp-pad__zone-box"
            :data-mode="b.z.mode"
            :data-on="zonesIn.has(b.z.id) || undefined"
            :data-zoff="zoneZOut(b.z, az) || undefined"
            :style="{ left: `${b.left}%`, width: `${b.width}%`, bottom: `${b.bottom}%`, height: `${b.height}%`, '--_zone': b.color }"
            :data-test="`pad-zone-box-${b.z.id}`"
          >
            <span class="wp-pad__zone-name">
              <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- only keeps a click on the icon from dragging the point -->
              <span class="wp-pad__zone-ctl" @pointerdown.stop>
                <ToggleCtlButton v-if="controls[b.z.id]" :state="controls[b.z.id]" :spots="focusSpots[b.z.id] ?? []" :toggle-id="`box-${b.z.id}`" @show="(k: string) => emit('focus-target', b.z.id, k)" />
                <i v-else v-tooltip="zoneGlyphHint(b.z)" class="pi wp-pad__zone-glyph" :class="zoneGlyph(b.z)" role="img" :aria-label="zoneGlyphHint(b.z)" />
              </span>
              <span class="wp-pad__zone-title">{{ b.z.name }}</span>
            </span>
          </span>
        </template>
        <template v-else-if="zoneBoxes.length">
          <!-- The layer is round like the pad, so a box is cut to the circle;
               inside each box the circle's own edge is drawn (a round child
               the box clips), so the border follows the curve. -->
          <span class="wp-pad__zone-layer" data-test="pad-zone-round">
            <span
              v-for="b in zoneBoxes"
              :key="b.z.id"
              class="wp-pad__zone-box wp-pad__zone-box--round"
              :data-on="zonesIn.has(b.z.id) || undefined"
              :data-zoff="zoneZOut(b.z, az) || undefined"
              :style="{ left: `${b.left}%`, width: `${b.width}%`, bottom: `${b.bottom}%`, height: `${b.height}%`, '--_zone': b.color }"
              :data-test="`pad-zone-box-${b.z.id}`"
            ><span v-if="b.width > 0 && b.height > 0" class="wp-pad__zone-edge" :style="roundEdge(b)" /></span>
          </span>
          <template v-for="b in zoneBoxes" :key="`l-${b.z.id}`">
            <span
              v-if="b.label"
              class="wp-pad__zone-name wp-pad__zone-name--free"
              :data-on="zonesIn.has(b.z.id) || undefined"
              :data-zoff="zoneZOut(b.z, az) || undefined"
              :style="{ left: `${b.label.left}%`, top: `${b.label.top}%`, '--_zone': b.color }"
            >
              <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- only keeps a click on the icon from dragging the point -->
              <span class="wp-pad__zone-ctl" @pointerdown.stop>
                <ToggleCtlButton v-if="controls[b.z.id]" :state="controls[b.z.id]" :spots="focusSpots[b.z.id] ?? []" :toggle-id="`box-${b.z.id}`" @show="(k: string) => emit('focus-target', b.z.id, k)" />
                <i v-else v-tooltip="zoneGlyphHint(b.z)" class="pi wp-pad__zone-glyph" :class="zoneGlyph(b.z)" role="img" :aria-label="zoneGlyphHint(b.z)" />
              </span>
              <span class="wp-pad__zone-title">{{ b.z.name }}</span>
            </span>
          </template>
        </template>
      </XYPad>
      <div v-if="az" class="wp-pad__zcol" :style="zLanes.lanes ? { paddingRight: `${4 + zLanes.lanes * 6}px` } : undefined">
      <Slider
        class="wp-pad__z"
        :model-value="az.value"
        variant="fader"
        :min="az.min"
        :max="zMax"
        :step="stepOf(az)"
        :format="fmtZ"
        :style="{ '--wp-slider-len': `${zLen}px` }"
        :aria-label="az.name"
        size="sm"
        data-test="pad-z"
        @update:model-value="setZ"
      ><template #label>{{ az.name }}</template></Slider>
      <span
        v-if="zLanes.lanes"
        class="wp-pad__zlanes"
        :style="{ top: `${zTrack.top}px`, left: `${zTrack.left + zTrack.width + 2}px`, height: `${zLen}px` }"
        data-test="pad-zlanes"
      >
        <span
          v-for="bar in zLanes.bars"
          :key="bar.zone.id"
          v-tooltip="`${bar.zone.name}: ${zoneSummary(bar.zone, axes)}`"
          class="wp-pad__zlane"
          :data-on="zonesIn.has(bar.zone.id) || undefined"
          :style="{ left: `${bar.lane * 6}px`, bottom: `${bar.from}%`, height: `${Math.max(bar.to - bar.from, 1)}%`, '--_zone': colorOf(bar.zone) }"
          :data-test="`pad-zlane-${bar.zone.id}`"
        />
      </span>
      </div>
    </div>
    <div v-if="zones.length || editMode" class="wp-pad__zones" data-test="pad-zones">
      <div v-if="zoneVar && zoneNow" v-tooltip="editMode ? undefined : `$${zoneVar}: the word of the first zone the point is in`" class="wp-pad__phrase wp-pad__zonevar" :data-wp-vars="zoneVar" data-test="pad-zone-var">
        <template v-if="!editMode">
          <span :class="varColorClass(zoneVar)">${{ zoneVar }}</span>
          <span class="wp-pad__phrase-text" :class="{ 'is-dim': !zoneNow.text }">{{ zoneNow.text || "(empty)" }}</span>
        </template>
        <template v-else>
          <Input class="wp-pad__zone-varname" :class="varColorClass(zoneVar)" size="sm" mono prefix="$" :model-value="zoneVar" placeholder="pad_zone" spellcheck="false" aria-label="Zone variable" data-test="pad-zone-var-name" @keydown.stop @change="renameZoneVar(($event.target as HTMLInputElement).value)" />
          <Input class="wp-pad__zone-input" size="sm" :model-value="pad.zone_else ?? ''" placeholder="Elsewhere" spellcheck="false" aria-label="Word while the point is in no zone" data-test="pad-zone-else" @keydown.stop @change="setPad({ zone_else: ($event.target as HTMLInputElement).value.trim() || undefined })" />
          <Input class="wp-pad__zone-input" size="sm" :model-value="pad.zone_else_negative ?? ''" placeholder="Elsewhere negative" spellcheck="false" aria-label="Negative while the point is in no zone" data-test="pad-zone-else-neg" @keydown.stop @change="setPad({ zone_else_negative: ($event.target as HTMLInputElement).value.trim() || undefined })" />
          <WpIconButton
            icon="pi-globe"
            tone="accent"
            :pressed="!!pad.zone_internal"
            :label="pad.zone_internal ? 'Unmark internal' : 'Mark internal'"
            :hint="pad.zone_internal ? `Internal: $${zoneVar} is for rules and the template only. Click to show it in the Assembler` : `$${zoneVar} shows in the Assembler. Mark internal to keep it for rules and the template`"
            data-test="pad-zone-internal"
            @click="setPad({ zone_internal: pad.zone_internal ? undefined : true })"
          />
        </template>
      </div>
      <div
        v-for="z in zones"
        :key="z.id"
        class="wp-pad__zone"
        :class="{ 'is-editing': editMode }"
        :style="{ '--_zone': colorOf(z) }"
        :data-mode="z.mode"
        :data-on="zonesIn.has(z.id) || undefined"
        :data-wp-socket="hasZoneDot(z) ? ctlInputName(z.id) : undefined"
        :data-test="`pad-zone-${z.id}`"
      >
        <template v-if="!editMode">
          <span class="wp-pad__zone-swatch" aria-hidden="true" />
          <span v-tooltip="zoneTip(z)" class="wp-pad__zone-label">
            <b>{{ z.name }}</b>
            <span class="wp-pad__zone-where">{{ zoneSummary(z, axes) }}</span>
          </span>
          <span v-if="zoneVar && z.word" class="wp-pad__zone-word">{{ z.word }}</span>
          <span v-if="z.mode !== 'run'" class="wp-pad__zone-mode">{{ zonesIn.has(z.id) ? (z.mode === "mute" ? "Muting" : "Bypassing") : (z.mode === "mute" ? "Mute" : "Bypass") }}</span>
          <ToggleCtlButton v-if="controls[z.id]" :state="controls[z.id]" :spots="focusSpots[z.id] ?? []" :toggle-id="z.id" @show="(k: string) => emit('focus-target', z.id, k)" />
          <i v-else v-tooltip="zoneGlyphHint(z)" class="pi wp-pad__zone-glyph" :class="zoneGlyph(z)" role="img" :aria-label="zoneGlyphHint(z)" />
        </template>
        <template v-else>
          <div class="wp-pad__zone-line">
            <ColorField
              :model-value="colorOf(z)"
              compact
              :presets="ZONE_COLOURS"
              size="sm"
              :aria-label="`Colour of ${z.name}`"
              :data-test="`pad-zone-color-${z.id}`"
              @update:model-value="(v: string) => patchZone(z.id, { color: v && v !== 'none' ? v.slice(0, 7) : undefined })"
            />
            <Input class="wp-pad__zone-input" size="sm" :model-value="z.name" spellcheck="false" aria-label="Zone name" :data-test="`pad-zone-name-${z.id}`" @keydown.stop @change="patchZone(z.id, { name: ($event.target as HTMLInputElement).value.trim() || z.name })" />
            <WpSegmented :model-value="z.mode" :options="ZONE_MODES" size="sm" aria-label="What the zone does" :test-prefix="`pad-zone-mode-${z.id}`" @update:model-value="(v: string) => patchZone(z.id, { mode: zoneModeOf(v) })" />
            <ToggleCtlButton v-if="controls[z.id]" :state="controls[z.id]" :spots="focusSpots[z.id] ?? []" :toggle-id="`edit-${z.id}`" @show="(k: string) => emit('focus-target', z.id, k)" />
            <WpIconButton icon="pi-times" tone="danger" :label="`Remove ${z.name}`" :data-test="`pad-zone-remove-${z.id}`" @click="removeZone(z.id)" />
          </div>
          <div class="wp-pad__zone-line">
            <span v-for="(s, i) in axes" :key="s.id" class="wp-pad__zone-range" :data-test="`pad-zone-${z.id}-${ZONE_AXES[i]}`">
              <span v-tooltip="`${s.name}: from and to (inclusive). Empty is the axis's own end`" class="wp-pad__tag">{{ TAGS[i] }}</span>
              <WpNumber class="wp-pad__zone-num" :model-value="z[ZONE_AXES[i] ?? 'x']?.from ?? null" nullable :placeholder="fmtSlider({ value: s.min, decimals: s.decimals })" :step="s.step" size="sm" :aria-label="`${s.name} from`" @update:model-value="(v: number | null) => setZoneEnd(z, ZONE_AXES[i] ?? 'x', 'from', v)" />
              <span class="wp-pad__zone-dash" aria-hidden="true">–</span>
              <WpNumber class="wp-pad__zone-num" :model-value="z[ZONE_AXES[i] ?? 'x']?.to ?? null" nullable :placeholder="fmtSlider({ value: s.max, decimals: s.decimals })" :step="s.step" size="sm" :aria-label="`${s.name} to`" @update:model-value="(v: number | null) => setZoneEnd(z, ZONE_AXES[i] ?? 'x', 'to', v)" />
            </span>
          </div>
          <div v-if="zoneVar" class="wp-pad__zone-line">
            <Input class="wp-pad__zone-input" size="sm" :model-value="z.word ?? ''" placeholder="Word" spellcheck="false" :aria-label="`Word for ${z.name}`" :data-test="`pad-zone-word-${z.id}`" @keydown.stop @change="patchZone(z.id, { word: ($event.target as HTMLInputElement).value.trim() || undefined })" />
            <Input class="wp-pad__zone-input" size="sm" :model-value="z.negative ?? ''" placeholder="Negative" spellcheck="false" :aria-label="`Negative for ${z.name}`" :data-test="`pad-zone-neg-${z.id}`" @keydown.stop @change="patchZone(z.id, { negative: ($event.target as HTMLInputElement).value.trim() || undefined })" />
          </div>
          <div v-if="z.mode !== 'run'" class="wp-pad__zone-line">
            <Combobox
              class="wp-pad__zone-groups"
              :model-value="z.groups ?? []"
              multiple
              :options="zoneGroupChoices"
              placeholder="No groups"
              size="sm"
              aria-label="Canvas groups for this zone"
              :data-test="`pad-zone-groups-${z.id}`"
              @update:model-value="(v: string[] | string | null) => patchZone(z.id, { groups: Array.isArray(v) && v.length ? v : undefined })"
            />
            <span
              v-if="z.groups?.length"
              v-tooltip="z.hide_dot ? 'Only the zone\'s canvas groups are muted or bypassed' : 'Untick for a zone that drives only its canvas groups; a wire in the dot is dropped'"
              v-toggle-row
              class="wp-pad__check"
            >
              <Checkbox :model-value="!z.hide_dot" size="sm" aria-label="Wire dot" :data-test="`pad-zone-dot-${z.id}`" @update:model-value="(v: boolean) => patchZone(z.id, { hide_dot: v ? undefined : true })" />
              <span aria-hidden="true">Wire dot</span>
            </span>
          </div>
        </template>
      </div>
      <span
        v-if="editMode"
        v-tooltip="'Each zone gets a word (and a negative); one pad variable holds the word of the first zone the point is in, for the template or the Assembler'"
        v-toggle-row
        class="wp-pad__check"
      >
        <Checkbox :model-value="!!zoneVar" size="sm" aria-label="Zone words" data-test="pad-zone-words" @update:model-value="setZoneWords" />
        <span aria-hidden="true">Zone words</span>
      </span>
      <Button
        v-if="editMode && zones.length < MAX_PAD_ZONES"
        size="sm"
        variant="add"
        icon="pi-plus"
        block
        hint="A part of the pad that mutes or bypasses other nodes while the point is in it: wire them into its dot at the left, or pick canvas groups"
        data-test="pad-zone-add"
        @click="addZone"
      >Zone</Button>
    </div>
    <div v-if="editMode" class="wp-pad__looks" data-test="pad-looks">
      <div class="wp-pad__looks-row">
        <span class="wp-pad__lbl">Style</span>
        <WpSegmented :model-value="style" :options="styles" size="sm" aria-label="Pad style" test-prefix="pad-style" @update:model-value="setStyle" />
      </div>
      <div v-if="style === 'orbit'" class="wp-pad__looks-row">
        <span class="wp-pad__lbl">Look</span>
        <WpSegmented :model-value="orbitLook" :options="LOOKS" size="sm" aria-label="Orbit look" test-prefix="orbit-look" @update:model-value="(v: string) => setPad({ light: v === 'light' ? true : undefined })" />
      </div>
      <div v-if="style === 'orbit'" class="wp-pad__looks-row">
        <span class="wp-pad__lbl">Words</span>
        <Button size="sm" icon="pi-camera" hint="Camera words on all three axes: front-left view, high angle, medium shot (replaces their ranges and words)" data-test="orbit-camera" @click="usePreset('camera')">Camera words</Button>
        <Button size="sm" icon="pi-sun" hint="Light words on all three axes: light from the front-left, high light, soft light (replaces their ranges and words)" data-test="orbit-light" @click="usePreset('light')">Light words</Button>
      </div>
      <div v-if="style === 'mix'" class="wp-pad__looks-row">
        <span class="wp-pad__lbl">Start</span>
        <Button size="sm" icon="pi-palette" hint="Three art styles 0 to 1 and a phrase that weights them: (watercolor:0.40), (ink sketch:0.30), (oil painting:0.30) (replaces the axes and the phrase)" data-test="mix-example" @click="useMixExample">Style example</Button>
        <WpSegmented :model-value="pad.size ?? 'l'" :options="SIZES" size="sm" aria-label="Pad size" test-prefix="mix-size" @update:model-value="(v: string) => setPad({ size: v === 'l' ? undefined : (v as 's' | 'm') })" />
      </div>
      <div v-if="!special" class="wp-pad__looks-row">
        <span class="wp-pad__lbl">Shape</span>
        <WpSegmented :model-value="shape" :options="SHAPES" size="sm" aria-label="Pad shape" test-prefix="pad-shape" :disabled="style === 'stick'" @update:model-value="setShape" />
        <WpSegmented :model-value="pad.size ?? 'l'" :options="SIZES" size="sm" aria-label="Pad size" test-prefix="pad-size" @update:model-value="(v: string) => setPad({ size: v === 'l' ? undefined : (v as 's' | 'm') })" />
      </div>
      <div v-if="style === 'size'" class="wp-pad__looks-row">
        <span class="wp-pad__lbl">Sizes</span>
        <Combobox
          class="wp-pad__sizes"
          :model-value="pad.sizes ?? ['common']"
          multiple
          :options="SIZE_SET_CHOICES"
          size="sm"
          aria-label="Which sizes draw their ratio lines"
          data-test="pad-sizes"
          @update:model-value="(v: string[] | string | null) => setPad({ sizes: Array.isArray(v) && v.length && !(v.length === 1 && v[0] === 'common') ? v : undefined })"
        />
        <span v-tooltip="'A bigger dot on each of these sizes the axes reach; a drag near one lands on it exactly'" v-toggle-row class="wp-pad__check">
          <Checkbox :model-value="!!pad.marks" size="sm" aria-label="Mark common sizes" data-test="pad-marks" @update:model-value="(v: boolean) => setPad({ marks: v ? true : undefined })" />
          <span aria-hidden="true">Mark common sizes</span>
        </span>
      </div>
      <div v-if="!special" class="wp-pad__looks-row">
        <label v-tooltip="'Dots per side. Empty (Auto) puts one on every step, 0 hides them'" class="wp-pad__grid">
          <span>Dots</span>
          <WpNumber class="wp-pad__grid-num" :model-value="pad.grid ?? null" nullable placeholder="Auto" :min="0" :max="PAD_DOTS_MAX" :step="1" size="sm" aria-label="Dots per side" data-test="pad-grid" @update:model-value="(v: number | null) => setPad({ grid: v === null ? undefined : v })" />
        </label>
        <span v-tooltip="'The point lands on a dot (or an edge); the arrow keys walk dot to dot'" v-toggle-row class="wp-pad__check">
          <Checkbox :model-value="!!pad.snap_dots" size="sm" aria-label="Snap to dots" data-test="pad-snap-dots" @update:model-value="(v: boolean) => setPad({ snap_dots: v ? true : undefined })" />
          <span aria-hidden="true">Snap to dots</span>
        </span>
        <span v-if="style !== 'size' && style !== 'stick'" v-tooltip="'Shade the box from the bottom-left corner to the point, like a picture size'" v-toggle-row class="wp-pad__check">
          <Checkbox :model-value="!!pad.area" size="sm" aria-label="Area" data-test="pad-area" @update:model-value="(v: boolean) => setPad({ area: v ? true : undefined })" />
          <span aria-hidden="true">Area</span>
        </span>
        <!-- Not on Stick: straight word sections cut by the circle left their
             words outside it, half hidden. -->
        <span v-if="style !== 'stick'" v-tooltip="hasWordAxis ? 'Write each Words axis\'s words on the pad as sections' : 'Set an axis to Words to show its words on the pad'" v-toggle-row class="wp-pad__check">
          <Checkbox :model-value="!!pad.words" size="sm" :disabled="!hasWordAxis && !pad.words" aria-label="Show words" data-test="pad-words" @update:model-value="(v: boolean) => setPad({ words: v ? true : undefined })" />
          <span aria-hidden="true">Show words</span>
        </span>
        <span v-if="pad.words && style !== 'stick'" v-tooltip="'A colour for each word section, the point\'s one a little stronger'" v-toggle-row class="wp-pad__check">
          <Checkbox :model-value="!pad.no_tint" size="sm" aria-label="Colours" data-test="pad-tint" @update:model-value="(v: boolean) => setPad({ no_tint: v ? undefined : true })" />
          <span aria-hidden="true">Colours</span>
        </span>
        <span v-tooltip="'Lines through the point'" v-toggle-row class="wp-pad__check">
          <Checkbox :model-value="!pad.no_crosshair" size="sm" aria-label="Lines" data-test="pad-lines" @update:model-value="(v: boolean) => setPad({ no_crosshair: v ? undefined : true })" />
          <span aria-hidden="true">Lines</span>
        </span>
      </div>
      <div class="wp-pad__looks-row wp-pad__looks-end">
        <Button
          v-if="!phrase"
          size="sm"
          variant="ghost"
          icon="pi-plus"
          :hint="`One line that joins the axes into one variable, e.g. ${axes.map((a) => '$' + a.var).join(', ')}`"
          data-test="pad-phrase-add"
          @click="addPhrase"
        >Template</Button>
        <Button v-if="!special" size="sm" icon="pi-arrow-right-arrow-left" hint="Swap the axes: X's settings go up, Y's across" data-test="pad-swap" @click="swap">Swap</Button>
        <Button size="sm" variant="primary" icon="pi-check" data-test="pad-done" @click="editMode = false; editing = null">Done</Button>
      </div>
    </div>
    <SliderEditWindow
      v-if="editingRow"
      :key="editingRow.id"
      :s="editingRow"
      :problem="problems.get(editingRow.id)"
      :group-options="[]"
      group-id=""
      :outputs-full="false"
      :var-suggestions="valueVars"
      :var-producers="varProducers"
      :node-title="nodeTitle || (dims === 3 ? 'WP Slider 3D' : 'WP Slider 2D')"
      :axis="windowAxis"
      :match-rows="matchRows"
      @done="(next: SliderRow) => applyWindow(next)"
      @swap="swapWith"
      @cancel="editing = null"
    />
  </div>
</template>

<style scoped>
.wp-pad {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 4px 0;
  min-width: 0;
  color: var(--wp-text);
  font: 12px var(--wp-font-sans, sans-serif);
}
.wp-pad--skipped { opacity: 0.45; }
/* The axis chips share the row equally and fill it; a chip never squeezes
   below its own name and variable but wraps onto the next line instead
   (only a chip wider than the whole node cuts its text). */
.wp-pad__read { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-width: 0; }
.wp-pad__phrase {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; padding: 2px 6px;
  font: 10.5px/16px var(--wp-font-mono, monospace);
  background: var(--wp-bg2, var(--wp-bg-1)); border-radius: min(4px, var(--wp-radius-cap, 999px));
}
.wp-pad__phrase > span { flex: none; }
.wp-pad__phrase .is-dim { font-family: var(--wp-font-sans, sans-serif); font-style: italic; color: var(--wp-text-dim, var(--wp-text3)); }
/* Edit mode: name + tools on top, the wording under them, then the result. */
.wp-pad__phrase-gap { flex: 1 1 auto; }
.wp-pad__phrase-input { order: 1; flex: 1 0 100%; min-width: 0; }
.wp-pad__phrase-out { order: 2; flex: 1 0 100%; color: var(--wp-text-muted, var(--wp-text2)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-pad__phrase .wp-pad__phrase-text { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; font-family: var(--wp-font-sans, sans-serif); font-size: 11.5px; color: var(--wp-text); }
.wp-pad__axis {
  display: flex; align-items: center; gap: 6px; flex: 1 1 0; max-width: 100%; min-height: 34px;
  padding: 2px 6px; box-sizing: border-box;
  background: var(--wp-bg2, var(--wp-bg-1)); border-radius: min(4px, var(--wp-radius-cap, 999px));
}
.wp-pad__tag { flex: none; font: 600 10px var(--wp-font-mono, monospace); color: var(--wp-text-dim, var(--wp-text3)); }
.wp-pad__icon { flex: none; font-size: 12px; color: var(--wp-text-muted, var(--wp-text2)); }
.wp-pad__name { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; }
.wp-pad__name b { font-weight: 600; font-size: 12px; line-height: 16px; color: var(--wp-pad-text, inherit); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-pad__sub { display: flex; gap: 5px; min-width: 0; font: 10.5px/14px var(--wp-font-mono, monospace); overflow: hidden; white-space: nowrap; }
.wp-pad__sub > span { overflow: hidden; text-overflow: ellipsis; }
.wp-pad__sub .is-dim { font-family: var(--wp-font-sans, sans-serif); font-style: italic; color: var(--wp-text-dim, var(--wp-text3)); }
.wp-pad__holds { font-family: var(--wp-font-sans, sans-serif); color: var(--wp-text-muted, var(--wp-text2)); }
.wp-pad__num { flex: none; font: 500 12px var(--wp-font-mono, monospace); }
.wp-pad__warn { flex: none; font-size: 11px; color: var(--wp-amber, var(--wp-warn)); }
.wp-pad__box { display: flex; justify-content: center; min-width: 0; }
.wp-pad__box[data-z] { gap: 8px; align-items: stretch; }
.wp-pad__box[data-z] > .wp-xypad { flex: 0 1 auto; min-width: 0; }
/* The pad's height is capped (below), so its width is too, at the shape:
 * otherwise a square pad on a wide node turned into a wide strip. */
.wp-pad__box > .wp-xypad { width: min(100%, calc(420px * var(--wp-pad-r, 1))); }
/* L fills the node's width at the pad's shape, as tall as that makes it, so
 * a tall shape on a wide node isn't shrunk by a height cap. */
.wp-pad__box[data-size="l"] > .wp-xypad { width: 100%; max-height: none; }
.wp-pad__box > .wp-pad__zcol { flex: none; }
/* A height cap on the orbit's two panes or the triangle only let them spill
 * over the controls under them on a wide node: their width sizes them. */
.wp-pad__box > :not(.wp-orbit, .wp-tri) { max-height: 420px; }
.wp-pad__box[data-size="s"] > * { max-width: 160px; }
.wp-pad__box[data-size="m"] > * { max-width: 260px; }
.wp-pad__looks { display: flex; flex-direction: column; gap: 6px; }
.wp-pad__looks-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
.wp-pad__looks-end { justify-content: flex-end; }
.wp-pad__lbl { width: 38px; flex: none; font-size: 11px; color: var(--wp-text-muted, var(--wp-text2)); }
.wp-pad__check { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; cursor: pointer; }
.wp-pad__grid { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--wp-text-muted, var(--wp-text2)); }
.wp-pad__grid { flex: none; }
.wp-pad__grid-num { width: 72px; flex: none; }
/* Zones wear their own colour (`--_zone`, set inline); what they do shows
   as an icon. The one the point is in is stronger. */
.wp-pad__zone-box {
  position: absolute; box-sizing: border-box;
  background: color-mix(in srgb, var(--_zone) 10%, transparent);
  border: 1.5px dashed color-mix(in srgb, var(--_zone) 55%, transparent);
}
.wp-pad__zone-box[data-on] { background: color-mix(in srgb, var(--_zone) 20%, transparent); border-style: solid; border-color: var(--_zone); }
.wp-pad__zone-name {
  position: absolute; top: 2px; left: 4px; max-width: calc(100% - 8px); display: flex; align-items: center; gap: 3px;
  font-size: 9.5px; line-height: 12px; font-weight: 600; color: color-mix(in srgb, var(--_zone) 75%, var(--wp-text));
}
.wp-pad__zone-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* Stick: the name sits at the top-left of the part inside the circle. */
.wp-pad__zone-name--free { top: auto; margin: 2px 0 0 4px; max-width: 45%; }
.wp-pad__zone-ctl { flex: none; display: inline-flex; pointer-events: auto; }
.wp-pad__zone-glyph { flex: none; font-size: 9px; color: inherit; opacity: 0.8; }
.wp-pad__zone .wp-pad__zone-glyph { font-size: 10px; color: var(--wp-text-dim, var(--wp-text3)); }
/* WP Slider 3D: a zone whose Z range Z is outside of can't fire now. */
.wp-pad__zone-box[data-zoff], .wp-pad__zone-name[data-zoff] { opacity: 0.3; }
.wp-pad__zcol { position: relative; flex: none; display: flex; padding-right: 4px; }
.wp-pad__zlanes { position: absolute; width: 24px; pointer-events: none; }
.wp-pad__zlane {
  position: absolute; width: 4px; box-sizing: border-box; pointer-events: auto;
  border-radius: min(2px, var(--wp-radius-cap, 999px));
  background: color-mix(in srgb, var(--_zone) 45%, transparent);
}
.wp-pad__zlane[data-on] { background: var(--_zone); }
.wp-pad__zone-layer { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
.wp-pad__zone-box--round { overflow: hidden; }
/* The circle's edge inside the box, drawn just inside the pad's rim. */
.wp-pad__zone-edge {
  position: absolute; box-sizing: border-box; border-radius: 50%;
  border: 1.5px dashed color-mix(in srgb, var(--_zone) 55%, transparent);
}
.wp-pad__zone-box[data-on] > .wp-pad__zone-edge { border-style: solid; border-color: var(--_zone); }
.wp-pad__zones { display: flex; flex-direction: column; gap: 4px; }
.wp-pad__zone {
  display: flex; align-items: center; gap: 6px; min-width: 0; min-height: 24px; padding: 2px 6px; box-sizing: border-box;
  background: var(--wp-bg2, var(--wp-bg-1)); border-radius: min(4px, var(--wp-radius-cap, 999px));
  box-shadow: inset 3px 0 0 color-mix(in srgb, var(--_zone) 45%, transparent);
}
.wp-pad__zone[data-on] { box-shadow: inset 3px 0 0 var(--_zone); background: color-mix(in srgb, var(--_zone) 12%, var(--wp-bg2, var(--wp-bg-1))); }
.wp-pad__zone.is-editing { flex-direction: column; align-items: stretch; gap: 4px; padding: 4px 6px 4px 9px; }
.wp-pad__zone-line { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-width: 0; }
.wp-pad__zone-swatch { flex: none; width: 8px; height: 8px; border-radius: min(2px, var(--wp-radius-cap, 999px)); background: var(--_zone); opacity: 0.6; }
.wp-pad__zone[data-on] .wp-pad__zone-swatch { opacity: 1; }
.wp-pad__zone-label { display: flex; align-items: baseline; gap: 6px; flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; }
.wp-pad__zone-label b { font-weight: 600; font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; }
.wp-pad__zone-where { min-width: 0; overflow: hidden; text-overflow: ellipsis; font-size: 10.5px; color: var(--wp-text-muted, var(--wp-text2)); }
.wp-pad__zone-mode { flex: none; font-size: 10.5px; color: var(--wp-text-dim, var(--wp-text3)); }
.wp-pad__zone[data-on] .wp-pad__zone-mode { color: var(--_zone); font-weight: 600; }
.wp-pad__zone-input { flex: 1 1 100px; min-width: 80px; }
.wp-pad__zone-range { display: inline-flex; align-items: center; gap: 4px; }
.wp-pad__zone-num { width: 80px; flex: none; }
.wp-pad__zone-dash { color: var(--wp-text-dim, var(--wp-text3)); }
.wp-pad__zone-groups { flex: 1 1 160px; min-width: 120px; }
.wp-pad__zone-word { flex: none; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; color: var(--wp-text); }
.wp-pad__zone[data-on] .wp-pad__zone-word { font-weight: 600; }
.wp-pad__zonevar { flex-wrap: wrap; }
.wp-pad__zonevar .is-dim { font-style: italic; color: var(--wp-text-dim, var(--wp-text3)); }
.wp-pad__zone-varname { flex: 0 1 140px; min-width: 90px; }
/* The zone's mute / bypass icon (ToggleCtlButton), coloured like WP Toggles'. */
.wp-tgr__ctlicon { flex: none; font-size: 10px; color: var(--wp-text-dim, var(--wp-text3)); opacity: 0.7; }
.wp-tgr__ctlicon.is-active { opacity: 1; }
.wp-tgr__ctlicon.is-active.is-bypass { color: var(--wp-violet); }
.wp-tgr__ctlicon.is-active.is-mute { color: var(--wp-amber, var(--wp-warn)); }
.wp-pad__sizes { flex: 1 1 180px; min-width: 0; max-width: 320px; }
</style>

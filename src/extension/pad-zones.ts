/**
 * WP Slider 2D / 3D zones: parts of the pad that mute or bypass other nodes
 * while the point is in them (`PadZone`, stored in `pad.zones`). A zone
 * combines the axes ("X high and Y low"), which one level per axis could
 * not. Pure logic, no DOM; the control itself is `slider-control.ts`.
 */
import {
  MAX_PAD_ZONES,
  fmtSlider,
  newSliderId,
  padAxes,
  zoneIndex,
  type PadAxis,
  type PadZone,
  type PadZoneRange,
  type SliderRow,
  type SlidersConfig,
} from "./sliders";
import { COLOUR_PRESETS } from "@/kit/colour-presets";

export const ZONE_AXES: readonly PadAxis[] = ["x", "y", "z"];

/** The pad's zones (none on WP Slider). */
export function padZones(cfg: SlidersConfig): PadZone[] {
  return cfg.pad?.zones ?? [];
}

/** The zone has a wire dot in front (it isn't groups-only). */
export function hasZoneDot(z: Pick<PadZone, "hide_dot" | "mode">): boolean {
  return !z.hide_dot && z.mode !== "run";
}

/** Whether the point is in the zone: every axis the pad has and the zone
 *  names is in range. A zone that names none of the pad's axes covers the
 *  whole pad. */
export function zoneHas(z: PadZone, axes: readonly SliderRow[]): boolean {
  return zoneIndex([z], axes) === 0;
}

/** A zone's range on one axis as % of the axis (0 at min), for drawing:
 *  `[from, to]` clamped to the axis, or null when it misses the axis. */
export function zoneSpan(r: PadZoneRange | undefined, s: Pick<SliderRow, "min" | "max">): [number, number] | null {
  const span = s.max - s.min;
  if (!(span > 0)) return [0, 100];
  const lo = Math.max(s.min, r?.from ?? s.min);
  const hi = Math.min(s.max, r?.to ?? s.max);
  if (hi < lo) return null;
  return [((lo - s.min) / span) * 100, ((hi - s.min) / span) * 100];
}

/** "X 512–900 · Y from 1000" for a chip or tooltip; "anywhere" when open. */
export function zoneSummary(z: PadZone, axes: readonly SliderRow[]): string {
  const parts: string[] = [];
  axes.forEach((s, i) => {
    const a = ZONE_AXES[i];
    const r = a ? z[a] : undefined;
    if (!r) return;
    const f = (v: number): string => fmtSlider({ value: v, decimals: s.decimals });
    const name = s.name || a?.toUpperCase() || "";
    if (r.from !== undefined && r.to !== undefined) parts.push(`${name} ${f(r.from)}–${f(r.to)}`);
    else if (r.from !== undefined) parts.push(`${name} from ${f(r.from)}`);
    else if (r.to !== undefined) parts.push(`${name} up to ${f(r.to)}`);
  });
  return parts.length ? parts.join(" · ") : "anywhere";
}

/** The colours zones take in turn: distinct presets, far apart on the wheel. */
export const ZONE_COLOURS: readonly string[] = [2, 5, 3, 4, 1, 6, 8, 9].flatMap((i) => COLOUR_PRESETS[i] ?? []);

/** A zone's colour: its own, else the one for its place in the list. */
export function zoneColor(z: Pick<PadZone, "color">, index: number): string {
  return z.color ?? ZONE_COLOURS[index % ZONE_COLOURS.length] ?? "currentColor";
}

/** The first zone colour no zone shows yet (by its own or its place's). */
export function freeZoneColor(zones: readonly PadZone[]): string | undefined {
  const used = new Set(zones.map((z, i) => zoneColor(z, i).toLowerCase()));
  return ZONE_COLOURS.find((c) => !used.has(c.toLowerCase())) ?? ZONE_COLOURS[zones.length % ZONE_COLOURS.length];
}

/** Where a stick zone's name goes: the box's top-left corner when it is in
 *  the circle, else the top-left of the part of the box inside it (% with
 *  y down). */
export function stickZoneLabel(b: { left: number; bottom: number; width: number; height: number }): { left: number; top: number } | null {
  const x0 = b.left;
  const x1 = b.left + b.width;
  const y0 = 100 - (b.bottom + b.height);
  const y1 = 100 - b.bottom;
  const N = 40;
  for (let i = 0; i <= N; i += 1) {
    const y = y0 + ((y1 - y0) * i) / N;
    const half = Math.sqrt(Math.max(0, 2500 - (y - 50) ** 2));
    const lo = Math.max(x0, 50 - half);
    if (lo > Math.min(x1, 50 + half)) continue;
    return { left: lo, top: y };
  }
  return null;
}

/** WP Slider 3D: the zones with a Z range as bars beside the Z fader, in %
 *  of the axis (0 at min). Zones whose ranges overlap go in lanes side by
 *  side (the first lane free at the zone's start), so none hides another. */
export function zoneLanes(zones: readonly PadZone[], z: Pick<SliderRow, "min" | "max">): { lanes: number; bars: { zone: PadZone; index: number; lane: number; from: number; to: number }[] } {
  const ends: number[] = [];
  const bars: { zone: PadZone; index: number; lane: number; from: number; to: number }[] = [];
  const spans = zones.flatMap((zone, index) => {
    if (!zone.z) return [];
    const s = zoneSpan(zone.z, z);
    return s ? [{ zone, index, from: s[0], to: s[1] }] : [];
  });
  spans.sort((a, b) => a.from - b.from || a.index - b.index);
  for (const s of spans) {
    let lane = ends.findIndex((end) => end < s.from);
    if (lane < 0) {
      lane = ends.length;
      ends.push(s.to);
    } else ends[lane] = s.to;
    bars.push({ ...s, lane });
  }
  bars.sort((a, b) => a.index - b.index);
  return { lanes: ends.length, bars };
}

/** WP Slider 3D: the zone names a Z range and Z is outside it (its box on
 *  the X / Y pad can't fire now). */
export function zoneZOut(zone: PadZone, z: Pick<SliderRow, "value"> | undefined): boolean {
  const r = zone.z;
  if (!r || !z) return false;
  return (r.from !== undefined && z.value < r.from) || (r.to !== undefined && z.value > r.to);
}

/** A zone's range on an axis as two ends (an empty end is the axis's own
 *  end), or undefined when the zone leaves the axis open. */
export function zoneEnds(r: PadZoneRange | undefined, s: Pick<SliderRow, "min" | "max">): [number, number] | undefined {
  if (!r || (r.from === undefined && r.to === undefined)) return undefined;
  const max = s.max > s.min ? s.max : s.min + 1;
  return [r.from ?? s.min, r.to ?? max];
}

/** Mix: a zone's range on an axis as a share of that axis's range (0..1),
 *  the way the triangle reads the axes (`mixParts`). */
export function zoneShare(r: PadZoneRange | undefined, s: Pick<SliderRow, "min" | "max">): [number, number] | undefined {
  const ends = zoneEnds(r, s);
  if (!ends) return undefined;
  const span = s.max > s.min ? s.max - s.min : 1;
  const t = (v: number): number => Math.min(1, Math.max(0, (v - s.min) / span));
  return [t(ends[0]), t(ends[1])];
}

/** A new zone: the top-right quarter of the X / Y pad, bypassing. */
export function newPadZone(cfg: SlidersConfig, dims: 2 | 3): PadZone {
  const zones = padZones(cfg);
  const taken = new Set(zones.map((z) => z.name));
  let n = zones.length + 1;
  while (taken.has(`Zone ${n}`)) n += 1;
  const ids = new Set([...zones.map((z) => z.id), ...cfg.rows.map((r) => r.id)]);
  let id = newSliderId();
  while (ids.has(id)) id = newSliderId();
  // With zone words on, a new zone starts as words only.
  const zone: PadZone = { id, name: `Zone ${n}`, mode: cfg.pad?.zone_var ? "run" : "bypass" };
  const color = freeZoneColor(zones);
  if (color) zone.color = color;
  for (const [i, s] of padAxes(cfg, dims).slice(0, 2).entries()) {
    const mid = Number((s.min + (s.max - s.min) / 2).toFixed(s.decimals));
    zone[ZONE_AXES[i] ?? "x"] = { from: mid };
  }
  return zone;
}

/** `cfg` with its zones replaced (none drops the key). */
export function withZones(cfg: SlidersConfig, zones: readonly PadZone[]): SlidersConfig {
  const pad = { ...(cfg.pad ?? {}) };
  if (zones.length) pad.zones = zones.slice(0, MAX_PAD_ZONES);
  else delete pad.zones;
  const next: SlidersConfig = { version: 1, rows: cfg.rows };
  if (Object.keys(pad).length) next.pad = pad;
  return next;
}

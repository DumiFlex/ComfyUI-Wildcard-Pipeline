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
  sliderNumber,
  type PadAxis,
  type PadZone,
  type PadZoneRange,
  type SliderRow,
  type SlidersConfig,
} from "./sliders";

export const ZONE_AXES: readonly PadAxis[] = ["x", "y", "z"];

/** The pad's zones (none on WP Slider). */
export function padZones(cfg: SlidersConfig): PadZone[] {
  return cfg.pad?.zones ?? [];
}

/** The zone has a wire dot in front (it isn't groups-only). */
export function hasZoneDot(z: Pick<PadZone, "hide_dot">): boolean {
  return !z.hide_dot;
}

function inRange(v: number, r: PadZoneRange | undefined): boolean {
  if (!r) return true;
  return (r.from === undefined || v >= r.from) && (r.to === undefined || v <= r.to);
}

/** Whether the point is in the zone: every axis the pad has and the zone
 *  names is in range. A zone that names none of the pad's axes covers the
 *  whole pad. */
export function zoneHas(z: PadZone, axes: readonly SliderRow[]): boolean {
  return axes.every((s, i) => {
    const a = ZONE_AXES[i];
    return !a || inRange(sliderNumber(s), z[a]);
  });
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

/** A new zone: the top-right quarter of the X / Y pad, bypassing. */
export function newPadZone(cfg: SlidersConfig, dims: 2 | 3): PadZone {
  const zones = padZones(cfg);
  const taken = new Set(zones.map((z) => z.name));
  let n = zones.length + 1;
  while (taken.has(`Zone ${n}`)) n += 1;
  const ids = new Set([...zones.map((z) => z.id), ...cfg.rows.map((r) => r.id)]);
  let id = newSliderId();
  while (ids.has(id)) id = newSliderId();
  const zone: PadZone = { id, name: `Zone ${n}`, mode: "bypass" };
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

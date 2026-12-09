/**
 * WP Slider mute / bypass by value — frontend only, the run never sees it.
 *
 * A slider with levels (`SliderLevel`: value ranges read like its Words
 * ranges, each Run, Mute or Bypass) gets one input `ctl_<row id>` in front of
 * its row, like a WP Toggles toggle. What is wired there (a node, a WP Node
 * Group, through reroutes) takes the mode of the level the value is in. Each
 * level may also name canvas groups: they take that level's mode while the
 * value is in it and run otherwise. A node two sliders (or a slider and a
 * level's group twice) drive keeps the stronger mode: mute, then bypass.
 *
 * WP Slider 2D / 3D drive nodes by zones instead (`PadZone`, one dot each,
 * `pad-zones.ts`): the zone's mode while the point is in it, run outside.
 * Both become the same control unit here.
 *
 * Built on WP Toggles' control (`toggle-control.ts`): the same targets,
 * modes, release rules and focus places.
 */
import {
  MODE_ALWAYS,
  MODE_BYPASS,
  MODE_NEVER,
  ctlInputName,
  releaseTargets,
  setMode,
  strongerMode,
  toggleTargets,
  type ControlState,
  type CtlNode,
} from "./toggle-control";
import type { ToggleControl } from "./toggles";
import { drivesNodes, hasSliderDot, levelFor, levelGroups, padAxes, sliderRows, type PadZone, type SliderLevelMode, type SliderRow, type SlidersConfig } from "./sliders";
import { hasZoneDot, padZones, zoneHas } from "./pad-zones";

/** One thing with a dot and groups that drives nodes: a slider row (WP
 *  Slider) or a pad zone (WP Slider 2D / 3D). */
export interface ControlUnit {
  id: string;
  /** Has a `ctl_<id>` dot. */
  dot: boolean;
  /** What the dot's nodes do now. */
  dotMode: number;
  /** Groups, each with what its nodes do now. */
  groupModes: { groups: readonly string[]; mode: number }[];
  /** It can mute or bypass something at all. */
  drives: boolean;
  /** Its mode right now (`run` while it lets things run). */
  now: SliderLevelMode;
  /** The mode it gives when it gives one. */
  gives: ToggleControl;
  /** Every group it names. */
  allGroups: string[];
}

export function levelModeNumber(mode: SliderLevelMode | undefined): number {
  return mode === "mute" ? MODE_NEVER : mode === "bypass" ? MODE_BYPASS : MODE_ALWAYS;
}

/** The nodes wired into a slider's dot (never the node itself). */
export function dotTargets(node: CtlNode, s: SliderRow): CtlNode[] {
  return hasSliderDot(s) ? toggleTargets(node, s.id, [], true) : [];
}

/** The nodes of some canvas groups by title (never the node itself). */
export function groupTargets(node: CtlNode, groups: readonly string[]): CtlNode[] {
  return groups.length ? toggleTargets(node, "", groups, false) : [];
}

/** A slider row as a control unit. */
export function sliderUnit(s: SliderRow): ControlUnit {
  const now = levelFor(s);
  const levels = s.levels ?? [];
  return {
    id: s.id,
    dot: hasSliderDot(s),
    dotMode: levelModeNumber(now?.mode),
    groupModes: levels.map((l) => ({ groups: l.groups ?? [], mode: l === now ? levelModeNumber(l.mode) : MODE_ALWAYS })),
    drives: drivesNodes(s) || levels.some((l) => l.groups?.length),
    now: now?.mode ?? "run",
    gives: levels.some((l) => l.mode === "mute") ? "mute" : "bypass",
    allGroups: levelGroups(s),
  };
}

/** A pad zone as a control unit, given the pad's axes. */
export function zoneUnit(z: PadZone, axes: readonly SliderRow[]): ControlUnit {
  const inside = zoneHas(z, axes);
  const mode = inside ? levelModeNumber(z.mode) : MODE_ALWAYS;
  return {
    id: z.id,
    dot: hasZoneDot(z),
    dotMode: mode,
    groupModes: [{ groups: z.groups ?? [], mode }],
    // A Run zone only writes its word.
    drives: z.mode !== "run",
    now: inside ? z.mode : "run",
    gives: z.mode === "mute" ? "mute" : "bypass",
    allGroups: [...(z.groups ?? [])],
  };
}

/** Every control unit of a config: a pad's zones (WP Slider 2D / 3D, whose
 *  config has `pad`), else the slider rows. */
export function controlUnits(cfg: SlidersConfig): ControlUnit[] {
  if (cfg.pad) {
    // A 2D zone never names z, so the third row (2D: the template) is moot.
    const axes = padAxes(cfg, 3);
    return padZones(cfg).map((z) => zoneUnit(z, axes));
  }
  return sliderRows(cfg).map(sliderUnit);
}

/** Every node one unit drives at some value, with the mode it wants now. */
export function unitWants(node: CtlNode, u: ControlUnit): Map<CtlNode, number> {
  const out = new Map<CtlNode, number>();
  if (!u.drives) return out;
  const want = (n: CtlNode, mode: number): void => {
    out.set(n, strongerMode(out.get(n), mode));
  };
  if (u.dot) for (const n of toggleTargets(node, u.id, [], true)) want(n, u.dotMode);
  for (const g of u.groupModes) for (const n of groupTargets(node, g.groups)) want(n, g.mode);
  return out;
}

/** Every node one slider drives at some value, with the mode it wants now. */
export function sliderWants(node: CtlNode, s: SliderRow): Map<CtlNode, number> {
  return unitWants(node, sliderUnit(s));
}

/** Unit id → the nodes it drives right now (dot and every group). */
export function sliderWiring(node: CtlNode, cfg: SlidersConfig): Map<string, CtlNode[]> {
  const out = new Map<string, CtlNode[]>();
  for (const u of controlUnits(cfg)) {
    const nodes = [...unitWants(node, u).keys()];
    if (nodes.length) out.set(u.id, nodes);
  }
  return out;
}

/**
 * Bring every unit's targets in line with the values. `only` limits it to
 * some units' targets, `onlyNodes` to some nodes. Returns how many nodes
 * changed. Two units driving one node: the stronger mode wins.
 */
export function applySliderControl(
  node: CtlNode,
  cfg: SlidersConfig,
  only?: ReadonlySet<string>,
  onlyNodes?: ReadonlySet<CtlNode>,
): number {
  const wanted = new Map<CtlNode, number>();
  const touched = new Set<CtlNode>();
  for (const u of controlUnits(cfg)) {
    for (const [n, mode] of unitWants(node, u)) {
      wanted.set(n, strongerMode(wanted.get(n), mode));
      if ((!only || only.has(u.id)) && (!onlyNodes || onlyNodes.has(n))) touched.add(n);
    }
  }
  let changed = 0;
  for (const n of touched) changed += setMode(n, wanted.get(n) ?? MODE_ALWAYS);
  return changed;
}

/** Let nodes a slider no longer drives run again, when they still have a
 *  mode it could have given them (a mode set by hand is left alone). */
export function releaseSliderTargets(targets: readonly CtlNode[]): number {
  return releaseTargets(targets, "mute") + releaseTargets(targets, "bypass");
}

/** The `ctl_*` inputs `cfg` wants on the node, in row order. */
export function wantedSliderCtlInputs(cfg: SlidersConfig): string[] {
  return controlUnits(cfg).filter((u) => u.dot && u.drives).map((u) => ctlInputName(u.id));
}

/** Row icon state, as WP Toggles' icon takes it (`ToggleCtlButton.vue`):
 *  the mode it gives now (or, while it runs them, the mode it would give),
 *  whether that is on now, and the tooltip. Null while the unit drives
 *  nothing (no muting or bypassing level, or nothing wired and no groups). */
export function unitControlState(node: CtlNode, u: ControlUnit, where = "at this value"): ControlState | null {
  const wants = unitWants(node, u);
  if (!wants.size) return null;
  const control: ToggleControl = u.now === "run" ? u.gives : u.now;
  const off = [...wants.entries()].filter(([, m]) => m !== MODE_ALWAYS).map(([n]) => n);
  const names = off.slice(0, 4).map((n) => n.title || `#${n.id}`);
  if (off.length > 4) names.push(`${off.length - 4} more`);
  const hint = off.length
    ? `${control === "mute" ? "Mutes" : "Bypasses"} now: ${names.join(", ")}`
    : `Runs what it drives ${where} (${wants.size} node${wants.size === 1 ? "" : "s"})`;
  return { control, active: off.length > 0, hint };
}

export function sliderControlState(node: CtlNode, s: SliderRow): ControlState | null {
  return unitControlState(node, sliderUnit(s));
}

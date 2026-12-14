/**
 * WP_Toggles: the widget value, how toggles resolve, and which BOOLEAN
 * output each pinned toggle drives. Pure logic, no DOM.
 *
 * Resolution mirrors `engine/toggles.py` via the shared
 * `tests/fixtures/toggles-corpus.json`; keep the two in step.
 *
 * Outputs: the node declares the context plus {@link MAX_OUTPUTS} BOOLEANs
 * (ComfyUI V3 has no dynamic outputs) and the canvas shows only the pinned
 * ones. Each pinned toggle's `out` is its output slot (1-based; slot 0 is
 * the context). Slots never follow row order: a reorder moves the dot with
 * its row, so no link ever has to be re-pointed. Unpinning a toggle removes
 * its slot (`removeOutput` shifts the links of later slots down itself) and
 * every higher `out` drops by one; a new pin takes the next free slot.
 */

import { frameKeys, parseFrameMap, withFrameValue, withoutFrame, type FrameMap } from "./frame-values";
import { hexColor, iconName } from "./looks";

/** BOOLEAN outputs the node declares. Never lower it (saved links). */
export const MAX_OUTPUTS = 16;
export const TOGGLE_STYLES = ["switch", "checkbox", "buttons", "chip"] as const;
export type ToggleStyle = (typeof TOGGLE_STYLES)[number];
export type TogglesMode = "any" | "one";
/** Pick one's look, one for every row (absent: radio). Frontend only. */
export const PICK_STYLES = ["radio", "chip", "switch", "checkbox"] as const;
export type PickStyle = (typeof PICK_STYLES)[number];

export interface ToggleRow {
  id: string;
  kind: "toggle";
  name: string;
  /** Variable name without `$`. */
  var: string;
  on: boolean;
  /** Has a BOOLEAN output. */
  pin: boolean;
  /** Output slot (1..16) while pinned, else 0. */
  out: number;
  style: ToggleStyle;
  on_label?: string;
  off_label?: string;
  /** Id of the toggle this one needs (Any on mode). */
  needs?: string;
  /** An upstream yes/no value for `var` sets the switch (`withUpstream`). */
  upstream?: true;
  /** Frontend only: off mutes or bypasses the wired nodes and `groups`. */
  control?: ToggleControl;
  /** Canvas group titles `control` also covers. */
  groups?: string[];
  /** `control` acts while the toggle is ON instead of off. */
  invert?: true;
  /** No wire dot in front of the row: `control` drives only `groups`
   *  (`hasCtlDot`). */
  hide_dot?: true;
  /** Clean view: no `$variable` line under the name. */
  hide_var?: true;
  /** Frontend only: while on, lock the seed or the value of `lock_targets`
   *  (rows of WP Context nodes, `toggle-lock.ts`); off lets go of them. */
  lock?: ToggleLock;
  /** The rows `lock` covers: a WP Context's codename + the row's `_uid`. */
  lock_targets?: LockTarget[];
  /** Inside a Context Loop: 0-based frame (as a string) → the switch on
   *  that frame (`togglesAtFrame`); other frames use `on`. Never on a
   *  toggle that mutes or bypasses (`graphWide`). A lock toggle keeps them:
   *  it locks on the frames it is on (`toggle-lock.ts`). */
  frames?: FrameMap<boolean>;
  /** In no group though a label is above it: dropped below a group. Only on
   *  toggles after the first label (`rowsOf` sets it). */
  ungrouped?: true;
  /** What the variable gets while on, instead of "true" ("" while off); in
   *  Pick one also what the picked variable gets instead of the name. May
   *  read `$vars`. `$name.bool` still reads the switch. */
  value?: string;
  /** Negative text the variable carries while on (send-to-negative); in
   *  Pick one the picked variable carries it too. */
  negative?: string;
  /** What the variable gets while OFF ("" when absent). With a Value or an
   *  Off value the toggle writes text, not true/false. */
  off_value?: string;
  /** Negative text the variable carries while off. */
  off_negative?: string;
  /** The variable shows in the Assembler and prints in a prompt (the
   *  globe "internal" button turned off). Absent: internal, for rules only. */
  visible?: true;
  /** Looks only (absent: the theme's). A PrimeIcons name without `pi-`,
   *  shown before the name; colours are `#rrggbb`. `tint` colours the
   *  control (switch, check, radio, chip, buttons). */
  icon?: string;
  icon_color?: string;
  text_color?: string;
  tint?: string;
}

export const TOGGLE_CONTROLS = ["mute", "bypass"] as const;
export const TOGGLE_LOCKS = ["seed", "value"] as const;
export type ToggleLock = (typeof TOGGLE_LOCKS)[number];
/** One row a toggle locks: the WP Context's codename (`node-codename.ts`)
 *  and the row's `_uid`. Wireless, so the Context can sit anywhere. */
export interface LockTarget { node: string; uid: string }
/** The toggle has a control dot (`ctl_<id>` input) in front of its row. */
export const hasCtlDot = (t: Pick<ToggleRow, "control" | "hide_dot">): boolean => !!t.control && !t.hide_dot;
export type ToggleControl = (typeof TOGGLE_CONTROLS)[number];

export interface LabelRow {
  id: string;
  kind: "label";
  name: string;
  /** Variable colour 1..8 (used while `hex` is absent). */
  color: number;
  /** Own colour `#rrggbb`, chosen in the colour picker. */
  hex?: string;
  /** PrimeIcons name without `pi-`, before the name. */
  icon?: string;
  collapsed?: boolean;
  /** This group's clean-view layout. Absent: the node's (`layout`). */
  layout?: "rows" | "grid";
  /** Grid: this group's socket lines merged into one. */
  sockets_merged?: true;
}

export type TogglesItem = ToggleRow | LabelRow;

export interface TogglesConfig {
  version: 1;
  mode: TogglesMode;
  /** Pick one: also write the picked toggle's value (or name) here. */
  group_var: string;
  rows: TogglesItem[];
  /** Pick one: the picked variable prints in the prompt (else internal). */
  group_visible?: true;
  /** Pick one: an upstream `group_var` naming a toggle picks it. */
  group_upstream?: true;
  /** Pick one: always one on, like radio buttons. The picked toggle can't
   *  be switched off (only another one picked), and when none is on the
   *  first toggle counts as picked. Absent: none on is allowed. */
  pick_required?: true;
  /** Pick one: how every row looks (absent: radio). Row `style` is Any on's. */
  pick_style?: Exclude<PickStyle, "radio">;
  /** Clean view layout, both modes: `grid` puts each toggle in a tile and
   *  wraps the tiles by node width; absent, one row per toggle. A group's
   *  own `layout` wins over it. */
  layout?: "grid";
  /** Grid: the socket lines under the toggles above the first group are
   *  merged into one line that carries every wired toggle's dots (like the
   *  Injector's merged inputs); a group keeps its own `sockets_merged`.
   *  Absent: one line per wired toggle. */
  sockets_merged?: true;
  /** Set by `withUpstream` only, never saved: the toggle the upstream
   *  `group_var` picked, and the toggles upstream set to a yes word. */
  forced?: string;
  upstream_on?: string[];
}

export const VAR_RE = /^[a-zA-Z][a-zA-Z0-9_]*$/;
const TRUTHY = new Set(["true", "yes", "on", "1"]);
const FALSY = new Set(["false", "no", "off", "0"]);

/** An upstream value as a switch position, or null when it isn't a lone
 *  yes/no word (mirror of `engine/toggles.py::upstream_bool`). */
export function upstreamBool(value: unknown): boolean | null {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return null;
  const low = value.trim().toLowerCase();
  if (TRUTHY.has(low)) return true;
  if (FALSY.has(low)) return false;
  return null;
}

/** `cfg` with each `upstream` toggle's switch set from `upstream` values
 *  (mirror of `with_upstream`); `set` lists the toggles it set. */
export function withUpstream(
  cfg: TogglesConfig,
  upstream: Record<string, unknown> | null | undefined,
): { config: TogglesConfig; set: string[] } {
  if (!upstream) return { config: cfg, set: [] };
  const set: string[] = [];
  const on: string[] = [];
  const rows = cfg.rows.map((r) => {
    if (r.kind !== "toggle" || !r.upstream || !r.var) return r;
    const v = upstreamBool(upstream[r.var]);
    if (v === null) return r;
    set.push(r.id);
    if (v) on.push(r.id);
    return { ...r, on: v };
  });
  const config: TogglesConfig = { ...cfg, rows, upstream_on: on };
  const named = cfg.group_var ? upstream[cfg.group_var] : undefined;
  if (cfg.mode === "one" && cfg.group_upstream && typeof named === "string" && named.trim()) {
    const key = named.trim().toLowerCase();
    const hit = toggleRows(config).find((t) => key === t.name.toLowerCase() || key === t.var.toLowerCase());
    if (hit) {
      config.forced = hit.id;
      set.push(hit.id);
    }
  }
  return { config, set };
}

export function newToggleId(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** "Use subject LoRA?" → "use_subject_lora". Starts with a letter. */
export function varFromName(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!slug) return "";
  return /^[a-z]/.test(slug) ? slug : `t_${slug}`;
}

/** A variable no other toggle on the node uses yet. */
export function uniqueVar(base: string, cfg: TogglesConfig, exceptId?: string): string {
  const taken = new Set(toggleRows(cfg).filter((t) => t.id !== exceptId).map((t) => t.var));
  if (cfg.group_var) taken.add(cfg.group_var);
  if (!taken.has(base)) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base}_${i}`)) return `${base}_${i}`;
}

export function newToggle(cfg: TogglesConfig, name?: string): ToggleRow {
  const n = toggleRows(cfg).length + 1;
  const label = name ?? `Toggle ${n}`;
  return {
    id: newToggleId(),
    kind: "toggle",
    name: label,
    var: uniqueVar(varFromName(label) || `toggle_${n}`, cfg),
    on: false,
    // No BOOLEAN output until the user turns it on: most toggles only feed
    // their $variable, and a dot per toggle crowds the node.
    pin: false,
    out: 0,
    style: "switch",
  };
}

export function defaultTogglesConfig(): TogglesConfig {
  const cfg: TogglesConfig = { version: 1, mode: "any", group_var: "", rows: [] };
  cfg.rows.push(newToggle(cfg));
  return cfg;
}

export function toggleRows(cfg: TogglesConfig): ToggleRow[] {
  return cfg.rows.filter((r): r is ToggleRow => r.kind === "toggle");
}

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const hex = hexColor;

/** Lock targets from saved JSON: well-formed, each one once. */
export function parseLockTargets(raw: unknown): LockTarget[] {
  if (!Array.isArray(raw)) return [];
  const out: LockTarget[] = [];
  const seen = new Set<string>();
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const node = str((x as Record<string, unknown>).node);
    const uid = str((x as Record<string, unknown>).uid);
    const key = `${node}|${uid}`;
    if (!node || !uid || seen.has(key)) continue;
    seen.add(key);
    out.push({ node, uid });
  }
  return out;
}

export function parseTogglesConfig(raw: unknown): TogglesConfig {
  let data: unknown = raw;
  if (typeof raw === "string") {
    try {
      data = raw.trim() ? JSON.parse(raw) : null;
    } catch {
      data = null;
    }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return defaultTogglesConfig();
  const d = data as Record<string, unknown>;
  const rows: TogglesItem[] = [];
  const seen = new Set<string>();
  for (const r of Array.isArray(d.rows) ? d.rows : []) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    let id = str(o.id);
    if (!id || seen.has(id)) id = newToggleId();
    seen.add(id);
    if (o.kind === "label") {
      const c = typeof o.color === "number" && o.color >= 1 && o.color <= 8 ? Math.round(o.color) : 1;
      const label: LabelRow = { id, kind: "label", name: str(o.name), color: c };
      if (hex(o.hex)) label.hex = hex(o.hex);
      if (iconName(o.icon)) label.icon = iconName(o.icon);
      if (o.collapsed === true) label.collapsed = true;
      if (o.layout === "rows" || o.layout === "grid") label.layout = o.layout;
      if (o.sockets_merged === true) label.sockets_merged = true;
      rows.push(label);
      continue;
    }
    if (o.kind !== undefined && o.kind !== "toggle") continue;
    const style = TOGGLE_STYLES.includes(o.style as ToggleStyle) ? (o.style as ToggleStyle) : "switch";
    const out = typeof o.out === "number" && Number.isInteger(o.out) ? o.out : 0;
    const t: ToggleRow = {
      id,
      kind: "toggle",
      name: str(o.name) || id,
      var: str(o.var),
      on: o.on === true,
      pin: o.pin === true,
      out: o.pin === true ? out : 0,
      style,
    };
    if (str(o.on_label)) t.on_label = str(o.on_label);
    if (str(o.off_label)) t.off_label = str(o.off_label);
    if (str(o.needs)) t.needs = str(o.needs);
    if (typeof o.value === "string" && o.value) t.value = o.value;
    if (typeof o.negative === "string" && o.negative.trim()) t.negative = o.negative;
    if (typeof o.off_value === "string" && o.off_value) t.off_value = o.off_value;
    if (typeof o.off_negative === "string" && o.off_negative.trim()) t.off_negative = o.off_negative;
    if (o.upstream === true) t.upstream = true;
    if (TOGGLE_CONTROLS.includes(o.control as ToggleControl)) t.control = o.control as ToggleControl;
    if (o.invert === true) t.invert = true;
    if (o.hide_dot === true) t.hide_dot = true;
    if (o.hide_var === true) t.hide_var = true;
    if (o.ungrouped === true) t.ungrouped = true;
    if (o.visible === true) t.visible = true;
    if (iconName(o.icon)) t.icon = iconName(o.icon);
    if (hex(o.icon_color)) t.icon_color = hex(o.icon_color);
    if (hex(o.text_color)) t.text_color = hex(o.text_color);
    if (hex(o.tint)) t.tint = hex(o.tint);
    if (TOGGLE_LOCKS.includes(o.lock as ToggleLock)) t.lock = o.lock as ToggleLock;
    const targets = parseLockTargets(o.lock_targets);
    if (targets.length) t.lock_targets = targets;
    const groups = Array.isArray(o.groups) ? o.groups.map(str).filter(Boolean) : [];
    if (groups.length) t.groups = [...new Set(groups)];
    const frames = parseFrameMap(o.frames, (v): v is boolean => typeof v === "boolean");
    if (frames) t.frames = frames;
    // Older lock toggles remembered one locked frame (`lock_frame`) and had
    // no frames of their own: on with one becomes off at Base, on there.
    const oldFrame = o.lock_frame;
    if (t.lock && t.on && typeof oldFrame === "number" && Number.isInteger(oldFrame) && oldFrame >= 0 && !t.frames) {
      t.on = false;
      t.frames = { [String(oldFrame)]: true };
    }
    rows.push(t);
  }
  const cfg: TogglesConfig = {
    version: 1,
    mode: d.mode === "one" ? "one" : "any",
    group_var: str(d.group_var),
    rows,
  };
  if (d.group_visible === true) cfg.group_visible = true;
  if (d.group_upstream === true) cfg.group_upstream = true;
  if (d.pick_required === true) cfg.pick_required = true;
  if (PICK_STYLES.includes(d.pick_style as PickStyle) && d.pick_style !== "radio") {
    cfg.pick_style = d.pick_style as Exclude<PickStyle, "radio">;
  }
  if (d.layout === "grid") cfg.layout = "grid";
  if (d.sockets_merged === true) cfg.sockets_merged = true;
  return cfg;
}

/** A toggle that mutes or bypasses acts on the whole graph (a node runs
 *  for every frame or none), so it has one switch for every frame: a frame
 *  click changes its Base. A lock toggle is per frame like any toggle. On a
 *  `wireless` node (no context wire: it runs once, outside the Loop) only a
 *  lock toggle can change per frame; the rest are graph-wide too. */
export function graphWide(t: ToggleRow, wireless = false): boolean {
  return !!t.control || (wireless && !t.lock);
}

/** `cfg` as Context Loop frame `index` (0-based; `null`: Base) sees it:
 *  each toggle with a switch of its own there takes it (`at_frame`). */
export function togglesAtFrame(cfg: TogglesConfig, index: number | null): TogglesConfig {
  if (index === null) return cfg;
  const key = String(index);
  if (!toggleRows(cfg).some((t) => t.frames && key in t.frames)) return cfg;
  return {
    ...cfg,
    rows: cfg.rows.map((r) =>
      r.kind === "toggle" && r.frames && key in r.frames ? { ...r, on: r.frames[key] === true } : r,
    ),
  };
}

/**
 * An edit made while frame `index` is shown, back onto the stored config.
 * `view` is `togglesAtFrame(base, index)`, `next` what the widget sent.
 * A switch that moved goes into that frame only (a toggle that mutes,
 * bypasses or locks changes its Base instead, and keeps no frames); every
 * other change passes through.
 */
export function routeToggleFrameEdit(
  base: TogglesConfig,
  view: TogglesConfig,
  next: TogglesConfig,
  index: number,
  wireless = false,
): TogglesConfig {
  const was = new Map(toggleRows(base).map((t) => [t.id, t]));
  const shown = new Map(toggleRows(view).map((t) => [t.id, t]));
  return {
    ...next,
    rows: next.rows.map((r) => {
      if (r.kind !== "toggle") return r;
      const old = was.get(r.id);
      if (graphWide(r, wireless)) {
        if (!r.frames) return r;
        const rest: ToggleRow = { ...r };
        delete rest.frames;
        return rest;
      }
      if (!old) return r;
      const before = shown.get(r.id)?.on ?? old.on;
      let frames = old.frames;
      if (r.on !== before) frames = withFrameValue(old.frames, index, r.on, old.on);
      const out: ToggleRow = { ...r, on: old.on };
      if (frames) out.frames = frames;
      else delete out.frames;
      return out;
    }),
  };
}

/** `cfg` with toggle `id`'s frame `index` back on Base. In Pick one a
 *  frame's pick is one choice stored on several rows (the pick on, the
 *  rest off), so the whole choice goes back to Base. */
export function revertToggleFrame(cfg: TogglesConfig, id: string, index: number): TogglesConfig {
  const one = cfg.mode === "one";
  return {
    ...cfg,
    rows: cfg.rows.map((r) => {
      if (r.kind !== "toggle" || (!one && r.id !== id) || !r.frames) return r;
      const frames = withoutFrame(r.frames, index);
      const out: ToggleRow = { ...r };
      if (frames) out.frames = frames;
      else delete out.frames;
      return out;
    }),
  };
}

/** Toggle id → the frames (0-based, under `count`) with a switch of their
 *  own. */
export function toggleFrameMarks(cfg: TogglesConfig, count: number): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  const rows = toggleRows(cfg);
  if (cfg.mode === "one") {
    // Pick one: a frame's own pick is one choice, marked on the row it
    // picks (the rows it turned off are part of the same choice). A frame
    // whose values turn every row off is marked on those rows.
    const add = (id: string, k: number): void => {
      (out[id] ??= []).push(k);
    };
    const keys = new Set(rows.flatMap((t) => frameKeys(t.frames, count)));
    for (const k of [...keys].sort((a, b) => a - b)) {
      const own = rows.filter((t) => t.frames && String(k) in t.frames);
      const picked = own.filter((t) => t.frames?.[String(k)] === true);
      for (const t of picked.length ? picked : own) add(t.id, k);
    }
    return out;
  }
  for (const t of rows) {
    const keys = frameKeys(t.frames, count);
    if (keys.length) out[t.id] = keys;
  }
  return out;
}

/** Pick one: the toggle that is on. First match wins: the one the upstream
 *  picked variable names, the first one upstream set on, the first one on,
 *  and with `pick_required` the first toggle (mirror of `picked_id`). */
export function pickedId(cfg: TogglesConfig): string | undefined {
  const toggles = toggleRows(cfg);
  const ids = new Set(toggles.map((t) => t.id));
  if (cfg.forced && ids.has(cfg.forced)) return cfg.forced;
  const up = (cfg.upstream_on ?? []).find((id) => ids.has(id));
  return up ?? toggles.find((t) => t.on)?.id ?? (cfg.pick_required ? toggles[0]?.id : undefined);
}

/** Toggle id → on after `needs` (Any on) or the Pick one rules. */
export function effectiveToggles(cfg: TogglesConfig): Map<string, boolean> {
  const toggles = toggleRows(cfg);
  const out = new Map<string, boolean>();
  if (cfg.mode === "one") {
    const picked = pickedId(cfg);
    for (const t of toggles) out.set(t.id, t.id === picked);
    return out;
  }
  const byId = new Map(toggles.map((t) => [t.id, t]));
  const eff = (id: string, seen: Set<string>): boolean => {
    const memo = out.get(id);
    if (memo !== undefined) return memo;
    const t = byId.get(id);
    if (!t || seen.has(id)) return false;
    const val = t.on && (!t.needs || eff(t.needs, new Set([...seen, id])));
    out.set(id, val);
    return val;
  };
  for (const t of toggles) eff(t.id, new Set());
  return out;
}

/** Whether a toggle writes text (a Value or an Off value), not true/false. */
export function writesText(t: ToggleRow): boolean {
  return !!(t.value || t.off_value);
}

/** Variable → its value (+ the Pick one variable), as the node writes: a
 *  toggle with a Value or an Off value writes the Value while on and the Off
 *  value ("" when none) while off; one with neither writes "true" / "false". */
export function resolveToggles(cfg: TogglesConfig): Record<string, string> {
  const eff = effectiveToggles(cfg);
  const values: Record<string, string> = {};
  for (const t of toggleRows(cfg)) {
    if (!t.var || !VAR_RE.test(t.var)) continue;
    const on = eff.get(t.id) === true;
    values[t.var] = writesText(t) ? (on ? t.value ?? "" : t.off_value ?? "") : on ? "true" : "false";
  }
  if (cfg.mode === "one" && cfg.group_var && VAR_RE.test(cfg.group_var)) {
    const picked = toggleRows(cfg).find((t) => eff.get(t.id));
    values[cfg.group_var] = picked ? picked.value || picked.name : "";
  }
  return values;
}

/** Cross-node internal: each toggle variable's on/off, what `$name.bool`
 *  reads (mirror of `engine/toggles.py::BOOLS_KEY`). */
export const TOGGLE_BOOLS_KEY = "__wp_toggle_bools__";

/** Each toggle variable's on/off, what `$name.bool` reads (mirror of
 *  `engine/toggles.py::bools`); a later row wins. */
export function toggleBools(cfg: TogglesConfig): Record<string, boolean> {
  const eff = effectiveToggles(cfg);
  const out: Record<string, boolean> = {};
  for (const t of toggleRows(cfg)) if (t.var && VAR_RE.test(t.var)) out[t.var] = eff.get(t.id) === true;
  return out;
}

/** Toggle variable → its negative: the Negative while on, the Off negative
 *  while off (mirror of `engine/toggles.py::own_negatives`). */
export function ownToggleNegatives(cfg: TogglesConfig): Record<string, string> {
  const eff = effectiveToggles(cfg);
  const out: Record<string, string> = {};
  for (const t of toggleRows(cfg)) {
    if (!t.var || !VAR_RE.test(t.var)) continue;
    const text = (eff.get(t.id) ? t.negative : t.off_negative)?.trim();
    if (text) out[t.var] = text;
    else delete out[t.var];
  }
  return out;
}

/** Pick one: the picked toggle's negative ("" when none), what the Pick one
 *  variable carries (mirror of `engine/toggles.py::picked_negative`). */
export function pickedToggleNegative(cfg: TogglesConfig): string {
  if (cfg.mode !== "one" || !cfg.group_var || !VAR_RE.test(cfg.group_var)) return "";
  const eff = effectiveToggles(cfg);
  const picked = toggleRows(cfg).find((t) => eff.get(t.id));
  return picked?.negative?.trim() ?? "";
}

/** Variables the node writes that stay out of the prompt (mirror of
 *  `engine/toggles.py::internal_vars`): a toggle not `visible` (the
 *  last row writing a variable decides) and the Pick one variable unless
 *  `group_visible`. */
export function internalToggleVars(cfg: TogglesConfig): Set<string> {
  const flags = new Map<string, boolean>();
  for (const t of toggleRows(cfg)) {
    if (t.var && VAR_RE.test(t.var)) flags.set(t.var, t.visible !== true);
  }
  if (cfg.mode === "one" && cfg.group_var && VAR_RE.test(cfg.group_var)) flags.set(cfg.group_var, !cfg.group_visible);
  return new Set([...flags].filter(([, v]) => v).map(([k]) => k));
}

/** Pinned toggles in slot order (1, 2, …): by `out` when those are 1..N
 *  without gaps or repeats, else row order (the engine does the same). */
export function outputSlots(cfg: TogglesConfig): ToggleRow[] {
  const pinned = toggleRows(cfg).filter((t) => t.pin).slice(0, MAX_OUTPUTS);
  const outs = pinned.map((t) => t.out).sort((a, b) => a - b);
  if (outs.every((o, i) => o === i + 1)) return [...pinned].sort((a, b) => a.out - b.out);
  return pinned;
}

/** The node's 16 BOOLEAN outputs. */
export function outputValues(cfg: TogglesConfig): boolean[] {
  const eff = effectiveToggles(cfg);
  const vals = outputSlots(cfg).map((t) => eff.get(t.id) ?? false);
  return [...vals, ...Array<boolean>(MAX_OUTPUTS - vals.length).fill(false)];
}

/** Same config with every pinned `out` in 1..N (N ≤ 16; pins past 16 are
 *  dropped) and unpinned `out` 0. Keeps valid slots as they are. */
export function normalizeOuts(cfg: TogglesConfig): TogglesConfig {
  let pins = 0;
  const rows = cfg.rows.map((r) => {
    if (r.kind !== "toggle") return r;
    if (r.pin && pins < MAX_OUTPUTS) {
      pins++;
      return r;
    }
    return r.pin || r.out ? { ...r, pin: false, out: 0 } : r;
  });
  const capped = { ...cfg, rows };
  const slots = outputSlots(capped);
  const slotOf = new Map(slots.map((t, i) => [t.id, i + 1]));
  return {
    ...capped,
    rows: rows.map((r) =>
      r.kind === "toggle" && r.pin && r.out !== slotOf.get(r.id) ? { ...r, out: slotOf.get(r.id) ?? 0 } : r,
    ),
  };
}

export interface OutputPlan {
  /** `next` with every `out` set. */
  config: TogglesConfig;
  /** Slots to remove, highest first (each removal shifts later ones). */
  remove: number[];
  /** New slots to add at the end. */
  add: number;
}

/**
 * What to do to the node's outputs to go from `prev` (already normalized)
 * to `next` (an edit: kept toggles carry their old `out`, a new pin any).
 */
export function planOutputs(prev: TogglesConfig, next: TogglesConfig): OutputPlan {
  const prevOut = new Map(toggleRows(prev).filter((t) => t.pin && t.out > 0).map((t) => [t.id, t.out]));
  const stillPinned = new Set(toggleRows(next).filter((t) => t.pin && prevOut.has(t.id)).map((t) => t.id));
  const remove = [...prevOut].filter(([id]) => !stillPinned.has(id)).map(([, o]) => o).sort((a, b) => b - a);
  let used = stillPinned.size;
  let add = 0;
  const rows = next.rows.map((r) => {
    if (r.kind !== "toggle") return r;
    const old = prevOut.get(r.id);
    if (r.pin && old !== undefined) {
      const out = old - remove.filter((x) => x < old).length;
      return out === r.out ? r : { ...r, out };
    }
    if (r.pin && used < MAX_OUTPUTS) {
      used++;
      add++;
      return { ...r, out: used };
    }
    return r.pin || r.out ? { ...r, pin: false, out: 0 } : r;
  });
  return { config: { ...next, rows }, remove, add };
}

/** Would `id` needing `parent` make a loop? */
export function needsLoop(cfg: TogglesConfig, id: string, parent: string): boolean {
  const byId = new Map(toggleRows(cfg).map((t) => [t.id, t]));
  const seen = new Set<string>([id]);
  let cur: string | undefined = parent;
  while (cur) {
    if (seen.has(cur)) return true;
    seen.add(cur);
    cur = byId.get(cur)?.needs;
  }
  return false;
}

/** Problems per toggle id (and `"group"` for the Pick one variable), as the
 *  widget shows them. The engine warns about the same at run time. */
export function toggleProblems(cfg: TogglesConfig): Map<string, string> {
  const out = new Map<string, string>();
  const seen = new Map<string, string>();
  for (const t of toggleRows(cfg)) {
    if (!t.var) {
      out.set(t.id, "No variable: the node writes nothing for this toggle");
      continue;
    }
    if (!VAR_RE.test(t.var)) {
      out.set(t.id, "A variable starts with a letter and has only letters, digits and _");
      continue;
    }
    const other = seen.get(t.var);
    if (other !== undefined) out.set(t.id, `"${other}" also writes $${t.var}; this one wins`);
    else seen.set(t.var, t.name);
  }
  if (cfg.mode === "one" && cfg.group_var) {
    if (!VAR_RE.test(cfg.group_var)) out.set("group", "A variable starts with a letter and has only letters, digits and _");
    else if (seen.has(cfg.group_var)) out.set("group", `A toggle also writes $${cfg.group_var}`);
  }
  return out;
}

export interface ToggleGroup {
  /** null for the toggles above the first label. */
  label: LabelRow | null;
  toggles: ToggleRow[];
}

/** Rows as label groups: toggles belong to the label above them, except an
 *  `ungrouped` one, which starts a run of toggles in no group below it. */
export function groupsOf(cfg: TogglesConfig): ToggleGroup[] {
  const groups: ToggleGroup[] = [{ label: null, toggles: [] }];
  for (const r of cfg.rows) {
    if (r.kind === "label") groups.push({ label: r, toggles: [] });
    else {
      if (r.ungrouped && groups[groups.length - 1].label) groups.push({ label: null, toggles: [] });
      groups[groups.length - 1].toggles.push(r);
    }
  }
  return groups;
}

/** Rows from groups, marking the toggles in no group below a label
 *  `ungrouped` (and no others), so `groupsOf` reads them back the same. */
export function rowsOf(groups: ToggleGroup[]): TogglesItem[] {
  let labelSeen = false;
  const out: TogglesItem[] = [];
  for (const g of groups) {
    if (g.label) {
      labelSeen = true;
      out.push(g.label);
    }
    for (const t of g.toggles) {
      const loose = !g.label && labelSeen;
      if (loose === !!t.ungrouped) out.push(t);
      else if (loose) out.push({ ...t, ungrouped: true });
      else {
        const rest = { ...t };
        delete rest.ungrouped;
        out.push(rest);
      }
    }
  }
  return out;
}

/** Depth of a toggle in its needs chain (0 = needs nothing), for the indent. */
export function needsDepth(cfg: TogglesConfig, id: string): number {
  const byId = new Map(toggleRows(cfg).map((t) => [t.id, t]));
  let depth = 0;
  const seen = new Set<string>([id]);
  let cur = byId.get(id)?.needs;
  while (cur && byId.has(cur) && !seen.has(cur) && depth < 4) {
    seen.add(cur);
    depth++;
    cur = byId.get(cur)?.needs;
  }
  return depth;
}

export const TOGGLES_NODE = "WP_Toggles";

interface TogglesNodeLike {
  widgets?: { name: string; value?: unknown }[];
}

/** The node's config, read off its widget (graph walkers), as Context Loop
 *  frame `frame` (0-based; `null`: Base) runs it. */
export function nodeTogglesConfig(node: TogglesNodeLike, frame: number | null = null): TogglesConfig {
  return togglesAtFrame(parseTogglesConfig(node.widgets?.find((w) => w.name === "wp_toggles")?.value ?? ""), frame);
}

/** What the node writes, for the static chain preview. */
export function staticToggleValues(node: TogglesNodeLike): Record<string, string> {
  return resolveToggles(nodeTogglesConfig(node));
}

/** Each variable the node writes → the negative it carries now ("" for none):
 *  its Negative while on, Off negative while off, and the pick's negative on
 *  the Pick one variable. */
export function staticToggleNegatives(node: TogglesNodeLike): Record<string, string> {
  const cfg = nodeTogglesConfig(node);
  const own = ownToggleNegatives(cfg);
  const picked = pickedToggleNegative(cfg);
  if (picked && cfg.group_var) own[cfg.group_var] = picked;
  const out: Record<string, string> = {};
  for (const v of Object.keys(resolveToggles(cfg))) out[v] = own[v] ?? "";
  return out;
}

/** The node's variables that stay out of the prompt (graph walkers). */
export function staticToggleInternals(node: TogglesNodeLike): Set<string> {
  return internalToggleVars(nodeTogglesConfig(node));
}

/** fixed_values steps standing in for the node (preview API): one for the
 *  variables that show in the prompt, one internal one for the rest. */
export function togglesPreviewModules(node: TogglesNodeLike, frame: number | null = null): Record<string, unknown>[] {
  const cfg = nodeTogglesConfig(node, frame);
  const hidden = internalToggleVars(cfg);
  // Each variable's negative rides along, so the Assembler's negative
  // preview shows what Run sends (the node files them the same way).
  const negs = ownToggleNegatives(cfg);
  const picked = pickedToggleNegative(cfg);
  if (picked && cfg.group_var) negs[cfg.group_var] = picked;
  const all = Object.entries(resolveToggles(cfg)).map(([variable_name, value]) => ({
    variable_name, value, ...(negs[variable_name] ? { negative: negs[variable_name] } : {}),
  }));
  const step = (id: string, entries: typeof all, internal: boolean): Record<string, unknown> => ({
    id, type: "fixed_values", enabled: true,
    meta: { name: "WP Toggles" }, entries, instance: internal ? { internal: true } : {},
  });
  const shown = all.filter((e) => !hidden.has(e.variable_name));
  const kept = all.filter((e) => hidden.has(e.variable_name));
  const out: Record<string, unknown>[] = [];
  if (shown.length) out.push(step("0de1f0fe", shown, false));
  if (kept.length || !shown.length) out.push(step("0de1f0fd", kept, true));
  return out;
}

/** Rows the edit view lists, in order: toggles under a folded label are left out. */
/** The rows with every folded label unfolded whose group holds a toggle
 *  writing one of `vars`, or null when none needs unfolding. */
export function unfoldForVars(cfg: TogglesConfig, vars: readonly string[]): TogglesItem[] | null {
  const want = new Set(vars.filter(Boolean));
  if (!want.size) return null;
  const open = new Set<string>();
  for (const g of groupsOf(cfg)) {
    if (g.label?.collapsed && g.toggles.some((t) => t.var && want.has(t.var))) open.add(g.label.id);
  }
  if (!open.size) return null;
  return cfg.rows.map((r) => (r.kind === "label" && open.has(r.id) ? { ...r, collapsed: false } : r));
}

export function visibleRows(cfg: TogglesConfig): TogglesItem[] {
  return groupsOf(cfg).flatMap((g) => (g.label ? [g.label, ...(g.label.collapsed ? [] : g.toggles)] : g.toggles));
}

/** Where a dragged edit-view row lands: beside row `over`, or `end` below
 *  the last row. */
export type ToggleDropEdge = "before" | "after" | "end";

/**
 * The rows after dropping the edit view's row `fromId` beside `overId`, and
 * the group it lands in (null: none), or null when it can't land there or
 * nothing would change.
 *
 * A toggle beside another toggle joins that toggle's group; after a label it
 * goes first in that group (a folded one unfolds); before a label or at the
 * end it lands below the group above, in no group. A label moves with all
 * its toggles and only lands between groups, never inside one.
 */
export function dropToggleRow(
  cfg: TogglesConfig,
  fromId: string,
  overId: string,
  edge: ToggleDropEdge,
): { rows: TogglesItem[]; group: LabelRow | null } | null {
  const groups = groupsOf(cfg);
  const groupOf = (id: string): ToggleGroup | undefined =>
    groups.find((g) => g.label?.id === id || g.toggles.some((t) => t.id === id));
  const moved = cfg.rows.find((r) => r.id === fromId);
  const over = cfg.rows.find((r) => r.id === overId);
  if (!moved || !over) return null;
  let next: ToggleGroup[];
  let group: LabelRow | null;
  if (moved.kind === "toggle") {
    if (edge !== "end" && over.id === moved.id) return null;
    next = groups.map((g) => ({ label: g.label, toggles: g.toggles.filter((t) => t.id !== moved.id) }));
    const find = (id: string): ToggleGroup | undefined =>
      next.find((g) => g.label?.id === id || g.toggles.some((t) => t.id === id));
    if (edge === "end" || (over.kind === "label" && edge === "before")) {
      // Below the group above: in no group.
      const at = edge === "end" ? next.length : next.findIndex((g) => g.label?.id === over.id);
      const above = next[at - 1];
      if (above && !above.label) above.toggles.push(moved);
      else next.splice(at, 0, { label: null, toggles: [moved] });
      group = null;
    } else if (over.kind === "label") {
      const g = find(over.id);
      if (!g?.label) return null;
      g.toggles.unshift(moved);
      if (g.label.collapsed) g.label = { ...g.label, collapsed: false };
      group = g.label;
    } else {
      const g = find(over.id);
      if (!g) return null;
      const i = g.toggles.findIndex((t) => t.id === over.id);
      g.toggles.splice(edge === "before" ? i : i + 1, 0, moved);
      group = g.label;
    }
  } else {
    // A label lands only between groups: before a label, among toggles in
    // no group, after a group's last toggle (or a folded / empty label), or
    // at the end.
    const own = groupOf(moved.id);
    if (!own) return null;
    const og = groupOf(over.id);
    if (!og) return null;
    const lastOf = (g: ToggleGroup): string | undefined => (g.label?.collapsed ? g.label.id : g.toggles[g.toggles.length - 1]?.id ?? g.label?.id);
    let at: { before: string } | { after: string } | "end";
    if (edge === "end") at = "end";
    else if (over.kind === "label" && edge === "before") at = { before: over.id };
    else if (!og.label) at = edge === "before" ? { before: over.id } : { after: over.id };
    else if (edge === "after" && lastOf(og) === over.id) at = { after: over.id };
    else return null;
    if (og === own && at !== "end") return null;
    const rest = groups.filter((g) => g !== own);
    next = [];
    let placed = false;
    const put = (): void => { next.push(own); placed = true; };
    for (const g of rest) {
      if (at !== "end" && "before" in at && g.label?.id === at.before) put();
      if (at !== "end" && !g.label && g.toggles.some((t) => t.id === ("before" in at ? at.before : at.after))) {
        const key = "before" in at ? at.before : at.after;
        const i = g.toggles.findIndex((t) => t.id === key) + ("before" in at ? 0 : 1);
        const head = g.toggles.slice(0, i);
        const tail = g.toggles.slice(i);
        if (head.length || !next.length) next.push({ label: null, toggles: head });
        put();
        if (tail.length) next.push({ label: null, toggles: tail });
        continue;
      }
      next.push(g);
      if (at !== "end" && "after" in at && g.label && lastOf(g) === at.after) put();
    }
    if (!placed) put();
    group = own.label;
  }
  const rows = rowsOf(next.filter((g, i) => i === 0 || g.label || g.toggles.length));
  const same = rows.length === cfg.rows.length && rows.every((r, i) => {
    const o = cfg.rows[i];
    return o?.id === r.id && (r.kind !== "toggle" || o.kind !== "toggle" || !!r.ungrouped === !!o.ungrouped)
      && (r.kind !== "label" || o.kind !== "label" || !!r.collapsed === !!o.collapsed);
  });
  return same ? null : { rows, group };
}

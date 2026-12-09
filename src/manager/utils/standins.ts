/**
 * Test Runner stand-ins: WP nodes the scenario pretends sit upstream of the
 * stack (`wp_nodes/standins.py` runs the real nodes). This file holds the
 * pure parts the UI needs: labels, a fresh spec per kind, where a new one
 * goes, and which `$vars` each one writes (so the stack's "not set earlier"
 * hints count them like pins).
 */
import type { StandinKind, StandinSpec } from "../api/types";

/** Server cap (`MAX_STANDINS`). */
export const MAX_STANDINS = 12;
/** Server cap on Loop frames (`MAX_FRAMES`). */
export const MAX_FRAMES = 999;

export interface StandinMeta {
  label: string;
  icon: string;
  /** One line under the menu item. */
  hint: string;
}

export const STANDIN_META: Record<StandinKind, StandinMeta> = {
  loop: { label: "Context Loop", icon: "pi-replay", hint: "Run every seed on each frame, like a WP Context Loop" },
  toggles: { label: "WP Toggles", icon: "pi-check-square", hint: "On/off switches that write $vars" },
  slider: { label: "WP Slider", icon: "pi-sliders-h", hint: "Numbers that write $vars (and $name.num)" },
  slider2d: { label: "WP Slider 2D", icon: "pi-th-large", hint: "A pad set up by the AI or an agent" },
  slider3d: { label: "WP Slider 3D", icon: "pi-box", hint: "A pad set up by the AI or an agent" },
  seeds: { label: "WP Seeds", icon: "pi-hashtag", hint: "Named seeds; the stack can take its seed from one" },
  model: { label: "WP Model Info", icon: "pi-microchip", hint: "Pretend a model is loaded: $model_family, …" },
  values: { label: "Values", icon: "pi-pencil", hint: "Plain $vars, as an Injector or earlier Context passes in" },
};

/** Kinds the Add stand-in menu offers (2D/3D pads come from JSON only). */
export const MENU_KINDS: StandinKind[] = ["loop", "toggles", "slider", "seeds", "model", "values"];

export function newStandin(kind: StandinKind): StandinSpec {
  switch (kind) {
    case "loop": return { kind, count: 4, seed: 0, var: "iteration" };
    case "toggles": return { kind, rows: [{ var: "", on: true }] };
    case "slider":
    case "slider2d":
    case "slider3d": return { kind, rows: [{ var: "", value: 0 }] };
    case "seeds": return { kind, rows: [{ name: "", seed: 0 }] };
    case "model": return { kind, family: "", variant: "", name: "" };
    case "values": return { kind, values: { "": "" } };
  }
}

/** A Loop has no context input, so it always goes first; others go last. */
export function addStandin(list: StandinSpec[], spec: StandinSpec): StandinSpec[] {
  if (list.length >= MAX_STANDINS) return list;
  if (spec.kind === "loop") {
    if (list.some((s) => s.kind === "loop")) return list;
    return [spec, ...list];
  }
  return [...list, spec];
}

/** Set up from a node's own widget JSON (the AI or an agent wrote it). */
export function fromConfig(spec: StandinSpec): boolean {
  return "config" in spec && !!spec.config;
}

const clean = (v: string): string => v.trim().replace(/^\$/, "");

/** The `$vars` the stand-ins write, for the stack's unset hints. A
 *  config-set stand-in counts as writing nothing we can see. */
export function standinWrites(list: StandinSpec[]): string[] {
  const out = new Set<string>();
  for (const s of list) {
    if (fromConfig(s)) continue;
    switch (s.kind) {
      case "loop": out.add(clean(s.var ?? "iteration") || "iteration"); break;
      case "toggles":
      case "slider":
      case "slider2d":
      case "slider3d": for (const r of s.rows) if (clean(r.var)) out.add(clean(r.var)); break;
      case "model": out.add("model_family"); out.add("model_variant"); out.add("model_name"); break;
      case "values": for (const k of Object.keys(s.values)) if (clean(k)) out.add(clean(k)); break;
      case "seeds": break;
    }
  }
  return [...out];
}

/** What goes to the server: rows with no name dropped, `$` stripped. */
export function standinsForRun(list: StandinSpec[]): StandinSpec[] {
  return list.map((s): StandinSpec => {
    if (fromConfig(s)) return s;
    switch (s.kind) {
      case "loop": return { ...s, var: clean(s.var ?? "") || "iteration" };
      case "toggles": return { ...s, rows: s.rows.filter((r) => clean(r.var)).map((r) => ({ ...r, var: clean(r.var) })) };
      case "slider":
      case "slider2d":
      case "slider3d": return { ...s, rows: s.rows.filter((r) => clean(r.var)).map((r) => ({ ...r, var: clean(r.var) })) };
      case "seeds": {
        const rows = s.rows.filter((r) => r.name.trim()).map((r) => ({ ...r, name: r.name.trim() }));
        const use = s.use && rows.some((r) => r.name === s.use) ? s.use : undefined;
        return use ? { kind: "seeds", rows, use } : { kind: "seeds", rows };
      }
      case "model": return { ...s, family: s.family.trim(), variant: s.variant.trim(), name: s.name.trim() };
      case "values": return {
        kind: "values",
        values: Object.fromEntries(Object.entries(s.values).filter(([k]) => clean(k)).map(([k, v]) => [clean(k), v])),
      };
    }
  });
}

/** Frames the stand-ins make per seed (1 without a Loop). */
export function standinFrames(list: StandinSpec[]): number {
  const loop = list.find((s) => s.kind === "loop");
  return loop && loop.kind === "loop" ? Math.max(1, loop.count) : 1;
}

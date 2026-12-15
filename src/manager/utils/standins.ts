/**
 * Test Runner stand-ins: WP nodes the scenario pretends are wired in
 * (`wp_nodes/standins.py` runs the real nodes). A stand-in is a stack item
 * (`{ standin: spec }`) and runs where it sits: the modules above it run
 * first, as one WP Context, it runs on what they wrote, and the modules
 * below start from what it hands over. A Loop has no context input, so it is
 * always the first item.
 *
 * This file holds the pure parts the UI needs: labels, a fresh spec per kind,
 * where a new one goes, which `$vars` each writes (so the stack's "not set
 * earlier" hints count them where they sit), the quick edit of a spec that
 * carries a node's own settings (`config`), and the cleanup before a run.
 */
import type {
  ScenarioStackItem, StandinKind, StandinSpec, StandinStackItem,
} from "../api/types";

/** Stand-ins one stack may hold (server `MAX_STANDINS`). */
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
  toggles: { label: "WP Toggles", icon: "pi-check-square", hint: "Switches that write $vars" },
  slider: { label: "WP Slider", icon: "pi-sliders-h", hint: "Numbers that write $vars (and $name.num)" },
  slider2d: { label: "WP Slider 2D", icon: "pi-th-large", hint: "A pad; import it from a workflow" },
  slider3d: { label: "WP Slider 3D", icon: "pi-box", hint: "A pad; import it from a workflow" },
  seeds: { label: "WP Seeds", icon: "pi-hashtag", hint: "Named seeds; the stack can take its seed from one" },
  model: { label: "WP Model Info", icon: "pi-microchip", hint: "Pretend a model is loaded: $model_family, …" },
  values: { label: "Values", icon: "pi-pencil", hint: "Plain $vars, as an earlier Context passes in" },
  injector: { label: "Context Injector", icon: "pi-sign-in", hint: "Rows with templates and negatives, fed by its sockets" },
};

/** Kinds the Add stand-in menu offers (2D/3D pads come from a workflow). */
export const MENU_KINDS: StandinKind[] = ["loop", "toggles", "slider", "injector", "seeds", "model", "values"];

export function isStandinItem(item: ScenarioStackItem): item is StandinStackItem {
  return "standin" in item && typeof item.standin === "object" && item.standin !== null;
}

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
    case "injector": return {
      kind,
      inputs: { input_0: "" },
      config: { version: 1, rows: [{ id: "r0", kind: "socket", slot_name: "input_0", binding: "", enabled: true }] },
    };
  }
}

/** The stack with a new stand-in: a Loop goes first (one per stack), the
 *  rest at the end. The stack is returned as it was when it can't take it. */
export function addStandin(stack: ScenarioStackItem[], spec: StandinSpec): ScenarioStackItem[] {
  const standins = stack.filter(isStandinItem);
  if (standins.length >= MAX_STANDINS) return stack;
  if (spec.kind === "loop") {
    if (standins.some((s) => s.standin.kind === "loop")) return stack;
    return [{ standin: spec }, ...stack];
  }
  return [...stack, { standin: spec }];
}

/** Where a dragged item may land: never above a Loop, and a Loop never
 *  leaves the top. */
export function canMove(stack: ScenarioStackItem[], from: number, to: number): boolean {
  const moving = stack[from];
  if (!moving || to < 0 || to >= stack.length || from === to) return false;
  if (isStandinItem(moving) && moving.standin.kind === "loop") return false;
  const first = stack[0];
  return !(to === 0 && first && isStandinItem(first) && first.standin.kind === "loop");
}

/** Set up from a node's own widget JSON (a workflow, the AI or an agent). */
export function fromConfig(spec: StandinSpec): boolean {
  return !!spec.config && typeof spec.config === "object";
}

/** What a stand-in card is called: the node's title, else its kind. */
export function standinName(spec: StandinSpec): string {
  return spec.label?.trim() || STANDIN_META[spec.kind].label;
}

const clean = (v: string): string => v.trim().replace(/^\$/, "");
type Row = Record<string, unknown>;
const configRows = (spec: StandinSpec): Row[] =>
  (Array.isArray(spec.config?.rows) ? spec.config.rows : []).filter(
    (r): r is Row => !!r && typeof r === "object",
  );
const str = (v: unknown): string => (typeof v === "string" ? v : "");

/** The `$vars` one stand-in writes. */
export function standinWritesOne(s: StandinSpec): string[] {
  const out = new Set<string>();
  const add = (v: unknown): void => { const c = clean(str(v)); if (c) out.add(c); };
  if (fromConfig(s)) {
    if (s.kind === "loop") add(s.config?.iteration_var_name ?? "iteration");
    for (const r of configRows(s)) {
      if (s.kind === "injector") { if (r.enabled !== false) add(r.binding); }
      else if (s.kind === "toggles" && r.kind !== "label") add(r.var);
      else if (s.kind.startsWith("slider") && r.kind !== "label") add(r.var);
    }
    if (s.kind === "toggles" && s.config?.mode === "one") add(s.config.group_var);
  }
  switch (s.kind) {
    case "loop": if (!fromConfig(s)) add(s.var ?? "iteration"); break;
    case "toggles":
    case "slider":
    case "slider2d":
    case "slider3d": if (!fromConfig(s)) for (const r of s.rows) add(r.var); break;
    case "model": out.add("model_family"); out.add("model_variant"); out.add("model_name"); break;
    case "values": for (const k of Object.keys(s.values)) add(k); break;
    case "seeds":
    case "injector": break;
  }
  return [...out];
}

/** The `$vars` a list of stand-ins writes. */
export function standinWrites(list: StandinSpec[]): string[] {
  return [...new Set(list.flatMap(standinWritesOne))];
}

/** One stand-in as the server takes it: rows with no name dropped, `$`
 *  stripped; a config-set one goes as it is. */
export function standinForRun(s: StandinSpec): StandinSpec {
  if (fromConfig(s) && s.kind !== "loop" && s.kind !== "seeds" && s.kind !== "injector") return s;
  switch (s.kind) {
    case "loop": return { ...s, var: clean(s.var ?? "") || "iteration" };
    case "toggles": return { ...s, rows: s.rows.filter((r) => clean(r.var)).map((r) => ({ ...r, var: clean(r.var) })) };
    case "slider":
    case "slider2d":
    case "slider3d": return { ...s, rows: s.rows.filter((r) => clean(r.var)).map((r) => ({ ...r, var: clean(r.var) })) };
    case "seeds": {
      const rows = s.rows.filter((r) => r.name.trim()).map((r) => ({ ...r, name: r.name.trim() }));
      const names = new Set([...rows.map((r) => r.name), ...configRows(s).map((r) => str(r.name).trim())]);
      const out = { ...s, rows };
      if (!(s.use && names.has(s.use))) delete out.use;
      return out;
    }
    case "model": return { ...s, family: s.family.trim(), variant: s.variant.trim(), name: s.name.trim() };
    case "values": return {
      ...s,
      values: Object.fromEntries(Object.entries(s.values).filter(([k]) => clean(k)).map(([k, v]) => [clean(k), v])),
    };
    case "injector": return s;
  }
}

/** The stack as the server takes it. */
export function stackForRun(stack: ScenarioStackItem[]): ScenarioStackItem[] {
  return stack.map((item) => (isStandinItem(item) ? { ...item, standin: standinForRun(item.standin) } : item));
}

/** Frames the stack's Loop makes per seed (1 without one). */
export function standinFrames(stack: ScenarioStackItem[]): number {
  const first = stack[0];
  if (!first || !isStandinItem(first) || first.standin.kind !== "loop" || first.enabled === false) return 1;
  return Math.max(1, first.standin.count);
}

/** A card's one-line detail: what it writes, or how it is set up. */
export function standinDetail(s: StandinSpec): string {
  if (s.kind === "loop") return `${s.count} frame${s.count === 1 ? "" : "s"}`;
  if (s.kind === "seeds") {
    const n = fromConfig(s) ? configRows(s).filter((r) => r.kind !== "label").length : s.rows.length;
    return s.use ? `${n} seed${n === 1 ? "" : "s"} · stack seed from ${s.use}` : `${n} seed${n === 1 ? "" : "s"}`;
  }
  const writes = standinWritesOne(s);
  if (!writes.length) return fromConfig(s) ? "node settings" : "writes nothing yet";
  const shown = writes.slice(0, 3).map((v) => `$${v}`).join(", ");
  return writes.length > 3 ? `${shown} +${writes.length - 3}` : shown;
}

/* ------------------------- quick edit (config) ------------------------- */

/** One row of a config-set stand-in the quick edit can change. `row` is its
 *  index in `config.rows`. */
export interface QuickRow {
  row: number;
  /** The `$var` (toggle, slider, injector binding) or seed name. */
  name: string;
  /** toggle → on; slider/seed → number; injector → socket text. */
  field: "on" | "number" | "input";
  on?: boolean;
  value?: number;
  /** Injector: the socket the row reads (`input_0`), its template / negative. */
  slot?: string;
  template?: string;
  negative?: string;
  /** Has values of its own on some frames (Base is what this edits). */
  perFrame?: boolean;
  min?: number;
  max?: number;
}

const numOr = (v: unknown, d: number): number => (typeof v === "number" && Number.isFinite(v) ? v : d);
const hasFrames = (r: Row): boolean =>
  !!r.frames && typeof r.frames === "object" && Object.keys(r.frames as object).length > 0;

export function quickRows(s: StandinSpec): QuickRow[] {
  if (!fromConfig(s)) return [];
  const out: QuickRow[] = [];
  configRows(s).forEach((r, row) => {
    if (r.kind === "label") return;
    if (s.kind === "toggles") {
      out.push({ row, name: str(r.var) || str(r.name), field: "on", on: r.on !== false, perFrame: hasFrames(r) });
    } else if (s.kind === "slider" || s.kind === "slider2d" || s.kind === "slider3d") {
      out.push({
        row, name: str(r.var) || str(r.name), field: "number", value: numOr(r.value, 0),
        min: numOr(r.min, 0), max: numOr(r.max, 100), perFrame: hasFrames(r),
      });
    } else if (s.kind === "seeds") {
      out.push({ row, name: str(r.name), field: "number", value: numOr(r.value, 0), min: 0 });
    } else if (s.kind === "injector") {
      const slot = str(r.slot_name);
      out.push({
        row, name: str(r.binding), field: "input", slot,
        template: str(r.template), negative: str(r.negative),
      });
    }
  });
  return out;
}

/** The spec with one config row patched (a deep copy; the rest kept). */
export function patchConfigRow(s: StandinSpec, row: number, patch: Row): StandinSpec {
  const config = JSON.parse(JSON.stringify(s.config ?? {})) as Record<string, unknown>;
  const rows = Array.isArray(config.rows) ? (config.rows as Row[]) : [];
  const target = rows[row];
  if (!target) return s;
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === "") delete target[k];
    else target[k] = v;
  }
  config.rows = rows;
  return { ...s, config };
}

/** Injector: what a socket carries in this run. */
export function setInput(s: StandinSpec, slot: string, text: string): StandinSpec {
  if (s.kind !== "injector") return s;
  return { ...s, inputs: { ...s.inputs, [slot]: text } };
}

/** Injector: a new socket row reading the next free `input_N`. */
export function addInjectorRow(s: StandinSpec): StandinSpec {
  if (s.kind !== "injector") return s;
  const config = JSON.parse(JSON.stringify(s.config ?? { version: 1, rows: [] })) as Record<string, unknown>;
  const rows = Array.isArray(config.rows) ? (config.rows as Row[]) : [];
  const used = new Set([...rows.map((r) => str(r.slot_name)), ...Object.keys(s.inputs)]);
  let n = 0;
  while (used.has(`input_${n}`)) n++;
  const slot = `input_${n}`;
  const ids = new Set(rows.map((r) => str(r.id)));
  let k = rows.length;
  while (ids.has(`r${k}`)) k++;
  rows.push({ id: `r${k}`, kind: "socket", slot_name: slot, binding: "", enabled: true });
  config.rows = rows;
  return { ...s, config, inputs: { ...s.inputs, [slot]: "" } };
}

/** Import: specs from a workflow come with `config`; give them the shape
 *  the editor expects (empty shorthand rows). */
export function normaliseImported(s: StandinSpec): StandinSpec {
  const raw = s as unknown as Record<string, unknown>;
  if ((s.kind === "toggles" || s.kind.startsWith("slider") || s.kind === "seeds") && !Array.isArray(raw.rows)) {
    return { ...s, rows: [] } as unknown as StandinSpec;
  }
  if (s.kind === "injector" && (!raw.inputs || typeof raw.inputs !== "object")) {
    return { ...s, inputs: {} };
  }
  return s;
}

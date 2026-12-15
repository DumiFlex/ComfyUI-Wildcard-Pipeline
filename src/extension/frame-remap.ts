/**
 * Moving per-frame values with a Context Loop's sweep.
 *
 * A sweep frame number means a combination of the swept options. When the
 * sweep changes (an option ticked or unticked, an axis added, the limit
 * moved), the Loop moves its own seed locks and bypassed frames with their
 * combination (`remapSweepFrames`). Every node the Loop drives keeps frame
 * values too: a WP Context's per-frame rows, switches and locks, WP Toggles
 * and Slider frame values, WP Seeds frame locks and a WP Prompt Assembler's
 * frame prompts. This moves them the same way, so a value set for "close-up,
 * golden hour" stays on that combination; one whose combination no longer
 * runs goes.
 *
 * Works on the stored JSON as it is (unknown fields kept), never on parsed
 * configs, so a newer field rides along untouched.
 */

/** Old 0-based frame → its new frame, or undefined when it no longer runs. */
export type FrameMove = (frame: number) => number | undefined;

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** A `{"<frame>": value}` map with every key moved; the input when nothing moved. */
export function moveFrameMap<T>(map: Record<string, T>, move: FrameMove): Record<string, T> {
  const out: Record<string, T> = {};
  let changed = false;
  for (const [k, v] of Object.entries(map)) {
    if (!/^\d+$/.test(k)) {
      out[k] = v;
      continue;
    }
    const to = move(Number(k));
    if (to === undefined) {
      changed = true;
      continue;
    }
    if (String(to) !== k) changed = true;
    out[String(to)] = v;
  }
  return changed ? out : map;
}

/** A list of frames with each moved (sorted, deduped); the input when nothing moved. */
export function moveFrameList(list: unknown[], move: FrameMove): unknown[] {
  const nums = list.filter((i): i is number => Number.isInteger(i));
  const moved = [...new Set(nums.map(move).filter((i): i is number => i !== undefined))].sort((a, b) => a - b);
  const same = moved.length === list.length && moved.every((v, i) => v === list[i]);
  return same ? list : moved;
}

/** `obj[key]` moved as a frame map (an object) or a frame list (an array). */
function moveField(obj: Obj, key: string, move: FrameMove): boolean {
  const v = obj[key];
  let next: unknown = v;
  if (isObj(v)) next = moveFrameMap(v, move);
  else if (Array.isArray(v)) next = moveFrameList(v, move);
  else if (typeof v === "number" && Number.isInteger(v)) next = move(v);
  if (next === v) return false;
  if (next === undefined) delete obj[key];
  else obj[key] = next;
  return true;
}

/** A WP Context's `wp_modules` value: each row's per-frame patches and
 *  switches, and the frames a lock toggle locked it on. */
function moveContext(data: Obj, move: FrameMove): boolean {
  let changed = false;
  for (const m of Array.isArray(data.modules) ? data.modules : []) {
    if (!isObj(m)) continue;
    for (const key of ["iteration_overrides", "frame_enabled", "disabled_frames"]) {
      if (moveField(m, key, move)) changed = true;
    }
    const ui = isObj(m.instance) && isObj(m.instance._ui) ? m.instance._ui : null;
    if (ui) {
      for (const key of ["locked_frames", "locked_frame"]) {
        if (moveField(ui, key, move)) changed = true;
      }
    }
  }
  return changed;
}

/** A Toggles / Slider / Seeds value: each row's `key` frame map. */
function moveRows(data: Obj, key: string, move: FrameMove): boolean {
  let changed = false;
  for (const r of Array.isArray(data.rows) ? data.rows : []) {
    if (isObj(r) && moveField(r, key, move)) changed = true;
  }
  return changed;
}

/** The widget (by name) that holds a node type's frame values, and how to move them. */
const BY_TYPE: Record<string, { widget: string; move: (data: Obj, move: FrameMove) => boolean }> = {
  WP_Context: { widget: "wp_modules", move: moveContext },
  WP_Toggles: { widget: "wp_toggles", move: (d, m) => moveRows(d, "frames", m) },
  WP_Slider: { widget: "wp_sliders", move: (d, m) => moveRows(d, "frames", m) },
  WP_Slider2D: { widget: "wp_sliders", move: (d, m) => moveRows(d, "frames", m) },
  WP_Slider3D: { widget: "wp_sliders", move: (d, m) => moveRows(d, "frames", m) },
  WP_Seeds: { widget: "wp_seeds", move: (d, m) => moveRows(d, "locks", m) },
  WP_PromptAssembler: { widget: "wp_frames", move: (d, m) => {
    const next = moveFrameMap(d, m);
    if (next === d) return false;
    for (const k of Object.keys(d)) delete d[k];
    Object.assign(d, next);
    return true;
  } },
};

/** Whether nodes of `type` keep frame values this module moves. */
export function keepsFrameValues(type: string | undefined): boolean {
  return !!type && Object.prototype.hasOwnProperty.call(BY_TYPE, type);
}

/** The widget a node type keeps its frame values in, or null. */
export function frameValueWidget(type: string | undefined): string | null {
  return type && Object.prototype.hasOwnProperty.call(BY_TYPE, type) ? (BY_TYPE[type]?.widget ?? null) : null;
}

/**
 * A node's stored widget value with its frame values moved, or null when
 * nothing moved (or the value isn't JSON of the expected kind).
 */
export function moveNodeFrames(type: string, raw: unknown, move: FrameMove): string | null {
  const how = BY_TYPE[type];
  if (!how || typeof raw !== "string" || !raw.trim()) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(data)) return null;
  return how.move(data, move) ? JSON.stringify(data) : null;
}

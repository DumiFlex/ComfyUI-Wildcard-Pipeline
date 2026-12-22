/**
 * Per-frame prompt and negative for WP Prompt Assembler. Inside a Context
 * Loop a frame may have its own template and / or negative template; frames
 * without one use the node's own (Base). Stored on the node's `wp_frames`
 * input as `{"<0-based frame>": {"template"?: text, "negative"?: text}}`
 * (`""` when there are none). The engine swaps them in with
 * `engine/assembler_frames.py:at_frame`. The same value holds the node's
 * Format switch: `"format": "json"` for a JSON prompt, absent for text.
 *
 * Pure module: no DOM, no Vue.
 */
import { frameKeys } from "./frame-values";

export type FrameTextKey = "template" | "negative";
export const FRAME_TEXT_KEYS: readonly FrameTextKey[] = ["template", "negative"];
export interface FrameTexts { template?: string; negative?: string }
export type AssemblerFrames = Record<string, FrameTexts>;

function stored(raw: unknown): Record<string, unknown> {
  let data = raw;
  if (typeof raw === "string") {
    if (!raw.trim()) return {};
    try {
      data = JSON.parse(raw);
    } catch {
      return {};
    }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  return data as Record<string, unknown>;
}

/** Whether the stored value says the node writes a JSON prompt. */
export function isJsonFormat(raw: unknown): boolean {
  return stored(raw).format === "json";
}

/** The stored value (a JSON string or object) as frames; anything broken
 *  is dropped quietly. */
export function parseAssemblerFrames(raw: unknown): AssemblerFrames {
  const out: AssemblerFrames = {};
  for (const [k, v] of Object.entries(stored(raw))) {
    if (!/^\d+$/.test(k) || !v || typeof v !== "object" || Array.isArray(v)) continue;
    const entry: FrameTexts = {};
    for (const key of FRAME_TEXT_KEYS) {
      const text = (v as Record<string, unknown>)[key];
      if (typeof text === "string") entry[key] = text;
    }
    if (Object.keys(entry).length) out[String(Number(k))] = entry;
  }
  return out;
}

/** What the node stores: `""` for a text prompt with no frames, else the
 *  frames in order and `"format": "json"` for a JSON prompt. */
export function serializeAssemblerFrames(frames: AssemblerFrames, json = false): string {
  const keys = frameKeys(frames);
  if (!keys.length && !json) return "";
  const out: Record<string, FrameTexts | string> = {};
  if (json) out.format = "json";
  for (const k of keys) {
    const e = frames[String(k)];
    if (e) out[String(k)] = e;
  }
  return JSON.stringify(out);
}

/** The text frame `index` uses (`null`: Base). */
export function frameTextAt(frames: AssemblerFrames, index: number | null, key: FrameTextKey, base: string): string {
  if (index === null) return base;
  return frames[String(index)]?.[key] ?? base;
}

/** `frames` with frame `index`'s own `key` text set to `text`; the Base text
 *  drops it (the frame follows Base again). */
export function withFrameText(
  frames: AssemblerFrames,
  index: number,
  key: FrameTextKey,
  text: string,
  base: string,
): AssemblerFrames {
  const k = String(index);
  const entry: FrameTexts = { ...(frames[k] ?? {}) };
  if (text === base) delete entry[key];
  else entry[key] = text;
  const next: AssemblerFrames = { ...frames };
  if (Object.keys(entry).length) next[k] = entry;
  else delete next[k];
  return next;
}

/** `frames` with frame `index` back on Base for `key` (both when omitted). */
export function withoutFrameText(frames: AssemblerFrames, index: number, key?: FrameTextKey): AssemblerFrames {
  const k = String(index);
  if (!frames[k]) return frames;
  const entry: FrameTexts = { ...frames[k] };
  if (key) delete entry[key];
  const next: AssemblerFrames = { ...frames };
  if (key && Object.keys(entry).length) next[k] = entry;
  else delete next[k];
  return next;
}

/** Which texts frame `index` has of its own. */
export function ownTextsAt(frames: AssemblerFrames, index: number | null): FrameTextKey[] {
  if (index === null) return [];
  const e = frames[String(index)];
  return e ? FRAME_TEXT_KEYS.filter((key) => e[key] !== undefined) : [];
}

/** For the frame bar: each text → the frames (below `count`) with their own. */
export function assemblerFrameMarks(frames: AssemblerFrames, count: number): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  for (const key of FRAME_TEXT_KEYS) {
    const on = frameKeys(frames, count).filter((k) => frames[String(k)]?.[key] !== undefined);
    if (on.length) out[key] = on;
  }
  return out;
}

/** Every frame's own `key` text, one per line (frames in order). Checks
 *  that read an Assembler's template (missing variables, library use, the
 *  agent's reads) scan these beside the node's own text, since a frame's
 *  prompt runs on that frame. */
export function frameTextsJoined(raw: unknown, key: FrameTextKey): string {
  const frames = parseAssemblerFrames(raw);
  return frameKeys(frames)
    .map((k) => frames[String(k)]?.[key])
    .filter((t): t is string => typeof t === "string" && t !== "")
    .join("\n");
}

/** The node's own `key` text with every frame's own text after it. */
export function withFrameTexts(base: string, raw: unknown, key: FrameTextKey): string {
  const extra = frameTextsJoined(raw, key);
  return extra ? (base ? `${base}\n${extra}` : extra) : base;
}

/** Frames (0-based, under `count`) whose own `key` text runs instead of a
 *  wired input: a frame's own text wins over the wire at run time
 *  (`engine/assembler_frames.py::at_frame`). */
export function framesOverWire(frames: AssemblerFrames, count: number, key: FrameTextKey): number[] {
  return frameKeys(frames, count).filter((k) => frames[String(k)]?.[key] !== undefined);
}

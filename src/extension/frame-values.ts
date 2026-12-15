/**
 * Per-frame values for WP Toggles and WP Slider / 2D / 3D rows: inside a
 * Context Loop a row may give a frame its own value (`frames`, keyed by the
 * 0-based frame index as a string). Frames not listed use the row's own
 * value (Base). The engine swaps them in with `toggles.at_frame` /
 * `sliders.at_frame`; the canvas shows and edits the frame picked in the
 * Loop's Edit frame (`context-loop/frame-cursor.ts`).
 */

export type FrameMap<T> = Record<string, T>;

/** A stored `frames` object, keeping only frame-index keys whose value
 *  passes `ok`. `undefined` when nothing is left. */
export function parseFrameMap<T>(raw: unknown, ok: (v: unknown) => v is T): FrameMap<T> | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const out: FrameMap<T> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d+$/.test(k) && ok(v)) out[String(Number(k))] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

/** The frame being edited: the Loop's cursor while it names one of the
 *  `count` frames of a loop that runs more than one, else `null` (Base). */
export function frameIndex(cursor: number | null, count: number): number | null {
  return cursor !== null && count > 1 && cursor >= 0 && cursor < count ? cursor : null;
}

/** The value on frame `index` (`null`: Base). */
export function valueAt<T>(frames: FrameMap<T> | undefined, index: number | null, base: T): T {
  if (index === null || !frames) return base;
  const v = frames[String(index)];
  return v === undefined ? base : v;
}

/** `frames` with frame `index` set to `value`; a value equal to `base`
 *  drops the frame (it follows Base again). `undefined` when empty. */
export function withFrameValue<T>(
  frames: FrameMap<T> | undefined,
  index: number,
  value: T,
  base: T,
): FrameMap<T> | undefined {
  const next: FrameMap<T> = { ...(frames ?? {}) };
  if (value === base) delete next[String(index)];
  else next[String(index)] = value;
  return Object.keys(next).length ? next : undefined;
}

/** `frames` without frame `index` (`undefined` when empty). */
export function withoutFrame<T>(frames: FrameMap<T> | undefined, index: number): FrameMap<T> | undefined {
  if (!frames || !(String(index) in frames)) return frames;
  const next: FrameMap<T> = { ...frames };
  delete next[String(index)];
  return Object.keys(next).length ? next : undefined;
}

/** The 0-based frames with a value of their own, in order; with `count`,
 *  only frames the loop runs. */
export function frameKeys(frames: FrameMap<unknown> | undefined, count?: number): number[] {
  if (!frames) return [];
  return Object.keys(frames)
    .map(Number)
    .filter((i) => count === undefined || i < count)
    .sort((a, b) => a - b);
}

/** "#2, #4" for 0-based frames 1 and 3. */
export function frameList(frames: readonly number[]): string {
  return frames.map((i) => `#${i + 1}`).join(", ");
}

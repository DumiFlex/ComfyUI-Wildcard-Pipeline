import type { ModuleEntry } from "../../widgets/_shared";
import { setFrameOverride, clearFrameOverride, withFrameInstance } from "./frame-overrides";

type Instance = NonNullable<ModuleEntry["instance"]>;

/** Module kinds whose value lock holds only their `@{}` picks. */
export const REFS_LOCK_KINDS: ReadonlySet<string> = new Set(["combine", "derivation"]);

/** The row lock's three states: roll freely, lock the seed (same roll while
 *  nothing else changes), lock the value (always the option the last run
 *  picked, whatever the seed or the rules above it do). */
export type LockState = "off" | "seed" | "value";

/** What a value lock holds: one option id, or a multi-pick row's ids in
 *  pick order. */
export type LockPick = string | readonly string[];

/** What a value lock holds inside its option(s): the seed the text rolled
 *  on and each nested `@{}` pick by its spot (any depth), from the run it
 *  was taken from, so the nested refs stay put too. */
export interface LockedRefs { seed: number; picks: Record<string, string | string[]> }

/** `raw` as a `LockedRefs` worth storing, or null (no nested picks). */
export function cleanRefs(raw: unknown): LockedRefs | null {
  if (!raw || typeof raw !== "object") return null;
  const { seed, picks } = raw as { seed?: unknown; picks?: unknown };
  if (typeof seed !== "number" || !picks || typeof picks !== "object") return null;
  const out: Record<string, string | string[]> = {};
  for (const [k, v] of Object.entries(picks)) {
    if (typeof v === "string" && v) out[k] = v;
    else if (Array.isArray(v)) {
      const ids = v.filter((i): i is string => typeof i === "string" && !!i);
      if (ids.length) out[k] = ids;
    }
  }
  return Object.keys(out).length ? { seed, picks: out } : null;
}

/** The option ids a value lock holds (one for a single pick), or none. */
export function lockedOptionIds(inst: Instance | undefined): string[] {
  if (typeof inst?.locked_option_id === "string" && inst.locked_option_id) return [inst.locked_option_id];
  const ids = inst?.locked_option_ids;
  return Array.isArray(ids) ? ids.filter((i): i is string => typeof i === "string" && !!i) : [];
}

/** `inst`'s value lock as text against `m`'s options (an id when its option
 *  is gone), a multi-pick row's joined by ", ". */
export function lockedText(m: ModuleEntry, inst: Instance | undefined): string {
  if (REFS_LOCK_KINDS.has(m.type)) {
    const n = heldRefCount(inst);
    return n === 1 ? "1 pick held" : `${n} picks held`;
  }
  const options = (m.payload as { options?: unknown } | undefined)?.options;
  return lockedOptionIds(inst).map((id) => {
    const hit = Array.isArray(options)
      ? options.find((o) => (o as { id?: unknown })?.id === id) as { value?: unknown } | undefined
      : undefined;
    return typeof hit?.value === "string" ? hit.value : id;
  }).join(", ");
}

/** Whether `m`'s lock has a value step: a wildcard always; a combine or a
 *  derivation only when its text holds an `@{}` ref (its value lock holds
 *  those picks; without one there is nothing beyond the seed to hold). */
export function canLockValue(m: ModuleEntry): boolean {
  if (m.type === "wildcard") return true;
  if (!REFS_LOCK_KINDS.has(m.type)) return false;
  const inst = (m.instance ?? {}) as Record<string, unknown>;
  const payload = (m.payload ?? {}) as Record<string, unknown>;
  if (m.type === "combine") {
    const t = typeof inst.template_override === "string" ? inst.template_override : payload.template;
    return typeof t === "string" && t.includes("@{");
  }
  return JSON.stringify(payload.rules ?? []).includes("@{")
    || JSON.stringify(inst.action_value_overrides ?? {}).includes("@{");
}

/** How many `@{}` picks a combine's or derivation's value lock holds. */
export function heldRefCount(inst: Instance | undefined): number {
  return Object.keys(cleanRefs(inst?.locked_refs)?.picks ?? {}).length;
}

/** A last-run pick worth locking: a non-empty id or list of ids. */
export function hasPick(pick: LockPick | null | undefined): pick is LockPick {
  return typeof pick === "string" ? !!pick : Array.isArray(pick) && pick.length > 0;
}

export function lockStateOf(inst: Instance | undefined): LockState {
  // A combine's or derivation's value lock is its held picks alone.
  if (lockedOptionIds(inst).length || cleanRefs(inst?.locked_refs)) return "value";
  if (typeof inst?.locked_seed === "number") return "seed";
  return "off";
}

/** Next state for one click: off → seed → value → off. The value step is
 *  skipped (seed → off) when there is no last-run pick to lock: a wildcard
 *  needs its option, a combine or derivation the picks of its `@{}` refs
 *  (`refsOnly`, the run's `locked_refs`). */
export function nextLockState(cur: LockState, pick: LockPick | null, refsOnly: LockedRefs | null = null): LockState {
  if (cur === "off") return "seed";
  if (cur === "seed" && (hasPick(pick) || cleanRefs(refsOnly))) return "value";
  return "off";
}

/** The lock fields each state writes. `seed` keeps the seed it is given;
 *  `value` drops the seed (the option is fixed, the seed no longer matters). */
export function lockFields(state: LockState, seed: number, pick: LockPick | null, refs: LockedRefs | null = null): LockWant {
  if (state === "seed") return { locked_seed: seed };
  if (state === "value" && hasPick(pick)) return valueLock(pick, refs);
  if (state === "value") return refsLock(refs);
  return {};
}

/** A combine's or derivation's value lock: only `locked_refs` (the seed its
 *  text rolled on and its refs' picks), or nothing when the run left none. */
export function refsLock(refs: LockedRefs | null): LockWant {
  const held = cleanRefs(refs);
  return held ? { locked_refs: held } : {};
}

/** The lock fields a value lock on `pick` writes: `locked_option_id` for one
 *  option, `locked_option_ids` for a multi-pick row's list, plus
 *  `locked_refs` (the picks inside them) when the run left any. */
export function valueLock(pick: LockPick, refs: LockedRefs | null = null): LockWant {
  const want: LockWant = typeof pick === "string" ? { locked_option_id: pick } : { locked_option_ids: [...pick] };
  const held = cleanRefs(refs);
  if (held) want.locked_refs = held;
  return want;
}

/** The lock fields of one state. */
export interface LockWant { locked_seed?: number; locked_option_id?: string; locked_option_ids?: string[]; locked_refs?: LockedRefs }

export const LOCK_KEYS = ["locked_seed", "locked_option_id", "locked_option_ids", "locked_refs"] as const;

const same = (a: unknown, b: unknown): boolean => a === b || JSON.stringify(a) === JSON.stringify(b);

/** Base instance with its lock fields replaced by `want`. Absent fields are
 *  dropped, never written as `null` (a bundle's modified check tells the two
 *  apart). `_ui.last_locked_seed` remembers the last seed for the next lock. */
export function withBaseLock(inst: Instance, want: LockWant): Instance {
  const next = { ...inst } as Record<string, unknown>;
  for (const k of LOCK_KEYS) delete next[k];
  Object.assign(next, want);
  if (typeof want.locked_seed === "number") {
    next._ui = { ...(inst._ui ?? {}), last_locked_seed: want.locked_seed };
  }
  return next as Instance;
}

/** The instance without its WP Toggles lock mark (`_ui.locked_by`): a hand
 *  click on the lock makes the row the user's again, so the toggle that
 *  locked it no longer unlocks it. */
export function withoutLockOwner(inst: Instance): Instance {
  if (!inst._ui?.locked_by) return inst;
  const { locked_by: _drop, locked_frame: _frame, locked_frames: _frames, ...ui } = inst._ui;
  void _drop;
  void _frame;
  void _frames;
  return { ...inst, _ui: ui };
}

/** Frame `k`'s lock fields set to `want`, against the base: a field equal to
 *  the base drops out of the frame's patch, a base lock the frame doesn't
 *  want is overridden with `null`. */
export function withFrameLock(
  module: ModuleEntry, frame: number, want: LockWant,
): ModuleEntry {
  const base = (module.instance ?? {}) as Record<string, unknown>;
  const patch = { ...(module.iteration_overrides?.[String(frame)] ?? {}) } as Record<string, unknown>;
  for (const k of LOCK_KEYS) {
    const w = want[k];
    const b = base[k];
    const baseSet = b !== undefined && b !== null;
    if (w === undefined) {
      if (baseSet) patch[k] = null;
      else delete patch[k];
    } else if (same(b, w)) {
      delete patch[k];
    } else {
      patch[k] = w;
    }
  }
  let next = clearFrameOverride(module, frame);
  if (Object.keys(patch).length) next = setFrameOverride(next, frame, patch);
  return next;
}

/** The lock state at frame `k` (or the base when no frame is active). */
export function lockStateAt(module: ModuleEntry, frame: number | null): LockState {
  return lockStateOf(withFrameInstance(module, frame).instance);
}

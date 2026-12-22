/**
 * WP Toggles lock setting — frontend only, like mute / bypass.
 *
 * A toggle with `lock` ("seed" | "value") and `lock_targets` locks those
 * rows of WP Context nodes while it is on (after `needs` / Pick one) and
 * lets go of them when it goes off. Targets are wireless: a Context's
 * codename (`node-codename.ts`) + the row's `_uid`.
 *
 * Switching on captures the last run: a value lock takes the option the row
 * picked (every pick of a multi-pick row; falling back to its seed when it
 * has no pick, e.g. a fixed value), a seed lock the seed it rolled. A run with
 * several frames gets the other frames' picks / seeds as frame overrides.
 * Inside a Context Loop a lock toggle has a switch per frame like any toggle
 * (`frames`, `toggles.ts`), so where it locks is a layout (`LockLayout`):
 * on at Base it locks the row on every frame except the frames switched off
 * (those get an explicit unlock), off at Base it locks only the frames
 * switched on, each from that frame's pick or seed, and marks them in
 * `_ui.locked_frames`; letting go puts just those frames back on Base.
 * Each row it locks is marked `_ui.locked_by = owner`, and switching off
 * unlocks only rows with that mark: a row locked by hand (or by another
 * toggle) is left alone both ways, and a hand click on the lock drops the
 * mark, so the row is the user's again.
 *
 * Pure data: the canvas glue (`widgets/toggle-lock-canvas.ts`) finds the
 * nodes, reads the last run and writes the values back.
 */
import type { ContextWidgetValue, ModuleEntry } from "../widgets/_shared";
import { LOCK_KEYS, REFS_LOCK_KINDS, canLockValue, cleanRefs, hasPick, lockStateAt, lockStateOf, refsLock, valueLock, withBaseLock, withFrameLock, type LockedRefs, type LockPick, type LockWant } from "../components/context/lock-cycle";
import { SEED_LOCKABLE_KINDS } from "../components/context/module-state";
import { frameKeys } from "./frame-values";
import { effectiveToggles, toggleRows, togglesAtFrame, type LockTarget, type ToggleLock, type TogglesConfig } from "./toggles";

type Instance = NonNullable<ModuleEntry["instance"]>;

/** The `_ui.locked_by` mark of one toggle: its node and its id. */
export const lockOwner = (nodeId: string | number, toggleId: string): string => `toggles:${nodeId}:${toggleId}`;

/** A row's target key (what the picker stores as `uid`). */
export const rowKey = (m: ModuleEntry): string => m._uid ?? m.id;

export const targetKey = (t: LockTarget): string => `${t.node}|${t.uid}`;

/** What the last run of one Context left behind (from its UI payload). */
export interface LastRun {
  /** Row → the seed it rolled (`module_seeds`). */
  seeds: Record<string, number>;
  /** The chain seed, for a row `seeds` doesn't list. */
  chainSeed: number | null;
  /** Row → the option it picked (`module_picks`, the first frame); a
   *  multi-pick row's ids. */
  picks: Record<string, LockPick>;
  /** Frame → row → option(s), one entry per frame run. */
  framePicks: ReadonlyMap<number, Record<string, LockPick>>;
  /** Frame → the seed the node ran that frame with. */
  frameSeeds: ReadonlyMap<number, number>;
  /** Frame → row → its own seed, for rows No repeats rolled again. */
  frameRowSeeds?: ReadonlyMap<number, Record<string, number>>;
  /** Row → the picks inside its picked option(s) (`module_refs`). */
  refs: Record<string, LockedRefs>;
  /** Frame → row → those picks, one entry per frame run. */
  frameRefs: ReadonlyMap<number, Record<string, LockedRefs>>;
}

export const emptyRun = (): LastRun => ({
  seeds: {}, chainSeed: null, picks: {}, framePicks: new Map(), frameSeeds: new Map(),
  refs: {}, frameRefs: new Map(),
});

export interface LockResult {
  value: ContextWidgetValue;
  /** Rows it locked. */
  locked: number;
  /** Rows it left alone: locked by hand or by another toggle. */
  kept: number;
  /** Rows with nothing to lock yet (no run, no seed). */
  noRun: number;
}

function markedBy(inst: Instance | undefined, owner: string): boolean {
  return inst?._ui?.locked_by === owner;
}

/** Instance with `_ui.locked_by` set to `owner` (and `locked_frames` to
 * `frames`, when it locks only those), or both dropped (`null`). The old
 * one-frame mark `locked_frame` is always dropped. */
function withOwner(inst: Instance, owner: string | null, frames: readonly number[] | null = null): Instance {
  const ui = { ...(inst._ui ?? {}) };
  delete ui.locked_frame;
  if (owner) ui.locked_by = owner;
  else delete ui.locked_by;
  if (owner && frames?.length) ui.locked_frames = [...frames];
  else delete ui.locked_frames;
  const next = { ...inst, _ui: ui };
  if (!Object.keys(ui).length) delete (next as { _ui?: unknown })._ui;
  return next;
}

/** The frames a toggle locked on their own (`locked_frames`, or the old
 *  one-frame `locked_frame`), or null when it locked the whole row. */
function ownFrames(inst: Instance | undefined): number[] | null {
  const ui = inst?._ui;
  if (Array.isArray(ui?.locked_frames) && ui.locked_frames.length) return ui.locked_frames.filter((k) => Number.isInteger(k));
  return typeof ui?.locked_frame === "number" ? [ui.locked_frame] : null;
}

/** The value lock a row takes from one run's pick (`pick`) and the picks
 *  inside it (`refs`): a wildcard's option, or a combine's / derivation's
 *  `@{}` picks alone. Null when that run left nothing to hold. */
export function valueWant(m: ModuleEntry, pick: LockPick | null | undefined, refs: LockedRefs | null | undefined): LockWant | null {
  if (m.type === "wildcard") return hasPick(pick) ? valueLock(pick, refs ?? null) : null;
  if (REFS_LOCK_KINDS.has(m.type) && cleanRefs(refs)) return refsLock(refs ?? null);
  return null;
}

/** The base's own lock fields. */
function baseLock(inst: Instance | undefined): LockWant {
  const out: Record<string, unknown> = {};
  for (const k of LOCK_KEYS) if (inst?.[k] != null) out[k] = inst[k];
  return out as LockWant;
}

/**
 * `m` (its Base lock just set to `state`) with every frame following that
 * Base lock as the run rolled it: frames lose the lock fields of their own,
 * then, for a run over several frames, a seed lock keeps each frame's own
 * seed and a value lock each frame's own pick, since each frame rolled
 * differently. `off` leaves every frame unlocked.
 */
export function withFrameRolls(m: ModuleEntry, state: "off" | "seed" | "value", run: LastRun): ModuleEntry {
  let next = m;
  for (const k of Object.keys(m.iteration_overrides ?? {})) {
    const frame = Number(k);
    if (Number.isInteger(frame)) next = withFrameLock(next, frame, baseLock(next.instance));
  }
  const key = rowKey(m);
  const frames = new Set([...run.framePicks.keys(), ...run.frameRefs.keys()]);
  if (state === "value" && frames.size > 1) {
    for (const frame of frames) {
      const want = valueWant(m, run.framePicks.get(frame)?.[key], run.frameRefs.get(frame)?.[key]);
      if (want) next = withFrameLock(next, frame, want);
    }
  } else if (state === "seed" && run.frameSeeds.size > 1) {
    for (const [frame, seed] of run.frameSeeds) {
      next = withFrameLock(next, frame, { locked_seed: run.frameRowSeeds?.get(frame)?.[key] ?? seed });
    }
  }
  if (next.iteration_overrides && !Object.keys(next.iteration_overrides).length) {
    const { iteration_overrides: _drop, ...rest } = next;
    void _drop;
    next = rest;
  }
  return next;
}

/** One row unlocked: base lock gone, frame lock fields gone, mark gone. A
 *  row locked on some frames only lets go of those frames. */
function released(m: ModuleEntry): ModuleEntry {
  const only = ownFrames(m.instance);
  if (only) {
    // Each frame goes back to the base: its own lock fields drop out.
    let next = m;
    for (const k of only) next = withFrameLock(next, k, baseLock(next.instance));
    return { ...next, instance: withOwner(next.instance ?? {}, null) };
  }
  const inst = withOwner(withBaseLock(m.instance ?? {}, {}), null);
  let next: ModuleEntry = { ...m, instance: inst };
  for (const k of Object.keys(m.iteration_overrides ?? {})) {
    const frame = Number(k);
    if (Number.isInteger(frame)) next = withFrameLock(next, frame, {});
  }
  if (next.iteration_overrides && !Object.keys(next.iteration_overrides).length) {
    const { iteration_overrides: _drop, ...rest } = next;
    void _drop;
    next = rest;
  }
  return next;
}

/** Where a toggle locks its rows. `base`: every frame, except `off`, which
 *  are explicitly unlocked; else only the frames in `on`. */
export interface LockLayout { base: boolean; on: number[]; off: number[] }

export const EVERY_FRAME: LockLayout = { base: true, on: [], off: [] };
const onlyFrame = (k: number): LockLayout => ({ base: false, on: [k], off: [] });

export function sameLayout(a: LockLayout, b: LockLayout): boolean {
  return a.base === b.base && a.on.join(",") === b.on.join(",") && a.off.join(",") === b.off.join(",");
}

/** The lock fields frame `frame` of `run` gives a row, or null when that
 *  frame has no run yet. */
function frameWant(m: ModuleEntry, mode: ToggleLock, run: LastRun, frame: number): LockWant | null {
  const key = rowKey(m);
  const value = mode === "value" ? valueWant(m, run.framePicks.get(frame)?.[key], run.frameRefs.get(frame)?.[key]) : null;
  const seed = run.frameRowSeeds?.get(frame)?.[key] ?? run.frameSeeds.get(frame) ?? null;
  if (!value && seed == null) return null;
  return value ?? { locked_seed: seed ?? 0 };
}

/** A row locked on the frames `frames` only (each from that frame of
 *  `run`), or null when none of them has a run yet. */
function lockedOnFrames(m: ModuleEntry, mode: ToggleLock, owner: string, run: LastRun, frames: readonly number[]): ModuleEntry | null {
  let next = m;
  const done: number[] = [];
  for (const k of frames) {
    const want = frameWant(m, mode, run, k);
    if (!want) continue;
    next = withFrameLock(next, k, want);
    done.push(k);
  }
  if (!done.length) return null;
  return { ...next, instance: withOwner(next.instance ?? {}, owner, done) };
}

/** One row locked from `run`, or null when there is nothing to lock it to. */
function locked(m: ModuleEntry, mode: ToggleLock, owner: string, run: LastRun, layout: LockLayout = EVERY_FRAME): ModuleEntry | null {
  if (!layout.base) return lockedOnFrames(m, mode, owner, run, layout.on);
  const key = rowKey(m);
  const value = mode === "value" ? valueWant(m, run.picks[key], run.refs[key]) : null;
  const lastSeed = m.instance?._ui?.last_locked_seed;
  const seed = run.seeds[key] ?? run.chainSeed ?? (typeof lastSeed === "number" ? lastSeed : null);
  if (!value && seed == null) return null;
  const base = value ?? { locked_seed: seed ?? 0 };
  // Several frames ran: each frame keeps what it had.
  let next = withFrameRolls({ ...m, instance: withOwner(withBaseLock(m.instance ?? {}, base), owner) }, value ? "value" : "seed", run);
  // Frames switched off while Base locks: unlocked on their own.
  for (const k of layout.off) next = withFrameLock(next, k, {});
  return next;
}

/** Lock the rows `uids` of one Context for `owner`. A row already marked by
 *  `owner` is locked afresh (the mode or the frames may have changed).
 *  `at` says where: a layout, a single loop frame, or null for every frame;
 *  a row another lock already holds there is left alone. */
export function lockRows(
  value: ContextWidgetValue,
  uids: ReadonlySet<string>,
  mode: ToggleLock,
  owner: string,
  run: LastRun,
  at: LockLayout | number | null = null,
): LockResult {
  const layout = at == null ? EVERY_FRAME : typeof at === "number" ? onlyFrame(at) : at;
  let lockedN = 0;
  let kept = 0;
  let noRun = 0;
  const modules = value.modules.map((m) => {
    if (!uids.has(rowKey(m))) return m;
    const mine = markedBy(m.instance, owner);
    if (!mine) {
      const busy = layout.base
        ? lockStateOf(m.instance) !== "off"
        : layout.on.some((k) => lockStateAt(m, k) !== "off");
      if (busy || m.instance?._ui?.locked_by) {
        kept++;
        return m;
      }
    }
    const next = locked(mine ? released(m) : m, mode, owner, run, layout);
    if (!next) {
      noRun++;
      return m;
    }
    lockedN++;
    return next;
  });
  return { value: lockedN ? { ...value, modules } : value, locked: lockedN, kept, noRun };
}

/** Unlock the rows `owner` locked (all of them, or only `uids`). */
export function releaseRows(
  value: ContextWidgetValue,
  owner: string,
  uids?: ReadonlySet<string>,
): { value: ContextWidgetValue; released: number } {
  let n = 0;
  const modules = value.modules.map((m) => {
    if (!markedBy(m.instance, owner) || (uids && !uids.has(rowKey(m)))) return m;
    n++;
    return released(m);
  });
  return { value: n ? { ...value, modules } : value, released: n };
}

/** What one toggle has to do after a config change. */
export interface LockAction {
  toggleId: string;
  release: LockTarget[];
  lock: LockTarget[];
  mode: ToggleLock;
  /** Where `lock` locks. */
  layout: LockLayout;
}

interface Active { mode: ToggleLock; targets: LockTarget[]; layout: LockLayout }

/** Each lock toggle that locks somewhere, with where: Base on locks every
 *  frame but those switched off, Base off only those switched on (after
 *  `needs` / Pick one, frame by frame). */
function activeLocks(cfg: TogglesConfig | null): Map<string, Active> {
  const out = new Map<string, Active>();
  if (!cfg) return out;
  const rows = toggleRows(cfg);
  const locks = rows.filter((t) => t.lock && t.lock_targets?.length);
  if (!locks.length) return out;
  const base = effectiveToggles(cfg);
  const keys = [...new Set(rows.flatMap((t) => frameKeys(t.frames)))].sort((a, b) => a - b);
  const perFrame = keys.map((k) => [k, effectiveToggles(togglesAtFrame(cfg, k))] as const);
  for (const t of locks) {
    const b = !!base.get(t.id);
    const on: number[] = [];
    const off: number[] = [];
    for (const [k, eff] of perFrame) {
      const v = !!eff.get(t.id);
      if (v !== b) (v ? on : off).push(k);
    }
    if (!b && !on.length) continue;
    out.set(t.id, {
      mode: t.lock as ToggleLock,
      targets: t.lock_targets as LockTarget[],
      layout: b ? { base: true, on: [], off } : { base: false, on, off: [] },
    });
  }
  return out;
}

/**
 * The locks to take and let go of between two configs. A toggle that goes
 * on (at Base or on a frame) locks its targets, one that goes off
 * everywhere (or is removed, or loses its lock setting) lets go of them;
 * while it stays on, added targets are locked and removed ones let go, and
 * a changed mode or set of frames locks every target afresh.
 */
export function lockPlan(prev: TogglesConfig | null, next: TogglesConfig): LockAction[] {
  const was = activeLocks(prev);
  const now = activeLocks(next);
  const out: LockAction[] = [];
  for (const id of new Set([...was.keys(), ...now.keys()])) {
    const a = was.get(id);
    const b = now.get(id);
    let release: LockTarget[] = [];
    let lock: LockTarget[] = [];
    if (a && !b) release = a.targets;
    else if (!a && b) lock = b.targets;
    else if (a && b) {
      const keep = new Set(b.targets.map(targetKey));
      const had = new Set(a.targets.map(targetKey));
      release = a.targets.filter((t) => !keep.has(targetKey(t)));
      if (a.mode !== b.mode || !sameLayout(a.layout, b.layout)) lock = b.targets;
      else lock = b.targets.filter((t) => !had.has(targetKey(t)));
    }
    if (release.length || lock.length) {
      out.push({ toggleId: id, release, lock, mode: b?.mode ?? a?.mode ?? "seed", layout: b?.layout ?? a?.layout ?? EVERY_FRAME });
    }
  }
  return out;
}

/** A row the lock picker offers. */
export interface LockChoice extends LockTarget {
  /** `codename · node title · row name`. */
  label: string;
  /** The row is a wildcard (it can lock its value). */
  wildcard: boolean;
  /** A combine or derivation whose text holds an `@{}` ref: its value lock
   *  holds those picks. Absent = no. */
  refs?: boolean | undefined;
  /** The row's module kind (`wildcard`, `derivation` …), for its icon. */
  kind: string;
}

/** Whether a row can take `mode`: any seeded kind locks its seed (a
 *  constraint has none); a wildcard locks its value, and so does a combine
 *  or derivation with an `@{}` ref (its picks). */
export function canLock(c: Pick<LockChoice, "kind" | "refs">, mode: ToggleLock): boolean {
  return mode === "value" ? c.kind === "wildcard" || !!c.refs : SEED_LOCKABLE_KINDS.has(c.kind);
}

/** Targets `mode` can't lock (a derivation picked for Lock value, a row
 *  that is no longer a seeded kind). Missing rows aren't counted here. */
export function unfitTargets(
  targets: readonly LockTarget[] | undefined,
  choices: readonly LockChoice[],
  mode: ToggleLock,
): LockTarget[] {
  if (!targets?.length) return [];
  const byKey = new Map(choices.map((c) => [targetKey(c), c]));
  return targets.filter((t) => {
    const c = byKey.get(targetKey(t));
    return !!c && !canLock(c, mode);
  });
}

/** A toggle's targets that no Context on the canvas has (node or row gone). */
export function missingTargets(targets: readonly LockTarget[] | undefined, choices: readonly LockChoice[]): LockTarget[] {
  if (!targets?.length) return [];
  const have = new Set(choices.map(targetKey));
  return targets.filter((t) => !have.has(targetKey(t)));
}

/** Toggle id → its missing targets, for every toggle with a lock. */
export function missingByToggle(cfg: TogglesConfig, choices: readonly LockChoice[]): Map<string, LockTarget[]> {
  const out = new Map<string, LockTarget[]>();
  for (const t of toggleRows(cfg)) {
    if (!t.lock) continue;
    const gone = missingTargets(t.lock_targets, choices);
    if (gone.length) out.set(t.id, gone);
  }
  return out;
}

/** `cfg` with every missing target dropped (the node's "Remove missing
 *  targets" action). */
export function withoutMissingTargets(cfg: TogglesConfig, choices: readonly LockChoice[]): TogglesConfig {
  const have = new Set(choices.map(targetKey));
  const rows = cfg.rows.map((r) => {
    if (r.kind !== "toggle" || !r.lock_targets?.length) return r;
    const kept = r.lock_targets.filter((t) => have.has(targetKey(t)));
    if (kept.length === r.lock_targets.length) return r;
    const next = { ...r, lock_targets: kept };
    if (!kept.length) delete (next as { lock_targets?: unknown }).lock_targets;
    return next;
  });
  return { ...cfg, rows };
}

/** The choices one Context offers: each row that has a seed to lock
 *  (constraints have none), labelled. */
export function contextChoices(codename: string, title: string, value: ContextWidgetValue): LockChoice[] {
  return value.modules.filter((m) => SEED_LOCKABLE_KINDS.has(m.type)).map((m) => ({
    node: codename,
    uid: rowKey(m),
    label: `${codename} · ${title} · ${m.meta?.name || m.id}`,
    wildcard: m.type === "wildcard",
    ...(m.type !== "wildcard" && canLockValue(m) ? { refs: true } : {}),
    kind: m.type,
  }));
}

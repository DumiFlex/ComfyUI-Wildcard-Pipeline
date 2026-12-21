import { describe, expect, it } from "vitest";
import type { ModuleEntry } from "../../widgets/_shared";
import { canLockValue, cleanRefs, lockedOptionIds, lockedText, lockFields, lockStateAt, lockStateOf, nextLockState, withBaseLock, withFrameLock, withoutLockOwner } from "./lock-cycle";
import { dropRedundantFrameLockNulls } from "./frame-overrides";

function wc(instance: ModuleEntry["instance"] = {}, iteration_overrides?: ModuleEntry["iteration_overrides"]): ModuleEntry {
  return {
    id: "w1", _uid: "u1", type: "wildcard", enabled: true, meta: { name: "w", description: "", tags: [] },
    entries: [], instance, ...(iteration_overrides ? { iteration_overrides } : {}),
  } as ModuleEntry;
}

describe("lock cycle", () => {
  it("reads the state from the instance", () => {
    expect(lockStateOf({})).toBe("off");
    expect(lockStateOf({ locked_seed: 3 })).toBe("seed");
    expect(lockStateOf({ locked_option_id: "o1" })).toBe("value");
    expect(lockStateOf({ locked_seed: 3, locked_option_id: "o1" })).toBe("value");
  });

  it("steps off → seed → value → off, skipping value with no pick", () => {
    expect(nextLockState("off", "o1")).toBe("seed");
    expect(nextLockState("seed", "o1")).toBe("value");
    expect(nextLockState("seed", null)).toBe("off");
    expect(nextLockState("value", "o1")).toBe("off");
  });

  it("writes one lock field per state", () => {
    expect(lockFields("seed", 7, "o1")).toEqual({ locked_seed: 7 });
    expect(lockFields("value", 7, "o1")).toEqual({ locked_option_id: "o1" });
    expect(lockFields("off", 7, "o1")).toEqual({});
  });

  it("base: a value lock drops the seed but remembers it", () => {
    const seeded = withBaseLock({}, { locked_seed: 7 });
    expect(seeded).toEqual({ locked_seed: 7, _ui: { last_locked_seed: 7 } });
    const valued = withBaseLock(seeded, { locked_option_id: "o1" });
    expect(valued).toEqual({ locked_option_id: "o1", _ui: { last_locked_seed: 7 } });
    expect(withBaseLock(valued, {})).toEqual({ _ui: { last_locked_seed: 7 } });
  });

  it("frame: locks a value over an unlocked base, then unlocks to no override", () => {
    const m = withFrameLock(wc(), 2, { locked_option_id: "o1" });
    expect(m.iteration_overrides).toEqual({ "2": { locked_option_id: "o1" } });
    expect(lockStateAt(m, 2)).toBe("value");
    expect(lockStateAt(m, null)).toBe("off");
    expect(withFrameLock(m, 2, {}).iteration_overrides).toBeUndefined();
  });

  it("frame: a value lock over a seed-locked base nulls the seed on that frame", () => {
    const m = withFrameLock(wc({ locked_seed: 5 }), 1, { locked_option_id: "o2" });
    expect(m.iteration_overrides).toEqual({ "1": { locked_seed: null, locked_option_id: "o2" } });
    // Unlocking the frame against a locked base writes null, keeping it off.
    const off = withFrameLock(m, 1, {});
    expect(off.iteration_overrides).toEqual({ "1": { locked_seed: null } });
    // Same seed as the base: no override at all.
    expect(withFrameLock(m, 1, { locked_seed: 5 }).iteration_overrides).toBeUndefined();
  });

  it("frame: keeps the frame's other overrides", () => {
    const m = withFrameLock(wc({}, { "0": { option_weights: { a: 2 } } }), 0, { locked_seed: 9 });
    expect(m.iteration_overrides).toEqual({ "0": { option_weights: { a: 2 }, locked_seed: 9 } });
  });

  it("sweeps stale value-lock nulls once the base is unlocked", () => {
    const m = wc({}, { "3": { locked_option_id: null }, "4": { locked_option_id: null, option_weights: { a: 1 } } });
    expect(dropRedundantFrameLockNulls(m).iteration_overrides).toEqual({ "4": { option_weights: { a: 1 } } });
  });
});

describe("value lock holds nested picks", () => {
  const refs = { seed: 3, picks: { "a": "x", "b": ["y", "z"] } };

  it("writes locked_refs beside the option and drops it on unlock", () => {
    const want = lockFields("value", 1, "opt", refs);
    expect(want).toEqual({ locked_option_id: "opt", locked_refs: refs });
    const locked = withBaseLock({}, want);
    expect(locked.locked_refs).toEqual(refs);
    expect(withBaseLock(locked, lockFields("off", 1, "opt", refs)).locked_refs).toBeUndefined();
  });

  it("skips refs for a seed lock and empty refs", () => {
    expect(lockFields("seed", 7, "opt", refs)).toEqual({ locked_seed: 7 });
    expect(lockFields("value", 7, "opt", { seed: 1, picks: {} })).toEqual({ locked_option_id: "opt" });
  });

  it("cleans what a run sends", () => {
    expect(cleanRefs({ seed: 2, picks: { a: "x", b: [], c: 4, d: ["", "q"] } })).toEqual({ seed: 2, picks: { a: "x", d: ["q"] } });
    expect(cleanRefs({ picks: { a: "x" } })).toBeNull();
    expect(cleanRefs(null)).toBeNull();
  });
});

describe("withoutLockOwner", () => {
  it("drops the WP Toggles mark and keeps the rest", () => {
    const inst = { locked_seed: 4, _ui: { locked_by: "toggles:1:t", last_locked_seed: 4 } };
    expect(withoutLockOwner(inst)).toEqual({ locked_seed: 4, _ui: { last_locked_seed: 4 } });
    const plain = { locked_seed: 4 };
    expect(withoutLockOwner(plain)).toBe(plain);
  });
});

describe("value lock on a multi-pick row", () => {
  it("steps to value with a list of picks and writes them in order", () => {
    expect(nextLockState("seed", ["a", "b"])).toBe("value");
    expect(nextLockState("seed", [])).toBe("off");
    expect(lockFields("value", 5, ["b", "a"])).toEqual({ locked_option_ids: ["b", "a"] });
  });

  it("reads as a value lock and shows its options", () => {
    const inst = { locked_option_ids: ["o2", "gone"] };
    expect(lockStateOf(inst)).toBe("value");
    expect(lockedOptionIds(inst)).toEqual(["o2", "gone"]);
    const m = { id: "w", type: "wildcard", enabled: true, entries: [], payload: { options: [{ id: "o2", value: "hat" }] } } as unknown as ModuleEntry;
    expect(lockedText(m, inst)).toBe("hat, gone");
  });

  it("drops the list when it switches to a seed lock, and a frame keeps its own", () => {
    const inst = withBaseLock({ locked_option_ids: ["a"] }, { locked_seed: 3 });
    expect(inst.locked_option_ids).toBeUndefined();
    const m = { id: "w", type: "wildcard", enabled: true, entries: [], instance: { locked_option_ids: ["a", "b"] } } as unknown as ModuleEntry;
    expect(withFrameLock(m, 1, { locked_option_ids: ["a", "b"] }).iteration_overrides).toBeUndefined();
    expect(withFrameLock(m, 1, { locked_option_ids: ["b"] }).iteration_overrides).toEqual({ "1": { locked_option_ids: ["b"] } });
  });
});

describe("combine / derivation value lock (their @{} picks)", () => {
  const refs = { seed: 4, picks: { "t1|r0": "c2", "t1|r1": "c5" } };
  const combine = (template: string, instance: ModuleEntry["instance"] = {}): ModuleEntry => ({
    id: "c1", _uid: "cu", type: "combine", enabled: true, meta: { name: "c", description: "", tags: [] },
    entries: [], instance, payload: { template, output_var: "look" },
  } as unknown as ModuleEntry);

  it("reads locked_refs alone as a value lock", () => {
    expect(lockStateOf({ locked_refs: refs })).toBe("value");
    expect(lockStateOf({ locked_refs: { seed: 4, picks: {} } })).toBe("off");
  });

  it("steps seed → value only when the run left ref picks", () => {
    expect(nextLockState("seed", null, refs)).toBe("value");
    expect(nextLockState("seed", null, null)).toBe("off");
    expect(lockFields("value", 7, null, refs)).toEqual({ locked_refs: refs });
  });

  it("offers the value step only to text with a ref", () => {
    expect(canLockValue(combine("$mood @{abcdef01}"))).toBe(true);
    expect(canLockValue(combine("$mood {a|b}"))).toBe(false);
    expect(canLockValue(combine("$mood", { template_override: "@{abcdef01}" }))).toBe(true);
    const deriv = { ...combine(""), type: "derivation", payload: { rules: [{ branches: [{ action: { value: "@{abcdef01}" } }] }] } } as unknown as ModuleEntry;
    expect(canLockValue(deriv)).toBe(true);
  });

  it("names how many picks it holds", () => {
    expect(lockedText(combine("@{abcdef01}"), { locked_refs: refs })).toBe("2 picks held");
  });
});

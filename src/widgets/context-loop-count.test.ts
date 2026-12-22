import { describe, it, expect } from "vitest";
import { onCountEdited, parseLoopValues, syncCountToSweep } from "./context_loop";

describe("count widget follows the sweep", () => {
  it("shows the sweep's frame count and locks the widget", () => {
    const w: { value?: unknown; disabled?: boolean } = { value: 4 };
    expect(syncCountToSweep(w, 9)).toBe(true);
    expect(w).toEqual({ value: 9, disabled: true });
    expect(syncCountToSweep(w, 9)).toBe(false);
  });

  it("unlocks it and keeps the value when the sweep turns off", () => {
    const w: { value?: unknown; disabled?: boolean } = { value: 9, disabled: true };
    expect(syncCountToSweep(w, null)).toBe(true);
    expect(w).toEqual({ value: 9, disabled: false });
    expect(syncCountToSweep(w, null)).toBe(false);
  });

  it("legacy pins min and max instead of disabling, so the value still shows", () => {
    const w: { value?: unknown; disabled?: boolean; options: { min?: number; max?: number } } = {
      value: 4,
      options: { min: 1, max: 1000 },
    };
    expect(syncCountToSweep(w, 9, true)).toBe(true);
    expect(w).toEqual({ value: 9, options: { min: 9, max: 9 } });
    expect(syncCountToSweep(w, 9, true)).toBe(false);
    expect(syncCountToSweep(w, 6, true)).toBe(true);
    expect(w.options).toEqual({ min: 6, max: 6 });
    expect(syncCountToSweep(w, null, true)).toBe(true);
    expect(w).toEqual({ value: 6, options: { min: 1, max: 1000 } });
    expect(syncCountToSweep(w, null, true)).toBe(false);
  });

  it("legacy clears a disabled flag left from Nodes 2.0", () => {
    const w = { value: 9, disabled: true, options: {} as { min?: number; max?: number } };
    expect(syncCountToSweep(w, 9, true)).toBe(true);
    expect(w.disabled).toBe(false);
    syncCountToSweep(w, null, true);
    expect(w.options).toEqual({});
  });
});

describe("editing the count", () => {
  it("reports the new count after the widget's own callback", () => {
    const calls: string[] = [];
    const w: { value?: unknown; callback?: (...args: never[]) => unknown } = {
      value: 6,
      callback: () => { calls.push("own"); },
    };
    onCountEdited(w, (n) => calls.push(`count ${n}`));
    w.value = 3;
    w.callback?.();
    expect(calls).toEqual(["own", "count 3"]);
  });
});

describe("parseLoopValues", () => {
  it("reads the run's values count and frames", () => {
    expect(parseLoopValues([{ count: 3, frames: 6 }])).toEqual({ count: 3, frames: 6 });
    expect(parseLoopValues(undefined)).toBeNull();
    expect(parseLoopValues([{ count: 3 }])).toBeNull();
    expect(parseLoopValues([{ count: 0, frames: 0 }])).toBeNull();
  });
});

import { describe, it, expect, beforeEach } from "vitest";
import { currentFrame, setFrame } from "./frame-cursor";

describe("frame-cursor", () => {
  beforeEach(() => { currentFrame.value = null; });
  it("defaults to null (base)", () => { expect(currentFrame.value).toBe(null); });
  it("setFrame updates the shared ref", () => {
    setFrame(2);
    expect(currentFrame.value).toBe(2);
    setFrame(null);
    expect(currentFrame.value).toBe(null);
  });
});

describe("useNodeFrame", () => {
  beforeEach(() => { currentFrame.value = null; });
  it("follows the Edit frame, keeps its own pick, and goes back on the next Edit frame pick", async () => {
    const { effectScope, nextTick } = await import("vue");
    const { useNodeFrame } = await import("./frame-cursor");
    const scope = effectScope();
    const a = scope.run(() => useNodeFrame());
    const b = scope.run(() => useNodeFrame());
    if (!a || !b) throw new Error("no scope");
    setFrame(1);
    await nextTick();
    expect([a.frame.value, b.frame.value]).toEqual([1, 1]);
    a.pick(3);
    expect([a.frame.value, b.frame.value, currentFrame.value]).toEqual([3, 1, 1]);
    expect(a.own.value).toBe(true);
    a.pick(null);
    expect(a.frame.value).toBe(null);
    setFrame(2);
    await nextTick();
    expect([a.frame.value, b.frame.value]).toEqual([2, 2]);
    expect(a.own.value).toBe(false);
    scope.stop();
  });
});

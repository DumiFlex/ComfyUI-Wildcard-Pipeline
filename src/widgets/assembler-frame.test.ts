import { describe, expect, it } from "vitest";
import { previewFrameOf } from "./upstream-preview";

describe("Assembler preview frame", () => {
  it("shows its own pick over the Loop's Edit frame, inside the loop", () => {
    expect(previewFrameOf(2, 0, 4)).toBe(2);
    expect(previewFrameOf(null, 1, 4)).toBe(1);
    expect(previewFrameOf(null, null, 4)).toBe(0);
    expect(previewFrameOf(9, null, 3)).toBe(2);
    expect(previewFrameOf(1, 1, null)).toBeNull();
  });
});

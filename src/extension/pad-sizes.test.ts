import { describe, expect, it } from "vitest";
import { guidesFor, pointsFor, sizeSetsOf } from "./pad-sizes";
import { padConfig } from "./sliders";

describe("pad size sets", () => {
  it("falls back to Common and draws each shape once", () => {
    expect(sizeSetsOf(undefined).map((s) => s.id)).toEqual(["common"]);
    expect(sizeSetsOf(["nope"]).map((s) => s.id)).toEqual(["common"]);
    const g = guidesFor(sizeSetsOf(["common"]));
    expect(g.map((r) => r.toFixed(3)).sort()).toEqual(["0.563", "0.750", "1.000", "1.333", "1.778"]);
    // SDXL and Flux share 1:1 and 1216×832: no line twice.
    const both = guidesFor(sizeSetsOf(["sdxl", "flux"]));
    expect(new Set(both.map((r) => r.toFixed(4))).size).toBe(both.length);
  });

  it("marks each size once, named by its set or a short name", () => {
    const pts = pointsFor(sizeSetsOf(["sdxl", "video"]));
    expect(pts.filter((p) => p.x === 1024 && p.y === 1024)).toEqual([{ x: 1024, y: 1024, label: "SDXL" }]);
    expect(pts).toContainEqual({ x: 1920, y: 1080, label: "1080p" });
  });

  it("keeps known sets and the marks flag on the pad, drops the rest", () => {
    const cfg = padConfig({ pad: { style: "size", sizes: ["sdxl", "x", "sdxl", "video"], marks: true }, rows: [] });
    expect(cfg.pad).toMatchObject({ style: "size", sizes: ["sdxl", "video"], marks: true });
    expect(padConfig({ pad: { sizes: ["x"], marks: "yes" }, rows: [] }).pad).toEqual({});
  });
});

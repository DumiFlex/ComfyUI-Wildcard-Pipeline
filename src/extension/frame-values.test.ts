import { describe, expect, it } from "vitest";
import { frameIndex, frameKeys, frameList, parseFrameMap, valueAt, withFrameValue, withoutFrame } from "./frame-values";
import {
  parseTogglesConfig,
  revertToggleFrame,
  routeToggleFrameEdit,
  toggleFrameMarks,
  toggleRows,
  togglesAtFrame,
  type TogglesConfig,
} from "./toggles";
import {
  parseSlidersConfig,
  revertSliderFrame,
  routeSliderFrameEdit,
  sliderFrameMarks,
  sliderGraphWide,
  sliderRows,
  slidersAtFrame,
  type SlidersConfig,
} from "./sliders";

function must<T>(v: T | undefined): T {
  if (v === undefined) throw new Error("missing");
  return v;
}

describe("frame-values", () => {
  it("parses only frame keys with good values", () => {
    const isBool = (v: unknown): v is boolean => typeof v === "boolean";
    expect(parseFrameMap({ "2": true, "03": false, x: true, "4": "yes" }, isBool)).toEqual({ "2": true, "3": false });
    expect(parseFrameMap({ x: 1 }, isBool)).toBeUndefined();
    expect(parseFrameMap([true], isBool)).toBeUndefined();
    expect(parseFrameMap(null, isBool)).toBeUndefined();
  });
  it("edits only a frame the loop runs, and only with more than one", () => {
    expect(frameIndex(null, 4)).toBeNull();
    expect(frameIndex(2, 4)).toBe(2);
    expect(frameIndex(4, 4)).toBeNull();
    expect(frameIndex(0, 1)).toBeNull();
  });
  it("sets, drops and lists frame values", () => {
    expect(valueAt({ "1": 5 }, 1, 0)).toBe(5);
    expect(valueAt({ "1": 5 }, 2, 0)).toBe(0);
    expect(valueAt({ "1": 5 }, null, 0)).toBe(0);
    expect(withFrameValue(undefined, 1, 5, 0)).toEqual({ "1": 5 });
    expect(withFrameValue({ "1": 5 }, 1, 0, 0)).toBeUndefined();
    expect(withoutFrame({ "1": 5, "2": 6 }, 1)).toEqual({ "2": 6 });
    expect(withoutFrame({ "1": 5 }, 1)).toBeUndefined();
    expect(frameKeys({ "10": 1, "2": 1, "3": 1 }, 4)).toEqual([2, 3]);
    expect(frameList([0, 3])).toBe("#1, #4");
  });
});

function tcfg(rows: Record<string, unknown>[], mode = "any"): TogglesConfig {
  return parseTogglesConfig({ version: 1, mode, group_var: "", rows });
}
const tog = (id: string, on: boolean, extra: Record<string, unknown> = {}) => ({ id, kind: "toggle", name: id, var: id, on, pin: false, out: 0, style: "switch", ...extra });
const setOn = (cfg: TogglesConfig, on: Record<string, boolean>): TogglesConfig => ({
  ...cfg,
  rows: cfg.rows.map((r) => (r.kind === "toggle" && r.id in on ? { ...r, on: on[r.id] === true } : r)),
});

describe("toggle frames", () => {
  it("shows a frame's own switch and routes a click into that frame", () => {
    const base = tcfg([tog("a", true, { frames: { "1": false } }), tog("b", false)]);
    const view = togglesAtFrame(base, 1);
    expect(toggleRows(view).map((t) => t.on)).toEqual([false, false]);
    const next = routeToggleFrameEdit(base, view, setOn(view, { b: true }), 1);
    expect(toggleRows(next).map((t) => [t.on, t.frames])).toEqual([[true, { "1": false }], [false, { "1": true }]]);
    expect(toggleFrameMarks(next, 4)).toEqual({ a: [1], b: [1] });
  });
  it("a click back to Base's switch drops the frame", () => {
    const base = tcfg([tog("a", true, { frames: { "1": false } })]);
    const view = togglesAtFrame(base, 1);
    const next = routeToggleFrameEdit(base, view, setOn(view, { a: true }), 1);
    expect(toggleRows(next)[0]?.frames).toBeUndefined();
  });
  it("Pick one on a frame writes the switches that change", () => {
    const base = tcfg([tog("day", true), tog("night", false)], "one");
    const view = togglesAtFrame(base, 2);
    const next = routeToggleFrameEdit(base, view, setOn(view, { day: false, night: true }), 2);
    expect(toggleRows(next).map((t) => [t.on, t.frames])).toEqual([[true, { "2": false }], [false, { "2": true }]]);
  });
  it("Pick one counts a frame once, on the row it picks, and revert puts the whole pick back", () => {
    const base = tcfg([tog("auto", true), tog("portrait", false)], "one");
    const view = togglesAtFrame(base, 1);
    const next = routeToggleFrameEdit(base, view, setOn(view, { auto: false, portrait: true }), 1);
    expect(toggleFrameMarks(next, 4)).toEqual({ portrait: [1] });
    const back = revertToggleFrame(next, "portrait", 1);
    expect(toggleRows(back).map((t) => [t.on, t.frames])).toEqual([[true, undefined], [false, undefined]]);
  });
  it("a lock toggle keeps a switch per frame", () => {
    const base = tcfg([tog("a", false, { lock: "seed", lock_targets: [{ node: "n", uid: "u" }] })]);
    const view = togglesAtFrame(base, 1);
    const next = routeToggleFrameEdit(base, view, setOn(view, { a: true }), 1);
    expect(toggleRows(next)[0]).toMatchObject({ on: false, frames: { "1": true } });
  });
  it("a toggle that mutes changes Base and keeps no frames", () => {
    const base = tcfg([tog("a", false, { control: "mute", frames: { "1": true } })]);
    const view = togglesAtFrame(base, 1);
    const next = routeToggleFrameEdit(base, view, setOn(view, { a: false }), 1);
    expect(toggleRows(next)[0]?.on).toBe(false);
    expect(toggleRows(next)[0]?.frames).toBeUndefined();
  });
  it("other edits pass through and revert drops one frame", () => {
    const base = tcfg([tog("a", true, { frames: { "1": false, "2": false } })]);
    const view = togglesAtFrame(base, 1);
    const renamed = { ...view, rows: view.rows.map((r) => ({ ...r, name: "Rain" })) };
    const next = routeToggleFrameEdit(base, view, renamed, 1);
    expect(toggleRows(next)[0]).toMatchObject({ name: "Rain", on: true, frames: { "1": false, "2": false } });
    expect(toggleRows(revertToggleFrame(next, "a", 1))[0]?.frames).toEqual({ "2": false });
  });
});

function scfg(rows: Record<string, unknown>[], pad?: Record<string, unknown>): SlidersConfig {
  return parseSlidersConfig({ version: 1, rows, ...(pad ? { pad } : {}) });
}
const sl = (id: string, value: number, extra: Record<string, unknown> = {}) => ({ id, kind: "slider", name: id, var: id, value, min: 0, max: 1, step: 0.05, decimals: 2, pin: false, out: 0, ...extra });
const setValue = (cfg: SlidersConfig, id: string, value: number): SlidersConfig => ({
  ...cfg,
  rows: cfg.rows.map((r) => (r.kind === "slider" && r.id === id ? { ...r, value } : r)),
});

describe("slider frames", () => {
  it("shows a frame's own value and routes a drag into that frame", () => {
    const base = scfg([sl("a", 0.5, { frames: { "2": 0.25 } }), sl("b", 0.1)]);
    const view = slidersAtFrame(base, 2);
    expect(sliderRows(view).map((s) => s.value)).toEqual([0.25, 0.1]);
    const next = routeSliderFrameEdit(base, view, setValue(view, "b", 0.9), 2);
    expect(sliderRows(next).map((s) => [s.value, s.frames])).toEqual([[0.5, { "2": 0.25 }], [0.1, { "2": 0.9 }]]);
    expect(sliderFrameMarks(next, 3)).toEqual({ a: [2], b: [2] });
    expect(sliderRows(revertSliderFrame(next, "a", 2))[0]?.frames).toBeUndefined();
  });
  it("a row whose levels mute, or a pad with a mute zone, changes Base", () => {
    const muting = sl("a", 0.5, { levels: [{ upto: 0.5, mode: "mute" }, { mode: "run" }] });
    const cfg = scfg([muting]);
    expect(sliderGraphWide(cfg, must(sliderRows(cfg)[0]))).toBe(true);
    const next = routeSliderFrameEdit(cfg, cfg, setValue(cfg, "a", 0.8), 1);
    expect(sliderRows(next)[0]).toMatchObject({ value: 0.8 });
    expect(sliderRows(next)[0]?.frames).toBeUndefined();
    const pad = scfg([sl("x", 0.5), sl("y", 0.5)], { zones: [{ id: "z1", name: "Z", mode: "bypass", x: { from: 0, to: 0.5 } }] });
    expect(sliderGraphWide(pad, must(sliderRows(pad)[1]))).toBe(true);
    const runPad = scfg([sl("x", 0.5), sl("y", 0.5)], { zones: [{ id: "z1", name: "Z", mode: "run", x: { from: 0, to: 0.5 } }] });
    expect(sliderGraphWide(runPad, must(sliderRows(runPad)[1]))).toBe(false);
  });
});

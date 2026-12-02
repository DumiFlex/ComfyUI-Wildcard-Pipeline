import { describe, expect, it } from "vitest";
import { ctlInputName, stripControlInputs, type CtlGraph, type CtlNode } from "./toggle-control";
import { applySliderControl, sliderWiring, unitControlState, wantedSliderCtlInputs, zoneUnit } from "./slider-control";
import { ZONE_COLOURS, freeZoneColor, newPadZone, stickZoneLabel, withZones, zoneColor, zoneEnds, zoneHas, zoneLanes, zoneShare, zoneSpan, zoneSummary, zoneZOut } from "./pad-zones";
import { MAX_PAD_ZONES, padAxes, padConfig, parseSlidersConfig, type PadZone, type SlidersConfig } from "./sliders";

const base = (x: number, y: number, z?: number): SlidersConfig => padConfig({
  rows: [
    { id: "aaaaaaa1", kind: "slider", name: "Width", var: "width", value: x, min: 512, max: 2048, step: 64, decimals: 0 },
    { id: "aaaaaaa2", kind: "slider", name: "Height", var: "height", value: y, min: 512, max: 2048, step: 64, decimals: 0 },
    ...(z === undefined ? [] : [{ id: "aaaaaaa3", kind: "slider", name: "Steps", var: "steps", value: z, min: 1, max: 50, step: 1, decimals: 0 }]),
  ],
}, z === undefined ? 2 : 3);

const portrait: PadZone = { id: "0000000a", name: "Portrait", mode: "bypass", x: { from: 512, to: 900 }, y: { from: 1000 } };

function makeGraph() {
  const nodes = new Map<number | string, CtlNode>();
  const links = new Map<number, { origin_id: number | string; origin_slot: number }>();
  const graph: CtlGraph & { groups: NonNullable<CtlGraph["groups"]> } = { links, getNodeById: (id) => nodes.get(id), groups: [] };
  let nextLink = 1;
  function add(id: number | string, extra: Partial<CtlNode> = {}): CtlNode {
    const n: CtlNode = { id, mode: 0, title: `Node ${id}`, inputs: [], graph, ...extra };
    nodes.set(id, n);
    return n;
  }
  function wire(from: CtlNode, to: CtlNode, inputName: string): void {
    const id = nextLink++;
    links.set(id, { origin_id: from.id, origin_slot: 0 });
    (to.inputs ??= []).push({ name: inputName, link: id });
  }
  return { graph, add, wire };
}

describe("pad zones", () => {
  it("parses zones in pad looks: ids, names, modes, ranges, groups", () => {
    const c = parseSlidersConfig({
      rows: [],
      pad: { zones: [
        { id: "0000000a", name: " Portrait ", mode: "mute", x: { from: 900, to: 512 }, y: { nope: 1 }, groups: ["G", "G", " "], hide_dot: true },
        { id: "bad", mode: "nope", word: " calm ", negative: "" },
        "junk",
      ] },
    });
    const zones = c.pad?.zones ?? [];
    expect(zones).toHaveLength(2);
    expect(zones[0]).toEqual({ id: "0000000a", name: "Portrait", mode: "mute", x: { from: 512, to: 900 }, groups: ["G"], hide_dot: true });
    expect(zones[1]?.mode).toBe("bypass");
    expect(zones[1]?.name).toBe("Zone 2");
    expect(zones[1]?.id).toMatch(/^[0-9a-f]{8}$/);
    // Groups-only needs groups; the pad keeps at most MAX_PAD_ZONES.
    expect(parseSlidersConfig({ rows: [], pad: { zones: [{ id: "0000000b", hide_dot: true }] } }).pad?.zones?.[0]?.hide_dot).toBeUndefined();
    const many = Array.from({ length: 12 }, () => ({ mode: "mute" }));
    expect(parseSlidersConfig({ rows: [], pad: { zones: many } }).pad?.zones).toHaveLength(MAX_PAD_ZONES);
  });

  it("keeps zones through padConfig and drops the key with none left", () => {
    const c = withZones(base(600, 1500), [portrait]);
    expect(padConfig(c, 2).pad?.zones).toEqual([portrait]);
    expect(withZones(c, []).pad).toBeUndefined();
  });

  it("is in a zone only when every axis it names is in range (ends inclusive)", () => {
    expect(zoneHas(portrait, padAxes(base(600, 1500), 2))).toBe(true);
    expect(zoneHas(portrait, padAxes(base(900, 1000), 2))).toBe(true);
    expect(zoneHas(portrait, padAxes(base(1024, 1500), 2))).toBe(false);
    expect(zoneHas(portrait, padAxes(base(600, 960), 2))).toBe(false);
    const open: PadZone = { id: "0000000c", name: "All", mode: "mute" };
    expect(zoneHas(open, padAxes(base(2048, 512), 2))).toBe(true);
    // 3D: Z counts too.
    const deep: PadZone = { ...portrait, z: { to: 20 } };
    expect(zoneHas(deep, padAxes(base(600, 1500, 10), 3))).toBe(true);
    expect(zoneHas(deep, padAxes(base(600, 1500, 30), 3))).toBe(false);
  });

  it("draws a zone's span in % of each axis and names it", () => {
    const [x, y] = padAxes(base(600, 1500), 2);
    expect(zoneSpan(portrait.x, { min: 512, max: 2048 })).toEqual([0, ((900 - 512) / 1536) * 100]);
    expect(zoneSpan({ from: 4000 }, { min: 512, max: 2048 })).toBeNull();
    expect(zoneSpan(undefined, { min: 0, max: 1 })).toEqual([0, 100]);
    expect(x && y ? zoneSummary(portrait, [x, y]) : "").toBe("Width 512–900 · Height from 1000");
    expect(zoneSummary({ id: "0000000d", name: "Z", mode: "mute" }, [])).toBe("anywhere");
  });

  it("starts a new zone on the top-right quarter with a free name and id", () => {
    const c = withZones(base(600, 1500), [{ ...portrait, name: "Zone 1" }]);
    const z = newPadZone(c, 2);
    expect(z.name).toBe("Zone 2");
    expect(z.mode).toBe("bypass");
    expect(z.x).toEqual({ from: 1280 });
    expect(z.y).toEqual({ from: 1280 });
    expect(z.id).not.toBe(portrait.id);
    // A colour no zone shows yet: the first zone sits on the first colour.
    expect(z.color).toBe(ZONE_COLOURS[1]);
  });

  it("gives each zone its own colour, else the one for its place", () => {
    expect(zoneColor({}, 0)).toBe(ZONE_COLOURS[0]);
    expect(zoneColor({}, ZONE_COLOURS.length)).toBe(ZONE_COLOURS[0]);
    expect(zoneColor({ color: "#123456" }, 0)).toBe("#123456");
    const taken: PadZone[] = [{ ...portrait, color: ZONE_COLOURS[1] }];
    // The first zone shows its own (the 2nd) colour, so the 1st is free.
    expect(freeZoneColor(taken)).toBe(ZONE_COLOURS[0]);
    const c = parseSlidersConfig(JSON.stringify({ version: 1, rows: [], pad: { zones: [{ id: "0000000a", name: "A", color: "#ABCDEF" }, { id: "0000000b", name: "B", color: "red" }] } }));
    expect(c.pad?.zones?.map((z) => z.color)).toEqual(["#abcdef", undefined]);
  });

  it("lays Z ranges out in lanes so overlapping zones sit side by side", () => {
    const z = (id: string, from?: number, to?: number): PadZone => ({ id, name: id, mode: "bypass", z: { ...(from === undefined ? {} : { from }), ...(to === undefined ? {} : { to }) } });
    const zones: PadZone[] = [z("near", undefined, 0.4), z("far", 0.6), z("mid", 0.2, 0.7), { id: "flat", name: "flat", mode: "mute" }];
    const { lanes, bars } = zoneLanes(zones, { min: 0, max: 1 });
    expect(lanes).toBe(2);
    expect(bars.map((b) => [b.zone.id, b.lane, Math.round(b.from), Math.round(b.to)])).toEqual([
      ["near", 0, 0, 40], ["far", 0, 60, 100], ["mid", 1, 20, 70],
    ]);
    expect(zoneZOut(zones[1] as PadZone, { value: 0.3 })).toBe(true);
    expect(zoneZOut(zones[1] as PadZone, { value: 0.6 })).toBe(false);
    expect(zoneZOut(zones[3] as PadZone, { value: 0.3 })).toBe(false);
  });

  it("gives a zone's ends on an axis, and as a share of it for Mix", () => {
    const ax = { min: -180, max: 180 };
    expect(zoneEnds(undefined, ax)).toBeUndefined();
    expect(zoneEnds({ from: -45 }, ax)).toEqual([-45, 180]);
    expect(zoneEnds({ to: 90 }, ax)).toEqual([-180, 90]);
    expect(zoneShare({ from: 0.25, to: 0.5 }, { min: 0, max: 0.5 })).toEqual([0.5, 1]);
    expect(zoneShare({ from: -1 }, { min: 0, max: 1 })).toEqual([0, 1]);
  });

  it("puts a stick zone's name inside the circle", () => {
    // The top-left corner is inside: the name sits there (y down).
    expect(stickZoneLabel({ left: 50, bottom: 10, width: 30, height: 40 })).toEqual({ left: 50, top: 50 });
    // The bottom-right quarter's corner (100, 0 in y up) is outside: the
    // name moves along the top edge into the circle.
    const l = stickZoneLabel({ left: 60, bottom: 60, width: 40, height: 40 });
    expect(l && (l.left - 50) ** 2 + (l.top - 50) ** 2).toBeLessThanOrEqual(2500);
    expect(l?.left).toBeGreaterThanOrEqual(60);
    // A box past the circle has no spot.
    expect(stickZoneLabel({ left: 90, bottom: 90, width: 10, height: 10 })).toBeNull();
  });

  it("mutes or bypasses what is wired into a zone's dot while the point is inside", () => {
    const g = makeGraph();
    const node = g.add(1, { type: "WP_Slider2D" });
    const upscaler = g.add(2, { title: "Landscape upscaler" });
    g.wire(upscaler, node, ctlInputName(portrait.id));
    const inside = withZones(base(600, 1500), [portrait]);
    const outside = withZones(base(1500, 1500), [portrait]);
    expect(wantedSliderCtlInputs(inside)).toEqual([ctlInputName(portrait.id)]);
    applySliderControl(node, inside);
    expect(upscaler.mode).toBe(4);
    expect(unitControlState(node, zoneUnit(portrait, padAxes(inside, 3)))).toMatchObject({ control: "bypass", active: true });
    applySliderControl(node, outside);
    expect(upscaler.mode).toBe(0);
    expect(unitControlState(node, zoneUnit(portrait, padAxes(outside, 3)), "outside the zone")).toMatchObject({ active: false, hint: "Runs what it drives outside the zone (1 node)" });
    expect(sliderWiring(node, outside).get(portrait.id)).toEqual([upscaler]);
  });

  it("drives a zone's groups, and two zones on one node keep the stronger mode", () => {
    const g = makeGraph();
    const node = g.add(1, { type: "WP_Slider2D" });
    const a = g.add(2);
    g.graph.groups.push({ title: "Detail", _children: new Set([a]) });
    const right: PadZone = { id: "0000000e", name: "Right", mode: "bypass", x: { from: 1024 }, groups: ["Detail"], hide_dot: true };
    const top: PadZone = { id: "0000000f", name: "Top", mode: "mute", y: { from: 1024 }, groups: ["Detail"] };
    expect(wantedSliderCtlInputs(withZones(base(600, 600), [right, top]))).toEqual([ctlInputName(top.id)]);
    applySliderControl(node, withZones(base(1500, 600), [right, top]));
    expect(a.mode).toBe(4);
    applySliderControl(node, withZones(base(1500, 1500), [right, top]));
    expect(a.mode).toBe(2);
    applySliderControl(node, withZones(base(600, 600), [right, top]));
    expect(a.mode).toBe(0);
  });

  it("parses zone words and keeps them through padConfig", () => {
    const c = parseSlidersConfig({ rows: [], pad: { zone_var: " pad_zone ", zone_else: " flat ", zone_internal: true, zones: [{ id: "0000000a", mode: "run", word: " calm " }] } });
    expect(c.pad).toMatchObject({ zone_var: "pad_zone", zone_else: "flat", zone_internal: true });
    expect(c.pad?.zones?.[0]).toMatchObject({ mode: "run", word: "calm" });
    // Words off: the extra keys go.
    expect(parseSlidersConfig({ rows: [], pad: { zone_else: "flat" } }).pad).toEqual({});
  });

  it("a words-only zone has no dot and drives nothing", () => {
    const g = makeGraph();
    const node = g.add(1, { type: "WP_Slider2D" });
    const words: PadZone = { ...portrait, mode: "run", word: "portrait" };
    const c = withZones(base(600, 1500), [words]);
    expect(wantedSliderCtlInputs(c)).toEqual([]);
    expect(sliderWiring(node, c).size).toBe(0);
  });

  it("starts a new zone as words only when zone words are on", () => {
    const c = base(600, 1500);
    expect(newPadZone({ ...c, pad: { ...c.pad, zone_var: "pad_zone" } }, 2).mode).toBe("run");
  });

  it("strips zone dots from the prompt for the pad nodes", () => {
    const output = {
      "1": { class_type: "WP_Slider2D", inputs: { ctl_0000000a: ["2", 0], value: "{}" } },
      "3": { class_type: "WP_Slider3D", inputs: { ctl_0000000b: ["2", 0] } },
    };
    stripControlInputs(output);
    expect(output["1"].inputs).toEqual({ value: "{}" });
    expect(output["3"].inputs).toEqual({});
  });
});

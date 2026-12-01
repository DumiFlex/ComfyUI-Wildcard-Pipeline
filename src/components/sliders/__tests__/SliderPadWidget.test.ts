import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import SliderPadWidget from "../SliderPadWidget.vue";
import { mixPreset, orbitPreset, padConfig, type SliderRow, type SlidersConfig } from "../../../extension/sliders";

const cfg: SlidersConfig = padConfig({
  rows: [
    { id: "x", kind: "slider", name: "Width", var: "width", value: 1024, min: 512, max: 2048, step: 64, decimals: 0 },
    { id: "y", kind: "slider", name: "Mood", var: "mood", value: 0.8, mode: "words",
      words: [{ word: "calm", upto: 0.5 }, { word: "wild" }] },
  ],
});

function last(w: { emitted: (e: string) => unknown[][] | undefined }): SlidersConfig | undefined {
  const all = w.emitted("update:modelValue");
  return all?.[all.length - 1]?.[0] as SlidersConfig | undefined;
}
const rows = (c: SlidersConfig | undefined): SliderRow[] => (c?.rows ?? []) as SliderRow[];

describe("SliderPadWidget", () => {
  it("shows both axes and moves them from the pad's keys", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg } });
    expect(w.find('[data-test="pad-axis-0"]').text()).toContain("$width");
    expect(w.find('[data-test="pad-axis-1"]').text()).toContain("wild");
    const thumb = w.find('[role="slider"]');
    await thumb.trigger("keydown", { key: "ArrowRight" });
    expect(rows(last(w)).map((s) => s.value)).toEqual([1088, 0.8]);
    await thumb.trigger("keydown", { key: "ArrowDown" });
    expect(rows(last(w))[1]?.value).toBeCloseTo(0.79);
    w.unmount();
  });

  it("opens the edit strip from the toolbar pencil and sets the looks", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg, editRequest: 0 } });
    expect(w.find('[data-test="pad-looks"]').exists()).toBe(false);
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-shape-1.5"]').trigger("click");
    expect(last(w)?.pad).toEqual({ ratio: 1.5 });
    await w.find('[data-test="pad-swap"]').trigger("click");
    expect(rows(last(w)).map((s) => [s.var, s.out])).toEqual([["mood", 1], ["width", 2]]);
    w.unmount();
  });

  it("sets the style, Auto shape, size, dots and snap", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg, editRequest: 1 } });
    await w.setProps({ editRequest: 2 });
    await w.find('[data-test="pad-words"] input, [data-test="pad-words"]').trigger("click");
    expect(last(w)?.pad).toEqual({ words: true });
    await w.setProps({ modelValue: last(w) });
    expect(w.findAll(".wp-xypad__band").map((b) => b.text())).toEqual(["calm", "wild"]);
    await w.find('[data-test="pad-style-stick"]').trigger("click");
    await w.setProps({ modelValue: last(w) });
    // A round stick has no bands to name: Show words is off there.
    expect(w.findAll(".wp-xypad__band")).toHaveLength(0);
    expect(w.find('[data-test="pad-words"]').exists()).toBe(false);
    await w.find('[data-test="pad-style-pad"]').trigger("click");
    await w.setProps({ modelValue: last(w) });
    await w.find('[data-test="pad-shape-fit"]').trigger("click");
    expect(last(w)?.pad).toEqual({ words: true, fit: true });
    await w.find('[data-test="pad-size-s"]').trigger("click");
    await w.find('[data-test="pad-snap-dots"]').trigger("click");
    expect(last(w)?.pad).toMatchObject({ snap_dots: true });
    expect(w.findAll(".wp-xypad__cell")).toHaveLength(2);
    await w.find('[data-test="pad-tint"]').trigger("click");
    expect(last(w)?.pad).toMatchObject({ no_tint: true });
    w.unmount();
  });

  it("puts a dot on every step by default", () => {
    const small = padConfig({ rows: [
      { id: "x", kind: "slider", name: "X", var: "x", value: 0.5, min: 0, max: 1, step: 0.25, decimals: 2 },
      { id: "y", kind: "slider", name: "Y", var: "y", value: 0.5, min: 0, max: 1, step: 0.5, decimals: 2 },
    ] });
    const w = mount(SliderPadWidget, { props: { modelValue: small } });
    expect(w.findAll(".wp-xypad__dot")).toHaveLength(3);
    w.unmount();
  });

  it("an axis window keeps its output and slot", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg }, attachTo: document.body });
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-edit-1"]').trigger("click");
    for (let i = 0; i < 4; i++) {
      await vi.dynamicImportSettled();
      await flushPromises();
    }
    expect(document.body.querySelector('[data-test="sl-pin"]')).toBeNull();
    expect(document.body.textContent).toContain("Y axis");
    document.body.querySelector<HTMLElement>('[data-test="sl-out-type-float"]')?.click();
    await flushPromises();
    document.body.querySelector<HTMLElement>('[data-test="sl-window-done"]')?.click();
    await flushPromises();
    expect(rows(last(w))[1]).toMatchObject({ var: "mood", pin: true, out: 2, out_type: "float" });
    w.unmount();
  });
  it("Match X copies X's range into Y's window", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg }, attachTo: document.body });
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-edit-1"]').trigger("click");
    for (let i = 0; i < 4; i++) {
      await vi.dynamicImportSettled();
      await flushPromises();
    }
    expect(document.body.querySelector('[data-test="sl-match-Y"]')).toBeNull();
    document.body.querySelector<HTMLElement>('[data-test="sl-match-X"]')?.click();
    await flushPromises();
    document.body.querySelector<HTMLElement>('[data-test="sl-window-done"]')?.click();
    await flushPromises();
    expect(rows(last(w))[1]).toMatchObject({ var: "mood", name: "Mood", min: 512, max: 2048, step: 64, decimals: 0, mode: "words", value: 512 });
    w.unmount();
  });

  it("swaps with X from Y's window, keeping each output", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg }, attachTo: document.body });
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-edit-1"]').trigger("click");
    for (let i = 0; i < 4; i++) {
      await vi.dynamicImportSettled();
      await flushPromises();
    }
    document.body.querySelector<HTMLElement>('[data-test="sl-swap-X"]')?.click();
    await flushPromises();
    expect(rows(last(w)).map((s) => [s.var, s.out])).toEqual([["mood", 1], ["width", 2]]);
    w.unmount();
  });

  it("Size fills untouched axes, and Stick has no Area", async () => {
    const fresh = mount(SliderPadWidget, { props: { modelValue: padConfig("", 2) } });
    await fresh.setProps({ editRequest: 1 });
    await fresh.find('[data-test="pad-style-size"]').trigger("click");
    expect(rows(last(fresh)).map((s) => s.var)).toEqual(["width", "height"]);
    expect(last(fresh)?.pad).toEqual({ style: "size", fit: true });
    await fresh.setProps({ modelValue: withStyle("stick") });
    expect(fresh.find('[data-test="pad-area"]').exists()).toBe(false);
    fresh.unmount();
  });
});

function withStyle(style: "stick"): SlidersConfig {
  return { ...padConfig("", 2), pad: { style } };
}

describe("SliderPadWidget, template line", () => {
  it("adds a template on a 2D pad, previews it and removes it", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg, editRequest: 0 } });
    await w.setProps({ editRequest: 1 });
    expect(w.find('[data-test="pad-phrase"]').exists()).toBe(false);
    await w.find('[data-test="pad-phrase-add"]').trigger("click");
    const added = rows(last(w));
    expect(added.map((s) => s.var)).toEqual(["width", "mood", "pad_text"]);
    expect(added[2]).toMatchObject({ mode: "text", text: "$width, $mood", out: 0 });
    await w.setProps({ modelValue: last(w) });
    await flushPromises();
    expect(w.find('[data-test="pad-phrase-add"]').exists()).toBe(false);
    expect(w.find('[data-test="pad-phrase-out"]').text()).toBe("1024, wild");
    await w.find('[data-test="pad-phrase-remove"]').trigger("click");
    expect(rows(last(w)).map((s) => s.var)).toEqual(["width", "mood"]);
    w.unmount();
  });
});

describe("SliderPadWidget, 3D", () => {
  const three = padConfig("", 3);

  it("shows three axes, sets Z from the fader and rings the point", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: three, dims: 3 } });
    expect(w.find('[data-test="pad-axis-2"]').text()).toContain("Z");
    expect(w.find(".wp-xypad__ring").exists()).toBe(true);
    const fader = w.find('[data-test="pad-z"] [role="slider"]');
    await fader.trigger("keydown", { key: "ArrowUp" });
    expect(rows(last(w)).map((s) => s.value)).toEqual([0.5, 0.5, 0.55]);
    w.unmount();
  });

  it("moves Z with the mouse wheel over the pad", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: three, dims: 3 } });
    const box = w.find('[data-test="pad"]').element.parentElement;
    box?.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true }));
    expect(rows(last(w))[2]?.value).toBeCloseTo(0.45);
    w.unmount();
  });

  it("turns to Orbit with the camera words, then the light words", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: three, dims: 3, editRequest: 0 } });
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-style-orbit"]').trigger("click");
    const cam = last(w);
    expect(cam?.pad).toEqual({ style: "orbit" });
    expect(rows(cam).map((s) => s.var)).toEqual(["view_side", "view_height", "view_shot", "view"]);
    await w.setProps({ modelValue: cam });
    expect(w.find('[data-test="orbit"]').exists()).toBe(true);
    expect(w.find('[data-test="pad-phrase-out"]').text()).toContain("front-left view, high angle, medium shot");
    expect(w.find('[data-test="pad-swap"]').exists()).toBe(false);
    await w.find('[data-test="orbit-light"]').trigger("click");
    expect(last(w)?.pad).toEqual({ style: "orbit", light: true });
    await w.setProps({ modelValue: last(w) });
    expect(w.find(".wp-orbit").attributes("data-variant")).toBe("light");
    await w.find('[data-test="orbit-look-camera"]').trigger("click");
    expect(last(w)?.pad).toEqual({ style: "orbit" });
    // The orbit's keys move the around axis and keep the phrase row.
    await w.find('[data-test="orbit"] [role="slider"]').trigger("keydown", { key: "ArrowRight" });
    expect(rows(last(w)).map((s) => s.value).slice(0, 3)).toEqual([-30, 30, 0.5]);
    expect(rows(last(w))[3]?.var).toBe("light");
    w.unmount();
  });

  it("turns to Mix with the style example and blends from the triangle", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: three, dims: 3, editRequest: 0 } });
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-style-mix"]').trigger("click");
    const mix = last(w) ?? three;
    expect(mix?.pad).toEqual({ style: "mix" });
    expect(rows(mix).map((s) => s.var)).toEqual(["mix_a", "mix_b", "mix_c", "style_mix"]);
    await w.setProps({ modelValue: mix });
    expect(w.find('[data-test="mix"]').exists()).toBe(true);
    expect(w.find('[data-test="pad-shape-1"]').exists()).toBe(false);
    expect(w.find('[data-test="pad-swap"]').exists()).toBe(false);
    expect(w.findAll(".wp-tri__label").map((l) => l.text())).toEqual(["Watercolor 40%", "Ink sketch 30%", "Oil painting 30%"]);
    await w.find('[data-test="mix"] [role="slider"]').trigger("keydown", { key: "1" });
    expect(rows(last(w)).map((s) => s.value).slice(0, 3)).toEqual([1, 0, 0]);
    expect(rows(last(w))[3]?.var).toBe("style_mix");
    // A pad with a phrase already keeps its axes when it turns to Mix.
    await w.setProps({ modelValue: { ...mix, pad: {} } });
    await w.find('[data-test="pad-style-mix"]').trigger("click");
    expect(rows(last(w)).map((s) => s.value).slice(0, 3)).toEqual([0.4, 0.3, 0.3]);
    expect(last(w)?.pad).toEqual({ style: "mix" });
    w.unmount();
  });

  it("starts the style example again from the strip", async () => {
    const mix = { ...mixPreset(three), rows: rows(mixPreset(three)).map((s, i) => (i === 0 ? { ...s, name: "Mine" } : s)) };
    const w = mount(SliderPadWidget, { props: { modelValue: mix, dims: 3, editRequest: 1 } });
    await w.setProps({ editRequest: 2 });
    await w.find('[data-test="mix-example"]').trigger("click");
    expect(rows(last(w))[0]?.name).toBe("Watercolor");
    w.unmount();
  });

  it("opens the phrase row in the slider window, named Template", async () => {
    const plain = mount(SliderPadWidget, { props: { modelValue: three, dims: 3, editRequest: 1 } });
    await plain.setProps({ editRequest: 2 });
    expect(plain.find('[data-test="pad-edit-phrase"]').exists()).toBe(false);
    plain.unmount();
    const cam = orbitPreset(three, "camera");
    const w = mount(SliderPadWidget, { props: { modelValue: cam, dims: 3, editRequest: 1 }, attachTo: document.body });
    await w.setProps({ editRequest: 2 });
    await w.find('[data-test="pad-edit-phrase"]').trigger("click");
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    expect(document.body.textContent).toContain("Template");
    expect(document.body.querySelector('[data-test="sl-pin"]')).toBeNull();
    w.unmount();
  });

  it("adds a zone, edits it and tints the pad where it is", async () => {
    const w = mount(SliderPadWidget, { props: { modelValue: cfg, editRequest: 0, canvasGroups: [{ value: "Upscale", label: "Upscale" }] } });
    expect(w.find('[data-test="pad-zones"]').exists()).toBe(false);
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-zone-add"]').trigger("click");
    let next = last(w);
    const z = next?.pad?.zones?.[0];
    expect(z).toMatchObject({ name: "Zone 1", mode: "bypass", x: { from: 1280 }, y: { from: 0.5 } });
    await w.setProps({ modelValue: next });
    await w.find(`[data-test="pad-zone-mode-${z?.id}-mute"]`).trigger("click");
    next = last(w);
    expect(next?.pad?.zones?.[0]?.mode).toBe("mute");
    await w.setProps({ modelValue: next });
    // The zone line carries its dot's place; the pad draws its box.
    expect(w.find(`[data-test="pad-zone-${z?.id}"]`).attributes("data-wp-socket")).toBe(`ctl_${z?.id}`);
    const box = w.find(`[data-test="pad-zone-box-${z?.id}"]`);
    expect(box.attributes("data-mode")).toBe("mute");
    // Width 1024 is left of 1280: the point is outside.
    expect(box.attributes("data-on")).toBeUndefined();
    await w.find(`[data-test="pad-zone-remove-${z?.id}"]`).trigger("click");
    expect(last(w)?.pad).toBeUndefined();
    w.unmount();
  });

  it("colours a zone, shows what it does as an icon, and Stick draws it on the circle", async () => {
    const zone = { id: "0000000a", name: "Low", mode: "mute" as const, color: "#123456", x: { to: 900 } };
    const start = { ...cfg, pad: { zones: [zone], area: true as const } };
    const w = mount(SliderPadWidget, { props: { modelValue: start } });
    const box = w.find('[data-test="pad-zone-box-0000000a"]');
    expect(box.attributes("style")).toContain("--_zone: #123456");
    expect(box.find(".pi-volume-off").exists()).toBe(true);
    expect(w.find('[data-test="pad-zone-0000000a"] .pi-volume-off').exists()).toBe(true);
    expect(w.find(".wp-xypad__area").exists()).toBe(true);
    // Stick: Area is off even when set, and the zone is cut to the circle.
    await w.setProps({ modelValue: { ...start, pad: { ...start.pad, style: "stick" as const } } });
    expect(w.find(".wp-xypad__area").exists()).toBe(false);
    expect(w.find('[data-test="pad-zone-round"] [data-test="pad-zone-box-0000000a"] .wp-pad__zone-edge').exists()).toBe(true);
    w.unmount();
  });

  it("draws 3D zones' Z ranges beside the fader and dims a box while Z is outside it", () => {
    const three = padConfig("", 3);
    const start: SlidersConfig = { ...three, rows: three.rows.map((r, i) => (i === 2 ? { ...r, value: 0.3 } : r)), pad: { zones: [
      { id: "0000000a", name: "Far", mode: "mute", z: { from: 0.6 } },
      { id: "0000000b", name: "Any", mode: "bypass" },
    ] } };
    const w = mount(SliderPadWidget, { props: { modelValue: start, dims: 3 } });
    expect(w.find('[data-test="pad-zlane-0000000a"]').exists()).toBe(true);
    expect(w.find('[data-test="pad-zlane-0000000b"]').exists()).toBe(false);
    expect(w.find('[data-test="pad-zone-box-0000000a"]').attributes("data-zoff")).toBe("true");
    expect(w.find('[data-test="pad-zone-box-0000000b"]').attributes("data-zoff")).toBeUndefined();
    w.unmount();
  });

  it("draws zones on the Orbit and Mix pads", async () => {
    const cam = orbitPreset(padConfig("", 3), "camera");
    const zone = { id: "0000000a", name: "Front", mode: "bypass" as const, x: { from: -45, to: 45 } };
    const w = mount(SliderPadWidget, { props: { modelValue: { ...cam, pad: { ...cam.pad, zones: [zone] } }, dims: 3 } });
    // Around only: drawn from above, not from the side.
    expect(w.findAll('[data-test="orbit"] [data-zone="0000000a"]')).toHaveLength(1);
    const mix = mixPreset(padConfig("", 3));
    await w.setProps({ modelValue: { ...mix, pad: { ...mix.pad, zones: [{ ...zone, x: { from: 0.5 } }] } } });
    expect(w.find('[data-test="mix"] [data-zone="0000000a"]').exists()).toBe(true);
    w.unmount();
  });

  it("opens the 2D template as a template, and offers the zone variable in it", async () => {
    const withPhrase = padConfig({ rows: [...cfg.rows, { id: "p", kind: "slider", name: "Template", var: "pad_text", mode: "text", text: "$width" }], pad: { zone_var: "pad_zone" } });
    const w = mount(SliderPadWidget, { props: { modelValue: withPhrase, editRequest: 0 }, attachTo: document.body });
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-edit-phrase"]').trigger("click");
    for (let i = 0; i < 4; i++) {
      await vi.dynamicImportSettled();
      await flushPromises();
    }
    // The template's window (it used to open as a "Z axis" on 2D): no
    // slider preview, no output.
    expect(document.body.textContent).toContain("Template");
    expect(document.body.textContent).not.toContain("Z axis");
    expect(document.body.querySelector('[data-test="sl-window-preview"]')).toBeNull();
    expect(document.body.querySelector('[data-test="sl-pin"]')).toBeNull();
    // The zone variable's name box keeps its $ outside the text.
    const box = w.get('[data-test="pad-zone-var-name"]');
    const name = box.element instanceof HTMLInputElement ? box.element : box.get("input").element as HTMLInputElement;
    expect(name.value).toBe("pad_zone");
    w.unmount();
  });

  it("turns zone words on and shows what the zone variable holds", async () => {
    const zone = { id: "0000000a", name: "Wide", mode: "run" as const, x: { from: 1000 } };
    const start = { ...cfg, pad: { zones: [zone] } };
    const w = mount(SliderPadWidget, { props: { modelValue: start, editRequest: 0 } });
    await w.setProps({ editRequest: 1 });
    await w.find('[data-test="pad-zone-words"] input, [data-test="pad-zone-words"]').trigger("click");
    let next = last(w);
    expect(next?.pad?.zone_var).toBe("pad_zone");
    await w.setProps({ modelValue: next });
    const word = w.find('[data-test="pad-zone-word-0000000a"] input, [data-test="pad-zone-word-0000000a"]');
    await word.setValue("wide shot");
    await word.trigger("change");
    next = last(w);
    expect(next?.pad?.zones?.[0]?.word).toBe("wide shot");
    // Out of edit: the variable line says the word of the zone the point is in.
    await w.setProps({ modelValue: next, editRequest: 2 });
    expect(w.find('[data-test="pad-zone-var"]').text()).toContain("$pad_zone");
    expect(w.find('[data-test="pad-zone-var"]').text()).toContain("wide shot");
    w.unmount();
  });

  it("shows a zone the point is in, with its icon", async () => {
    const zone = { id: "0000000a", name: "Wide", mode: "bypass" as const, x: { from: 1000 } };
    const w = mount(SliderPadWidget, {
      props: {
        modelValue: { ...cfg, pad: { zones: [zone] } },
        controls: { "0000000a": { control: "bypass", active: true, hint: "Bypasses now: Upscale" } },
        focusSpots: { "0000000a": [{ key: "n:2", label: "Upscale", kind: "node", count: 1 }] },
      },
    });
    const line = w.find('[data-test="pad-zone-0000000a"]');
    expect(line.attributes("data-on")).toBeDefined();
    expect(line.text()).toContain("Width from 1000");
    expect(line.text()).toContain("Bypassing");
    await w.find('[data-test="tg-ctl-show-0000000a"]').trigger("click");
    expect(w.emitted("focus-target")?.[0]).toEqual(["0000000a", "n:2"]);
    w.unmount();
  });
});

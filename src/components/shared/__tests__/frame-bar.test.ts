import { afterEach, describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import FrameBar from "../FrameBar.vue";
import FrameMark from "../FrameMark.vue";
import TogglesWidget from "../../toggles/TogglesWidget.vue";
import SlidersWidget from "../../sliders/SlidersWidget.vue";
import SliderPadWidget from "../../sliders/SliderPadWidget.vue";
import { currentFrame, setFrame } from "../../context-loop/frame-cursor";
import { defaultTogglesConfig, type ToggleRow, type TogglesConfig } from "../../../extension/toggles";
import { padConfig, type SliderRow, type SlidersConfig } from "../../../extension/sliders";

afterEach(() => setFrame(null));

describe("FrameBar", () => {
  it("shows Base empty and a frame 1-based, and picks 0-based frames", async () => {
    const w = mount(FrameBar, { props: { count: 4, frame: null } });
    const input = w.find<HTMLInputElement>('[data-test="frame-bar-num"]');
    expect(input.element.value).toBe("");
    expect(w.find('[data-test="frame-bar-base"]').exists()).toBe(false);
    expect(w.find('[data-test="frame-bar-note"]').exists()).toBe(false);
    await input.setValue("9");
    await input.trigger("change");
    expect(w.emitted("select")?.at(-1)).toEqual([3]);
    await w.setProps({ frame: 1 });
    expect(input.element.value).toBe("2");
    expect(w.find('[data-test="frame-bar-note"]').text()).toBe("Frame 2 only");
    await w.find('[data-test="frame-bar-base"]').trigger("click");
    expect(w.emitted("select")?.at(-1)).toEqual([null]);
  });
});

describe("FrameMark", () => {
  it("is an amber #k chip whose × reverts on a frame with its own value", async () => {
    const w = mount(FrameMark, { props: { frames: [1, 3], current: 1 } });
    expect(w.find('[data-test="frame-mark-own"]').text()).toContain("#2");
    await w.find('[data-test="frame-mark-own"] button').trigger("click");
    expect(w.emitted("revert")).toHaveLength(1);
  });
  it("counts the frames on Base, says graph-wide on a frame, and is empty otherwise", async () => {
    const w = mount(FrameMark, { props: { frames: [1, 3], current: null } });
    expect(w.find('[data-test="frame-mark-base"]').text()).toContain("2");
    await w.setProps({ frames: [], current: 2, wide: true });
    expect(w.find('[data-test="frame-mark-wide"]').exists()).toBe(true);
    await w.setProps({ wide: false });
    expect(w.html()).not.toContain("frame-mark");
  });
});

const tog = (id: string, on: boolean, extra: Partial<ToggleRow> = {}): ToggleRow => ({
  id, kind: "toggle", name: id, var: id, on, pin: false, out: 0, style: "switch", ...extra,
});

describe("Toggles / Sliders show frames inside a Context Loop", () => {
  it("TogglesWidget: a Frame bar only with more than one frame, marks per row, picks the Loop's frame", async () => {
    const cfg: TogglesConfig = { ...defaultTogglesConfig(), rows: [tog("rain", true), tog("wind", false)] };
    const w = mount(TogglesWidget, { props: { modelValue: cfg } });
    expect(w.find('[data-test="frame-bar"]').exists()).toBe(false);
    await w.setProps({ frameCount: 3, frame: 1, frameMarks: { rain: [1] } });
    expect(w.find('[data-test="frame-bar"]').exists()).toBe(true);
    expect(w.find('[data-test="tg-row-rain"] [data-test="frame-mark-own"]').exists()).toBe(true);
    expect(w.find('[data-test="tg-row-wind"] [data-test="frame-mark-own"]').exists()).toBe(false);
    await w.find('[data-test="tg-row-rain"] [data-test="frame-mark-own"] button').trigger("click");
    expect(w.emitted("revert-frame")?.at(-1)).toEqual(["rain"]);
    await w.find('[data-test="frame-bar-base"]').trigger("click");
    expect(currentFrame.value).toBeNull();
    w.unmount();
  });

  it("SlidersWidget: marks the rows with a value of their own", async () => {
    const s: SliderRow = { id: "a", kind: "slider", name: "Detail", var: "detail", value: 0.5, min: 0, max: 1, step: 0.05, decimals: 2, mode: "number", pin: false, out: 0, style: "row" };
    const cfg: SlidersConfig = { version: 1, rows: [s] };
    const w = mount(SlidersWidget, { props: { modelValue: cfg, frameCount: 4, frame: null, frameMarks: { a: [0, 2] } } });
    expect(w.find('[data-test="frame-mark-base"]').text()).toContain("2");
    await w.setProps({ frame: 2 });
    await w.find('[data-test="frame-mark-own"] button').trigger("click");
    expect(w.emitted("revert-frame")?.at(-1)).toEqual(["a"]);
    w.unmount();
  });

  it("SliderPadWidget: a Frame bar and a mark on each axis chip", async () => {
    const cfg = padConfig({ rows: [
      { id: "x", kind: "slider", name: "X", var: "x", value: 0.5 },
      { id: "y", kind: "slider", name: "Y", var: "y", value: 0.5 },
    ] });
    const w = mount(SliderPadWidget, { props: { modelValue: cfg, frameCount: 2, frame: 0, frameMarks: { y: [0] } } });
    expect(w.find('[data-test="frame-bar"]').exists()).toBe(true);
    expect(w.find('[data-test="pad-axis-1"] [data-test="frame-mark-own"]').exists()).toBe(true);
    expect(w.find('[data-test="pad-axis-0"] [data-test="frame-mark-own"]').exists()).toBe(false);
    w.unmount();
  });
});

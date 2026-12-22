import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import {
  assemblerFrameMarks,
  frameTextAt,
  frameTextsJoined,
  framesOverWire,
  withFrameTexts,
  ownTextsAt,
  isJsonFormat,
  parseAssemblerFrames,
  serializeAssemblerFrames,
  withFrameText,
  withoutFrameText,
} from "./assembler-frames";
import { assemblerFrameState, editShownText, revertShownText, shownText } from "../widgets/assembler-frame-state";
import { setFrame } from "../components/context-loop/frame-cursor";

describe("assembler frame texts for checks", () => {
  const raw = JSON.stringify({ "3": { template: "c" }, "1": { template: "a", negative: "n" }, "9": { negative: "" } });
  it("joins every frame's own text in frame order", () => {
    expect(frameTextsJoined(raw, "template")).toBe("a\nc");
    expect(frameTextsJoined(raw, "negative")).toBe("n");
    expect(frameTextsJoined("", "template")).toBe("");
    expect(withFrameTexts("base", raw, "template")).toBe("base\na\nc");
    expect(withFrameTexts("", raw, "negative")).toBe("n");
    expect(withFrameTexts("base", "", "template")).toBe("base");
  });
  it("lists the frames under the count whose own text beats a wire", () => {
    const f = parseAssemblerFrames(raw);
    expect(framesOverWire(f, 4, "template")).toEqual([1, 3]);
    expect(framesOverWire(f, 2, "template")).toEqual([1]);
    expect(framesOverWire(f, 12, "negative")).toEqual([1, 9]);
  });
});

describe("assembler frames", () => {
  it("parses only frame keys with text, and stores sorted JSON or nothing", () => {
    const f = parseAssemblerFrames('{"10": {"template": "b"}, "2": {"negative": "", "x": 1}, "y": {"template": "c"}, "3": {"template": 4}}');
    expect(f).toEqual({ "10": { template: "b" }, "2": { negative: "" } });
    expect(serializeAssemblerFrames(f)).toBe('{"2":{"negative":""},"10":{"template":"b"}}');
    expect(serializeAssemblerFrames({})).toBe("");
    expect(parseAssemblerFrames("")).toEqual({});
    expect(parseAssemblerFrames("{oops")).toEqual({});
  });

  it("a frame's own text, else Base", () => {
    const f = { "1": { template: "T1" } };
    expect(frameTextAt(f, 1, "template", "T")).toBe("T1");
    expect(frameTextAt(f, 1, "negative", "N")).toBe("N");
    expect(frameTextAt(f, 2, "template", "T")).toBe("T");
    expect(frameTextAt(f, null, "template", "T")).toBe("T");
  });

  it("sets, drops back to Base and lists own texts", () => {
    let f = withFrameText({}, 1, "template", "T1", "T");
    f = withFrameText(f, 1, "negative", "N1", "N");
    expect(ownTextsAt(f, 1)).toEqual(["template", "negative"]);
    expect(assemblerFrameMarks(f, 4)).toEqual({ template: [1], negative: [1] });
    expect(withFrameText(f, 1, "template", "T", "T")).toEqual({ "1": { negative: "N1" } });
    expect(withoutFrameText(f, 1, "negative")).toEqual({ "1": { template: "T1" } });
    expect(withoutFrameText(f, 1)).toEqual({});
    expect(assemblerFrameMarks(f, 1)).toEqual({});
  });
});

describe("assembler frame state", () => {
  it("edits on a frame go into that frame; Base edits are the caller's", async () => {
    const node = {};
    const st = assemblerFrameState(node);
    expect(assemblerFrameState(node)).toBe(st);
    const stored: string[] = [];
    st.store = (next) => {
      st.frames.value = next;
      stored.push(JSON.stringify(next));
    };
    st.count.value = 4;
    expect(editShownText(st, "template", "x", "base")).toBe(false);
    st.view.pick(2);
    expect(st.shown.value).toBe(2);
    expect(editShownText(st, "template", "night", "base")).toBe(true);
    expect(shownText(st, "template", "base")).toBe("night");
    expect(shownText(st, "negative", "neg")).toBe("neg");
    revertShownText(st, "template");
    expect(shownText(st, "template", "base")).toBe("base");
    expect(stored).toEqual(['{"2":{"template":"night"}}', "{}"]);
    // A frame past the Loop's count shows Base.
    st.view.pick(7);
    expect(st.shown.value).toBeNull();
    // The Loop's Edit frame moves every node.
    setFrame(1);
    await nextTick();
    expect(st.shown.value).toBe(1);
    setFrame(null);
  });

  it("keeps the Format switch next to the frames", () => {
    expect(serializeAssemblerFrames({}, true)).toBe('{"format":"json"}');
    const both = serializeAssemblerFrames({ 2: { template: "b" } }, true);
    expect(isJsonFormat(both)).toBe(true);
    expect(parseAssemblerFrames(both)).toEqual({ 2: { template: "b" } });
    expect(isJsonFormat("")).toBe(false);
    expect(isJsonFormat('{"format":"text"}')).toBe(false);
  });
});

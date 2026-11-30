import { describe, expect, it } from "vitest";
import type { AiThinkingInfo } from "../../api/types";
import { sendsLabel, thinkingChoices, thinkingLevels } from "../ai-thinking";

function info(over: Partial<AiThinkingInfo>): AiThinkingInfo {
  return {
    kind: "levels", options: [], can_off: true, default: null, source: "server",
    shown: [], sends: {}, refused: [], thought_out: false, note: "", ...over,
  };
}

describe("thinkingChoices", () => {
  it("offers the usual five without word from the server", () => {
    expect(thinkingChoices(null, "auto").map((o) => o.value)).toEqual(
      ["auto", "off", "low", "medium", "high"]);
  });

  it("offers only off and on for an on/off model, keeping a saved level marked", () => {
    const qwen = info({ kind: "switch", shown: ["auto", "off", "on"], sends: { low: "on" } });
    const got = thinkingChoices(qwen, "low", true);
    expect(got.map((o) => o.value)).toEqual(["auto", "off", "on", "low"]);
    expect(got[3].label).toBe("Low (means On)");
  });

  it("offers a model's own levels", () => {
    const claude = info({ options: ["low", "medium", "high", "xhigh", "max"], can_off: false,
      shown: ["auto", "low", "medium", "high", "xhigh", "max"] });
    expect(thinkingChoices(claude, "max").map((o) => o.label)).toEqual([
      "As the model does", "Low: think a little", "Medium", "High", "Extra high",
      "Max: think the most"]);
  });
});

describe("sendsLabel", () => {
  it("says what a choice becomes", () => {
    const i = info({ sends: { high: "auto", low: "low", off: "low" } });
    expect(sendsLabel(i, "high")).toBe("model's default");
    expect(sendsLabel(i, "low")).toBe("as picked");
    expect(sendsLabel(i, "off")).toBe("means Low");
  });
});

describe("thinkingLevels", () => {
  it("grades an on/off model's one level in the middle", () => {
    const got = thinkingLevels(info({ kind: "switch", shown: ["auto", "off", "on"] }), "on");
    expect(got.map((l) => [l.short, l.kind, l.strength])).toEqual([
      ["Auto", "auto", 0], ["Off", "off", 0], ["On", "level", 0.5]]);
  });

  it("grades eight levels from Min to Max, Extra high and Max glowing", () => {
    const inkling = info({ shown: ["auto", "off", "minimal", "low", "medium", "high", "xhigh", "max"] });
    const got = thinkingLevels(inkling, "max");
    expect(got.map((l) => l.short)).toEqual(["Auto", "Off", "Min", "Low", "Med", "High", "XHigh", "Max"]);
    expect(got.filter((l) => l.kind === "level").map((l) => Math.round(l.strength * 100)))
      .toEqual([0, 20, 40, 60, 80, 100]);
    expect(got.filter((l) => l.glow).map((l) => l.value)).toEqual(["xhigh", "max"]);
  });

  it("keeps a saved level this model doesn't have, and says what it sends", () => {
    const got = thinkingLevels(info({ kind: "switch", shown: ["auto", "off", "on"], sends: { low: "on" } }), "low");
    expect(got.at(-1)?.value).toBe("low");
    expect(got.at(-1)?.hint).toBe("Not one of this model's levels: means On.");
  });
});

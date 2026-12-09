import { describe, expect, it } from "vitest";
import { tookLabel, usageCard } from "../chat-took";

describe("tookLabel", () => {
  it("says how long an answer took, short", () => {
    expect(tookLabel(40)).toBe("0.1 s");
    expect(tookLabel(840)).toBe("0.8 s");
    expect(tookLabel(9_960)).toBe("10 s");
    expect(tookLabel(12_400)).toBe("12 s");
    expect(tookLabel(60_000)).toBe("1 min");
    expect(tookLabel(125_000)).toBe("2 min 5 s");
  });
  it("says nothing without a time", () => {
    expect(tookLabel(undefined)).toBe("");
    expect(tookLabel(-1)).toBe("");
  });
});

describe("usage and time", () => {
  it("shortens token counts", async () => {
    const { tokensShort } = await import("../chat-took");
    expect(tokensShort(980)).toBe("980");
    expect(tokensShort(12_400)).toBe("12.4k");
    expect(tokensShort(1000)).toBe("1k");
    expect(tokensShort(250_000)).toBe("250k");
    expect(tokensShort(1_200_000)).toBe("1.2M");
  });
  it("labels what an answer used, read plus written", async () => {
    const { spentLabel, spentTitle } = await import("../chat-took");
    const s = { prompt: 12_000, output: 400, cached: 9_000, calls: 2 };
    expect(spentLabel(s)).toBe("12.4k");
    expect(spentLabel(undefined)).toBe("");
    const title = spentTitle(s);
    expect(title).toContain("from the cache (75%)");
    expect(title).toContain("2 model calls");
  });
  it("shows the time today and the date before that", async () => {
    const { shortTime, fullTime } = await import("../chat-took");
    const now = new Date("2026-11-25T12:00:00");
    expect(shortTime("2026-11-25T09:05:00", now)).not.toMatch(/25/);
    expect(shortTime("2026-11-20T09:05:00", now)).toMatch(/20/);
    expect(shortTime("nope", now)).toBe("");
    expect(fullTime("nope")).toBe("");
  });
});

describe("usageCard", () => {
  it("splits the time into model and tools and works out the speed", () => {
    const c = usageCard({ prompt: 26965, cached: 22410, output: 381, thought: 90, calls: 2, ms: 33800, gen_ms: 7620, first_ms: 1900 },
      41200, { used: 27346, window: 200000, estimated: false, about: true, parts: { instructions: 4210, messages: 12176, tools: 0 } });
    expect(c.tokens).toEqual({ read: 26965, cached: 22410, written: 381, thinking: 90, calls: 2 });
    expect(c.time).toEqual({ totalMs: 41200, modelMs: 33800, toolsMs: 7400, firstTokenMs: 1900, tokensPerSecond: 50 });
    expect(c.context?.parts).toEqual([
      { label: "Instructions", tokens: 4210, tone: "accent" }, { label: "Messages", tokens: 12176, tone: "info" }]);
  });

  it("leaves out what it doesn't have", () => {
    const c = usageCard({ prompt: 900, output: 40 }, undefined, null);
    expect(c.context).toBeNull();
    expect(c.time).toBeNull();
    expect(c.tokens?.read).toBe(900);
  });
});

import { describe, expect, it } from "vitest";
import {
  MAX_STANDINS, addStandin, newStandin, standinFrames, standinWrites, standinsForRun,
} from "./standins";
import type { StandinSpec } from "../api/types";

describe("stand-ins", () => {
  it("puts a loop first and refuses a second one", () => {
    const t = newStandin("toggles");
    const one = addStandin([t], newStandin("loop"));
    expect(one.map((s) => s.kind)).toEqual(["loop", "toggles"]);
    expect(addStandin(one, newStandin("loop"))).toBe(one);
  });

  it("stops at the server's cap", () => {
    const full = Array.from({ length: MAX_STANDINS }, () => newStandin("values"));
    expect(addStandin(full, newStandin("model"))).toBe(full);
  });

  it("lists the vars the stand-ins write", () => {
    const list: StandinSpec[] = [
      { kind: "loop", count: 3, var: "beat" },
      { kind: "toggles", rows: [{ var: "$rain", on: true }, { var: " ", on: false }] },
      { kind: "slider", rows: [{ var: "age", value: 30 }] },
      { kind: "model", family: "sdxl", variant: "", name: "" },
      { kind: "values", values: { subject: "a cat" } },
      { kind: "toggles", rows: [{ var: "hidden", on: true }], config: { rows: [] } },
    ];
    expect(standinWrites(list).sort()).toEqual(
      ["age", "beat", "model_family", "model_name", "model_variant", "rain", "subject"],
    );
  });

  it("cleans rows before a run", () => {
    const out = standinsForRun([
      { kind: "toggles", rows: [{ var: "$rain", on: true }, { var: "", on: true }] },
      { kind: "seeds", rows: [{ name: " pose ", seed: 7 }, { name: "", seed: 1 }], use: "gone" },
      { kind: "values", values: { "$sky": "blue", "": "x" } },
    ]);
    expect(out).toEqual([
      { kind: "toggles", rows: [{ var: "rain", on: true }] },
      { kind: "seeds", rows: [{ name: "pose", seed: 7 }] },
      { kind: "values", values: { sky: "blue" } },
    ]);
  });

  it("counts frames from the loop", () => {
    expect(standinFrames([])).toBe(1);
    expect(standinFrames([{ kind: "loop", count: 5 }])).toBe(5);
  });
});

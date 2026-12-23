import { describe, expect, it } from "vitest";
import { twinNotes } from "../twin-notes";

const wild = (id: string, n: number, variable = "act", name = "Act plan") => ({
  id, name, type: "wildcard", payload: { var_binding: variable, options: Array.from({ length: n }, () => ({})) },
});
const notes = (...args: Parameters<typeof twinNotes>) => Object.fromEntries(twinNotes(...args));

describe("twinNotes", () => {
  it("says the first thing that differs", () => {
    expect(notes([wild("a0000001", 1), wild("a0000002", 4, "act", "act plan ")], []))
      .toEqual({ a0000001: "1 option", a0000002: "4 options" });
    expect(notes([wild("a0000001", 3, "$one"), wild("a0000002", 3, "two")], []))
      .toEqual({ a0000001: "$one", a0000002: "$two" });
    const homes = [{ id: "b1", name: "Day", children: [{ id: "a0000001" }] }, { id: "b2", name: "Night", children: [{ id: "a0000002" }] }];
    expect(notes([wild("a0000001", 3), wild("a0000002", 3)], homes)).toEqual({ a0000001: "in Day", a0000002: "in Night" });
  });

  it("falls back to enough of the id to tell them apart", () => {
    expect(notes([wild("a0011111", 3), wild("b0022222", 3)], [])).toEqual({ a0011111: "#a001", b0022222: "#b002" });
    expect(notes([wild("a0011111", 3), wild("a0012222", 3)], [])).toEqual({ a0011111: "#a0011", a0012222: "#a0012" });
    // Two of three alike is no difference.
    expect(notes([wild("a0011111", 3), wild("b0022222", 3), wild("c0033333", 4)], []).c0033333).toBe("#c003");
  });

  it("leaves unique names, other kinds and nameless items alone", () => {
    expect(notes([wild("a1", 1), { ...wild("a2", 2), type: "combine" }, wild("a3", 1, "x", ""), wild("a4", 2, "x", "")],
      [{ id: "b1", name: "Act plan", children: [] }])).toEqual({});
    expect(notes([], [{ id: "b1", name: "P", children: [{}] }, { id: "b2", name: "P", children: [] }])).toEqual({ b1: "1 item", b2: "0 items" });
  });
});

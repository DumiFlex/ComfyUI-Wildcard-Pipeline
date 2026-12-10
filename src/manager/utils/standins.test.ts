import { describe, expect, it } from "vitest";
import {
  MAX_STANDINS, addInjectorRow, addStandin, canMove, newStandin, normaliseImported, patchConfigRow,
  quickRows, setInput, stackForRun, standinDetail, standinFrames, standinWrites,
} from "./standins";
import { unsetReads } from "./scenario";
import type { ModuleRow, ScenarioStackItem, StandinSpec } from "../api/types";

const mod = (id: string): ScenarioStackItem => ({ module: id });

describe("stand-ins in the stack", () => {
  it("puts a loop first, refuses a second one, and adds the rest at the end", () => {
    const one = addStandin([mod("a")], newStandin("loop"));
    expect(one.map((i) => ("standin" in i ? i.standin.kind : "module"))).toEqual(["loop", "module"]);
    expect(addStandin(one, newStandin("loop"))).toBe(one);
    const two = addStandin(one, newStandin("toggles"));
    expect("standin" in two[2] && two[2].standin.kind).toBe("toggles");
  });

  it("stops at the server's cap", () => {
    let stack: ScenarioStackItem[] = [];
    for (let i = 0; i < MAX_STANDINS; i++) stack = addStandin(stack, newStandin("values"));
    expect(addStandin(stack, newStandin("model"))).toBe(stack);
  });

  it("keeps a loop on top while dragging", () => {
    const stack = addStandin([mod("a"), mod("b")], newStandin("loop"));
    expect(canMove(stack, 0, 2)).toBe(false); // the loop can't leave
    expect(canMove(stack, 2, 0)).toBe(false); // nothing goes above it
    expect(canMove(stack, 2, 1)).toBe(true);
    const plain = addStandin([mod("a")], newStandin("toggles"));
    expect(canMove(plain, 1, 0)).toBe(true);
  });

  it("counts frames from the first item's loop only", () => {
    expect(standinFrames([mod("a")])).toBe(1);
    expect(standinFrames([{ standin: { kind: "loop", count: 5 } }, mod("a")])).toBe(5);
    expect(standinFrames([{ standin: { kind: "loop", count: 5 }, enabled: false }])).toBe(1);
  });

  it("lists the vars stand-ins write, shorthand or node settings", () => {
    const list: StandinSpec[] = [
      { kind: "loop", count: 3, var: "beat" },
      { kind: "toggles", rows: [{ var: "$rain", on: true }, { var: " ", on: false }] },
      { kind: "model", family: "sdxl", variant: "", name: "" },
      { kind: "values", values: { subject: "a cat" } },
      { kind: "toggles", rows: [], config: { rows: [{ kind: "label", name: "x" }, { kind: "toggle", var: "night" }] } },
      { kind: "slider2d", rows: [], config: { rows: [{ var: "px" }, { var: "py" }] } },
      { kind: "injector", inputs: {}, config: { rows: [{ binding: "who", enabled: true }, { binding: "off", enabled: false }] } },
    ];
    expect(standinWrites(list).sort()).toEqual([
      "beat", "model_family", "model_name", "model_variant", "night", "px", "py", "rain", "subject", "who",
    ]);
  });

  it("counts a stand-in's writes only for items after it", () => {
    const combine = { id: "c", type: "combine", name: "c", payload: { template: "$rain day", output_var: "out" } } as unknown as ModuleRow;
    const toggles: ScenarioStackItem = { standin: { kind: "toggles", rows: [{ var: "rain", on: true }] } };
    expect(unsetReads([mod("c"), toggles], [combine], [], {})[0]).toEqual(["rain"]);
    expect(unsetReads([toggles, mod("c")], [combine], [], {})[1]).toEqual([]);
  });

  it("cleans shorthand rows before a run and sends node settings as they are", () => {
    const config = { rows: [{ kind: "toggle", var: "x", on: true, negative: "dark" }] };
    const out = stackForRun([
      mod("a"),
      { standin: { kind: "toggles", rows: [{ var: "$rain", on: true }, { var: "", on: true }] } },
      { standin: { kind: "seeds", rows: [{ name: " pose ", seed: 7 }, { name: "", seed: 1 }], use: "gone" } },
      { standin: { kind: "values", values: { "$sky": "blue", "": "x" } } },
      { standin: { kind: "toggles", rows: [], config }, enabled: false },
    ]);
    expect(out).toEqual([
      mod("a"),
      { standin: { kind: "toggles", rows: [{ var: "rain", on: true }] } },
      { standin: { kind: "seeds", rows: [{ name: "pose", seed: 7 }] } },
      { standin: { kind: "values", values: { sky: "blue" } } },
      { standin: { kind: "toggles", rows: [], config }, enabled: false },
    ]);
  });

  it("says what a card does", () => {
    expect(standinDetail({ kind: "loop", count: 1 })).toBe("1 frame");
    expect(standinDetail({ kind: "values", values: { a: "", b: "", c: "", d: "" } })).toBe("$a, $b, $c +1");
    expect(standinDetail({ kind: "seeds", rows: [{ name: "p", seed: 1 }], use: "p" })).toBe("1 seed · stack seed from p");
    expect(standinDetail({ kind: "toggles", rows: [] })).toBe("writes nothing yet");
  });
});

describe("quick edit of a node's own settings", () => {
  const toggles: StandinSpec = {
    kind: "toggles", rows: [],
    config: { mode: "any", rows: [
      { kind: "label", name: "Weather" },
      { kind: "toggle", id: "t1", var: "rain", on: true, negative: "sunny", frames: { 2: false } },
    ] },
  };

  it("lists the rows a test changes, never labels", () => {
    expect(quickRows(toggles)).toEqual([{ row: 1, name: "rain", field: "on", on: true, perFrame: true }]);
    const slider: StandinSpec = { kind: "slider", rows: [], config: { rows: [{ var: "age", value: 30, min: 18, max: 80 }] } };
    expect(quickRows(slider)[0]).toMatchObject({ name: "age", field: "number", value: 30, min: 18, max: 80 });
    expect(quickRows({ kind: "toggles", rows: [{ var: "x", on: true }] })).toEqual([]);
  });

  it("patches one row and keeps every other setting", () => {
    const off = patchConfigRow(toggles, 1, { on: false });
    expect(off.config?.rows).toEqual([
      { kind: "label", name: "Weather" },
      { kind: "toggle", id: "t1", var: "rain", on: false, negative: "sunny", frames: { 2: false } },
    ]);
    expect((toggles.config?.rows as { on: boolean }[])[1].on).toBe(true); // a copy
    const cleared = patchConfigRow(toggles, 1, { negative: "" });
    expect((cleared.config?.rows as Record<string, unknown>[])[1]).not.toHaveProperty("negative");
  });

  it("edits an injector's sockets and adds a row on the next free socket", () => {
    let inj = newStandin("injector");
    inj = setInput(inj, "input_0", "a fox");
    inj = patchConfigRow(inj, 0, { binding: "who", template: "a $input_0", negative: "blurry" });
    expect(quickRows(inj)).toEqual([{
      row: 0, name: "who", field: "input", slot: "input_0", template: "a $input_0", negative: "blurry",
    }]);
    inj = addInjectorRow(inj);
    expect(inj.kind === "injector" && inj.inputs).toEqual({ input_0: "a fox", input_1: "" });
    expect(quickRows(inj)[1]).toMatchObject({ slot: "input_1", name: "" });
  });

  it("gives imported specs the shape the editor expects", () => {
    const raw = { kind: "toggles", config: { rows: [] }, label: "Weather" } as unknown as StandinSpec;
    expect(normaliseImported(raw)).toEqual({ kind: "toggles", config: { rows: [] }, label: "Weather", rows: [] });
  });
});

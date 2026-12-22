import { describe, expect, it } from "vitest";
import { packMap, promptOutline } from "../pack-map";
import type { AiPackGraph, AiPackItem, AiPackPlan, AiPackRelation, AiPackSlot } from "../../api/types";

const item = (key: string, kind: AiPackItem["kind"], extra: Partial<AiPackItem> = {}): AiPackItem => ({
  key, id: key, kind, name: key, var: "", section: "", about: "", count: 8, tags: [],
  source: "", target: "", use: "", library_id: "", library_type: "", ...extra,
});
const slot = (name: string, axis: string, values: string[], extra: Partial<AiPackSlot> = {}): AiPackSlot => ({
  name, var: name.toLowerCase(), what: "", section: "", count: 8, show: "prompt", pick: "", hold: false,
  sometimes_none: 0, axes: [{ name: axis, values }], ...extra,
});
const rel = (kind: AiPackRelation["kind"], from: [string, string, string], to?: [string, string, string], extra: Partial<AiPackRelation> = {}): AiPackRelation => ({
  kind, from: { slot: from[0], axis: from[1], value: from[2] },
  ...(to ? { to: { slot: to[0], axis: to[1], value: to[2] } } : {}), ...extra,
});

const graph = {
  slots: [
    slot("Weapon", "arm", ["gun", "staff", "blade"]), slot("Race", "blood", ["elven", "human"]),
    slot("Class", "role", ["mage", "rogue"]), slot("Outfit", "role", ["rogue", "mage"]), slot("Mood", "feel", ["calm"]),
  ],
  fixed: [{ name: "Quality", var: "quality", text: "sharp", negative: "" }],
  relations: [
    rel("exclude", ["Race", "blood", "elven"], ["Weapon", "arm", "gun"]),
    rel("only", ["Class", "role", "mage"], ["Weapon", "arm", "staff"]),
    rel("only", ["Class", "role", "rogue"], ["Weapon", "arm", "blade"]),
    rel("agree", ["Class", "role", ""], ["Outfit", "role", ""]),
    rel("derive", ["Race", "blood", "elven"], undefined, { var: "title", text: "Elder", otherwise: "Hero" }),
  ],
  template: { lead: "portrait of $race, $quality", order: ["title", "race", "class", "outfit", "weapon"], tail: "", negative: "" },
} as unknown as AiPackGraph;

const items = [
  item("w", "wildcard", { var: "weapon" }), item("r", "wildcard", { var: "race" }), item("c", "wildcard", { var: "class" }),
  item("o", "wildcard", { var: "outfit" }), item("m", "wildcard", { var: "mood" }), item("t", "derivation", { var: "title" }),
  item("k", "constraint", { source: "class", target: "weapon" }), item("p", "template"),
];
const plan = (extra: Partial<AiPackPlan> = {}): AiPackPlan => ({ items, graph, ...extra }) as unknown as AiPackPlan;

describe("packMap", () => {
  it("draws a graph plan's relations, joining those between the same two items", () => {
    const got = packMap(plan());
    expect(got.nodes.map((n) => n.id).sort()).toEqual(["c", "o", "r", "t", "w"]);
    expect(got.edges.map((e) => [e.from, e.to, e.label])).toEqual([
      ["r", "w", "elven never gun"], ["c", "w", "2 rules"], ["c", "o", "same role"], ["r", "t", "elven: Elder"],
    ]);
    expect(got.edges[1].title).toBe("mage only staff; rogue only blade");
    // The line opens the constraint that makes it, else the item it writes.
    expect(got.edges.map((e) => e.item)).toEqual(["w", "k", "o", "t"]);
    expect(got.loose.map((i) => i.key)).toEqual(["m"]);
  });

  it("draws a rule the code added, which has an item and no relation", () => {
    const added = item("z", "constraint", { source: "mood", target: "race", about: "#calm gets only #calm; #loud gets only #loud" });
    const got = packMap(plan({ items: [...items, added] }));
    expect(got.edges.find((e) => e.item === "z")).toMatchObject({ from: "m", to: "r", label: "2 rules" });
  });

  it("leaves removed items and their lines out", () => {
    const got = packMap(plan(), new Set(["r"]));
    expect(got.edges.some((e) => e.from === "r")).toBe(false);
    expect(got.loose.map((i) => i.key)).toEqual(["m", "t"]);
  });

  it("reads a plan without a graph from its constraints and texts", () => {
    const flat = [items[0], items[2], item("k", "constraint", { source: "class", target: "weapon", about: "mages never carry guns" }),
      item("x", "derivation", { var: "tone", about: "from $class and $class, never $nobody" })];
    const got = packMap({ items: flat } as unknown as AiPackPlan);
    expect(got.edges.map((e) => [e.from, e.to, e.label])).toEqual([["c", "w", "mages never carry guns"], ["c", "x", "decides"]]);
  });
});

describe("promptOutline", () => {
  it("keeps every rule on every turn", () => {
    for (let turn = 0; turn < 12; turn++) {
      const said = Object.fromEntries(promptOutline(plan(), turn).map((p) => [p.var, p.text]));
      if (said.race.startsWith("elven")) expect(said.weapon).not.toContain("gun");
      expect(said.weapon).toBe(said.class.startsWith("mage") ? "staff weapon" : "blade weapon");
      expect(said.outfit.split(" ")[0]).toBe(said.class.split(" ")[0]);
      expect(said.title).toBe(said.race.startsWith("elven") ? "Elder" : "Hero");
    }
  });

  it("keeps the rules the code added itself", () => {
    const bare = { ...graph, relations: [] };
    const rule = item("z", "constraint", { source: "class", target: "outfit", about: "#mage gets only #mage; #rogue gets only #rogue" });
    for (let turn = 0; turn < 6; turn++) {
      const said = Object.fromEntries(promptOutline(plan({ graph: bare, items: [...items, rule] }), turn).map((p) => [p.var, p.text]));
      expect(said.outfit.split(" ")[0]).toBe(said.class.split(" ")[0]);
    }
  });

  it("starts with the lead and doesn't repeat what it reads", () => {
    const got = promptOutline(plan());
    expect(got.slice(0, 3).map((p) => p.text)).toEqual(["portrait of", "elven race", "sharp"]);
    expect(got.filter((p) => p.var === "race")).toHaveLength(1);
  });

  it("says a slot that is its own axis by its value alone", () => {
    const g = { ...graph, slots: [slot("Season", "season", ["winter"], { self_axis: "season" })], relations: [], fixed: [],
      template: { lead: "", order: ["season"], tail: "", negative: "" } } as AiPackGraph;
    expect(promptOutline(plan({ graph: g }))).toEqual([{ text: "winter", var: "season" }]);
  });
});

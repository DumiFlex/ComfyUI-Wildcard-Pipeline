import { describe, expect, it } from "vitest";
import type { AiChatProposal, BundleRow, ModuleRow, TemplateRow } from "../../api/types";
import { bundlesWith, chipCard, CHIP_ROWS, libraryItem, proposedItem, sameNamed, type ChipLibrary } from "../chip-card";

const mod = (id: string, type: string, name: string, payload: object, more: object = {}) =>
  ({ id, type, name, description: "", category_id: null, tags: [], payload, ...more }) as unknown as ModuleRow;
const hair = mod("aaaaaaaa", "wildcard", "Hair", {
  var_binding: "hair",
  options: Array.from({ length: 8 }, (_, i) => ({ id: `o${i}`, value: `hair ${i}`, weight: i ? 1 : 3 })),
}, { description: " Hair of the subject ", tags: ["people"], category_id: "c1", content_rating: "nsfw" });
const lib: ChipLibrary = {
  modules: [hair, mod("bbbbbbbb", "combine", "hair", { output_var: "$line", template: "$hair hair" })],
  bundles: [{ id: "cccccccc", name: "Portrait", children: [{ id: "aaaaaaaa", type: "wildcard", name: "Hair" }], tags: [] } as unknown as BundleRow],
  templates: [{ id: "dddddddd", name: "Plain", template_string: "a $hair portrait", tags: [] } as unknown as TemplateRow],
};
const card = (id: string, type: string) => {
  const item = libraryItem(lib, id, type);
  return item && chipCard(item, { category: () => ({ name: "People", color: "#abc", icon: null }) }, { aaaaaaaa: "Hair" });
};

describe("chip-card", () => {
  it("shows a wildcard's facts and its first options with their share", () => {
    const c = card("aaaaaaaa", "wildcard");
    expect(c?.kind).toBe("Wildcard");
    expect(c?.facts).toEqual(["8 options", "sets $hair"]);
    expect(c?.description).toBe("Hair of the subject");
    expect(c?.category?.name).toBe("People");
    expect(c?.nsfw).toBe(true);
    expect(c?.options).toHaveLength(CHIP_ROWS);
    expect(c?.options[0]).toMatchObject({ text: "hair 0", share: 30 });
    expect(c?.more).toBe(3);
    expect(c?.view).toBeNull();
  });

  it("shows the other kinds as their content", () => {
    expect(card("bbbbbbbb", "combine")).toMatchObject({ facts: ["sets $line"], view: { kind: "text", rows: [{ label: "$$line =", text: "$hair hair" }] } });
    expect(card("dddddddd", "template")?.view).toEqual({ kind: "text", rows: [{ label: "Prompt", text: "a $hair portrait" }] });
    expect(card("cccccccc", "bundle")).toMatchObject({ facts: ["1 item"], children: [{ name: "Hair", type: "wildcard" }], more: 0 });
    const rule = mod("eeeeeeee", "constraint", "Match", { source_wildcard_id: "aaaaaaaa", target_wildcard_id: "ffffffff", exceptions: [{ source: "red", target: "blue", mode: "exclude" }] });
    const item = libraryItem({ ...lib, modules: [rule] }, "eeeeeeee", "constraint");
    expect(item && chipCard(item, {}, { aaaaaaaa: "Hair" }).view).toMatchObject({ kind: "constraint", source: "Hair", target: "ffffffff" });
  });

  it("is null for an item that is gone", () => {
    expect(card("99999999", "wildcard")).toBeNull();
    expect(card("99999999", "bundle")).toBeNull();
  });

  it("reads what a create card makes, with the category it adds", () => {
    const p = { op: { op: "create", kind: "module", new_category: "Animals", body: { type: "fixed_values", name: "Cat", payload: { values: [{ name: "a", value: "b" }] } } } } as unknown as AiChatProposal;
    const item = proposedItem(p);
    expect(item && chipCard(item)).toMatchObject({ name: "Cat", facts: ["1 value"], category: { name: "Animals" }, view: { kind: "values" } });
    expect(proposedItem({ op: { op: "delete" } } as unknown as AiChatProposal)).toBeNull();
  });

  it("finds every item of one name and the bundles an item is in", () => {
    expect(sameNamed(lib, " HAIR ").map((x) => x.id)).toEqual(["aaaaaaaa", "bbbbbbbb"]);
    expect(bundlesWith(lib.bundles, "aaaaaaaa")).toEqual(["Portrait"]);
    expect(bundlesWith(lib.bundles, "bbbbbbbb")).toEqual([]);
  });
});

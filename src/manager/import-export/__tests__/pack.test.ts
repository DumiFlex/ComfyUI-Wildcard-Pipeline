import { describe, expect, it } from "vitest";
import type { BundleRow, CategoryRow, ModuleRow } from "../../api/types";
import { parseCheckedPayload } from "../shape-check";
import { MAX_KNOWN_SCHEMA_VERSION, PACK_SCHEMA_VERSION } from "../migrations";
import { buildShareDraft, type ShareLibrary } from "../pack";
import { mainItem, packMain } from "../pack-payload";
import { buildBundlePublishable, buildModulePublishable } from "../single-row-publish";

const wildcard = (id: string, name: string, value: string, more: Partial<ModuleRow> = {}): ModuleRow => ({
  id, type: "wildcard", name, description: "", category_id: null, tags: [], is_favorite: false,
  payload: { var_binding: name.toLowerCase(), options: [{ id: `${id}-1`, value, weight: 1 }] },
  ...more,
}) as unknown as ModuleRow;

const constraint = (id: string, from: string, to: string): ModuleRow => ({
  id, type: "constraint", name: "Rule", description: "", category_id: null, tags: [], is_favorite: false,
  payload: { source_wildcard_id: from, target_wildcard_id: to, matrix: {}, exceptions: [] },
}) as unknown as ModuleRow;

const bundle = (id: string, name: string, children: unknown[], more: Partial<BundleRow> = {}): BundleRow => ({
  id, name, description: "", category_id: null, tags: [], is_favorite: false, color: null, children, ...more,
}) as unknown as BundleRow;

const library = (modules: ModuleRow[], bundles: BundleRow[] = [], categories: CategoryRow[] = []): ShareLibrary =>
  ({ modules, bundles, categories });
const ids = (rows: unknown) => (rows as Array<{ id: string }>).map((r) => r.id);

describe("buildShareDraft", () => {
  it("shares an item that needs nothing as itself", () => {
    const hat = wildcard("aaaa0001", "Hat", "beret", { category_id: "cat00001" });
    const draft = buildShareDraft(buildModulePublishable(hat, [hat]), library([hat]));
    expect(draft).toMatchObject({ title: "Hat", rating: "sfw", missing: [], schemaVersion: 2, originSlug: null });
    expect(draft.payload).toMatchObject({ id: "aaaa0001", type: "wildcard" });
    expect(packMain(draft.payload)).toBeNull();
  });

  it("takes along everything the item needs, at any depth, once", () => {
    const colour = wildcard("aaaa0003", "Colour", "red", { category_id: "cat00001" });
    const hat = wildcard("aaaa0002", "Hat", "@{aaaa0003#Colour} beret");
    const coat = wildcard("aaaa0004", "Coat", "@{aaaa0003} coat");
    const rule = constraint("aaaa0001", "aaaa0002", "aaaa0004");
    const other = wildcard("aaaa0009", "Unrelated", "x");
    const cats = [{ id: "cat00001", name: "Looks" }, { id: "cat00002", name: "Other" }] as unknown as CategoryRow[];
    const modules = [rule, hat, coat, colour, other];
    const { payload, schemaVersion } = buildShareDraft(buildModulePublishable(rule, modules), library(modules, [], cats));

    expect(schemaVersion).toBe(PACK_SCHEMA_VERSION);
    expect(packMain(payload)).toBe("aaaa0001");
    expect(ids(payload.wildcards)).toEqual(["aaaa0002", "aaaa0004", "aaaa0003"]);
    expect(ids(payload.categories)).toEqual(["cat00001"]);
    expect(mainItem(payload)).toMatchObject({ id: "aaaa0001", type: "constraint" });
    // The file inside keeps the version its content needs, and installs.
    expect(payload.schema_version).toBeLessThan(PACK_SCHEMA_VERSION);
    expect(parseCheckedPayload(JSON.stringify(payload))).toMatchObject({ ok: true });
  });

  it("takes along a bundle's inner bundles and what its children read from outside", () => {
    const colour = wildcard("aaaa0001", "Colour", "red");
    const extra = wildcard("aaaa0005", "Extra", "blue");
    const hat = wildcard("aaaa0002", "Hat", "@{aaaa0001} beret");
    const inner = bundle("bbbb0002", "Inner", [{ ...hat, id: "aaaa0002" }]);
    const outer = bundle("bbbb0001", "Outer", [
      { id: "bbbb0002", type: "bundle", name: "Inner" },
      { ...wildcard("aaaa0003", "Coat", "coat"), instance: { option_text: "@{aaaa0005} coat" } },
    ]);
    const { payload } = buildShareDraft(buildBundlePublishable(outer), library([colour, hat, extra], [outer, inner]));
    expect(ids(payload.bundles)).toEqual(["bbbb0001", "bbbb0002"]);
    expect(ids(payload.wildcards).sort()).toEqual(["aaaa0001", "aaaa0005"]);
    expect(parseCheckedPayload(JSON.stringify(payload))).toMatchObject({ ok: true });
  });

  it("says what isn't in the library", () => {
    const hat = wildcard("aaaa0001", "Hat", "@{deadbeef} beret");
    const draft = buildShareDraft(buildModulePublishable(hat, [hat]), library([hat]));
    expect(draft.missing).toEqual([expect.stringContaining("deadbeef")]);
    expect(packMain(draft.payload)).toBeNull();
  });

  it("is adults only when anything that travels is, and helpers keep their credit", () => {
    const colour = wildcard("aaaa0002", "Colour", "red", {
      content_rating: "nsfw", community_post_slug: "mira/colour", community_version_number: 3,
    } as Partial<ModuleRow>);
    const hat = wildcard("aaaa0001", "Hat", "@{aaaa0002} beret", { community_post_slug: "me/hat" } as Partial<ModuleRow>);
    const draft = buildShareDraft(buildModulePublishable(hat, [hat, colour]), library([hat, colour]));
    expect(draft).toMatchObject({ rating: "nsfw", originSlug: "me/hat" });
    const rows = draft.payload.wildcards as Array<Record<string, unknown>>;
    expect(rows[1]).toMatchObject({ community_post_slug: "mira/colour", community_version_number: 3, content_rating: "nsfw" });
    expect(rows[0]).not.toHaveProperty("community_post_slug");
  });

  it("names the item that can't be installed", () => {
    const broken = { ...wildcard("aaaa0002", "Colour", "red"), payload: { options: "no" } } as unknown as ModuleRow;
    const hat = wildcard("aaaa0001", "Hat", "@{aaaa0002} beret");
    expect(() => buildShareDraft(buildModulePublishable(hat, [hat, broken]), library([hat, broken])))
      .toThrow('"Colour" can\'t be shared');
  });

  it("stays within what this version reads", () => {
    expect(MAX_KNOWN_SCHEMA_VERSION).toBeGreaterThanOrEqual(PACK_SCHEMA_VERSION);
  });
});

import { mount, flushPromises } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import ImportPicker from "../ImportPicker.vue";
import PickerRow from "../PickerRow.vue";
import PickerSection from "../PickerSection.vue";
import type { RawPayload } from "../migrations";
import type { IntegrityWarning } from "../parse";
import type { LibraryRow } from "../collision";
import { moduleFingerprint, templateFingerprint, type ModuleRow } from "../fingerprint";

/**
 * Test data shape: 7-bucket RawPayload with `id` (not `uuid`) as the
 * entity key, matching the server's actual export format per the
 * step-1 alignment fix.
 */
const EMPTY_BUCKETS = {
  bundles: [],
  wildcards: [],
  fixed_values: [],
  combines: [],
  derivations: [],
  constraints: [],
  categories: [],
  templates: [],
};

function makePayload(parts: Partial<RawPayload>): RawPayload {
  return {
    schema_version: 1,
    ...EMPTY_BUCKETS,
    ...parts,
  };
}

function mountPicker(opts: {
  payload: RawPayload;
  migratedEntityCount?: number;
  integrityWarnings?: IntegrityWarning[];
  libraryRows?: Map<string, LibraryRow>;
}) {
  return mount(ImportPicker, {
    props: {
      payload: opts.payload,
      migratedEntityCount: opts.migratedEntityCount ?? 0,
      integrityWarnings: opts.integrityWarnings ?? [],
      libraryRows: opts.libraryRows,
    },
  });
}

/**
 * Polish C: sections are collapsed by default. Tests that interact with
 * rows must expand the relevant section first. Mirrors the helper in
 * ExportTab.test.ts — clicks the bare `▶ / ▼` toggle button inside the
 * section header.
 */
async function expandSection(
  wrap: ReturnType<typeof mount>,
  bucketKey: string,
): Promise<void> {
  const section = wrap.get(`[data-test="import-picker-section-${bucketKey}"]`);
  const toggle = section.get('[data-test="picker-section-toggle"]');
  await toggle.trigger("click");
  await flushPromises();
}

/**
 * Build a minimal payload-row carrying the fields `moduleFingerprint`
 * hashes (type, name, description, tags, payload_hash) plus an id.
 * Returned as `Record<string, unknown>` so it slots directly into
 * `RawPayload.wildcards` (typed `Array<Record<string, unknown>>`) and
 * also satisfies the `ModuleRow` shape `moduleFingerprint` consumes.
 */
function mkModuleRow(
  over: Partial<ModuleRow> & { id?: string },
): Record<string, unknown> & ModuleRow & { id: string } {
  const row = {
    id: over.id ?? "x",
    type: over.type ?? "wildcard",
    name: over.name ?? "row",
    description: over.description ?? "",
    tags: over.tags ?? [],
    payload_hash: over.payload_hash ?? "h",
  };
  return row as Record<string, unknown> & ModuleRow & { id: string };
}

describe("ImportPicker.vue", () => {
  // ---------- Phase 4: page-level chrome ----------

  it("does NOT render an outer 'Pick what to import' Card wrapper", async () => {
    const wrap = mountPicker({
      payload: makePayload({ wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }] }),
    });
    await flushPromises();
    // The legacy chrome rendered a Card titled "Pick what to import".
    expect(wrap.text()).not.toContain("Pick what to import");
    // And the legacy side-panel host class is absent too.
    expect(wrap.find(".wp-import-picker__side").exists()).toBe(false);
  });

  it("renders a footer bar with action buttons + counter + Continue", async () => {
    const wrap = mountPicker({
      payload: makePayload({ wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }] }),
    });
    await flushPromises();
    const footer = wrap.get('[data-test="import-picker-footer"]');
    expect(footer.find('[data-test="import-picker-select-deps"]').exists()).toBe(true);
    expect(footer.find('[data-test="import-picker-deselect-all"]').exists()).toBe(true);
    expect(footer.find('[data-test="import-picker-selected-count"]').exists()).toBe(true);
    expect(footer.find('[data-test="import-picker-continue"]').exists()).toBe(true);
    // Continue is disabled at boot (no selection).
    expect(footer.get('[data-test="import-picker-continue"]').attributes("disabled")).toBeDefined();
  });

  it("renders all 7 section headers with correct counts", async () => {
    const payload = makePayload({
      bundles:      [{ id: "b1", name: "B1" }],
      wildcards:    [{ id: "w1", name: "W1" }, { id: "w2", name: "W2" }],
      fixed_values: [],
      combines:     [{ id: "co1", name: "C1" }],
      derivations:  [],
      constraints:  [],
      categories:   [{ id: "cat1", name: "Cat1" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    // Phase-4: title and count are separate nodes ("Bundles" + "1 item").
    // Read the section header's text directly per bucket.
    const sections: Array<[string, string, number]> = [
      ["bundles",      "Bundles",      1],
      ["wildcards",    "Wildcards",    2],
      ["fixed_values", "Fixed values", 0],
      ["combines",     "Combines",     1],
      ["derivations",  "Derivations",  0],
      ["constraints",  "Constraints",  0],
      ["categories",   "Categories",   1],
    ];
    for (const [key, title, count] of sections) {
      const section = wrap.get(`[data-test="import-picker-section-${key}"]`);
      expect(section.get(".wp-picker-section__title").text()).toBe(title);
      expect(section.get(".wp-picker-section__count").text()).toBe(`${count} ${count === 1 ? "item" : "items"}`);
    }
  });

  it("smart-default selects the one entity when payload has exactly 1 entity", async () => {
    const payload = makePayload({
      wildcards: [{ id: "only1234", name: "lone" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    // Selected count is "1 of 1".
    const summary = wrap.get('[data-test="import-picker-selected-count"]');
    expect(summary.text()).toContain("1 of 1");
    // Continue is enabled.
    const cont = wrap.get('[data-test="import-picker-continue"]');
    expect(cont.attributes("disabled")).toBeUndefined();
  });

  it("smart-default selects nothing when payload has 2+ entities", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    const summary = wrap.get('[data-test="import-picker-selected-count"]');
    expect(summary.text()).toContain("0 of 2");
    // Continue disabled with no selection.
    const cont = wrap.get('[data-test="import-picker-continue"]');
    expect(cont.attributes("disabled")).toBeDefined();
  });

  it("toggles a row's selection when its checkbox is clicked", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.get('[data-test="import-picker-row-w1"]');
    await row.get('button[role="checkbox"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("1 of 2");
  });

  it("section toggle-all selects every row in that bucket", async () => {
    const payload = makePayload({
      wildcards: [
        { id: "w1", name: "a" },
        { id: "w2", name: "b" },
        { id: "w3", name: "c" },
      ],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    // Section checkbox is in the header — clicking it does NOT expand
    // the section, it only flips selection. So we can find + click the
    // section's role=checkbox before expanding.
    const section = wrap.get('[data-test="import-picker-section-wildcards"]');
    await section.get('button[role="checkbox"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("3 of 3");
    // Expand to assert per-row checkbox state.
    await expandSection(wrap, "wildcards");
    const rowCheckboxes = section.findAll('.wp-picker-row button[role="checkbox"]');
    expect(rowCheckboxes.length).toBe(3);
    for (const cb of rowCheckboxes) {
      expect(cb.attributes("aria-checked")).toBe("true");
    }
  });

  it("renders the migrated-from badge for entities with migrated_from set", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a", migrated_from: 0 }, { id: "w2", name: "b" }],
    });
    const wrap = mountPicker({ payload, migratedEntityCount: 2 });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row1 = wrap.get('[data-test="import-picker-row-w1"]');
    // Phase 2 label includes the source → current schema version pair.
    expect(row1.text()).toContain("MIGRATED v0→2");
    // Shared `wp-mod-badge--migrated` primitive — blue/info tint.
    expect(row1.find(".wp-mod-badge.wp-mod-badge--migrated").exists()).toBe(true);
    const row2 = wrap.get('[data-test="import-picker-row-w2"]');
    expect(row2.text()).not.toContain("MIGRATED");
  });

  it("renders the integrity-warning badge for entities listed in integrityWarnings", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }],
    });
    const wrap = mountPicker({
      payload,
      integrityWarnings: [
        { id: "w1", field: "wildcard", reason: "fingerprint mismatch" },
      ],
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row1 = wrap.get('[data-test="import-picker-row-w1"]');
    // Phase 2 label: short uppercase "INTEGRITY" sticker.
    expect(row1.text()).toContain("INTEGRITY");
    // Drift variant = amber for schema/integrity drift.
    expect(row1.find(".wp-mod-badge.wp-mod-badge--drift").exists()).toBe(true);
    const row2 = wrap.get('[data-test="import-picker-row-w2"]');
    expect(row2.text()).not.toContain("INTEGRITY");
  });

  it("shows a Requires N chip when a selected wildcard references an unselected id", async () => {
    const payload = makePayload({
      wildcards: [
        {
          id: "w1",
          name: "a",
          options: [{ value: "see @{deadbeef} now", weight: 1 }],
          tags: [],
        },
        { id: "deadbeef", name: "target", options: [], tags: [] },
      ],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    // Select w1, leave deadbeef unselected. Collapsed chip shows
    // "Requires 1"; expanded list shows the target name.
    await wrap.get('[data-test="import-picker-row-w1"] button[role="checkbox"]').trigger("click");
    await flushPromises();
    const row1 = wrap.get('[data-test="import-picker-row-w1"]');
    expect(row1.text()).toContain("Requires 1");
    await row1.get('[data-test="dep-warn-chip"]').trigger("click");
    expect(row1.text()).toContain("target");
    // Once we also select deadbeef, the chip disappears entirely
    // (no chip rendered when unselectedDeps.length === 0).
    await wrap.get('[data-test="import-picker-row-deadbeef"] button[role="checkbox"]').trigger("click");
    await flushPromises();
    const row1After = wrap.get('[data-test="import-picker-row-w1"]');
    expect(row1After.find('[data-test="dep-warn-chip"]').exists()).toBe(false);
  });

  it("Select with dependencies pulls in transitive refs from the selected seed", async () => {
    const payload = makePayload({
      wildcards: [
        {
          id: "w0000001",
          name: "seed",
          options: [{ value: "ref @{aaaa1111}", weight: 1 }],
          tags: [],
        },
        { id: "aaaa1111", name: "leaf", options: [], tags: [] },
      ],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    // Pick the seed.
    await wrap.get('[data-test="import-picker-row-w0000001"] button[role="checkbox"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("1 of 2");
    // Now hit Select with dependencies.
    await wrap.get('[data-test="import-picker-select-deps"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("2 of 2");
    // Verify aaaa1111's row is now checked.
    const leafCb = wrap.get('[data-test="import-picker-row-aaaa1111"] button[role="checkbox"]');
    expect(leafCb.attributes("aria-checked")).toBe("true");
  });

  it("selectAll starts with every entity picked (a reviewed wildcard pack)", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }],
      bundles: [{ id: "b1", name: "pack", children: [] }],
    });
    const wrap = mount(ImportPicker, {
      props: { payload, migratedEntityCount: 0, integrityWarnings: [], selectAll: true },
    });
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("3 of 3");
  });

  it("Continue button is disabled with empty selection and emits selection-ready when clicked with picks", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    // Disabled at start (no smart-default — count is 2).
    const cont = wrap.get('[data-test="import-picker-continue"]');
    expect(cont.attributes("disabled")).toBeDefined();
    await expandSection(wrap, "wildcards");
    // Pick w1, then click Continue.
    await wrap.get('[data-test="import-picker-row-w1"] button[role="checkbox"]').trigger("click");
    await flushPromises();
    const cont2 = wrap.get('[data-test="import-picker-continue"]');
    expect(cont2.attributes("disabled")).toBeUndefined();
    await cont2.trigger("click");
    await flushPromises();
    const events = wrap.emitted("selection-ready");
    expect(events?.length).toBe(1);
    const payloadSet = events![0]![0] as Set<string>;
    expect(payloadSet instanceof Set).toBe(true);
    expect([...payloadSet]).toEqual(["w1"]);
  });

  it("Deselect all clears the selection", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    // Select both.
    await wrap.get('[data-test="import-picker-row-w1"] button[role="checkbox"]').trigger("click");
    await wrap.get('[data-test="import-picker-row-w2"] button[role="checkbox"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("2 of 2");
    // Hit Deselect all.
    await wrap.get('[data-test="import-picker-deselect-all"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("0 of 2");
  });

  it("surfaces the migration note when migratedEntityCount > 0", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a", migrated_from: 0 }],
    });
    const wrap = mountPicker({ payload, migratedEntityCount: 1 });
    await flushPromises();
    const note = wrap.get('[data-test="import-picker-migration-note"]');
    expect(note.text()).toMatch(/migrated\s+1\s+entity\s+from\s+older\s+schema/i);
  });

  it("surfaces the integrity-warning note when integrityWarnings is non-empty", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }, { id: "w2", name: "b" }],
    });
    const wrap = mountPicker({
      payload,
      integrityWarnings: [
        { id: "w1", field: "wildcard", reason: "fingerprint mismatch" },
        { id: "w2", field: "wildcard", reason: "fingerprint mismatch" },
      ],
    });
    await flushPromises();
    const note = wrap.get('[data-test="import-picker-integrity-note"]');
    expect(note.text()).toMatch(/2\s+entities\s+have\s+integrity\s+warnings/i);
  });

  // Defensive-filter test: covers the belt-and-suspenders path inside the
  // picker that drops stale ids on emit. The primary fix lives in the
  // parent (ImportExport.vue applies `:key="importV2State.id"` on
  // <ImportPicker> so Vue unmount + remount on every payload swap,
  // resetting `seeded` + `selected`). This test exercise the in-picker
  // safety net by swapping `payload` via setProps (which does NOT trigger
  // a remount inside an isolated mount) and verifying the orphan id is
  // filtered out of the emit.
  it("drops stale selection ids from emit when payload swaps mid-mount", async () => {
    // Mount with a 1-entity payload — smart-default selects it.
    const wrap = mount(ImportPicker, {
      props: {
        payload: makePayload({
          wildcards: [{ id: "aaaa1111", name: "x", options: [], tags: [] }],
        }),
        migratedEntityCount: 0,
        integrityWarnings: [] as IntegrityWarning[],
      },
    });
    await flushPromises();
    // Smart-default should have selected aaaa1111.
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("1 of 1");

    // Swap to a different payload — none of the same ids. The `seeded`
    // closure-let in ImportPicker prevents the smart-default from
    // re-running, so the stale aaaa1111 selection persists in this
    // isolated mount (matching the parent-bug shape before the :key fix).
    await wrap.setProps({
      payload: makePayload({
        wildcards: [{ id: "bbbb2222", name: "y", options: [], tags: [] }],
      }),
    });
    await flushPromises();

    // Continue button should still be enabled (selection.size > 0).
    const cont = wrap.get('[data-test="import-picker-continue"]');
    expect(cont.attributes("disabled")).toBeUndefined();
    await cont.trigger("click");
    await flushPromises();

    // The defensive emit-filter must have stripped the stale id, leaving
    // nothing to emit — so selection-ready should NOT have fired.
    const emitted = wrap.emitted("selection-ready");
    expect(emitted).toBeFalsy();
  });

  it("emits selection-ready with only ids present in the current payload", async () => {
    // Boot with two entities, smart-default leave 0 selected.
    const wrap = mount(ImportPicker, {
      props: {
        payload: makePayload({
          wildcards: [
            { id: "aaaa1111", name: "x", options: [], tags: [] },
            { id: "bbbb2222", name: "y", options: [], tags: [] },
          ],
        }),
        migratedEntityCount: 0,
        integrityWarnings: [] as IntegrityWarning[],
      },
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    // User picks both.
    await wrap.get('[data-test="import-picker-row-aaaa1111"] button[role="checkbox"]').trigger("click");
    await wrap.get('[data-test="import-picker-row-bbbb2222"] button[role="checkbox"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("2 of 2");

    // Swap payload mid-mount — keep only one of the previously selected ids.
    await wrap.setProps({
      payload: makePayload({
        wildcards: [{ id: "bbbb2222", name: "y", options: [], tags: [] }],
      }),
    });
    await flushPromises();

    await wrap.get('[data-test="import-picker-continue"]').trigger("click");
    await flushPromises();

    const emitted = wrap.emitted("selection-ready");
    expect(emitted).toBeTruthy();
    const ids = emitted![0]![0] as Set<string>;
    // Stale id (aaaa1111) filtered out; surviving id passes through.
    expect(ids.has("aaaa1111")).toBe(false);
    expect(ids.has("bbbb2222")).toBe(true);
    expect(ids.size).toBe(1);
  });

  // ---------- Polish C additions ----------

  it("all sections are collapsed by default", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }],
      combines:  [{ id: "c1", name: "c" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    // No PickerRow should be visible since every section is collapsed.
    // `findAllComponents(PickerRow)` returns only mounted (rendered) rows
    // because `<slot />` is wrapped in `<div v-if="open">` inside
    // PickerSection.vue.
    const rows = wrap.findAllComponents(PickerRow);
    expect(rows.length).toBe(0);
    // Row data-test elements should not exist either.
    expect(wrap.find('[data-test="import-picker-row-w1"]').exists()).toBe(false);
    expect(wrap.find('[data-test="import-picker-row-c1"]').exists()).toBe(false);
  });

  it("passes kind=wildcard to PickerRow for a wildcard-bucket entity", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    expect(row.props("kind")).toBe("wildcard");
  });

  it("passes kind=bundle to PickerRow for a bundle-bucket entity", async () => {
    const payload = makePayload({
      bundles: [{ id: "b1", name: "B1" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "bundles");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    expect(row.props("kind")).toBe("bundle");
  });

  it("passes kind=category to PickerRow for a category-bucket entity", async () => {
    const payload = makePayload({
      categories: [{ id: "cat1", name: "Cat1" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "categories");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    expect(row.props("kind")).toBe("category");
  });

  it("renders a Templates section with selectable rows + passes kind=template", async () => {
    const payload = makePayload({
      templates: [
        { id: "t1", name: "Hero", template_string: "$subject" },
        { id: "t2", name: "Scene", template_string: "$scene" },
      ],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    // Section header present with the correct title + count.
    const section = wrap.get('[data-test="import-picker-section-templates"]');
    expect(section.get(".wp-picker-section__title").text()).toBe("Templates");
    expect(section.get(".wp-picker-section__count").text()).toBe("2 items");
    // Expand + verify rows are real selectable PickerRows tagged template.
    await expandSection(wrap, "templates");
    const row = wrap.get('[data-test="import-picker-row-t1"]');
    expect(row.findComponent(PickerRow).props("kind")).toBe("template");
    await row.get('button[role="checkbox"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("1 of 2");
  });

  it("adds a MODIFIED badge for a template when libraryRows carries a different template_fingerprint", async () => {
    // Incoming template fingerprint vs a different library fingerprint →
    // conflict → MODIFIED (the same module-state badge branch covers it).
    const incoming = { id: "t1", name: "Hero", description: "", tags: [], template_string: "$a", category_id: null };
    const libraryFp = templateFingerprint({
      name: "Hero", description: "", tags: [], template_string: "$DIFFERENT", category_id: null,
    });
    const wrap = mountPicker({
      payload: makePayload({ templates: [incoming] }),
      libraryRows: new Map([["t1", { template_fingerprint: libraryFp }]]),
    });
    await flushPromises();
    await expandSection(wrap, "templates");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const modBadge = badges.find((b) => b.label === "MODIFIED");
    expect(modBadge).toBeDefined();
    expect(modBadge!.variant).toBe("mod");
  });

  it("surfaces a DUPLICATE badge for a template whose fingerprint matches the library", async () => {
    const incoming = { id: "t1", name: "Hero", description: "", tags: [], template_string: "$a", category_id: null };
    const fp = templateFingerprint(incoming);
    const wrap = mountPicker({
      payload: makePayload({ templates: [incoming] }),
      libraryRows: new Map([["t1", { template_fingerprint: fp }]]),
    });
    await flushPromises();
    await expandSection(wrap, "templates");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const dup = badges.find((b) => b.label === "DUPLICATE");
    expect(dup).toBeTruthy();
    expect(dup!.variant).toBe("duplicate");
  });

  // Bundles now run through the same id→fingerprint collision detector as
  // modules (they were once excluded → existing bundles imported as blind
  // adds that 400'd on commit). These lock in the badge states.
  it("adds a NEW badge for a bundle absent from the library", async () => {
    const wrap = mountPicker({
      payload: makePayload({ bundles: [{ id: "b1", name: "B1" }] }),
      libraryRows: new Map(),
    });
    await flushPromises();
    await expandSection(wrap, "bundles");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    expect(badges.find((b) => b.label === "NEW")).toBeDefined();
  });

  it("adds an EXISTING badge for a bundle present with no library fingerprint", async () => {
    const wrap = mountPicker({
      payload: makePayload({ bundles: [{ id: "b1", name: "B1" }] }),
      libraryRows: new Map([["b1", {}]]),
    });
    await flushPromises();
    await expandSection(wrap, "bundles");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const existing = badges.find((b) => b.label === "EXISTING");
    expect(existing).toBeDefined();
    expect(existing!.variant).toBe("drift");
  });

  it("adds a MODIFIED badge for a bundle whose fingerprint differs from the library", async () => {
    const wrap = mountPicker({
      payload: makePayload({
        bundles: [{ id: "b1", name: "B1", description: "", tags: [], payload_hash: "aaa" }],
      }),
      libraryRows: new Map([["b1", { snapshot_fingerprint: "a-different-fingerprint" }]]),
    });
    await flushPromises();
    await expandSection(wrap, "bundles");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const mod = badges.find((b) => b.label === "MODIFIED");
    expect(mod).toBeDefined();
    expect(mod!.variant).toBe("mod");
  });

  // Quick-select presets mirrored from the export bar (#1).
  it("per-kind preset selects only that kind from the payload (#1)", async () => {
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [{ id: "w1", name: "W1" }, { id: "w2", name: "W2" }],
        templates: [{ id: "t1", name: "T1" }],
      }),
    });
    await flushPromises();
    await wrap.get('[data-test="import-preset-kind-wildcards"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("2 of 3");
  });

  it("'All' preset selects every payload entity (#1)", async () => {
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [{ id: "w1", name: "W1" }],
        templates: [{ id: "t1", name: "T1" }],
      }),
    });
    await flushPromises();
    await wrap.get('[data-test="import-preset-all"]').trigger("click");
    await flushPromises();
    expect(wrap.get('[data-test="import-picker-selected-count"]').text()).toContain("2 of 2");
  });

  it("per-kind preset button is disabled for an empty bucket (#1)", async () => {
    const wrap = mountPicker({
      payload: makePayload({ wildcards: [{ id: "w1", name: "W1" }] }),
    });
    await flushPromises();
    // No templates in the payload → the Templates preset is disabled.
    expect(
      wrap.get('[data-test="import-preset-kind-templates"]').attributes("disabled"),
    ).toBeDefined();
  });

  it("passes showId=true to PickerRow", async () => {
    const payload = makePayload({
      wildcards: [{ id: "abcd1234", name: "a" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    expect(row.props("showId")).toBe(true);
  });

  it("resolves categoryName + categoryColor from the payload's categories bucket", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a", category_id: "cat1" }],
      categories: [{ id: "cat1", name: "Cat1", color: "#abcdef" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "w1",
    );
    expect(row).toBeDefined();
    expect(row!.props("categoryName")).toBe("Cat1");
    expect(row!.props("categoryColor")).toBe("#abcdef");
  });

  it("omits category data when entity carries no category_id", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }],
      categories: [{ id: "cat1", name: "Cat1" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    expect(row.props("categoryName")).toBeUndefined();
    expect(row.props("categoryColor")).toBeUndefined();
  });

  it("adds a MODIFIED badge when libraryRows carries a different fingerprint for a wildcard", async () => {
    // Incoming wildcard fingerprint vs different library fingerprint.
    const incoming = mkModuleRow({
      id: "w1", name: "a", type: "wildcard",
      payload_hash: "incoming-hash",
    });
    const libraryFp = moduleFingerprint(
      mkModuleRow({ name: "a", type: "wildcard", payload_hash: "different-hash" }),
    );
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [incoming],
      }),
      libraryRows: new Map([
        ["w1", { snapshot_fingerprint: libraryFp }],
      ]),
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const modBadge = badges.find((b) => b.label === "MODIFIED");
    expect(modBadge).toBeDefined();
    expect(modBadge!.variant).toBe("mod");
  });

  it("adds a NEW badge when libraryRows lacks the entity id (no-collision state)", async () => {
    // no-collision → NEW (green) — clean import, no decision needed.
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [mkModuleRow({ id: "w1", name: "a" })],
      }),
      libraryRows: new Map(), // empty → no-collision
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const newBadge = badges.find((b) => b.label === "NEW");
    expect(newBadge).toBeDefined();
    expect(newBadge!.variant).toBe("new");
    // And NO MODIFIED badge alongside it.
    expect(badges.find((b) => b.label === "MODIFIED")).toBeUndefined();
  });

  it("Phase 10: silent-skip rows surface a DUPLICATE badge", async () => {
    // Identical fingerprint on both sides → silent-skip → dim DUPLICATE
    // badge so the user sees these are exact dups already in the library.
    const incoming = mkModuleRow({
      id: "w1", name: "a", type: "wildcard",
      payload_hash: "same-hash",
    });
    const fp = moduleFingerprint(incoming);
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [incoming],
      }),
      libraryRows: new Map([
        ["w1", { snapshot_fingerprint: fp }],
      ]),
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const dup = badges.find((b) => b.label === "DUPLICATE");
    expect(dup).toBeTruthy();
    expect(dup!.variant).toBe("duplicate");
    // Not also NEW / MODIFIED — silent-skip is its own state.
    expect(badges.find((b) => b.label === "NEW")).toBeUndefined();
    expect(badges.find((b) => b.label === "MODIFIED")).toBeUndefined();
  });

  it("computes no collision states when libraryRows prop is absent", async () => {
    // No `libraryRows` passed — picker falls back to empty record so
    // no NEW/MODIFIED badges land on any row.
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [mkModuleRow({ id: "w1", name: "a" })],
      }),
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    expect(badges.find((b) => b.label === "NEW")).toBeUndefined();
    expect(badges.find((b) => b.label === "MODIFIED")).toBeUndefined();
  });

  it("adds an EXISTING badge for a bundle when libraryRows contains its id (presence-only check)", async () => {
    // Phase-5: bundles use id-presence (not fingerprint) for the inline
    // badge. Since we can't prove modification, the picker shows
    // EXISTING (drift / amber) instead of overclaiming MODIFIED.
    const wrap = mountPicker({
      payload: makePayload({
        bundles: [{ id: "b1", name: "B1" }],
      }),
      libraryRows: new Map([
        ["b1", { snapshot_fingerprint: undefined }],
      ]),
    });
    await flushPromises();
    await expandSection(wrap, "bundles");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const existingBadge = badges.find((b) => b.label === "EXISTING");
    expect(existingBadge).toBeDefined();
    expect(existingBadge!.variant).toBe("drift");
    // Defensive: should NOT carry the orange MODIFIED badge.
    expect(badges.find((b) => b.label === "MODIFIED")).toBeUndefined();
  });

  it("adds an EXISTING badge for a module-bucket row when libraryRows has no stored fingerprint", async () => {
    // Phase-5: library row exists (id match) but its snapshot_fingerprint
    // is missing — usually a legacy row pre-dating the fingerprint
    // backfill. Don't claim "MODIFIED"; surface EXISTING (drift / amber).
    const incoming = mkModuleRow({
      id: "w1", name: "a", type: "wildcard", payload_hash: "incoming-hash",
    });
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [incoming],
      }),
      libraryRows: new Map([
        ["w1", { snapshot_fingerprint: undefined }],
      ]),
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    const existingBadge = badges.find((b) => b.label === "EXISTING");
    expect(existingBadge).toBeDefined();
    expect(existingBadge!.variant).toBe("drift");
    // Critical regression guard — must NOT be the orange MODIFIED badge.
    expect(badges.find((b) => b.label === "MODIFIED")).toBeUndefined();
    expect(badges.find((b) => b.label === "NEW")).toBeUndefined();
  });

  it("never adds a collision badge to a category row even when libraryRows has its id", async () => {
    // Categories merge by name; id-presence in libraryRows is irrelevant.
    const wrap = mountPicker({
      payload: makePayload({
        categories: [{ id: "cat1", name: "Cat1" }],
      }),
      libraryRows: new Map([
        ["cat1", { snapshot_fingerprint: "anything" }],
      ]),
    });
    await flushPromises();
    await expandSection(wrap, "categories");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    expect(badges.find((b) => b.label === "NEW")).toBeUndefined();
    expect(badges.find((b) => b.label === "MODIFIED")).toBeUndefined();
  });

  // ---------- Phase 2: new status-badge taxonomy ----------

  it("stacks MIGRATED + MODIFIED badges in the correct order on a single row", async () => {
    // Row with BOTH migrated_from AND a uuid+fingerprint collision: should
    // emit two badges. MIGRATED comes first (schema event), then MODIFIED
    // (collision state) — matches the documented ordering.
    const incoming = mkModuleRow({
      id: "w1", name: "a", type: "wildcard",
      payload_hash: "incoming-hash",
    });
    (incoming as Record<string, unknown>).migrated_from = 0;
    const libraryFp = moduleFingerprint(
      mkModuleRow({ name: "a", type: "wildcard", payload_hash: "different-hash" }),
    );
    const wrap = mountPicker({
      payload: makePayload({
        wildcards: [incoming],
      }),
      libraryRows: new Map([
        ["w1", { snapshot_fingerprint: libraryFp }],
      ]),
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow)[0]!;
    const badges = row.props("statusBadges") as Array<{ label: string; variant: string }>;
    expect(badges).toHaveLength(2);
    expect(badges[0]!.variant).toBe("migrated");
    expect(badges[0]!.label).toBe("MIGRATED v0→2");
    expect(badges[1]!.variant).toBe("mod");
    expect(badges[1]!.label).toBe("MODIFIED");
  });

  it("PickerSection for wildcards receives kind=wildcard so the header icon renders", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    // Section header carries the wildcard-tinted icon (data-test set in
    // PickerSection when `kind` resolves to wildcard).
    const section = wrap.get('[data-test="import-picker-section-wildcards"]');
    const icon = section.find('[data-test="picker-section-icon"]');
    expect(icon.exists()).toBe(true);
    expect(icon.attributes("class") ?? "").toContain("wp-row-type-icon--wildcard");
  });

  it("computes missingDeps for refs that resolve in neither payload nor library", async () => {
    // wildcard w1 references @{deadbeef} via its option value. The target
    // is NOT in the payload AND NOT in `libraryRows` → red Missing chip.
    const payload = makePayload({
      wildcards: [
        {
          id: "w1",
          name: "a",
          options: [{ value: "ref @{deadbeef}", weight: 1 }],
          tags: [],
        },
      ],
    });
    const wrap = mountPicker({ payload, libraryRows: new Map() });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "w1",
    );
    expect(row).toBeDefined();
    const missing = row!.props("missingDeps") as Array<{ id: string; name: string }>;
    expect(missing).toHaveLength(1);
    expect(missing[0]!.id).toBe("deadbeef");
    // Name is literal "unknown" — the `@{id}` form would duplicate the
    // id-span PickerRow already renders next to the name.
    expect(missing[0]!.name).toBe("unknown");
  });

  it("Phase 10: library presence does NOT resolve a payload ref", async () => {
    // The library can carry the same id with different content; a
    // payload ref points to "the entity I authored against", so library
    // presence is irrelevant for the import-side missing-dep warning.
    const payload = makePayload({
      wildcards: [
        {
          id: "w1",
          name: "a",
          options: [{ value: "ref @{deadbeef}", weight: 1 }],
          tags: [],
        },
      ],
    });
    const wrap = mountPicker({
      payload,
      libraryRows: new Map([["deadbeef", { snapshot_fingerprint: "abc" }]]),
    });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "w1",
    );
    expect(row).toBeDefined();
    const missing = row!.props("missingDeps") as Array<{ id: string }>;
    expect(missing.map((m) => m.id)).toEqual(["deadbeef"]);
  });

  // ---------- Phase 9: favorite star + dep warning confirm ----------

  it("passes isFavorite=true to PickerRow when entity carries is_favorite", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "fav", is_favorite: true }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "w1",
    );
    expect(row).toBeDefined();
    expect(row!.props("isFavorite")).toBe(true);
  });

  it("passes isFavorite=false when entity has no is_favorite field", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "x" }],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "w1",
    );
    expect(row).toBeDefined();
    expect(row!.props("isFavorite")).toBe(false);
  });

  it("Phase 10: Continue emits without any confirm — missing-dep visibility moved to ConflictModal", async () => {
    // Wildcard w1 references @{deadbeef}, absent from payload. The
    // picker still emits selection-ready straight away; the orchestrator's
    // buildPerItemIssues turns the broken ref into a per-item issue and
    // the ConflictModal opens with skip/import-anyway choices.
    const payload = makePayload({
      wildcards: [
        {
          id: "w1",
          name: "a",
          options: [{ value: "ref @{deadbeef}", weight: 1 }],
          tags: [],
        },
      ],
    });
    const confirmSpy = vi.spyOn(window, "confirm");
    try {
      const wrap = mountPicker({ payload, libraryRows: new Map() });
      await flushPromises();
      await wrap.get('[data-test="import-picker-continue"]').trigger("click");
      await flushPromises();
      expect(confirmSpy).not.toHaveBeenCalled();
      const events = wrap.emitted("selection-ready");
      expect(events).toBeTruthy();
      expect(events![0]![0]).toEqual(new Set(["w1"]));
    } finally {
      confirmSpy.mockRestore();
    }
  });

  it("Continue does NOT fire window.confirm when no selected row has missing deps", async () => {
    const payload = makePayload({
      wildcards: [{ id: "w1", name: "a", options: [], tags: [] }],
    });
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    try {
      const wrap = mountPicker({ payload });
      await flushPromises();
      await wrap.get('[data-test="import-picker-continue"]').trigger("click");
      await flushPromises();
      expect(confirmSpy).not.toHaveBeenCalled();
      expect(wrap.emitted("selection-ready")).toBeTruthy();
    } finally {
      confirmSpy.mockRestore();
    }
  });

  it("treats a ref present in payload as resolved (not missing)", async () => {
    // Both w1 and deadbeef are in the payload → no missing dep, even
    // though deadbeef isn't selected (that's the amber chip's job).
    const payload = makePayload({
      wildcards: [
        {
          id: "w1",
          name: "a",
          options: [{ value: "ref @{deadbeef}", weight: 1 }],
          tags: [],
        },
        { id: "deadbeef", name: "target", options: [], tags: [] },
      ],
    });
    const wrap = mountPicker({ payload });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "w1",
    );
    expect(row).toBeDefined();
    expect(row!.props("missingDeps")).toEqual([]);
  });
});

describe("ImportPicker — search (#13b, mirror of the export tab)", () => {
  /** Three wildcards that a name-only search could not tell apart: two share
   *  a display name, and the third is only findable by its bound variable.
   *
   *  `variable_name` / `options` live under `payload`, matching what the
   *  server actually exports (`engine/db/repositories.py:_row_to_module`
   *  nests them, and every migrator preserves that nesting). */
  const SEARCHABLE = makePayload({
    wildcards: [
      {
        id: "aaa11111", name: "Outfit", type: "wildcard", tags: [],
        payload: { variable_name: "outfit_a", options: [{ value: "x", weight: 1 }] },
      },
      {
        id: "bbb22222", name: "Outfit", type: "wildcard", tags: [],
        payload: { variable_name: "outfit_b", options: [] },
      },
      {
        id: "ccc33333", name: "Palette", type: "wildcard", tags: [],
        payload: { variable_name: "hue", options: [] },
      },
    ],
    templates: [
      { id: "ttt44444", name: "Base", template_string: "a $hue prompt" },
    ],
  });

  function visibleUuids(wrap: ReturnType<typeof mount>): string[] {
    return wrap.findAllComponents(PickerRow).map((r) => r.props("uuid") as string);
  }

  async function search(wrap: ReturnType<typeof mount>, q: string): Promise<void> {
    await wrap.get('[data-test="import-picker-search"]').setValue(q);
    await flushPromises();
  }

  it("filters rows by name", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    await search(wrap, "palette");
    expect(visibleUuids(wrap)).toEqual(["ccc33333"]);
  });

  it("filters by short id — the only way to tell same-named rows apart", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    await search(wrap, "bbb2");
    expect(visibleUuids(wrap)).toEqual(["bbb22222"]);
  });

  it("matches the subtitle, so a $variable finds the row that binds it", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    // `$hue` appears in the wildcard's subtitle and in the template's body
    // summary — neither row is NAMED hue.
    await search(wrap, "$hue");
    expect(visibleUuids(wrap)).toContain("ccc33333");
  });

  it("force-opens matching sections — a collapsed hit reads as no hit", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    // No expandSection() call: sections default collapsed, and the search
    // alone must reveal the match.
    await search(wrap, "palette");
    expect(visibleUuids(wrap)).toEqual(["ccc33333"]);
  });

  it("select-all in a filtered section touches only the visible rows", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    await search(wrap, "outfit");
    const section = wrap.findAllComponents(PickerSection).find(
      (s) => s.props("title") === "Wildcards",
    );
    section!.vm.$emit("toggle-all", true);
    await flushPromises();
    expect(
      wrap.get('[data-test="import-picker-selected-count"]').text(),
    ).toContain("2");
  });

  it("keeps a hidden selection rather than dropping it on filter change", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "ccc33333",
    );
    row!.vm.$emit("update:checked", true);
    await flushPromises();
    // Filter it out of view — the pick must survive, since the user can no
    // longer see it to re-make it.
    await search(wrap, "outfit");
    expect(
      wrap.get('[data-test="import-picker-selected-count"]').text(),
    ).toContain("1");
  });

  it("says so when nothing matches anywhere", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    await search(wrap, "zzzzz");
    expect(visibleUuids(wrap)).toEqual([]);
    expect(wrap.find('[data-test="import-picker-no-matches"]').exists()).toBe(true);
  });

  it("restores every row when the query is cleared", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    await search(wrap, "palette");
    await search(wrap, "");
    // Sections collapse back to their remembered state once forceOpen drops,
    // so assert on the payload-wide counter rather than rendered rows.
    expect(
      wrap.get('[data-test="import-picker-selected-count"]').text(),
    ).toContain("4");
  });

  it("gives every quick-select preset a kind icon, matching the export bar", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    const presets = wrap.findAll('[data-test^="import-preset-"]');
    expect(presets.length).toBeGreaterThan(0);
    for (const btn of presets) {
      const icon = btn.find("i");
      expect(icon.exists()).toBe(true);
      // A kind with no row in KIND_ICON_MAP silently falls back to pi-circle;
      // that fallback is what "Categories" rendered before it got a row.
      expect(icon.classes()).toContain("pi");
      expect(icon.classes().join(" ")).not.toContain("pi-circle");
    }
  });

  it("carries a subtitle on rows, matching the export picker", async () => {
    const wrap = mountPicker({ payload: SEARCHABLE });
    await flushPromises();
    await expandSection(wrap, "wildcards");
    const row = wrap.findAllComponents(PickerRow).find(
      (r) => r.props("uuid") === "ccc33333",
    );
    expect(row!.props("subtitle")).toBe("$hue · 0 options");
  });
});

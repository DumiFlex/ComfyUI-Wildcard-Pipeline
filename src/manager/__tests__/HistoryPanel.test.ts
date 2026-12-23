import { mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import HistoryPanel from "../components/HistoryPanel.vue";
import type { ModuleHistoryEntry } from "../api/types";
import type { VersionNow } from "../utils/version-diff";

function makeEntry(overrides: Partial<ModuleHistoryEntry> = {}): ModuleHistoryEntry {
  return {
    saved_at: "2025-04-26T12:00:00Z",
    name: "snapshot",
    description: "",
    category_id: null,
    tags: [],
    payload: { foo: 1 },
    ...overrides,
  };
}

describe("HistoryPanel.vue", () => {
  it("does not render when closed", () => {
    const wrap = mount(HistoryPanel, {
      props: { open: false, entries: [] },
      global: { plugins: [] },
      attachTo: document.body,
    });
    // Teleport puts the contents on body when open=true; closed = nothing.
    expect(document.body.querySelector('[data-test="history-panel"]')).toBeNull();
    wrap.unmount();
  });

  it("renders empty state when no entries", async () => {
    const wrap = mount(HistoryPanel, {
      props: { open: true, entries: [] },
      global: { plugins: [] },
      attachTo: document.body,
    });
    const empty = document.body.querySelector('[data-test="history-empty"]');
    expect(empty).not.toBeNull();
    expect(empty?.textContent ?? "").toMatch(/No previous versions/);
    wrap.unmount();
  });

  it("renders entries newest-first and emits restore on click", async () => {
    const entries: ModuleHistoryEntry[] = [
      makeEntry({ name: "older", saved_at: "2025-04-20T00:00:00Z" }),
      makeEntry({ name: "newer", saved_at: "2025-04-26T12:00:00Z" }),
    ];
    const wrap = mount(HistoryPanel, {
      props: { open: true, entries },
      global: { plugins: [] },
      attachTo: document.body,
    });
    const list = document.body.querySelector('[data-test="history-list"]');
    expect(list).not.toBeNull();
    const items = document.body.querySelectorAll('[data-test^="history-entry-"]');
    expect(items).toHaveLength(2);
    // First displayed item is newest.
    expect(items[0].textContent ?? "").toContain("newer");
    expect(items[1].textContent ?? "").toContain("older");

    const restoreBtn = document.body.querySelector(
      '[data-test="history-restore-0"]',
    ) as HTMLElement | null;
    expect(restoreBtn).not.toBeNull();
    restoreBtn?.click();
    const restoreEvents = wrap.emitted("restore");
    expect(restoreEvents).toBeTruthy();
    expect((restoreEvents?.[0]?.[0] as ModuleHistoryEntry).name).toBe("newer");
    wrap.unmount();
  });

  it("emits update:open=false when close button clicked", async () => {
    const wrap = mount(HistoryPanel, {
      props: { open: true, entries: [makeEntry()] },
      global: { plugins: [] },
      attachTo: document.body,
    });
    const closeBtn = document.body.querySelector(
      "[data-test=\"modal-close\"]",
    ) as HTMLElement | null;
    closeBtn?.click();
    expect(wrap.emitted("update:open")?.[0]).toEqual([false]);
    wrap.unmount();
  });

  const q = (id: string) => document.body.querySelector<HTMLElement>(`[data-test="${id}"]`);
  const option = (id: string, value: string) => ({ id, value, weight: 1, sub_categories: [] });

  it("says what changed, puts one option back and keeps the data a click away", async () => {
    const entry = makeEntry({ name: "Outfit", description: "old words", payload: { options: [option("a", "coat"), option("b", "dress")] } });
    const now = (): VersionNow => ({
      type: "wildcard", name: "Outfit", description: "new words", category_id: null, tags: [],
      payload: { options: [option("a", "coat"), option("c", "suit")] },
    });
    const wrap = mount(HistoryPanel, {
      props: { open: true, entries: [entry], now },
      global: { plugins: [createPinia()] },
      attachTo: document.body,
    });
    expect(q("history-summary-0")?.textContent).toBe("description changed, 1 option added, 1 option removed");
    expect(q("history-changes")?.textContent).toContain("suit");
    expect(q("history-changes")?.textContent).not.toContain("coat");
    expect(document.body.querySelector(".wp-history-preview__json")).toBeNull();
    q("history-data")?.click();
    await nextTick();
    expect(document.body.querySelector(".wp-history-preview__json")?.textContent).toContain("old words");

    q("history-restore-content")?.click();
    expect(wrap.emitted("restore")?.[0]?.[0]).toMatchObject({ description: "new words", payload: entry.payload });
    q("history-take-back")?.click();
    const back = wrap.emitted("take-back")?.[0]?.[0] as ModuleHistoryEntry;
    expect(back.description).toBe("new words");
    expect(wrap.emitted("update:open")).toBeUndefined();
    wrap.unmount();
  });
});

import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AiVersionModal from "../AiVersionModal.vue";
import AiPromptCompare from "../AiPromptCompare.vue";
import { api } from "../../../api/client";
import { _resetBundleVersionForTests, useBundleVersion } from "../../../composables/useBundleVersion";
import type { AiVersionCheck, AiVersionItem, AiVersionPlan, AiVersionWritten } from "../../../api/types";

vi.mock("../../../api/client", () => ({
  api: { ai: {
    versionPlan: vi.fn(), versionItem: vi.fn(), versionCheck: vi.fn(), versionPrompt: vi.fn(), versionSave: vi.fn(),
    parallel: vi.fn(() => Promise.resolve({ limit: 2 })),
  } },
  ApiError: class ApiError extends Error {},
}));

const item = (key: string, over: Partial<AiVersionItem> = {}): AiVersionItem => ({
  key, kind: "wildcard", name: key, vars: [key], section: "", nested: false, texts: 2, calls: 1, change: true, how: "", ...over,
});
const PLAN: AiVersionPlan = {
  label: "Winter", guide: "Everything in snow", model: "m", notes: [], rules: ["Hat pairs"],
  items: [item("outfit", { how: "Coats" }), item("place"), item("eyes", { change: false })],
};
const written = (key: string): AiVersionWritten => ({
  model: "m", kept: [],
  rows: [
    { slot: "o:1", label: "option", negative: false, before: `${key} dress`, after: `${key} coat`, text: `${key} coat` },
    { slot: "o:2", label: "option", negative: false, before: "plain", after: "plain", text: "plain" },
  ],
});
const CHECK: AiVersionCheck = {
  refused: [], copies: 4, shared: 6, blocked: [], outside: ["Shoe rule"], also_in: ["Other pack"],
  rules: { changes: [{ key: "r", name: "Hat pairs", kind: "constraint", where: "rule 1", before: "outfit dress", after: "outfit coat" }], warnings: [] },
  test: { runs: 60, same: 60, failed: 0, anew: 3, problems: [] },
};

let w: VueWrapper;
const $ = (id: string) => document.querySelector<HTMLElement>(`[data-test="${id}"]`);
const all = (id: string) => [...document.querySelectorAll<HTMLElement>(`[data-test="${id}"]`)];
const click = async (id: string): Promise<void> => { $(id)?.click(); await flushPromises(); };
const settle = async (): Promise<void> => { await vi.advanceTimersByTimeAsync(600); await flushPromises(); };
const version = () => useBundleVersion(() => "b1", () => "Look");

async function planned(): Promise<void> {
  version().state.value.request = "Make it all winter";
  await flushPromises();
  await click("ai-version-plan");
}
async function reviewing(): Promise<void> {
  await planned();
  await click("ai-version-write");
  await settle();
}

describe("AiVersionModal", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    setActivePinia(createPinia());
    _resetBundleVersionForTests();
    vi.mocked(api.ai.versionPlan).mockReset().mockResolvedValue(structuredClone(PLAN));
    vi.mocked(api.ai.versionItem).mockReset().mockImplementation((r) => Promise.resolve(written(r.key)));
    vi.mocked(api.ai.versionCheck).mockReset().mockResolvedValue(structuredClone(CHECK));
    vi.mocked(api.ai.versionPrompt).mockReset().mockResolvedValue({ seed: 1, now: { prompt: "a dress", negative: "" },
      with: { prompt: "a coat", negative: "" }, same: false, tried: 0, template: "", items: [] });
    vi.mocked(api.ai.versionSave).mockReset().mockResolvedValue({ bundle_id: "b2", template_id: "", copied: 4, undo_entry_id: "u1" });
    w = mount(AiVersionModal, { props: { open: true, bundleId: "b1", bundleName: "Look" }, attachTo: document.body });
  });
  afterEach(() => { w.unmount(); vi.useRealTimers(); });

  it("plans the request and writes only the ticked items", async () => {
    await planned();
    expect(api.ai.versionPlan).toHaveBeenCalledWith({ id: "b1", instruction: "Make it all winter" }, expect.anything());
    expect(all("ai-version-item")).toHaveLength(3);
    expect($("ai-version-write")?.textContent).toContain("Write 2 items");
    await click("ai-version-write");
    await settle();
    expect(vi.mocked(api.ai.versionItem).mock.calls.map(([r]) => [r.key, r.how])).toEqual([["outfit", "Coats"], ["place", ""]]);
    expect(all("ai-version-row")).toHaveLength(2);
  });

  it("checks and saves only the texts left ticked, as a copy by default", async () => {
    await reviewing();
    expect(vi.mocked(api.ai.versionCheck).mock.calls.at(-1)?.[0].texts).toEqual({ outfit: { "o:1": "outfit coat" }, place: { "o:1": "place coat" } });
    expect($("ai-version-save-note")?.textContent).toBe("4 new items; 6 unchanged ones stay shared with the original");
    version().toggleRow(version().state.value.items[1], "o:1");
    await settle();
    expect(vi.mocked(api.ai.versionCheck).mock.calls.at(-1)?.[0].texts).toEqual({ outfit: { "o:1": "outfit coat" } });
    await click("ai-version-save");
    expect(api.ai.versionSave).toHaveBeenCalledWith({ id: "b1", texts: { outfit: { "o:1": "outfit coat" } }, mode: "copy", label: "Winter", name: "Look (Winter)" });
    expect(w.emitted("saved")?.[0]).toEqual([{ bundle_id: "b2", template_id: "", copied: 4, undo_entry_id: "u1" }, "copy", "Look (Winter)"]);
    expect(version().state.value.phase).toBe("ask");
  });

  it("shows the rules that moved, the test and a prompt both ways", async () => {
    await reviewing();
    await click("ai-version-result-row");
    expect($("ai-version-moved")?.textContent).toContain("outfit coat");
    expect($("ai-version-test")?.textContent).toContain("60 of 60 seeds");
    expect($("ai-version-anew")?.textContent).toContain("3 other seeds left out");
    await settle();
    expect(w.findComponent(AiPromptCompare).exists()).toBe(true);
    expect(vi.mocked(api.ai.versionPrompt).mock.calls[0][0]).toMatchObject({ id: "b1", seed: 1 });
  });

  it("changing the bundle itself says where else it lands, and waits for newer library items", async () => {
    await reviewing();
    version().state.value.mode = "replace";
    await flushPromises();
    expect($("ai-version-save-note")?.textContent).toBe("Also changes them in Other pack");
    vi.mocked(api.ai.versionCheck).mockResolvedValue({ ...CHECK, blocked: ["outfit"] });
    version().toggleRow(version().state.value.items[1], "o:1");
    await settle();
    expect($("ai-version-save")?.hasAttribute("disabled")).toBe(true);
  });

  it("keeps the earlier texts when a second try fails", async () => {
    await reviewing();
    vi.mocked(api.ai.versionItem).mockRejectedValue(new Error("no model"));
    await version().write(version().state.value.items[0], "shorter");
    expect(vi.mocked(api.ai.versionItem).mock.calls.at(-1)?.[0].note).toBe("shorter");
    const first = version().state.value.items[0];
    expect([first.status, first.rows.length, first.error]).toEqual(["done", 2, "no model"]);
  });

  it("Stop leaves the unwritten items waiting", async () => {
    await planned();
    vi.mocked(api.ai.versionItem).mockImplementation((_r, signal) => new Promise((_ok, no) => {
      signal?.addEventListener("abort", () => no(new DOMException("stop", "AbortError")));
    }));
    await click("ai-version-write");
    await click("ai-version-stop");
    expect(version().state.value.items.map((i) => i.status)).toEqual(["waiting", "waiting", "off"]);
    expect($("ai-version-rest")?.textContent).toContain("Write the other 2");
    expect(api.ai.versionCheck).not.toHaveBeenCalled();
  });

  it("answers the chat with what it planned, and with why it couldn't", async () => {
    const run = (w.vm as unknown as { run: (t: string) => Promise<string> }).run;
    expect(await run("all winter")).toContain("2 of 3 items would change");
    vi.mocked(api.ai.versionPlan).mockRejectedValue(new Error("no model"));
    expect(await run("all summer")).toBe("couldn't: no model");
  });
});

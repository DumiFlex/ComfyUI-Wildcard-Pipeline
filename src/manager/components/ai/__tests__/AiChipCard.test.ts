import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../../../api/client";
import type { AiChatProposal, AiChatRef } from "../../../api/types";
import { CHIP_PROPOSALS, type ChipProposal } from "../../../utils/chip-card";
import AiMessage from "../AiMessage.vue";

const push = vi.fn();
vi.mock("vue-router", () => ({ useRouter: () => ({ push }) }));

const row = (id: string, type: string, name: string, payload: object) =>
  ({ id, type, name, description: "", category_id: null, tags: [], payload });
let w: VueWrapper | null = null;
const q = (id: string): HTMLElement | null => document.querySelector(`[data-test="${id}"]`);

/** The message, then the pointer resting on its chip until the card is up. */
async function rest(ref: AiChatRef, chip: string, made: ChipProposal | null = null): Promise<VueWrapper> {
  const m = mount(AiMessage, {
    attachTo: document.body, props: { text: `Look at [[${ref.name}]].`, refs: { [ref.name]: ref } },
    global: { provide: { [CHIP_PROPOSALS as symbol]: () => made } },
  });
  w = m;
  await m.find(`[data-test="${chip}"]`).trigger("mouseenter");
  return m;
}
async function shown(): Promise<void> {
  await vi.waitFor(() => expect(q("ai-chip-card")).not.toBeNull(), { timeout: 10_000 });
  await flushPromises();
}

beforeEach(() => {
  setActivePinia(createPinia());
  push.mockClear();
  vi.spyOn(api.modules, "list").mockResolvedValue({ items: [
    row("aaaaaaaa", "wildcard", "Hair", { var_binding: "hair", options: [{ id: "1", value: "red" }, { id: "2", value: "black" }] }),
    row("bbbbbbbb", "combine", "Hair", { output_var: "line", template: "$hair" }),
  ], total: 2 } as unknown as Awaited<ReturnType<typeof api.modules.list>>);
  vi.spyOn(api.bundles, "list").mockResolvedValue({ items: [{ id: "cccccccc", name: "Portrait", children: [{ id: "aaaaaaaa" }], tags: [] }], total: 1 } as unknown as Awaited<ReturnType<typeof api.bundles.list>>);
  vi.spyOn(api.templates, "list").mockResolvedValue({ items: [], total: 0 } as unknown as Awaited<ReturnType<typeof api.templates.list>>);
});
afterEach(() => { w?.unmount(); w = null; vi.restoreAllMocks(); });

const hair: AiChatRef = { id: "aaaaaaaa", type: "wildcard", name: "Hair" };

describe("AiChipCard", () => {
  it("opens on a chip and shows the item, with Open", async () => {
    await rest(hair, "ai-msg-chip");
    expect(q("ai-chip-card")).toBeNull();
    await shown();
    expect(q("ai-chip-card-facts")?.textContent).toBe("Wildcard · 2 options · sets $hair");
    expect(document.querySelectorAll('[data-test="ai-chip-card-option"]')).toHaveLength(2);
    expect(q("ai-chip-card-homes")?.textContent).toBe("In Portrait");
    q("ai-chip-card-open")?.click();
    expect(push).toHaveBeenCalledWith({ name: "wildcards-edit", params: { id: "aaaaaaaa" } });
    await flushPromises();
    expect(q("ai-chip-card")).toBeNull();
  });

  it("stays shut when the pointer only passes over, or the chip is clicked", async () => {
    const m = await rest(hair, "ai-msg-chip");
    await m.find('[data-test="ai-msg-chip"]').trigger("mouseleave");
    await new Promise((r) => setTimeout(r, 350));
    expect(q("ai-chip-card")).toBeNull();
    await m.find('[data-test="ai-msg-chip"]').trigger("mouseenter");
    await m.find('[data-test="ai-msg-chip"]').trigger("click");
    await new Promise((r) => setTimeout(r, 350));
    expect(q("ai-chip-card")).toBeNull();
    expect(push).toHaveBeenCalledTimes(1);
  });

  it("opens for the keyboard, and Escape closes it for good", async () => {
    const m = await rest(hair, "ai-msg-chip");
    await m.find('[data-test="ai-msg-chip"]').trigger("mouseleave");
    const chip = m.find<HTMLElement>('[data-test="ai-msg-chip"]').element;
    chip.focus();
    await shown();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await new Promise((r) => setTimeout(r, 400));
    expect(q("ai-chip-card")).toBeNull();
    expect(document.activeElement).toBe(chip);
  });

  it("lists every item of a shared name, each opening its own", async () => {
    await rest({ id: "", type: "", name: "Hair", shared: "2" }, "ai-msg-chip-shared");
    await shown();
    const picks = document.querySelectorAll<HTMLElement>('[data-test="ai-chip-card-pick"]');
    expect(picks).toHaveLength(2);
    picks[1].click();
    expect(push).toHaveBeenCalledWith({ name: "combines-edit", params: { id: "bbbbbbbb" } });
  });

  const proposal = { pid: "p1", op: { op: "create", kind: "module", new_category: "", body: { type: "wildcard", name: "Eyes", payload: { options: [{ id: "1", value: "green" }] } } } } as unknown as AiChatProposal;
  const eyes: AiChatRef = { id: "p1", type: "wildcard", name: "Eyes", pending: "p1" };

  it("shows what a card makes before it is applied", async () => {
    await rest(eyes, "ai-msg-chip-pending", { proposal });
    await shown();
    expect(q("ai-chip-card-pending")).not.toBeNull();
    expect(q("ai-chip-card-option")?.textContent).toContain("green");
    expect(q("ai-chip-card-open")).toBeNull();
  });

  it("is a chip like any other once its card is applied", async () => {
    const m = await rest(eyes, "ai-msg-chip", { proposal, created: "dddddddd" });
    await m.find('[data-test="ai-msg-chip"]').trigger("click");
    expect(push).toHaveBeenCalledWith({ name: "wildcards-edit", params: { id: "dddddddd" } });
  });

  it("says when the item is gone", async () => {
    await rest({ id: "99999999", type: "wildcard", name: "Old" }, "ai-msg-chip");
    await shown();
    expect(q("ai-chip-card-gone")?.textContent).toContain("isn't in your library any more");
  });
});

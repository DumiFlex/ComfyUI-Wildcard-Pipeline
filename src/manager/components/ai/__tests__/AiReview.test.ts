import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AiReview from "../AiReview.vue";
import { api } from "../../../api/client";
import { _resetAiChatForTests, useAiChat, type ChatAssistantEntry } from "../../../composables/useAiChat";
import { _resetReviewForTests } from "../../../composables/useReview";
import type { AiChatProposal } from "../../../api/types";

vi.mock("../../../api/client", () => ({
  api: {
    ai: { compare: vi.fn(), patchChat: vi.fn(() => Promise.resolve({})) },
    modules: { get: vi.fn(), create: vi.fn((b: { id: string }) => Promise.resolve({ ...b })), update: vi.fn(), list: vi.fn(() => Promise.resolve([])) },
  },
  ApiError: class ApiError extends Error {},
}));

function create(pid: string, id: string, needs?: string[]): AiChatProposal {
  return {
    pid, tool: "create_wildcard", title: `Create ${pid}`, summary: "2 options", preview: [], warnings: [], after: null, needs,
    op: { op: "create", kind: "module", new_category: "", body: { id, type: "wildcard", name: pid, payload: {
      var_binding: pid, options: [{ id: `${pid}a`, value: "one", weight: 1 }, { id: `${pid}b`, value: "two", weight: 1 }] } } },
  } as unknown as AiChatProposal;
}

let entry: ChatAssistantEntry;
let w: VueWrapper;
let cards: Array<{ entry: ChatAssistantEntry; p: AiChatProposal }>;

function open(): void {
  const chat = useAiChat();
  const proposals = [create("p1", "aaaa0001"), create("p2", "aaaa0002"), create("p3", "aaaa0003", ["p1"])];
  chat.entries.value = [{ role: "assistant", result: { chat_id: "c", message: "", steps: [], model: "m", proposals },
    status: {}, created: {}, errors: {} } as unknown as ChatAssistantEntry];
  entry = chat.entries.value[0] as ChatAssistantEntry;
  cards = proposals.map((p) => ({ entry, p }));
  w = mount(AiReview, { props: { cards }, attachTo: document.body });
}

const rows = () => w.findAll('[data-test="ai-review-row"]');
const current = () => rows().findIndex((r) => r.attributes("aria-current") === "true");
const states = () => rows().map((r) => r.findAll("[role=img]").at(-1)?.attributes("aria-label"));
const press = (key: string) => rows()[0].trigger("keydown", { key });

describe("AiReview", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    setActivePinia(createPinia());
    _resetAiChatForTests();
    _resetReviewForTests();
    vi.mocked(api.modules.create).mockClear();
    vi.mocked(api.ai.compare).mockReset().mockResolvedValue({ seed: 4, now: { prompt: "a fog", negative: "" },
      with: { prompt: "a sleet", negative: "" }, same: false, tried: 0, template: "Portrait", items: ["W"] });
    open();
  });
  afterEach(() => { w.unmount(); vi.useRealTimers(); });

  it("moves with J and K, and marks with Space and X", async () => {
    await press("j");
    expect(current()).toBe(1);
    await press("k");
    expect(current()).toBe(0);
    await press("x");
    expect(states()).toEqual(["Skipped", "Not decided", "Not decided"]);
    expect(current()).toBe(1);
    await press(" ");
    expect(states()).toEqual(["Skipped", "Accepted", "Not decided"]);
    expect(entry.status).toEqual({});
  });

  it("accepting a change accepts what it needs; skipping that takes it back", async () => {
    await rows()[2].trigger("click");
    await w.get('[data-test="ai-review-accept"]').trigger("click");
    expect(states()).toEqual(["Accepted", "Not decided", "Accepted"]);
    await rows()[0].trigger("click");
    await w.get('[data-test="ai-review-skip"]').trigger("click");
    expect(states()).toEqual(["Skipped", "Not decided", "Not decided"]);
  });

  it("applies the accepted, dismisses the skipped and leaves the rest", async () => {
    await press(" ");
    await press("x");
    await press("Enter");
    await flushPromises();
    expect(api.modules.create).toHaveBeenCalledTimes(1);
    expect(entry.status).toEqual({ p1: "applied", p2: "dismissed" });
    expect(w.emitted("done")).toBeUndefined();
  });

  it("applies what a change needs before it", async () => {
    await rows()[2].trigger("click");
    await press(" ");
    await press("Enter");
    await flushPromises();
    expect(vi.mocked(api.modules.create).mock.calls.slice(-2).map((c) => (c[0] as { name: string }).name)).toEqual(["p1", "p3"]);
  });

  it("keeps the decisions when it is closed and opened again", async () => {
    await press("x");
    w.unmount();
    w = mount(AiReview, { props: { cards }, attachTo: document.body });
    expect(states()[0]).toBe("Skipped");
  });

  it("can't accept a change with every option unticked", async () => {
    await w.get('[data-test="ai-preview-tick-all"]').trigger("click");
    expect(w.get('[data-test="ai-review-accept"]').attributes("disabled")).toBeDefined();
    await press(" ");
    expect(states()[0]).toBe("Not decided");
  });

  it("runs the prompt with the change and marks the words that differ", async () => {
    vi.advanceTimersByTime(250);
    await flushPromises();
    expect(vi.mocked(api.ai.compare).mock.calls[0][0].changes.map((c) => c.id)).toEqual(["aaaa0001"]);
    expect(w.get('[data-test="ai-compare-now"] del').text()).toBe("fog");
    expect(w.get('[data-test="ai-compare-with"] ins').text()).toBe("sleet");
    await w.get('[data-test="ai-compare-next"]').trigger("click");
    expect(vi.mocked(api.ai.compare).mock.calls[1][0].seed).toBe(5);
  });

  it("runs once for a change passed through quickly", async () => {
    await press("j");
    await press("j");
    vi.advanceTimersByTime(250);
    await flushPromises();
    expect(api.ai.compare).toHaveBeenCalledTimes(1);
    expect(vi.mocked(api.ai.compare).mock.calls[0][0].changes.map((c) => c.id)).toEqual(["aaaa0001", "aaaa0003"]);
  });
});

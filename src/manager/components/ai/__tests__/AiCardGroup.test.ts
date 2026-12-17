import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AiCardGroup from "../AiCardGroup.vue";
import type { AiChatProposal } from "../../../api/types";
import type { ChatAssistantEntry } from "../../../composables/useAiChat";
import { cardGroups } from "../../../utils/card-groups";

const chat = vi.hoisted(() => ({
  apply: vi.fn(), applyAll: vi.fn(), undo: vi.fn(), dismiss: vi.fn(), fixAll: vi.fn(), setAllOptions: vi.fn(),
  blockedReason: vi.fn(() => ""), chainOf: vi.fn(() => [] as unknown[]),
}));
vi.mock("../../../composables/useAiChat", () => ({ useAiChat: () => chat }));

function card(pid: string, extra: Partial<AiChatProposal> = {}): AiChatProposal {
  return {
    pid, tool: "create_wildcard", title: `Create wildcard ${pid}`, summary: `$${pid} with 3 options`,
    preview: [], warnings: [], after: null,
    op: { op: "create", kind: "module", new_category: "", body: { type: "wildcard", name: pid, category_id: null, tags: [], payload: {} } },
    ...extra,
  } as unknown as AiChatProposal;
}

function entry(proposals: AiChatProposal[], status: Record<string, string> = {}): ChatAssistantEntry {
  return {
    role: "assistant", status, created: {}, errors: {},
    result: { chat_id: "c", message: "", proposals, steps: [], model: "m" },
  } as unknown as ChatAssistantEntry;
}

function mountIt(e: ChatAssistantEntry, open = new Set<string>(), skip: Record<string, string[]> = {}) {
  const group = cardGroups(e.result.proposals)[0];
  if (!group) throw new Error("no plan");
  return mount(AiCardGroup, {
    props: { entry: e, group, proposals: e.result.proposals, open, status: { ...e.status }, skip,
      bodyId: (pid: string) => `body-${pid}` },
  });
}

function bulk(pid: string, cat: string, ids: string[]): AiChatProposal {
  return card(pid, {
    tool: "update_many", title: `Change ${ids.length} items: category ${cat}`,
    op: { op: "bulk", kind: "bulk", new_category: cat, items: ids.map((id) => ({
      kind: "module", id, name: id, to_new: true, body: { category_id: null }, before: { category_id: null },
    })) } as unknown as AiChatProposal["op"],
  });
}

describe("AiCardGroup", () => {
  beforeEach(() => {
    for (const f of Object.values(chat)) f.mockClear();
    chat.blockedReason.mockReturnValue("");
    chat.chainOf.mockReturnValue([]);
    chat.apply.mockImplementation(async (e: ChatAssistantEntry, p: AiChatProposal) => { e.status[p.pid] = "applied"; });
  });

  it("shows one row per card, with counts and warnings", () => {
    const e = entry([card("a"), card("b", { warnings: ["two picks share words", "a note"], notes: ["a note"] }), card("c")]);
    const w = mountIt(e);
    expect(w.text()).toContain("3 changes");
    expect(w.get('[data-test="ai-group-step"]').text()).toContain("Create 3 wildcards");
    expect(w.get('[data-test="ai-group-counts"]').text()).toContain("3 to review · 1 with warnings");
    expect(w.findAll('[data-test="ai-group-row"]')).toHaveLength(3);
    expect(w.get('[data-test="ai-group-warn"]').text()).toBe("1");
    expect(w.get('[data-test="ai-group-apply"]').text()).toBe("Apply all");
    // The open button says what it does, not only a caret.
    expect(w.get('[data-test="ai-group-show"]').text()).toBe("Show");
  });

  it("numbers one step per kind and ticks a whole step at once", async () => {
    const cats = card("k", { tool: "edit_categories", title: "Create categories",
      op: { op: "categories", kind: "categories", create: ["Hero", "Scene"], rename: [] } as unknown as AiChatProposal["op"] });
    const e = entry([cats, bulk("f1", "Hero", ["a", "b"]), bulk("f2", "Scene", ["c"])]);
    const w = mountIt(e);
    const steps = w.findAll('[data-test="ai-group-step"]');
    expect(steps).toHaveLength(2);
    // A lone card is its own step under its own title; two filing cards are one.
    expect(steps[0].text()).toContain("Create categories");
    expect(steps[1].text()).toContain("File 3 items into 2 categories");
    await w.get('[data-test="ai-group-step-tick"]').trigger("click");
    expect(w.get('[data-test="ai-group-apply"]').text()).toBe("Apply 1");
    expect(w.get('[data-test="ai-group-dismiss"]').text()).toBe("Dismiss the other 2");
  });

  it("follows the ticks inside a card and leaves out one with none left", async () => {
    const e = entry([bulk("f1", "Hero", ["a", "b", "c"]), card("w")]);
    const w = mountIt(e, new Set(), { f1: ["b"] });
    expect(w.findAll('[data-test="ai-group-row"]')[0].text()).toContain("2 of 3 ticked");
    // Once applied, the row says how many of them went in.
    const done = mountIt(entry(e.result.proposals, { f1: "applied" }), new Set(), { f1: ["b"] });
    expect(done.findAll('[data-test="ai-group-row"]')[0].text()).toContain("2 of 3 applied");
    const none = mountIt(e, new Set(), { f1: ["a", "b", "c"] });
    expect(none.get('[data-test="ai-group-apply"]').text()).toBe("Apply 1");
    // Ticking it again ticks its items back.
    await none.findAll('[data-test="ai-group-tick"]')[0].trigger("click");
    expect(chat.setAllOptions).toHaveBeenCalledWith(e, e.result.proposals[0], true);
  });

  it("applies only the ticked rows, in order, and a waiting one through its chain", async () => {
    const e = entry([card("a"), card("b"), card("c")]);
    chat.blockedReason.mockImplementation(((_e: ChatAssistantEntry, p: AiChatProposal) => (p.pid === "c" ? "Apply a first" : "")) as never);
    chat.chainOf.mockImplementation(((_e: ChatAssistantEntry, p: AiChatProposal) => (p.pid === "c" ? [{}] : [])) as never);
    const w = mountIt(e);
    await w.findAll('[data-test="ai-group-tick"]')[1].trigger("click");
    expect(w.get('[data-test="ai-group-apply"]').text()).toBe("Apply 2");
    await w.get('[data-test="ai-group-apply"]').trigger("click");
    await flushPromises();
    expect(chat.apply.mock.calls.map((c) => (c[1] as AiChatProposal).pid)).toEqual(["a"]);
    expect(chat.applyAll.mock.calls.map((c) => (c[1] as AiChatProposal).pid)).toEqual(["c"]);
  });

  it("dismisses the unticked rows, opens a row in place and undoes newest first", async () => {
    const e = entry([card("a"), card("b"), card("c")]);
    const w = mountIt(e);
    expect(w.find('[data-test="ai-group-dismiss"]').exists()).toBe(false);
    await w.findAll('[data-test="ai-group-tick"]')[2].trigger("click");
    expect(w.get('[data-test="ai-group-apply"]').text()).toBe("Apply 2");
    expect(w.get('[data-test="ai-group-dismiss"]').text()).toBe("Dismiss the other 1");
    await w.get('[data-test="ai-group-dismiss"]').trigger("click");
    expect((chat.dismiss.mock.calls as unknown[][]).map((c) => (c[1] as AiChatProposal).pid)).toEqual(["c"]);
    chat.dismiss.mockClear();
    await w.get('[data-test="ai-group-tick-all"]').trigger("click");
    expect(w.find('[data-test="ai-group-apply"]').exists()).toBe(false);
    expect(w.get('[data-test="ai-group-dismiss"]').text()).toBe("Dismiss all 3");
    await w.get('[data-test="ai-group-dismiss"]').trigger("click");
    expect(chat.dismiss).toHaveBeenCalledTimes(3);
    // Each row has its body slot in place, under the row, for the drawer.
    expect(w.findAll('[data-test="ai-group-body"]').map((b) => b.attributes("id"))).toEqual(["body-a", "body-b", "body-c"]);
    await w.findAll('[data-test="ai-group-open"]')[1].trigger("click");
    expect(w.emitted("toggle")?.[0]).toEqual(["b"]);

    const broken = entry([card("a"), card("b"), card("c")], { a: "failed" });
    expect(mountIt(broken).get('[data-test="ai-group-counts"]').text()).toContain("1 failed");
    const done = entry([card("a"), card("b"), card("c")], { a: "applied", b: "editor", c: "dismissed" });
    const w2 = mountIt(done);
    expect(w2.get('[data-test="ai-group-counts"]').text()).toContain("2 applied · 0 to review");
    await w2.get('[data-test="ai-group-undo"]').trigger("click");
    await flushPromises();
    expect(chat.undo.mock.calls.map((c) => (c[1] as AiChatProposal).pid)).toEqual(["b", "a"]);
  });

  it("fixes every card the code can fix", async () => {
    const fixes = [{ warning: "w", key: "weights", label: "Even out the weights" }];
    const e = entry([card("a", { fixes }), card("b", { fixes }), card("c")]);
    const w = mountIt(e);
    await w.get('[data-test="ai-group-fix-all"]').trigger("click");
    await flushPromises();
    expect(chat.fixAll).toHaveBeenCalledTimes(2);
  });
});

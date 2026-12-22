import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h, ref } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../../api/client";
import type { AiChatProposal, AiChatResult, WildcardOption } from "../../api/types";
import type { WildcardDraft } from "../../utils/page-review";
import { _resetAiChatForTests, useAiChat, type ChatAssistantEntry } from "../useAiChat";
import { _resetOpenEditorForTests, registerOpenEditor } from "../useOpenEditor";
import { usePageReview, type PageReview } from "../usePageReview";

vi.mock("../../api/client", () => ({
  api: { ai: { chatStream: vi.fn(), patchChat: vi.fn(async () => ({})) } },
  ApiError: class ApiError extends Error {
    constructor(public status: number, message: string) { super(message); }
  },
}));

const opt = (id: string, value: string, more: Partial<WildcardOption> = {}): WildcardOption =>
  ({ id, value, weight: 1, sub_categories: [], ...more });

const BEFORE = [opt("a", "sun"), opt("b", "rain"), opt("c", "fog")];

function card(after: WildcardOption[], extra: Record<string, unknown> = {}, payload: Record<string, unknown> = {}): AiChatProposal {
  return {
    pid: "p1", tool: "edit_options", title: "Edit Weather", summary: "", preview: [], warnings: [], after: null,
    op: {
      op: "update", kind: "module", type: "wildcard", id: "w1", name: "Weather",
      before: { payload: { options: BEFORE, sub_categories: [] } },
      body: { payload: { options: after, sub_categories: [], ...payload }, ...extra },
    },
  };
}

/** The editor's fields as refs, registered as the open wildcard. */
function open(options = BEFORE) {
  const d: WildcardDraft = {
    name: "Weather", description: "", tags: [], categoryId: null, contentRating: "safe", varBinding: "weather",
    options: structuredClone(options), subCategories: [], tagGroups: {}, tagGroupKinds: {},
  };
  const draft = ref(d);
  let review: PageReview | undefined;
  const w = mount(defineComponent({
    setup() {
      registerOpenEditor({
        id: "w1", type: "wildcard", dirty: () => false, name: ref("Weather"), description: ref(""), tags: ref([]),
        categoryId: ref(null), contentRating: ref("safe"), payload: () => ({ options: draft.value.options }),
      });
      review = usePageReview({
        ready: () => true, read: () => draft.value, write: (next) => { draft.value = { ...draft.value, ...next }; },
      });
      return () => h("div");
    },
  }));
  if (!review) throw new Error("not mounted");
  return { draft, review, w, values: () => draft.value.options.map((o) => o.value) };
}

async function answered(p: AiChatProposal): Promise<ChatAssistantEntry> {
  const result: AiChatResult = { chat_id: "c1", message: "Done.", proposals: [p], steps: [], model: "m" };
  vi.mocked(api.ai.chatStream).mockResolvedValue(structuredClone(result));
  const chat = useAiChat();
  chat.input.value = "change it";
  await chat.send();
  await flushPromises();
  const e = chat.entries.value.find((x): x is ChatAssistantEntry => x.role === "assistant");
  if (!e) throw new Error("no answer");
  return e;
}

describe("changes shown on the open wildcard's page", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    _resetAiChatForTests();
    _resetOpenEditorForTests();
  });

  it("shows a waiting card's changes and leaves the draft alone until one is kept", async () => {
    const { draft, review } = open();
    const was = JSON.stringify(draft.value);
    await answered(card([opt("a", "bright sun"), opt("b", "rain"), opt("d", "sleet")], { description: "The sky." }));
    expect(review.rows.value.map((r) => [r.diff.change, r.diff.id])).toEqual([["changed", "a"], ["removed", "c"], ["added", "d"]]);
    expect(review.fields.value.map((f) => f.key)).toEqual(["description"]);
    expect(JSON.stringify(draft.value)).toBe(was);
  });

  it("skipping everything dismisses the card and changes nothing, unsaved edits included", async () => {
    const { draft, review } = open([opt("a", "my own sun"), opt("b", "rain"), opt("c", "fog"), opt("x", "mine")]);
    const e = await answered(card([opt("a", "bright sun"), opt("b", "rain")]));
    const was = JSON.stringify(draft.value);
    review.skipAll();
    expect(JSON.stringify(draft.value)).toBe(was);
    expect(e.status.p1).toBe("dismissed");
    expect(review.count.value).toBe(0);
  });

  it("keeps one, skips one: only the kept one is in, and the card is in the editor", async () => {
    const { review, values } = open();
    const e = await answered(card([...BEFORE, opt("d", "sleet"), opt("e", "hail")]));
    await review.keep("opt:e");
    expect(e.status.p1).toBeUndefined();
    expect(values()).toEqual(["sun", "rain", "fog", "hail"]);
    review.skip("opt:d");
    expect(e.status.p1).toBe("editor");
    expect(values()).toEqual(["sun", "rain", "fog", "hail"]);
  });

  it("puts a new option where the card has it, as edited on the page", async () => {
    const { review, values } = open();
    await answered(card([BEFORE[0], opt("d", "sleet"), BEFORE[1], BEFORE[2]]));
    const edit = review.editable(review.rows.value[0]);
    if (edit) edit.value = "wet sleet";
    await review.keepAll();
    expect(values()).toEqual(["sun", "wet sleet", "rain", "fog"]);
  });

  it("writes only what a change is about, and says when the user edited the same part", async () => {
    const { draft, review } = open([opt("a", "my sun", { weight: 3 }), opt("b", "rain"), opt("c", "fog", { weight: 5 })]);
    await answered(card([opt("a", "bright sun"), opt("b", "rain"), opt("c", "thick fog")]));
    expect(review.rows.value.map((r) => r.edited)).toEqual([true, false]);
    await review.keepAll();
    expect(draft.value.options.map((o) => [o.value, o.weight])).toEqual([["bright sun", 3], ["rain", 1], ["thick fog", 5]]);
  });

  it("brings an option's new tags along, in their group", async () => {
    const { draft, review } = open();
    await answered(card([...BEFORE, opt("d", "sleet", { sub_categories: ["cold"] })], {},
      { sub_categories: ["cold"], tag_groups: { temperature: ["cold"] } }));
    expect(review.fields.value).toEqual([]);
    await review.keepAll();
    expect(draft.value.subCategories).toEqual(["cold"]);
    expect(draft.value.tagGroups).toEqual({ temperature: ["cold"] });
  });

  it("Undo takes the kept changes back out and leaves later edits", async () => {
    const { draft, review, values } = open();
    const p = card([opt("a", "bright sun"), BEFORE[1], opt("d", "sleet", { sub_categories: ["cold"] })], {}, { sub_categories: ["cold"] });
    const e = await answered(p);
    await review.keepAll();
    expect(values()).toEqual(["bright sun", "rain", "sleet"]);
    draft.value = { ...draft.value, options: draft.value.options.map((o) => (o.id === "b" ? { ...o, value: "heavy rain" } : o)) };
    await useAiChat().undo(e, p);
    expect(values()).toEqual(["sun", "heavy rain", "fog"]);
    expect(draft.value.subCategories).toEqual([]);
    expect(e.status.p1).toBeUndefined();
  });

  it("the card's own buttons follow: an unticked option leaves the page, Dismiss after a keep keeps it", async () => {
    const { review, values } = open();
    const p = card([...BEFORE, opt("d", "sleet"), opt("e", "hail"), opt("f", "dust")]);
    const e = await answered(p);
    const chat = useAiChat();
    chat.toggleOption(e, p, "d");
    expect(review.rows.value.map((r) => r.diff.id)).toEqual(["e", "f"]);
    review.skip("opt:e");
    expect(e.skip?.p1).toEqual(["d", "e"]);
    await review.keep("opt:f");
    expect(e.status.p1).toBe("editor");
    expect(values()).toEqual(["sun", "rain", "fog", "dust"]);
  });

  it("Dismiss with part kept skips the rest", async () => {
    const { review, values } = open();
    const p = card([...BEFORE, opt("d", "sleet"), opt("e", "hail")]);
    const e = await answered(p);
    await review.keep("opt:d");
    useAiChat().dismiss(e, p);
    expect(e.status.p1).toBe("editor");
    expect(values()).toEqual(["sun", "rain", "fog", "sleet"]);
  });

  it("after a keep, the card asks for the editor once the page is closed", async () => {
    const { review, w } = open();
    const p = card([...BEFORE, opt("d", "sleet"), opt("e", "hail")]);
    const e = await answered(p);
    await review.keep("opt:d");
    w.unmount();
    expect(useAiChat().blockedReason(e, p)).toContain("open Weather in its editor");
  });

  it("offers a new order and a regrouping as one change each", async () => {
    const { draft, review, values } = open();
    await answered(card([BEFORE[2], BEFORE[0], BEFORE[1]], {}, { sub_categories: ["wet"], tag_groups: { kind: ["wet"] } }));
    expect(review.fields.value.map((f) => f.key)).toEqual(["groups", "order"]);
    await review.keep("field:order");
    expect(values()).toEqual(["fog", "sun", "rain"]);
    review.skip("field:groups");
    expect(draft.value.subCategories).toEqual([]);
  });
});

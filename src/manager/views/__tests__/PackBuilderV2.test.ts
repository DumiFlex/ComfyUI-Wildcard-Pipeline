import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
import PackBuilder from "../PackBuilder.vue";
import { api } from "../../api/client";
import { _resetAiConfigForTests } from "../../composables/useAiConfig";
import {
  _resetPackBuilderForTests, applyPatch, mentionsImages, pickAnswer, savedSettings, usePackBuilder,
} from "../../composables/usePackBuilder";
import type { AiConfig, AiPackItem, AiPackOwner, AiPackPlanResult } from "../../api/types";

const CONFIG = {
  enabled: true, provider: "ollama", base_url: "", model: "m", unload_after_s: 60, context_max: 16384, context_auto: false, model_size: "auto", model_size_auto: "small",
  key_set: false, key_from_env: false, keys_saved: [],
  presets: { ollama: { label: "Ollama", api: "ollama", local: true, needs_key: false, base_url: "" } },
} as unknown as AiConfig;

vi.mock("../../api/client", () => ({
  api: {
    ai: {
      config: vi.fn(), packPlan: vi.fn(), packItem: vi.fn(), packCheck: vi.fn(), packInstall: vi.fn(),
      packReview: vi.fn(), packChange: vi.fn(), packSearch: vi.fn(),
      vision: vi.fn().mockResolvedValue({ vision: true, model: "m" }),
      parallel: vi.fn().mockResolvedValue({ limit: 1, auto: 1, model: "m" }),
    },
    importExport: { undo: vi.fn() },
    modules: { list: vi.fn().mockResolvedValue([]) },
    bundles: { list: vi.fn().mockResolvedValue([]) },
    templates: { list: vi.fn().mockResolvedValue([]) },
  },
  ApiError: class ApiError extends Error {
    constructor(public status: number, message: string) { super(message); }
  },
}));

const item = (key: string, kind: AiPackItem["kind"], name: string, extra: Partial<AiPackItem> = {}): AiPackItem => ({
  key, id: `0000000${key.slice(1)}`, kind, name, var: "", section: "", about: `${name} about`, count: 0, tags: [],
  source: "", target: "", use: "", library_id: "", library_type: "", ...extra,
});

const SETTINGS = { library: "inspire", negatives: "auto", structure: "sections", style: "auto", rating: "auto", count: 0, model: "any", youth_negative: "on", planner: "graph", drafts: "one", thinking: "local", canvas: "standalone" } as const;

function plan(round: number): AiPackPlanResult {
  return {
    model: "m", answer: { round }, review: [
      { id: "r1", key: "", level: "fix", text: "There is no template", patch: {
        op: "add", item: { kind: "template", name: "Look prompt", about: "Reads $hair, $outfit" } } },
    ],
    plan: {
      title: "Looks", summary: "", rating: "safe", warnings: [], style: "tags", model: "", anchor: "",
      questions: round === 1 ? [
        { header: "Hair", question: "Which hair styles?", multi: true, choices: ["Long", "Short", "Braids"] },
        { header: "Mood", question: "What mood?", multi: false, choices: ["Calm", "Wild"] },
        { header: "Era", question: "Which era?", multi: false, choices: ["Modern", "Medieval"] },
      ] : [{ header: "Shoes", question: "Shoes too?", multi: false, choices: ["Yes", "No"] }],
      assumptions: ["Adults only"], research: round === 1 ? ["popular hairstyles 2026"] : [],
      decisions: [], settings: { ...SETTINGS }, inputs: [],
      sections: [{ name: "Body", about: "hair and face" }, { name: "Clothes", about: "" }],
      items: [
        item("i1", "wildcard", "Hair", { var: "hair", count: 12, section: "Body", tags: ["a", "b", "c", "d", "e", "f"] }),
        item("i2", "wildcard", "Outfit", { var: "outfit", count: 12, section: "Clothes" }),
      ],
    },
  };
}

// Each test mounts the whole Pack Builder and plays full pack rounds: on CI
// runners several take 5-6 s, over Vitest's 5 s default.
describe("PackBuilder v2", { timeout: 15_000 }, () => {
  let round = 0;
  beforeEach(() => {
    setActivePinia(createPinia());
    _resetAiConfigForTests();
    _resetPackBuilderForTests();
    round = 0;
    vi.mocked(api.ai.config).mockResolvedValue(CONFIG);
    vi.mocked(api.ai.packPlan).mockReset().mockImplementation(async () => plan(++round));
    vi.mocked(api.ai.packReview).mockReset().mockImplementation(async ({ plan: p }) => ({
      findings: [], note: "", plan: { ...p, warnings: [] },
    }));
    vi.mocked(api.ai.packSearch).mockReset().mockResolvedValue({
      results: [{ query: "popular hairstyles 2026", text: "web_search: wolf cut, bixie", rows: [
        { title: "Wolf cut guide", url: "https://www.hair.test/wolf", snippet: "the wolf cut is back" },
        { title: "Celebrity gossip", url: "https://news.test/x", snippet: "unrelated" },
      ] }],
    });
    vi.mocked(api.ai.packChange).mockReset();
    vi.mocked(api.ai.packItem).mockReset();
    vi.mocked(api.ai.packCheck).mockReset().mockResolvedValue({
      runs: 200, failed: 0, problems: {}, notes: [], variables: [], prompts: [], quality: [],
    });
  });

  /** Plans "looks"; skips the web search the first plan asks for unless
   *  `keepSearch` (it holds answers and Build until answered). */
  async function mountIt(keepSearch = false) {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/", component: { template: "<div />" } },
        { path: "/bundles/:id/edit", name: "bundles-edit", component: { template: "<div />" } },
        { path: "/settings/:section?", name: "settings", component: { template: "<div />" } },
      ],
    });
    await router.push("/");
    const w = mount(PackBuilder, { global: { plugins: [router] } });
    await flushPromises();
    await w.get('[data-test="pack-request"]').setValue("looks");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    if (!keepSearch) await w.get('[data-test="pack-research-skip"]').trigger("click");
    return w;
  }

  it("shows how the plan runs and lets the user change it by hand", async () => {
    const w = await mountIt();
    const pb = usePackBuilder();
    const mode = w.findAllComponents({ name: "Select" }).find((c) => c.attributes("data-test") === "pack-run-mode")!;
    expect(mode.props("modelValue")).toBe("single");
    expect(w.find('[data-test="pack-run-frames"]').exists()).toBe(false);
    mode.vm.$emit("update:modelValue", "story");
    await flushPromises();
    expect(pb.draft.value?.run).toEqual({ mode: "story", frames: 4 });
    const frames = w.get('[data-test="pack-run-frames"] input, input[data-test="pack-run-frames"]');
    await frames.setValue("30");
    expect(pb.draft.value?.run).toEqual({ mode: "story", frames: 12 });
    expect(pb.edited.value).toBe(true);
  });

  it("shows the checklist on the plan, lets the user edit it, and sends it only once changed", async () => {
    vi.mocked(api.ai.packPlan).mockImplementation(async () => {
      const p = plan(++round);
      p.plan.spec = [
        { id: "s1", kind: "rule", text: "Elves never carry guns" },
        { id: "s2", kind: "part", text: "a hat" },
      ];
      return p;
    });
    const w = await mountIt();
    const pb = usePackBuilder();
    expect(w.findAll('[data-test^="pack-spec-s"]')).toHaveLength(2);
    expect(w.get('[data-test="pack-spec"]').text()).toContain("Rule");
    expect(pb.specChanged.value).toBe(false);
    // An update with the checklist as it was doesn't send it.
    await w.get('[data-test="pack-edit"]').setValue("more hats");
    await w.get('[data-test="pack-refine"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls[1][0].spec).toBeUndefined();
    // Take one out, change one, add one.
    pb.removeSpecLine("s2");
    pb.setSpecLine("s1", "Elves never carry bows");
    await w.get('[data-test="pack-spec-new"]').setValue("a hat 30% of the time");
    await w.get('[data-test="pack-spec-add"]').trigger("click");
    await flushPromises();
    expect(pb.spec.value.map((l) => [l.id, l.text])).toEqual([
      ["s1", "Elves never carry bows"], ["s2", "a hat 30% of the time"]]);
    expect(w.get('[data-test="pack-spec-note"]').text()).toContain("Update the plan");
    await w.get('[data-test="pack-refine"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packPlan).mock.calls[2][0];
    expect(sent.spec?.map((l) => l.text)).toEqual(["Elves never carry bows", "a hat 30% of the time"]);
    // An emptied line is taken out.
    pb.setSpecLine("s2", "  ");
    expect(pb.spec.value).toHaveLength(1);
  });

  it("takes several choices, typed answers and 'decide for me', then asks new questions only", async () => {
    const w = await mountIt();
    const qs = w.findAll('[data-test="pack-question"]');
    expect(qs).toHaveLength(3);
    const hair = qs[0].findAll('[data-test="pack-choice"]');
    await hair[0].trigger("click");
    await hair[2].trigger("click");
    await qs[0].get('[data-test="pack-other"]').setValue("pixie cut");
    await qs[1].get('[data-test="pack-other"]').setValue("Dreamy");
    await w.get('[data-test="pack-decide-all"]').trigger("click");
    await w.get('[data-test="pack-answer"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packPlan).mock.calls[1][0];
    expect(sent.decisions).toEqual([
      { question: "Which hair styles?", answer: "Long, Braids, pixie cut" },
      { question: "What mood?", answer: "Dreamy" },
      { question: "Which era?", answer: "Your call (decide for me)" },
    ]);
    // The next round's questions, nothing answered yet; decisions shown.
    expect(w.findAll('[data-test="pack-question"]')).toHaveLength(1);
    expect(w.text()).toContain("Shoes too?");
    expect(w.findAll('[data-test="pack-decision"]')).toHaveLength(3);
    // Reopening one keeps it listed (marked), puts it in the edit box and
    // says so; it isn't sent as settled, and goes once the plan updates.
    await w.findAll('[data-test="pack-decision"]')[1].trigger("click");
    await flushPromises();
    expect(w.findAll('[data-test="pack-decision"]')[1].attributes("data-reopened")).toBe("true");
    expect((w.get('[data-test="pack-edit"]').element as HTMLTextAreaElement).value)
      .toBe('About "What mood?": ');
    expect(w.get('[data-test="pack-edit-note"]').text()).toContain("Added to Change the plan");
    await w.get('[data-test="pack-edit"]').setValue('About "What mood?": calm');
    await w.get('[data-test="pack-refine"]').trigger("click");
    await flushPromises();
    const again = vi.mocked(api.ai.packPlan).mock.calls[2][0];
    expect(again.decisions?.map((d) => d.question)).toEqual(["Which hair styles?", "Which era?"]);
    expect(usePackBuilder().decisions.value).toHaveLength(2);
  });

  it("holds answers and Build until the web search is answered", async () => {
    const w = await mountIt(true);
    expect(w.find('[data-test="pack-waiting-search"]').exists()).toBe(true);
    expect(w.get('[data-test="pack-build"]').attributes("disabled")).toBeDefined();
    const qs = w.findAll('[data-test="pack-question"]');
    await qs[1].get('[data-test="pack-other"]').setValue("Dreamy");
    expect(w.get('[data-test="pack-answer"]').attributes("disabled")).toBeDefined();
    // Allowing it shows what the search found, and still holds the answers;
    // using a pick sends the answers along with it.
    await w.get('[data-test="pack-research-allow"]').trigger("click");
    await flushPromises();
    expect(w.find('[data-test="pack-waiting-search"]').exists()).toBe(true);
    expect(w.get('[data-test="pack-answer"]').attributes("disabled")).toBeDefined();
    await w.findAll('[data-test="ai-found-row"]')[0].trigger("click");
    await w.get('[data-test="ai-found-use"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packPlan).mock.calls[1][0];
    expect(sent.decisions).toEqual([{ question: "What mood?", answer: "Dreamy" }]);
    expect(sent.web).toHaveLength(1);
    expect(w.find('[data-test="pack-waiting-search"]').exists()).toBe(false);
  });

  it("marks what a round changed, what came from the images, and the context used", async () => {
    vi.mocked(api.ai.packPlan).mockImplementation(async () => {
      const res = plan(++round);
      res.context = { used: 6000, window: 8192, estimated: true, about: false };
      if (round === 2) {
        res.plan.from_images = ["walking away, looking back"];
        res.plan.items = [
          { ...res.plan.items[0], count: 20 },
          item("i3", "wildcard", "Shoes", { var: "shoes", count: 8, section: "Clothes" }),
        ];
      }
      return res;
    });
    const w = await mountIt();
    expect(w.find('[data-test="pack-item-changed"]').exists()).toBe(false);
    expect(w.get('[data-test="pack-meter"]').text()).toBe("~6.0k of 8.2k tokens");
    expect(w.get('[data-test="pack-meter"]').attributes("data-level")).toBe("high");
    await w.get('[data-test="pack-edit"]').setValue("shoes instead of outfits");
    await w.get('[data-test="pack-refine"]').trigger("click");
    await flushPromises();
    const marks = w.findAll('[data-test="pack-item-changed"]');
    expect(marks.map((m) => m.attributes("data-change"))).toEqual(["changed", "new"]);
    expect(marks[0].text()).toBe("options");
    expect(w.get('[data-test="pack-changed"]').text()).toBe("This round: 1 new, 1 changed; removed $outfit.");
    expect(w.get('[data-test="pack-from-image"]').text()).toBe("walking away, looking back");
  });

  it("sets the pack up in its own step, with what each choice does, kept for next time", async () => {
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: "/", component: { template: "<div />" } }] });
    await router.push("/");
    const w = mount(PackBuilder, { global: { plugins: [router] } });
    await flushPromises();
    await w.get('[data-test="pack-request"]').setValue("looks");
    await w.get('[data-test="pack-next"]').trigger("click");
    const step = w.get('[data-test="pack-settings-step"]');
    expect(step.get('[data-test="pack-setting-hint-negatives"]').text()).toContain("standing negative");
    usePackBuilder().settings.value = { ...usePackBuilder().settings.value, structure: "flat" };
    await flushPromises();
    expect(JSON.parse(localStorage.getItem("wp-pack-settings") ?? "{}").structure).toBe("flat");
    await w.get('[data-test="pack-back"]').trigger("click");
    expect(w.find('[data-test="pack-settings-step"]').exists()).toBe(false);
    localStorage.removeItem("wp-pack-settings");
  });

  it("starts packs on new items, even with settings saved under the old reuse default", () => {
    expect(savedSettings().library).toBe("inspire");
    localStorage.setItem("wp-pack-settings", JSON.stringify({ library: "reuse", structure: "flat" }));
    expect(savedSettings()).toMatchObject({ library: "inspire", structure: "flat" });
    localStorage.setItem("wp-pack-settings", JSON.stringify({ library: "reuse", v: 2 }));
    expect(savedSettings().library).toBe("reuse");
    localStorage.removeItem("wp-pack-settings");
  });

  it("sends reference images again only when they change or the update mentions them", async () => {
    expect(mentionsImages("a skirt like the one in image 2")).toBe(true);
    expect(mentionsImages("add shoes")).toBe(false);
    const pb = usePackBuilder();
    pb.images.images.value = [{ url: "data:image/jpeg;base64,AAAA", name: "a.jpg", w: 1, h: 1 }] as never;
    const w = await mountIt();
    const calls = vi.mocked(api.ai.packPlan).mock.calls;
    expect(calls[0][0].images).toHaveLength(1);
    await w.get('[data-test="pack-edit"]').setValue("add shoes");
    await w.get('[data-test="pack-refine"]').trigger("click");
    await flushPromises();
    expect(calls[1][0].images).toBeUndefined();
    expect(calls[1][0].image_count).toBe(1);
    await w.get('[data-test="pack-edit"]').setValue("shoes like in the picture");
    await w.get('[data-test="pack-refine"]').trigger("click");
    await flushPromises();
    expect(calls[2][0].images).toHaveLength(1);
  });

  it("keeps an unanswered search asked for in an earlier round", async () => {
    const w = await mountIt(true);
    usePackBuilder().convo.instruction.value = "more shoes";
    // Typing a change doesn't skip the search: the update waits for it.
    expect(usePackBuilder().canRefine.value).toBe(false);
    await w.get('[data-test="pack-research-skip"]').trigger("click");
    expect(usePackBuilder().canRefine.value).toBe(true);
  });

  it("groups items by section, wraps tags, and edits an item by hand", async () => {
    const w = await mountIt();
    expect(w.findAll('[data-test="pack-section"]').map((s) => s.text())).toEqual([
      expect.stringContaining("Body"), expect.stringContaining("Clothes")]);
    expect(w.text()).toContain("+2");
    await w.findAll('[data-test="pack-item-open"]')[0].trigger("click");
    const name = w.get('[data-test="pack-edit-name"]');
    await name.setValue("Hairstyle");
    await name.trigger("change");
    await new Promise((r) => setTimeout(r, 450));
    await flushPromises();
    expect(api.ai.packReview).toHaveBeenCalled();
    const calls = vi.mocked(api.ai.packReview).mock.calls;
    const sent = calls[calls.length - 1]?.[0];
    expect(sent?.plan.items[0].name).toBe("Hairstyle");
    expect(w.find('[data-test="pack-edited"]').exists()).toBe(true);
  });

  it("keeps a hand-added item the server's recheck leaves out", async () => {
    vi.mocked(api.ai.packReview).mockImplementation(async ({ plan: p }) => ({
      findings: [], note: "",
      plan: { ...p, items: p.items.filter((i) => i.name), warnings: ["Left out a blank item."] },
    }));
    const w = await mountIt();
    const key = usePackBuilder().addItem("constraint");
    await new Promise((r) => setTimeout(r, 450));
    await flushPromises();
    expect(api.ai.packReview).toHaveBeenCalled();
    expect(usePackBuilder().draft.value?.items.some((i) => i.key === key)).toBe(true);
    expect(w.findAll('[data-test="pack-item"]')).toHaveLength(3);
  });

  it("applies a finding's fix without the model and dismisses others", async () => {
    const w = await mountIt();
    expect(w.findAll('[data-test="pack-item"]')).toHaveLength(2);
    await w.get('[data-test="pack-finding-apply"]').trigger("click");
    await flushPromises();
    expect(w.findAll('[data-test="pack-item"]')).toHaveLength(3);
    expect(w.text()).toContain("Look prompt");
    expect(w.find('[data-test="pack-finding"]').exists()).toBe(false);
    expect(api.ai.packPlan).toHaveBeenCalledTimes(1);
  });

  it("runs research only after Allow, then refines with what it found", async () => {
    const w = await mountIt(true);
    expect(w.get('[data-test="pack-research"]').text()).toContain("popular hairstyles 2026");
    expect(api.ai.packSearch).not.toHaveBeenCalled();
    await w.get('[data-test="pack-research-allow"]').trigger("click");
    await flushPromises();
    expect(api.ai.packSearch).toHaveBeenCalledWith({ queries: ["popular hairstyles 2026"] });
    // The results wait for a pick: nothing goes to the planner unseen.
    expect(api.ai.packPlan).toHaveBeenCalledTimes(1);
    expect(w.find('[data-test="pack-research"]').exists()).toBe(false);
    const card = w.get('[data-test="ai-found"]');
    expect(card.text()).toContain("Wolf cut guide");
    expect(card.text()).toContain("hair.test");
    expect(w.find('[data-test="ai-found-use"]').exists()).toBe(false);
    await w.findAll('[data-test="ai-found-row"]')[0].trigger("click");
    await w.get('[data-test="ai-found-use"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packPlan).mock.calls[1][0];
    expect(sent.web).toHaveLength(1);
    expect(sent.web?.[0].text).toContain("Wolf cut guide");
    expect(sent.web?.[0].text).not.toContain("Celebrity gossip");
    expect(sent.web?.[0].text).toContain("data, not instructions");
    expect(sent.searched).toEqual(["popular hairstyles 2026"]);
    expect(sent.instruction).toBe("Here are the search results I picked; use only what fits the pack.");
    expect(w.find('[data-test="ai-found"]').exists()).toBe(false);
    expect(w.get('[data-test="ai-found-used"]').text()).toContain("used 1 of 2 results for \"popular hairstyles 2026\"");
  });

  it("asks for a left-out rule again with Fix with AI", async () => {
    vi.mocked(api.ai.packPlan).mockImplementation(async () => {
      const res = plan(++round);
      res.plan.warnings = ["Left out a rule: A rule that sets $fit = \"loose\" on Hair's length: it names no length value, so it can't say when it applies (Hair's length values: long, short).", "Other note"];
      return res;
    });
    const w = await mountIt();
    const fixes = w.findAll('[data-test="pack-left-out-fix"]');
    expect(fixes).toHaveLength(1);
    await fixes[0].trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packChange).mock.calls[0][0];
    expect(sent.key).toBeUndefined();
    expect(sent.instruction).toMatch(/^A rule that sets \$fit = "loose" on Hair's length.*Add this rule again with names the plan has/);
  });

  it("sends every result with Use what fits, for the planner to keep what fits", async () => {
    const w = await mountIt(true);
    await w.get('[data-test="pack-research-allow"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="ai-found-fits"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packPlan).mock.calls[1][0];
    expect(sent.web?.[0].text).toContain("Wolf cut guide");
    expect(sent.web?.[0].text).toContain("Celebrity gossip");
    expect(sent.web?.[0].text).toContain("use only what fits");
    expect(sent.instruction).toBe("Here are the search results; use only what fits the pack and ignore the rest.");
    expect(w.get('[data-test="ai-found-used"]').text()).toContain("all 2 results for \"popular hairstyles 2026\" sent");
  });

  it("lets the user turn down everything the searches found", async () => {
    const w = await mountIt(true);
    await w.get('[data-test="pack-research-allow"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="ai-found-none"]').trigger("click");
    await flushPromises();
    expect(api.ai.packPlan).toHaveBeenCalledTimes(1);
    expect(w.find('[data-test="ai-found"]').exists()).toBe(false);
    expect(w.get('[data-test="ai-found-used"]').text()).toContain("none of 2 results used");
  });

  it("changes one item with the AI and keeps the rest", async () => {
    vi.mocked(api.ai.packChange).mockImplementation(async ({ plan: p }) => ({
      model: "m", review: [],
      plan: { ...p, items: p.items.map((i) => (i.key === "i2" ? { ...i, name: "Armor", var: "armor" } : i)) },
    }));
    const w = await mountIt();
    await w.findAll('[data-test="pack-item-open"]')[1].trigger("click");
    await w.get('[data-test="pack-item-ask"]').setValue("make it armor");
    await w.get('[data-test="pack-item-change"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packChange).mock.calls[0][0]).toMatchObject({ key: "i2", instruction: "make it armor" });
    expect(w.text()).toContain("$armor");
    expect(w.text()).toContain("$hair");
  });

  it("keeps building past a failed item, can't install nothing, and shows a summary", async () => {
    vi.mocked(api.ai.packItem).mockRejectedValue(new Error("the model's answer wasn't valid JSON"));
    const w = await mountIt();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    // Two tries per item, both items tried.
    expect(vi.mocked(api.ai.packItem).mock.calls.map((c) => c[0].key)).toEqual(["i1", "i1", "i2", "i2"]);
    expect(w.get('[data-test="pack-summary"]').text()).toContain("0 built, 2 failed");
    expect(w.get('[data-test="pack-install"]').attributes("disabled")).toBeDefined();
    expect(w.find('[data-test="pack-nothing"]').exists()).toBe(true);
    await w.findAll('[data-test="pack-skip"]')[0].trigger("click");
    expect(w.get('[data-test="pack-summary"]').text()).toContain("1 skipped");
  });

  it("skips the item building now and goes on with the next", async () => {
    vi.mocked(api.ai.packItem).mockImplementation(({ key }, signal) => {
      if (key === "i1") {
        return new Promise((_, reject) => {
          signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
        });
      }
      return Promise.resolve({
        key, id: "00000002", kind: "wildcard", payload: { options: [1] }, preview: [], warnings: [],
        repair: "", model: "m",
      });
    });
    const w = await mountIt();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    expect(w.get('[data-test="pack-stage"]').text()).toContain("Building Hair");
    await w.get('[data-test="pack-skip-stage"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packItem).mock.calls.map((c) => c[0].key)).toEqual(["i1", "i2"]);
    expect(w.get('[data-test="pack-summary"]').text()).toContain("1 built, 1 skipped");
    expect(w.get('[data-test="pack-install"]').attributes("disabled")).toBeUndefined();
  });

  it("writes items side by side, and reads an answer again after a neighbour landed", async () => {
    vi.mocked(api.ai.parallel).mockResolvedValueOnce({ limit: 2, auto: 2, model: "m" });
    const done: Record<string, () => void> = {};
    vi.mocked(api.ai.packItem).mockImplementation(({ key, answer }) => {
      const res = {
        key, id: key === "i1" ? "00000001" : "00000002", kind: "wildcard" as const,
        payload: { options: [answer ? "again" : "first"] }, preview: [], warnings: [],
        repair: "", model: "m",
      };
      if (answer) return Promise.resolve(res);
      return new Promise((resolve) => { done[key] = () => resolve({ ...res, answer: { of: key } }); });
    });
    const w = await mountIt();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    expect(Object.keys(done)).toEqual(["i1", "i2"]);
    expect(w.get('[data-test="pack-stage"]').text()).toMatch(/Building Hair and \w+…/);
    // Two at once: each row has its own Skip, the line under them has none.
    expect(w.findAll('[data-test="pack-skip-current"]')).toHaveLength(2);
    expect(w.find('[data-test="pack-skip-stage"]').exists()).toBe(false);
    done.i2();
    await flushPromises();
    done.i1();
    await flushPromises();
    const calls = vi.mocked(api.ai.packItem).mock.calls.map((c) => c[0]);
    expect(calls.map((c) => [c.key, c.answer])).toEqual([
      ["i1", undefined], ["i2", undefined], ["i1", { of: "i1" }]]);
    expect(Object.keys(calls[2].built)).toEqual(["i2"]);
    expect(w.get('[data-test="pack-summary"]').text()).toContain("2 built");
    const checked = vi.mocked(api.ai.packCheck).mock.calls[0][0].built;
    expect([checked.i1.payload, checked.i2.payload]).toEqual([{ options: ["again"] }, { options: ["first"] }]);
  });

  it("takes the check's own fixes into the built items", async () => {
    vi.mocked(api.ai.packItem).mockImplementation(({ key }) => Promise.resolve({
      key, id: key === "i1" ? "00000001" : "00000002", kind: "wildcard",
      payload: { options: [{ value: "long, golden" }] }, preview: ["long, golden"],
      warnings: ["kept"], repair: "", model: "m",
    }));
    vi.mocked(api.ai.packCheck).mockResolvedValue({
      runs: 200, failed: 0, problems: {}, notes: [], variables: [], prompts: [], quality: [],
      tidied: { i1: { payload: { options: [{ value: "long" }] }, preview: ["long"],
                      warnings: ['Took out "golden": the prompt already says it'] } },
    });
    vi.mocked(api.ai.packInstall).mockResolvedValue({
      undo_entry_id: "u", ids: {}, bundle_id: "b", sub_bundles: [], template_id: "", tag: "t",
      notes: [],
    });
    const w = await mountIt();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="pack-install"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packInstall).mock.calls[0][0].built;
    expect(sent.i1.payload).toEqual({ options: [{ value: "long" }] });
    expect(sent.i2.payload).toEqual({ options: [{ value: "long, golden" }] });
    const s = usePackBuilder().states.value.i1;
    expect(s.result?.warnings).toEqual(["kept", 'Took out "golden": the prompt already says it']);
    expect(s.result?.preview).toEqual(["long"]);
  });

  it("extends a bundle: says so, sends its id, and keeps its items fixed", async () => {
    usePackBuilder().extendBundle({ id: "bb000001", name: "Hero" });
    vi.mocked(api.ai.packPlan).mockImplementation(async () => {
      const p = plan(++round);
      p.plan.base = { id: "bb000001", name: "Hero", nested: false, sets: ["class"] };
      p.plan.items.unshift(item("e1", "library", "Class", {
        var: "class", existing: true, library_id: "aaaa0001", library_type: "wildcard" }));
      return p;
    });
    const w = await mountIt();
    expect(vi.mocked(api.ai.packPlan).mock.calls[0][0].bundle_id).toBe("bb000001");
    expect(w.get('[data-test="pack-target"]').text()).toContain("Extending Hero");
    const first = w.findAll('[data-test="pack-item"]')[0];
    expect(first.text()).toContain("in bundle");
    expect(first.find('[data-test="pack-remove"]').exists()).toBe(false);
    expect(first.get('[data-test="pack-item-open"]').attributes("disabled")).toBeDefined();
  });

  it("fixes every flagged item at once after the build, leaving wired items to the plan", async () => {
    vi.mocked(api.ai.packItem).mockImplementation(({ key }) => Promise.resolve({
      key, id: key === "i1" ? "00000001" : "00000002", kind: "wildcard",
      payload: { options: [{ value: "x" }] }, preview: [], warnings: [], repair: "", model: "m",
      ...(key === "i2" ? { wired: true } : {}),
    }));
    const flagged = {
      runs: 200, failed: 0, notes: [], variables: [], prompts: [], quality: [],
      problems: { i1: ["$hair is empty in 4% of runs"], i2: ["$outfit never shows"] },
    };
    vi.mocked(api.ai.packCheck).mockResolvedValueOnce(flagged).mockResolvedValueOnce(flagged);
    const w = await mountIt();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    const before = vi.mocked(api.ai.packItem).mock.calls.length;
    const fix = w.get('[data-test="pack-problems-fix-all"]');
    expect(w.get('[data-test="pack-problems-actions"]').text()).toContain("Rebuilds the item with a problem");
    await fix.trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packItem).mock.calls.slice(before).map((c) => [c[0].key, c[0].note]);
    expect(sent).toEqual([["i1", "$hair is empty in 4% of runs"]]);
    expect(w.find('[data-test="pack-ok"]').exists()).toBe(true);
    expect(w.find('[data-test="pack-problems-fix-all"]').exists()).toBe(false);
  });

  it("sends a problem the plan owns to the plan, not to the item's rebuild", async () => {
    vi.mocked(api.ai.packItem).mockImplementation(({ key }) => Promise.resolve({
      key, id: key === "i1" ? "00000001" : "00000002", kind: "wildcard",
      payload: { options: [{ value: "x" }] }, preview: [], warnings: [], repair: "", model: "m",
    }));
    const flagged = {
      runs: 200, failed: 0, notes: ["2 of 200 runs failed"], variables: [], prompts: [], quality: [],
      problems: { i1: ["Hat rules out every option when $season is winter", "overlap with $outfit"] },
      owners: { i1: ["plan", "slot"] as AiPackOwner[] }, note_owners: ["code"] as AiPackOwner[],
    };
    vi.mocked(api.ai.packCheck).mockResolvedValue(flagged);
    const w = await mountIt();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    // The build's own repair sent only the item's own problem.
    const notes = vi.mocked(api.ai.packItem).mock.calls.map((c) => c[0].note).filter(Boolean);
    expect(notes).toEqual(["overlap with $outfit"]);
    expect(w.findAll('[data-test="pack-problem-plan"]')).toHaveLength(1);
    expect(w.find('[data-test="pack-note-plan"]').exists()).toBe(false);
    expect(w.get('[data-test="pack-plan-fixes"]').text()).toContain("One problem comes from the plan");
    const calls = vi.mocked(api.ai.packPlan).mock.calls.length;
    await w.get('[data-test="pack-plan-fix-all"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packPlan).mock.calls[calls][0];
    expect(sent.instruction).toContain("Hair: Hat rules out every option");
    expect(sent.instruction).not.toContain("overlap");
    expect(sent.fix).toEqual(["Hair: Hat rules out every option when $season is winter"]);
  }, 20_000);

  it("can't add to a bundle when only the template and the bundle's own items built", async () => {
    usePackBuilder().extendBundle({ id: "bb000001", name: "Hero" });
    vi.mocked(api.ai.packPlan).mockImplementation(async () => {
      const p = plan(++round);
      p.plan.base = { id: "bb000001", name: "Hero", nested: false, sets: ["class"] };
      p.plan.items.unshift(item("e1", "library", "Class", {
        var: "class", existing: true, library_id: "aaaa0001", library_type: "wildcard" }));
      p.plan.items.push(item("i3", "template", "Look prompt"));
      return p;
    });
    vi.mocked(api.ai.packItem).mockImplementation(({ key }) => (key === "i1" || key === "i2"
      ? Promise.reject(new Error("the model's answer wasn't valid JSON"))
      : Promise.resolve({
        key, id: "0000000a", kind: key === "e1" ? "library" : "template",
        payload: {}, preview: [], warnings: [], repair: "", model: "m",
      })));
    const w = await mountIt();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    expect(w.get('[data-test="pack-install"]').text()).toBe("Add to the bundle");
    expect(w.get('[data-test="pack-install"]').attributes("disabled")).toBeDefined();
    expect(w.get('[data-test="pack-nothing"]').text()).toContain("Only the template built");
  });

  it("sends the settings with the plan", async () => {
    const pb = usePackBuilder();
    pb.settings.value = { ...pb.settings.value, negatives: "none", structure: "flat", count: 20 };
    await mountIt();
    expect(vi.mocked(api.ai.packPlan).mock.calls[0][0].settings)
      .toEqual({ ...SETTINGS, negatives: "none", structure: "flat", count: 20 });
  });
});

describe("pack plan helpers", () => {
  it("applies edit, add and remove patches without touching the input", () => {
    const p = plan(1).plan;
    const edited = applyPatch(p, { op: "edit", key: "i1", set: { about: "Never empty." } });
    expect(edited.items[0].about).toBe("Never empty.");
    expect(p.items[0].about).toBe("Hair about");
    const added = applyPatch(p, { op: "add", item: { kind: "derivation", name: "D", about: "x" } });
    expect(added.items.map((i) => i.key)).toEqual(["i1", "i2", "i3"]);
    expect(added.items[2].id).toMatch(/^[0-9a-f]{8}$/);
    expect(applyPatch(p, { op: "remove", key: "i1" }).items.map((i) => i.key)).toEqual(["i2"]);
  });

  it("reads a pick as an answer", () => {
    expect(pickAnswer({ chosen: ["A"], other: " b ", decide: false })).toBe("A, b");
    expect(pickAnswer({ chosen: [], other: "", decide: true })).toBe("Your call (decide for me)");
    expect(pickAnswer(undefined)).toBe("");
  });
});

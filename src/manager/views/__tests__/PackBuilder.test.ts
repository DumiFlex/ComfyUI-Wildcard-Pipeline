import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
import PackBuilder from "../PackBuilder.vue";
import { api } from "../../api/client";
import { _resetAiConfigForTests } from "../../composables/useAiConfig";
import { _resetPackBuilderForTests, usePackBuilder } from "../../composables/usePackBuilder";
import { useToast } from "@/kit/useToast";
import type { AiConfig, AiPackItem, AiPackPlanResult } from "../../api/types";

const CONFIG = {
  enabled: true, provider: "ollama", base_url: "", model: "m", unload_after_s: 60, context_max: 16384, context_auto: false, model_size: "auto", model_size_auto: "small",
  key_set: false, key_from_env: false, keys_saved: [],
  presets: { ollama: { label: "Ollama", api: "ollama", local: true, needs_key: false, base_url: "" } },
} as unknown as AiConfig;

vi.mock("../../api/client", () => ({
  api: {
    ai: {
      config: vi.fn(), packPlan: vi.fn(), packItem: vi.fn(), packCheck: vi.fn(), packInstall: vi.fn(),
      packReview: vi.fn(), packChange: vi.fn(), packSearch: vi.fn(), packRecommend: vi.fn(),
      vision: vi.fn().mockResolvedValue({ vision: true, model: "m" }),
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

const PLAN: AiPackPlanResult = {
  model: "m", answer: {}, review: [],
  plan: {
    title: "Seasons", summary: "Outfits by season.", rating: "safe", warnings: [],
    style: "tags", model: "", anchor: "season",
    questions: [{ header: "Size", question: "How many?", multi: false, choices: ["Few", "Many"] }],
    assumptions: ["Daytime only"], research: [], decisions: [], sections: [],
    settings: { library: "inspire", negatives: "auto", structure: "sections", style: "auto", rating: "auto", count: 12, model: "any", youth_negative: "on", planner: "graph", drafts: "auto", thinking: "chat", canvas: "standalone" },
    inputs: [],
    items: [
      item("i1", "template", "Scene"),
      item("i2", "constraint", "Season → Outfit", { source: "season", target: "outfit" }),
      item("i3", "wildcard", "Season", { var: "season", count: 4, tags: ["cold"] }),
      item("i4", "wildcard", "Outfit", { var: "outfit", count: 4 }),
    ],
  },
};

describe("PackBuilder", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    _resetAiConfigForTests();
    _resetPackBuilderForTests();
    vi.mocked(api.ai.config).mockResolvedValue(CONFIG);
    vi.mocked(api.ai.packPlan).mockReset().mockImplementation(async () => structuredClone(PLAN));
    vi.mocked(api.ai.packItem).mockReset().mockImplementation(async ({ key, note }) => ({
      key, id: `id00000${key.slice(1)}`, kind: "wildcard",
      payload: key === "i1" ? { template_string: "x" } : { options: [1, 2], rules: [] },
      preview: [`built ${key}${note ? ` (${note})` : ""}`], warnings: [], repair: "", model: "m",
    }));
    vi.mocked(api.ai.packCheck).mockReset()
      .mockResolvedValueOnce({
        runs: 200, failed: 0, problems: { i2: ["never applied"] }, notes: [], variables: [], prompts: [], quality: [],
      })
      .mockResolvedValue({
        runs: 200, failed: 0, problems: {}, notes: [],
        variables: [{ var: "season", distinct: 2, top: [{ value: "winter", share: 0.5 }] }],
        prompts: [{ seed: 1, text: "winter day, parka", negative: "" }],
        quality: [],
      });
    vi.mocked(api.ai.packInstall).mockReset().mockResolvedValue({
      undo_entry_id: "u1", ids: {}, bundle_id: "b0000001", sub_bundles: [], template_id: "t0000001", tag: "seasons",
      notes: ["Add a WP Context node and load the bundle."],
    });
    vi.mocked(api.importExport.undo).mockReset().mockResolvedValue({ ok: true });
  });

  async function mountIt() {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/", component: { template: "<div />" } },
        { path: "/bundles/:id/edit", name: "bundles-edit", component: { template: "<div />" } },
        { path: "/templates/:id/edit", name: "templates-edit", component: { template: "<div />" } },
        { path: "/settings/:section?", name: "settings", component: { template: "<div />" } },
      ],
    });
    await router.push("/");
    const w = mount(PackBuilder, { global: { plugins: [router] } });
    await flushPromises();
    return { w, router };
  }

  it("comes back on the Settings step while the first plan is still asked", async () => {
    let finish: (r: AiPackPlanResult) => void = () => {};
    vi.mocked(api.ai.packPlan).mockReset().mockImplementation(() => new Promise((res) => { finish = res; }));
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    expect(w.find('[data-test="pack-working"]').exists()).toBe(true);
    w.unmount();
    expect(usePackBuilder().onPage.value).toBe(false);
    // Back on the page: the planner is still working, so the Settings step
    // and its working line show, not the Describe box.
    const again = await mountIt();
    expect(usePackBuilder().onPage.value).toBe(true);
    expect(again.w.find('[data-test="pack-working"]').exists()).toBe(true);
    expect(again.w.find('[data-test="pack-request"]').exists()).toBe(false);
    finish(structuredClone(PLAN));
    await flushPromises();
    expect(again.w.text()).toContain("Seasons");
  });

  it("says so when the plan or the build ends while the page is closed", async () => {
    let finish: (r: AiPackPlanResult) => void = () => {};
    vi.mocked(api.ai.packPlan).mockReset().mockImplementation(() => new Promise((res) => { finish = res; }));
    useToast().toasts.value = [];
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    w.unmount();
    finish(structuredClone(PLAN));
    await flushPromises();
    expect(useToast().toasts.value.map((t) => t.summary)).toEqual(["Pack plan ready: Seasons"]);
    expect(useToast().toasts.value[0]?.action?.label).toBe("Open");
    // The build, with the page open: nothing; closed: one notice in place of the old one.
    const again = await mountIt();
    useToast().toasts.value = [];
    await again.w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    expect(useToast().toasts.value).toHaveLength(0);
    again.w.unmount();
    await usePackBuilder().rebuild("i4");
    expect(useToast().toasts.value.map((t) => t.summary)).toEqual(["Pack items rebuilt"]);
  });

  it("Start over clears the Settings step", async () => {
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    expect(usePackBuilder().settingUp.value).toBe(true);
    usePackBuilder().reset();
    expect(usePackBuilder().settingUp.value).toBe(false);
  });

  it("doesn't send a problem again when a rebuild brought it back unchanged", async () => {
    vi.mocked(api.ai.packCheck).mockReset().mockResolvedValue({
      runs: 200, failed: 0, problems: { i2: ["never applied"] }, notes: [], variables: [],
      prompts: [], quality: [],
    });
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    const repairs = vi.mocked(api.ai.packItem).mock.calls.filter((c) => c[0].note === "never applied");
    expect(repairs).toHaveLength(1);
    // The first check and the one after the single repair.
    expect(api.ai.packCheck).toHaveBeenCalledTimes(2);
  });

  it("recommends settings on the Settings step and takes them on Use recommended", async () => {
    vi.mocked(api.ai.packRecommend).mockReset().mockResolvedValue({
      settings: { style: "sentences", negatives: "none", planner: "graph" },
      reasons: { style: "Flux reads natural phrases", negatives: "Flux ignores the negative prompt" },
    });
    const { w } = await mountIt();
    usePackBuilder().suggested.value = { negatives: "none" };
    await w.get('[data-test="pack-request"]').setValue("flux portraits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await flushPromises();
    expect(api.ai.packRecommend).toHaveBeenCalledWith({ request: "flux portraits", suggested: { negatives: "none" } });
    // Only what differs from the current settings is listed (planner is graph already).
    expect(w.findAll('[data-test^="pack-recommended-"]').map((x) => x.attributes("data-test")))
      .toEqual(["pack-recommended-style", "pack-recommended-negatives"]);
    expect(w.get('[data-test="pack-recommended-style"]').text()).toBe("Written as: Natural phrases · Flux reads natural phrases");
    expect(usePackBuilder().settings.value.style).toBe("auto");
    await w.get('[data-test="pack-use-recommended"]').trigger("click");
    await flushPromises();
    expect(usePackBuilder().settings.value).toMatchObject({ style: "sentences", negatives: "none" });
    expect(w.find('[data-test="pack-use-recommended"]').exists()).toBe(false);
    expect(w.get('[data-test="pack-recommended-same"]').text()).toContain("already fit");
    expect(api.ai.packPlan).not.toHaveBeenCalled();
  });

  it("plans, refines with answers, builds in order, repairs, installs", async () => {
    const { w, router } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls[0][0]).toEqual({
      instruction: "season outfits", settings: PLAN.plan.settings });
    expect(w.findAll('[data-test="pack-item"]')).toHaveLength(4);

    await w.findAll('[data-test="pack-choice"]')[1].trigger("click");
    await w.findAll('[data-test="pack-remove"]')[0].trigger("click"); // drop the template
    await w.get('[data-test="pack-refine"]').trigger("click");
    await flushPromises();
    const refine = vi.mocked(api.ai.packPlan).mock.calls[1][0];
    expect(refine.instruction).toBe("I answered your questions.");
    expect(refine.decisions).toEqual([{ question: "How many?", answer: "Many" }]);
    expect(refine.history?.[0].note).toBe("they removed Scene");
    // The plan as the user sees it goes along, minus the removed template.
    expect(refine.previous?.items.map((i) => i.key)).toEqual(["i2", "i3", "i4"]);

    await w.findAll('[data-test="pack-remove"]')[0].trigger("click"); // drop the template again
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    const calls = vi.mocked(api.ai.packItem).mock.calls.map((c) => [c[0].key, c[0].note ?? ""]);
    // Wildcards first, then the constraint; a repair rebuilds the constraint with its problem.
    expect(calls).toEqual([["i3", ""], ["i4", ""], ["i2", ""], ["i2", "never applied"]]);
    expect(vi.mocked(api.ai.packItem).mock.calls[2][0].plan.items.map((i) => i.key))
      .toEqual(["i2", "i3", "i4"]);
    expect(w.findAll('[data-test="pack-built"]')).toHaveLength(3);
    expect(w.text()).toContain("fixed: never applied");
    expect(w.find('[data-test="pack-ok"]').exists()).toBe(true);
    expect(w.get('[data-test="pack-prompt"]').text()).toContain("winter day, parka");

    await w.get('[data-test="pack-install"]').trigger("click");
    await flushPromises();
    expect(api.ai.packInstall).toHaveBeenCalledTimes(1);
    expect(w.text()).toContain("#seasons");
    await w.get('[data-test="pack-open-bundle"]').trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.fullPath).toBe("/bundles/b0000001/edit");
    await w.get('[data-test="pack-undo"]').trigger("click");
    await flushPromises();
    expect(api.importExport.undo).toHaveBeenCalledWith("u1");
    expect(w.find('[data-test="pack-install"]').exists()).toBe(true);
  });

  it("says when the assistant is off", async () => {
    vi.mocked(api.ai.config).mockResolvedValue({ ...CONFIG, enabled: false });
    const { w } = await mountIt();
    expect(w.find('[data-test="pack-off"]').exists()).toBe(true);
  });

  it("plans from a sample prompt, reviews the plan and sends the findings back", async () => {
    vi.mocked(api.ai.packPlan).mockResolvedValue({
      ...PLAN,
      plan: { ...PLAN.plan, model: "pony", items: [
        ...PLAN.plan.items, item("i5", "library", "Hair", { var: "hair", library_id: "aaaa0001" })] },
      review: [{ id: "r1", key: "i2", level: "fix", text: "keys on #rain, which neither lists" }],
    });
    vi.mocked(api.ai.packReview).mockReset().mockResolvedValue({
      findings: [{ id: "r1", key: "i2", level: "fix", text: "keys on #rain, which neither lists" },
        { id: "m1", key: "", level: "tip", text: "Add a mood", by: "model" }],
      note: "", plan: PLAN.plan,
    });
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("more like this");
    await w.get('[data-test="pack-sample-toggle"]').trigger("click");
    await w.get('[data-test="pack-sample"]').setValue("1girl, red hair, beach");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls[0][0]).toEqual({
      instruction: "more like this", sample: "1girl, red hair, beach", settings: PLAN.plan.settings });
    expect(w.findAll('[data-test="pack-shape"] span').map((c) => c.text())).toEqual(
      ["Written as Danbooru-style tags", "For pony", "Everything follows $season"]);
    expect(w.text()).toContain("yours");
    expect(w.get('[data-test="pack-finding"]').text()).toContain("Season → Outfit: keys on #rain");

    await w.get('[data-test="pack-review-ai"]').trigger("click");
    await flushPromises();
    expect(w.findAll('[data-test="pack-finding"]')).toHaveLength(2);
    expect(w.text()).toContain("Add a mood · AI review");

    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    const refine = vi.mocked(api.ai.packPlan).mock.calls[1][0];
    expect(refine.instruction).toBe(
      "Revise the plan to fix ALL of these, one by one:\n"
      + "1. Season → Outfit (constraint): keys on #rain, which neither lists.\n2. Add a mood.\n"
      + "Where one asks for a new item (a constraint, a derivation, a wildcard), add it to the "
      + "plan; where one asks to change an item, change that item's fields.");
    expect(refine.sample).toBe("1girl, red hair, beach");
    // An AI finding was in the batch: the AI review runs again on the new plan.
    const reviews = vi.mocked(api.ai.packReview).mock.calls;
    expect(reviews[reviews.length - 1][0]).toMatchObject({ ai: true, recheck: ["Add a mood"] });
    // Both came back as they were: marked, and the next Fix all says so.
    expect(w.findAll('[data-test="pack-finding-unfixed"]')).toHaveLength(2);
    expect(w.text()).toContain("The AI couldn't fix 2 last time");
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls[2][0].instruction).toContain(
      "The last revision left these exactly as they were");
    // Left as they were a second time: stuck, and Fix all stops sending them.
    expect(w.findAll('[data-test="pack-finding-stuck"]')).toHaveLength(2);
    expect(w.findAll('[data-test="pack-finding-unfixed"]')).toHaveLength(0);
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls).toHaveLength(3);
    // Ticked on purpose, one goes once more.
    await w.findAll('[data-test="pack-finding"] [role="checkbox"]')[0].trigger("click");
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls).toHaveLength(4);
  });

  it("says why a Fix all sent nothing while the web search card is open, and marks nothing", async () => {
    // Seen on the first browser walk (2026-10-21): the planner asked to
    // search, Fix all made no call, and the finding was marked "left
    // unchanged" then "couldn't change this" with Build disabled.
    vi.mocked(api.ai.packPlan).mockResolvedValue({
      ...PLAN,
      plan: { ...PLAN.plan, research: ["beach outfit tags"] },
      review: [{ id: "r1", key: "", level: "fix", text: "The request names clothes, and the plan says it nowhere", type: "request_gap" }],
    });
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("beach clothes");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    expect(w.find('[data-test="pack-research-skip"]').exists()).toBe(true);
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls).toHaveLength(1);
    expect(w.get('[data-test="pack-notice"]').text()).toContain("Answer the web search first");
    expect(w.findAll('[data-test="pack-finding-unfixed"]')).toHaveLength(0);
    expect(w.findAll('[data-test="pack-finding-stuck"]')).toHaveLength(0);
    // Skipping the search frees the plan: the next Fix all goes out.
    vi.mocked(api.ai.packPlan).mockResolvedValue({ ...PLAN, plan: { ...PLAN.plan, research: [] } });
    await w.get('[data-test="pack-research-skip"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    expect(w.find('[data-test="pack-notice"]').exists()).toBe(false);
    const sent = vi.mocked(api.ai.packPlan).mock.calls.map((c) => c[0].instruction);
    expect(sent.some((t) => t.startsWith("Revise the plan to fix ALL of these"))).toBe(true);
  });

  it("sends a long list of findings in rounds under the length cap and keeps the typed text on an error", async () => {
    const many = Array.from({ length: 12 }, (_, n) => ({
      id: `r${n}`, key: "", level: "fix" as const, text: `Problem ${n} ${"x".repeat(240)}` }));
    vi.mocked(api.ai.packPlan).mockResolvedValue({ ...PLAN, review: many });
    vi.mocked(api.ai.packReview).mockReset().mockResolvedValue({ findings: many, note: "", plan: PLAN.plan });
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    const sent = vi.mocked(api.ai.packPlan).mock.calls.slice(1).map((c) => c[0].instruction ?? "");
    expect(sent.length).toBeGreaterThan(1);
    for (const text of sent) expect(text.length).toBeLessThanOrEqual(2000);
    expect(sent.join("\n")).toContain("Problem 11");

    vi.mocked(api.ai.packPlan).mockRejectedValue(new Error("down"));
    await w.get('[data-test="pack-edit"]').setValue("warmer colours");
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    expect((w.get('[data-test="pack-edit"]').element as HTMLTextAreaElement).value)
      .toBe("warmer colours");
  });

  it("applies the findings that carry a fix without asking the model", async () => {
    vi.mocked(api.ai.packPlan).mockResolvedValue({
      ...PLAN,
      review: [{ id: "r9", key: "i4", level: "fix", text: "Outfit needs more options",
        patch: { op: "edit", key: "i4", set: { count: 8 } } }],
    });
    vi.mocked(api.ai.packReview).mockReset().mockResolvedValue({ findings: [], note: "", plan: PLAN.plan });
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="pack-fix"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(api.ai.packPlan).mock.calls).toHaveLength(1);
    expect(w.find('[data-test="pack-finding"]').exists()).toBe(false);
  });

  it("retries a failed item with the error and rebuilds one that doesn't fit", async () => {
    vi.mocked(api.ai.packItem).mockReset().mockImplementation(async ({ key, note }) => {
      if (key === "i3" && !note) throw new Error("no usable options");
      return {
        key, id: `id00000${key.slice(1)}`, kind: "wildcard", payload: { options: [1], rules: [] },
        preview: [], warnings: [], model: "m",
        repair: key === "i4" && !note ? "$outfit has no option \"parka\"" : "",
      };
    });
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    const calls = vi.mocked(api.ai.packItem).mock.calls.map((c) => [c[0].key, c[0].note ?? ""]);
    expect(calls.slice(0, 4)).toEqual([
      ["i3", ""], ["i3", "your last answer failed: no usable options"],
      ["i4", ""], ["i4", "$outfit has no option \"parka\""],
    ]);
  });

  it("gives a rebuilt slot one fill when it still misses a value", async () => {
    vi.mocked(api.ai.packItem).mockReset().mockImplementation(async ({ key, note }) => {
      const rebuilt = key === "i4" && note === "it repeats words";
      return {
        key, id: `id00000${key.slice(1)}`, kind: "wildcard", payload: { options: [1], rules: [] },
        preview: [], warnings: [], model: "m",
        repair: key === "i4" && !note ? "it repeats words"
          : rebuilt ? "No option is summer on season" : "",
        fill: rebuilt,
      };
    });
    const { w } = await mountIt();
    await w.get('[data-test="pack-request"]').setValue("season outfits");
    await w.get('[data-test="pack-next"]').trigger("click");
    await w.get('[data-test="pack-plan"]').trigger("click");
    await flushPromises();
    await w.get('[data-test="pack-build"]').trigger("click");
    await flushPromises();
    const calls = vi.mocked(api.ai.packItem).mock.calls
      .filter((c) => c[0].key === "i4").map((c) => c[0].note ?? "");
    expect(calls).toEqual(["", "it repeats words", "No option is summer on season"]);
  });
});

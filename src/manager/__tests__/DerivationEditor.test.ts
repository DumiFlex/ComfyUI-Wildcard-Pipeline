import { mount, flushPromises } from "@vue/test-utils";
import { setActivePinia, createPinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";
vi.mock("../api/client", () => ({
  api: {
    modules: {
      create: vi.fn(),
      get: vi.fn(),
      update: vi.fn(),
      list: vi.fn().mockResolvedValue({ items: [], total: 0 }),
    },
    categories: { list: vi.fn().mockResolvedValue({ items: [] }) },
  },
}));

import { api } from "../api/client";
import DerivationEditor from "../views/DerivationEditor.vue";
import type { DerivationRule } from "../api/types";

const apiMod = api.modules as unknown as Record<string, ReturnType<typeof vi.fn>>;
const apiCat = api.categories as unknown as Record<string, ReturnType<typeof vi.fn>>;

beforeEach(() => {
  setActivePinia(createPinia());
  Object.values(apiMod).forEach((fn) => fn.mockReset());
  apiMod.list.mockResolvedValue({ items: [], total: 0 });
  apiCat.list.mockResolvedValue({ items: [] });
});
afterEach(() => {
  vi.clearAllMocks();
});

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: { template: "<div/>" } },
      { path: "/derivations", component: { template: "<div/>" } },
    ],
  });
}

describe("DerivationEditor.vue", () => {
  it("renders 'New derivation' heading when no id", async () => {
    const wrap = mount(DerivationEditor, {
      global: { plugins: [makeRouter()] },
    });
    await flushPromises();
    expect(wrap.text()).toContain("New derivation");
    expect(wrap.text()).toContain("Each rule runs independently");
  });

  it("adds a ready-made rule from the Examples menu", async () => {
    const wrap = mount(DerivationEditor, {
      global: { plugins: [makeRouter()] },
      attachTo: document.body,
    });
    await flushPromises();
    await wrap.find('[data-test="drv-examples"]').trigger("click");
    await flushPromises();
    const item = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
      .find((el) => el.textContent?.includes("Count the frames"));
    item?.click();
    await flushPromises();
    const { rules } = wrap.vm as unknown as { rules: DerivationRule[] };
    expect(rules).toHaveLength(1);
    expect(rules[0]?.branches[0]?.action).toEqual({
      target_var: "count", mode: "replace", value: "{= $count + 1}", keep: true,
    });
    // It opens, so its contents show without two more clicks.
    expect(wrap.find('[data-test="toggle-rule-0"]').attributes("aria-expanded")).toBe("true");
    expect(wrap.find('[data-test="toggle-branch-0-0"]').attributes("aria-expanded")).toBe("true");
    wrap.unmount();
  });

  it("starts with no rules and shows the empty-state card", async () => {
    const wrap = mount(DerivationEditor, {
      global: { plugins: [makeRouter()] },
    });
    await flushPromises();
    expect(wrap.find('[data-test="rules-empty"]').exists()).toBe(true);
    const vm = wrap.vm as unknown as { rules: DerivationRule[] };
    expect(vm.rules).toEqual([]);
  });

  it("Add rule increments the rules length", async () => {
    const wrap = mount(DerivationEditor, {
      global: { plugins: [makeRouter()] },
    });
    await flushPromises();
    const vm = wrap.vm as unknown as { rules: DerivationRule[] };
    expect(vm.rules.length).toBe(0);
    await wrap.find('[data-test="add-rule"]').trigger("click");
    await flushPromises();
    expect(vm.rules.length).toBe(1);
    expect(vm.rules[0].branches.length).toBe(1);
    expect(vm.rules[0].else).toBeUndefined();
  });

  it("save calls api.modules.create with type 'derivation' and rules payload", async () => {
    apiMod.create.mockResolvedValue({
      id: "dv_a", type: "derivation", name: "D1",
      description: "", category_id: null, tags: [], is_favorite: false,
      payload: { rules: [] }, version: 1, created_at: "", updated_at: "",
    });
    const wrap = mount(DerivationEditor, {
      global: { plugins: [makeRouter()] },
    });
    await flushPromises();
    const nameInput = wrap.find('[data-test="identity-name"]');
    await nameInput.setValue("D1");
    await wrap.find('[data-test="add-rule"]').trigger("click");
    await flushPromises();
    const saveBtn = wrap.find('[data-test="save-btn"]');
    await saveBtn.trigger("click");
    await flushPromises();
    expect(apiMod.create).toHaveBeenCalledTimes(1);
    expect(apiMod.create).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "derivation",
        name: "D1",
        payload: expect.objectContaining({
          rules: expect.arrayContaining([
            expect.objectContaining({ branches: expect.any(Array) }),
          ]),
        }),
      }),
    );
  });

  it("loads existing derivation payload when id is given", async () => {
    apiMod.get.mockResolvedValue({
      id: "dv_a",
      type: "derivation",
      name: "Wet weather",
      description: "", category_id: null, tags: [],
      is_favorite: false,
      payload: {
        rules: [
          {
            id: "r1",
            branches: [
              {
                condition: { var: "weather", op: "equals", value: "rain" },
                action: { target_var: "outfit", mode: "replace", value: "raincoat" },
              },
            ],
          },
        ],
      },
      version: 1, created_at: "", updated_at: "",
    });
    const wrap = mount(DerivationEditor, {
      props: { id: "dv_a" },
      global: { plugins: [makeRouter()] },
    });
    await flushPromises();
    expect(wrap.text()).toContain("Edit derivation");
    expect(apiMod.get).toHaveBeenCalledWith("dv_a");
    const vm = wrap.vm as unknown as { rules: DerivationRule[] };
    expect(vm.rules.length).toBe(1);
    expect(vm.rules[0].branches[0].action.target_var).toBe("outfit");
  });

  it("keeps presence ops and AND / OR groups when loading a derivation", async () => {
    // Loading used to coerce every op outside equals/not_equals/contains/
    // matches to `equals`, so reopening a rule silently rewrote `exists`.
    const group = {
      match: "any",
      conditions: [
        { var: "hat", op: "exists", value: "" },
        { match: "all", conditions: [
          { var: "time", op: "is_empty", value: "" },
          { var: "mood", op: "equals", value: "calm" },
        ] },
      ],
    };
    apiMod.get.mockResolvedValue({
      id: "dv_b", type: "derivation", name: "Grouped",
      description: "", category_id: null, tags: [], is_favorite: false,
      payload: { rules: [
        { id: "r1", branches: [
          { condition: { var: "hat", op: "is_set", value: "" },
            action: { target_var: "a", mode: "replace", value: "1" } },
          { condition: group, action: { target_var: "b", mode: "replace", value: "2" } },
        ] },
      ] },
      version: 1, created_at: "", updated_at: "",
    });
    const wrap = mount(DerivationEditor, {
      props: { id: "dv_b" },
      global: { plugins: [makeRouter()] },
    });
    await flushPromises();
    const vm = wrap.vm as unknown as { rules: DerivationRule[] };
    expect(vm.rules[0].branches[0].condition).toEqual({ var: "hat", op: "is_set", value: "" });
    expect(vm.rules[0].branches[1].condition).toEqual(group);
  });
});

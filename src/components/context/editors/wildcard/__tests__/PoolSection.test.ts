import { mount as vtuMount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import PoolSection from "../sections/PoolSection.vue";
import Combobox from "@/kit/Combobox.vue";
import type { VarProducerLike } from "@/manager/components/RefChip.vue";
import type { Component } from "vue";

/**
 * The tag-pill grid ships COLLAPSED (a well-tagged wildcard's 40-odd pills
 * pushed the option list off screen). Every test below is about the pills
 * themselves, so this local `mount` opens the pool via the component's
 * `defaultOpen` prop rather than making each case drive a click first.
 *
 * The collapse behaviour itself is covered in "PoolSection collapse", which
 * mounts through `vtuMount` to see the real default.
 */
const mount = ((component: unknown, options: Record<string, unknown> = {}) => {
  const opts = {
    ...options,
    props: { ...((options.props as Record<string, unknown>) ?? {}), defaultOpen: true },
  };
  return (vtuMount as unknown as (c: unknown, o: unknown) => ReturnType<typeof vtuMount>)(
    component,
    opts,
  );
}) as unknown as typeof vtuMount;
import type { ModuleEntry } from "@/widgets/_shared";

const module = {
  payload: {
    options: [
      { id: "a", value: "cat", weight: 1, sub_categories: ["feline", "warm"] },
      { id: "b", value: "wolf", weight: 1, sub_categories: ["canine", "cold"] },
    ],
    sub_categories: ["feline", "canine", "warm", "cold"],
    tag_groups: { family: ["feline", "canine"], temp: ["warm", "cold"] },
  },
  instance: {},
} as unknown as ModuleEntry;

function makeModule(overrides: Partial<ModuleEntry> = {}): ModuleEntry {
  return {
    id: "ab12cd34",
    type: "wildcard",
    enabled: true,
    meta: { name: "outfit" },
    entries: [],
    payload: {
      var_binding: "outfit",
      sub_categories: ["feline", "canine", "warm", "cold"],
      tag_groups: { family: ["feline", "canine"], temp: ["warm", "cold"] },
      options: [
        { id: "a", value: "cat", weight: 1, sub_categories: ["feline", "warm"] },
        { id: "b", value: "wolf", weight: 1, sub_categories: ["canine", "cold"] },
        { id: "c", value: "owl", weight: 1, sub_categories: ["warm"] },
      ],
    },
    instance: {},
    ...overrides,
  } as unknown as ModuleEntry;
}

function lastPatch(w: ReturnType<typeof mount>): Partial<ModuleEntry> {
  const updates = w.emitted("update")!;
  return updates[updates.length - 1][0] as Partial<ModuleEntry>;
}

describe("PoolSection pick-count (SP2a)", () => {
  it("min stepper emits a pick_min update", async () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    const min = w.get('[data-test="pool-pick-min"]');
    (min.element as HTMLInputElement).value = "2";
    await min.trigger("input");
    expect(lastPatch(w).instance?.pick_min).toBe(2);
  });

  it("max stepper emits a pick_max update", async () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    const max = w.get('[data-test="pool-pick-max"]');
    (max.element as HTMLInputElement).value = "3";
    await max.trigger("input");
    expect(lastPatch(w).instance?.pick_max).toBe(3);
  });

  it("'Allow repeats' toggle hides for single-pick, shows for multi + emits pick_independent (SP2c)", async () => {
    // Single-pick (default 1..1): toggle irrelevant → hidden.
    const single = mount(PoolSection, { props: { module: makeModule() } });
    expect(single.find('[data-test="pool-allow-repeats"]').exists()).toBe(false);
    // Multi-pick (1..3): toggle shows; checking it emits pick_independent=true.
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { pick_min: 1, pick_max: 3 } } as Partial<ModuleEntry>) },
    });
    const toggle = w.find('[data-test="pool-allow-repeats"]');
    expect(toggle.exists()).toBe(true);
    await toggle.find(".wp-check").trigger("click"); // shared Checkbox toggles on box-click
    expect(lastPatch(w).instance?.pick_independent).toBe(true);
  });

  it("clamps max UP to min when min is set above max (SP2a — no inverted range)", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { pick_min: 1, pick_max: 2 } } as Partial<ModuleEntry>) },
    });
    const min = w.get('[data-test="pool-pick-min"]');
    (min.element as HTMLInputElement).value = "5";
    await min.trigger("input");
    const inst = lastPatch(w).instance;
    expect(inst?.pick_min).toBe(5);
    expect(inst?.pick_max).toBe(5);
  });

  it("clamps min DOWN to max when max is set below min (SP2a — no inverted range)", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { pick_min: 3, pick_max: 4 } } as Partial<ModuleEntry>) },
    });
    const max = w.get('[data-test="pool-pick-max"]');
    (max.element as HTMLInputElement).value = "1";
    await max.trigger("input");
    const inst = lastPatch(w).instance;
    expect(inst?.pick_max).toBe(1);
    expect(inst?.pick_min).toBe(1);
  });

  it("min up-arrow button bumps pick_min by 1 (SP2a)", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { pick_min: 1, pick_max: 3 } } as Partial<ModuleEntry>) },
    });
    await w.get('[data-test="pool-pick-min-up"]').trigger("click");
    expect(lastPatch(w).instance?.pick_min).toBe(2);
  });

  it("enabled count excludes the null option in multi-pick (SP2a)", () => {
    const m = {
      id: "x", type: "wildcard", enabled: true, meta: { name: "w" }, entries: [],
      payload: {
        var_binding: "w", sub_categories: [], tag_groups: {},
        options: [
          { id: "a", value: "cat", weight: 1, sub_categories: [] },
          { id: "n", value: "", weight: 1, is_null: true, sub_categories: [] },
        ],
      },
      instance: { pick_min: 1, pick_max: 3 },
    } as unknown as ModuleEntry;
    const w = mount(PoolSection, { props: { module: m } });
    // Only "a" counts — null is dropped from the multi pool (was wrongly 2 of 2).
    expect(w.find('[data-test="pool-summary"]').text()).toMatch(/1\s*of\s*2/);
  });

  it("separator input appears only when max > 1", () => {
    const single = mount(PoolSection, { props: { module: makeModule() } });
    expect(single.find('[data-test="pool-pick-sep"]').exists()).toBe(false);
    const multi = mount(PoolSection, {
      props: { module: makeModule({ instance: { pick_min: 1, pick_max: 3 } } as Partial<ModuleEntry>) },
    });
    expect(multi.find('[data-test="pool-pick-sep"]').exists()).toBe(true);
  });

  it("disables exclude_null when multi-pick is active", () => {
    const m = {
      id: "x", type: "wildcard", enabled: true, meta: { name: "w" }, entries: [],
      payload: {
        var_binding: "w", sub_categories: [], tag_groups: {},
        options: [
          { id: "a", value: "cat", weight: 1, sub_categories: [] },
          { id: "n", value: "", weight: 1, is_null: true, sub_categories: [] },
        ],
      },
      instance: { pick_min: 0, pick_max: 2 },
    } as unknown as ModuleEntry;
    const w = mount(PoolSection, { props: { module: m } });
    // Inline wp-check span; locked state surfaces as aria-disabled.
    const cb = w.get('[data-test="pool-exclude-null"] .wp-check');
    expect(cb.attributes("aria-disabled")).toBe("true");
  });

  it("pool summary surfaces the pick range when multi-pick (SP2a)", () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { pick_min: 1, pick_max: 3 } } as Partial<ModuleEntry>) },
    });
    const picks = w.find('[data-test="pool-summary-picks"]');
    expect(picks.exists()).toBe(true);
    expect(picks.text()).toBe("1–3");
  });

  it("pool summary omits the pick range in single-pick mode", () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    expect(w.find('[data-test="pool-summary-picks"]').exists()).toBe(false);
  });
});

describe("PoolSection collapse", () => {
  it("starts COLLAPSED, and the chevron opens the pill grid", async () => {
    // A richly tagged wildcard shows 40-odd pills, pushing the option list —
    // the thing the user came to edit — most of a screen down. Uses the real
    // default, so mounts through vtuMount rather than the local helper.
    const w = vtuMount(PoolSection, { props: { module } });
    expect(w.find('[data-test="cat-chip-feline"]').exists()).toBe(false);
    await w.get('[data-test="pool-collapse"]').trigger("click");
    expect(w.find('[data-test="cat-chip-feline"]').exists()).toBe(true);
    await w.get('[data-test="pool-collapse"]').trigger("click");
    expect(w.find('[data-test="cat-chip-feline"]').exists()).toBe(false);
  });

  it("accents the collapse control while shut so it reads as pressable", () => {
    const w = vtuMount(PoolSection, { props: { module } });
    expect(w.get('[data-test="pool-collapse"]').classes()).toContain("pool__collapse--nudge");
  });

  it("drops the accent once expanded", async () => {
    const w = vtuMount(PoolSection, { props: { module } });
    await w.get('[data-test="pool-collapse"]').trigger("click");
    expect(w.get('[data-test="pool-collapse"]').classes()).not.toContain("pool__collapse--nudge");
  });

  it("collapsed header reports how many tags are ticked", async () => {
    const w = mount(PoolSection, { props: { module } });
    await w.get('[data-test="cat-chip-feline"]').trigger("click");
    await w.get('[data-test="pool-collapse"]').trigger("click");
    expect(w.get('[data-test="pool-collapsed-count"]').text()).toContain("1 selected");
  });
});

describe("PoolSection with no tags", () => {
  const untagged = {
    payload: { options: [{ id: "a", value: "dawn", weight: 1 }, { id: "b", value: "night", weight: 1 }] },
    instance: {},
  } as unknown as ModuleEntry;

  it("explains why the pool is empty instead of showing an empty strip", () => {
    const w = mount(PoolSection, { props: { module: untagged } });
    expect(w.get('[data-test="pool-empty"]').text()).toContain("No tags to filter by");
    expect(w.find(".pool__groups").exists()).toBe(false);
  });

  it("does not show the placeholder while collapsed, nor when tags exist", () => {
    expect(vtuMount(PoolSection, { props: { module: untagged } }).find('[data-test="pool-empty"]').exists()).toBe(false);
    expect(mount(PoolSection, { props: { module } }).find('[data-test="pool-empty"]').exists()).toBe(false);
  });

  it("does not accent the collapse control when there is nothing to open", () => {
    const w = vtuMount(PoolSection, { props: { module: untagged } });
    expect(w.get('[data-test="pool-collapse"]').classes()).not.toContain("pool__collapse--nudge");
  });

  it("Advanced says a filter has nothing to match", async () => {
    const w = mount(PoolSection, { props: { module: untagged } });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    expect(w.find('[data-test="pool-empty-advanced"]').exists()).toBe(true);
    expect(w.find('[data-test="pool-palette"]').exists()).toBe(false);
  });
});

describe("PoolSection grouped quick pills", () => {
  it("ticking family=feline + temp=warm builds 'feline and warm'", async () => {
    const w = mount(PoolSection, { props: { module } });
    await w.get('[data-test="cat-chip-feline"]').trigger("click");
    await w.get('[data-test="cat-chip-warm"]').trigger("click");
    const updates = w.emitted("update")!;
    const patch = updates[updates.length - 1]![0] as Partial<ModuleEntry>;
    expect(patch.instance?.category_filter).toBe("feline and warm");
  });

  it("shows an Advanced toggle that reveals the expression editor", async () => {
    const w = mount(PoolSection, { props: { module } });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    expect(w.find('[data-test="expr-input"]').exists()).toBe(true);
  });

  it("advanced palette inserts a sub-category token at the cursor (#7)", async () => {
    const w = mount(PoolSection, { props: { module } });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    await w.get('[data-test="pool-ins-feline"]').trigger("click");
    expect(lastPatch(w).instance?.category_filter).toBe("feline");
  });

  it("ticking two tags in the same group ORs them inside parens", async () => {
    const w = mount(PoolSection, { props: { module } });
    await w.get('[data-test="cat-chip-feline"]').trigger("click");
    await w.get('[data-test="cat-chip-canine"]').trigger("click");
    expect(lastPatch(w).instance?.category_filter).toBe("(feline or canine)");
  });

  it("multi-term group AND'd with a single-term group keeps parens only on the multi", async () => {
    const w = mount(PoolSection, { props: { module } });
    await w.get('[data-test="cat-chip-feline"]').trigger("click");
    await w.get('[data-test="cat-chip-canine"]').trigger("click");
    await w.get('[data-test="cat-chip-warm"]').trigger("click");
    expect(lastPatch(w).instance?.category_filter).toBe("(feline or canine) and warm");
  });

  it("unticking the last tag clears the filter to empty string", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { category_filter: "feline" } }) },
    });
    await w.get('[data-test="cat-chip-feline"]').trigger("click");
    expect(lastPatch(w).instance?.category_filter).toBe("");
  });

  it("renders pills grouped under their axis headings", () => {
    const w = mount(PoolSection, { props: { module } });
    const groups = w.findAll('[data-test^="pool-group-"]');
    // family + temp = two axis clusters.
    expect(groups.length).toBe(2);
  });

  it("places ungrouped tags into an 'other' cluster", () => {
    const w = mount(PoolSection, {
      props: {
        module: {
          payload: {
            options: [{ id: "a", value: "x", weight: 1, sub_categories: ["loose"] }],
            sub_categories: ["feline", "loose"],
            tag_groups: { family: ["feline"] },
          },
          instance: {},
        } as unknown as ModuleEntry,
      },
    });
    expect(w.find('[data-test="pool-group-other"]').exists()).toBe(true);
    expect(w.find('[data-test="cat-chip-loose"]').exists()).toBe(true);
  });
});

describe("PoolSection advanced expression editor", () => {
  it("prefills the expression input from the existing category_filter", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { category_filter: "feline and warm" } }) },
    });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    const input = w.get<HTMLInputElement>('[data-test="expr-input"]').element;
    expect(input.value).toBe("feline and warm");
  });

  it("emits category_filter when a valid expression is typed", async () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    const input = w.get<HTMLInputElement>('[data-test="expr-input"]');
    input.element.value = "not canine";
    await input.trigger("input");
    expect(lastPatch(w).instance?.category_filter).toBe("not canine");
  });

  it("does NOT emit while the expression is invalid", async () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    const input = w.get<HTMLInputElement>('[data-test="expr-input"]');
    input.element.value = "feline and";
    await input.trigger("input");
    expect(w.emitted("update")).toBeUndefined();
  });

  it("flags an unknown sub-category as invalid", async () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    const input = w.get<HTMLInputElement>('[data-test="expr-input"]');
    input.element.value = "zebra";
    await input.trigger("input");
    expect(w.find('[data-test="expr-error"]').exists()).toBe(true);
    expect(w.emitted("update")).toBeUndefined();
  });

  it("shows a 'reads as' normalized preview for a valid expression", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { category_filter: "feline,warm" } }) },
    });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    // Comma is OR sugar — reads-as normalizes it to the word form.
    expect(w.get('[data-test="expr-reads-as"]').text()).toContain("feline or warm");
  });
});

describe("PoolSection exclude-null toggle", () => {
  // The toggle only renders when the wildcard has a null option (#5), so
  // append one to the fixture for the toggle/reflect cases.
  function withNullOption(m: ModuleEntry): ModuleEntry {
    (m.payload as { options: Array<Record<string, unknown>> }).options.push({
      id: "n", value: "", weight: 1, is_null: true,
    });
    return m;
  }

  it("emits exclude_null=true when toggled on", async () => {
    const w = mount(PoolSection, { props: { module: withNullOption(makeModule()) } });
    // Clicking the shared Checkbox box toggles exclude_null (#4).
    await w.get('[data-test="pool-exclude-null"] .wp-check').trigger("click");
    expect(lastPatch(w).instance?.exclude_null).toBe(true);
  });

  it("reflects an existing exclude_null instance value", () => {
    const w = mount(PoolSection, {
      props: { module: withNullOption(makeModule({ instance: { exclude_null: true } })) },
    });
    // "On" reads off aria-checked on the wp-check span.
    const cb = w.get('[data-test="pool-exclude-null"] .wp-check');
    expect(cb.attributes("aria-checked")).toBe("true");
  });

  it("hides the toggle entirely when the wildcard has no null option (#5)", () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    expect(w.find('[data-test="pool-exclude-null"]').exists()).toBe(false);
  });

  it("toggling the null option row drives exclude_null, not enabled_options (#3)", async () => {
    const w = mount(PoolSection, { props: { module: withNullOption(makeModule()) } });
    // The appended null option renders as the last row; unchecking its box is
    // the same control as "Exclude null", so it must flip exclude_null.
    const checks = w.findAll('[data-test="opt-check"]');
    await checks[checks.length - 1].trigger("click");
    const patch = lastPatch(w);
    expect(patch.instance?.exclude_null).toBe(true);
    expect(patch.instance?.enabled_options).toBeUndefined();
  });
});

describe("PoolSection option rows", () => {
  it("renders one OptionRow per payload.options entry", () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    const rows = w.findAllComponents({ name: "OptionRow" });
    expect(rows).toHaveLength(3);
  });

  it("OptionRow toggle event emits enabled_options patch", async () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    const firstRow = w.findComponent({ name: "OptionRow" });
    firstRow.vm.$emit("toggle", "a");
    await w.vm.$nextTick();
    // a was enabled by default → toggle disables it → enabled_options = ["b", "c"]
    expect(lastPatch(w).instance?.enabled_options).toEqual(["b", "c"]);
  });

  it("toggling all options back on emits enabled_options=null", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { enabled_options: ["a", "b"] } }) },
    });
    const rows = w.findAllComponents({ name: "OptionRow" });
    rows[2].vm.$emit("toggle", "c");
    await w.vm.$nextTick();
    expect(lastPatch(w).instance?.enabled_options).toBeNull();
  });

  it("OptionRow weight event emits option_weights patch", async () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    const firstRow = w.findComponent({ name: "OptionRow" });
    firstRow.vm.$emit("weight", "a", 2.5);
    await w.vm.$nextTick();
    expect(lastPatch(w).instance?.option_weights).toEqual({ a: 2.5 });
  });

  it("weight = null deletes the entry from option_weights map", async () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { option_weights: { a: 2.5 } } }) },
    });
    const firstRow = w.findComponent({ name: "OptionRow" });
    firstRow.vm.$emit("weight", "a", null);
    await w.vm.$nextTick();
    expect(lastPatch(w).instance?.option_weights).toEqual({});
  });

  it("passes tag_groups down to each OptionRow for axis colouring", () => {
    const w = mount(PoolSection, { props: { module: makeModule() } });
    const firstRow = w.findComponent({ name: "OptionRow" });
    expect(firstRow.props("tagGroups")).toEqual({
      family: ["feline", "canine"],
      temp: ["warm", "cold"],
    });
  });

  it("summary shows enabled count", () => {
    const w = mount(PoolSection, {
      props: { module: makeModule({ instance: { enabled_options: ["a", "b"] } }) },
    });
    expect(w.find('[data-test="pool-summary"]').text()).toContain("2 of 3");
  });
});

describe("PoolSection filter by variable (schema v11)", () => {
  const producers = new Map<string, VarProducerLike>([
    ["model_variant", { kind: "model", shadowed: 0 }],
    ["season", { kind: "wildcard", shadowed: 0 }],
  ]);

  it("offers upstream variables and adds a picked one as its own AND clause", async () => {
    const w = mount(PoolSection, { props: { module, varProducers: producers } });
    await w.get('[data-test="cat-chip-feline"]').trigger("click");
    const combo = w.getComponent(Combobox as unknown as Component);
    expect(((combo.props() as { options: Array<{ label: string }> }).options).map((o) => o.label))
      .toEqual(["$model_variant", "$season"]);
    combo.vm.$emit("update:modelValue", ["model_variant"]);
    await w.vm.$nextTick();
    expect(lastPatch(w).instance?.category_filter).toBe("feline and $model_variant");
  });

  it("keeps the variables when a pill is toggled, and says what they do", async () => {
    const withVar = {
      ...module,
      instance: { category_filter: "warm and $model_variant" },
    } as unknown as ModuleEntry;
    const w = mount(PoolSection, { props: { module: withVar, varProducers: producers } });
    expect(w.get('[data-test="pool-vars-hint"]').text()).toContain("$model_variant");
    await w.get('[data-test="cat-chip-feline"]').trigger("click");
    expect(lastPatch(w).instance?.category_filter).toBe("feline and warm and $model_variant");
  });

  it("counts a variable among the collapsed selections", () => {
    const withVar = { ...module, instance: { category_filter: "$season" } } as unknown as ModuleEntry;
    const w = vtuMount(PoolSection, { props: { module: withVar } });
    expect(w.get('[data-test="pool-collapsed-count"]').text()).toContain("1 selected");
  });

  it("Advanced accepts a $term, counts what the tags narrow, and offers variable chips", async () => {
    const w = mount(PoolSection, { props: { module, varProducers: producers } });
    await w.get('[data-test="pool-advanced"]').trigger("click");
    await w.get('[data-test="pool-ins-var-season"]').trigger("click");
    expect(lastPatch(w).instance?.category_filter).toBe("$season");
    const input = w.get('[data-test="expr-input"]');
    await input.setValue("feline and $season");
    await input.trigger("input");
    expect(w.find('[data-test="expr-error"]').exists()).toBe(false);
    expect(w.get('[data-test="expr-match-count"]').text()).toMatch(/1 of 2 match\s+before \$season/);
  });
});

describe("PoolSection option focus", () => {
  it("flashes the option a canvas pair card asked for on open", async () => {
    const { pendingOptionFocus } = await import("../../../option-focus");
    pendingOptionFocus.value = "b";
    const w = vtuMount(PoolSection, { props: { module: makeModule() } });
    await w.vm.$nextTick();
    await w.vm.$nextTick();
    expect(pendingOptionFocus.value).toBeNull();
    expect(w.find("[data-option-id='b']").classes()).toContain("opt--flash");
    expect(w.find("[data-option-id='a']").classes()).not.toContain("opt--flash");
  });
});

import { mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import RuntimeSection from "./RuntimeSection.vue";
import { IncrementSeedKey } from "../../../lock-seed-ctx";
import type { ModuleEntry } from "../../../../../widgets/_shared";

const row = (instance: ModuleEntry["instance"]): ModuleEntry => ({
  id: "ab12cd34", type: "wildcard", enabled: true, meta: { name: "outfit" }, entries: [],
  payload: { var_binding: "outfit", options: [] }, instance,
});

function click(instance: ModuleEntry["instance"], test: string) {
  const w = mount(RuntimeSection, { props: { module: row(instance) } });
  void w.find(`[data-test="${test}"]`).trigger("click");
  return (w.emitted("update")?.[0]?.[0] as { instance: object }).instance;
}

describe("wildcard RuntimeSection: In order", () => {
  it("switches on and off, and replaces No repeats both ways", () => {
    expect(click({}, "runtime-in-order")).toEqual({ in_order: true });
    expect(click({ in_order: true, internal: true }, "runtime-in-order")).toEqual({ internal: true });
    expect(click({ no_repeat: true }, "runtime-in-order")).toEqual({ in_order: true });
    expect(click({ in_order: true }, "runtime-no-repeat")).toEqual({ no_repeat: true });
  });

  it("goes with Hold across run", () => {
    expect(click({ in_order: true }, "runtime-hold")).toEqual({ in_order: true, seed_scope: "hold" });
    expect(click({ seed_scope: "hold" }, "runtime-in-order")).toEqual({ in_order: true, seed_scope: "hold" });
    const hint = (instance: ModuleEntry["instance"]) =>
      mount(RuntimeSection, { props: { module: row(instance) } }).find('[data-test="runtime-in-order-hint"]').text();
    expect(hint({ in_order: true })).toContain("each frame takes the next one");
    expect(hint({ in_order: true, seed_scope: "hold" })).toContain("share one option");
  });

  it("offers to set a random seed to increment", async () => {
    const fix = vi.fn();
    const state = ref<(() => void) | null>(fix);
    const w = mount(RuntimeSection, {
      props: { module: row({ in_order: true }) },
      global: { provide: { [IncrementSeedKey as symbol]: state } },
    });
    await w.find('[data-test="runtime-increment-seed"]').trigger("click");
    expect(fix).toHaveBeenCalledOnce();
    state.value = null;
    await w.vm.$nextTick();
    expect(w.find('[data-test="runtime-increment-seed"]').exists()).toBe(false);
  });
});

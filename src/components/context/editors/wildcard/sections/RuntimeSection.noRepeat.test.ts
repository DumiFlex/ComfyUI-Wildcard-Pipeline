import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import RuntimeSection from "./RuntimeSection.vue";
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

describe("wildcard RuntimeSection: No repeats", () => {
  it("switches on, and off again without leaving the key behind", () => {
    expect(click({}, "runtime-no-repeat")).toEqual({ no_repeat: true });
    expect(click({ no_repeat: true, internal: true }, "runtime-no-repeat")).toEqual({ internal: true });
  });

  it("and Hold across run replace each other", () => {
    expect(click({ seed_scope: "hold" }, "runtime-no-repeat")).toEqual({ no_repeat: true, seed_scope: "vary" });
    expect(click({ no_repeat: true }, "runtime-hold")).toEqual({ seed_scope: "hold" });
  });

  it("explains itself while on, and is greyed out on a single frame", () => {
    const on = mount(RuntimeSection, { props: { module: row({ no_repeat: true }) } });
    expect(on.find('[data-test="runtime-no-repeat-hint"]').text()).toContain("WP Context Loop");
    const frame = mount(RuntimeSection, { props: { module: row({ no_repeat: true }), frameActive: true } });
    expect(frame.find('[data-test="runtime-no-repeat"]').attributes("aria-disabled")).toBe("true");
  });
});

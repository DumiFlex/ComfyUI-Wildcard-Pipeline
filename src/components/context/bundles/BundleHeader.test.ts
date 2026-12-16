import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import BundleHeader from "./BundleHeader.vue";
import type { BundleInstance } from "../../../widgets/_shared";

function instance(overrides: Partial<BundleInstance> = {}): BundleInstance {
  return {
    _uid: "bundle-uid-12",
    library_id: "lib-coral",
    start_idx: 0,
    end_idx: 2,
    enabled: true,
    collapsed: false,
    inserted_at_hash: "h",
    name: "subject_phrase",
    color: null,
    ...overrides,
  };
}

describe("BundleHeader", () => {
  it("renders name + count + bundle chip", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "subject_phrase", childCount: 3 },
    });
    expect(w.find(".wp-bundle-name").text()).toBe("subject_phrase");
    expect(w.find(".wp-bundle-summary").text()).toBe("3 mods");
    expect(w.find(".wp-bundle-chip").text()).toBe("bundle");
  });

  it("shows the run-time needs nothing upstream sets", () => {
    const none = mount(BundleHeader, { props: { instance: instance(), name: "x", childCount: 1 } });
    expect(none.find('[data-test="bundle-needs"]').exists()).toBe(false);
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 1,
        needs: [{ var: "rain", source: "toggle" }] },
    });
    const badge = w.find('[data-test="bundle-needs"]');
    expect(badge.text()).toBe("needs $rain");
    expect(badge.attributes("title")).toContain("WP Toggles switch that sets $rain");
  });

  it("uses singular 'mod' for childCount === 1", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 1 },
    });
    expect(w.find(".wp-bundle-summary").text()).toBe("1 mod");
  });

  it("appends drift count when > 0", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 5, driftedCount: 2 },
    });
    expect(w.find(".wp-bundle-summary").text()).toBe("5 mods · 2 drifted");
  });

  it("uses default color when color prop is missing", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 0 },
    });
    const root = w.find(".wp-bundle-header");
    expect(root.attributes("style")).toContain("--b: var(--wp-bundle-default)");
  });

  it("uses user-picked color when provided", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 0, color: "#FB7185" },
    });
    const root = w.find(".wp-bundle-header");
    expect(root.attributes("style")).toContain("--b: #FB7185");
  });

  it("renders pi-box icon", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 0 },
    });
    expect(w.find(".wp-bundle-icon .pi-box").exists()).toBe(true);
  });

  it("collapse chevron is caret-down when expanded", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance({ collapsed: false }), name: "x", childCount: 0 },
    });
    expect(w.find(".wp-bundle-collapse .pi-caret-down").exists()).toBe(true);
  });

  it("collapse chevron stays caret-down regardless of collapsed state (CSS rotates it)", () => {
    // Phase B.1: the caret icon is always pi-caret-down; the parent
    // .wp-bundle--collapsed selector rotates it -90deg via CSS for a
    // smooth transition. The icon class no longer swaps.
    const wCollapsed = mount(BundleHeader, {
      props: { instance: instance({ collapsed: true }), name: "x", childCount: 0 },
    });
    expect(wCollapsed.find(".wp-bundle-collapse .pi-caret-down").exists()).toBe(true);
    expect(wCollapsed.find(".wp-bundle-collapse .pi-caret-right").exists()).toBe(false);
  });

  it("emits toggle-collapse on chevron click", async () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 0 },
    });
    await w.find(".wp-bundle-collapse").trigger("click");
    expect(w.emitted("toggle-collapse")).toBeTruthy();
  });

  it("emits toggle-enabled with new state on checkbox click", async () => {
    const w = mount(BundleHeader, {
      props: { instance: instance({ enabled: true }), name: "x", childCount: 0 },
    });
    await w.get('[data-test="bundle-enabled"]').trigger("click");
    const events = w.emitted("toggle-enabled");
    expect(events).toBeTruthy();
    expect(events && events[0]).toEqual([false]);
  });

  it("emits remove on remove-button click", async () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 0 },
    });
    // Trash is the shared WpIconButton (danger tone); the
    // bundle-color-tinted bg override stays on `.wp-bundle-action`.
    await w.find('.wp-bundle-action[data-tone="danger"]').trigger("click");
    expect(w.emitted("remove")).toBeTruthy();
  });

  it("emits contextmenu on right-click", async () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 0 },
    });
    await w.find(".wp-bundle-header").trigger("contextmenu");
    expect(w.emitted("contextmenu")).toBeTruthy();
  });
});

describe("BundleHeader — EXAMPLE chip", () => {
  it("shows EXAMPLE instead of MISSING on a missing example bundle", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 1, libraryMissing: true, example: true },
    });
    expect(w.find('[data-test="bundle-example"]').exists()).toBe(true);
    expect(w.find(".wp-mod-badge--missing").exists()).toBe(false);
  });

  it("shows nothing on a missing example sub-bundle", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 1, libraryMissing: true, example: true, nested: true },
    });
    expect(w.find('[data-test="bundle-example"]').exists()).toBe(false);
    expect(w.find(".wp-mod-badge--missing").exists()).toBe(false);
  });

  it("shows MISSING on a missing bundle without the flag", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 1, libraryMissing: true },
    });
    expect(w.find('[data-test="bundle-example"]').exists()).toBe(false);
    expect(w.find(".wp-mod-badge--missing").exists()).toBe(true);
  });

  it("shows no chip once the example bundle is in the library", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance(), name: "x", childCount: 1, libraryMissing: false, example: true },
    });
    expect(w.find('[data-test="bundle-example"]').exists()).toBe(false);
  });
});

describe("BundleHeader alerts", () => {
  it("draws a dot per alert kind beside the example chip", () => {
    const w = mount(BundleHeader, {
      props: {
        instance: instance({ collapsed: true }), name: "x", childCount: 2,
        libraryMissing: true, example: true,
        alerts: { conflict: "warning", state: "missing", title: "Inside this bundle:\nA: missing var" },
      },
    });
    const box = w.find("[data-test=bundle-alerts]");
    expect(box.exists()).toBe(true);
    expect(box.attributes("title")).toContain("A: missing var");
    expect(box.findAll(".wp-bundle-alert").map((d) => d.attributes("data-alert"))).toEqual(["warning", "missing"]);
    expect(w.find("[data-test=bundle-example]").exists()).toBe(true);
  });
  it("draws nothing without alerts", () => {
    const w = mount(BundleHeader, {
      props: { instance: instance({ collapsed: true }), name: "x", childCount: 2,
        alerts: { conflict: null, state: null, title: "" } },
    });
    expect(w.find("[data-test=bundle-alerts]").exists()).toBe(false);
  });
});

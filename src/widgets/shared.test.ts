import { describe, it, expect, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { flushPromises } from "@vue/test-utils";
import { clearRunError, setRunError } from "../extension/run-errors";
import type { ModuleEntry, ContextWidgetValue } from "./_shared";
import { createDomWidgetHost, parseWidgetJson, parseWidgetJsonWithRecovery, serializeWidgetJson } from "./_shared";

describe("createDomWidgetHost", () => {
  it("mounts a Vue component into a fresh div and returns the host element", () => {
    const Hello = defineComponent({
      props: { msg: { type: String, required: true } },
      setup: (p) => () => h("span", { class: "hi" }, p.msg),
    });
    const fakeNode = { addDOMWidget: (_n: string, _t: string, el: HTMLElement) => ({ element: el }) };
    const { element, unmount } = createDomWidgetHost(fakeNode, "modules", Hello, {
      componentProps: { msg: "ok" },
    });
    expect(element.querySelector(".hi")?.textContent).toBe("ok");
    unmount();
    expect(element.querySelector(".hi")).toBeNull();
  });

  it("shows the node's run error above its first widget only, and drops it on close", async () => {
    const Hello = defineComponent({ setup: () => () => h("span", { class: "hi" }, "body") });
    const fakeNode = { addDOMWidget: (_n: string, _t: string, el: HTMLElement) => ({ element: el }) };
    const a = createDomWidgetHost(fakeNode, "one", Hello, {});
    const b = createDomWidgetHost(fakeNode, "two", Hello, {});
    const own = createDomWidgetHost(fakeNode, "three", Hello, { ownRunError: true });
    expect(a.element.querySelector('[data-test="wp-run-error"]')).toBeNull();
    setRunError(fakeNode, "WP Context: Invalid modules JSON");
    await vi.waitFor(() => expect(a.element.querySelector('[data-test="wp-run-error"]')?.textContent).toContain("Invalid modules JSON"));
    await flushPromises();
    const strip = a.element.querySelector('[data-test="wp-run-error"]');
    expect(strip?.textContent).toContain("Invalid modules JSON");
    expect(strip?.textContent).not.toContain("WP Context:");
    expect(a.element.querySelector(".hi")?.textContent).toBe("body");
    expect(b.element.querySelector('[data-test="wp-run-error"]')).toBeNull();
    expect(own.element.querySelector('[data-test="wp-run-error"]')).toBeNull();
    strip?.querySelector<HTMLButtonElement>("button")?.click();
    await nextTick();
    expect(a.element.querySelector('[data-test="wp-run-error"]')).toBeNull();
    clearRunError(fakeNode);
    a.unmount();
    b.unmount();
    own.unmount();
  });

  it("stops Ctrl+V / Ctrl+C / Ctrl+X / Ctrl+A from bubbling out when target is editable", () => {
    // ComfyUI's canvas binds those shortcuts at document level. When a
    // user types in an input inside a DOM widget, the keystroke must
    // NOT reach the canvas — paste/copy/cut/select-all should act on
    // the input, not the graph. The shield lives on the widget host
    // so every WP custom widget gets this for free.
    const Empty = defineComponent({ setup: () => () => h("span") });
    const fakeNode = { addDOMWidget: (_n: string, _t: string, el: HTMLElement) => ({ element: el }) };
    const { element, unmount } = createDomWidgetHost(fakeNode, "modules", Empty, {});
    const input = document.createElement("input");
    element.appendChild(input);

    const cases = ["a", "c", "v", "x", "z", "y"] as const;
    for (const k of cases) {
      const event = new KeyboardEvent("keydown", { key: k, ctrlKey: true, bubbles: true, cancelable: true });
      let reachedParent = false;
      const onParent = () => { reachedParent = true; };
      // Mount host into a parent so the event has somewhere to bubble.
      const parent = document.createElement("div");
      parent.appendChild(element);
      parent.addEventListener("keydown", onParent);
      input.dispatchEvent(event);
      parent.removeEventListener("keydown", onParent);
      parent.removeChild(element);
      expect(reachedParent, `Ctrl+${k} bubbled past the host shield`).toBe(false);
    }
    unmount();
  });

  it("lets Ctrl-modifier keys bubble normally when target is NOT editable", () => {
    // A click on a non-editable element inside the widget shouldn't
    // suppress Ctrl shortcuts — only the editable-target path triggers
    // the shield. Otherwise the user couldn't (for instance) Ctrl+A to
    // select all graph nodes while their cursor sat over a chip.
    const Empty = defineComponent({ setup: () => () => h("span") });
    const fakeNode = { addDOMWidget: (_n: string, _t: string, el: HTMLElement) => ({ element: el }) };
    const { element, unmount } = createDomWidgetHost(fakeNode, "modules", Empty, {});
    const chip = document.createElement("span");
    chip.textContent = "@uuid";
    element.appendChild(chip);

    const parent = document.createElement("div");
    parent.appendChild(element);
    let reachedParent = false;
    parent.addEventListener("keydown", () => { reachedParent = true; });
    chip.dispatchEvent(new KeyboardEvent("keydown", { key: "a", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(reachedParent).toBe(true);
    unmount();
  });

  it("exposes getValue/setValue backed by the closure state", () => {
    const Empty = defineComponent({ setup: () => () => h("span") });
    let captured: { getValue?: () => string; setValue?: (v: string) => void } = {};
    const fakeNode = {
      addDOMWidget: (_n: string, _t: string, el: HTMLElement, opts: Record<string, unknown> | undefined) => {
        captured = opts as never;
        return { element: el };
      },
    };
    const restored: string[] = [];
    const host = createDomWidgetHost(fakeNode, "modules", Empty, {
      initialValue: "seed",
      onValueRestored: (v) => restored.push(v),
    });
    expect(host.getValue()).toBe("seed");
    expect(captured.getValue?.()).toBe("seed");

    captured.setValue?.("from-workflow");
    expect(host.getValue()).toBe("from-workflow");
    expect(restored).toEqual(["from-workflow"]);

    host.setValue("from-host");
    expect(captured.getValue?.()).toBe("from-host");
    host.unmount();
  });
});

describe("parseWidgetJson / serializeWidgetJson", () => {
  it("round-trips, returns parsed value, and falls back on invalid input", () => {
    const fallback = { version: 1, modules: [] };
    const real = { version: 1, modules: [{ id: "abc12345" }] };
    expect(parseWidgetJson(JSON.stringify(real), fallback)).toEqual(real);
    expect(parseWidgetJson("not-json", fallback)).toEqual(fallback);
    expect(parseWidgetJson("null", fallback)).toEqual(fallback);
    expect(serializeWidgetJson({ version: 1, modules: [] })).toBe('{"version":1,"modules":[]}');
  });
});

describe("ModuleEntry.instance — Tier 2 + _ui shape", () => {
  it("accepts disabled_rule_ids as string[] | null", () => {
    const m: ModuleEntry = {
      id: "abc12345", type: "derivation", enabled: true,
      meta: { name: "test" }, entries: [],
      payload: { rules: [] },
      instance: { disabled_rule_ids: ["r1", "r2"] },
    };
    expect(m.instance?.disabled_rule_ids).toEqual(["r1", "r2"]);
  });

  it("accepts disabled_exception_keys + disabled_matrix_cells as string[] | null", () => {
    const m: ModuleEntry = {
      id: "abc12345", type: "constraint", enabled: true,
      meta: { name: "test" }, entries: [],
      payload: { exceptions: [], matrix: {} },
      instance: {
        disabled_exception_keys: ['["red","blue"]'],
        disabled_matrix_cells: ['["s1","t1"]'],
      },
    };
    expect(m.instance?.disabled_exception_keys?.length).toBe(1);
    expect(m.instance?.disabled_matrix_cells?.length).toBe(1);
  });

  it("accepts _ui namespace with last_locked_seed", () => {
    const m: ModuleEntry = {
      id: "abc12345", type: "wildcard", enabled: true,
      meta: { name: "test" }, entries: [],
      payload: { options: [] },
      instance: { _ui: { last_locked_seed: 42 } },
    };
    expect(m.instance?._ui?.last_locked_seed).toBe(42);
  });
});

describe("parseWidgetJsonWithRecovery — _ui migration", () => {
  it("moves legacy instance.last_locked_seed into instance._ui.last_locked_seed", () => {
    const legacy = JSON.stringify({
      modules: [{
        id: "ab12cd34", type: "wildcard", enabled: true,
        meta: { name: "x" }, entries: [],
        payload: { options: [] },
        instance: { locked_seed: 100, last_locked_seed: 100 },
      }],
    });
    const fallback: ContextWidgetValue = { version: 1, modules: [] };
    const result = parseWidgetJsonWithRecovery<ContextWidgetValue>(legacy, fallback);
    const m = result.value.modules[0];
    expect(m.instance?._ui?.last_locked_seed).toBe(100);
    expect((m.instance as Record<string, unknown>)?.last_locked_seed).toBeUndefined();
    expect(m.instance?.locked_seed).toBe(100);  // unrelated field preserved
  });

  it("leaves _ui untouched when last_locked_seed already lives there", () => {
    const fresh = JSON.stringify({
      modules: [{
        id: "ab12cd34", type: "wildcard", enabled: true,
        meta: { name: "x" }, entries: [],
        payload: { options: [] },
        instance: { _ui: { last_locked_seed: 42 } },
      }],
    });
    const fallback: ContextWidgetValue = { version: 1, modules: [] };
    const result = parseWidgetJsonWithRecovery<ContextWidgetValue>(fresh, fallback);
    expect(result.value.modules[0].instance?._ui?.last_locked_seed).toBe(42);
  });
});

describe("RELEVANT_INSTANCE_KEYS — tier 2 cache invalidation", () => {
  it("includes disabled_rule_ids, disabled_exception_keys, disabled_matrix_cells", async () => {
    const { RELEVANT_INSTANCE_KEYS_FOR_TEST } = await import("./upstream-preview");
    expect(RELEVANT_INSTANCE_KEYS_FOR_TEST.has("disabled_rule_ids")).toBe(true);
    expect(RELEVANT_INSTANCE_KEYS_FOR_TEST.has("disabled_exception_keys")).toBe(true);
    expect(RELEVANT_INSTANCE_KEYS_FOR_TEST.has("disabled_matrix_cells")).toBe(true);
  });

  it("keeps every instance key an engine handler reads, so per-node edits reach the preview", async () => {
    const { RELEVANT_INSTANCE_KEYS_FOR_TEST } = await import("./upstream-preview");
    const { readdirSync, readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const dir = join(process.cwd(), "engine", "modules");
    const read = new Set<string>();
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".py"))) {
      const src = readFileSync(join(dir, f), "utf8");
      for (const m of src.matchAll(/\binst(?:ance)?\.get\("([a-z_]+)"/g)) if (m[1]) read.add(m[1]);
      for (const m of src.matchAll(/\binst(?:ance)?\["([a-z_]+)"\]/g)) if (m[1]) read.add(m[1]);
    }
    expect(read.size).toBeGreaterThan(10);
    const missing = [...read].filter((k) => !RELEVANT_INSTANCE_KEYS_FOR_TEST.has(k));
    expect(missing).toEqual([]);
  });

  it("excludes _ui namespace from cache key", async () => {
    const { RELEVANT_INSTANCE_KEYS_FOR_TEST } = await import("./upstream-preview");
    expect(RELEVANT_INSTANCE_KEYS_FOR_TEST.has("_ui")).toBe(false);
    expect(RELEVANT_INSTANCE_KEYS_FOR_TEST.has("last_locked_seed")).toBe(false);
  });

  it("keeps each instance's random-stream key (_uid, bundle_origin) so the preview rolls what Run rolls", async () => {
    const { relevantModuleForTest } = await import("./upstream-preview");
    const out = relevantModuleForTest({
      id: "808878ba", _uid: "a1b2c3", bundle_origin: "b9", type: "wildcard", enabled: true, collapsed: true,
      payload: {}, meta: { name: "Hero", description: "x" },
    }) as Record<string, unknown>;
    expect(out._uid).toBe("a1b2c3");
    expect(out.bundle_origin).toBe("b9");
    expect(out.collapsed).toBeUndefined();
    const bare = relevantModuleForTest({ id: "808878ba", type: "wildcard", enabled: true }) as Record<string, unknown>;
    expect("_uid" in bare).toBe(false);
    expect("bundle_origin" in bare).toBe(false);
  });
});

describe("negatives opt-in on load", () => {
  const node = (value: unknown) => ({
    id: 1,
    widgets: [{ name: "negative_template", value }],
    properties: {} as Record<string, unknown>,
  });
  const neg = (n: ReturnType<typeof node>) => n.widgets[0]?.value;

  it("a node saved before the change gets $negatives, so it prints the same", async () => {
    const { migrateNegativeOptIn, NEG_SLOT_PROP } = await import("./assembler");
    const empty = node("");
    migrateNegativeOptIn(empty as never, { properties: {} });
    expect(neg(empty)).toBe("$negatives");
    expect(empty.properties[NEG_SLOT_PROP]).toBe(true);
    const text = node("lowres, watermark");
    migrateNegativeOptIn(text as never, {});
    expect(neg(text)).toBe("lowres, watermark, $negatives");
  });

  it("a node saved after the change keeps its box, even an empty one", async () => {
    const { migrateNegativeOptIn, NEG_SLOT_PROP } = await import("./assembler");
    const n = node("");
    migrateNegativeOptIn(n as never, { properties: { [NEG_SLOT_PROP]: true } });
    expect(neg(n)).toBe("");
  });

  it("a new node is marked", async () => {
    const { markNegativeOptIn, NEG_SLOT_PROP } = await import("./assembler");
    const n = node("$negatives");
    markNegativeOptIn(n as never);
    expect(n.properties[NEG_SLOT_PROP]).toBe(true);
  });

  it("a new node's empty box starts with $negatives; a box with text is left alone", async () => {
    const { prefillNegativeSlot } = await import("./assembler");
    const empty = node("");
    prefillNegativeSlot(empty as never);
    expect(neg(empty)).toBe("$negatives");
    const text = node("lowres");
    prefillNegativeSlot(text as never);
    expect(neg(text)).toBe("lowres");
  });
});

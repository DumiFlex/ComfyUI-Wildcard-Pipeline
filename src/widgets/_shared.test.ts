import { describe, it, expect, afterEach } from "vitest";
import {
  createDomWidgetHost,
  emptyBundleInstance,
  emptyContextValue,
  emptyInjectorRowsValue,
  parseWidgetJsonWithRecovery,
  type BundleInstance,
  type ContextWidgetValue,
  type InjectorRowsValue,
} from "./_shared";

describe("emptyInjectorRowsValue", () => {
  it("returns version 1 + empty rows array", () => {
    expect(emptyInjectorRowsValue()).toEqual({ version: 1, rows: [] });
  });
});

describe("parseWidgetJsonWithRecovery for InjectorRowsValue", () => {
  it("parses well-formed rows", () => {
    const json = JSON.stringify({
      version: 1,
      rows: [
        { _uid: "abc", slot_name: "input_0", binding: "x", enabled: true, internal: false },
      ],
    });
    const parsed = parseWidgetJsonWithRecovery<InjectorRowsValue>(json, emptyInjectorRowsValue());
    expect(parsed.value.rows).toHaveLength(1);
    expect(parsed.value.rows[0].binding).toBe("x");
  });

  it("recovers to empty on malformed JSON", () => {
    const parsed = parseWidgetJsonWithRecovery<InjectorRowsValue>(
      "{not json",
      emptyInjectorRowsValue(),
    );
    expect(parsed.value).toEqual(emptyInjectorRowsValue());
  });
});

describe("emptyBundleInstance", () => {
  it("returns a BundleInstance with sane defaults", () => {
    const b = emptyBundleInstance("lib-abc");
    expect(b._uid).toMatch(/^[0-9a-f]{12}$/);   // newRowUid pattern
    expect(b.library_id).toBe("lib-abc");
    expect(b.start_idx).toBe(0);
    expect(b.end_idx).toBe(0);
    expect(b.enabled).toBe(true);
    expect(b.collapsed).toBe(false);
    expect(b.inserted_at_hash).toBe("");
  });

  it("generates a fresh _uid each call", () => {
    const a = emptyBundleInstance("lib-1");
    const b = emptyBundleInstance("lib-1");
    expect(a._uid).not.toBe(b._uid);
  });
});

describe("emptyContextValue with bundles", () => {
  it("includes empty bundles array", () => {
    const v = emptyContextValue();
    expect(v.version).toBe(1);
    expect(v.modules).toEqual([]);
    expect(v.bundles).toEqual([]);
  });
});

describe("parseWidgetJsonWithRecovery for ContextWidgetValue.bundles", () => {
  it("defaults bundles to [] when missing from workflow JSON (backward compat)", () => {
    const raw = JSON.stringify({ version: 1, modules: [] });
    const parsed = parseWidgetJsonWithRecovery<ContextWidgetValue>(raw, emptyContextValue());
    expect(parsed.error).toBeNull();
    expect(Array.isArray(parsed.value.bundles)).toBe(true);
    expect(parsed.value.bundles).toHaveLength(0);
  });

  it("preserves bundles[] when present in workflow JSON", () => {
    const bundleEntry: BundleInstance = {
      _uid: "abc123def456",
      library_id: "lib-coral",
      start_idx: 0,
      end_idx: 2,
      enabled: true,
      collapsed: false,
      inserted_at_hash: "hash-1",
      name: "subject_phrase",
      color: "#FB7185",
    };
    const raw = JSON.stringify({
      version: 1,
      modules: [],
      bundles: [bundleEntry],
    });
    const parsed = parseWidgetJsonWithRecovery<ContextWidgetValue>(raw, emptyContextValue());
    const bundles = parsed.value.bundles ?? [];
    expect(bundles).toHaveLength(1);
    expect(bundles[0]).toEqual(bundleEntry);
  });
});

describe("createDomWidgetHost — fillHost under the Vue renderer", () => {
  // `fillHost` relies on `height: 100%` resolving. Under Nodes 2.0 the host's
  // ancestor chain is content-sized, so it resolves to `auto` and the widget
  // grows to its payload instead of scrolling it — measured: with node.size[1]
  // pinned at 400, a 60-entry snapshot inflated the node to 1200 and the
  // scroller never engaged. These pin the renderer branch.
  function makeHostNode(id: string) {
    const widgets: Record<string, unknown>[] = [];
    return {
      id,
      size: [500, 400] as [number, number],
      addDOMWidget(name: string, type: string, el: HTMLElement, opts?: Record<string, unknown>) {
        const w = { element: el, options: opts, name, type };
        widgets.push(w);
        return w;
      },
    };
  }

  function mountNodeEl(id: string): HTMLElement {
    const el = document.createElement("div");
    el.setAttribute("data-node-id", id);
    document.body.appendChild(el);
    return el;
  }

  const Stub = { render: () => null };

  afterEach(() => {
    const lg = (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph;
    if (lg) delete lg.vueNodesMode;
    document.body.innerHTML = "";
  });

  it("publishes our min-width on the node element — the host's own resize hook", async () => {
    // useNodeResize reads the floor from the node element's inline min-width
    // and only falls back to MIN_NODE_WIDTH (225) when it is absent.
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: true };
    const node = makeHostNode("41");
    const nodeEl = mountNodeEl("41");
    const host = createDomWidgetHost(node as never, "w", Stub as never, {
      fillHost: true,
      minWidth: () => 372,
    });
    nodeEl.appendChild(host.widget.element);

    await new Promise((r) => requestAnimationFrame(() => r(null)));
    // 372 snapped to the 10px node grid.
    expect(nodeEl.style.minWidth).toBe("370px");
    // A flex item defaults to `min-height: auto` and refuses to shrink below
    // its content, which is what let the payload inflate the node.
    expect(host.widget.element.style.minHeight).toBe("80px");
    // Content goes out of flow so it cannot push the host's own chain, whose
    // every level is also `min-height: auto`.
    expect(host.widget.element.style.position).toBe("relative");
    expect(host.element.style.position).toBe("absolute");
    host.unmount();
  });

  it("keeps the out-of-flow layout under legacy too, so a live toggle is safe", async () => {
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: false };
    const node = makeHostNode("42");
    const nodeEl = mountNodeEl("42");
    const host = createDomWidgetHost(node as never, "w", Stub as never, {
      fillHost: true,
      minWidth: () => 372,
    });
    nodeEl.appendChild(host.widget.element);

    await new Promise((r) => requestAnimationFrame(() => r(null)));
    // The renderer is togglable at RUNTIME from the menu, so a widget built
    // under legacy must already be in the shape Nodes 2.0 needs — stripping it
    // here leaves a window where content is briefly in flow and pushes the
    // node (measured: a live toggle jumped it from 380 to 1200). Legacy is
    // indifferent: it gives the host a definite box either way.
    expect(host.widget.element.style.minHeight).toBe("80px");
    expect(host.widget.element.style.position).toBe("relative");
    expect(host.element.style.position).toBe("absolute");
    expect(host.widget.element.style.height).toBe("100%");
    // What IS renderer-specific: the node-element width floor, which only
    // Nodes 2.0 needs because it never calls computeSize.
    expect(nodeEl.style.minWidth).toBe("");
    host.unmount();
  });
});

describe("createDomWidgetHost — content height under Nodes 2.0", () => {
  // computeSize() counts slot rows that Nodes 2.0 draws inside the widget,
  // so a content-height node came out a slot block too tall (WP Slider's
  // empty space). The host reads what it needs from the DOM instead.
  afterEach(() => {
    const lg = (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph;
    if (lg) delete lg.vueNodesMode;
    document.body.innerHTML = "";
  });

  it("shrinks the node by what the host is stretched past its content", () => {
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: true };
    const widgets: Record<string, unknown>[] = [];
    const sizes: number[][] = [];
    const node = {
      id: "51",
      size: [700, 610] as number[],
      widgets,
      computeSize: () => [364, 608],
      setSize(s: number[]) { sizes.push([...s]); node.size = [...s]; },
      addDOMWidget(name: string, type: string, el: HTMLElement, opts?: Record<string, unknown>) {
        const w = { element: el, options: opts, name, type };
        widgets.push(w);
        return w;
      },
    };
    const nodeEl = document.createElement("div");
    nodeEl.setAttribute("data-node-id", "51");
    document.body.appendChild(nodeEl);
    const host = createDomWidgetHost(node as never, "w", { render: () => null } as never, {
      sizing: { height: "content" },
    });
    nodeEl.appendChild(host.widget.element);
    Object.defineProperty(host.widget.element, "offsetHeight", { configurable: true, get: () => 548 });
    Object.defineProperty(host.element, "offsetHeight", { configurable: true, get: () => 434 });
    host.requestRelayout();
    // 610 - (548 - 434) = 496, on the 10 px grid upward.
    expect(sizes.at(-1)?.[1]).toBe(500);
    host.unmount();
  });

  function vueNode(extra: Record<string, unknown>[]) {
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: true };
    const widgets: Record<string, unknown>[] = [...extra];
    const sizes: number[][] = [];
    const node = {
      id: "52",
      size: [480, 280] as number[],
      widgets,
      computeSize: () => [320, 280],
      setSize(s: number[]) { sizes.push([...s]); node.size = [...s]; },
      addDOMWidget(name: string, type: string, el: HTMLElement, opts?: Record<string, unknown>) {
        const w = { element: el, options: opts, name, type };
        widgets.push(w);
        return w;
      },
    };
    const nodeEl = document.createElement("div");
    nodeEl.setAttribute("data-node-id", "52");
    document.body.appendChild(nodeEl);
    return { node, sizes, nodeEl };
  }

  it("also shrinks a node with other widgets above the host (WP Seeds' base_seed)", () => {
    const { node, sizes, nodeEl } = vueNode([{ name: "base_seed" }, { name: "control_after_generate" }]);
    const host = createDomWidgetHost(node as never, "w", { render: () => null } as never, {
      minHeight: 60,
      sizing: { height: "content" },
      vueFitWithWidgets: true,
    });
    nodeEl.appendChild(host.widget.element);
    Object.defineProperty(host.widget.element, "offsetHeight", { configurable: true, get: () => 194 });
    Object.defineProperty(host.element, "offsetHeight", { configurable: true, get: () => 130 });
    host.requestRelayout();
    // 280 - (194 - 130) = 216 → 220.
    expect(sizes.at(-1)?.[1]).toBe(220);
    host.unmount();
  });

  it("leaves a node with other widgets to computeSize unless asked (WP Context)", () => {
    const { node, sizes, nodeEl } = vueNode([{ name: "seed" }, { name: "control_after_generate" }]);
    node.size = [540, 170];
    node.computeSize = () => [540, 370];
    const host = createDomWidgetHost(node as never, "w", { render: () => null } as never, {
      sizing: { height: "content" },
    });
    nodeEl.appendChild(host.widget.element);
    Object.defineProperty(host.widget.element, "offsetHeight", { configurable: true, get: () => 281 });
    Object.defineProperty(host.element, "offsetHeight", { configurable: true, get: () => 281 });
    host.requestRelayout();
    expect(sizes.at(-1)?.[1]).toBe(370);
    host.unmount();
  });

  it("keeps the widget's minHeight, which Nodes 2.0 never draws the box under (one WP Toggles row)", () => {
    const { node, sizes, nodeEl } = vueNode([]);
    node.size = [460, 150];
    node.computeSize = () => [300, 150];
    const host = createDomWidgetHost(node as never, "w", { render: () => null } as never, {
      minHeight: 80,
      sizing: { height: "content" },
    });
    nodeEl.appendChild(host.widget.element);
    Object.defineProperty(host.widget.element, "offsetHeight", { configurable: true, get: () => 88 });
    Object.defineProperty(host.element, "offsetHeight", { configurable: true, get: () => 44 });
    host.requestRelayout();
    // Only the stretch past the 80 px floor goes: 150 - (88 - 80) = 142 → 150.
    expect(sizes.at(-1)?.[1] ?? node.size[1]).toBe(150);
    host.unmount();
  });
});

describe("createDomWidgetHost — Nodes 2.0 slot kept across a graph reload", () => {
  // Nodes 2.0's WidgetDOM slot attaches `widget.element` once, on mount. A
  // reload that keeps node ids (undo / redo) builds new widgets but keeps the
  // slots, which went on showing the old, unmounted host: blank WP nodes on
  // Ctrl+Z. The new host takes the stale one's place.
  const Stub = { render: () => null };
  function hostNode(id: string) {
    return {
      id,
      size: [300, 100] as [number, number],
      addDOMWidget(name: string, type: string, el: HTMLElement, opts?: Record<string, unknown>) {
        return { element: el, options: opts, name, type };
      },
    };
  }

  afterEach(() => {
    const lg = (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph;
    if (lg) delete lg.vueNodesMode;
    document.body.innerHTML = "";
  });

  it("swaps a new host into the slot still holding the old one", async () => {
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: true };
    const card = document.createElement("div");
    card.setAttribute("data-node-id", "7");
    const slot = document.createElement("div");
    card.appendChild(slot);
    document.body.appendChild(card);

    // The node before the reload: its host is in the slot, then torn down.
    const before = createDomWidgetHost(hostNode("7"), "wp_note", Stub);
    const oldHost = before.widget.element;
    slot.appendChild(oldHost);
    before.unmount();

    // The rebuilt node: its host is off the page until it adopts the slot.
    const after = createDomWidgetHost(hostNode("7"), "wp_note", Stub);
    const newHost = after.widget.element;
    expect(newHost.isConnected).toBe(false);
    await new Promise((r) => setTimeout(r, 50));
    expect(newHost.parentElement).toBe(slot);
    expect(oldHost.isConnected).toBe(false);
  });

  it("never takes a slot that a live widget holds", async () => {
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: true };
    const card = document.createElement("div");
    card.setAttribute("data-node-id", "8");
    const slot = document.createElement("div");
    card.appendChild(slot);
    document.body.appendChild(card);
    const live = createDomWidgetHost(hostNode("8"), "wp_note", Stub);
    slot.appendChild(live.widget.element);
    const other = createDomWidgetHost(hostNode("8"), "wp_note", Stub);
    await new Promise((r) => setTimeout(r, 50));
    expect(live.widget.element.parentElement).toBe(slot);
    expect(other.widget.element.isConnected).toBe(false);
    live.unmount();
    other.unmount();
  });
});

describe("createDomWidgetHost — Nodes 2.0 size follows the drawn node", () => {
  afterEach(() => {
    const lg = (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph;
    if (lg) delete lg.vueNodesMode;
    document.body.innerHTML = "";
  });

  it("grows a node built small to the height Nodes 2.0 draws (WP Slider 2D)", () => {
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: true, NODE_TITLE_HEIGHT: 30 };
    const sizes: number[][] = [];
    const widgets: Record<string, unknown>[] = [];
    const node = {
      id: "9",
      size: [400, 140] as number[],
      widgets,
      computeSize: () => [344, 140],
      setSize(s: number[]) { sizes.push([...s]); node.size = [...s]; },
      addDOMWidget(name: string, type: string, el: HTMLElement, opts?: Record<string, unknown>) {
        const w = { element: el, options: opts, name, type };
        widgets.push(w);
        return w;
      },
    };
    const nodeEl = document.createElement("div");
    nodeEl.setAttribute("data-node-id", "9");
    document.body.appendChild(nodeEl);
    const host = createDomWidgetHost(node as never, "w", { render: () => null } as never, {
      minHeight: 60,
      sizing: { height: "content" },
    });
    nodeEl.appendChild(host.widget.element);
    Object.defineProperty(nodeEl, "offsetHeight", { configurable: true, get: () => 528 });
    Object.defineProperty(host.widget.element, "offsetHeight", { configurable: true, get: () => 424 });
    Object.defineProperty(host.element, "offsetHeight", { configurable: true, get: () => 424 });
    host.requestRelayout();
    // 528 drawn - 30 title = 498 → 500.
    expect(sizes.at(-1)).toEqual([400, 500]);
    host.unmount();
  });
});

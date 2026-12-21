import { afterEach, describe, expect, it } from "vitest";
import { compactLinkedTextRows, LINKED_ROW_H, type LinkedRowNode } from "./linked-text-row";

function makeNode(linked: boolean): LinkedRowNode & { drawn: string[] } {
  const full = { minHeight: 60, minWidth: 0 };
  return {
    drawn: [],
    widgets: [
      { name: "prompt", y: 46, computeLayoutSize: () => full },
      { name: "negative", y: 70, computeLayoutSize: () => full },
    ],
    inputs: [
      { name: "prompt", link: linked ? 5 : null, widget: { name: "prompt" } },
      { name: "negative", link: null, widget: { name: "negative" } },
    ],
  };
}

function ctx(out: string[]) {
  return {
    save() {}, restore() {}, fillStyle: "", font: "", textAlign: "", textBaseline: "",
    fillText(t: string, x: number, y: number) { out.push(`${t}@${x},${y}`); },
  };
}

describe("compactLinkedTextRows (legacy canvas)", () => {
  afterEach(() => {
    const lg = (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph;
    if (lg) delete lg.vueNodesMode;
  });

  it("shrinks a wired text box to one row and labels it", () => {
    const node = makeNode(true);
    compactLinkedTextRows(node, ["prompt", "negative"]);
    const [prompt, negative] = node.widgets ?? [];
    expect(prompt?.computeLayoutSize?.(node)).toEqual({ minHeight: LINKED_ROW_H, maxHeight: LINKED_ROW_H, minWidth: 0 });
    expect(negative?.computeLayoutSize?.(node)).toEqual({ minHeight: 60, minWidth: 0 });
    const out: string[] = [];
    node.onDrawForeground?.(ctx(out));
    expect(out).toEqual([`prompt@20,${46 + LINKED_ROW_H / 2}`]);
  });

  it("leaves unwired boxes and Nodes 2.0 alone", () => {
    (globalThis as { LiteGraph?: Record<string, unknown> }).LiteGraph = { vueNodesMode: true };
    const node = makeNode(true);
    compactLinkedTextRows(node, ["prompt"]);
    expect(node.widgets?.[0]?.computeLayoutSize?.(node)).toEqual({ minHeight: 60, minWidth: 0 });
    const out: string[] = [];
    node.onDrawForeground?.(ctx(out));
    expect(out).toEqual([]);
  });

  it("keeps the node's own foreground drawing", () => {
    const node = makeNode(false);
    const calls: string[] = [];
    node.onDrawForeground = () => { calls.push("own"); };
    compactLinkedTextRows(node, ["prompt"]);
    node.onDrawForeground?.(ctx([]));
    expect(calls).toEqual(["own"]);
  });
});

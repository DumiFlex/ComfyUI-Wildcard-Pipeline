import { beforeEach, describe, expect, it } from "vitest";
import { restoreLastRun, saveLastRun } from "./last-run-cache";
import { nodeFrameRowSeeds, nodeFrameSeeds, nodeLastPicks, nodeLastRefs, nodeLastUsedPerModule, nodeLastUsedSeed } from "./_stashes";

const graph = { id: "g-root", rootGraph: { id: "g-root" } };
const nodeAt = (id: number, g: object = graph) => ({ id, graph: g });

function seed(node: object) {
  nodeLastUsedSeed.set(node, 42);
  nodeLastUsedPerModule.set(node, { m1: 7 });
  nodeFrameSeeds.set(node, new Map([[1, 9]]));
  nodeFrameRowSeeds.set(node, new Map([[1, { u1: 77 }]]));
  nodeLastPicks.set(node, { all: { u1: "opt_a", u2: ["x", "y"] }, frames: new Map([[1, { u1: "opt_b" }]]) });
  nodeLastRefs.set(node, { all: { u3: { seed: 5, picks: { "template@0": "red" } } }, frames: new Map() });
}

describe("last-run cache", () => {
  beforeEach(() => sessionStorage.clear());

  it("brings a node's last run back after a reload (a new node object, same ids)", () => {
    saveLastRun((() => { const n = nodeAt(3); seed(n); return n; })());
    const reloaded = nodeAt(3);
    restoreLastRun(reloaded);
    expect(nodeLastUsedSeed.get(reloaded)).toBe(42);
    expect(nodeLastUsedPerModule.get(reloaded)).toEqual({ m1: 7 });
    expect(nodeFrameSeeds.get(reloaded)?.get(1)).toBe(9);
    expect(nodeFrameRowSeeds.get(reloaded)?.get(1)).toEqual({ u1: 77 });
    expect(nodeLastPicks.get(reloaded)?.all).toEqual({ u1: "opt_a", u2: ["x", "y"] });
    expect(nodeLastPicks.get(reloaded)?.frames.get(1)).toEqual({ u1: "opt_b" });
    expect(nodeLastRefs.get(reloaded)?.all.u3).toEqual({ seed: 5, picks: { "template@0": "red" } });
  });

  it("never overwrites what a run in this page already set", () => {
    const a = nodeAt(4);
    seed(a);
    saveLastRun(a);
    const b = nodeAt(4);
    nodeLastPicks.set(b, { all: { u1: "fresh" }, frames: new Map() });
    restoreLastRun(b);
    expect(nodeLastPicks.get(b)?.all).toEqual({ u1: "fresh" });
  });

  it("keeps nodes of other workflows and subgraphs apart", () => {
    const a = nodeAt(5);
    seed(a);
    saveLastRun(a);
    const other = nodeAt(5, { id: "g-other", rootGraph: { id: "g-other" } });
    restoreLastRun(other);
    expect(nodeLastPicks.has(other)).toBe(false);
    const inSub = nodeAt(5, { id: "sub-1", rootGraph: { id: "g-root" } });
    restoreLastRun(inSub);
    expect(nodeLastPicks.has(inSub)).toBe(false);
  });

  it("ignores a node with no id or graph, and a broken entry", () => {
    expect(() => saveLastRun({})).not.toThrow();
    sessionStorage.setItem("wp.lastRun:g-root:g-root:6", "{not json");
    const n = nodeAt(6);
    restoreLastRun(n);
    expect(nodeLastPicks.has(n)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import {
  allGraphs,
  applyControl,
  controlState,
  ctlInputName,
  focusSpots,
  groupChoices,
  groupKeyTitle,
  pickedGroups,
  sameGroupChoices,
  toggleTargets,
  withSavedGroups,
  type CtlGraph,
  type CtlNode,
} from "./toggle-control";
import { relayTargets, watched, type RelayNode } from "./mode-relay";
import { members, type GroupHostNode } from "./node-group";
import type { ToggleRow, TogglesConfig } from "./toggles";

type Link = { origin_id: number | string; origin_slot: number; target_id?: number | string; target_slot?: number };
type TestGraph = CtlGraph & { groups: NonNullable<CtlGraph["groups"]>; _nodes: CtlNode[]; links: Map<number, Link> };

/** A workflow: a root graph and subgraphs, string ids like current
 *  frontends ("-10" / "-20" for a subgraph's edges). */
function makeWorkflow() {
  let nextLink = 1;
  const subgraphs = new Map<string, CtlGraph>();
  function graph(extra: Partial<CtlGraph> = {}): TestGraph {
    const g: TestGraph = {
      ...extra,
      links: new Map(),
      _nodes: [],
      groups: [],
      getNodeById: (id) => g._nodes.find((n) => String(n.id) === String(id)),
    };
    return g;
  }
  const root = graph({ id: "aaaaaaaa-0000-0000-0000-000000000000", subgraphs });
  root.rootGraph = root;
  function sub(id: string, name: string, inputs: string[] = [], outputs: string[] = []): TestGraph {
    const g = graph({ id, name, rootGraph: root, inputs: inputs.map((n) => ({ name: n })), outputs: outputs.map((n) => ({ name: n })) });
    subgraphs.set(id, g);
    return g;
  }
  function add(g: TestGraph, id: number, extra: Partial<CtlNode> & { outputs?: { name: string; links: number[] }[] } = {}): CtlNode {
    const n = { id: String(id), mode: 0, title: `Node ${id}`, inputs: [], graph: g, pos: [id * 100, 100], size: [80, 40], ...extra } as CtlNode;
    g._nodes.push(n);
    return n;
  }
  function wire(g: TestGraph, fromId: number | string, to: CtlNode, inputName: string, slot = 0): number {
    const id = nextLink++;
    g.links.set(id, { origin_id: String(fromId), origin_slot: slot, target_id: to.id, target_slot: 0 });
    const inp = (to.inputs ??= []).find((i) => i.name === inputName);
    if (inp) inp.link = id;
    else to.inputs?.push({ name: inputName, link: id });
    return id;
  }
  return { root, sub, add, wire };
}

const tog = (id: string, extra: Partial<ToggleRow> = {}): ToggleRow => ({ id, kind: "toggle", name: id, var: id, on: true, pin: false, out: 0, style: "switch", ...extra });
const cfg = (rows: ToggleRow[]): TogglesConfig => ({ version: 1, mode: "any", group_var: "", rows });
const SUB = "bbbbbbbb-1111-1111-1111-111111111111";

describe("mute / bypass across subgraphs", () => {
  it("lists every graph once, the root first, unused definitions too", () => {
    const w = makeWorkflow();
    const s = w.sub(SUB, "Detailer");
    const unused = w.sub("cccccccc-2222-2222-2222-222222222222", "Spare");
    w.add(w.root, 1, { subgraph: s });
    w.add(w.root, 2, { subgraph: s });
    expect(allGraphs(s)).toEqual([w.root, s, unused]);
    expect(allGraphs(null)).toEqual([]);
  });

  it("a toggle in the main graph picks and drives a group inside a subgraph", () => {
    const w = makeWorkflow();
    const s = w.sub(SUB, "Detailer");
    w.add(w.root, 1, { subgraph: s });
    const toggles = w.add(w.root, 2);
    const inner = w.add(s, 3);
    s.groups.push({ title: "Faces", _children: new Set([inner]), _bounding: [0, 0, 100, 100] });
    w.root.groups.push({ title: "Upscale", _children: new Set(), _bounding: [0, 0, 10, 10] });

    const choices = groupChoices(toggles);
    expect(choices).toEqual([
      { value: "Upscale", label: "Upscale" },
      { value: `${SUB}::Faces`, label: "Detailer › Faces" },
    ]);
    expect(toggleTargets(toggles, "t", [`${SUB}::Faces`], false)).toEqual([inner]);
    applyControl(toggles, cfg([tog("t", { on: false, control: "bypass", groups: [`${SUB}::Faces`], hide_dot: true })]));
    expect(inner.mode).toBe(4);
    expect(controlState([inner], "bypass", [`${SUB}::Faces`], false, false)?.hint).toBe("Bypasses now: Node 3, group Faces");
  });

  it("finds a group's nodes by position when litegraph hasn't drawn them yet", () => {
    const w = makeWorkflow();
    const s = w.sub(SUB, "Detailer");
    w.add(w.root, 1, { subgraph: s });
    const toggles = w.add(w.root, 2);
    const inside = w.add(s, 3, { pos: [100, 100], size: [80, 40] });
    w.add(s, 4, { pos: [900, 900], size: [80, 40] });
    // An unopened subgraph: recomputeInsideNodes finds nothing.
    s.groups.push({ title: "Faces", _children: new Set(), recomputeInsideNodes: () => undefined, _bounding: [50, 50, 300, 200], graph: s });
    expect(toggleTargets(toggles, "t", [`${SUB}::Faces`], false)).toEqual([inside]);
  });

  it("a toggle inside a subgraph picks a group of the main graph", () => {
    const w = makeWorkflow();
    const s = w.sub(SUB, "Detailer");
    w.add(w.root, 1, { subgraph: s });
    const toggles = w.add(s, 2);
    const outer = w.add(w.root, 3);
    w.root.groups.push({ title: "Upscale", _children: new Set([outer]), _bounding: [0, 0, 10, 10] });
    expect(groupChoices(toggles)).toEqual([{ value: "root::Upscale", label: "Main graph › Upscale" }]);
    expect(pickedGroups(toggles, ["root::Upscale"]).map((p) => p.graph)).toEqual([w.root]);
    expect(toggleTargets(toggles, "t", ["root::Upscale"], false)).toEqual([outer]);
    // A plain title is the node's own graph, which has no such group.
    expect(toggleTargets(toggles, "t", ["Upscale"], false)).toEqual([]);
  });

  it("a key for a graph that is gone, or a title with :: in it, never throws", () => {
    const w = makeWorkflow();
    const toggles = w.add(w.root, 1);
    const n = w.add(w.root, 2);
    w.root.groups.push({ title: "A::B", _children: new Set([n]), _bounding: [0, 0, 10, 10] });
    expect(toggleTargets(toggles, "t", ["A::B"], false)).toEqual([n]);
    expect(toggleTargets(toggles, "t", ["deadbeef-0000::Gone"], false)).toEqual([]);
    expect(groupKeyTitle("deadbeef-0000::Gone")).toBe("Gone");
    expect(groupKeyTitle("A::B")).toBe("A::B");
    expect(withSavedGroups([{ value: "A", label: "A" }], ["A", "root::Old"])).toEqual([
      { value: "A", label: "A" },
      { value: "root::Old", label: "Old" },
    ]);
    expect(sameGroupChoices([{ value: "a", label: "a" }], [{ value: "a", label: "b" }])).toBe(false);
  });

  it("a dot wired from a subgraph input reaches what feeds it outside, on every instance", () => {
    const w = makeWorkflow();
    const s = w.sub(SUB, "Detailer", ["lora"]);
    const hostA = w.add(w.root, 1, { subgraph: s, inputs: [{ name: "lora", link: null }] });
    const hostB = w.add(w.root, 2, { subgraph: s, inputs: [{ name: "lora", link: null }] });
    const loraA = w.add(w.root, 3);
    const loraB = w.add(w.root, 4);
    w.wire(w.root, loraA.id, hostA, "lora");
    w.wire(w.root, loraB.id, hostB, "lora");
    const toggles = w.add(s, 5);
    w.wire(s, -10, toggles, ctlInputName("t"));
    expect(toggleTargets(toggles, "t")).toEqual([loraA, loraB]);
    applyControl(toggles, cfg([tog("t", { on: false, control: "mute" })]));
    expect([loraA.mode, loraB.mode]).toEqual([2, 2]);
  });

  it("steps out through nested subgraphs, and a WP Node Group's members cross too", () => {
    const w = makeWorkflow();
    const outerSub = w.sub(SUB, "Outer", ["x"]);
    const innerSub = w.sub("dddddddd-3333-3333-3333-333333333333", "Inner", ["x"]);
    const outerHost = w.add(w.root, 1, { subgraph: outerSub, inputs: [{ name: "x", link: null }] });
    const innerHost = w.add(outerSub, 2, { subgraph: innerSub, inputs: [{ name: "x", link: null }] });
    const target = w.add(w.root, 3);
    w.wire(w.root, target.id, outerHost, "x");
    w.wire(outerSub, -10, innerHost, "x");
    const ng = w.add(innerSub, 4, { type: "WP_NodeGroup" });
    w.wire(innerSub, -10, ng, "node_1");
    expect(members(ng as GroupHostNode)).toEqual([target]);
  });

  it("a Mode Relay inside a subgraph watches and sets nodes outside it", () => {
    const w = makeWorkflow();
    const s = w.sub(SUB, "Detailer", ["in"], ["out"]);
    const host = w.add(w.root, 1, { subgraph: s, inputs: [{ name: "in", link: null }], outputs: [{ name: "out", links: [] }] });
    const watchedNode = w.add(w.root, 2);
    const target = w.add(w.root, 3);
    w.wire(w.root, watchedNode.id, host, "in");
    // host.out → target in the main graph
    const outLink = w.wire(w.root, host.id, target, "x");
    (host as { outputs?: { name: string; links: number[] }[] }).outputs = [{ name: "out", links: [outLink] }];
    const relay = w.add(s, 4, { outputs: [{ name: "WP_NODES", links: [] }] }) as RelayNode;
    w.wire(s, -10, relay, "watch_1");
    const toOut = 900;
    s.links.set(toOut, { origin_id: relay.id, origin_slot: 0, target_id: "-20", target_slot: 0 });
    relay.outputs = [{ links: [toOut] }];
    expect(watched(relay)).toEqual([watchedNode]);
    expect(relayTargets(relay)).toEqual([target]);
  });

  it("focus spots carry their graph, and All targets only frames one graph", () => {
    const w = makeWorkflow();
    const s = w.sub(SUB, "Detailer");
    w.add(w.root, 1, { subgraph: s });
    const toggles = w.add(w.root, 2);
    const near = w.add(w.root, 3);
    w.wire(w.root, near.id, toggles, ctlInputName("t"));
    const inner = w.add(s, 4);
    s.groups.push({ title: "Faces", _children: new Set([inner]), _bounding: [0, 0, 100, 100] });
    const spots = focusSpots(toggles, "t", [`${SUB}::Faces`]);
    expect(spots.map((p) => [p.key, p.label, p.graph === s])).toEqual([
      ["n:3", "Node 3", false],
      [`g:${SUB}:0`, "Detailer › Faces", true],
    ]);
  });
});

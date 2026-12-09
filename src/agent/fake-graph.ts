/**
 * A litegraph-shaped graph built from plain JSON, so the canvas walkers and
 * conflict scans run in Node without ComfyUI. The Python side
 * (`wp_agent/checks.py`) sends the workflow flattened: subgraphs spliced in,
 * Reroutes removed, every node id a number.
 */
import type { LiteGraphLike, LiteLink, LiteNodeLike } from "../extension/graph";

export interface PlainNode {
  id: number;
  type: string;
  mode?: number;
  title?: string;
  inputs?: { name: string; link: number | null; type?: string }[];
  outputs?: { name: string; links?: number[] | null; type?: string }[];
  widgets?: { name: string; value: unknown }[];
}

export interface PlainGraph {
  nodes: PlainNode[];
  links: LiteLink[];
}

export function fakeGraph(plain: PlainGraph): LiteGraphLike {
  const byId = new Map<number, LiteNodeLike>();
  const links: Record<number, LiteLink> = {};
  for (const l of plain.links) links[l.id] = { ...l };
  const graph: LiteGraphLike = {
    _nodes: [],
    links,
    getNodeById: (id) => byId.get(Number(id)) ?? null,
  };
  for (const n of plain.nodes) {
    const node: LiteNodeLike = {
      id: n.id,
      type: n.type,
      mode: n.mode ?? 0,
      title: n.title ?? n.type,
      inputs: (n.inputs ?? []).map((i) => ({ ...i })),
      outputs: (n.outputs ?? []).map((o) => ({ ...o, links: o.links ? [...o.links] : [] })),
      widgets: (n.widgets ?? []).map((w) => ({ ...w })),
      graph,
    };
    byId.set(n.id, node);
    graph._nodes.push(node);
  }
  return graph;
}

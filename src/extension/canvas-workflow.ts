/**
 * The open workflow as the assistant may read it (`read_workflow`): the WP
 * nodes, what they are wired to, and what the canvas scans say about them.
 * Loaded only when the manager asks (`answerCanvasFacts`).
 *
 * Nothing private of other nodes leaves the tab: a node that isn't ours
 * stays only when a wire joins it to one that is, as its type, title and
 * sockets, without a single widget value. Notes and bookmarks are left out.
 */
import { graphFindings, type CanvasFinding } from "./graph-findings";
import type { LiteGraphLike, LiteNodeLike } from "./graph";

/** WP nodes with nothing to run (`wp_agent/nodes.py:FRONTEND_ONLY`). */
const NO_RUN = new Set(["WP_Note", "WP_Bookmark", "WP_NodeGroup", "WP_ModeRelay"]);

type Raw = Record<string, unknown>;
type RawLink = unknown[] | Raw;
interface RawGraph { nodes?: Raw[]; links?: RawLink[]; definitions?: { subgraphs?: Raw[] } }

export interface SentNode {
  id: number | string;
  type: string;
  title?: string;
  mode?: number;
  inputs?: unknown;
  outputs?: unknown;
  widgets_values?: unknown;
  properties?: Record<string, unknown>;
}
export interface SentGraph { id?: string; nodes: SentNode[]; links: RawLink[] }
export interface SentWorkflow extends SentGraph { definitions?: { subgraphs: SentGraph[] } }

export interface CanvasWorkflow {
  workflow: SentWorkflow;
  findings: CanvasFinding[];
  /** Ids of the selected WP nodes ("12", "7:3" inside a subgraph). */
  selected: string[];
  /** Nodes of other packs that were left out. */
  left_out: number;
}

const isWp = (type: unknown): boolean => typeof type === "string" && type.startsWith("WP_") && !NO_RUN.has(type);
const isReroute = (type: unknown): boolean => type === "Reroute";

/** A link's two ends, from either saved form. */
function ends(l: RawLink): [string, string] {
  return Array.isArray(l) ? [String(l[1]), String(l[3])] : [String(l.origin_id), String(l.target_id)];
}

/** Socket names, types and links; a wired widget's socket carries no value. */
function sockets(raw: unknown): unknown {
  if (!Array.isArray(raw)) return [];
  return (raw as Raw[]).map((s) => ({ name: s.name, type: s.type, ...("link" in s ? { link: s.link } : {}), ...("links" in s ? { links: s.links } : {}) }));
}

function trim(graph: RawGraph, wpSubgraphs: ReadonlySet<string>, wpInner: ReadonlyMap<string, ReadonlySet<string>>): { sent: SentGraph; dropped: number } {
  const nodes = graph.nodes ?? [];
  const links = graph.links ?? [];
  const kept = new Set(nodes.filter((n) => isWp(n.type) || wpSubgraphs.has(String(n.type))).map((n) => String(n.id)));
  const byId = new Map(nodes.map((n) => [String(n.id), n]));
  // One wire away, and on through Reroutes.
  const todo = [...kept];
  while (todo.length) {
    const id = todo.pop();
    for (const l of links) {
      const [a, b] = ends(l);
      const other = a === id ? b : b === id ? a : null;
      if (other === null || kept.has(other) || !byId.has(other)) continue;
      if (NO_RUN.has(String(byId.get(other)?.type))) continue;
      kept.add(other);
      if (isReroute(byId.get(other)?.type)) todo.push(other);
    }
  }
  const out: SentNode[] = [];
  for (const n of nodes) {
    if (!kept.has(String(n.id))) continue;
    const type = String(n.type);
    const node: SentNode = {
      id: n.id as number | string, type, mode: Number(n.mode) || 0,
      inputs: sockets(n.inputs), outputs: sockets(n.outputs),
    };
    if (typeof n.title === "string") node.title = n.title;
    if (isWp(type)) {
      node.widgets_values = n.widgets_values;
      node.properties = (n.properties ?? {}) as Record<string, unknown>;
    } else {
      // A subgraph's promoted widgets: only the ones that belong to WP nodes.
      const inner = wpInner.get(type);
      const proxies = (n.properties as Raw | undefined)?.proxyWidgets;
      if (inner && Array.isArray(proxies) && Array.isArray(n.widgets_values)) {
        const values = n.widgets_values as unknown[];
        const mine = proxies.map((p, i) => ({ p: p as unknown, v: values[i], i }))
          .filter(({ p, i }) => Array.isArray(p) && inner.has(String(p[0])) && i < values.length);
        node.properties = { proxyWidgets: mine.map((x) => x.p) };
        node.widgets_values = mine.map((x) => x.v);
      }
    }
    out.push(node);
  }
  const sentLinks = links.filter((l) => ends(l).every((id) => kept.has(id) || id === "-10" || id === "-20"));
  const dropped = nodes.filter((n) => !kept.has(String(n.id)) && !NO_RUN.has(String(n.type))).length;
  return { sent: { nodes: out, links: sentLinks }, dropped };
}

/** The saved form of a workflow, cut down to what the assistant may read. */
export function trimWorkflow(raw: RawGraph): { workflow: SentWorkflow; left_out: number } {
  const defs = (raw.definitions?.subgraphs ?? []).filter((d) => d && typeof d === "object");
  const nodesOf = (d: Raw): Raw[] => (Array.isArray(d.nodes) ? (d.nodes as Raw[]) : []);
  // Subgraphs with a WP node somewhere inside, however deep.
  const wp = new Set<string>();
  for (let grew = true; grew;) {
    grew = false;
    for (const d of defs) {
      const id = String(d.id);
      if (!wp.has(id) && nodesOf(d).some((n) => isWp(n.type) || wp.has(String(n.type)))) {
        wp.add(id);
        grew = true;
      }
    }
  }
  const inner = new Map(defs.map((d) => [
    String(d.id), new Set(nodesOf(d).filter((n) => isWp(n.type)).map((n) => String(n.id))),
  ]));
  const top = trim(raw, wp, inner);
  let left = top.dropped;
  const subgraphs = defs.filter((d) => wp.has(String(d.id))).map((d) => {
    const got = trim(d as RawGraph, wp, inner);
    left += got.dropped;
    return { id: String(d.id), ...got.sent };
  });
  return { workflow: { ...top.sent, ...(subgraphs.length ? { definitions: { subgraphs } } : {}) }, left_out: left };
}

type LiveGraph = LiteGraphLike & { serialize?: () => unknown };

/** Selected WP nodes on the graph the user looks at, by id path. */
function selectedIds(root: LiteGraphLike, selected: ReadonlySet<LiteNodeLike>): string[] {
  const out: string[] = [];
  const walk = (g: LiteGraphLike, prefix: string): void => {
    for (const n of g._nodes ?? []) {
      if (selected.has(n) && isWp(n.type)) out.push(`${prefix}${n.id}`);
      if (n.subgraph) walk(n.subgraph, `${prefix}${n.id}:`);
    }
  };
  walk(root, "");
  return out;
}

export function readCanvasWorkflow(
  root: LiveGraph, selected: ReadonlySet<LiteNodeLike>, library: ReadonlySet<string>,
): CanvasWorkflow | null {
  if (typeof root.serialize !== "function") return null;
  const { workflow, left_out } = trimWorkflow(root.serialize() as RawGraph);
  return {
    // Plain data: a channel refuses proxies and functions.
    workflow: JSON.parse(JSON.stringify(workflow)) as SentWorkflow,
    findings: graphFindings(root, library), selected: selectedIds(root, selected), left_out,
  };
}

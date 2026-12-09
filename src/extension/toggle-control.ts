/**
 * WP Toggles mute / bypass control — frontend only, the run never sees it.
 *
 * A toggle with `control` ("mute" | "bypass") gets an input `ctl_<id>` in
 * front of its row (`field-sockets.ts`). Whatever is wired there is a
 * target: the node itself, or every member of a WP Node Group (followed
 * through reroutes and nested groups). Canvas groups named in the toggle's
 * `groups` add the nodes inside them. When the toggle is on its targets run
 * (mode 0); off (or off by `needs` / Pick one) they are muted (2) or
 * bypassed (4). `invert` swaps the two: on mutes / bypasses. A subgraph node takes the mode down into its inner nodes, as
 * ComfyUI does not do that itself (same as rgthree's `changeModeOfNodes`).
 *
 * Subgraphs both ways: a dot wired from a subgraph's input steps out to
 * whatever feeds that input on every node using the subgraph
 * (`originsOf`), and the group picker lists the groups of every graph in
 * the workflow (`groupChoices`). A group of the node's own graph is saved
 * by its title (as before); one elsewhere as `<graph>::<title>`
 * (`root` for the main graph, else the subgraph's id).
 *
 * The control links are real links on a server node, so `stripControlInputs`
 * drops them from the prompt (else the server would run the targets first).
 *
 * Modes are written only when a toggle flips or its wiring / control
 * changes, never while a workflow loads (the saved modes are already right).
 */
import { effectiveToggles, hasCtlDot, toggleRows, type ToggleControl, type TogglesConfig } from "./toggles";
import { inputLinkId } from "./slot-links";

export const CTL_PREFIX = "ctl_";
export const NODE_GROUP_TYPE = "WP_NodeGroup";
/** LiteGraph modes. */
export const MODE_ALWAYS = 0;
export const MODE_NEVER = 2;
export const MODE_BYPASS = 4;

export const ctlInputName = (toggleId: string): string => `${CTL_PREFIX}${toggleId}`;
export const isCtlInput = (name: string): boolean => name.startsWith(CTL_PREFIX);

export interface CtlLink { origin_id: number | string; origin_slot?: number }
export interface CtlInput { name: string; link?: number | null; type?: string }
export interface CtlNode {
  id: number | string;
  type?: string;
  mode?: number;
  title?: string;
  inputs?: CtlInput[];
  graph?: CtlGraph | null;
  subgraph?: CtlGraph | null;
  isVirtualNode?: boolean;
  properties?: Record<string, unknown>;
  pos?: ArrayLike<number>;
  size?: ArrayLike<number>;
  getBounding?: (out?: Float32Array) => ArrayLike<number>;
}
export interface CtlGroup {
  title?: string;
  /** `[w, h]`; older litegraph keeps it in `_bounding[2..3]`. */
  size?: ArrayLike<number>;
  pos?: ArrayLike<number>;
  _bounding?: ArrayLike<number>;
  recomputeInsideNodes?: () => void;
  _children?: Iterable<unknown>;
  nodes?: Iterable<unknown>;
  /** The graph the group is in. */
  graph?: CtlGraph | null;
}
export interface CtlGraph {
  links?: Record<string | number, CtlLink | undefined> | Map<string | number, CtlLink>;
  getNodeById?: (id: number | string) => CtlNode | null | undefined;
  groups?: CtlGroup[];
  _groups?: CtlGroup[];
  /** A subgraph's UUID (current litegraph gives the root one too). */
  id?: string;
  /** A subgraph's name, as its breadcrumb shows it. */
  name?: string;
  /** Every graph's root (the root returns itself). */
  rootGraph?: CtlGraph | null;
  nodes?: CtlNode[];
  _nodes?: CtlNode[];
  /** The root's subgraph definitions, by id. */
  subgraphs?: Map<string, CtlGraph> | null;
  /** A subgraph's input slots (litegraph `Subgraph.inputs`). */
  inputs?: { name?: string }[];
  outputs?: { name?: string }[];
}

export function offMode(control: ToggleControl): number {
  return control === "mute" ? MODE_NEVER : MODE_BYPASS;
}

function linkById(graph: CtlGraph, id: number | string): CtlLink | undefined {
  const links = graph.links;
  if (!links) return undefined;
  if (links instanceof Map) return links.get(id);
  return links[id as number];
}

// ── graphs of the workflow ────────────────────────────────────────────

/** Ids of a subgraph's boundary nodes (numbers in older litegraph, strings
 *  such as "-10" in current frontends). */
const SUBGRAPH_INPUT_ID = -10;
const SUBGRAPH_OUTPUT_ID = -20;
const BOUNDARY_LIMIT = 16;

export function isBoundaryId(id: unknown, want: number): boolean {
  return id === want || (typeof id === "string" && id !== "" && Number(id) === want);
}

function nodesOf(g: CtlGraph): CtlNode[] {
  return g._nodes ?? g.nodes ?? [];
}

/** The root of `g` (current litegraph keeps it on `rootGraph`). */
export function rootOf(g: CtlGraph): CtlGraph {
  return g.rootGraph ?? g;
}

/** Every graph of the workflow `g` is in: the root first, then each
 *  subgraph (definitions with no node using them included). */
export function allGraphs(g: CtlGraph | null | undefined): CtlGraph[] {
  if (!g) return [];
  const root = rootOf(g);
  const out: CtlGraph[] = [];
  const seen = new Set<CtlGraph>();
  const visit = (x: CtlGraph | null | undefined): void => {
    if (!x || seen.has(x) || out.length > 256) return;
    seen.add(x);
    out.push(x);
    for (const n of nodesOf(x)) visit(n.subgraph);
    if (x === root) for (const s of x.subgraphs?.values() ?? []) visit(s);
  };
  visit(root);
  if (!seen.has(g)) visit(g);
  return out;
}

/** What a toggle's targets depend on besides links and titles: every
 *  group's rect and every node's place and size, across the workflow (a
 *  node dragged into a group joins it). Numbers pushed into `out`; a poll
 *  compares two of these before redoing the group walks. */
export function layoutKey(g: CtlGraph | null | undefined, out: unknown[] = []): unknown[] {
  for (const x of allGraphs(g)) {
    out.push(x);
    for (const gr of x._groups ?? x.groups ?? []) {
      const r = groupRect(gr);
      out.push(gr, gr.title);
      if (r) out.push(r[0], r[1], r[2], r[3]);
    }
    for (const n of nodesOf(x)) {
      out.push(n, n.mode, n.pos?.[0], n.pos?.[1], n.size?.[0], n.size?.[1]);
    }
  }
  return out;
}

/** The nodes using subgraph `sub` (one per instance), across the workflow. */
export function subgraphHosts(sub: CtlGraph): CtlNode[] {
  return allGraphs(sub).flatMap((g) => nodesOf(g).filter((n) => n.subgraph === sub));
}

/** The host input that subgraph input `slot` stands for. */
function hostInput(sub: CtlGraph, host: CtlNode, slot: number): CtlInput | undefined {
  const name = sub.inputs?.[slot]?.name;
  return (name ? host.inputs?.find((i) => i.name === name) : undefined) ?? host.inputs?.[slot];
}

/**
 * Every node wired into `input`. A wire from a subgraph's input steps out to
 * what feeds that input on each node using the subgraph (so a toggle inside
 * a subgraph can drive a node outside it), to any depth.
 */
export function originsOf(node: CtlNode, input: CtlInput | undefined, depth = 0): CtlNode[] {
  const graph = node.graph;
  const linkId = inputLinkId(input);
  if (!graph || linkId == null) return [];
  const link = linkById(graph, linkId);
  if (!link) return [];
  if (isBoundaryId(link.origin_id, SUBGRAPH_INPUT_ID)) {
    if (depth >= BOUNDARY_LIMIT) return [];
    const slot = link.origin_slot ?? 0;
    return subgraphHosts(graph).flatMap((host) => originsOf(host, hostInput(graph, host, slot), depth + 1));
  }
  const n = graph.getNodeById?.(link.origin_id);
  return n ? [n] : [];
}

/** The node wired into `input` (the first, past a subgraph's edge), or null. */
export function originOf(node: CtlNode, input: CtlInput | undefined): CtlNode | null {
  return originsOf(node, input)[0] ?? null;
}

/**
 * The nodes one output link `targetId` / `slot` of `graph` lands on: a link
 * into a subgraph's output steps out to where that output goes on each node
 * using the subgraph.
 */
export function linkTargets(
  graph: CtlGraph,
  targetId: number | string | undefined,
  slot: number | undefined,
  depth = 0,
): CtlNode[] {
  if (targetId == null) return [];
  if (!isBoundaryId(targetId, SUBGRAPH_OUTPUT_ID)) {
    const n = graph.getNodeById?.(targetId);
    return n ? [n] : [];
  }
  if (depth >= BOUNDARY_LIMIT) return [];
  const name = graph.outputs?.[slot ?? 0]?.name;
  const out: CtlNode[] = [];
  for (const host of subgraphHosts(graph)) {
    const hostGraph = host.graph;
    const outputs = (host as { outputs?: ({ name?: string; links?: (number | string)[] | null })[] }).outputs;
    const o = (name ? outputs?.find((x) => x.name === name) : undefined) ?? outputs?.[slot ?? 0];
    if (!hostGraph || !o) continue;
    for (const id of o.links ?? []) {
      const l = linkById(hostGraph, id) as (CtlLink & { target_id?: number | string; target_slot?: number }) | undefined;
      out.push(...linkTargets(hostGraph, l?.target_id, l?.target_slot, depth + 1));
    }
  }
  return out;
}

const isPassThrough = (n: CtlNode): boolean => n.type === NODE_GROUP_TYPE || n.type === "Reroute";

/**
 * Real nodes behind `start`: a WP Node Group or reroute stands for whatever
 * is wired into it (followed to any depth, loops cut), anything else is a
 * target itself.
 */
export function expandTargets(start: CtlNode | null, seen = new Set<CtlNode>()): CtlNode[] {
  if (!start || seen.has(start)) return [];
  seen.add(start);
  if (!isPassThrough(start)) return [start];
  const wired = (start.inputs ?? []).flatMap((inp) => originsOf(start, inp).flatMap((o) => expandTargets(o, seen)));
  if (start.type !== NODE_GROUP_TYPE || wired.some((n) => !n.isVirtualNode)) return wired;
  // Nothing real wired in (a WP Mode Relay driving it doesn't count): a WP
  // Node Group inside a canvas group stands for every node of that group,
  // like rgthree's Repeater. Nodes it gathers are followed the same way.
  const groups = coveredGroupsOf(start);
  if (!groups.length) return wired;
  // Nodes a wired-in relay watches stay out, so the relay never sets the
  // mode it reads (a "muted → run" relay would flip forever).
  for (const r of wired) for (const inp of r.inputs ?? []) for (const w of originsOf(r, inp)) seen.add(w);
  return [...wired, ...coveredNodes(start, groups).flatMap((n) => expandTargets(n, seen))];
}

function nodesOfGroup(group: CtlGroup): CtlNode[] {
  group.recomputeInsideNodes?.();
  const kids = [...(group._children ?? group.nodes ?? [])];
  const found = kids.filter((k): k is CtlNode => !!k && typeof k === "object" && "id" in k && "mode" in k);
  // litegraph tests a node's `boundingRect`, which stays empty until the
  // node is drawn: a group in a subgraph nobody has opened yet reads as
  // empty. Its graph's nodes are tested by their centre here as well.
  const rect = group.graph ? groupRect(group) : null;
  if (!rect || !group.graph) return found;
  const have = new Set(found);
  for (const n of nodesOf(group.graph)) {
    if (have.has(n)) continue;
    const r = nodeRect(n);
    if (!r) continue;
    const cx = r[0] + r[2] / 2;
    const cy = r[1] + r[3] / 2;
    if (cx >= rect[0] && cx <= rect[0] + rect[2] && cy >= rect[1] && cy <= rect[1] + rect[3]) {
      have.add(n);
      found.push(n);
    }
  }
  return found;
}

function groupArea(group: CtlGroup): number {
  const w = group.size?.[0] ?? group._bounding?.[2] ?? Infinity;
  const h = group.size?.[1] ?? group._bounding?.[3] ?? Infinity;
  return w * h;
}

/**
 * Which canvas groups an unwired WP Node Group covers
 * (`node.properties.wp_covers`):
 * - `smallest` (default): the smallest group it sits in, nested groups included;
 * - `all`: every group it sits in;
 * - `own`: the smallest group, minus the nodes of groups nested in it.
 */
export type GroupCovers = "smallest" | "all" | "own";
export const COVERS_PROP = "wp_covers";

export function coversOf(node: CtlNode): GroupCovers {
  const v = node.properties?.[COVERS_PROP];
  return v === "all" || v === "own" ? v : "smallest";
}

function graphGroupsOf(graph: CtlGraph | null | undefined): CtlGroup[] {
  return graph?.groups ?? graph?._groups ?? [];
}

function graphGroups(node: CtlNode): CtlGroup[] {
  return graphGroupsOf(node.graph);
}

/** Canvas groups `node` sits in, smallest first. */
export function groupsAround(node: CtlNode): CtlGroup[] {
  return graphGroups(node)
    .filter((g) => nodesOfGroup(g).includes(node))
    .sort((a, b) => groupArea(a) - groupArea(b));
}

/** The smallest canvas group `node` sits in, or null. */
export function innermostGroupOf(node: CtlNode): CtlGroup | null {
  return groupsAround(node)[0] ?? null;
}

function coveredGroupsOf(node: CtlNode): CtlGroup[] {
  const around = groupsAround(node);
  return coversOf(node) === "all" ? around : around.slice(0, 1);
}

/** The nodes of `groups` the group node covers, `own` leaving out nested groups' nodes. */
function coveredNodes(node: CtlNode, groups: readonly CtlGroup[]): CtlNode[] {
  const found = new Set<CtlNode>();
  for (const g of groups) for (const n of nodesOfGroup(g)) found.add(n);
  if (coversOf(node) !== "own" || !groups[0]) return [...found];
  const outer = groups[0];
  const area = groupArea(outer);
  const inner = graphGroups(node).filter((h) => h !== outer && groupArea(h) < area);
  const nested = new Set<CtlNode>();
  for (const h of inner) {
    const kids = nodesOfGroup(h);
    // A group nested in this one: all its nodes sit in this one too.
    if (kids.length && kids.every((k) => found.has(k))) for (const k of kids) nested.add(k);
  }
  return [...found].filter((n) => !nested.has(n));
}

/**
 * The canvas groups a WP Node Group stands for when nothing real is wired
 * into it (see `coversOf`), smallest first. Empty otherwise.
 */
export function canvasGroupsOf(node: CtlNode): CtlGroup[] {
  if (node.type !== NODE_GROUP_TYPE) return [];
  const seen = new Set<CtlNode>([node]);
  const wired = (node.inputs ?? []).flatMap((inp) => originsOf(node, inp).flatMap((o) => expandTargets(o, seen)));
  if (wired.some((n) => !n.isVirtualNode)) return [];
  return coveredGroupsOf(node);
}

/** The first group of `canvasGroupsOf`, or null. */
export function canvasGroupOf(node: CtlNode): CtlGroup | null {
  return canvasGroupsOf(node)[0] ?? null;
}

/** Canvas groups of `graph` by title (several may share one). */
export function groupsByTitle(graph: CtlGraph | null | undefined, titles: readonly string[]): CtlGroup[] {
  if (!graph || !titles.length) return [];
  const all = graph.groups ?? graph._groups ?? [];
  return all.filter((g) => titles.includes(g.title ?? ""));
}

/** Titles of the canvas groups in `graph`, for the edit panel. */
export function groupTitles(graph: CtlGraph | null | undefined): string[] {
  const all = graph?.groups ?? graph?._groups ?? [];
  return [...new Set(all.map((g) => g.title ?? "").filter(Boolean))];
}

// ── groups across the workflow ────────────────────────────────────────

export const GROUP_KEY_SEP = "::";
export const ROOT_GRAPH_KEY = "root";
export const MAIN_GRAPH_NAME = "Main graph";

/** One group the picker offers: `value` is what gets saved. */
export interface GroupChoice { value: string; label: string }

function graphKey(g: CtlGraph): string {
  return g === rootOf(g) ? ROOT_GRAPH_KEY : String(g.id ?? "");
}

function graphName(g: CtlGraph): string {
  return g === rootOf(g) ? MAIN_GRAPH_NAME : g.name || "Subgraph";
}

/** A saved key's graph part and title, or null for a plain title (a group
 *  of the node's own graph). */
function splitKey(key: string): { graph: string; title: string } | null {
  const at = key.indexOf(GROUP_KEY_SEP);
  if (at <= 0) return null;
  const graph = key.slice(0, at);
  // A title with "::" in it stays a title unless the front is a graph key.
  if (graph !== ROOT_GRAPH_KEY && !/^[0-9a-f-]{8,}$/i.test(graph)) return null;
  return { graph, title: key.slice(at + GROUP_KEY_SEP.length) };
}

/** The title a saved group key names (for hints and labels). */
export function groupKeyTitle(key: string): string {
  return splitKey(key)?.title ?? key;
}

/**
 * Every canvas group the picker offers for `node`: its own graph's groups by
 * title first, then the groups of every other graph of the workflow (the
 * main graph and each subgraph), labelled `<graph> › <title>`.
 */
export function groupChoices(node: CtlNode): GroupChoice[] {
  const own = node.graph;
  if (!own) return [];
  const out: GroupChoice[] = groupTitles(own).map((t) => ({ value: t, label: t }));
  for (const g of allGraphs(own)) {
    if (g === own) continue;
    const key = graphKey(g);
    if (!key) continue;
    for (const t of groupTitles(g)) out.push({ value: `${key}${GROUP_KEY_SEP}${t}`, label: `${graphName(g)} › ${t}` });
  }
  return out;
}

/** Whether two picker lists are the same (for the poll). */
export function sameGroupChoices(a: readonly GroupChoice[], b: readonly GroupChoice[]): boolean {
  return a.length === b.length && a.every((c, i) => c.value === b[i]?.value && c.label === b[i]?.label);
}

/** `choices` plus any saved key no graph has any more (labelled by its
 *  title), so the picker still shows and can drop it. */
export function withSavedGroups(choices: readonly GroupChoice[], saved: Iterable<string>): GroupChoice[] {
  const out = [...choices];
  const have = new Set(out.map((c) => c.value));
  for (const k of saved) {
    if (have.has(k)) continue;
    have.add(k);
    out.push({ value: k, label: groupKeyTitle(k) });
  }
  return out;
}

/** A canvas group a toggle names, with the graph it is in. */
export interface PickedGroup { group: CtlGroup; graph: CtlGraph }

/** The canvas groups `keys` name for `node` (see `groupChoices`). */
export function pickedGroups(node: CtlNode, keys: readonly string[]): PickedGroup[] {
  const own = node.graph;
  if (!own || !keys.length) return [];
  const out: PickedGroup[] = [];
  const seen = new Set<CtlGroup>();
  const add = (graph: CtlGraph, title: string): void => {
    for (const group of groupsByTitle(graph, [title])) {
      if (seen.has(group)) continue;
      seen.add(group);
      out.push({ group, graph });
    }
  };
  let graphs: CtlGraph[] | null = null;
  for (const key of keys) {
    const q = splitKey(key);
    if (!q) {
      add(own, key);
      continue;
    }
    graphs ??= allGraphs(own);
    const g = graphs.find((x) => graphKey(x) === q.graph);
    if (g) add(g, q.title);
  }
  return out;
}

/** Everything one toggle drives (never the toggles node itself). `dot`
 *  false: only its groups, whatever the (going) control input still holds. */
export function toggleTargets(node: CtlNode, toggleId: string, groups: readonly string[] = [], dot = true): CtlNode[] {
  const input = dot ? node.inputs?.find((i) => i.name === ctlInputName(toggleId)) : undefined;
  const found = new Set<CtlNode>(originsOf(node, input).flatMap((o) => expandTargets(o)));
  for (const { group } of pickedGroups(node, groups)) for (const n of nodesOfGroup(group)) found.add(n);
  found.delete(node);
  return [...found].filter((n) => !n.isVirtualNode);
}

/** Whether toggle state `on` (after needs / Pick one) drives its targets
 *  off, given `invert`. */
export function drivesOff(on: boolean, invert: boolean | undefined): boolean {
  return invert ? on : !on;
}

/** Set `mode` on `n` and, for a subgraph node, on every node inside it.
 *  Returns how many nodes changed. */
export function setMode(n: CtlNode, mode: number): number {
  let changed = 0;
  if (n.mode !== mode) {
    // Not `changeMode()`: it accepts only modes 0..3 and ignores bypass (4).
    n.mode = mode;
    changed++;
  }
  const inner = n.subgraph ? nodesOf(n.subgraph) : [];
  for (const m of inner) changed += setMode(m, mode);
  return changed;
}

/**
 * Bring every controlled toggle's targets in line with `cfg`: on → mode 0,
 * off → its control's mode. `only` limits it to some toggles. Returns how
 * many nodes changed. `onlyNodes` limits it to some targets.
 */
export function applyControl(
  node: CtlNode,
  cfg: TogglesConfig,
  only?: ReadonlySet<string>,
  onlyNodes?: ReadonlySet<CtlNode>,
): number {
  const eff = effectiveToggles(cfg);
  // Off wins: a node several toggles drive runs only while every one of
  // them lets it run; mute beats bypass. So the result never depends on
  // which toggle flipped last.
  const wanted = new Map<CtlNode, number>();
  const touched = new Set<CtlNode>();
  for (const t of toggleRows(cfg)) {
    if (!t.control) continue;
    const mode = drivesOff(!!eff.get(t.id), t.invert) ? offMode(t.control) : MODE_ALWAYS;
    for (const target of toggleTargets(node, t.id, t.groups, !t.hide_dot)) {
      wanted.set(target, strongerMode(wanted.get(target), mode));
      if ((!only || only.has(t.id)) && (!onlyNodes || onlyNodes.has(target))) touched.add(target);
    }
  }
  let changed = 0;
  for (const target of touched) changed += setMode(target, wanted.get(target) ?? MODE_ALWAYS);
  return changed;
}

/** Of two wanted modes, the one that keeps the node off: mute, then bypass, then run. */
export function strongerMode(a: number | undefined, b: number): number {
  const rank = (m: number | undefined): number => (m === MODE_NEVER ? 2 : m === MODE_BYPASS ? 1 : 0);
  return a !== undefined && rank(a) >= rank(b) ? a : b;
}

/** Let nodes a toggle stops driving run again, when they still have the
 *  mode it gave them (a mode set by hand is left alone). */
export function releaseTargets(targets: readonly CtlNode[], control: ToggleControl): number {
  const off = offMode(control);
  let changed = 0;
  for (const t of targets) if (t.mode === off) changed += setMode(t, MODE_ALWAYS);
  return changed;
}

/** The `ctl_*` inputs `cfg` wants on the node, in row order. */
export function wantedCtlInputs(cfg: TogglesConfig): string[] {
  return toggleRows(cfg).filter(hasCtlDot).map((t) => ctlInputName(t.id));
}

interface PromptEntry { class_type?: string; inputs?: Record<string, unknown> }

/** Nodes whose `ctl_*` inputs are control links (WP Toggles, and WP
 *  Slider's levels, `slider-control.ts`). */
const CTL_NODE_TYPES = new Set(["WP_Toggles", "WP_Slider", "WP_Slider2D", "WP_Slider3D"]);

/** Drop control links from an API prompt (`graphToPrompt().output`). */
export function stripControlInputs(output: Record<string, PromptEntry | undefined> | null | undefined): void {
  for (const entry of Object.values(output ?? {})) {
    if (!CTL_NODE_TYPES.has(entry?.class_type ?? "") || !entry?.inputs) continue;
    for (const key of Object.keys(entry.inputs)) if (isCtlInput(key)) delete entry.inputs[key];
  }
}

/** A toggle's control state for its row icon. `active`: it is muting /
 *  bypassing its targets right now. */
export interface ControlState {
  control: ToggleControl;
  active: boolean;
  /** What the tooltip says. */
  hint: string;
}

/** Row icon state, or null while nothing is wired and no group is picked. */
export function controlState(
  targets: readonly CtlNode[],
  control: ToggleControl,
  groups: readonly string[],
  on: boolean,
  invert: boolean | undefined,
): ControlState | null {
  if (!targets.length && !groups.length) return null;
  const off = drivesOff(on, invert);
  const word = control === "mute" ? "Mutes" : "Bypasses";
  const verb = off ? `${word} now` : `${word} when ${invert ? "on" : "off"}`;
  const names = targets.slice(0, 4).map((n) => n.title || `#${n.id}`);
  if (targets.length > 4) names.push(`${targets.length - 4} more`);
  if (groups.length) names.push(groups.length === 1 ? `group ${groupKeyTitle(groups[0] ?? "")}` : `${groups.length} groups`);
  return { control, active: off, hint: `${verb}: ${names.join(", ")}` };
}

// ── focus: show a toggle's targets on the canvas ──────────────────────

/** `[x, y, w, h]` in canvas units. */
export type CanvasRect = [number, number, number, number];

/** One place the row's mute / bypass button can show: a node it drives,
 *  a canvas group, or (several places) all of them at once. */
export interface FocusSpot {
  key: string;
  label: string;
  kind: "node" | "group" | "all";
  /** Nodes it holds (a group's or all of them); 1 for a node. */
  count: number;
  rect: CanvasRect;
  /** The graph it is in (a group or node in a subgraph, or out in the
   *  main graph), opened before the glide. */
  graph?: CtlGraph | null | undefined;
}

/** A focus place as the row lists it (no rect: read again on the click). */
export type FocusSpotView = Pick<FocusSpot, "key" | "label" | "kind" | "count">;

/** Title bar height LiteGraph draws above `pos` when a node has no `getBounding`. */
const TITLE_H = 30;

export function nodeRect(n: CtlNode): CanvasRect | null {
  try {
    const b = n.getBounding?.(new Float32Array(4));
    if (b && b.length >= 4 && (b[2] ?? 0) > 0) return [b[0] ?? 0, b[1] ?? 0, b[2] ?? 0, b[3] ?? 0];
  } catch { /* a half-built node: fall back to pos + size */ }
  if (!n.pos || !n.size) return null;
  return [n.pos[0] ?? 0, (n.pos[1] ?? 0) - TITLE_H, n.size[0] ?? 0, (n.size[1] ?? 0) + TITLE_H];
}

export function groupRect(g: CtlGroup): CanvasRect | null {
  const b = g._bounding;
  if (b && b.length >= 4) return [b[0] ?? 0, b[1] ?? 0, b[2] ?? 0, b[3] ?? 0];
  if (!g.pos || !g.size) return null;
  return [g.pos[0] ?? 0, g.pos[1] ?? 0, g.size[0] ?? 0, g.size[1] ?? 0];
}

/** The smallest rect holding every one of `rects`. */
export function unionRect(rects: readonly CanvasRect[]): CanvasRect | null {
  if (!rects.length) return null;
  let [x1, y1, x2, y2] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y, w, h] of rects) {
    x1 = Math.min(x1, x);
    y1 = Math.min(y1, y);
    x2 = Math.max(x2, x + w);
    y2 = Math.max(y2, y + h);
  }
  return [x1, y1, x2 - x1, y2 - y1];
}

/** Most places listed one by one; past it the menu still offers All. */
export const MAX_FOCUS_SPOTS = 12;

/** The wired node, past reroutes (null when nothing real is at the end). */
function wiredThrough(node: CtlNode, input: CtlInput | undefined, seen = new Set<CtlNode>()): CtlNode | null {
  const o = originOf(node, input);
  if (!o || seen.has(o)) return null;
  seen.add(o);
  if (o.type !== "Reroute") return o;
  return wiredThrough(o, (o.inputs ?? [])[0], seen);
}

/**
 * Where a toggle's mute / bypass reaches, as places to show: the node wired
 * into its dot; for a WP Node Group the canvas groups it covers, else the
 * nodes wired into it; then every canvas group named in `groups` (in any
 * graph of the workflow). With more than one place in one graph, an `all`
 * spot first frames them together.
 */
export function focusSpots(node: CtlNode, toggleId: string, groups: readonly string[] = [], dot = true): FocusSpot[] {
  const spots: FocusSpot[] = [];
  const seenGroups = new Set<CtlGroup>();
  const addGroup = (g: CtlGroup, graph: CtlGraph | null | undefined, label?: string): void => {
    if (seenGroups.has(g)) return;
    seenGroups.add(g);
    const rect = groupRect(g);
    if (!rect) return;
    const i = graphGroupsOf(graph).indexOf(g);
    const own = graph === node.graph;
    const count = nodesOfGroup(g).filter((n) => n !== node && !n.isVirtualNode).length;
    const key = own ? `g:${i}` : `g:${graph ? graphKey(graph) : ""}:${i}`;
    spots.push({ key, label: label ?? (g.title || "Untitled group"), kind: "group", count, rect, graph });
  };
  const addNode = (n: CtlNode): void => {
    if (n === node || spots.some((s) => s.key === `n:${n.id}` && s.graph === n.graph)) return;
    const rect = nodeRect(n);
    const own = n.graph === node.graph;
    const key = own ? `n:${n.id}` : `n:${n.graph ? graphKey(n.graph) : ""}:${n.id}`;
    if (rect) spots.push({ key, label: n.title || `#${n.id}`, kind: "node", count: 1, rect, graph: n.graph });
  };
  const input = dot ? node.inputs?.find((i) => i.name === ctlInputName(toggleId)) : undefined;
  const wired = wiredThrough(node, input);
  if (wired?.type === NODE_GROUP_TYPE) {
    const covered = canvasGroupsOf(wired);
    if (covered.length) for (const g of covered) addGroup(g, wired.graph);
    else for (const n of expandTargets(wired)) if (!n.isVirtualNode) addNode(n);
  } else if (wired) {
    addNode(wired);
  }
  for (const { group, graph } of pickedGroups(node, groups)) {
    addGroup(group, graph, graph === node.graph ? undefined : `${graphName(graph)} › ${group.title || "Untitled group"}`);
  }
  if (spots.length < 2) return spots;
  // One glide can frame places of one graph only.
  const where = spots[0]?.graph;
  if (spots.some((s) => s.graph !== where)) return spots.slice(0, MAX_FOCUS_SPOTS);
  const rect = unionRect(spots.map((s) => s.rect));
  const count = toggleTargets(node, toggleId, groups, dot).length;
  return rect ? [{ key: "all", label: "All targets", kind: "all", count, rect, graph: where }, ...spots.slice(0, MAX_FOCUS_SPOTS)] : spots;
}

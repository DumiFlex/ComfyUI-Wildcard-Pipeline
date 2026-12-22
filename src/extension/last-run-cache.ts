/**
 * Keeps a WP Context's last-run facts (seeds, picks, nested ref picks) in the
 * tab's sessionStorage, so a page reload doesn't forget them.
 *
 * Why: the lock reads what the last run picked from the node's UI output,
 * held in WeakMaps (`_stashes.ts`). A reload empties them, and running the
 * same workflow again is answered from ComfyUI's cache with no UI output, so
 * the value lock had nothing to hold until the seed changed.
 *
 * Kept per tab (not on `node.properties`) so a run never marks the workflow
 * as changed. Keyed by the root graph's id, the node's own graph id and the
 * node id. A pick for a row that has since gone is simply never read.
 */
import {
  nodeFrameRowSeeds,
  nodeFrameSeeds,
  nodeLastPicks,
  nodeLastRefs,
  nodeLastUsedPerModule,
  nodeLastUsedSeed,
  type LastPick,
  type LastRefs,
} from "./_stashes";

const PREFIX = "wp.lastRun:";
/** Version of the stored shape; a mismatch is ignored. */
const FORMAT = 1;

interface Stored {
  v: number;
  chainSeed?: number;
  seeds?: Record<string, number>;
  frameSeeds?: [number, number][];
  frameRowSeeds?: [number, Record<string, number>][];
  picks?: Record<string, LastPick>;
  framePicks?: [number, Record<string, LastPick>][];
  refs?: Record<string, LastRefs>;
  frameRefs?: [number, Record<string, LastRefs>][];
}

interface NodeLike {
  id?: unknown;
  graph?: { id?: unknown; rootGraph?: { id?: unknown } | null } | null;
}

function keyOf(node: object): string | null {
  const n = node as NodeLike;
  if (n.id == null || n.id === -1) return null;
  const graph = n.graph;
  if (!graph) return null;
  const root = graph.rootGraph?.id ?? graph.id;
  if (root == null) return null;
  return `${PREFIX}${String(root)}:${String(graph.id ?? "")}:${String(n.id)}`;
}

function store(): Storage | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

/** Save the node's current last-run facts (call after a run updates them). */
export function saveLastRun(node: object): void {
  const s = store();
  const key = keyOf(node);
  if (!s || !key) return;
  const out: Stored = { v: FORMAT };
  const chain = nodeLastUsedSeed.get(node);
  if (typeof chain === "number") out.chainSeed = chain;
  const seeds = nodeLastUsedPerModule.get(node);
  if (seeds) out.seeds = seeds;
  const frames = nodeFrameSeeds.get(node);
  if (frames?.size) out.frameSeeds = [...frames];
  const rowSeeds = nodeFrameRowSeeds.get(node);
  if (rowSeeds?.size) out.frameRowSeeds = [...rowSeeds];
  const picks = nodeLastPicks.get(node);
  if (picks) {
    out.picks = picks.all;
    if (picks.frames.size) out.framePicks = [...picks.frames];
  }
  const refs = nodeLastRefs.get(node);
  if (refs) {
    out.refs = refs.all;
    if (refs.frames.size) out.frameRefs = [...refs.frames];
  }
  try {
    s.setItem(key, JSON.stringify(out));
  } catch {
    // Storage full or blocked: the lock just falls back to needing a run.
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function pairs<T>(raw: unknown, ok: (v: unknown) => v is T): Map<number, T> {
  const out = new Map<number, T>();
  if (!Array.isArray(raw)) return out;
  for (const p of raw) {
    if (Array.isArray(p) && typeof p[0] === "number" && ok(p[1])) out.set(p[0], p[1]);
  }
  return out;
}

const isPickMap = (v: unknown): v is Record<string, LastPick> => isRecord(v);
const isRefsMap = (v: unknown): v is Record<string, LastRefs> => isRecord(v);
const isSeedMap = (v: unknown): v is Record<string, number> => isRecord(v) && Object.values(v).every(isNum);
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Fill the node's last-run facts from this tab's store when a reload left
 *  them empty. Never overwrites what a run in this page set. */
export function restoreLastRun(node: object): void {
  if (nodeLastPicks.has(node) || nodeLastUsedSeed.has(node)) return;
  const s = store();
  const key = keyOf(node);
  if (!s || !key) return;
  let raw: unknown;
  try {
    raw = JSON.parse(s.getItem(key) ?? "null");
  } catch {
    return;
  }
  if (!isRecord(raw) || raw.v !== FORMAT) return;
  if (isNum(raw.chainSeed)) nodeLastUsedSeed.set(node, raw.chainSeed);
  if (isRecord(raw.seeds)) {
    const seeds: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw.seeds)) if (isNum(v)) seeds[k] = v;
    nodeLastUsedPerModule.set(node, seeds);
  }
  const frameSeeds = pairs(raw.frameSeeds, isNum);
  if (frameSeeds.size) nodeFrameSeeds.set(node, frameSeeds);
  const rowSeeds = pairs(raw.frameRowSeeds, isSeedMap);
  if (rowSeeds.size) nodeFrameRowSeeds.set(node, rowSeeds);
  if (isPickMap(raw.picks)) {
    nodeLastPicks.set(node, { all: raw.picks, frames: pairs(raw.framePicks, isPickMap) });
  }
  if (isRefsMap(raw.refs)) {
    nodeLastRefs.set(node, { all: raw.refs, frames: pairs(raw.frameRefs, isRefsMap) });
  }
}

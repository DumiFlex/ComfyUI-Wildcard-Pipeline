/**
 * One Context node's conflict scan, composed from the graph walkers the
 * same way the Context widget composes it. The widget reads each walker
 * through its own reactive poll and calls the two map helpers below; the
 * agent checks (`src/agent/checks.ts`) call `scanContextNode` on a plain
 * graph. Both go through `pairOrphanByUid` / `deadEndsForNode` +
 * `scanConflicts`, so the canvas and the agent can't disagree.
 */
import { scanConflicts, type Conflict } from "./conflicts";
import { computeConstraintDeadEnds } from "./constraint-dead-ends";
import type { ChainModule, RowPairings } from "./constraint-pairs";
import { collectCrossNodePairingsFull, collectFullChainModules } from "./cross-node-pairings";
import {
  collectDownstreamKeptVars,
  randomSeedSource,
  collectDownstreamNestedReachUuids,
  collectDownstreamWildcardUuids,
  collectUpstreamVariables,
  collectUpstreamWildcardUuids,
  parseNodeWidget,
  type LiteGraphLike,
  type LiteNodeLike,
} from "./graph";
import type { ContextWidgetValue } from "../widgets/_shared";

/** Per-constraint orphan verdicts of one node, keyed by local `_uid`
 *  (cross-node pairings are keyed `${nodeId}#${_uid}`). */
export function pairOrphanByUid(
  pairings: ReadonlyMap<string, RowPairings>,
  nodeId: number | string,
): Map<string, boolean> {
  const out = new Map<string, boolean>();
  const prefix = `${nodeId}#`;
  for (const [rowKey, rp] of pairings) {
    if (!rp.direct || !rowKey.startsWith(prefix)) continue;
    out.set(rowKey.slice(prefix.length), rp.direct.isOrphan);
  }
  return out;
}

/** Constraints of one node that can leave a target with nothing to pick,
 *  keyed by local `_uid`, with the source values that do it. */
export function deadEndsForNode(
  chainModules: readonly ChainModule[] | undefined,
  pairings: ReadonlyMap<string, RowPairings> | undefined,
  nodeId: number | string,
): Map<string, string[]> {
  const out = new Map<string, string[]>();
  if (!chainModules?.length || !pairings?.size) return out;
  const prefix = `${nodeId}#`;
  for (const [rowKey, d] of computeConstraintDeadEnds(chainModules, pairings, prefix)) {
    if (rowKey.startsWith(prefix)) out.set(rowKey.slice(prefix.length), d.sourceValues);
  }
  return out;
}

/**
 * Every conflict the canvas would show on this Context node, before the
 * Validation strictness filter. A muted or bypassed node never runs, so it
 * scans clean (as on the canvas).
 */
export function scanContextNode(
  rootGraph: LiteGraphLike,
  node: LiteNodeLike,
  libraryUuids: ReadonlySet<string> = new Set(),
): Conflict[] {
  if (node.mode === 2 || node.mode === 4) return [];
  const value = parseNodeWidget<ContextWidgetValue>(node, "wp_modules", { version: 1, modules: [] });
  const pairings = collectCrossNodePairingsFull(rootGraph, node);
  const chain = collectFullChainModules(rootGraph, node);
  return scanConflicts(
    value,
    collectUpstreamVariables(rootGraph, node),
    collectUpstreamWildcardUuids(rootGraph, node),
    collectDownstreamWildcardUuids(rootGraph, node),
    collectDownstreamNestedReachUuids(rootGraph, node),
    pairOrphanByUid(pairings, node.id),
    new Set(libraryUuids),
    deadEndsForNode(chain, pairings, node.id),
    collectDownstreamKeptVars(rootGraph, node),
    randomSeedSource(rootGraph, node) != null,
  );
}

/**
 * The canvas checks, run on a plain graph: what the Context, Injector and
 * Assembler nodes would flag on the canvas, without ComfyUI. Built for Node
 * into `wp_agent/checks.mjs` (`pnpm build:agent`); `wp_agent/checks.py`
 * feeds it the workflow on stdin.
 */
import { labelFor, type ConflictType, type Severity } from "../extension/conflicts";
import { nodeConflicts } from "../extension/graph-findings";
import { fakeGraph, type PlainGraph } from "./fake-graph";

export interface CanvasFinding {
  node: number;
  nodeType: string;
  /** Row `_uid` the finding sits on; "" for a template finding. */
  row: string;
  variable: string;
  type: ConflictType;
  severity: Severity;
  label: string;
  detail?: string;
}

export interface CheckInput extends PlainGraph {
  /** Module ids in the user's library (a nested `@{id}` to one resolves). */
  libraryUuids?: string[];
}

export function runChecks(input: CheckInput): CanvasFinding[] {
  const graph = fakeGraph(input);
  const library = new Set(input.libraryUuids ?? []);
  const out: CanvasFinding[] = [];
  for (const node of graph._nodes) {
    for (const c of nodeConflicts(graph, node, library)) {
      out.push({
        node: node.id,
        nodeType: node.type,
        row: c.moduleId,
        variable: c.variable,
        type: c.type,
        severity: c.severity,
        label: labelFor(c.type),
        ...(c.detail ? { detail: c.detail } : {}),
      });
    }
  }
  return out;
}

/**
 * The canvas checks, run on a plain graph: what the Context, Injector and
 * Assembler nodes would flag on the canvas, without ComfyUI. Built for Node
 * into `wp_agent/checks.mjs` (`pnpm build:agent`); `wp_agent/checks.py`
 * feeds it the workflow on stdin.
 */
import {
  labelFor,
  scanInjectorConflicts,
  scanTemplateConflicts,
  type Conflict,
  type ConflictType,
  type Severity,
} from "../extension/conflicts";
import { scanContextNode } from "../extension/context-scan";
import { withFrameTexts } from "../extension/assembler-frames";
import {
  collectUpstreamVariables,
  collectUpstreamVariablesAnyFrame,
  parseNodeWidget,
  type LiteGraphLike,
  type LiteNodeLike,
} from "../extension/graph";
import { emptyInjectorRowsValue, type InjectorRowsValue } from "../widgets/_shared";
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

function text(node: LiteNodeLike, name: string): string {
  const w = node.widgets?.find((x) => x.name === name);
  return typeof w?.value === "string" ? w.value : "";
}

function injectorSlots(node: LiteNodeLike): string[] {
  const out: string[] = [];
  for (const inp of node.inputs ?? []) {
    const tail = inp.name.split(".").pop() ?? "";
    if (tail.startsWith("input_") && inp.link != null) out.push(tail);
  }
  return out;
}

function nodeConflicts(graph: LiteGraphLike, node: LiteNodeLike, library: ReadonlySet<string>): Conflict[] {
  if (node.mode === 2 || node.mode === 4) return [];
  switch (node.type) {
    case "WP_Context":
      return scanContextNode(graph, node, library);
    case "WP_ContextInjector": {
      const value = parseNodeWidget<InjectorRowsValue>(node, "wp_rows", emptyInjectorRowsValue());
      return scanInjectorConflicts(value, injectorSlots(node), collectUpstreamVariables(graph, node));
    }
    case "WP_PromptAssembler": {
      // A Loop frame's own prompt / negative runs on that frame: scan it too.
      const tmpl = withFrameTexts(text(node, "template"), text(node, "wp_frames"), "template");
      const neg = withFrameTexts(text(node, "negative_template"), text(node, "wp_frames"), "negative");
      if (!tmpl && !neg) return [];
      return scanTemplateConflicts(tmpl, collectUpstreamVariablesAnyFrame(graph, node), neg);
    }
    default:
      return [];
  }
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

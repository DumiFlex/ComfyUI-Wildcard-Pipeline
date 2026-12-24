/**
 * What the canvas would flag, node by node: the scans the Context, Injector
 * and Assembler nodes run themselves, over any graph. Shared by the agent
 * checks (`src/agent/checks.ts`, a plain graph in Node) and the assistant's
 * `read_workflow` (`canvas-workflow.ts`, the live graph).
 */
import {
  labelFor,
  scanInjectorConflicts,
  scanTemplateConflicts,
  type Conflict,
  type ConflictType,
  type Severity,
} from "./conflicts";
import { scanContextNode } from "./context-scan";
import { withFrameTexts } from "./assembler-frames";
import {
  collectUpstreamVariables,
  collectUpstreamVariablesAnyFrame,
  parseNodeWidget,
  type LiteGraphLike,
  type LiteNodeLike,
} from "./graph";
import { emptyInjectorRowsValue, type InjectorRowsValue } from "../widgets/_shared";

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

export function nodeConflicts(graph: LiteGraphLike, node: LiteNodeLike, library: ReadonlySet<string>): Conflict[] {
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

/** One finding, on a node named by its path ("7:3" inside a subgraph). */
export interface CanvasFinding {
  node: string;
  /** Row `_uid` it sits on; "" for a template finding. */
  row: string;
  variable: string;
  type: ConflictType;
  severity: Severity;
  label: string;
  detail?: string;
}

/** Every finding of a graph, subgraphs included; what a muted or bypassed
 *  subgraph holds never runs, so it is left out. */
export function graphFindings(root: LiteGraphLike, library: ReadonlySet<string>): CanvasFinding[] {
  const out: CanvasFinding[] = [];
  const walk = (graph: LiteGraphLike, prefix: string): void => {
    for (const node of graph._nodes ?? []) {
      for (const c of nodeConflicts(root, node, library)) {
        out.push({
          node: `${prefix}${node.id}`, row: c.moduleId, variable: c.variable, type: c.type,
          severity: c.severity, label: labelFor(c.type), ...(c.detail ? { detail: c.detail } : {}),
        });
      }
      if (node.subgraph && node.mode !== 2 && node.mode !== 4) walk(node.subgraph, `${prefix}${node.id}:`);
    }
  };
  walk(root, "");
  return out;
}

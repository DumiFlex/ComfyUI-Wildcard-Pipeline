/**
 * The manager tab asking an open canvas tab which variables the canvas
 * sets at run time (WP Context Injector rows, the Loop's iteration
 * variables, WP Model Info), so its AI counts them as set. Same-origin
 * `BroadcastChannel`, like the settings channel; names only, never values.
 *
 * `ids` and `reads` (added for Library health; optional, so an older
 * canvas tab's answer still parses): the library ids the canvas uses and
 * the variables its Assemblers read.
 *
 * `ask-workflow` / `workflow`: the assistant's `read_workflow`, only on its
 * call. `library` is the ids the user's library holds (a nested `@{id}` to
 * one resolves); `seen` is when that tab was last in front, so of several
 * canvas tabs the one the user came from answers for them.
 *
 * The rest carries whole workflows (`canvas-exchange.ts`): `take-share` /
 * `share` the one the user pressed Share on, `shared` the post it became,
 * `ask-canvas` / `canvas` which tabs there are, `open-workflow` / `opened`
 * one from the community for one tab.
 */
import type { CanvasWorkflow } from "./canvas-workflow";
import type { CanvasVar } from "./graph";
import type { WorkflowFinding } from "./workflow-privacy";

export const CANVAS_FACTS_CHANNEL = "wp-canvas-facts";

export type CanvasFactsMessage =
  | { type: "ask"; id: string }
  | { type: "facts"; id: string; vars: CanvasVar[]; ids?: string[]; reads?: string[] }
  | { type: "ask-workflow"; id: string; library: string[] }
  | ({ type: "workflow"; id: string; seen: number } & CanvasWorkflow)
  | { type: "take-share"; id: string }
  | { type: "share"; id: string; title: string; workflow: Record<string, unknown>; findings: WorkflowFinding[]; post: string | null }
  | { type: "shared"; id: string; slug: string }
  | { type: "ask-canvas"; id: string }
  | { type: "canvas"; id: string; tab: string; seen: number }
  | { type: "open-workflow"; id: string; tab: string; title: string; workflow: Record<string, unknown>; slug: string | null }
  | { type: "opened"; id: string; ok: boolean };

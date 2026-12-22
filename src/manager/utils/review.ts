/**
 * The review window's data: which of an answer's changes it goes through,
 * a change with only what it changes left in, and what the before/after
 * run is sent.
 *
 * Pure; `components/ai/AiReview.vue` draws it.
 */
import type { AiChatProposal, AiCompareChange } from "../api/types";
import { withoutOptions } from "../composables/aiCards";
import type { CardView } from "../composables/card-views/types";
import { groupKey } from "./card-groups";

/** What the user decided about a change, before anything is applied. */
export type Verdict = "accepted" | "skipped";

/** The cards a review goes through: everything but links and deletes (a
 *  delete keeps its own confirm on the card). */
export function reviewable(proposals: readonly AiChatProposal[]): AiChatProposal[] {
  return proposals.filter((p) => groupKey(p) !== null);
}

/** A change view without the parts it leaves alone. */
export function changesOnly(view: CardView): CardView {
  if (view.kind === "options") return { ...view, rows: view.rows.filter((r) => r.change !== "same") };
  if (view.kind === "bundle") return { ...view, rows: view.rows.filter((r) => r.change !== "same") };
  if (view.kind === "values") return { ...view, rows: view.rows.filter((r) => r.change !== "same") };
  if (view.kind === "constraint") return { ...view, rows: view.rows.filter((r) => r.change !== "same") };
  if (view.kind === "derivation" && view.ruleChanges) {
    const keep = view.rules.map((_, i) => i).filter((i) => view.ruleChanges?.[i] !== "same");
    return {
      ...view,
      rules: keep.map((i) => view.rules[i]).filter((r) => r !== undefined),
      ruleChanges: keep.map((i) => view.ruleChanges?.[i] ?? "changed"),
      numbers: keep.map((i) => i + 1),
    };
  }
  return view;
}

function size(view: CardView): number {
  if (view.kind === "derivation") return view.rules.length;
  return "rows" in view ? view.rows.length : 0;
}

/** Whether leaving out what stays the same makes a view shorter. */
export function hasUnchanged(views: readonly CardView[]): boolean {
  return views.some((v) => size(changesOnly(v)) < size(v));
}

const PROMPT_FIELDS = ["payload", "children", "template_string", "negative_template"] as const;

/** A card as the before/after run takes it, unticked options left out;
 *  null when it changes nothing a prompt shows (a description, tags). */
export function compareChange(p: AiChatProposal, skip: ReadonlySet<string>): AiCompareChange | null {
  const op = withoutOptions(p.op, skip);
  if (op.op !== "create" && op.op !== "update") return null;
  const body = { ...op.body } as Record<string, unknown>;
  if (!PROMPT_FIELDS.some((k) => k in body)) return null;
  const id = op.op === "update" ? op.id : body.id;
  if (typeof id !== "string") return null;
  const type = op.op === "update" ? op.type : op.kind === "module" ? op.body.type : op.kind;
  return {
    kind: op.kind, id, type, body,
    ...(op.op === "update" && op.basis === "editor" ? { was: { ...op.before } as Record<string, unknown> } : {}),
  };
}

/**
 * The plan card: every change card of one answer (two or more) shown as one
 * card with numbered steps, so the reply stays readable however many cards
 * it proposes (Dumi, 17/12/2026: seven category cards drowned the answer).
 * Cards that do the same kind of thing ("Create wildcard", "Add options",
 * a filing card per category) are one step; a step of one card shows that
 * card's own title. Each card is a row with a tick, its pickable items
 * (options, items, new categories) tick inside it, and applying the plan
 * applies the ticked cards one by one, the way their own Apply buttons
 * would.
 *
 * Pure: the drawer (`AiChatDrawer.vue`) and `AiCardGroup.vue` use it.
 */
import type { AiChatProposal } from "../api/types";

/** Fewer change cards than this stay as they are. */
export const MIN_GROUP = 2;

/** One step of a plan: cards that do the same kind of thing. */
export interface CardStep {
  /** What the cards do, e.g. `create:wildcard`, `update:add_options`, `bulk`. */
  key: string;
  /** The cards, in the answer's order. */
  pids: string[];
}

export interface CardGroup {
  key: "plan";
  /** Every card of the plan, step by step. */
  pids: string[];
  steps: CardStep[];
}

/** The kind a card steps by, or null for one that stays a card of its own:
 *  links and deletes (each keeps its own confirm). */
export function groupKey(p: AiChatProposal): string | null {
  const op = p.op;
  if (op.op === "create") {
    return `create:${op.kind === "module" ? String(op.body.type ?? "module") : op.kind}`;
  }
  if (op.op === "update") return `update:${p.tool}`;
  if (op.op === "bulk") return "bulk";
  if (op.op === "categories") return "manage:categories";
  if (op.op === "tags") return "manage:tags";
  return null;
}

/** An answer's plan: one group with every change card from MIN_GROUP on,
 *  its steps in the order each kind's first card comes. */
export function cardGroups(proposals: AiChatProposal[]): CardGroup[] {
  const by = new Map<string, string[]>();
  for (const p of proposals) {
    const k = groupKey(p);
    if (!k) continue;
    const list = by.get(k);
    if (list) list.push(p.pid);
    else by.set(k, [p.pid]);
  }
  const steps = [...by.entries()].map(([key, pids]) => ({ key, pids }));
  const pids = steps.flatMap((st) => st.pids);
  return pids.length >= MIN_GROUP ? [{ key: "plan", pids, steps }] : [];
}

/** Each planned card's group, by card id. */
export function groupOf(groups: CardGroup[]): Map<string, CardGroup> {
  const out = new Map<string, CardGroup>();
  for (const g of groups) for (const pid of g.pids) out.set(pid, g);
  return out;
}

/** A step's title: a lone card's own title, else what its cards do
 *  together ("Create 14 wildcards", "File 22 items into 5 categories"). */
export function stepTitle(step: CardStep, cards: AiChatProposal[]): string {
  if (cards.length === 1 && cards[0]) return cards[0].title;
  if (step.key === "bulk") {
    const ops = cards.map((c) => c.op).filter((op): op is Extract<AiChatProposal["op"], { op: "bulk" }> => op.op === "bulk");
    const items = new Set(ops.flatMap((op) => op.items.map((it) => it.id))).size;
    const filing = ops.every((op) => op.items.every((it) => it.to_new || "category_id" in it.body));
    return filing ? `File ${items} item${items === 1 ? "" : "s"} into ${ops.length} categories`
      : `Change ${items} item${items === 1 ? "" : "s"}`;
  }
  return groupTitle(step.key, cards.length);
}

const NOUNS: Record<string, [string, string]> = {
  wildcard: ["wildcard", "wildcards"], derivation: ["derivation", "derivations"],
  constraint: ["constraint", "constraints"], fixed_values: ["fixed values", "fixed values"],
  combine: ["combine", "combines"], template: ["template", "templates"], bundle: ["bundle", "bundles"],
};

const UPDATES: Record<string, string> = {
  add_options: "Add options to", edit_options: "Change options in", update_info: "Describe",
  add_rules: "Add rules to", edit_rules: "Change rules in", edit_constraint: "Change",
  edit_values: "Change values in", edit_combine: "Change", edit_template: "Change",
  edit_bundle: "Change",
};

/** What N cards of one kind do: "Create 14 wildcards", "Add options to 8 items". */
export function groupTitle(key: string, n: number): string {
  const [op, what] = key.split(":");
  if (op === "manage") return `${n} ${what === "tags" ? "tag" : "category"} changes`;
  if (op === "create") {
    const noun = NOUNS[what] ?? [what, `${what}s`];
    return `Create ${n} ${n === 1 ? noun[0] : noun[1]}`;
  }
  return `${UPDATES[what] ?? "Change"} ${n} item${n === 1 ? "" : "s"}`;
}

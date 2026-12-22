/**
 * The change cards of a whole chat, for the full page's Changes panel, the
 * chat list's second line and the start page. Pure.
 */
import type { AiChatProposal, AiChatSummary } from "../api/types";
import type { ChatAssistantEntry, ChatEntry } from "../composables/useAiChat";
import type { ReviewCard } from "../composables/useReview";
import { cardGroups } from "./card-groups";
import { reviewable } from "./review";

/** One answer's changes in its plan card's order, so numbers match steps. */
export function answerChanges(entry: ChatAssistantEntry): ReviewCard[] {
  const by = new Map(reviewable(entry.result.proposals).map((p) => [p.pid, p]));
  const order = cardGroups(entry.result.proposals)[0]?.pids ?? [...by.keys()];
  return order.map((pid) => by.get(pid)).filter((p): p is AiChatProposal => !!p).map((p) => ({ entry, p }));
}

/** Every change the chat proposed, oldest answer first. One that a newer
 *  card replaced is left out: the newer one stands for it. */
export function chatChanges(entries: readonly ChatEntry[]): ReviewCard[] {
  return entries.flatMap((e) => (e.role === "assistant" ? answerChanges(e) : []))
    .filter((c) => c.entry.status[c.p.pid] !== "replaced");
}

/** Still up to the user: no answer yet, or applying it failed. */
export function isWaiting(c: ReviewCard): boolean {
  const st = c.entry.status[c.p.pid];
  return !st || st === "failed";
}

/** The item a change is about, for a short list of names. */
export function changeName(p: AiChatProposal): string {
  const op = p.op;
  if (op.op === "create") return op.body.name || p.title;
  if (op.op === "update") return op.name || p.title;
  return p.title;
}

export function plural(n: number, one: string): string {
  return `${n} ${one}${n === 1 ? "" : "s"}`;
}

/** A chat's second line: what it still waits on, else what it did. */
export function chatNote(c: Pick<AiChatSummary, "turns" | "waiting" | "applied">): string {
  if (c.waiting) return `${plural(c.waiting, "change")} waiting`;
  if (c.applied) return `Applied ${plural(c.applied, "change")}`;
  return plural(c.turns, "message");
}

const DAY = 86_400_000;

/** The heading a chat is listed under, by when it was last used. */
export function chatDay(iso: string, now: Date): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "Older";
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (t >= today) return "Today";
  if (t >= today - DAY) return "Yesterday";
  if (t >= today - 7 * DAY) return "Previous 7 days";
  if (t >= today - 30 * DAY) return "Previous 30 days";
  return "Older";
}

/** Chats to pick up again: those with changes waiting first, then recent. */
export function pickUp(chats: readonly AiChatSummary[], max = 3): AiChatSummary[] {
  const newest = [...chats].sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at));
  const waiting = newest.filter((c) => c.waiting).slice(0, max - 1);
  return [...waiting, ...newest.filter((c) => !c.waiting).slice(0, max - waiting.length)];
}

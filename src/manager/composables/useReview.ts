/**
 * What the user decided about each change under review, kept outside the
 * window so closing it (or opening the full page) loses nothing. Accepting
 * applies nothing: `apply` does, in the answer's order.
 *
 * A change that needs another takes it along: accepting it accepts what it
 * needs, and skipping one drops the accepts that depend on it.
 */
import { computed, reactive, ref, type Ref } from "vue";
import type { AiChatProposal } from "../api/types";
import type { Verdict } from "../utils/review";
import { useAiChat, type ChatAssistantEntry } from "./useAiChat";

export interface ReviewCard {
  entry: ChatAssistantEntry;
  p: AiChatProposal;
}

const verdicts = reactive(new Map<string, Verdict>());

export function useReview(cards: Ref<ReviewCard[]>) {
  const chat = useAiChat();
  const busy = ref(false);
  const key = (pid: string): string => `${chat.chatId.value ?? ""}:${pid}`;

  const pending = (c: ReviewCard): boolean => !c.entry.status[c.p.pid];
  const verdict = (c: ReviewCard): Verdict | null => (pending(c) ? verdicts.get(key(c.p.pid)) ?? null : null);
  const accepted = computed(() => cards.value.filter((c) => verdict(c) === "accepted"));
  const skipped = computed(() => cards.value.filter((c) => verdict(c) === "skipped"));
  const open = computed(() => cards.value.filter((c) => pending(c) && !verdict(c)));

  function set(c: ReviewCard, v: Verdict | null): void {
    if (!pending(c)) return;
    if (v === null) verdicts.delete(key(c.p.pid));
    else verdicts.set(key(c.p.pid), v);
    if (v === "accepted") {
      for (const need of chat.chainOf(c.entry, c.p)) verdicts.set(key(need.p.pid), "accepted");
      return;
    }
    for (const other of accepted.value) {
      if (chat.chainOf(other.entry, other.p).some((n) => n.p.pid === c.p.pid)) {
        verdicts.delete(key(other.p.pid));
      }
    }
  }

  /** Applies the accepted changes and dismisses the skipped ones; what has
   *  no answer yet keeps waiting. */
  async function apply(): Promise<void> {
    if (busy.value) return;
    busy.value = true;
    try {
      const go = accepted.value;
      const no = skipped.value;
      for (const c of go) await chat.applyMany(c.entry, [c.p]);
      for (const c of no) chat.dismiss(c.entry, c.p);
      for (const c of [...go, ...no]) if (!pending(c)) verdicts.delete(key(c.p.pid));
    } finally {
      busy.value = false;
    }
  }

  return { busy, pending, verdict, accepted, skipped, open, set, apply };
}

/** Test seam. */
export function _resetReviewForTests(): void {
  verdicts.clear();
}

/**
 * The few pieces of the AI chat's state the app shell reads on every page:
 * whether the drawer is open, the composer text (a `?ask=` handoff fills
 * it), whether an answer is on its way and the live answer's phase (the
 * topbar's working line).
 *
 * Kept apart from `useAiChat.ts`, which owns them and everything else
 * (sending, cards, page tools, ~55 KB with `useAiActions` / `aiManageOps`),
 * so the boot chunk carries only these refs: the rest loads with the chat
 * drawer, the selection chip or a page that talks to the chat.
 */
import { ref, shallowRef } from "vue";
import type { AiChatStep } from "../api/types";
import type { DroppedText } from "../utils/dropped-text";

/** The answer being written: its text so far, what the model is doing,
 *  and the steps it has taken. Cleared when the answer arrives. */
export interface LiveAnswer {
  text: string;
  status: string;
  thinking: boolean;
  steps: AiChatStep[];
  /** The step's reasoning so far, while it streams. */
  thought?: string;
  /** When the step was asked, while the model has sent nothing back
   *  (busy with another request, loading, or reading the prompt). */
  waitingSince?: number;
  /** The model step being asked (1, 2 …). */
  n?: number;
  /** The call running now, from its own args ("Reading Hair Color"), and
   *  its tool. */
  doing?: string;
  doingTool?: string;
  /** When this answer started (ms), for the group times. */
  startedAt?: number;
  /** How much of the prompt the server has read (percent, llama.cpp). */
  progress?: number;
}
export const EMPTY_LIVE: LiveAnswer = { text: "", status: "", thinking: false, steps: [] };

export const chatOpen = ref(false);
/** The chat fills the page area instead of sitting beside it. */
export const chatFull = ref(false);
export const chatInput = ref("");
/** Text attached to the next message (a dropped file, a canvas run). */
export const chatDropped = shallowRef<DroppedText | null>(null);
export const chatLoading = ref(false);
/** The emoji a bigger request wears while it is worked on (👀), or "". */
export const chatWorking = shallowRef("");
export const chatLive = shallowRef<LiveAnswer>(EMPTY_LIVE);

/** The shell's view of the chat (same refs `useAiChat()` returns). */
export function useAiChatShell() {
  return { open: chatOpen, full: chatFull, input: chatInput, dropped: chatDropped, loading: chatLoading, live: chatLive };
}

/**
 * What the manager is doing, for the mascots to react to. The parts of the
 * app that know (the API client, the Pack Builder, the chat) say so here; it
 * costs nothing while no mascot listens, and it loads none of their code.
 */
import { ref, shallowRef } from "vue";
import type { HostState } from "./player/pixel-mascots.mjs";
import type { LiveAnswer } from "../composables/aiChatShell";

export type Moment = "done" | "failed" | "tool";

/** Pack Builder items being written right now, one little helper each. */
export const packItems = shallowRef<string[]>([]);
/** Test runs and library checks under way. */
export const working = ref(0);
/** Tests that ran through, counted up. */
export const testRuns = ref(0);
/** The assistant asked something and can't go on without an answer. */
export const chatWaits = ref(false);
/** A long chat is being summarised. */
export const chatPacking = ref(false);

const ears = new Set<(moment: Moment) => void>();

export function onMoment(fn: (moment: Moment) => void): () => void {
  ears.add(fn);
  return () => { ears.delete(fn); };
}

export function tellMascots(moment: Moment): void {
  for (const fn of ears) fn(moment);
}

const SAVES = /^\/wp\/api\/(?:(?:modules|bundles|templates|categories)(?:\/[^/]+)?|import\/commit)$/;
const LOOKUPS = /^\/wp\/api\/(?:modules|bundles)\/(?:match|embed-bundle)$/;
const RUNS = /^\/wp\/api\/(?:test\/run|health\/(?:scan|variety)|export\/)/;

/** Follow a request to the server. Call the answer with whether it worked. */
export function watchRequest(path: string, method = "GET"): (ok: boolean) => void {
  if (RUNS.test(path)) {
    working.value += 1;
    return (ok) => {
      working.value -= 1;
      if (ok) tellMascots("tool");
      if (ok && path.startsWith("/wp/api/test/run")) testRuns.value += 1;
    };
  }
  if ((method === "POST" || method === "PUT" || method === "PATCH") && SAVES.test(path) && !LOOKUPS.test(path)) {
    return (ok) => { if (ok) tellMascots("done"); };
  }
  return () => undefined;
}

/** The one thing to show when several go on at once: a question first. */
export function hostState(now: {
  waits: boolean; packItems: string[]; working: number; chatLoading: boolean; live: LiveAnswer;
  packing?: boolean; chatOpen?: boolean;
}): HostState {
  const { waits, packItems: items, live } = now;
  const state = waits ? "waiting"
    : items.length ? "subagents"
      : now.chatLoading ? (live.doingTool || live.doing ? "tool" : live.text && !live.thinking ? "writing" : "thinking")
        : now.packing ? "compacting" : now.working > 0 ? "tool" : "idle";
  return { state, helpers: items, waiting: waits ? "chat" : null, here: waits && !!now.chatOpen };
}

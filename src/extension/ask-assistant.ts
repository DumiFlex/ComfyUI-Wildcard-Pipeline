/**
 * "Ask the assistant" from the canvas. The manager is a tab of its own, so
 * what the question is about (a run's report, a row's warning) goes there
 * through localStorage and shows above the chat's box, ready to send.
 *
 * All asks share ONE tab, found by its window name: `window.open("", name)`
 * brings it to the front without loading anything over unsaved work there.
 */
import { shallowRef } from "vue";

export const ASK_KEY = "wp-ask-assistant";
export const ASK_WINDOW = "wp-assistant";
/** An ask nobody picked up in this time is dropped. */
export const ASK_FRESH_MS = 60_000;

export interface AskHandoff {
  /** What it is, for the attachment's head: "WP Debug run, frame 3". */
  name: string;
  /** The report. */
  text: string;
  /** The question put in the box. */
  message: string;
}

/** Whether Settings › AI assistant has a model; null until asked. */
const ready = shallowRef<boolean | null>(null);

let checking = false;

/** Whether the canvas offers Ask. Asks the server until it says yes, once
 *  per caller, so switching the assistant on needs no reload. */
export function useAssistantReady(): typeof ready {
  if (!ready.value && !checking && typeof fetch === "function") {
    checking = true;
    void fetch("/wp/api/ai/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((c: { enabled?: unknown; model?: unknown } | null) => { ready.value = !!c?.enabled && !!c.model; })
      .catch(() => undefined)
      .finally(() => { checking = false; });
  }
  return ready;
}

export function askAssistant(ask: AskHandoff): void {
  try {
    localStorage.setItem(ASK_KEY, JSON.stringify({ ...ask, at: Date.now() }));
  } catch {
    return; // storage is off: nothing to hand over
  }
  const tab = window.open("", ASK_WINDOW);
  if (!tab) return;
  let path = "";
  try {
    path = tab.location.pathname;
  } catch {
    // The tab went to another site since.
  }
  if (!path.startsWith("/wp/")) tab.location.href = `${window.location.origin}/wp/dashboard`;
  tab.focus();
}

/** The ask waiting in storage, taken out of it. Null when there is none, or
 *  it is stale or not one of ours. */
export function takeAsk(now = Date.now()): AskHandoff | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(ASK_KEY);
    if (raw) localStorage.removeItem(ASK_KEY);
    const v = JSON.parse(raw ?? "null") as Partial<AskHandoff & { at: number }> | null;
    if (!v || typeof v.at !== "number" || Math.abs(now - v.at) > ASK_FRESH_MS) return null;
    if (typeof v.text !== "string" || !v.text.trim()) return null;
    return {
      name: typeof v.name === "string" ? v.name : "the canvas",
      text: v.text,
      message: typeof v.message === "string" ? v.message : "",
    };
  } catch {
    return null;
  }
}

/** Test seam. */
export function _setAssistantReadyForTests(v: boolean | null): void {
  ready.value = v;
}

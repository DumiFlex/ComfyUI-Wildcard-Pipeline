/**
 * The manager's side of whole workflows (`extension/canvas-exchange.ts`):
 * take the one a canvas tab offers for sharing, and hand one from the
 * community to a canvas tab.
 */
import { CANVAS_FACTS_CHANNEL, type CanvasFactsMessage } from "../../extension/canvas-facts-channel";
import { MAX_KNOWN_SCHEMA_VERSION } from "../import-export/migrations";
import type { ShareDraft } from "../import-export/pack";

type Of<T extends CanvasFactsMessage["type"]> = Extract<CanvasFactsMessage, { type: T }>;

/** Post `msg` and collect the answers of one type that carry its id, until
 *  `enough` or the time is up. */
function ask<T extends CanvasFactsMessage["type"]>(
  msg: CanvasFactsMessage, type: T, wait: number, first: boolean,
): Promise<Of<T>[]> {
  if (typeof BroadcastChannel === "undefined") return Promise.resolve([]);
  return new Promise((resolve) => {
    const channel = new BroadcastChannel(CANVAS_FACTS_CHANNEL);
    const got: Of<T>[] = [];
    const finish = (): void => {
      clearTimeout(timer);
      channel.close();
      resolve(got);
    };
    const timer = setTimeout(finish, wait);
    channel.onmessage = (event: MessageEvent<CanvasFactsMessage>) => {
      if (event.data?.type !== type || event.data.id !== msg.id) return;
      got.push(event.data as Of<T>);
      if (first) finish();
    };
    channel.postMessage(msg);
  });
}

let offerId: string | null = null;

/** The workflow a canvas tab offers, as the Share window's draft. Null when
 *  that tab is gone. */
export async function takeOffer(id: string, wait = 5000): Promise<ShareDraft | null> {
  const [offer] = await ask({ type: "take-share", id }, "share", wait, true);
  if (!offer) return null;
  offerId = id;
  return {
    payload: { workflow: offer.workflow },
    schemaVersion: MAX_KNOWN_SCHEMA_VERSION,
    title: offer.title,
    description: "",
    rating: "sfw",
    tags: [],
    originSlug: offer.post,
    changelog: "",
    missing: [],
    freshTexts: false,
    findings: offer.findings,
  };
}

/** Tell the canvas which post its workflow is now, so sharing it again
 *  updates that post. */
export function noteShared(slug: string): boolean {
  if (!offerId || typeof BroadcastChannel === "undefined") return false;
  const channel = new BroadcastChannel(CANVAS_FACTS_CHANNEL);
  channel.postMessage({ type: "shared", id: offerId, slug } satisfies CanvasFactsMessage);
  channel.close();
  return true;
}

/** The canvas tab that was in front last. */
async function latestCanvas(wait: number): Promise<string | null> {
  const tabs = await ask({ type: "ask-canvas", id: crypto.randomUUID() }, "canvas", wait, false);
  return tabs.sort((a, b) => b.seen - a.seen)[0]?.tab ?? null;
}

/** Hand a workflow to a canvas tab, opening ComfyUI when there is none. */
export async function openOnCanvas(
  title: string, workflow: Record<string, unknown>, slug: string | null, tries = 40,
): Promise<boolean> {
  let tab = await latestCanvas(250);
  if (!tab) {
    if (!window.open(`${window.location.origin}/`, "_blank")) return false;
    // ComfyUI takes a while to start.
    for (let i = 0; !tab && i < tries; i += 1) tab = await latestCanvas(1000);
  }
  if (!tab) return false;
  const [answer] = await ask({ type: "open-workflow", id: crypto.randomUUID(), tab, title, workflow, slug }, "opened", 30_000, true);
  return answer?.ok === true;
}

/**
 * Canvas side of the canvas-facts channel: answers the manager's "ask"
 * with this tab's run-time variables (`collectCanvasVars`) and the library
 * items it uses (`collectCanvasLibraryUse`), and the assistant's
 * "ask-workflow" with the WP nodes themselves (`canvas-workflow.ts`).
 */
import { CANVAS_FACTS_CHANNEL, type CanvasFactsMessage } from "./canvas-facts-channel";
import { collectCanvasLibraryUse, collectCanvasVars, type LiteGraphLike, type LiteNodeLike } from "./graph";

export interface CanvasSource {
  graph: LiteGraphLike | null | undefined;
  selected?: readonly LiteNodeLike[];
}

export function answerCanvasFacts(getSource: () => CanvasSource): () => void {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const channel = new BroadcastChannel(CANVAS_FACTS_CHANNEL);
  let seen = document.visibilityState === "visible" ? Date.now() : 0;
  const onSeen = (): void => { seen = Date.now(); };
  // Leaving the tab also fires it: that is the last time it was in front.
  document.addEventListener("visibilitychange", onSeen);
  window.addEventListener("focus", onSeen);
  window.addEventListener("blur", onSeen);

  async function sendWorkflow(id: string, library: string[]): Promise<void> {
    const { readCanvasWorkflow } = await import("./canvas-workflow");
    const { graph, selected } = getSource();
    if (!graph) return;
    const read = readCanvasWorkflow(graph, new Set(selected ?? []), new Set(library));
    if (read) channel.postMessage({ type: "workflow", id, seen, ...read } satisfies CanvasFactsMessage);
  }

  channel.onmessage = (event: MessageEvent<CanvasFactsMessage>) => {
    const msg = event.data;
    if (!msg || typeof msg.id !== "string") return;
    if (msg.type === "ask-workflow") {
      // A graph mid-load answers the next time.
      sendWorkflow(msg.id, Array.isArray(msg.library) ? msg.library : []).catch(() => undefined);
      return;
    }
    if (msg.type !== "ask") return;
    const { graph } = getSource();
    if (!graph) return;
    let vars, use;
    try {
      vars = collectCanvasVars(graph);
      use = collectCanvasLibraryUse(graph);
    } catch {
      return; // a graph mid-load answers next time
    }
    channel.postMessage({ type: "facts", id: msg.id, vars, ...use } satisfies CanvasFactsMessage);
  };
  return () => {
    channel.close();
    document.removeEventListener("visibilitychange", onSeen);
    window.removeEventListener("focus", onSeen);
    window.removeEventListener("blur", onSeen);
  };
}

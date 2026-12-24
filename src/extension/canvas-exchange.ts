/**
 * Whole workflows between the canvas and the manager's tab, over the
 * canvas-facts channel: one to share goes out with its private details taken
 * out (`workflow-privacy.ts`), one from the community comes in as a new
 * workflow tab. Loaded only when either happens.
 *
 * Nothing is sent until the manager tab the user opened asks for the offer by
 * its id, and nothing opened here is run.
 */
import type { CanvasFactsMessage } from "./canvas-facts-channel";
import { prepareWorkflow } from "./workflow-privacy";

type Raw = Record<string, unknown>;
interface GraphHost { serialize(): Raw; extra?: Raw }
interface OpenWorkflow { path?: string; filename?: string }
interface WorkflowStore {
  activeWorkflow?: OpenWorkflow | null;
  getWorkflowByPath?: (path: string) => unknown;
}
export interface CanvasApp {
  graph?: GraphHost | null;
  rootGraph?: GraphHost | null;
  extensionManager?: { workflow?: WorkflowStore };
  loadGraphData?: (graph: Raw, clean: boolean, restoreView: boolean, name: string | null) => Promise<unknown>;
}

/** Where a workflow notes the community post it was shared as or came from.
 *  Saved with the workflow, never sent (`workflow-privacy.ts` drops it). */
export const POST_KEY = "wp_community";

interface Offer { graph: GraphHost; path: string | undefined; message: Extract<CanvasFactsMessage, { type: "share" }> }
const offers = new Map<string, Offer>();

const rootOf = (app: CanvasApp): GraphHost | null => app.rootGraph ?? app.graph ?? null;
const store = (app: CanvasApp): WorkflowStore | undefined => app.extensionManager?.workflow;

function postOf(graph: GraphHost): string | null {
  const slug = (graph.extra?.[POST_KEY] as Raw | undefined)?.slug;
  return typeof slug === "string" ? slug : null;
}
function notePost(graph: GraphHost, slug: string): void {
  graph.extra = { ...graph.extra, [POST_KEY]: { slug } };
}

/** Get the open workflow ready to share. Returns the offer's id, or null when
 *  the canvas is empty. */
export function offerWorkflow(app: CanvasApp): string | null {
  const graph = rootOf(app);
  if (!graph) return null;
  const { workflow, findings, nodeTypes } = prepareWorkflow(graph.serialize());
  if (!nodeTypes.length) return null;
  const active = store(app)?.activeWorkflow;
  const id = crypto.randomUUID();
  offers.clear();
  offers.set(id, {
    graph,
    path: active?.path,
    message: {
      type: "share", id, workflow, findings, post: postOf(graph),
      // ComfyUI's own "Unsaved Workflow (2)" is no title.
      title: String(active?.filename ?? "").replace(/\.json$/i, "").replace(/^Unsaved Workflow( \(\d+\))?$/, ""),
    },
  });
  return id;
}

/** A name no saved or open workflow has: ComfyUI reuses the one it finds. */
export function freeName(title: string, taken: (path: string) => boolean): string {
  const plain = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").replace(/^[. ]+|[. ]+$/g, "").slice(0, 80)
    || "Community workflow";
  let name = plain;
  for (let n = 2; taken(`workflows/${name}.json`); n += 1) name = `${plain} (${n})`;
  return name;
}

/** Open a workflow in a tab of its own. False on a ComfyUI without workflow
 *  tabs, where it would replace what is on the canvas. */
export async function openShared(app: CanvasApp, title: string, workflow: Raw, slug: string | null): Promise<boolean> {
  const workflows = store(app);
  if (!app.loadGraphData || !workflows?.getWorkflowByPath || !Array.isArray(workflow.nodes)) return false;
  const name = freeName(title, (path) => !!workflows.getWorkflowByPath?.(path));
  const copy = { ...workflow };
  delete copy.id; // a fresh id, so it is never taken for one that is open
  const extra = (copy.extra as Raw | undefined) ?? {};
  await app.loadGraphData({ ...copy, extra: slug ? { ...extra, [POST_KEY]: { slug } } : extra }, true, true, name);
  return true;
}

/** Answer one message of the manager; undefined when it isn't for us. */
export async function answerExchange(app: CanvasApp, msg: CanvasFactsMessage): Promise<CanvasFactsMessage | undefined> {
  if (msg.type === "take-share") return offers.get(msg.id)?.message;
  if (msg.type === "shared") {
    const offer = offers.get(msg.id);
    // Only while that workflow is still the open one.
    if (offer && rootOf(app) === offer.graph && store(app)?.activeWorkflow?.path === offer.path) {
      notePost(offer.graph, msg.slug);
    }
    return undefined;
  }
  if (msg.type === "open-workflow") {
    const ok = await openShared(app, msg.title, msg.workflow, msg.slug).catch(() => false);
    return { type: "opened", id: msg.id, ok };
  }
  return undefined;
}

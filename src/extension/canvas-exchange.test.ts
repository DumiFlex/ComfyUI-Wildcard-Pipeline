import { afterEach, describe, expect, it, vi } from "vitest";
import { noteShared, openOnCanvas, takeOffer } from "../manager/community/canvas-workflows";
import { answerCanvasFacts } from "./canvas-facts";
import { freeName, offerWorkflow, type CanvasApp } from "./canvas-exchange";
import type { LiteGraphLike } from "./graph";

type Raw = Record<string, unknown>;
const KEY = ["AIza", "a1B2c3D4e5".repeat(3), "f6G7h"].join("");

function canvas(nodes: Raw[], saved: string[] = []) {
  const graph = {
    extra: {} as Raw,
    serialize: () => ({ id: "root", nodes, links: [], extra: { ds: {}, ...graph.extra } }),
  };
  const app = {
    graph,
    extensionManager: {
      workflow: {
        activeWorkflow: { path: "workflows/Two pass.json", filename: "Two pass" },
        getWorkflowByPath: (path: string) => (saved.includes(path) ? {} : null),
      },
    },
    loadGraphData: vi.fn(async (..._args: unknown[]) => undefined),
  };
  const stop = answerCanvasFacts(() => ({ graph: graph as unknown as LiteGraphLike, app: app as unknown as CanvasApp }));
  stops.push(stop);
  return { app, graph, use: app as unknown as CanvasApp };
}
const stops: (() => void)[] = [];
afterEach(() => {
  stops.splice(0).forEach((stop) => stop());
  vi.restoreAllMocks();
});

describe("sharing the open workflow", () => {
  it("reaches the manager without the key, once it asks by id", async () => {
    const { use } = canvas([{ id: 1, type: "Gemini", widgets_values: [KEY, "a cat"] }]);
    const id = offerWorkflow(use) ?? "";
    expect(await takeOffer("someone-else", 60)).toBeNull();
    const draft = await takeOffer(id);
    expect(draft).toMatchObject({
      title: "Two pass", originSlug: null,
      payload: { workflow: { nodes: [{ id: 1, type: "Gemini", widgets_values: ["", "a cat"] }] } },
      findings: [{ kind: "secret", node: "Gemini", what: "a Google key" }],
    });
    expect(JSON.stringify(draft)).not.toContain(KEY);
    expect((draft?.payload.workflow as Raw).id).toBeUndefined();
  });

  it("remembers its post on the workflow and says so the next time", async () => {
    const { use, graph } = canvas([{ id: 1, type: "A" }]);
    await takeOffer(offerWorkflow(use) ?? "");
    expect(noteShared("ann/two-pass")).toBe(true);
    await vi.waitFor(() => expect(graph.extra.wp_community).toEqual({ slug: "ann/two-pass" }));
    const again = await takeOffer(offerWorkflow(use) ?? "");
    expect(again?.originSlug).toBe("ann/two-pass");
    expect(JSON.stringify(again?.payload)).not.toContain("wp_community");
  });

  it("does not mark another workflow opened meanwhile", async () => {
    const { use, app, graph } = canvas([{ id: 1, type: "A" }]);
    await takeOffer(offerWorkflow(use) ?? "");
    app.extensionManager.workflow.activeWorkflow.path = "workflows/Other.json";
    noteShared("ann/two-pass");
    await new Promise((r) => { setTimeout(r, 30); });
    expect(graph.extra).toEqual({});
  });

  it("leaves the title open for ComfyUI's own names", async () => {
    const { use, app } = canvas([{ id: 1, type: "A" }]);
    app.extensionManager.workflow.activeWorkflow.filename = "Unsaved Workflow (2)";
    expect((await takeOffer(offerWorkflow(use) ?? ""))?.title).toBe("");
  });

  it("has nothing to offer on an empty canvas", () => {
    expect(offerWorkflow(canvas([]).use)).toBeNull();
  });
});

describe("opening one from the community", () => {
  const shared = { id: "theirs", nodes: [{ id: 1, type: "A" }], extra: { ds: {} } };

  it("goes to a new tab under a free name, without running or replacing anything", async () => {
    const { app } = canvas([], ["workflows/Two pass.json"]);
    expect(await openOnCanvas("Two pass", shared, "bob/two-pass")).toBe(true);
    expect(app.loadGraphData).toHaveBeenCalledWith(
      { nodes: shared.nodes, extra: { ds: {}, wp_community: { slug: "bob/two-pass" } } }, true, true, "Two pass (2)",
    );
  });

  it("only the canvas that was in front last gets it", async () => {
    const old = canvas([]);
    await new Promise((r) => { setTimeout(r, 5); });
    const latest = canvas([]);
    await openOnCanvas("x", shared, null);
    expect(old.app.loadGraphData).not.toHaveBeenCalled();
    expect(latest.app.loadGraphData).toHaveBeenCalledOnce();
  });

  it("refuses where ComfyUI has no workflow tabs, and says so when none opens", async () => {
    const { app } = canvas([]);
    (app as { extensionManager?: unknown }).extensionManager = undefined;
    expect(await openOnCanvas("x", shared, null)).toBe(false);
    stops.splice(0).forEach((stop) => stop());
    vi.spyOn(window, "open").mockReturnValue(null);
    expect(await openOnCanvas("x", shared, null)).toBe(false);
  });

  it("names are plain file names", () => {
    expect(freeName("../a\\b:c?", () => false)).toBe("a b c");
    expect(freeName("  ", () => false)).toBe("Community workflow");
  });
});

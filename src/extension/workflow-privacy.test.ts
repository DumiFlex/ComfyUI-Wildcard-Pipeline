import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import corpus from "../../tests/fixtures/secrets-corpus.json";
import { secretIn } from "./secrets-scan";
import { prepareWorkflow } from "./workflow-privacy";

const secrets = corpus.cases.filter((c) => c.found).map((c) => c.parts.join(""));
const KEY = secrets[0] ?? "";
const graph = (nodes: unknown[], more: Record<string, unknown> = {}) => ({ nodes, links: [], version: 0.4, ...more });
const node = (more: Record<string, unknown>) => ({ id: 1, type: "Some", ...more });
const values = (value: unknown): unknown => {
  const nodes = prepareWorkflow(graph([node({ widgets_values: [value] })])).workflow.nodes as { widgets_values: unknown[] }[];
  return nodes[0]?.widgets_values[0];
};

describe("prepareWorkflow", () => {
  it("cuts every kind of key out of the copy, wherever it sits, and leaves the original", () => {
    const raw = graph(
      [
        node({ title: "Gemini", mode: 4, widgets_values: ["hi", KEY], properties: { deep: [{ x: KEY }] } }),
        node({ type: "sub" }),
        ...secrets.map((s) => node({ widgets_values: { text: `before ${s} after` } })),
      ],
      { definitions: { subgraphs: [graph([node({ title: "Inside", widgets_values: [KEY] })], { id: "sub" })] } },
    );
    const before = JSON.stringify(raw);
    const { workflow, findings, nodeTypes } = prepareWorkflow(raw);
    expect(secretIn(JSON.stringify(workflow))).toBeNull();
    expect(JSON.stringify(raw)).toBe(before);
    expect(findings).toContainEqual({ kind: "secret", node: "Gemini", what: "a Google key" });
    expect(findings).toContainEqual({ kind: "secret", node: "Inside", what: "a Google key" });
    expect(JSON.stringify(findings)).not.toContain(KEY);
    expect(nodeTypes).toEqual(["Some"]);
  });

  it("keeps the rest of a setup that holds a key", () => {
    const setup = JSON.stringify([{ id: "a1", text: `x ${KEY} y`, file: "C:\\Users\\ann\\my pics\\cat.png" }]);
    expect(JSON.parse(String(values(setup)))).toEqual([{ id: "a1", text: "x  y", file: "cat.png" }]);
  });

  it.each([
    ["C:\\Users\\ann\\my pics\\cat.png", "cat.png"],
    ["D:/models/loras/x.safetensors", "x.safetensors"],
    ["\\\\nas\\share\\x.txt", "x.txt"],
    ["/home/ann/ComfyUI/input/a.png", "a.png"],
    ["save to ~/out/run1 please", "save to run1 please"],
    ["SDXL\\detail.safetensors", "SDXL\\detail.safetensors"],
    ["and/or, 1/2, he/she/they", "and/or, 1/2, he/she/they"],
    ["https://site.test/home/ann/x", "https://site.test/home/ann/x"],
    ["ratio 16:9, (x:1.2)", "ratio 16:9, (x:1.2)"],
    ["%date:yyyy-MM-dd%/img", "%date:yyyy-MM-dd%/img"],
  ])("folders: %s", (text, want) => expect(values(text)).toBe(want));

  it("lists pictures, notes and links for the person to decide", () => {
    const { findings, workflow } = prepareWorkflow(graph([
      node({ type: "LoadImage", widgets_values: ["me at the beach.jpg", "image"] }),
      node({ type: "MarkdownNote", title: "Todo", widgets_values: ["ask Bob"] }),
      node({ type: "Note", widgets_values: [""] }),
      node({ widgets_values: ["see https://example.com/x for more"] }),
    ], { extra: { ds: { scale: 1 }, info: { author: "Ann" } } }));
    expect(findings).toEqual([
      { kind: "picture", node: "LoadImage", what: "me at the beach.jpg" },
      { kind: "note", node: "Todo", what: "ask Bob" },
      { kind: "link", node: "Some", what: "https://example.com/x" },
    ]);
    expect(workflow.extra).toEqual({ ds: { scale: 1 } });
  });

  it("leaves our own example workflows as they are", () => {
    for (const file of readdirSync("example_workflows").filter((f) => f.endsWith(".json"))) {
      const raw = JSON.parse(readFileSync(`example_workflows/${file}`, "utf8")) as Record<string, unknown>;
      const { workflow, findings } = prepareWorkflow(raw);
      expect(findings.filter((f) => f.kind === "secret" || f.kind === "folder"), file).toEqual([]);
      expect(workflow.nodes, file).toEqual(raw.nodes);
    }
  });
});

import { describe, expect, it } from "vitest";
import { runChecks, type CheckInput } from "./checks";
import type { PlainNode } from "./fake-graph";

const fixedRow = (uid: string, name: string, value: string) => ({
  id: "0a0b0c0d",
  _uid: uid,
  type: "fixed_values",
  enabled: true,
  meta: { name: "Fixed" },
  entries: [],
  instance: {},
  payload: { values: [{ id: "v1", name, value }] },
});

function ctx(id: number, rows: unknown[], mode = 0): PlainNode {
  return {
    id,
    type: "WP_Context",
    mode,
    inputs: [{ name: "upstream", link: null, type: "PIPELINE_CONTEXT" }],
    outputs: [{ name: "context", links: [], type: "PIPELINE_CONTEXT" }],
    widgets: [{ name: "wp_modules", value: JSON.stringify({ version: 1, modules: rows }) }],
  };
}

function asm(id: number, template: string): PlainNode {
  return {
    id,
    type: "WP_PromptAssembler",
    inputs: [{ name: "context", link: null, type: "PIPELINE_CONTEXT" }],
    outputs: [{ name: "positive", links: [], type: "STRING" }],
    widgets: [{ name: "template", value: template }, { name: "negative_template", value: "" }],
  };
}

function chain(nodes: PlainNode[]): CheckInput {
  const links = [];
  for (let i = 0; i + 1 < nodes.length; i++) {
    const id = i + 1;
    links.push({ id, origin_id: nodes[i].id, origin_slot: 0, target_id: nodes[i + 1].id, target_slot: 0 });
    nodes[i].outputs?.[0]?.links?.push(id);
    const input = nodes[i + 1].inputs?.[0];
    if (input) input.link = id;
  }
  return { nodes, links };
}

describe("agent canvas checks", () => {
  it("flags a template variable nothing upstream sets", () => {
    const found = runChecks(chain([ctx(1, [fixedRow("aaaaaaaaaaaa", "who", "a cat")]), asm(2, "$who, $where")]));
    expect(found).toEqual([
      expect.objectContaining({ node: 2, type: "missing_template_variable", variable: "where", severity: "warning" }),
    ]);
  });

  it("sees variables across Context nodes", () => {
    const found = runChecks(chain([
      ctx(1, [fixedRow("aaaaaaaaaaaa", "who", "a cat")]),
      ctx(2, [fixedRow("bbbbbbbbbbbb", "where", "a roof")]),
      asm(3, "$who on $where"),
    ]));
    expect(found.filter((f) => f.severity !== "info")).toEqual([]);
  });

  it("scans a Loop frame's own prompt and negative too", () => {
    const node = asm(2, "$who");
    node.widgets?.push({ name: "wp_frames", value: JSON.stringify({ "2": { template: "$who at $night" }, "3": { negative: "$blur" } }) });
    const found = runChecks(chain([ctx(1, [fixedRow("aaaaaaaaaaaa", "who", "a cat")]), node]));
    expect(found.map((f) => f.variable).sort()).toEqual(["blur", "night"]);
  });

  it("stays quiet on a muted node", () => {
    const found = runChecks(chain([ctx(1, [fixedRow("aaaaaaaaaaaa", "who", "a cat")]), { ...asm(2, "$nope"), mode: 2 }]));
    expect(found).toEqual([]);
  });

  it("labels each finding with the canvas wording", () => {
    const [f] = runChecks(chain([ctx(1, []), asm(2, "$x")]));
    expect(f?.label).toBe("missing");
  });
});

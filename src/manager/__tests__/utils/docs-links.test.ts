import { describe, expect, it } from "vitest";
import type { AiChatStep } from "../../api/types";
import { docsLink, docsSources } from "../../utils/docs-links";

const step = (page: string, section = ""): AiChatStep =>
  ({ tool: "explain", note: "", ok: true, doc: { page, title: page, section } });

describe("docsLink", () => {
  it("opens the page at its section", () => {
    expect(docsLink("docs:test-runner#What%20it's%20for")).toEqual({
      label: "Test Runner › What it's for",
      to: { name: "documentation-page", params: { page: "test-runner" }, hash: "#s-what-it-s-for" },
    });
    expect(docsLink("docs:test-runner")?.to).toEqual({ name: "documentation-page", params: { page: "test-runner" } });
  });

  it("ignores other links, unknown pages and a broken section", () => {
    expect(docsLink("https://example.com")).toBeNull();
    expect(docsLink("docs:nope")).toBeNull();
    expect(docsLink("docs:test-runner#%E0")?.label).toBe("Test Runner");
  });
});

describe("docsSources", () => {
  it("links each page read once, without those the answer links", () => {
    const steps = [step("test-runner", "Rolls (seeds)"), step("test-runner", "Rolls (seeds)"), step("howto-share"), step("nope")];
    const all = docsSources(steps, "Done.");
    expect(all.match(/\[Docs\]/g)).toHaveLength(2);
    expect(all).toContain("(docs:test-runner#Rolls%20%28seeds%29)");
    expect(docsSources(steps, "See [Docs › Test Runner](docs:test-runner).")).toBe("[Docs](docs:howto-share)");
    expect(docsSources([{ tool: "read", note: "", ok: true }], "Hi")).toBe("");
  });
});

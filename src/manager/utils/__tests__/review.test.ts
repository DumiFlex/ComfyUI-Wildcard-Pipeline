import { describe, expect, it } from "vitest";
import type { AiChatProposal } from "../../api/types";
import { cardViews } from "../../composables/aiCards";
import { changesOnly, compareChange, hasUnchanged, reviewable } from "../review";

function proposal(pid: string, op: unknown): AiChatProposal {
  return { pid, tool: "t", title: pid, summary: "", preview: [], warnings: [], after: null, op } as AiChatProposal;
}

const rule = (id: string, value: string) => ({
  id, branches: [{ condition: { var: "weather", op: "contains", value }, action: { target_var: "light", mode: "replace", value } }],
});
const rules = proposal("p1", {
  op: "update", kind: "module", type: "derivation", id: "aaaa0001", name: "Light",
  before: { payload: { rules: [rule("a", "rain")] } },
  body: { payload: { rules: [rule("a", "rain"), rule("b", "sleet")] } },
});

describe("review", () => {
  it("goes through changes, not links and deletes", () => {
    const list = [rules, proposal("p2", { op: "open", kind: "doc", type: "doc", id: "x" }),
      proposal("p3", { op: "delete", kind: "delete", items: [], categories: [], tags: [] })];
    expect(reviewable(list).map((p) => p.pid)).toEqual(["p1"]);
  });

  it("leaves out unchanged rules and keeps their numbers", () => {
    const views = cardViews(rules);
    expect(hasUnchanged(views)).toBe(true);
    const only = views.map(changesOnly).find((v) => v.kind === "derivation");
    expect(only?.kind === "derivation" && only.numbers).toEqual([2]);
    expect(only?.kind === "derivation" && only.rules).toHaveLength(1);
    expect(hasUnchanged(views.map(changesOnly))).toBe(false);
  });

  it("sends the after-state without unticked options, and the draft it was built on", () => {
    const add = proposal("p4", {
      op: "update", kind: "module", type: "wildcard", id: "aaaa0002", name: "W", basis: "editor",
      before: { payload: { options: [{ id: "o1", value: "a" }] } },
      body: { payload: { options: [{ id: "o1", value: "a" }, { id: "o2", value: "b" }, { id: "o3", value: "c" }] } },
    });
    expect(compareChange(add, new Set(["o3"]))).toEqual({
      kind: "module", id: "aaaa0002", type: "wildcard",
      body: { payload: { options: [{ id: "o1", value: "a" }, { id: "o2", value: "b" }] } },
      was: { payload: { options: [{ id: "o1", value: "a" }] } },
    });
  });

  it("has nothing to run for a description or a filing change", () => {
    expect(compareChange(proposal("p5", { op: "update", kind: "module", type: "wildcard", id: "aaaa0002",
      name: "W", before: { description: "" }, body: { description: "x" } }), new Set())).toBeNull();
    expect(compareChange(proposal("p6", { op: "bulk", kind: "bulk", new_category: "", items: [] }), new Set())).toBeNull();
  });
});

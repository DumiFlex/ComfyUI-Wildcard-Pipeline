import { describe, expect, it } from "vitest";
import type { AiChatProposal } from "../../api/types";
import { cardGroups, groupKey, groupOf, groupTitle, MIN_GROUP, stepTitle } from "../card-groups";

function create(pid: string, type = "wildcard"): AiChatProposal {
  return {
    pid, tool: `create_${type}`, title: `Create ${type} ${pid}`, summary: "", preview: [], warnings: [], after: null,
    op: { op: "create", kind: "module", new_category: "", body: { type, name: pid, category_id: null, tags: [], payload: {} } },
  } as unknown as AiChatProposal;
}

function update(pid: string, tool: string): AiChatProposal {
  return {
    pid, tool, title: `${tool} ${pid}`, summary: "", preview: [], warnings: [], after: null,
    op: { op: "update", kind: "module", type: "wildcard", id: pid, name: pid, body: {}, before: {} },
  } as unknown as AiChatProposal;
}

function other(pid: string, op: string): AiChatProposal {
  return { pid, tool: op, title: op, summary: "", preview: [], warnings: [], after: null, op: { op } } as unknown as AiChatProposal;
}

describe("card groups", () => {
  it("keys cards by what they do and leaves links and deletes alone", () => {
    expect(groupKey(create("a"))).toBe("create:wildcard");
    expect(groupKey(create("b", "constraint"))).toBe("create:constraint");
    expect(groupKey(update("c", "add_options"))).toBe("update:add_options");
    expect(groupKey(other("x", "bulk"))).toBe("bulk");
    expect(groupKey(other("x", "categories"))).toBe("manage:categories");
    expect(groupKey(other("x", "tags"))).toBe("manage:tags");
    for (const op of ["open", "delete"]) expect(groupKey(other("x", op))).toBeNull();
    const tpl = { ...create("t"), op: { op: "create", kind: "template", new_category: "", body: {} } } as unknown as AiChatProposal;
    expect(groupKey(tpl)).toBe("create:template");
  });

  it("makes one plan of an answer's change cards, a step per kind in the order its first card comes", () => {
    const cards = [
      update("u1", "add_options"), create("w1"), create("w2"), update("u2", "add_options"),
      create("c1", "constraint"), create("w3"), update("u3", "add_options"), other("o", "open"),
    ];
    const groups = cardGroups(cards);
    expect(MIN_GROUP).toBe(2);
    expect(groups).toHaveLength(1);
    expect(groups[0].steps.map((st) => st.key)).toEqual(["update:add_options", "create:wildcard", "create:constraint"]);
    expect(groups[0].steps[1].pids).toEqual(["w1", "w2", "w3"]);
    expect(groups[0].pids).toEqual(["u1", "u2", "u3", "w1", "w2", "w3", "c1"]);
    const by = groupOf(groups);
    expect(by.get("c1")?.key).toBe("plan");
    expect(by.has("o")).toBe(false);
    // One change card (a link beside it) stays a card of its own.
    expect(cardGroups([create("w1"), other("o", "open")])).toEqual([]);
  });

  it("titles a step by its lone card or what its cards do together", () => {
    const one = create("w1");
    expect(stepTitle({ key: "create:wildcard", pids: ["w1"] }, [one])).toBe("Create wildcard w1");
    expect(stepTitle({ key: "create:wildcard", pids: ["w1", "w2"] }, [one, create("w2")])).toBe("Create 2 wildcards");
    const filing = (pid: string, ids: string[], body: Record<string, unknown> = { category_id: null }) => ({
      ...other(pid, "bulk"),
      op: { op: "bulk", kind: "bulk", new_category: "", items: ids.map((id) => ({ kind: "module", id, name: id, body, before: {} })) },
    }) as unknown as AiChatProposal;
    expect(stepTitle({ key: "bulk", pids: ["a", "b"] }, [filing("a", ["x", "y"]), filing("b", ["z"])])).toBe("File 3 items into 2 categories");
    expect(stepTitle({ key: "bulk", pids: ["a", "b"] }, [filing("a", ["x"], { tags: [] }), filing("b", ["x"], { tags: [] })])).toBe("Change 1 item");
  });

  it("titles a group", () => {
    expect(groupTitle("create:wildcard", 14)).toBe("Create 14 wildcards");
    expect(groupTitle("create:fixed_values", 3)).toBe("Create 3 fixed values");
    expect(groupTitle("create:widget", 3)).toBe("Create 3 widgets");
    expect(groupTitle("update:add_options", 8)).toBe("Add options to 8 items");
    expect(groupTitle("update:update_info", 1)).toBe("Describe 1 item");
    expect(groupTitle("update:mystery", 4)).toBe("Change 4 items");
    expect(groupTitle("manage:categories", 2)).toBe("2 category changes");
  });
});

import { describe, expect, it } from "vitest";
import type { AiChatSummary, HealthFinding } from "../../api/types";
import { chatDay, chatNote, pickUp } from "../chat-changes";
import { _resetMentionsForTests, withMentionIds } from "../chat-completions";
import { findingAsk, fixAsk, startSubjects, topFinding } from "../chat-start";

const chat = (id: string, day: number, waiting = 0, applied = 0): AiChatSummary => ({
  id, title: id, pinned: false, turns: 2, waiting, applied,
  created_at: "2026-12-01T00:00:00Z", updated_at: `2026-12-${String(day).padStart(2, "0")}T00:00:00Z`,
});
const finding = (severity: HealthFinding["severity"], key: string): HealthFinding => ({
  check: "same_options", severity, key, detail: "Has the same 8 options.",
  item: { kind: "module", id: "b0000006", name: "Weather", type: "wildcard" },
});

describe("start page", () => {
  it("puts chats with waiting changes first and always leaves room for a recent one", () => {
    const list = [chat("new", 20), chat("w1", 10, 1), chat("w2", 12, 3), chat("w3", 11, 1), chat("old", 2)];
    expect(pickUp(list).map((c) => c.id)).toEqual(["w2", "w3", "new"]);
    expect(pickUp([chat("a", 1), chat("b", 2)]).map((c) => c.id)).toEqual(["b", "a"]);
  });

  it("says what a chat waits on, else what it did, else how long it is", () => {
    expect(chatNote(chat("a", 1, 1, 4))).toBe("1 change waiting");
    expect(chatNote(chat("a", 1, 0, 2))).toBe("Applied 2 changes");
    expect(chatNote({ turns: 1 })).toBe("1 message");
    expect(chatDay("nope", new Date())).toBe("Older");
  });

  it("picks the worst finding the user hasn't ignored and asks about it", () => {
    const all = [finding("tidy", "t"), finding("warning", "w"), finding("problem", "p")];
    expect(topFinding(all, new Set())?.key).toBe("p");
    expect(topFinding(all, new Set(["p"]))?.key).toBe("w");
    expect(topFinding(all, new Set(["p", "w"]))).toBeNull();
    expect(findingAsk(all[1] as HealthFinding, "Wildcards with the same options")).toContain("@Weather");
  });

  it("names every item of a shared finding, each under its own id", () => {
    _resetMentionsForTests();
    const twins = { ...finding("warning", "w"), check: "duplicate_name",
      others: [{ kind: "module" as const, id: "b0000007", name: "Weather", type: "wildcard" }] };
    const ask = findingAsk(twins, "Same name twice");
    expect(ask).toContain("@Weather and @Weather (2): Same name twice");
    expect(withMentionIds(ask)).toContain("[[b0000006#Weather]] and [[b0000007#Weather]]:");
    expect(withMentionIds(fixAsk([twins], "Same name twice"))).toContain("[[b0000007#Weather]]");
    const many = { ...twins, others: Array.from({ length: 7 }, (_, i) => ({ ...twins.item, id: `c000000${i}`, name: `W${i}` })) };
    expect(findingAsk(many, "x")).toContain("@W3 and 3 more: x");
  });

  it("only offers what the library can do", () => {
    const empty = startSubjects({ modules: {}, bundles: 0, templates: 0, categories: 0 });
    expect(empty.flatMap((s) => s.asks).join(" ")).not.toContain("my wildcards");
    expect(empty.every((s) => s.asks.length >= 2)).toBe(true);
  });

  it("asks to fix one finding, or a group with the overflow counted", () => {
    const one = fixAsk([finding("tidy", "t")], "Same options");
    expect(one).toContain("Same options");
    expect(one).toContain("Weather");
    const many = fixAsk(Array.from({ length: 15 }, (_, i) => finding("tidy", `t${i}`)), "Same options");
    expect(many.split("\n").filter((l) => l.startsWith("- "))).toHaveLength(12);
    expect(many).toContain("3 more");
    expect(fixAsk([], "x")).toBe("");
    // A new wildcard gets a new id, so making one doesn't mend a reference.
    const gone = { ...finding("problem", "g"), check: "missing_ref" };
    expect(fixAsk([gone], "Points at a wildcard that's gone")).toContain("take the reference out");
    expect(fixAsk([gone, gone], "Points at a wildcard that's gone").split("\n").at(-1)).toContain("would not fix it");
  });
});

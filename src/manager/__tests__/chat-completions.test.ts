import { describe, expect, it } from "vitest";
import {
  _resetMentionsForTests, applyRow, matchItems, matchRequests, matchVars, mentionItems, mentionRefs, nextBlank, probeChat,
  mentionSpans, plainMentions, rememberMention, withMentionIds, withMentionLabels, type ChatRow, type MentionItem,
} from "../utils/chat-completions";

const ITEMS: MentionItem[] = [
  { id: "aaaa0001", name: "Hairstyle", kind: "wildcard", variable: "hair" },
  { id: "aaaa0002", name: "Hair Color", kind: "wildcard", variable: "hair_color" },
  { id: "aaaa0003", name: "Outfit [winter]", kind: "combine", variable: "outfit" },
  { id: "bbbb0001", name: "Fantasy pack", kind: "bundle" },
];

describe("probeChat", () => {
  it("finds @ items, $ vars, model refs and bare words", () => {
    expect(probeChat("more options for @hai", 21)).toEqual({ mode: "item", start: 17, query: "hai" });
    expect(probeChat("use $hair_c", 11)).toEqual({ mode: "var", start: 4, query: "hair_c" });
    expect(probeChat("add <lora:styl", 14)).toEqual({ mode: "model", start: 10, query: "styl", kind: "lora" });
    expect(probeChat("blonde", 6)).toEqual({ mode: "word", start: 0, query: "blonde" });
  });
  it("stays closed on escapes, accessors and short words", () => {
    expect(probeChat("costs $$5", 9)).toBeNull();
    expect(probeChat("$outfit.SHO", 11)).toBeNull();
    expect(probeChat("ab", 2)).toBeNull();
  });
});

describe("saved requests", () => {
  const list = [
    { id: "1", name: "tidy", text: "Tidy my tags" },
    { id: "2", name: "restyle", text: "Restyle [item] as [style]" },
    { id: "3", name: "no-style", text: "Drop the style words" },
  ];
  it("opens on a slash at the start of an empty box only", () => {
    expect(probeChat("/re", 3)).toEqual({ mode: "request", start: 0, query: "re" });
    expect(probeChat("  /", 3)).toEqual({ mode: "request", start: 2, query: "" });
    expect(probeChat("red/blue", 8)?.mode).not.toBe("request");
    expect(probeChat("/re some text", 3)).toBeNull();
  });
  it("ranks names before what they say, and puts the text in the box", () => {
    expect(matchRequests(list, "style").map((r) => r.id)).toEqual(["3", "2"]);
    expect(matchRequests(list, "tags").map((r) => r.id)).toEqual(["1"]);
    const probe = probeChat("/re", 3);
    if (!probe) throw new Error("no probe");
    expect(applyRow("/re", 3, probe, { source: "request", request: list[1] ?? list[0] as never }).text.trim()).toBe("Restyle [item] as [style]");
  });
  it("finds blanks in order and skips mentions", () => {
    expect(nextBlank("Restyle [item] as [style]")).toEqual({ start: 8, end: 14 });
    expect(nextBlank("Restyle [item] as [style]", 14)).toEqual({ start: 18, end: 25 });
    expect(nextBlank("Restyle [[aaaa0001#Hair]] now")).toBeNull();
  });
});

describe("matching", () => {
  it("matches names and variables, best first", () => {
    expect(matchItems(ITEMS, "hair").map((i) => i.id)).toEqual(["aaaa0001", "aaaa0002"]);
    expect(matchItems(ITEMS, "hair_color").map((i) => i.id)).toEqual(["aaaa0002"]);
    expect(matchItems(ITEMS, "pack").map((i) => i.id)).toEqual(["bbbb0001"]);
    expect(matchItems(ITEMS, "").length).toBe(4);
  });
  it("matches variables by prefix before substring", () => {
    const vars = [{ name: "eye_color", kind: "wildcard" }, { name: "color", kind: "fixed_values" }];
    expect(matchVars(vars, "col").map((v) => v.name)).toEqual(["color", "eye_color"]);
  });
});

describe("applyRow", () => {
  it("inserts a mention in place of @query, with a space", () => {
    const text = "add more to @hai please";
    const p = probeChat(text, 15)!;
    const row: ChatRow = { source: "item", item: ITEMS[0] };
    const r = applyRow(text, 15, p, row);
    expect(r.text).toBe("add more to @Hairstyle please");
    expect(r.caret).toBe("add more to @Hairstyle".length);
  });
  it("drops brackets from a name so the mention cannot end early", () => {
    expect(rememberMention(ITEMS[2])).toBe("@Outfit winter");
    expect(withMentionIds("@Outfit winter")).toBe("[[aaaa0003#Outfit winter]]");
    const p = probeChat("@out", 4)!;
    expect(applyRow("@out", 4, p, { source: "item", item: ITEMS[2] }).text).toBe("@Outfit winter ");
  });
  it("eats the rest of a word when picking mid-word", () => {
    const p = probeChat("$haxx", 3)!;
    expect(applyRow("$haxx", 3, p, { source: "var", v: { name: "hair", kind: "wildcard" } }).text).toBe("$hair ");
  });
  it("inserts only the path inside a typed lora reference", () => {
    const text = "<lora:sty";
    const p = probeChat(text, text.length)!;
    const r = applyRow(text, text.length, p, { source: "lora", model: { name: "style", path: "pack/style.safetensors", folder: "pack" } });
    expect(r.text).toBe("<lora:pack/style.safetensors");
  });
  it("writes the whole reference for a bare word, and the tag separator", () => {
    const p = probeChat("styl", 4)!;
    expect(applyRow("styl", 4, p, { source: "embedding", model: { name: "style", path: "style.pt", folder: "" } }).text)
      .toBe("embedding:style.pt ");
    const tag = { name: "blonde_hair", matched: "blonde_hair", count: 1, category: 0, category_name: null };
    const pt = probeChat("blon", 4)!;
    expect(applyRow("blon", 4, pt, { source: "tag", tag }, ", ").text).toBe("blonde_hair, ");
  });
});

describe("mentionRefs", () => {
  it("maps picked mentions to chips and skips unknown ids", () => {
    expect(mentionRefs("[[aaaa0001#Hairstyle]] and [[ffffffff#Gone]]", ITEMS)).toEqual({
      "aaaa0001#Hairstyle": { id: "aaaa0001", type: "wildcard", name: "Hairstyle" },
    });
  });
});

describe("mentionItems", () => {
  it("lists modules with their variable, then bundles", () => {
    expect(mentionItems(
      [{ id: "aaaa0001", name: "Hairstyle", type: "wildcard", payload: { var_binding: "$hair" } },
        { id: "aaaa0004", name: "Rule", type: "derivation", payload: {} }],
      [{ id: "bbbb0001", name: "Pack" }],
    )).toEqual([
      { id: "aaaa0001", name: "Hairstyle", kind: "wildcard", variable: "hair" },
      { id: "aaaa0004", name: "Rule", kind: "derivation" },
      { id: "bbbb0001", name: "Pack", kind: "bundle" },
    ]);
  });
});

describe("mention labels", () => {
  it("sends picked @Name labels as id mentions, longest name first", () => {
    _resetMentionsForTests();
    expect(withMentionIds("@Hairstyle")).toBe("@Hairstyle");
    rememberMention(ITEMS[0]);
    rememberMention({ id: "aaaa0009", name: "Hairstyle long" });
    expect(withMentionIds("mix @Hairstyle long with @Hairstyle, not @Hairstyles or a@Hairstyle"))
      .toBe("mix [[aaaa0009#Hairstyle long]] with [[aaaa0001#Hairstyle]], not @Hairstyles or a@Hairstyle");
  });
  it("numbers a second item of the same name, so each keeps its own id", () => {
    _resetMentionsForTests();
    const twin: MentionItem = { ...ITEMS[0], id: "aaaa0008" };
    expect(rememberMention(ITEMS[0])).toBe("@Hairstyle");
    expect(rememberMention(twin)).toBe("@Hairstyle (2)");
    expect(rememberMention(ITEMS[0])).toBe("@Hairstyle");
    const p = probeChat("@hai", 4)!;
    expect(applyRow("@hai", 4, p, { source: "item", item: twin }).text).toBe("@Hairstyle (2) ");
    expect(withMentionIds("@Hairstyle and @Hairstyle (2)")).toBe("[[aaaa0001#Hairstyle]] and [[aaaa0008#Hairstyle]]");
    const back = withMentionLabels("[[aaaa0008#Hairstyle]], [[aaaa0001#Hairstyle]]");
    expect(withMentionIds(back)).toBe("[[aaaa0008#Hairstyle]], [[aaaa0001#Hairstyle]]");
  });
  it("shows a sent message's mentions as labels again", () => {
    _resetMentionsForTests();
    const back = withMentionLabels("describe [[aaaa0002#Hair Color]] and [[aaaa0003]]");
    expect(back).toBe("describe @Hair Color and [[aaaa0003]]");
    expect(withMentionIds(back)).toBe("describe [[aaaa0002#Hair Color]] and [[aaaa0003]]");
  });
});

describe("plainMentions", () => {
  it("shows mentions and refs by name", () => {
    expect(plainMentions("Describe [[fe224375#color]] and @{fe224375#Colors:warm!null}, [[aaaa0001]]"))
      .toBe("Describe color and Colors, [[aaaa0001]]");
  });
});

describe("mentionSpans", () => {
  it("cuts out picked labels only, and joins back to the text", () => {
    _resetMentionsForTests();
    expect(mentionSpans("a @color shirt")).toEqual([{ text: "a @color shirt", mention: false }]);
    rememberMention({ id: "aaaa0007", name: "color" });
    const text = "a @color shirt, not @colors, @color";
    const runs = mentionSpans(text);
    expect(runs.filter((r) => r.mention).map((r) => r.text)).toEqual(["@color", "@color"]);
    expect(runs.map((r) => r.text).join("")).toBe(text);
    expect(mentionSpans("")).toEqual([]);
  });
});

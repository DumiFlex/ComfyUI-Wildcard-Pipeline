import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { AiCommunityPost } from "../../../api/types";
import AiCommunityCard from "../AiCommunityCard.vue";
import AiPublishCard from "../AiPublishCard.vue";

const post = (slug: string, extra: Partial<AiCommunityPost> = {}): AiCommunityPost => ({
  slug, name: slug, kind: "module", subtype: "wildcard", holds: null, description: "Hats", stars: 1, downloads: 2,
  nsfw: false, version: 3, updated: "2026-12-01T00:00:00Z", tags: [], samples: ["beret"], ...extra,
});

describe("AiCommunityCard", () => {
  it("shows three posts, then the rest, and opens the one clicked", async () => {
    const w = mount(AiCommunityCard, { props: { card: { kind: "community", query: "hat", posts: ["a/1", "a/2", "a/3", "a/4"].map((s) => post(s)) } } });
    expect(w.findAll('[data-test="ai-community-post"]')).toHaveLength(3);
    await w.get('[data-test="ai-community-more"]').trigger("click");
    const all = w.findAll('[data-test="ai-community-post"]');
    expect(all).toHaveLength(4);
    await all[3].trigger("click");
    expect(w.emitted("open")).toEqual([["a/4"]]);
  });

  it("shows the plain title and a look inside, or a readable name from an older chat", () => {
    const preview = { rows: [{ text: "beret" }], total: 12 };
    const w = mount(AiCommunityCard, { props: { card: { kind: "community", query: "", posts: [post("a/x", { title: "Hats & caps", preview }), post("a/warm-hats")] } } });
    const [first, second] = w.findAll('[data-test="ai-community-post"]');
    expect(first.text()).toContain("Hats & caps");
    expect(first.text()).toContain("beret");
    expect(first.text()).toContain("12 options");
    expect(second.text()).toContain("Warm hats");
  });

  it("says which one the user has and what an update changes", () => {
    const mine = { id: "x", name: "My hats", version: 1 };
    const w = mount(AiCommunityCard, { props: { card: { kind: "community", query: "", posts: [post("a/1", { mine, changes: ["added option \"fez\""] })] } } });
    expect(w.get('[data-test="ai-community-mine"]').text()).toBe("In your library as My hats, v1 (v3 is out)");
    expect(w.get('[data-test="ai-community-changes"]').text()).toContain("fez");
  });
});

describe("AiPublishCard", () => {
  it("shows the post and only opens the form on click", async () => {
    const w = mount(AiPublishCard, { props: { card: {
      kind: "publish", id: "x", bundle: false, item: "Hat", name: "hat", description: "Two hats.", tags: ["hats"],
      change_note: "Adds a fez", nsfw: true, slug: "", notes: ["Marked NSFW"],
    } } });
    for (const t of ["Two hats.", "hats", "Adds a fez", "NSFW", "Nothing is shared yet"]) expect(w.text()).toContain(t);
    expect(w.emitted("open")).toBeUndefined();
    await w.get('[data-test="ai-publish-open"]').trigger("click");
    expect(w.emitted("open")).toHaveLength(1);
  });
});

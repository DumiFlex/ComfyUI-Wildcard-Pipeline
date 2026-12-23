import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AiPublishCard, BundleRow, ModuleRow } from "../../api/types";
import { askCommunity, openPublishForm } from "../community-calls";

const requestPublish = vi.hoisted(() => vi.fn());
vi.mock("../../import-export/guided-publish-store", () => ({ useGuidedPublishStore: () => ({ requestPublish }) }));

const answers = (map: Record<string, unknown>): typeof fetch => vi.fn(async (url: string | URL | Request) => {
  const path = String(url).split("/api/v1")[1] ?? "";
  return path in map ? new Response(JSON.stringify({ data: map[path] })) : new Response("{}", { status: 404 });
}) as unknown as typeof fetch;

describe("askCommunity", () => {
  it("sends only the search words and hides NSFW packs unless asked", async () => {
    const f = answers({ "/search?q=street+outfit&sort=stars&limit=12&kind=bundle": [{ slug: "a/b" }] });
    expect(await askCommunity({ id: "1", tool: "community_search", label: "", args: { query: "street outfit", kind: "bundle" } }, f)).toEqual({ posts: [{ slug: "a/b" }] });
    await askCommunity({ id: "1", tool: "community_search", label: "", args: { query: "x", nsfw: true } }, f);
    expect(String(vi.mocked(f).mock.calls[1][0])).toContain("include_nsfw=true");
  });

  it("reads a post's latest version without counting a download", async () => {
    const f = answers({
      "/posts/a/b": { slug: "a/b", latest_version_number: 3 },
      "/posts/a/b/versions/3": { payload_json: { type: "wildcard" } },
      "/posts/a/b/versions": [{ version_number: 3, changelog: "More hats" }],
    });
    expect(await askCommunity({ id: "1", tool: "community_read", label: "", args: { post: "a/b" } }, f)).toEqual({ post: {
      detail: { slug: "a/b", latest_version_number: 3 }, payload: { type: "wildcard" }, notes: [{ version: 3, changelog: "More hats" }],
    } });
    expect(vi.mocked(f).mock.calls.map((c) => String(c[0])).join()).not.toContain("download");
  });

  it("says so when the post is gone or the site is down", async () => {
    const read = { id: "1", tool: "community_read" as const, label: "", args: { post: "a/b" } };
    expect(await askCommunity(read, answers({}))).toEqual({ text: "couldn't: that post isn't on the community site any more" });
    const down = vi.fn().mockRejectedValue(new TypeError("offline")) as unknown as typeof fetch;
    expect(await askCommunity(read, down)).toEqual({ text: expect.stringContaining("didn't answer") });
  });
});

describe("openPublishForm", () => {
  const card: AiPublishCard = {
    kind: "publish", id: "aaaa0001", bundle: false, item: "Hat", name: "hat", description: "Two hats.",
    tags: ["hats"], change_note: "Adds a fez", nsfw: false, slug: "mira/hats", notes: [],
  };
  const row = {
    id: "aaaa0001", type: "wildcard", name: "Hat", description: "", tags: ["old"], category_id: null, is_favorite: false,
    payload: { var_binding: "hat", options: [] }, content_rating: "nsfw", community_post_slug: "mira/hats",
  } as unknown as ModuleRow;
  const router = {} as never;
  beforeEach(() => requestPublish.mockReset());

  it("fills the form with the card's texts, and never lowers the item's rating", async () => {
    await openPublishForm(card, router, [row], []);
    const pub = requestPublish.mock.calls[0][0];
    expect(pub).toMatchObject({ name: "hat", description: "Two hats.", tags: ["hats"], changelog: "Adds a fez", content_rating: "nsfw", community_post_slug: "mira/hats" });
    expect(pub.payload).toMatchObject({ name: "Hat", tags: ["old"] }); // the item itself is untouched
  });

  it("publishes a bundle as one, and refuses an item that is gone", async () => {
    const bundle = { id: "bbbb0001", name: "Looks", description: "", tags: [], children: [] } as unknown as BundleRow;
    await openPublishForm({ ...card, id: "bbbb0001", bundle: true, change_note: "" }, router, [], [bundle]);
    expect(requestPublish.mock.calls[0][0]).not.toHaveProperty("changelog");
    await expect(openPublishForm(card, router, [], [])).rejects.toThrow("isn't in your library any more");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

const list = vi.fn();
const save = vi.fn();
vi.mock("../api/client", () => ({ api: { communityLinks: { list, save } } }));

const TOKEN = "abcdefghijklmnop_-123456";

describe("community links", () => {
  beforeEach(() => {
    vi.resetModules();
    list.mockReset();
    save.mockReset().mockResolvedValue({ slug: "x" });
  });

  it("sends a post's token as a header, never in the address, and only for that post", async () => {
    list.mockResolvedValue({ links: { "ann/secret": TOKEN } });
    const { fetchCommunityPost } = await import("./community-links");
    const fetchFn = vi.fn<typeof fetch>(async () => new Response("{}"));
    await fetchCommunityPost("ann/secret", "/download", fetchFn);
    await fetchCommunityPost("ann/open", "", fetchFn);
    const [secret, open] = fetchFn.mock.calls;
    expect(secret?.[1]).toEqual({ headers: { "X-WPC-Share": TOKEN } });
    expect(String(secret?.[0])).toMatch(/\/api\/v1\/posts\/ann\/secret\/download$/);
    expect(open).toHaveLength(1);
    expect(list).toHaveBeenCalledTimes(1);
  });

  it("reads the list again after a new link, and when it couldn't be read", async () => {
    list.mockRejectedValueOnce(new Error("down")).mockResolvedValue({ links: {} });
    const { fetchCommunityPost, rememberCommunityLink } = await import("./community-links");
    const fetchFn = vi.fn<typeof fetch>(async () => new Response("{}"));
    await fetchCommunityPost("ann/a", "", fetchFn);
    await fetchCommunityPost("ann/a", "", fetchFn);
    expect(list).toHaveBeenCalledTimes(2);
    await rememberCommunityLink("ann/a", TOKEN);
    await fetchCommunityPost("ann/a", "", fetchFn);
    expect(save).toHaveBeenCalledWith("ann/a", TOKEN);
    expect(list).toHaveBeenCalledTimes(3);
  });

  it("never throws when the link can't be kept", async () => {
    save.mockRejectedValue(new Error("no"));
    const { rememberCommunityLink } = await import("./community-links");
    await expect(rememberCommunityLink("ann/a", TOKEN)).resolves.toBeUndefined();
  });
});

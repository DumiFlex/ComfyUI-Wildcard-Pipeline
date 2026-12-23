import { describe, expect, it } from "vitest";
import { WPC_API_URL } from "../config/links";
import { communityLink, communityPath, parseCommunityPath } from "./routes";

const TOKEN = "abcdefghijklmnop_-123456";

describe("community addresses", () => {
  it.each(["/community/p/ann/hats", `/community/s/${TOKEN}`, "/community/u/ann", "/community/library", "/community"])(
    "%s survives the round trip",
    (path) => expect(communityPath(parseCommunityPath(path.split("/").slice(2)))).toBe(path),
  );

  it("keeps the share link as the address once the post is known", () => {
    expect(communityPath({ view: "detail", slug: "ann/hats", share: TOKEN })).toBe(`/community/s/${TOKEN}`);
  });

  it("opens browse for a token that can't be one", () => {
    expect(parseCommunityPath(["s", "nope"])).toEqual({ view: "browse" });
  });
});

describe("communityLink", () => {
  it("reads links to a post", () => {
    expect(communityLink(` ${WPC_API_URL}/s/${TOKEN}\n`)).toEqual({ view: "detail", share: TOKEN });
    expect(communityLink(`${WPC_API_URL}/p/ann/hats?ref=x`)).toEqual({ view: "detail", slug: "ann/hats" });
  });

  it("leaves everything else alone", () => {
    for (const text of ["", "{}", `${WPC_API_URL}/about`, `https://elsewhere.test/s/${TOKEN}`, `${WPC_API_URL}/p/%E0%A4%A/x`]) {
      expect(communityLink(text), text).toBeNull();
    }
  });
});

/**
 * The Community tab's addresses (`/community/...`) and the views they open.
 */
import { WPC_API_URL } from "../config/links";
import { SHARE_TOKEN_RE } from "./community-links";
import type { FrameTarget, FrameView } from "./frameBridge";

const LISTS: ReadonlySet<string> = new Set<FrameView>(["bundles", "library", "deleted"]);

/** Path segments after `/community`; anything unknown opens browse. */
export function parseCommunityPath([kind, a, b]: string[]): FrameTarget {
  if (kind === "p" && a && b) return { view: "detail", slug: `${a}/${b}` };
  if (kind === "s" && a && SHARE_TOKEN_RE.test(a)) return { view: "detail", share: a };
  if (kind === "u" && a) return { view: "profile", username: a };
  if (kind && LISTS.has(kind)) return { view: kind as FrameView };
  return { view: "browse" };
}

/** A link to a post on the community site (`/p/<owner>/<name>` or a share
 *  link, `/s/<token>`), pasted by the user. Null for any other text. */
export function communityLink(text: string): FrameTarget | null {
  try {
    const url = new URL(text.trim());
    if (url.host !== new URL(WPC_API_URL).host) return null;
    const target = parseCommunityPath(url.pathname.split("/").filter(Boolean).map(decodeURIComponent));
    return target.view === "detail" ? target : null;
  } catch {
    return null;
  }
}

export function communityPath(target: FrameTarget): string {
  if (target.view === "detail" && target.share) return `/community/s/${target.share}`;
  if (target.view === "detail" && target.slug) {
    return `/community/p/${target.slug.split("/").map(encodeURIComponent).join("/")}`;
  }
  if (target.view === "profile" && target.username) {
    return `/community/u/${encodeURIComponent(target.username)}`;
  }
  return LISTS.has(target.view) ? `/community/${target.view}` : "/community";
}

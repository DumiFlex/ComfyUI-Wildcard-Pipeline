/**
 * The Community tab's addresses (`/community/...`) and the views they open.
 */
import type { FrameTarget, FrameView } from "./frameBridge";

const LISTS: ReadonlySet<string> = new Set<FrameView>(["bundles", "library", "deleted"]);

/** Path segments after `/community`; anything unknown opens browse. */
export function parseCommunityPath([kind, a, b]: string[]): FrameTarget {
  if (kind === "p" && a && b) return { view: "detail", slug: `${a}/${b}` };
  if (kind === "u" && a) return { view: "profile", username: a };
  if (kind && LISTS.has(kind)) return { view: kind as FrameView };
  return { view: "browse" };
}

export function communityPath(target: FrameTarget): string {
  if (target.view === "detail" && target.slug) {
    return `/community/p/${target.slug.split("/").map(encodeURIComponent).join("/")}`;
  }
  if (target.view === "profile" && target.username) {
    return `/community/u/${encodeURIComponent(target.username)}`;
  }
  return LISTS.has(target.view) ? `/community/${target.view}` : "/community";
}

/**
 * Requests about one community post, with the share link's token when only
 * people with the link can open it. The tokens live in the library's
 * database (`wp_api/community.py`), never on the items, so exports don't
 * carry them.
 */
import { api } from "../api/client";
import { WPC_API_URL } from "../config/links";

/** What a share link's token looks like (the community's `/s/<token>`). */
export const SHARE_TOKEN_RE = /^[\w-]{16,64}$/;

let links: Promise<Record<string, string>> | null = null;

function loadLinks(): Promise<Record<string, string>> {
  links ??= api.communityLinks.list().then(
    (r) => r.links,
    () => {
      // Asks again next time; until then such posts look removed.
      links = null;
      return {};
    },
  );
  return links;
}

/** Remember the link that opens `slug`. Never throws: the item is installed
 *  or shared either way, it only can't look for updates. */
export async function rememberCommunityLink(slug: string, token: string): Promise<void> {
  try {
    await api.communityLinks.save(slug, token);
    links = null;
  } catch {
    // Same as above.
  }
}

/** GET `/api/v1/posts/<slug><rest>` on the community. */
export async function fetchCommunityPost(
  slug: string,
  rest = "",
  fetchFn: typeof fetch = fetch,
): Promise<Response> {
  const url = `${WPC_API_URL}/api/v1/posts/${slug}${rest}`;
  const token = (await loadLinks())[slug];
  return token ? fetchFn(url, { headers: { "X-WPC-Share": token } }) : fetchFn(url);
}

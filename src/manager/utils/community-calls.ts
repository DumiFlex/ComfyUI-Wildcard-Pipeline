/**
 * community-calls — what the chat's community tools do in the browser: ask
 * the site's public pages (search, one post's latest version) and open its
 * publish form with the text the assistant wrote. Reading a post uses the
 * version page, not the download one, so it never counts as a download.
 * Nothing here signs in, installs or publishes.
 */
import type { Router } from "vue-router";
import type { AiPendingCall, AiPublishCard, BundleRow, ModuleRow } from "../api/types";
import { WPC_API_URL } from "../config/links";
import type { PublishablePayload } from "../import-export/single-row-publish";

type CommunityCall = Extract<AiPendingCall, { tool: "community_search" | "community_read" }>;

export type CommunityAnswer =
  | { posts: unknown[] }
  | { post: { detail: unknown; payload: unknown; notes: Array<{ version: number; changelog: string }> } }
  | { text: string };

/** Posts asked per search; the server shows the best of them. */
const LIMIT = 12;

async function get(path: string, fetchFn: typeof fetch): Promise<unknown> {
  const r = await fetchFn(`${WPC_API_URL}/api/v1${path}`, { signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(r.status === 404 || r.status === 410 ? "gone" : `HTTP ${r.status}`);
  return ((await r.json()) as { data?: unknown }).data;
}

export async function askCommunity(call: CommunityCall, fetchFn: typeof fetch = fetch): Promise<CommunityAnswer> {
  try {
    if (call.tool === "community_search") {
      const q = new URLSearchParams({ q: call.args.query, sort: call.args.sort ?? "stars", limit: String(LIMIT) });
      if (call.args.kind) q.set("kind", call.args.kind);
      if (call.args.nsfw) q.set("include_nsfw", "true");
      const found = await get(`/search?${q}`, fetchFn);
      return { posts: Array.isArray(found) ? found : [] };
    }
    const base = `/posts/${call.args.post.split("/").map(encodeURIComponent).join("/")}`;
    const detail = await get(base, fetchFn) as { latest_version_number?: number | null } | undefined;
    const latest = detail?.latest_version_number;
    if (!latest) return { text: "couldn't: that post has no published version" };
    const [version, versions] = await Promise.all([
      get(`${base}/versions/${latest}`, fetchFn),
      get(`${base}/versions`, fetchFn).catch(() => []),
    ]);
    const list = (Array.isArray(versions) ? versions : []) as Array<{ version_number?: number; changelog?: string }>;
    return { post: {
      detail, payload: (version as { payload_json?: unknown } | undefined)?.payload_json ?? null,
      notes: list.map((v) => ({ version: v.version_number ?? 0, changelog: v.changelog ?? "" })),
    } };
  } catch (e) {
    return { text: e instanceof Error && e.message === "gone"
      ? "couldn't: that post isn't on the community site any more"
      : "couldn't: the community site didn't answer; tell the user to try again later" };
  }
}

/** The library row's publishable with the card's texts for the form. The
 *  item itself is published as it is. */
export function withPostText(pub: PublishablePayload, card: AiPublishCard): PublishablePayload {
  return {
    ...pub, name: card.name, description: card.description, tags: card.tags,
    content_rating: card.nsfw ? "nsfw" : pub.content_rating,
    ...(card.change_note ? { changelog: card.change_note } : {}),
  };
}

/** Open the publish form filled in, by the same path as the Publish button
 *  (wildcards it needs that aren't on the site are asked about first). */
export async function openPublishForm(
  card: AiPublishCard, router: Router, modules: ModuleRow[], bundles: BundleRow[],
): Promise<void> {
  const [{ buildBundlePublishable, buildModulePublishable }, { useGuidedPublishStore }] = await Promise.all([
    import("../import-export/single-row-publish"), import("../import-export/guided-publish-store"),
  ]);
  const bundle = card.bundle ? bundles.find((b) => b.id === card.id) : undefined;
  const module = card.bundle ? undefined : modules.find((m) => m.id === card.id);
  const pub = bundle ? buildBundlePublishable(bundle) : module ? buildModulePublishable(module, modules) : null;
  if (!pub) throw new Error(`${card.item} isn't in your library any more`);
  await useGuidedPublishStore().requestPublish(withPostText(pub, card), router, modules, bundles);
}

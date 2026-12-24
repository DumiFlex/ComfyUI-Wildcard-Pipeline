/**
 * Packs: one shared item together with everything it needs, as one community
 * post. The payload is an ordinary export file plus `pack.main`, the id of
 * the shared item, so installing one is an ordinary import. Community side:
 * `api/app/validators/pack.py` and `web/src/api/pack.ts`.
 *
 * The published version is stamped `PACK_SCHEMA_VERSION`; the file inside
 * keeps the lowest version its content needs.
 */
import type { BundleRow, CategoryRow, ModuleRow } from "../api/types";
import {
  bundleChildBundleRefs,
  bundleChildExternalRefs,
  listReferencedUuids,
} from "./dependencies";
import type { WorkflowFinding } from "../../extension/workflow-privacy";
import { PACK_SCHEMA_VERSION } from "./migrations";
import { ITEM_BUCKETS } from "./pack-payload";
import {
  buildBundlePublishable,
  buildCopyableRow,
  buildModulePublishable,
  buildPublishBody,
  schemaVersionForPayload,
  type PublishablePayload,
} from "./single-row-publish";

type Row = Record<string, unknown>;

/** What the item is shared from. */
export interface ShareLibrary {
  modules: ModuleRow[];
  bundles: BundleRow[];
  categories: CategoryRow[];
}

/** What the Share window sends to the community page (`share` event); mirror
 *  of the community repo's `web/src/embed/share-draft.ts`. */
export interface ShareDraft {
  payload: Row;
  schemaVersion: number;
  title: string;
  description: string;
  rating: "sfw" | "nsfw";
  tags: string[];
  originSlug: string | null;
  changelog: string;
  /** Items it needs that aren't in the library, so they can't travel. */
  missing: string[];
  freshTexts: boolean;
  /** A workflow: what was taken out of the copy and what is still in it. */
  findings?: WorkflowFinding[];
}

/** What one publishable needs from the library, as ids. */
function needs(pub: PublishablePayload, bundles: BundleRow[]): { modules: string[]; bundles: string[] } {
  const row = pub.payload;
  if (!Array.isArray(row.children)) {
    return {
      modules: listReferencedUuids({
        id: String(row.id),
        type: row.type as ModuleRow["type"],
        payload: (row.payload ?? {}) as Row,
      }),
      bundles: [],
    };
  }
  const children = row.children as Row[];
  return { modules: bundleChildExternalRefs(children, bundles), bundles: bundleChildBundleRefs(children) };
}

/** A helper's row: it keeps its own rating and the post it came from, which
 *  the shared item gets from the new post. */
function helperRow(row: ModuleRow | BundleRow, pub: PublishablePayload): Row {
  return {
    ...pub.payload,
    ...(row.content_rating === "nsfw" ? { content_rating: "nsfw" } : {}),
    ...(row.community_post_slug
      ? {
          community_post_slug: row.community_post_slug,
          community_version_number: row.community_version_number ?? null,
        }
      : {}),
  };
}

/** Everything the community page needs to share `pub`. Throws when an item
 *  isn't in a shape others could install. */
export function buildShareDraft(pub: PublishablePayload, library: ShareLibrary): ShareDraft {
  const { modules, bundles } = library;
  const mainId = String(pub.payload.id);
  const rows: Row[] = [pub.payload];
  const missing: string[] = [];
  const seen = new Set([mainId]);
  let nsfw = pub.content_rating === "nsfw";

  const queue: PublishablePayload[] = [pub];
  for (let next = queue.shift(); next; next = queue.shift()) {
    const need = needs(next, bundles);
    for (const [ids, kind] of [[need.modules, "module"], [need.bundles, "bundle"]] as const) {
      for (const id of ids) {
        if (seen.has(id)) continue;
        seen.add(id);
        const row = kind === "module" ? modules.find((m) => m.id === id) : bundles.find((b) => b.id === id);
        if (!row) {
          missing.push(`a ${kind === "module" ? "wildcard" : "bundle"} that isn't in your library (${id})`);
          continue;
        }
        const helper = kind === "module"
          ? buildModulePublishable(row as ModuleRow, modules)
          : buildBundlePublishable(row as BundleRow);
        nsfw ||= row.content_rating === "nsfw";
        rows.push(helperRow(row, helper));
        queue.push(helper);
      }
    }
  }

  // The same check installs run, on every row that travels.
  for (const row of rows) {
    const bare = { ...row };
    delete bare.content_rating;
    delete bare.community_post_slug;
    delete bare.community_version_number;
    try {
      buildPublishBody({ payload: bare, name: String(row.name), description: "" });
    } catch (e) {
      throw new Error(`"${String(row.name)}" can't be shared: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  const alone = rows.length === 1;
  return {
    payload: alone ? pub.payload : packOf(mainId, rows, library.categories),
    schemaVersion: alone ? schemaVersionForPayload(pub.payload) : PACK_SCHEMA_VERSION,
    title: pub.name,
    description: pub.description,
    rating: nsfw ? "nsfw" : "sfw",
    tags: pub.tags,
    originSlug: pub.community_post_slug,
    changelog: pub.changelog ?? "",
    missing,
    freshTexts: pub.freshTexts ?? false,
  };
}

function packOf(mainId: string, rows: Row[], categories: CategoryRow[]): Row {
  const file: Record<string, unknown> = { ...buildCopyableRow({ payload: {} } as PublishablePayload) };
  for (const row of rows) {
    const one = buildCopyableRow({ payload: row } as PublishablePayload);
    for (const b of ITEM_BUCKETS) (file[b] as Row[]).push(...(one[b] as Row[]));
  }
  const used = new Set(rows.map((r) => r.category_id));
  file.categories = categories.filter((c) => used.has(c.id)).map((c) => ({ ...c }));
  file.schema_version = schemaVersionForPayload(file);
  file.exported_at = new Date().toISOString();
  file.pack = { main: mainId };
  return file;
}

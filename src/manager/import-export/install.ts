/**
 * One-shot install pipeline for community-side payloads.
 *
 * The full Import tab walks: file pick → parsePayload (JSON shape +
 * migrations + integrity verify) → ImportPicker (per-entity decisions +
 * collision detection) → buildCommitPayload → POST /import/commit.
 *
 * The community embed needs the same guarantees (schema migration,
 * integrity warnings, atomic write) but skips the picker — the user
 * already saw the post detail page and clicked Install. Everything in
 * the envelope goes in as `add`. The server collision detector will
 * surface duplicates as a 4xx with a structured error; a future
 * iteration can prompt for replace/rename via the same dialog the
 * Import tab uses today, but v1 fails loudly so users see the conflict
 * instead of silently overwriting their own work.
 *
 * Served to the framed community embed as the bridge's `install`
 * request (community/hostRuntime.ts + frameBridge.ts), so it reuses
 * this pipeline instead of re-implementing migrations or the commit shape.
 */

import { api } from "../api/client";

/** Pull the importExport bucket off the live `api` const — there's no
 *  exported ApiClient type, so we widen via `typeof` and pluck the
 *  one bucket we need. Tests inject a fake of this shape. */
type ImportExportApi = (typeof api)["importExport"];
import {
  CURRENT_SCHEMA_VERSION,
  MAX_KNOWN_SCHEMA_VERSION,
  type RawPayload,
} from "./migrations";
import { type IntegrityWarning } from "./parse";
import {
  buildCommitPayload,
  type CommitOk,
  type Decision,
  type EntityKind,
  type ResolvedCategoryEntity,
  type ResolvedEntity,
  type ResolvedSelection,
} from "./commit";
import { newShortId, isValidId } from "../utils/ids";
import type { SchemaCatalogEntry } from "@/api/types";
import { buildReattachRemap, type InstallDependencyEdge } from "./reattach";
import {
  bundleChildBundleRefs,
  bundleChildExternalRefs,
  listReferencedUuids,
  type ReferencingModuleType,
} from "./dependencies";
import { packMain } from "./pack-payload";
import { localPayloadFingerprint } from "./fingerprint";
import { stripHistory } from "../utils/history";
import type { BundleRow, ModuleRow } from "../api/types";
import { walkRemap } from "../../components/context/bundles/uuid-remap";

/**
 * Library snapshot used by the install collision pre-check. Modules
 * and bundles are looked up by `id`; the lookup payload is small
 * (just `name`) so the caller can construct the maps cheaply from
 * Pinia stores. Missing entries are taken as "no collision".
 */
export interface LibrarySnapshot {
  modules: Map<string, { id: string; name: string; type?: string; community_post_slug?: string }>;
  bundles: Map<string, { id: string; name: string; community_post_slug?: string }>;
  /** True when the library already holds this item with the same name and
   *  content. A pack's helpers that do are left out of the install, so the
   *  user is only asked about real differences. */
  holds?: (row: Record<string, unknown>) => boolean;
}

/** `LibrarySnapshot` of the stores' catalogs. */
export function librarySnapshot(modules: ModuleRow[], bundles: BundleRow[]): LibrarySnapshot {
  const bySlug = (row: ModuleRow | BundleRow) =>
    row.community_post_slug ? { community_post_slug: row.community_post_slug } : {};
  const content = (row: Record<string, unknown>) => localPayloadFingerprint(
    Array.isArray(row.children) ? row.children : stripHistory((row.payload ?? {}) as Record<string, unknown>),
  );
  return {
    modules: new Map(modules.map((m) => [m.id, { id: m.id, name: m.name, type: m.type, ...bySlug(m) }])),
    bundles: new Map(bundles.map((b) => [b.id, { id: b.id, name: b.name, ...bySlug(b) }])),
    holds: (row) => {
      const mine = Array.isArray(row.children)
        ? bundles.find((b) => b.id === row.id)
        : modules.find((m) => m.id === row.id && m.type === row.type);
      return !!mine && mine.name === row.name && content({ ...mine }) === content(row);
    },
  };
}

/**
 * A row in the live library that an incoming entity collides with.
 * Passed to `resolveCollisions` so the UI can render "X already
 * exists" with both names side-by-side.
 */
export interface InstallCollision {
  kind: EntityKind;
  id: string;
  incomingName: string;
  existingName: string;
  /** True when the live row at this id is a DIFFERENT module kind than the
   *  incoming entity (the 8-hex id-space is shared across all 5 kinds).
   *  Replace would clobber an unrelated item, so install-as-new is forced. */
  typeConflict: boolean;
}

/**
 * Per-entity decision returned from `resolveCollisions`:
 *   - `skip` drops the entity from the commit entirely.
 *   - `replace` overwrites the existing live-DB row with the
 *     incoming payload.
 *   - `rename` mints a fresh id + user-supplied name; the original
 *     library row is untouched and the incoming entity lands beside it.
 *   - `link` (D3b) drops the incoming entity and points every reference
 *     at `target_id` — an EXISTING library row already holding identical
 *     content under a different uuid. Nothing is written or overwritten;
 *     it just avoids installing a duplicate and leaving refs split across
 *     two identical rows. Offered only on an unambiguous content match
 *     (see `findContentDuplicates`), never applied automatically.
 */
export type CollisionDecision =
  | { kind: "skip" }
  | { kind: "replace" }
  | { kind: "rename"; new_name: string }
  | { kind: "link"; target_id: string };

/**
 * Tags every entity inserted in this install with the community post
 * + version it originated from. Stamped onto the row at insert time
 * (engine columns added in migration 013) so the SPA can later show
 * "installed from @author/pack" badges and surface "v2 available"
 * notifications when the post's latest_version_number drifts above
 * the locally-stored version_number.
 */
export interface InstallOrigin {
  post_slug: string;
  version_number: number;
  /**
   * Content rating from the community post detail (engine migration
   * 015). When supplied, every entity in the install gets its
   * `content_rating` stamped here so the local row renders the `18+`
   * pill without an extra fetch. Omitting it preserves the row's
   * existing flag via the COALESCE in `_update_module/_bundle`.
   */
  content_rating?: "safe" | "nsfw";
}

export interface InstallOptions {
  /** Used to POST the assembled commit. Defaults to the shared
   *  manager `api` const; tests inject a fake. */
  importExport: ImportExportApi;
  /** Tag every inserted entity with this community origin. Omitted
   *  for non-community installs (Import-tab file pick, starter set,
   *  etc.) so those rows stay NULL on the new columns. */
  origin?: InstallOrigin;
  /**
   * Snapshot of the live library at install time. Provided by the
   * host bridge so installEnvelope can detect collisions client-side
   * before the commit roundtrip. Optional for back-compat — when
   * absent, the function falls through to the original "everything
   * as add" behaviour and the server surfaces conflicts as 4xx.
   */
  library?: LibrarySnapshot;
  /** The installing post's dependency edges (module_id + slug), from the
   *  community post detail. Drives install-time reference reattachment
   *  (reattach.ts). Omitted by non-community installs → reattach no-ops. */
  dependencies?: InstallDependencyEdge[];
  /**
   * Resolver callback invoked when client-side collision detection
   * finds duplicates. Receives one row per conflict; returns a map
   * keyed by id with the user's per-row decision. Returning `null`
   * (or an empty map) cancels the install. Required for the conflict
   * UX to fire; when absent we skip the pre-check entirely and let
   * the server reject as before.
   */
  resolveCollisions?: (
    rows: InstallCollision[],
  ) => Promise<Record<string, CollisionDecision> | null>;
}

export interface InstallResult {
  ok: boolean;
  /** Per-bucket counts of entities that landed in `adds`. Mirrors the
   *  shape the picker would have produced if the user had clicked
   *  Add on everything. */
  installed: Record<EntityKind, number>;
  /** Integrity warnings surfaced by ``parsePayload``. Display these
   *  alongside the success state — they aren't blocking but they
   *  signal authoring drift (missing var refs, orphan branches, etc.). */
  warnings: IntegrityWarning[];
  /** Number of entities that got walked through a migration step on
   *  the way to ``CURRENT_SCHEMA_VERSION``. > 0 means the pack was
   *  authored against an older schema and got migrated on parse. */
  migratedEntityCount: number;
  /** Set when the server's commit succeeded. Undo + summary live here. */
  commit?: CommitOk;
  /** Set when something failed (parse, schema mismatch, server). One
   *  of ``commit`` / ``error`` is always populated. */
  error?: { code: string; message: string };
  /** Count of references auto-reattached to local library modules during
   *  install (reattach.ts). Only set on the success path; undefined/0 means
   *  nothing was remapped. */
  reattachedRefCount?: number;
}

const EMPTY_COUNTS: Record<EntityKind, number> = {
  bundle: 0,
  wildcard: 0,
  fixed_values: 0,
  combine: 0,
  derivation: 0,
  constraint: 0,
  category: 0,
  template: 0,
};

function countBucket(rows: Array<{ kind: EntityKind }>): Record<EntityKind, number> {
  const out: Record<EntityKind, number> = { ...EMPTY_COUNTS };
  for (const row of rows) out[row.kind] += 1;
  return out;
}

/**
 * Stamp every entity in a `RawPayload` bucket with a ``decision: "add"``
 * wrapper so it can flow through ``buildCommitPayload``.
 *
 * Community uploads are engine-row shaped (top-level ``name`` /
 * ``type``, type-specific fields nested under ``payload``) — the same
 * format the runtime's exporter produces. The community web side is
 * the transport layer, not the schema authority; if a payload lands
 * here without ``name`` it's the engine importer's job to reject,
 * not ours to silently patch. Lifting ``meta.name`` here used to
 * mask shape drift, which papered over the seed bug rather than
 * forcing the seed to mirror reality.
 */
function wrapAdds(
  rows: Array<Record<string, unknown>>,
): ResolvedEntity[] {
  return rows
    .filter((r): r is Record<string, unknown> & { id: string } =>
      typeof r === "object" && r !== null && typeof (r as { id?: unknown }).id === "string",
    )
    .map((entity) => ({ entity, decision: { kind: "add" as const } }));
}

function wrapCategoryAdds(
  rows: Array<Record<string, unknown>>,
): ResolvedCategoryEntity[] {
  return rows
    .filter((r): r is Record<string, unknown> & { id: string } =>
      typeof r === "object" && r !== null && typeof (r as { id?: unknown }).id === "string",
    )
    .map((entity) => ({ entity, decision: { kind: "add" as const } }));
}

function buildSelection(payload: RawPayload): ResolvedSelection {
  return {
    bundles:      wrapAdds(payload.bundles),
    wildcards:    wrapAdds(payload.wildcards),
    fixed_values: wrapAdds(payload.fixed_values),
    combines:     wrapAdds(payload.combines),
    derivations:  wrapAdds(payload.derivations),
    constraints:  wrapAdds(payload.constraints),
    categories:   wrapCategoryAdds(payload.categories),
    templates:    wrapAdds(payload.templates ?? []),
  };
}

/**
 * The five module subtypes share one table on the server, so an id
 * collision is detected against a single map. Bundles use their own
 * map. Categories merge by name server-side — no client-side collision
 * concept — so they never appear here.
 */
const MODULE_BUCKETS: Array<keyof Omit<ResolvedSelection, "categories" | "bundles" | "templates">> = [
  "wildcards",
  "fixed_values",
  "combines",
  "derivations",
  "constraints",
];

const BUCKET_TO_KIND: Record<string, EntityKind> = {
  bundles: "bundle",
  wildcards: "wildcard",
  fixed_values: "fixed_values",
  combines: "combine",
  derivations: "derivation",
  constraints: "constraint",
  templates: "template",
};

/**
 * Walk the resolved selection and surface every id that already
 * exists in the live library. Modules + bundles only; categories and
 * templates have their own merge semantics handled elsewhere. The
 * incoming `name` is the raw payload field, falling back to the id
 * if a row arrived nameless (which the engine validator would reject
 * anyway — but defensively we don't want the modal to render
 * "undefined").
 */
export function detectInstallCollisions(
  selection: ResolvedSelection,
  library: LibrarySnapshot,
): InstallCollision[] {
  const out: InstallCollision[] = [];
  for (const bucket of MODULE_BUCKETS) {
    for (const row of selection[bucket]) {
      const existing = library.modules.get(row.entity.id);
      if (existing) {
        const incomingKind = BUCKET_TO_KIND[bucket as string]!;
        out.push({
          kind: incomingKind,
          id: row.entity.id,
          incomingName: String(row.entity.name ?? row.entity.id),
          existingName: existing.name,
          // Cross-kind id clash: the live row is a DIFFERENT module kind.
          typeConflict: existing.type !== undefined && existing.type !== incomingKind,
        });
      }
    }
  }
  for (const row of selection.bundles) {
    const existing = library.bundles.get(row.entity.id);
    if (existing) {
      out.push({
        kind: "bundle",
        id: row.entity.id,
        incomingName: String(row.entity.name ?? row.entity.id),
        existingName: existing.name,
        // Bundles live in their own table — no cross-kind id-space.
        typeConflict: false,
      });
    }
  }
  return out;
}

/**
 * Mutate `selection` in place, applying the user's per-id decision
 * to every matching entity row. Skip → drop the row. Replace →
 * change the decision wrapper. Rename → mint a fresh id, swap the
 * entity's id field, set the rename decision carrying the new id +
 * user-supplied new name.
 */
export function applyCollisionDecisions(
  selection: ResolvedSelection,
  decisions: Record<string, CollisionDecision>,
): Record<string, string> {
  const renameMap: Record<string, string> = {};
  const buckets: Array<keyof Omit<ResolvedSelection, "categories">> = [
    "bundles",
    ...MODULE_BUCKETS,
    "templates",
  ];
  for (const bucket of buckets) {
    const rows = selection[bucket];
    const next: ResolvedEntity[] = [];
    for (const row of rows) {
      const d = decisions[row.entity.id];
      if (!d) {
        // No decision recorded — entity wasn't a collision, keep as `add`.
        next.push(row);
        continue;
      }
      if (d.kind === "skip") {
        continue;
      }
      if (d.kind === "replace") {
        next.push({ entity: row.entity, decision: { kind: "replace" } as Decision });
        continue;
      }
      if (d.kind === "link") {
        // D3b: identical content already lives at `target_id`. Drop the
        // incoming entity (no duplicate row) and record old→target in the
        // SAME map the rename path uses, so the downstream walkRemap pass
        // re-points every `@{oldId}` ref + constraint source/target at the
        // existing row instead of leaving them on a uuid that never lands.
        renameMap[row.entity.id] = d.target_id;
        continue;
      }
      // Rename: mint a new id, rewrite the entity's id field, and
      // emit a `rename` decision carrying old_id + new_id + new_name.
      const newId = newShortId();
      renameMap[row.entity.id] = newId;
      const renamedEntity: Record<string, unknown> & { id: string } = {
        ...row.entity,
        id: newId,
      };
      next.push({
        entity: renamedEntity,
        decision: { kind: "rename" as const, new_id: newId, new_name: d.new_name },
      });
    }
    // Re-assign to preserve the typed shape (the buckets above all
    // resolve to ResolvedEntity[] in their declared types). The
    // ResolvedSelection's `categories` field is a different row type
    // but the `buckets` array above excludes it, so the cast is sound.
    (selection as unknown as Record<string, ResolvedEntity[]>)[bucket] = next;
  }
  return renameMap;
}

/**
 * Mint a fresh valid id for any module / bundle / template whose id isn't a
 * canonical 8-hex uuid (e.g. a hand-authored `coloruni` that round-tripped
 * through import → community → download), rewriting `entity.id` in place.
 * Returns the old→new map so the caller folds it into the reattach remap —
 * `walkRemap` then rewrites every `@{oldid}` ref + constraint source/target
 * axis to the new id. Option ids are left alone (opaque; never `@{}`-matched).
 *
 * Runs BEFORE collision detection so the minted ids (fresh, non-colliding)
 * never trip the collision path and the two rename maps merge cleanly.
 */
export function normalizeInvalidIds(selection: ResolvedSelection): Record<string, string> {
  const renameMap: Record<string, string> = {};
  const buckets: Array<keyof Omit<ResolvedSelection, "categories">> = [
    "bundles",
    ...MODULE_BUCKETS,
    "templates",
  ];
  for (const bucket of buckets) {
    for (const row of selection[bucket]) {
      const id = (row.entity as { id?: unknown }).id;
      if (typeof id === "string" && !isValidId(id)) {
        const newId = newShortId();
        renameMap[id] = newId;
        (row.entity as { id: string }).id = newId;
      }
    }
  }
  return renameMap;
}

/**
 * Safety backstop for the shared id-space: a cross-kind id clash
 * (`typeConflict`) must NEVER resolve to `replace` — replacing the live
 * row would clobber an unrelated, different-kind item. Regardless of what
 * the resolveCollisions UI returned (it may not yet know about clashes —
 * e.g. the community embed modal), coerce any `replace` on a clash to
 * `rename` (install-as-new). UI-agnostic; the last line of defense.
 *
 * Mutates + returns `decisions` for caller convenience.
 */
export function enforceClashSafety(
  collisions: InstallCollision[],
  decisions: Record<string, CollisionDecision>,
): Record<string, CollisionDecision> {
  for (const c of collisions) {
    if (c.typeConflict && decisions[c.id]?.kind === "replace") {
      decisions[c.id] = { kind: "rename", new_name: c.incomingName };
    }
  }
  return decisions;
}

/** A pack helper keeps the post it came from, when it names a real one. */
function keepOwnPost(entity: Record<string, unknown>): void {
  const { community_post_slug: slug, community_version_number: version } = entity;
  if (typeof slug === "string" && /^[\w-]+\/[\w-]+$/.test(slug) && Number.isInteger(version)) return;
  delete entity.community_post_slug;
  delete entity.community_version_number;
}

/**
 * Install a fully-validated community payload into the live library.
 *
 * Pipeline:
 *   1. ``parseCheckedPayload`` re-runs the envelope checks, migration
 *      chain, per-row payload shape check and integrity check. Same guard
 *      the Import tab uses.
 *   2. Convert every entity into an ``add`` decision (no picker;
 *      server collision detection surfaces dupes).
 *   3. ``buildCommitPayload`` → POST ``/import/commit``.
 *   4. Aggregate counts + warnings into a single ``InstallResult``
 *      the caller can render.
 *
 * Accepts either a JSON string (`raw`) or an already-parsed envelope
 * shape (`envelope`). The embed passes the in-memory envelope
 * directly to skip a JSON.stringify → parse round-trip; the Import
 * tab passes raw text. ``parsePayload`` always takes a string, so
 * envelope input gets re-stringified at the boundary.
 */
export async function installEnvelope(
  input: { raw: string } | { envelope: unknown },
  opts: InstallOptions,
): Promise<InstallResult> {
  const raw = "raw" in input ? input.raw : JSON.stringify(input.envelope);
  // Lazy: the shape check brings Zod, which must not ride in the canvas
  // ContextWidget chunk (see shape-check.ts).
  const { parseCheckedPayload } = await import("./shape-check");
  const parsed = parseCheckedPayload(raw);
  if (!parsed.ok) {
    return {
      ok: false,
      installed: { ...EMPTY_COUNTS },
      warnings: [],
      migratedEntityCount: 0,
      error: { code: "parse_failed", message: parsed.reason },
    };
  }

  const selection = buildSelection(parsed.payload);

  // A pack is one post about its main item; the helpers that travel with it
  // aren't that post, so an update of it must not be offered on them.
  const main = packMain("raw" in input ? JSON.parse(input.raw) : input.envelope);
  if (main && opts.library?.holds) {
    for (const bucket of [...MODULE_BUCKETS, "bundles"] as const) {
      selection[bucket] = selection[bucket].filter(
        (row) => row.entity.id === main || !opts.library?.holds?.(row.entity),
      );
    }
  }

  // Stamp community origin onto every module + bundle entity going
  // in. The engine's _insert_module / _insert_bundle paths pick these
  // fields off the entity dict and write them to the new
  // community_post_slug / community_version_number columns (migration
  // 013). Origin-less installs (Import tab, starter set) leave the
  // columns NULL.
  if (opts.origin) {
    for (const bucket of [...MODULE_BUCKETS, "bundles"] as const) {
      for (const row of selection[bucket]) {
        if (main && row.entity.id !== main) {
          keepOwnPost(row.entity);
          continue;
        }
        row.entity.community_post_slug = opts.origin.post_slug;
        row.entity.community_version_number = opts.origin.version_number;
        // Stamp content_rating from the community post detail so the
        // installed row carries the `18+` pill without a follow-up
        // fetch. Omitting the field leaves the engine's COALESCE
        // preserve-prior path in charge (migration 015).
        if (opts.origin.content_rating !== undefined) {
          row.entity.content_rating = opts.origin.content_rating;
        }
      }
    }
  }

  // Client-side collision pre-check. Only fires when both a library
  // snapshot and a resolveCollisions callback are wired — otherwise
  // we fall through and let the server's commit endpoint surface the
  // conflict as a 4xx, preserving the original behaviour for callers
  // that haven't opted in to the new UX.
  // Normalize any non-8-hex module/bundle id (mint + rewrite in place) FIRST,
  // so the minted ids feed both collision detection and the reattach remap.
  const renameMap: Record<string, string> = normalizeInvalidIds(selection);
  if (opts.library && opts.resolveCollisions) {
    const collisions = detectInstallCollisions(selection, opts.library);
    if (collisions.length > 0) {
      const decisions = await opts.resolveCollisions(collisions);
      if (!decisions || Object.keys(decisions).length === 0) {
        return {
          ok: false,
          installed: { ...EMPTY_COUNTS },
          warnings: parsed.integrityWarnings,
          migratedEntityCount: parsed.migratedEntityCount,
          error: { code: "cancelled", message: "Install cancelled by user." },
        };
      }
      // Merge (not replace) so the invalid-id renames from normalizeInvalidIds survive.
      Object.assign(renameMap, applyCollisionDecisions(selection, enforceClashSafety(collisions, decisions)));
    }
  }

  // --- Install-time reference reattachment (spec §4 — Features 1 + 3, BR-B1). ---
  // Build the local views: which slugs map to which local module/bundle ids,
  // and which ids already resolve (locally OR co-installed this envelope).
  // Modules and bundles share one slug→id index: a constraint axis remaps to
  // a slug-matched local module, and an inner-bundle child ref remaps to a
  // slug-matched local bundle, via the same slug-bridge.
  const localBySlug = new Map<string, string[]>();
  const liveLocalIds = new Set<string>();
  const foldSlug = (slug: string | undefined, id: string): void => {
    if (typeof slug !== "string" || slug.trim() === "") return;
    const arr = localBySlug.get(slug);
    if (arr) arr.push(id);
    else localBySlug.set(slug, [id]);
  };
  if (opts.library) {
    for (const m of opts.library.modules.values()) {
      liveLocalIds.add(m.id);
      foldSlug(m.community_post_slug, m.id);
    }
    for (const b of opts.library.bundles.values()) {
      liveLocalIds.add(b.id);
      foldSlug(b.community_post_slug, b.id);
    }
  }
  for (const bucket of MODULE_BUCKETS) {
    for (const row of selection[bucket]) liveLocalIds.add(row.entity.id);
  }
  // Co-installed bundles in THIS envelope already resolve locally too.
  for (const row of selection.bundles) liveLocalIds.add(row.entity.id);
  const deps = opts.dependencies ?? [];
  let reattachedRefCount = 0;
  for (const bucket of MODULE_BUCKETS) {
    for (const row of selection[bucket]) {
      const entity = row.entity as { id: string; type?: string; payload?: Record<string, unknown> };
      const refs = listReferencedUuids({
        id: entity.id,
        type: (entity.type ?? "wildcard") as ReferencingModuleType,
        payload: entity.payload ?? {},
      });
      if (refs.length === 0) continue;
      const remap = buildReattachRemap(refs, deps, localBySlug, liveLocalIds, renameMap);
      const remapKeys = Object.keys(remap);
      if (remapKeys.length === 0) continue;
      entity.payload = walkRemap(entity.payload ?? {}, remap) as Record<string, unknown>;
      reattachedRefCount += remapKeys.length;
    }
  }
  // Bundles: an inner-bundle child ref ({id, type:"bundle"}) and a wildcard a
  // child reads from outside the bundle reattach the same way. The
  // refs live on the engine-row bundle's `children` array (not a typed
  // `payload`), so walkRemap targets `entity.children` — its whole-string id
  // rewrite swaps each inner child's `id` to the local bundle id.
  const travelling = selection.bundles.map((row) => row.entity as unknown as BundleRow);
  for (const row of selection.bundles) {
    const entity = row.entity as { id: string; children?: unknown[] };
    const children = (entity.children ?? []) as Array<Record<string, unknown>>;
    const refs = [...bundleChildBundleRefs(children), ...bundleChildExternalRefs(children, travelling)];
    if (refs.length === 0) continue;
    const remap = buildReattachRemap(refs, deps, localBySlug, liveLocalIds, renameMap);
    const remapKeys = Object.keys(remap);
    if (remapKeys.length === 0) continue;
    entity.children = walkRemap(entity.children, remap) as unknown[];
    reattachedRefCount += remapKeys.length;
  }

  const commitPayload = buildCommitPayload(selection);

  // Pre-compute counts off the commit payload so the caller sees
  // exactly what the server is about to write. `installed` covers
  // adds + renames + replaces — every entity that actually lands.
  const installed = countBucket([
    ...commitPayload.adds,
    ...commitPayload.renames.map((r) => ({ kind: r.kind })),
    ...commitPayload.replaces.map((r) => ({ kind: r.kind })),
  ]);

  try {
    const result = await opts.importExport.commit(commitPayload);
    return {
      ok: true,
      installed,
      warnings: parsed.integrityWarnings,
      migratedEntityCount: parsed.migratedEntityCount,
      commit: result,
      reattachedRefCount,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      installed: { ...EMPTY_COUNTS },
      warnings: parsed.integrityWarnings,
      migratedEntityCount: parsed.migratedEntityCount,
      error: { code: "commit_failed", message },
    };
  }
}

/** Re-exported so the host-bridge global can advertise the runtime's
 *  schema numbers alongside the install function. The bridge advertises
 *  MAX_KNOWN_SCHEMA_VERSION (the support ceiling the publish-gate checks),
 *  NOT CURRENT_SCHEMA_VERSION (the migration-chain head) — see
 *  `migrations.ts` for the fork rationale. CURRENT stays re-exported for
 *  the install-path decision logic above (`decideInstallPath`). */
export { CURRENT_SCHEMA_VERSION, MAX_KNOWN_SCHEMA_VERSION };

// ---------------------------------------------------------------------------
// Install path decision (spec §4 Flow 3)
// ---------------------------------------------------------------------------

export interface InstallDecisionInput {
  payloadVersion: number;
  currentVersion: number;
  catalog: SchemaCatalogEntry[];
}

export type InstallPath =
  | { path: "install_direct" }
  | { path: "install_with_chain"; fromVersion: number; toVersion: number }
  | { path: "install_tolerant" }
  | { path: "refuse"; reason: string };

/**
 * Decide which install branch applies. See spec §4 Flow 3.
 *
 * Path 3a (payload_v ≤ CURRENT):
 *   - Equal → install_direct
 *   - Less  → install_with_chain (forward migrate)
 *
 * Path 3b (payload_v > CURRENT):
 *   - AND-fold over (CURRENT, payload_v]: any breaking → refuse
 *   - All additive → install_tolerant (strip + persist original verbatim)
 *
 * The AND-fold over the WHOLE interval is critical: it's not enough
 * to check `catalog[payload_v].is_breaking_from_previous` — a breaking
 * step earlier in the interval would still poison everything after.
 */
export function decideInstallPath(input: InstallDecisionInput): InstallPath {
  const { payloadVersion, currentVersion, catalog } = input;

  if (payloadVersion <= currentVersion) {
    return payloadVersion === currentVersion
      ? { path: "install_direct" }
      : { path: "install_with_chain", fromVersion: payloadVersion, toVersion: currentVersion };
  }

  // AND-fold check (spec §3 #1): fold over WHOLE interval (CURRENT, payload_v]
  const breakingInInterval = catalog
    .filter((row) => row.version > currentVersion && row.version <= payloadVersion)
    .some((row) => row.is_breaking_from_previous);

  if (breakingInInterval) {
    return { path: "refuse", reason: "breaking schema bump in interval" };
  }

  return { path: "install_tolerant" };
}

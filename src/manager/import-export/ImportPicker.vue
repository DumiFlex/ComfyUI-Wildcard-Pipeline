<script setup lang="ts">
/**
 * Import picker — selection surface.
 *
 * Renders one PickerSection per bucket (8 total: bundles, wildcards,
 * fixed_values, combines, derivations, constraints, categories,
 * templates) over the migrated payload emitted by ImportTab. Each
 * section exposes per-row
 * checkboxes plus a section "select all" affordance, and the picker
 * surfaces badges + dep warnings the user needs to make an informed
 * pick:
 *
 *   - `migrated from v0` badge — entity carries `migrated_from` tag.
 *   - `integrity warning` badge — entity id appears in `integrityWarnings`.
 *   - Per-row dep warning text — selected entity references another
 *     entity (via `@{id}` syntax in wildcard options OR bundle/constraint
 *     edges from dep-graph.ts) that the user has NOT yet selected.
 *
 * Smart default: when the payload has exactly ONE entity across all
 * seven buckets, the picker pre-selects it. Two-or-more-entity payloads
 * start with an empty selection so users actively pick.
 *
 * Actions:
 *   - "Select with dependencies" walks `transitiveClosure` over the
 *     cached dep-graph. Constraints + derivations are accessories
 *     (Phase 11) and are NOT auto-pulled — user picks them deliberately.
 *   - "Deselect all" clears the selection in one click.
 *   - "Continue" emits `selection-ready` with the picked id set so the
 *     next stage (collision review / commit) can take over.
 *
 * Selection state is held in `ref<Set<string>>`. Mutations follow the
 * project's immutable-replacement pattern (`selected.value = new Set([…])`)
 * so the Set reference itself changes and downstream `computed` graphs
 * rerun. The dep graph is cached as a `computed` over `props.payload`
 * — building it once per payload (not once per selection mutation) keeps
 * larger imports responsive.
 */
import { computed, ref, watchEffect } from "vue";
import Button from "@/kit/Button.vue";
import PickerSection from "./PickerSection.vue";
import PickerRow from "./PickerRow.vue";
import SearchInput from "@/kit/SearchInput.vue";
import { kindIcon } from "../../components/shared/kind-icons";
import { entitySubtitle } from "./picker-subtitle";
import type { StatusBadge, DepRef } from "./PickerRow.vue";
import { CURRENT_SCHEMA_VERSION, type RawPayload } from "./migrations";
import type { IntegrityWarning } from "./parse";
import { buildDepGraph, transitiveClosure } from "./dep-graph";
import {
  detectCollisions,
  detectTemplateCollisions,
  type CollisionState,
  type LibraryRow,
} from "./collision";
import type {
  ModuleRow as FingerprintModuleRow,
  TemplateRow as FingerprintTemplateRow,
} from "./fingerprint";

/**
 * Minimal shape of an entity row in the payload, sufficient for the
 * picker. Real rows carry more fields (payload_hash, snapshot_fingerprint,
 * etc.) — those are passed through verbatim downstream.
 */
interface PayloadEntity {
  id: string;
  name?: string;
  /** Set when the row passed through one or more migration steps. */
  migrated_from?: number;
  /** Category cross-ref. Resolved against `props.payload.categories` for
   *  the inline chip; null/undefined → no chip. */
  category_id?: string | null;
  /** Module type slug ("wildcard", "fixed_values", etc.). Present on
   *  module-bucket entities. */
  type?: string;
  /** Favorite flag — modules + bundles carry it. Surface a star in the
   *  picker's badges column when true. Categories never carry favorites. */
  is_favorite?: boolean;
  /** Module payload / bundle children / template body. Read only by
   *  `entitySubtitle` to build the row's disambiguating detail line — the
   *  picker never interprets them itself, and passes them downstream
   *  verbatim. */
  payload?: unknown;
  children?: unknown[] | null;
  template_string?: string | null;
}

/**
 * Subset of a payload category row needed for chip lookup. The picker
 * only reads `id`, `name`, `color` — anything else (description, tags)
 * is ignored.
 */
interface PayloadCategory {
  id: string;
  name?: string;
  color?: string | null;
  icon?: string | null;
}

interface Props {
  payload: RawPayload;
  migratedEntityCount: number;
  integrityWarnings: IntegrityWarning[];
  /**
   * Optional receiver-library snapshot keyed by id. When set, the picker
   * runs `detectCollisions` inline so each module-bucket row can carry
   * an early conflict badge before the orchestrator's commit-time pass.
   *
   * Bundles + categories DO carry a `LibraryRow` entry in this map (the
   * orchestrator builds it from `localBundles`), but only `id-presence`
   * is consulted for the inline badge — bundle MOD detection runs
   * separately downstream. When the prop is omitted entirely (unit tests
   * mounting the picker in isolation), no collision badges are produced.
   */
  libraryRows?: Map<string, LibraryRow>;
  /** Start with everything selected (a converted wildcard pack, which the
   *  user already reviewed). */
  selectAll?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: "selection-ready", ids: Set<string>): void;
  (e: "cancel"): void;
}>();

// ---------- Bucket metadata ----------
//
// One row per section, in render order. The `arrayKey` lookup maps a
// bucket to its array on RawPayload — driven from one place so the
// section render template stays simple.

type BucketKey =
  | "bundles"
  | "wildcards"
  | "fixed_values"
  | "combines"
  | "derivations"
  | "constraints"
  | "categories"
  | "templates";

interface BucketMeta {
  key: BucketKey;
  title: string;
  /**
   * Default `kind` slug for PickerRow's tinted icon when the bucket's
   * entities don't carry their own `type` field (bundles, categories).
   * Module buckets fall back to `entity.type` first; this default only
   * kicks in for malformed payload rows missing a type.
   */
  kindFallback: string;
}

const BUCKETS: BucketMeta[] = [
  { key: "bundles",      title: "Bundles",      kindFallback: "bundle" },
  { key: "wildcards",    title: "Wildcards",    kindFallback: "wildcard" },
  { key: "fixed_values", title: "Fixed values", kindFallback: "fixed_values" },
  { key: "combines",     title: "Combines",     kindFallback: "combine" },
  { key: "derivations",  title: "Derivations",  kindFallback: "derivation" },
  { key: "constraints",  title: "Constraints",  kindFallback: "constraint" },
  { key: "categories",   title: "Categories",   kindFallback: "category" },
  { key: "templates",    title: "Templates",    kindFallback: "template" },
];

function entitiesForBucket(bucket: BucketKey): PayloadEntity[] {
  return props.payload[bucket] as unknown as PayloadEntity[];
}

/**
 * Resolve a `category_id` to `{name, color}` by scanning the payload's
 * own `categories` bucket. Mirrors ExportTab's `lookupCategory` but
 * reads from `props.payload.categories` (the migrated import payload's
 * category list) instead of `categories.value` (the live receiver
 * library). Returns `undefined` when the id is null/empty/unmatched so
 * the caller can suppress the chip.
 *
 * The 7-bucket payload's category bucket is typed as
 * `Array<Record<string, unknown>>` (see migrations.ts:44) — narrow each
 * row via a defensive `id`-string check before reading.
 */
function lookupCategoryFromPayload(
  categoryId: string | null | undefined,
): { name: string; color?: string; icon?: string } | undefined {
  if (!categoryId) return undefined;
  const cats = props.payload.categories as unknown as PayloadCategory[];
  const hit = cats.find((c) => c.id === categoryId);
  if (!hit) return undefined;
  return {
    name: hit.name ?? hit.id,
    color: typeof hit.color === "string" ? hit.color : undefined,
    icon: typeof hit.icon === "string" ? hit.icon : undefined,
  };
}

/**
 * Derive the `kind` slug to pass to PickerRow for an entity. Module
 * buckets prefer the entity's own `type` field (so a payload-claimed
 * `derivation` row in the `wildcards` bucket — unlikely but possible —
 * still gets its true icon). Bundle and category buckets always emit
 * `"bundle"` / `"category"`. Falls back to the bucket's `kindFallback`
 * for malformed module rows missing a type.
 */
function kindForEntity(entity: PayloadEntity, bucket: BucketMeta): string {
  if (bucket.key === "bundles") return "bundle";
  if (bucket.key === "categories") return "category";
  if (bucket.key === "templates") return "template";
  return typeof entity.type === "string" && entity.type.length > 0
    ? entity.type
    : bucket.kindFallback;
}

const totalEntityCount = computed<number>(() =>
  BUCKETS.reduce((n, b) => n + entitiesForBucket(b.key).length, 0),
);

/**
 * Disambiguating detail line for a row (`$outfit · 12 options`), shared
 * verbatim with the Export picker so the same entity reads the same on both
 * sides of a round-trip.
 */
function subtitleFor(entity: PayloadEntity, bucket: BucketMeta): string | undefined {
  return entitySubtitle(kindForEntity(entity, bucket), entity);
}

// ---------- Free-text filter ----------
//
// Mirror of the Export tab's search. A large payload (a whole-library export
// re-imported elsewhere) put the same scroll-hunt problem on the import side:
// duplicate display names, and no way to jump to a known id. Matching the
// subtitle too means `$outfit` finds the wildcard that binds it, not just rows
// that happen to be NAMED outfit.

const rowQuery = ref<string>("");

function entityMatchesQuery(entity: PayloadEntity, bucket: BucketMeta): boolean {
  const q = rowQuery.value.trim().toLowerCase();
  if (!q) return true;
  const name = entity.name ?? entity.id;
  return (
    name.toLowerCase().includes(q) ||
    entity.id.toLowerCase().includes(q) ||
    (subtitleFor(entity, bucket)?.toLowerCase().includes(q) ?? false)
  );
}

/**
 * Rows a bucket actually renders. Section counts, select-all and the empty
 * state all read THIS rather than `entitiesForBucket`, so a section header
 * never advertises rows the search has hidden and "select all" cannot reach
 * beyond what the user can see. With an empty query it is the full bucket.
 */
function visibleEntitiesForBucket(bucket: BucketMeta): PayloadEntity[] {
  const arr = entitiesForBucket(bucket.key);
  if (!rowQuery.value.trim()) return arr;
  return arr.filter((e) => entityMatchesQuery(e, bucket));
}

/** Total rows surviving the filter — drives the "no matches anywhere" hint. */
const visibleEntityCount = computed<number>(() =>
  BUCKETS.reduce((n, b) => n + visibleEntitiesForBucket(b).length, 0),
);

// ---------- Selection state ----------

const selected = ref<Set<string>>(new Set());

// One-shot smart default: when the payload happens to contain exactly
// ONE entity total, auto-select it. Guard with `seeded` so subsequent
// runs of the effect (e.g. if props.payload reference is replaced by
// the parent) do NOT clobber the user's in-progress selection.
let seeded = false;
watchEffect(() => {
  if (seeded) return;
  if (props.selectAll) {
    const all = new Set<string>();
    for (const b of BUCKETS) {
      for (const e of entitiesForBucket(b.key)) {
        if (typeof e.id === "string" && e.id.length > 0) all.add(e.id);
      }
    }
    selected.value = all;
    seeded = true;
    return;
  }
  if (totalEntityCount.value !== 1) return;
  for (const b of BUCKETS) {
    const arr = entitiesForBucket(b.key);
    if (arr.length === 1) {
      const only = arr[0];
      if (only && typeof only.id === "string" && only.id.length > 0) {
        selected.value = new Set([only.id]);
      }
      break;
    }
  }
  seeded = true;
});

function isSelected(id: string): boolean {
  return selected.value.has(id);
}

function toggleRow(id: string, on: boolean): void {
  const next = new Set(selected.value);
  if (on) next.add(id); else next.delete(id);
  selected.value = next;
}

/**
 * Section select-all acts on the VISIBLE rows only. Deselecting a filtered
 * section must not silently drop picks the user can't see to re-make; with no
 * query every row is visible, so this behaves exactly as it always did.
 */
function toggleAllInBucket(bucket: BucketMeta, on: boolean): void {
  const next = new Set(selected.value);
  for (const e of visibleEntitiesForBucket(bucket)) {
    if (typeof e.id !== "string" || e.id.length === 0) continue;
    if (on) next.add(e.id); else next.delete(e.id);
  }
  selected.value = next;
}

function selectedInBucket(bucket: BucketMeta): number {
  let n = 0;
  for (const e of visibleEntitiesForBucket(bucket)) {
    if (typeof e.id === "string" && selected.value.has(e.id)) n += 1;
  }
  return n;
}

// ---------- Dep graph + warning helpers ----------

const depGraph = computed(() => buildDepGraph(props.payload));

const warningIds = computed<Set<string>>(() => {
  const s = new Set<string>();
  for (const w of props.integrityWarnings) {
    if (typeof w.id === "string" && w.id.length > 0) s.add(w.id);
  }
  return s;
});

/**
 * Run `detectCollisions` once per payload+library snapshot to produce a
 * per-id collision state map across the FIVE module buckets. The result
 * is an empty record when `libraryRows` is absent (unit tests or
 * payloads loaded before the library finished loading).
 *
 * Bundles ARE fed to `detectCollisions` (they share the id→fingerprint
 * library map with modules) so an existing bundle reads as MODIFIED /
 * DUPLICATE / EXISTING inline, consistent with how the commit orchestrator
 * now resolves them. (They were once excluded on the assumption of a
 * separate `bundle-fingerprint.ts` flow that was never built, which left
 * existing bundles as blind adds that 400'd on commit.) Categories are still
 * excluded — they merge by name server-side, no id collision concept.
 *
 * Templates run a SEPARATE pass (`detectTemplateCollisions`) because
 * they collide on a `templateFingerprint` rather than the module
 * `snapshot_fingerprint`; the result is merged into the same record so
 * the existing module-state branch in `badgesForEntity` covers them.
 */
const collisionStates = computed<Record<string, CollisionState>>(() => {
  if (!props.libraryRows) return {};
  const incoming: Array<FingerprintModuleRow & { id: string }> = [];
  const idBuckets: BucketKey[] = [
    "bundles", "wildcards", "fixed_values", "combines", "derivations", "constraints",
  ];
  for (const bk of idBuckets) {
    const arr = props.payload[bk] as unknown as Array<
      FingerprintModuleRow & { id: string }
    >;
    for (const row of arr) {
      if (typeof row.id !== "string" || row.id.length === 0) continue;
      incoming.push(row);
    }
  }
  const result = detectCollisions(incoming, props.libraryRows);
  // Template pass — separate fingerprint, same collision-state vocabulary.
  const incomingTemplates: Array<FingerprintTemplateRow & { id: string }> = [];
  for (const row of props.payload.templates) {
    if (typeof row.id !== "string" || row.id.length === 0) continue;
    incomingTemplates.push(row as unknown as FingerprintTemplateRow & { id: string });
  }
  if (incomingTemplates.length > 0) {
    Object.assign(result, detectTemplateCollisions(incomingTemplates, props.libraryRows));
  }
  return result;
});

/**
 * Categories don't carry `snapshot_fingerprint` (organizational metadata
 * merged-or-created by name; see parse.ts:62) so they get no integrity
 * badge. Every other bucket runs through `verifyOne` and can carry one.
 *
 * Phase-5 collision-state → badge mapping:
 *   - Module + bundle buckets (same id→fingerprint detector):
 *     - `no-collision`   → NEW (green) — clean import, no decision needed.
 *     - `conflict`       → MODIFIED (orange) — uuid match, fingerprint diff.
 *     - `exists-unknown` → EXISTING (drift / amber) — library row present
 *                          but stored fingerprint absent (legacy row
 *                          pre-fingerprint-backfill, or a bundle whose
 *                          server fingerprint isn't set). Distinct from
 *                          MODIFIED so users aren't misled.
 *     - `silent-skip`    → DUPLICATE (dim) — true duplicate, auto-excluded
 *                          at commit time; the badge tells the user the row
 *                          is already in their library.
 *   - Categories: never get a collision badge (name-merge semantics on
 *     server, no id collision possible).
 *
 * Order: `migrated` first → `new` / `mod` / `drift` (collision) →
 * `drift` (integrity warning). Multiple badges allowed per row — e.g.
 * a row that was migrated AND also has a uuid collision stacks
 * MIGRATED + MODIFIED so the user sees both signals.
 */
function badgesForEntity(entity: PayloadEntity, bucket: BucketKey): StatusBadge[] {
  const badges: StatusBadge[] = [];
  if (typeof entity.migrated_from === "number") {
    badges.push({
      variant: "migrated",
      label: `MIGRATED v${entity.migrated_from}→${CURRENT_SCHEMA_VERSION}`,
    });
  }
  if (bucket !== "categories") {
    // Bundles + the five module buckets + templates all carry a
    // collision state now (categories merge by name → no badge).
    const state = collisionStates.value[entity.id];
    if (state === "no-collision") {
      badges.push({ variant: "new", label: "NEW" });
    } else if (state === "conflict") {
      badges.push({ variant: "mod", label: "MODIFIED" });
    } else if (state === "exists-unknown") {
      badges.push({ variant: "drift", label: "EXISTING" });
    } else if (state === "silent-skip") {
      // Phase 10: exact-match duplicates get their own dim badge so users
      // see "yes, this row is already in your library" instead of
      // wondering why nothing visually distinguishes them from NEW rows.
      badges.push({ variant: "duplicate", label: "DUPLICATE" });
    }
  }
  if (bucket !== "categories" && warningIds.value.has(entity.id)) {
    badges.push({ variant: "drift", label: "INTEGRITY" });
  }
  return badges;
}

/**
 * Build a quick lookup `id → {name, type}` over every payload entity so
 * the dep-list can show human-readable info instead of bare ids.
 *
 * Computed once per payload — not per row — to keep large imports
 * responsive. Module buckets contribute `type` (wildcard / fixed_values /
 * etc); bundles + categories slot in with their bucket-implied kind.
 */
const entityIndex = computed<Map<string, { name: string; type: string }>>(() => {
  const m = new Map<string, { name: string; type: string }>();
  for (const b of BUCKETS) {
    const arr = entitiesForBucket(b.key);
    for (const e of arr) {
      if (typeof e.id !== "string" || e.id.length === 0) continue;
      const name = typeof e.name === "string" && e.name.length > 0 ? e.name : e.id;
      const type =
        b.key === "bundles" ? "bundle"
        : b.key === "categories" ? "category"
        : b.key === "templates" ? "template"
        : (typeof e.type === "string" && e.type.length > 0 ? e.type : b.kindFallback);
      m.set(e.id, { name, type });
    }
  }
  return m;
});

/**
 * Set of every entity id present in the payload across all 7 buckets.
 * Used both by `unselectedDepsForEntity` (to scope amber chips to refs
 * that resolve WITHIN the payload) and `missingDepsFor` (to surface
 * refs that resolve neither within the payload nor against the receiver
 * library). Computed once per payload reference change.
 */
const payloadIds = computed<Set<string>>(() => {
  const s = new Set<string>();
  for (const b of BUCKETS) {
    for (const e of entitiesForBucket(b.key)) {
      if (typeof e.id === "string" && e.id.length > 0) s.add(e.id);
    }
  }
  return s;
});

/**
 * Build the "Requires N" dep-chip refs for a selected entity. Only
 * surfaces for rows already selected, and only for outgoing edges to
 * UNSELECTED ids that ARE present in the payload (so the user can opt
 * to include them).
 *
 * Refs that resolve OUTSIDE the payload are routed to `missingDepsFor`
 * instead — those land in the red "Missing N" chip when they're also
 * absent from the receiver library.
 */
function unselectedDepsForEntity(entity: PayloadEntity): DepRef[] {
  if (!selected.value.has(entity.id)) return [];
  const edges = depGraph.value[entity.id] ?? [];
  const refs: DepRef[] = [];
  for (const target of edges) {
    if (selected.value.has(target)) continue;
    // Only payload-resolvable refs land in the amber chip. Out-of-payload
    // refs are handled by `missingDepsFor` (red chip) — surfacing them
    // here would falsely promise "select with deps will pull them in".
    if (!payloadIds.value.has(target)) continue;
    const info = entityIndex.value.get(target);
    refs.push({
      id: target,
      name: info?.name ?? target,
      type: info?.type,
    });
  }
  return refs;
}

/**
 * Build the "Missing N" dep-chip refs for an entity. Refs that target
 * entities absent from the import payload.
 *
 * Phase 10: we deliberately DO NOT treat receiver-library presence as
 * resolution. A payload ref points to "the entity I authored against";
 * the library might carry the same id with totally different content,
 * so library presence doesn't make the ref any less broken from the
 * importer's perspective.
 */
function missingDepsFor(entity: PayloadEntity): DepRef[] {
  const edges = depGraph.value[entity.id] ?? [];
  const refs: DepRef[] = [];
  for (const target of edges) {
    if (payloadIds.value.has(target)) continue;
    // Name is literal "unknown" so it never collides with the `@{id}`
    // id-span PickerRow renders separately.
    refs.push({
      id: target,
      name: "unknown",
    });
  }
  return refs;
}

// ---------- Footer actions ----------

function selectWithDependencies(): void {
  if (selected.value.size === 0) return;
  // Phase 11: outgoing-closure only. Constraints + derivations decorate
  // wildcard relationships but don't gate the host wildcards' execution
  // — they're accessories the user picks deliberately, not auto-pulled
  // dependencies.
  selected.value = transitiveClosure(depGraph.value, selected.value);
}

function deselectAll(): void {
  selected.value = new Set();
}

// ---------- Quick-select presets (mirror of the export bar) ----------

/** Select every entity in the loaded payload, across all buckets. */
function presetSelectAll(): void {
  const next = new Set<string>();
  for (const b of BUCKETS) {
    for (const e of entitiesForBucket(b.key)) {
      if (typeof e.id === "string" && e.id.length > 0) next.add(e.id);
    }
  }
  selected.value = next;
}

/** Clear everything and select only the entities of one kind. */
function presetKindOnly(bucket: BucketKey): void {
  const next = new Set<string>();
  for (const e of entitiesForBucket(bucket)) {
    if (typeof e.id === "string" && e.id.length > 0) next.add(e.id);
  }
  selected.value = next;
}

function emitContinue(): void {
  if (selected.value.size === 0) return;
  // Phase 10: no dep-warning confirm dialog on import. Missing-dep
  // visibility is owned by the ConflictModal's per-item issues section
  // (the orchestrator's `buildPerItemIssues` emits one broken-inner-ref
  // per unresolved target on a selected row, which the modal renders
  // with Skip / Import anyway actions). Two surfaces for the same
  // warning is noisy; the modal is the canonical resolution point.
  //
  // Belt-and-suspenders: even though the parent applies `:key` on
  // `importState.id` to force a full remount across payload swaps
  // (which by itself resets `seeded` + `selected`), filter the emit
  // against the current payload's id set so a stale id can NEVER reach
  // the commit stage.
  const entityById = new Map<string, PayloadEntity>();
  for (const b of BUCKETS) {
    for (const e of entitiesForBucket(b.key)) {
      if (typeof e.id === "string" && e.id.length > 0) entityById.set(e.id, e);
    }
  }
  const filtered = new Set<string>();
  for (const id of selected.value) {
    if (entityById.has(id)) filtered.add(id);
  }
  if (filtered.size === 0) return;
  emit("selection-ready", filtered);
}
</script>

<template>
  <div class="wp-import-picker" data-test="import-picker">
    <!-- Informational notices: surfaced above the section list rather
         than in a side panel so the user sees them in the same column
         as the rows they describe. Phase-4 redesign removed the side
         panel; these slot in at the top of the picker column. -->
    <div
      v-if="props.migratedEntityCount > 0"
      class="wp-import-picker__notice"
      data-test="import-picker-migration-note"
    >
      Migrated {{ props.migratedEntityCount }}
      {{ props.migratedEntityCount === 1 ? "entity" : "entities" }}
      from older schema.
    </div>
    <div
      v-if="props.integrityWarnings.length > 0"
      class="wp-import-picker__notice wp-import-picker__notice--warn"
      data-test="import-picker-integrity-note"
    >
      {{ props.integrityWarnings.length }}
      {{ props.integrityWarnings.length === 1 ? "entity has" : "entities have" }}
      integrity warnings.
    </div>

    <!-- Quick-select presets — mirror of the Export tab bar, so the same
         one-click "select only this kind" affordance exists after a payload
         is loaded from file/paste (#1). -->
    <div
      class="wp-import-presets"
      role="group"
      aria-label="Quick selection presets"
    >
      <span class="wp-import-presets__label">Quick select</span>
      <Button
        size="sm"
        icon="pi-database"
        data-test="import-preset-all"
        :disabled="totalEntityCount === 0"
        @click="presetSelectAll"
      >All</Button>
      <span class="wp-import-presets__sep" aria-hidden="true"></span>
      <Button
        v-for="b in BUCKETS"
        :key="b.key"
        size="sm"
        :icon="kindIcon(b.kindFallback).replace(/^pi /, '')"
        :data-test="`import-preset-kind-${b.key}`"
        :disabled="entitiesForBucket(b.key).length === 0"
        @click="presetKindOnly(b.key)"
      >{{ b.title }}</Button>
    </div>

    <SearchInput
      v-model="rowQuery"
      class="wp-import-picker__search"
      placeholder="Search by name, $variable or id…"
      aria-label="Search payload entities"
      data-test="import-picker-search"
    />
    <div
      v-if="rowQuery.trim() && visibleEntityCount === 0"
      class="wp-import-picker__empty"
      data-test="import-picker-no-matches"
    >
      <em>No entities match “{{ rowQuery.trim() }}”.</em>
    </div>

    <div class="wp-import-picker__sections">
      <PickerSection
        v-for="bucket in BUCKETS"
        :key="bucket.key"
        :title="bucket.title"
        :total-count="visibleEntitiesForBucket(bucket).length"
        :selected-count="selectedInBucket(bucket)"
        :default-open="false"
        :force-open="rowQuery.trim().length > 0 && visibleEntitiesForBucket(bucket).length > 0"
        :kind="bucket.kindFallback"
        :data-test="`import-picker-section-${bucket.key}`"
        @toggle-all="(v: boolean) => toggleAllInBucket(bucket, v)"
      >
        <PickerRow
          v-for="entity in visibleEntitiesForBucket(bucket)"
          :key="`${bucket.key}:${entity.id}`"
          :uuid="entity.id"
          :name="entity.name ?? entity.id"
          :subtitle="subtitleFor(entity, bucket)"
          :kind="kindForEntity(entity, bucket)"
          :category-name="lookupCategoryFromPayload(entity.category_id)?.name"
          :category-color="lookupCategoryFromPayload(entity.category_id)?.color"
          :category-icon="lookupCategoryFromPayload(entity.category_id)?.icon"
          :show-id="true"
          :checked="isSelected(entity.id)"
          :status-badges="badgesForEntity(entity, bucket.key)"
          :unselected-deps="unselectedDepsForEntity(entity)"
          :missing-deps="missingDepsFor(entity)"
          :is-favorite="entity.is_favorite ?? false"
          :data-test="`import-picker-row-${entity.id}`"
          @update:checked="(v: boolean) => toggleRow(entity.id, v)"
          @select-dep="(id: string) => toggleRow(id, true)"
        />
        <div
          v-if="visibleEntitiesForBucket(bucket).length === 0"
          class="wp-import-picker__empty"
        >
          <em v-if="rowQuery.trim() && entitiesForBucket(bucket.key).length > 0">
            No {{ bucket.title.toLowerCase() }} match the search.
          </em>
          <em v-else>No {{ bucket.title.toLowerCase() }} in payload.</em>
        </div>
      </PickerSection>
    </div>

    <div class="wp-picker-footer" data-test="import-picker-footer">
      <Button
        variant="secondary"
        size="sm"
        icon="pi-sitemap"
        data-test="import-picker-select-deps"
        :disabled="selected.size === 0"
        @click="selectWithDependencies"
      >Select with dependencies</Button>
      <Button
        variant="ghost"
        size="sm"
        data-test="import-picker-deselect-all"
        :disabled="selected.size === 0"
        @click="deselectAll"
      >Deselect all</Button>
      <div class="wp-picker-footer__spacer" />
      <span
        class="wp-picker-footer__counter"
        data-test="import-picker-selected-count"
      ><strong>{{ selected.size }}</strong> of {{ totalEntityCount }} selected</span>
      <Button
        variant="primary"
        icon-right="pi-arrow-right"
        :disabled="selected.size === 0"
        data-test="import-picker-continue"
        @click="emitContinue"
      >Continue</Button>
    </div>
  </div>
</template>

<style scoped>
/* ImportPicker — verbatim port from
 * docs/superpowers/ui-prototypes/import-export-redesign.html §03 + §04
 * (sections + footer mirror ExportTab). */

.wp-import-picker {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.wp-import-picker__sections {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* Quick-select presets bar (mirror of ExportTab's). The button atom
 * is the kit Button; only the bar layout is here. */
.wp-import-presets {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 9px 12px;
  background: var(--wp-bg-2);
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius);
  margin-bottom: 10px;
}
.wp-import-presets__label {
  font-size: var(--wp-text-xs);
  color: var(--wp-text-dim);
  letter-spacing: 0.06em;
  margin-right: 6px;
  text-transform: uppercase;
  font-weight: 600;
}
.wp-import-presets__sep {
  width: 1px;
  align-self: stretch;
  margin: 2px 4px;
  background: var(--wp-border);
}

.wp-import-picker__notice {
  padding: var(--wp-space-4) var(--wp-space-5);
  margin-bottom: 10px;
  border-radius: var(--wp-radius-sm);
  background: color-mix(in oklab, var(--wp-info) 12%, transparent);
  border: 1px solid color-mix(in oklab, var(--wp-info) 36%, transparent);
  color: var(--wp-info);
  font-size: var(--wp-text-sm);
}
.wp-import-picker__notice--warn {
  background: color-mix(in oklab, var(--wp-warn) 12%, transparent);
  border-color: color-mix(in oklab, var(--wp-warn) 36%, transparent);
  color: var(--wp-warn);
}

.wp-import-picker__empty {
  font-size: var(--wp-text-sm);
  color: var(--wp-text-muted);
  padding: var(--wp-space-3) var(--wp-space-5);
}

.wp-picker-footer {
  display: flex;
  /* Narrow windows (1024 px with the sidebar) wrap the buttons onto a
     second line instead of pushing Export out of the card. */
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  padding: 11px 14px;
  background: var(--wp-bg-2);
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius);
  margin-top: 10px;
}
.wp-picker-footer__spacer {
  flex: 1;
}
.wp-picker-footer__counter {
  white-space: nowrap;
  font-size: var(--wp-text-sm);
  color: var(--wp-text-muted);
  font-feature-settings: "tnum";
}
.wp-picker-footer__counter strong {
  color: var(--wp-text);
  font-weight: 600;
}
.wp-import-picker__search { margin-bottom: 6px; }
</style>

<script setup lang="ts">
/**
 * Export tab — picker UI.
 *
 * Loads the live library on mount, shows one PickerSection per bucket
 * (8 buckets: bundles, wildcards, fixed_values, combines, derivations,
 * constraints, categories, templates), tracks selection in eight
 * independent Sets, and POSTs the picked UUIDs to /wp/api/export/build.
 * The response payload is JSON-stringified and offered to the user as a
 * file download.
 *
 * Bucket naming is locked to the engine's 8-bucket schema — wildcards,
 * fixed_values, combines, derivations, constraints are five separate
 * module-type buckets, NOT a flat "variables" array. The request body
 * keys (`*_uuids`) match the Python endpoint exactly.
 */
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import Button from "@/kit/Button.vue";
import Skeleton from "@/kit/Skeleton.vue";
import { useToast } from "@/kit/useToast";
import { api, ApiError, type ExportBuildRequest } from "../api/client";
import type { BundleRow, CategoryRow, ModuleRow, ModuleType, TemplateRow } from "../api/types";
import PickerSection from "./PickerSection.vue";
import PickerRow from "./PickerRow.vue";
import SearchInput from "@/kit/SearchInput.vue";
import { bundleSubtitle, moduleSubtitle, templateSubtitle } from "./picker-subtitle";
import { kindIcon } from "../../components/shared/kind-icons";
import type { DepRef } from "./PickerRow.vue";
import ExportDepWarningModal from "./ExportDepWarningModal.vue";
import type { ExportDepWarningRow } from "./ExportDepWarningModal.vue";
import { liveLibraryToRawPayload } from "./live-library-adapter";
import { buildDepGraph, transitiveClosure } from "./dep-graph";
import {
  buildBundlePublishable,
  buildModulePublishable,
  type PublishablePayload,
} from "./single-row-publish";
import { useGuidedPublishStore } from "./guided-publish-store";

const toast = useToast();
const router = useRouter();
const guidedPublish = useGuidedPublishStore();

/**
 * Bucket key — matches the 8-bucket schema. `wildcard`, `fixed_values`,
 * `combine`, `derivation`, `constraint` are module subtypes (filtered
 * from `api.modules.list()` by `row.type`); `bundle`, `category`, and
 * `template` come from their own endpoints.
 */
type BucketKey =
  | "bundle"
  | "wildcard"
  | "fixed_values"
  | "combine"
  | "derivation"
  | "constraint"
  | "category"
  | "template";

interface BucketMeta {
  key: BucketKey;
  title: string;
  /** Body key to send to /wp/api/export/build for this bucket. */
  requestKey: keyof ExportBuildRequest;
}

const BUCKETS: BucketMeta[] = [
  { key: "bundle",       title: "Bundles",       requestKey: "bundle_uuids" },
  { key: "wildcard",     title: "Wildcards",     requestKey: "wildcard_uuids" },
  { key: "fixed_values", title: "Fixed values",  requestKey: "fixed_values_uuids" },
  { key: "combine",      title: "Combines",      requestKey: "combine_uuids" },
  { key: "derivation",   title: "Derivations",   requestKey: "derivation_uuids" },
  { key: "constraint",   title: "Constraints",   requestKey: "constraint_uuids" },
  { key: "category",     title: "Categories",    requestKey: "category_uuids" },
  { key: "template",     title: "Templates",     requestKey: "template_uuids" },
];

/** Map ModuleType (from api.modules.list) → BucketKey. */
const MODULE_TYPE_TO_BUCKET: Record<ModuleType, BucketKey> = {
  wildcard:     "wildcard",
  fixed_values: "fixed_values",
  combine:      "combine",
  derivation:   "derivation",
  constraint:   "constraint",
};

// ---------- Library state ----------

const modules = ref<ModuleRow[]>([]);
const bundles = ref<BundleRow[]>([]);
const categories = ref<CategoryRow[]>([]);
const templates = ref<TemplateRow[]>([]);

const loading = ref<boolean>(false);
const exporting = ref<boolean>(false);

async function loadLibrary() {
  loading.value = true;
  try {
    // Single modules.list() call returns ALL types; client-side split
    // into 5 buckets via row.type. Five parallel filtered requests
    // would be 5 needless network roundtrips.
    const [mods, buns, cats, tmpls] = await Promise.all([
      api.modules.list(),
      api.bundles.list(),
      api.categories.list(),
      api.templates.list(),
    ]);
    modules.value = mods.items;
    bundles.value = buns.items;
    categories.value = cats.items;
    templates.value = tmpls.items;
  } catch (err) {
    toast.push({
      severity: "error",
      summary: "Failed to load library",
      detail: err instanceof Error ? err.message : String(err),
      life: 4000,
    });
  } finally {
    loading.value = false;
  }
}

onMounted(loadLibrary);

/** First load only: a refetch keeps the sections it has. */
const libraryLoading = computed<boolean>(() =>
  loading.value && !modules.value.length && !bundles.value.length && !templates.value.length);

// Let the parent ImportExport view re-run our library fetch from its
// shared Refresh button. ExportTab keeps its OWN modules/bundles/
// categories/templates refs (the export listing renders from them), so
// the parent's loadLibrary — which only refills the import-side refs —
// can't refresh this tab. Exposing loadLibrary lets Refresh reload both.
defineExpose({ loadLibrary, noteSummary });

// ---------- Selection state ----------

/**
 * Per-bucket selection. Keyed by BucketKey → Set<uuid>. One Record
 * keeps reactivity-tracked state in a single ref so the per-section
 * computed values can derive from it without seven separate watchers.
 */
const selection = ref<Record<BucketKey, Set<string>>>({
  bundle:       new Set(),
  wildcard:     new Set(),
  fixed_values: new Set(),
  combine:      new Set(),
  derivation:   new Set(),
  constraint:   new Set(),
  category:     new Set(),
  template:     new Set(),
});

function modulesForBucket(b: BucketKey): ModuleRow[] {
  if (b === "bundle" || b === "category" || b === "template") return [];
  return modules.value.filter((m) => MODULE_TYPE_TO_BUCKET[m.type] === b);
}

/** Free-text filter across every bucket. A 261-item library made the picker
 *  a scroll-hunt, and duplicate display names meant scrolling was the ONLY
 *  way to find a specific entity. Matches name, short id, and the subtitle
 *  (variable binding), so `$outfit`, `b855d115` and `Outfit` all work. */
const rowQuery = ref<string>("");

function rowMatchesQuery(row: RowItem): boolean {
  const q = rowQuery.value.trim().toLowerCase();
  if (!q) return true;
  return (
    row.name.toLowerCase().includes(q) ||
    row.id.toLowerCase().includes(q) ||
    (row.subtitle?.toLowerCase().includes(q) ?? false)
  );
}

interface RowItem {
  id: string;
  name: string;
  /** Disambiguating detail — `$var · N options` for modules. */
  subtitle?: string;
  /** Entity kind, for PickerRow's tinted glyph. For modules this is the
   *  module subtype; for bundles always `"bundle"`; for categories the
   *  row IS a category so we surface `"category"` for icon consistency
   *  even though we suppress the category chip on those rows. */
  kind: string;
  categoryName?: string;
  categoryColor?: string;
  categoryIcon?: string;
  /** Surface the favorite-star indicator. Modules + bundles carry it;
   *  categories don't (always false). */
  isFavorite: boolean;
}

/**
 * Resolve a `category_id` against the loaded categories list and return
 * `{name, color, icon}` (color/icon may be undefined if the user never
 * picked one — icon is absent for every category predating the column).
 * Returns `undefined` when the id is null or unmatched — caller treats
 * that as "no category chip on this row".
 */
function lookupCategory(
  categoryId: string | null | undefined,
): { name: string; color?: string; icon?: string } | undefined {
  if (!categoryId) return undefined;
  const cat = categories.value.find((c) => c.id === categoryId);
  if (!cat) return undefined;
  return { name: cat.name, color: cat.color ?? undefined, icon: cat.icon ?? undefined };
}

function rowsForBucket(b: BucketKey): RowItem[] {
  if (b === "bundle") {
    return bundles.value.map((x) => {
      const cat = lookupCategory(x.category_id);
      return {
        id: x.id,
        name: x.name,
        subtitle: bundleSubtitle(x),
        kind: "bundle",
        categoryName: cat?.name,
        categoryColor: cat?.color,
        categoryIcon: cat?.icon,
        isFavorite: x.is_favorite,
      };
    });
  }
  if (b === "category") {
    // Categories ARE the category — surface kind for the icon but skip
    // the category chip since it would duplicate the row name. Categories
    // don't carry favorites.
    return categories.value.map((x) => ({
      id: x.id, name: x.name, kind: "category", isFavorite: false,
    }));
  }
  if (b === "template") {
    return templates.value.map((x) => {
      const cat = lookupCategory(x.category_id);
      return {
        id: x.id,
        name: x.name,
        subtitle: templateSubtitle(x),
        kind: "template",
        categoryName: cat?.name,
        categoryColor: cat?.color,
        categoryIcon: cat?.icon,
        isFavorite: x.is_favorite,
      };
    });
  }
  return modulesForBucket(b).map((x) => {
    const cat = lookupCategory(x.category_id);
    return {
      id: x.id,
      name: x.name,
      subtitle: moduleSubtitle(x),
      kind: x.type,
      categoryName: cat?.name,
      categoryColor: cat?.color,
      categoryIcon: cat?.icon,
      isFavorite: x.is_favorite,
    };
  });
}

/** Rows a bucket actually renders — `rowsForBucket` narrowed by the search
 *  box. Section counts and select-all both read this, so "select all" acts on
 *  exactly what the user can see rather than silently selecting hidden rows. */
function visibleRowsForBucket(b: BucketKey): RowItem[] {
  return rowsForBucket(b).filter(rowMatchesQuery);
}

// Both header counts read the VISIBLE rows so the section's checkbox state
// (all / some / none) describes what the user is actually looking at. The
// footer's `totalSelected` still reports the true export size.
function bucketTotalCount(b: BucketKey): number {
  return visibleRowsForBucket(b).length;
}

function bucketSelectedCount(b: BucketKey): number {
  const sel = selection.value[b];
  return visibleRowsForBucket(b).reduce((n, r) => n + (sel.has(r.id) ? 1 : 0), 0);
}

function isRowSelected(b: BucketKey, id: string): boolean {
  return selection.value[b].has(id);
}

function toggleRow(b: BucketKey, id: string, on: boolean) {
  const next = new Set(selection.value[b]);
  if (on) next.add(id); else next.delete(id);
  selection.value = { ...selection.value, [b]: next };
}

/** Select-all acts on the VISIBLE rows and leaves anything hidden by the
 *  search box untouched — silently dropping a filtered-out selection on a
 *  "deselect all" click would lose work the user can't even see. With no
 *  query every row is visible, so this behaves exactly as before. */
function toggleAllInBucket(b: BucketKey, on: boolean) {
  const next = new Set(selection.value[b]);
  for (const r of visibleRowsForBucket(b)) {
    if (on) next.add(r.id);
    else next.delete(r.id);
  }
  selection.value = { ...selection.value, [b]: next };
}

const totalSelected = computed<number>(() => {
  let n = 0;
  for (const b of BUCKETS) n += selection.value[b.key].size;
  return n;
});

/**
 * Total row count across every bucket — the denominator in the footer
 * counter ("N of M selected"). Re-derived on library snapshot changes
 * via the existing reactive refs.
 */
const totalRowsCount = computed<number>(() => {
  let n = 0;
  for (const b of BUCKETS) n += bucketTotalCount(b.key);
  return n;
});

// ---------- Select with dependencies ----------

/**
 * Apply a closure of entity ids back into per-bucket selection.
 * Walks each bucket's rows and adds matching ids; ids not present in
 * any bucket are silently dropped (defensive — stale ids from a
 * future closure shouldn't crash).
 */
function applyClosureToSelection(closure: Set<string>): void {
  const next: Record<BucketKey, Set<string>> = {
    bundle:       new Set(selection.value.bundle),
    wildcard:     new Set(selection.value.wildcard),
    fixed_values: new Set(selection.value.fixed_values),
    combine:      new Set(selection.value.combine),
    derivation:   new Set(selection.value.derivation),
    constraint:   new Set(selection.value.constraint),
    category:     new Set(selection.value.category),
    template:     new Set(selection.value.template),
  };
  for (const b of BUCKETS) {
    const ids = new Set(rowsForBucket(b.key).map((r) => r.id));
    for (const id of closure) if (ids.has(id)) next[b.key].add(id);
  }
  selection.value = next;
}

/**
 * Expand selection to include all transitively-referenced entities.
 * Phase 11: constraints + derivations are accessories, not deps — they
 * decorate relationships between wildcards but don't make the host
 * wildcards work, so we no longer pull them in automatically. The user
 * picks them deliberately when they want them shipped along.
 *
 * Disabled when nothing is selected (no seed to walk from).
 */
function selectWithDependencies(): void {
  if (totalSelected.value === 0) return;
  const payload = liveLibraryToRawPayload(modules.value, bundles.value, categories.value);
  const graph = buildDepGraph(payload);
  const seed = new Set<string>();
  for (const b of BUCKETS) for (const id of selection.value[b.key]) seed.add(id);
  const closure = transitiveClosure(graph, seed);
  applyClosureToSelection(closure);
}

// ---------- Dep graph + unselected deps ----------
//
// Compute the live library's dep graph ONCE per library snapshot so the
// per-row chip lookup is O(edges) per row instead of rebuilding on every
// selection mutation. Selection changes only flip set membership — they
// don't change the graph structure — so `depGraph` only rebuilds when
// modules/bundles/categories themselves change.

const depGraph = computed(() => {
  const payload = liveLibraryToRawPayload(
    modules.value,
    bundles.value,
    categories.value,
  );
  return buildDepGraph(payload);
});

/**
 * Flat `id → {name, type}` lookup across every loaded entity. Used by
 * `unselectedDepsForId` to surface human-readable name + kind in the
 * expanded dep list. Modules contribute their `type` subtype; bundles +
 * categories supply the bucket kind so the dep list's mini type-icon
 * picks up the right tint.
 */
const libraryRowById = computed<Map<string, { name: string; type: string }>>(() => {
  const m = new Map<string, { name: string; type: string }>();
  for (const mod of modules.value) {
    m.set(mod.id, { name: mod.name, type: mod.type });
  }
  for (const b of bundles.value) {
    m.set(b.id, { name: b.name, type: "bundle" });
  }
  for (const c of categories.value) {
    m.set(c.id, { name: c.name, type: "category" });
  }
  for (const t of templates.value) {
    m.set(t.id, { name: t.name, type: "template" });
  }
  return m;
});

/**
 * Union of every selection set across all 7 buckets. Recomputed on any
 * selection mutation. Used by `unselectedDepsForId` for membership
 * checks — once per chip lookup rather than re-iterating 7 Sets per
 * outgoing edge.
 */
const allSelectedIds = computed<Set<string>>(() => {
  const s = new Set<string>();
  for (const b of BUCKETS) {
    for (const id of selection.value[b.key]) s.add(id);
  }
  return s;
});

/** What the picker holds, for the AI chat's page note (the parent view
 *  registers the note): the count and the first few picked items. */
function noteSummary(): string {
  const picked = [...allSelectedIds.value].slice(0, 20).map((id) => {
    const row = libraryRowById.value.get(id);
    return row ? `${row.name} (${row.type}, ${id})` : id;
  });
  const bits = [`${totalSelected.value} of ${totalRowsCount.value} items picked for export`];
  if (rowQuery.value.trim()) bits.push(`filter "${rowQuery.value.trim()}"`);
  if (picked.length) bits.push(`picked: ${picked.join(", ")}${totalSelected.value > picked.length ? ", …" : ""}`);
  return bits.join("; ");
}

/**
 * Outgoing refs from `id` that aren't currently selected. Only surfaced
 * on SELECTED rows — an unchecked row hasn't been picked for export, so
 * its missing-deps would be advisory noise.
 *
 * Targets present in `libraryRowById` resolve through the live library
 * adapter (the user can opt them in via "Select with dependencies");
 * targets absent from BOTH selection AND library are skipped — they
 * can't happen in normal flow since the live library is the source of
 * the dep edges. Defensive skip avoids surfacing a stale-data warning
 * that the user can't act on from the export side.
 */
/**
 * Resolve which of the 7 buckets contains `id` and toggle that row on.
 * Walks `rowsForBucket` for each bucket — O(rows) per click, only fires
 * from the rare `+ select` interaction in the unselected-deps expander
 * so the linear walk is fine. Returns silently if the id isn't found in
 * any bucket (defensive against stale dep refs).
 */
function onSelectDep(id: string): void {
  for (const b of BUCKETS) {
    const rows = rowsForBucket(b.key);
    if (rows.some((r) => r.id === id)) {
      toggleRow(b.key, id, true);
      return;
    }
  }
}

function unselectedDepsForId(id: string): DepRef[] {
  if (!allSelectedIds.value.has(id)) return [];
  const edges = depGraph.value[id] ?? [];
  const out: DepRef[] = [];
  for (const target of edges) {
    if (allSelectedIds.value.has(target)) continue;
    const row = libraryRowById.value.get(target);
    if (!row) continue; // target outside the live library — skip
    out.push({ id: target, name: row.name, type: row.type });
  }
  return out;
}

// ---------- Export ----------

function buildRequest(): ExportBuildRequest {
  return {
    bundle_uuids:       [...selection.value.bundle],
    wildcard_uuids:     [...selection.value.wildcard],
    fixed_values_uuids: [...selection.value.fixed_values],
    combine_uuids:      [...selection.value.combine],
    derivation_uuids:   [...selection.value.derivation],
    constraint_uuids:   [...selection.value.constraint],
    category_uuids:     [...selection.value.category],
    template_uuids:     [...selection.value.template],
  };
}

/**
 * Trigger a browser file download of `payload` as JSON. Standard
 * blob → object-URL → synthetic anchor click → revoke pattern; mirrors
 * the legacy `downloadBundle` in ImportExport.vue (lines 213-242).
 */
function downloadPayload(payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    const d = new Date();
    const stamp =
      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}` +
      `-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}${String(d.getSeconds()).padStart(2, "0")}`;
    a.download = `wildcard-pipeline-export-${stamp}.json`;
    a.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Look up display name + kind for a selected id. Walks each bucket's
 * `rowsForBucket` output once — fine here because we only call it for
 * the (typically small) set of rows that have unsatisfied deps.
 */
function rowMetaFor(id: string): { name: string; kind: string } | undefined {
  for (const b of BUCKETS) {
    const row = rowsForBucket(b.key).find((r) => r.id === id);
    if (row) return { name: row.name, kind: row.kind };
  }
  return undefined;
}

// ---------- Dep-warning modal state ----------

const depWarningOpen = ref<boolean>(false);
const depWarningRows = ref<ExportDepWarningRow[]>([]);

function collectDepWarningRows(): ExportDepWarningRow[] {
  const out: ExportDepWarningRow[] = [];
  for (const b of BUCKETS) {
    for (const id of selection.value[b.key]) {
      const deps = unselectedDepsForId(id);
      if (deps.length === 0) continue;
      const meta = rowMetaFor(id);
      out.push({
        name: meta?.name ?? id,
        id: id.slice(0, 8),
        kind: meta?.kind,
        missing: deps.map((d) => ({ name: d.name, id: d.id })),
      });
    }
  }
  return out;
}

/** "json" = the full Wildcard Pipeline export; "plain" = a zip of
 *  `.txt` wildcard files other tools read (engine/wildcard_export.py). */
const exportFormat = ref<"json" | "plain">("json");

/** The pack folder name for a plain export: the one bundle or item picked,
 *  else a generic name. */
function plainPackName(): string {
  const ids = BUCKETS.flatMap((b) => [...selection.value[b.key]]);
  if (ids.length !== 1) {
    const only = [...selection.value.bundle];
    if (only.length === 1) return bundles.value.find((b) => b.id === only[0])?.name ?? "wildcards";
    return "wildcards";
  }
  return rowMetaFor(ids[0] ?? "")?.name ?? "wildcards";
}

function downloadZip(base64: string, filename: string): void {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function performExport(): Promise<void> {
  exporting.value = true;
  try {
    if (exportFormat.value === "plain") {
      const out = await api.importExport.plain({ ...buildRequest(), name: plainPackName() });
      downloadZip(out.data, out.filename);
      const skipped = out.skipped.length
        ? ` ${out.skipped.length} item${out.skipped.length === 1 ? "" : "s"} (rules) can't be written as plain files; the zip's README lists them.`
        : "";
      toast.push({
        severity: "success",
        summary: "Wildcard files ready",
        detail: `${out.files} file${out.files === 1 ? "" : "s"} for Dynamic Prompts, Impact Pack and similar tools.${skipped}`,
        life: 5000,
      });
      return;
    }
    const payload = await api.importExport.build(buildRequest());
    downloadPayload(payload);
    toast.push({
      severity: "success",
      summary: "Export ready",
      detail: `${totalSelected.value} items packaged`,
      life: 3000,
    });
  } catch (err) {
    const detail = err instanceof ApiError
      ? `${err.message} (HTTP ${err.status})`
      : err instanceof Error
        ? err.message
        : String(err);
    toast.push({
      severity: "error",
      summary: "Export failed",
      detail,
      life: 5000,
    });
  } finally {
    exporting.value = false;
  }
}

async function runExport(format: "json" | "plain" = "json") {
  if (totalSelected.value === 0) return;
  exportFormat.value = format;
  const rows = collectDepWarningRows();
  if (rows.length > 0) {
    depWarningRows.value = rows;
    depWarningOpen.value = true;
    return;
  }
  await performExport();
}

function onDepWarningCancel(): void {
  depWarningOpen.value = false;
}

function onDepWarningIncludeDeps(): void {
  depWarningOpen.value = false;
  selectWithDependencies();
}

async function onDepWarningExportAnyway(): Promise<void> {
  depWarningOpen.value = false;
  await performExport();
}

// ---------- Publish to community ----------
//
// Single-row deeplink to the community web's /upload?from=spa flow. The
// SPA payload is the source of truth — we ship the row's engine-row JSON
// verbatim through the URL hash so the community PublishView can prefill
// payload + name + description. Hash (not query) avoids both Edge's
// ~2KB address-bar limit and any chance of the payload being captured by
// the server's request log on the way in.
//
// Enabled only when EXACTLY ONE module or bundle is selected and nothing
// else — single-row publish is the only flow the community currently
// supports (each post is one entity).

/**
 * Detect whether the current selection is a single publishable entity.
 * Single publishable = exactly one module OR exactly one bundle, and
 * every other bucket empty (including categories + templates, which
 * the community can't host yet). Returns the engine-row payload via
 * the shared `single-row-publish` helpers so per-row buttons on
 * ModuleListView / editors emit byte-for-byte the same shape.
 */
const singleSelected = computed<PublishablePayload | null>(() => {
  let total = 0;
  let kind: "module" | "bundle" | null = null;
  let id: string | null = null;
  for (const b of BUCKETS) {
    const sz = selection.value[b.key].size;
    total += sz;
    if (sz === 1) {
      kind = b.key === "bundle" ? "bundle" : (b.key === "category" || b.key === "template" ? null : "module");
      id = [...selection.value[b.key]][0] ?? null;
    }
  }
  if (total !== 1 || !kind || !id) return null;
  if (kind === "bundle") {
    const row = bundles.value.find((b) => b.id === id);
    return row ? buildBundlePublishable(row) : null;
  }
  const mod = modules.value.find((m) => m.id === id);
  // Pass the module list so a constraint's missing axis names get backfilled.
  return mod ? buildModulePublishable(mod, modules.value) : null;
});

/** Busy flag while the gate verifies published deps against the community
 *  (a short async hop before the dialog/navigation). */
const publishingCommunity = ref<boolean>(false);

async function publishToCommunity() {
  // Route through the guided-publish gate (B3) — same seam as the per-row
  // Publish button. If the selected module references in-library wildcards not
  // yet on the community — OR the selected bundle references an inner bundle
  // not yet on the community (BR-A2) — the gate opens the UnmetDepsDialog;
  // otherwise it publishes directly (B2b dependency auto-detect runs inside).
  // `modules` resolves a module's wildcard refs; `bundles` resolves a bundle's
  // inner-bundle refs. Both are this tab's full lists (the gate + publish hash
  // resolution sets). The gate is async (it verifies each detected "published"
  // dep's slug against the community, reclassifying a deleted-post dep as
  // publish-first), so we await it.
  if (!singleSelected.value || publishingCommunity.value) return;
  publishingCommunity.value = true;
  try {
    await guidedPublish.requestPublish(singleSelected.value, router, modules.value, bundles.value);
  } finally {
    publishingCommunity.value = false;
  }
}

function clearAll() {
  selection.value = {
    bundle:       new Set(),
    wildcard:     new Set(),
    fixed_values: new Set(),
    combine:      new Set(),
    derivation:   new Set(),
    constraint:   new Set(),
    category:     new Set(),
    template:     new Set(),
  };
}

// ---------- Quick filter presets ----------

function emptySelection(): Record<BucketKey, Set<string>> {
  return {
    bundle: new Set(),
    wildcard: new Set(),
    fixed_values: new Set(),
    combine: new Set(),
    derivation: new Set(),
    constraint: new Set(),
    category: new Set(),
    template: new Set(),
  };
}

/** Every id in one bucket, from whichever ref backs it. */
function idsForBucket(b: BucketKey): string[] {
  if (b === "bundle") return bundles.value.map((x) => x.id);
  if (b === "category") return categories.value.map((x) => x.id);
  if (b === "template") return templates.value.map((x) => x.id);
  return modulesForBucket(b).map((x) => x.id);
}

/**
 * Select every entity across all 8 buckets. Equivalent to clicking the
 * select-all checkbox in each section, but in one click. Does NOT walk
 * the dep graph — the user already has everything, so closure is a no-op.
 */
function presetFullLibrary(): void {
  const next = emptySelection();
  for (const b of BUCKETS) next[b.key] = new Set(idsForBucket(b.key));
  selection.value = next;
}

/**
 * Clear everything and select only one kind — powers the per-kind quick
 * presets ("Wildcards", "Templates", …). Lets the user share, say, just
 * their prompt vocabulary without combines/derivations/constraints.
 */
function presetKindOnly(b: BucketKey): void {
  const next = emptySelection();
  next[b] = new Set(idsForBucket(b));
  selection.value = next;
}

/**
 * Clear everything then select all entities flagged `is_favorite`. Only
 * modules and bundles carry the favorite bit — categories don't, so
 * that bucket stays empty regardless.
 */
function presetFavoritesOnly(): void {
  const favModules = modules.value.filter((m) => m.is_favorite);
  const favBundles = bundles.value.filter((b) => b.is_favorite);
  const favTemplates = templates.value.filter((t) => t.is_favorite);
  selection.value = {
    bundle:       new Set(favBundles.map((b) => b.id)),
    wildcard:     new Set(favModules.filter((m) => m.type === "wildcard").map((m) => m.id)),
    fixed_values: new Set(favModules.filter((m) => m.type === "fixed_values").map((m) => m.id)),
    combine:      new Set(favModules.filter((m) => m.type === "combine").map((m) => m.id)),
    derivation:   new Set(favModules.filter((m) => m.type === "derivation").map((m) => m.id)),
    constraint:   new Set(favModules.filter((m) => m.type === "constraint").map((m) => m.id)),
    category:     new Set(),
    template:     new Set(favTemplates.map((t) => t.id)),
  };
}
</script>

<template>
  <div class="wp-export-tab" data-test="export-tab">
    <div
      class="wp-export-presets"
      role="group"
      aria-label="Quick selection presets"
    >
      <span class="wp-export-presets__label">Quick select</span>
      <Button
        size="sm"
        icon="pi-database"
        data-test="preset-full"
        @click="presetFullLibrary"
      >Full library</Button>
      <Button
        size="sm"
        icon="pi-star-fill"
        data-test="preset-favorites"
        @click="presetFavoritesOnly"
      >Favorites</Button>
      <span class="wp-export-presets__sep" aria-hidden="true"></span>
      <!-- Per-kind presets: clear everything, select only this kind. Disabled
           when the library has none of that kind. -->
      <!-- Kind presets carry their canonical kind glyph, matching Full library
           and Favorites (which already had icons) and the section headers. -->
      <Button
        v-for="b in BUCKETS"
        :key="b.key"
        size="sm"
        :icon="kindIcon(b.key).replace(/^pi /, '')"
        :data-test="`preset-kind-${b.key}`"
        :disabled="idsForBucket(b.key).length === 0"
        @click="presetKindOnly(b.key)"
      >{{ b.title }}</Button>
    </div>

    <SearchInput
      v-model="rowQuery"
      class="wp-export-tab__search"
      placeholder="Search by name, $variable or id…"
      aria-label="Search library entities"
      data-test="export-tab-search"
    />

    <!-- The library is still loading: the section heads' shape, not seven
         heads that all say 0. -->
    <div v-if="libraryLoading" class="wp-export-tab__sections" data-test="export-tab-skeleton">
      <Skeleton
        v-for="(b, i) in BUCKETS"
        :key="b.key"
        shape="block"
        height="40px"
        :label="i === 0 ? 'Loading library' : undefined"
      />
    </div>
    <div v-else class="wp-export-tab__sections">
      <PickerSection
        v-for="bucket in BUCKETS"
        :key="bucket.key"
        :title="bucket.title"
        :total-count="bucketTotalCount(bucket.key)"
        :selected-count="bucketSelectedCount(bucket.key)"
        :default-open="false"
        :force-open="rowQuery.trim().length > 0 && bucketTotalCount(bucket.key) > 0"
        :kind="bucket.key"
        :data-test="`export-tab-section-${bucket.key}`"
        @toggle-all="(v: boolean) => toggleAllInBucket(bucket.key, v)"
      >
        <PickerRow
          v-for="row in visibleRowsForBucket(bucket.key)"
          :key="`${bucket.key}:${row.id}`"
          :uuid="row.id"
          :name="row.name"
          :subtitle="row.subtitle"
          :kind="row.kind"
          :category-name="row.categoryName"
          :category-color="row.categoryColor"
          :category-icon="row.categoryIcon"
          :show-id="true"
          :checked="isRowSelected(bucket.key, row.id)"
          :status-badges="[]"
          :unselected-deps="unselectedDepsForId(row.id)"
          :missing-deps="[]"
          :is-favorite="row.isFavorite"
          :data-test="`export-tab-row-${bucket.key}-${row.id}`"
          @update:checked="(v: boolean) => toggleRow(bucket.key, row.id, v)"
          @select-dep="(id: string) => onSelectDep(id)"
        />
        <div
          v-if="bucketTotalCount(bucket.key) === 0"
          class="wp-export-tab__empty"
        >
          <em v-if="rowQuery.trim()">No {{ bucket.title.toLowerCase() }} match "{{ rowQuery }}".</em>
          <em v-else>No {{ bucket.title.toLowerCase() }} in library.</em>
        </div>
      </PickerSection>
    </div>

    <div class="wp-picker-footer" data-test="export-tab-footer">
      <Button
        variant="secondary"
        size="sm"
        icon="pi-sitemap"
        data-test="export-select-deps"
        :disabled="totalSelected === 0"
        @click="selectWithDependencies"
      >Select with dependencies</Button>
      <Button
        variant="ghost"
        size="sm"
        data-test="export-tab-clear"
        :disabled="totalSelected === 0"
        @click="clearAll"
      >Deselect all</Button>
      <div class="wp-picker-footer__spacer" />
      <span
        class="wp-picker-footer__counter"
        data-test="export-tab-counter"
      ><strong>{{ totalSelected }}</strong> of {{ totalRowsCount }} selected</span>
      <Button
        variant="secondary"
        size="sm"
        icon="pi-share-alt"
        :disabled="!singleSelected || publishingCommunity"
        :loading="publishingCommunity"
        :title="singleSelected ? 'Open the community Publish form pre-filled with this entity' : 'Select exactly one module or bundle to publish'"
        data-test="export-tab-publish-community"
        @click="publishToCommunity"
      >Publish to community</Button>
      <Button
        variant="secondary"
        size="sm"
        icon="pi-file"
        :disabled="totalSelected === 0 || exporting"
        :loading="exporting && exportFormat === 'plain'"
        hint="Plain .txt wildcard files for Dynamic Prompts, Impact Pack and similar tools. Rules (derivations, constraints) and tags stay out; the zip's README lists what changed."
        data-test="export-tab-plain"
        @click="runExport('plain')"
      >Wildcard files (.zip)</Button>
      <Button
        variant="primary"
        icon="pi-download"
        :disabled="totalSelected === 0 || exporting"
        :loading="exporting && exportFormat === 'json'"
        data-test="export-tab-submit"
        @click="runExport('json')"
      >Export</Button>
    </div>

    <ExportDepWarningModal
      :open="depWarningOpen"
      :rows="depWarningRows"
      @update:open="(v) => depWarningOpen = v"
      @cancel="onDepWarningCancel"
      @include-deps="onDepWarningIncludeDeps"
      @export-anyway="onDepWarningExportAnyway"
    />
  </div>
</template>

<style scoped>
/* ExportTab — verbatim port from
 * docs/superpowers/ui-prototypes/import-export-redesign.html
 * lines 95-108 (presets) + 226-244 (footer). */

.wp-export-tab {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.wp-export-presets {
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
.wp-export-presets__sep {
  width: 1px;
  align-self: stretch;
  margin: 2px 4px;
  background: var(--wp-border);
}
.wp-export-presets__label {
  font-size: var(--wp-text-xs);
  color: var(--wp-text-dim);
  letter-spacing: 0.06em;
  margin-right: 6px;
  text-transform: uppercase;
  font-weight: 600;
}
/* The presets are kit Buttons (small, secondary), as on the import picker. */

.wp-export-tab__sections {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* The cross-bucket search box is the shared SearchInput (also on Import). */

.wp-export-tab__empty {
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
.wp-export-tab__search { margin-bottom: 6px; }
</style>

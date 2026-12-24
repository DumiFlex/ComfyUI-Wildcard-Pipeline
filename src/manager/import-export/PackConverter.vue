<script setup lang="ts">
/**
 * PackConverter — the "Wildcard packs" tab of Import / Export.
 *
 * Turns a Dynamic Prompts / Prompt-PostProcessor / Impact Pack folder,
 * zip or loose files into Wildcard Pipeline modules in three steps:
 *
 *   1. Load    drop zone; the server converts (engine/wildcard_files.py).
 *   2. Review  the conversion plan: every wildcard with its role in the
 *              pack (entry point / composition / vocabulary / group) and
 *              how faithfully it came across, by domain (top folder),
 *              plus the import settings, the files read and the notes.
 *   3. Import  emits `payload-ready`; the host shows the normal picker,
 *              conflict modal and commit, and this tab folds into a bar.
 *
 * The host (ImportExport) owns the import pipeline. `incoming` hands over
 * a pack dropped on the plain Import tab.
 */
import { computed, onMounted, ref, watch } from "vue";
import { api } from "../api/client";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import Chip from "@/kit/Chip.vue";
import DataTable, { type DataColumn } from "@/kit/DataTable.vue";
import ListRow from "@/kit/ListRow.vue";
import { vTooltip } from "@/kit/tooltip";
import Field from "@/kit/Field.vue";
import Input from "@/kit/Input.vue";
import Select from "@/kit/Select.vue";
import type { SelectOption } from "@/kit/select-types";
import SearchInput from "@/kit/SearchInput.vue";
import PackCheck from "./PackCheck.vue";
import { checkParts, withSuggestions, type Suggestion } from "./pack-check";
import { type IntegrityWarning } from "./parse";
import { parseCheckedPayload } from "./shape-check";
import type { RawPayload } from "./migrations";
import {
  buildWildcardForm,
  describeNote,
  FIDELITY_LABEL,
  filterPlan,
  noteNeedsAttention,
  PLAN_FIDELITIES,
  PLAN_ROLES,
  ROLE_HINT,
  ROLE_LABEL,
  sourcesFromDrop,
  sourcesFromFileList,
  suggestPackName,
  suggestPackTag,
  summarizePlan,
  WILDCARD_FILE_ACCEPT,
  DIALECT_LABELS,
  BUNDLE_MODE_LABELS,
  MAIN_ROLES,
  renameAxis,
  separateKeyLabel,
  type BundleMode,
  type WildcardFolder,
  type PlanFidelity,
  type PlanItem,
  type PlanRole,
  type WildcardDialect,
  type WildcardFilesReport,
  type WildcardImportOptions,
  type WildcardSource,
} from "./wildcard-files";

interface Props {
  /** True once the host accepted the payload and shows the picker. */
  payloadLoaded?: boolean;
  /** A pack dropped elsewhere (the Import tab) to convert right away. */
  incoming?: WildcardSource[] | null;
}
const props = withDefaults(defineProps<Props>(), { payloadLoaded: false, incoming: null });

const emit = defineEmits<{
  (
    e: "payload-ready",
    payload: RawPayload,
    migratedCount: number,
    integrityWarnings: IntegrityWarning[],
  ): void;
  /** Back from the picker to the review (the host clears its picker). */
  (e: "back"): void;
}>();

// ---------- Step 1: load ----------
const fileInput = ref<HTMLInputElement | null>(null);
const folderInput = ref<HTMLInputElement | null>(null);
const sources = ref<WildcardSource[]>([]);
const options = ref<WildcardImportOptions>({});
const report = ref<WildcardFilesReport | null>(null);
const payload = ref<RawPayload | null>(null);
const busy = ref(false);
const errorMsg = ref("");
const dragging = ref(false);

async function convert(next: WildcardSource[], opts: WildcardImportOptions): Promise<void> {
  if (next.length === 0 && !opts.folder) {
    errorMsg.value = "No wildcard files found (.txt, .yaml, .yml, .json or a .zip of them).";
    return;
  }
  busy.value = true;
  errorMsg.value = "";
  try {
    const result = await api.importExport.wildcardFiles(buildWildcardForm(next, opts));
    sources.value = next;
    options.value = opts;
    report.value = result.report;
    payload.value = result.payload;
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : String(err);
  } finally {
    busy.value = false;
  }
}

function start(next: WildcardSource[]): Promise<void> {
  resetFilters();
  resetCheck();
  return convert(next, {
    packTag: suggestPackTag(next),
    packName: suggestPackName(next),
    bundleMode: "stacks",
    merge: true,
  });
}

// Wildcard folders of other extensions on this machine (Impact Pack,
// Dynamic Prompts, LoRA Manager, …): converted in place, no upload.
const folders = ref<WildcardFolder[]>([]);

onMounted(() => {
  api.importExport.wildcardFolders()
    .then((r) => { folders.value = r.folders.filter((f) => f.files > 0); })
    .catch(() => { folders.value = []; });
});

function startFolder(f: WildcardFolder): Promise<void> {
  resetFilters();
  resetCheck();
  const name = f.label.replace(/\s*\(wildcards\)$/, "");
  return convert([], {
    folder: f.id,
    packName: name,
    packTag: name.toLowerCase().replace(/\s+/g, "-"),
    bundleMode: "stacks",
    merge: true,
  });
}

async function onPick(ev: Event): Promise<void> {
  const target = ev.target as HTMLInputElement;
  const files = target.files ? Array.from(target.files) : [];
  target.value = "";
  if (files.length > 0) await start(sourcesFromFileList(files));
}

function onDragOver(ev: DragEvent): void {
  ev.preventDefault();
  if (ev.dataTransfer) ev.dataTransfer.dropEffect = "copy";
  dragging.value = true;
}

function onDragLeave(ev: DragEvent): void {
  const zone = ev.currentTarget as HTMLElement;
  const to = ev.relatedTarget as Node | null;
  if (to && zone.contains(to)) return;
  dragging.value = false;
}

async function onDrop(ev: DragEvent): Promise<void> {
  ev.preventDefault();
  dragging.value = false;
  if (!ev.dataTransfer) return;
  // Folder entries must be read during the drop event, before any await.
  await start(await sourcesFromDrop(ev.dataTransfer));
}

function startOver(): void {
  sources.value = [];
  report.value = null;
  payload.value = null;
  options.value = {};
  errorMsg.value = "";
  resetFilters();
  resetCheck();
  if (props.payloadLoaded) emit("back");
}

// ---------- Step 2: review ----------
const plan = computed<PlanItem[]>(() => report.value?.plan ?? []);
const summary = computed(() => summarizePlan(plan.value));

const domain = ref<string | null>(null);
const roles = ref<Set<PlanRole>>(new Set());
const fidelities = ref<Set<PlanFidelity>>(new Set());
const query = ref("");
const mergedOnly = ref(false);
const shown = ref(PAGE);
const openRow = ref<string | null>(null);
const PLAN_COLUMNS: DataColumn<PlanItem>[] = [
  { key: "name", label: "Wildcard" },
  { key: "role", label: "Role", width: "110px" },
  { key: "options", label: "Options", align: "right", mono: true, width: "72px" },
  { key: "referenced_by", label: "Used by", align: "right", mono: true, width: "72px" },
  { key: "fidelity", label: "Carries over", width: "130px" },
];

function resetFilters(): void {
  domain.value = null;
  roles.value = new Set();
  fidelities.value = new Set();
  query.value = "";
  mergedOnly.value = false;
  shown.value = PAGE;
  openRow.value = null;
}

const rows = computed(() => filterPlan(plan.value, {
  domain: domain.value,
  roles: roles.value,
  fidelities: fidelities.value,
  query: query.value,
}).filter((p) => !mergedOnly.value || p.merged_from));
const visibleRows = computed(() => rows.value.slice(0, shown.value));

watch([domain, roles, fidelities, query, mergedOnly], () => { shown.value = PAGE; });

/** Tags listed in an open merged row before "and N more". */
const MEMBER_PREVIEW = 40;

function toggleIn<T>(set: Set<T>, value: T): Set<T> {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

function toggleRole(role: PlanRole): void {
  roles.value = toggleIn(roles.value, role);
}

function toggleFidelity(f: PlanFidelity): void {
  fidelities.value = toggleIn(fidelities.value, f);
}

function share(n: number): string {
  const total = plan.value.length || 1;
  return `${Math.max(n > 0 ? 2 : 0, (n / total) * 100)}%`;
}

function domainLabel(name: string): string {
  return name === "" ? "Loose files" : name;
}

function plural(n: number, one: string, many: string): string {
  return `${n.toLocaleString()} ${n === 1 ? one : many}`;
}

// Settings: edited locally, applied by re-running the conversion.
const packName = ref("");
const packTag = ref("");
const category = ref("");
const bundleMode = ref<BundleMode>("stacks");
const foldCopies = ref(true);
const axisNames = ref<Record<string, Record<string, string>>>({});
const merge = ref(true);
/** "auto" = what the server detected. */
const dialect = ref<WildcardDialect | "auto">("auto");

const DIALECTS = Object.keys(DIALECT_LABELS) as WildcardDialect[];
const BUNDLE_MODES = Object.keys(BUNDLE_MODE_LABELS) as BundleMode[];
const dialectOptions = computed<SelectOption[]>(() => [
  { value: "auto", label: `Detect (${DIALECT_LABELS[report.value?.dialect_detected ?? "mixed"]})` },
  ...DIALECTS.map((key) => ({ value: key, label: DIALECT_LABELS[key] })),
]);
const bundleOptions: SelectOption[] = BUNDLE_MODES.map((key) => ({ value: key, label: BUNDLE_MODE_LABELS[key] }));
function setDialect(v: string | number | null): void {
  if (v === "auto") dialect.value = "auto";
  const key = DIALECTS.find((k) => k === v);
  if (key) dialect.value = key;
}
function setBundleMode(v: string | number | null): void {
  const key = BUNDLE_MODES.find((k) => k === v);
  if (key) bundleMode.value = key;
}
const excluded = ref<Set<string>>(new Set());
const keptSeparate = ref<Set<string>>(new Set());

watch(options, (o) => {
  packName.value = o.packName ?? "";
  packTag.value = o.packTag ?? "";
  category.value = o.category ?? "";
  bundleMode.value = o.bundleMode ?? (o.bundles === false ? "none" : "stacks");
  foldCopies.value = o.foldCopies !== false;
  axisNames.value = o.axisNames ?? {};
  merge.value = o.merge !== false;
  dialect.value = o.dialect ?? "auto";
  excluded.value = new Set(o.exclude ?? []);
  keptSeparate.value = new Set(o.keepSeparate ?? []);
}, { immediate: true });

const dirty = computed(() => {
  const o = options.value;
  const before = new Set(o.exclude ?? []);
  if ((o.packName ?? "") !== packName.value.trim()) return true;
  if ((o.packTag ?? "") !== packTag.value.trim()) return true;
  if ((o.category ?? "") !== category.value.trim()) return true;
  if ((o.bundleMode ?? "stacks") !== bundleMode.value) return true;
  if ((o.foldCopies !== false) !== foldCopies.value) return true;
  if ((o.merge !== false) !== merge.value) return true;
  if ((o.dialect ?? "auto") !== dialect.value) return true;
  if (before.size !== excluded.value.size) return true;
  for (const p of excluded.value) if (!before.has(p)) return true;
  return false;
});

function currentOptions(): WildcardImportOptions {
  return {
    packName: packName.value.trim(),
    packTag: packTag.value.trim(),
    category: category.value.trim(),
    bundleMode: bundleMode.value,
    foldCopies: foldCopies.value,
    axisNames: axisNames.value,
    merge: merge.value,
    exclude: [...excluded.value],
    keepSeparate: [...keptSeparate.value],
    dialect: dialect.value === "auto" ? undefined : dialect.value,
    folder: options.value.folder,
    names: options.value.names,
    repairs: options.value.repairs,
    joins: options.value.joins,
  };
}

function apply(): void {
  void convert(sources.value, currentOptions());
}

/** Rename a tag group of a merged wildcard (`era` instead of
 *  `clothing (2)`). Re-converts right away, like keep-separate. */
function renameGroup(item: PlanItem, current: string, ev: Event): void {
  const next = (ev.target as HTMLInputElement).value.trim();
  if (!next || next === current) return;
  axisNames.value = renameAxis(axisNames.value, item.axis_key ?? item.name, current, next);
  apply();
}

/** Split a merged wildcard back into one wildcard per list (or merge a
 *  folder again). Re-converts right away: it is a per-row decision. */
function setSeparate(root: string, separate: boolean): void {
  const next = new Set(keptSeparate.value);
  if (separate) next.add(root);
  else next.delete(root);
  keptSeparate.value = next;
  openRow.value = null;
  apply();
}

/** Take one of Check with AI's joins apart again. */
function splitJoin(item: PlanItem): void {
  const joins = (options.value.joins ?? []).filter((j) => j.name !== (item.axis_key ?? item.name));
  openRow.value = null;
  void convert(sources.value, { ...currentOptions(), joins });
}

// Check with AI: the ticked suggestions become options of the conversion, so
// they stay when another setting changes. Undo puts back what was there.
const used = ref(0);
const beforeCheck = ref<WildcardImportOptions | null>(null);
/** A new pack starts a new check. */
const checkKey = ref(0);

function resetCheck(): void {
  used.value = 0;
  beforeCheck.value = null;
  checkKey.value += 1;
}

async function useSuggestions(list: Suggestion[]): Promise<void> {
  const now = currentOptions();
  beforeCheck.value ??= checkParts(now);
  await convert(sources.value, withSuggestions(now, list));
  if (!errorMsg.value) used.value += list.length;
}

async function undoSuggestions(): Promise<void> {
  await convert(sources.value, { ...currentOptions(), ...beforeCheck.value });
  if (errorMsg.value) return;
  used.value = 0;
  beforeCheck.value = null;
}

function showRow(id: string): void {
  const item = plan.value.find((p) => p.id === id);
  if (!item) return;
  resetFilters();
  query.value = item.name;
  openRow.value = id;
}

function toggleFile(path: string): void {
  excluded.value = toggleIn(excluded.value, path);
}

const filesOpen = ref(false);
const readFiles = computed(() => report.value?.files.filter((f) => f.status === "ok").length ?? 0);
const problemFiles = computed(() =>
  report.value?.files.filter((f) => f.status === "error" || f.duplicates).length ?? 0);

function fileStatus(f: WildcardFilesReport["files"][number]): string {
  if (f.status === "excluded") return "left out";
  if (f.status === "error") return f.error ?? "could not be read";
  if (f.status === "empty") return "no wildcards";
  const n = plural(f.wildcards, "wildcard", "wildcards");
  return f.duplicates ? `${n}, ${f.duplicates} already defined by another file` : n;
}

const notes = computed(() => [...(report.value?.notes ?? [])].sort((a, b) =>
  Number(noteNeedsAttention(b.kind)) - Number(noteNeedsAttention(a.kind)) || b.count - a.count));
const openNote = ref<string | null>(null);

const mergeLine = computed(() => {
  const r = report.value;
  if (!r) return "";
  if (!merge.value) return "Every list stays its own wildcard.";
  if (!r.merged) return "No folder of related lists to merge.";
  return `${plural(r.merged_lists ?? 0, "list", "lists")} merged into ${plural(r.merged, "tagged wildcard", "tagged wildcards")}.`;
});

const dialectLine = computed(() => {
  const r = report.value;
  if (!r) return "";
  const ev = r.dialect_evidence ?? {};
  const found = (Object.keys(ev) as WildcardDialect[])
    .map((k) => `${DIALECT_LABELS[k]} (${ev[k]})`);
  const why = found.length ? `Found syntax from ${found.join(", ")}.` : "Only plain lists: every tool reads them the same way.";
  return `${why} Decides how bare names and multi-pick separators are read.`;
});

const bundleLine = computed(() => {
  const r = report.value;
  if (!r) return "";
  if (bundleMode.value === "none") return "No bundles: everything goes to the library.";
  const stacks = r.stacks ?? 0;
  const lead = stacks
    ? `${plural(stacks, "stack", "stacks")} of modules that run together, one bundle each.`
    : "Nothing in the pack needs modules run together, so no stack bundles.";
  if (bundleMode.value === "entries") {
    return `${lead} Plus the entry points, one bundle per top folder.`;
  }
  return `${lead} Entry points stay in the library: drop them on a Context.`;
});

/** Stat buttons: the main roles, plus the others when the plan has any. */
const statRoles = computed(() => PLAN_ROLES.filter((r) =>
  MAIN_ROLES.includes(r) || summary.value.roles[r] > 0));

const TYPE_ICON: Record<string, string> = {
  wildcard: "pi-list",
  combine: "pi-link",
  derivation: "pi-directions",
  constraint: "pi-filter",
  fixed_values: "pi-thumbtack",
};

function childNote(c: NonNullable<PlanItem["children"]>[number]): string {
  const inst = c.instance ?? {};
  if (typeof inst.variable_binding === "string") return `writes $${inst.variable_binding}`;
  if (typeof inst.match_variable === "string") return `takes $${inst.match_variable}`;
  if (typeof inst.category_filter === "string") return `filtered: ${inst.category_filter}`;
  return "";
}

// ---------- Step 3: hand off to the picker ----------
const step = computed<1 | 2 | 3>(() => (props.payloadLoaded ? 3 : report.value ? 2 : 1));

function continueToImport(): void {
  if (!payload.value) return;
  const parsed = parseCheckedPayload(JSON.stringify(payload.value));
  if (!parsed.ok) {
    errorMsg.value = parsed.reason;
    return;
  }
  emit("payload-ready", parsed.payload, parsed.migratedEntityCount, parsed.integrityWarnings);
}

// Last, so the filter state `start` resets already exists.
watch(() => props.incoming, (next) => {
  if (next && next.length > 0) void start(next);
}, { immediate: true });

const STEPS = [
  { n: 1, label: "Load pack" },
  { n: 2, label: "Review plan" },
  { n: 3, label: "Pick and import" },
] as const;
</script>

<script lang="ts">
/** Rows rendered before "Show more"; big packs have thousands. */
const PAGE = 150;
</script>

<template>
  <div class="wp-pack" data-test="pack-converter" :aria-busy="busy">
    <ol class="wp-pack__steps" aria-label="Steps">
      <li
        v-for="s in STEPS"
        :key="s.n"
        class="wp-pack__step"
        :data-state="step === s.n ? 'current' : step > s.n ? 'done' : 'todo'"
        :aria-current="step === s.n ? 'step' : undefined"
      >
        <span class="wp-pack__step-n">
          <i v-if="step > s.n" class="pi pi-check" aria-hidden="true" />
          <template v-else>{{ s.n }}</template>
        </span>
        {{ s.label }}
      </li>
    </ol>

    <!-- Step 1: load -->
    <template v-if="step === 1">
      <div
        class="wp-pack__drop"
        :class="{ 'wp-pack__drop--active': dragging }"
        data-test="pack-dropzone"
        @dragover="onDragOver"
        @dragenter="onDragOver"
        @dragleave="onDragLeave"
        @drop="onDrop"
      >
        <i class="pi pi-sitemap wp-pack__drop-icon" aria-hidden="true" />
        <p class="wp-pack__drop-title">
          {{ busy ? "Converting the pack…" : dragging ? "Drop to convert" : "Drop a wildcard pack here" }}
        </p>
        <p class="wp-pack__drop-sub">
          Dynamic Prompts, Prompt-PostProcessor, Impact Pack or Umi AI wildcards: a folder, a
          <code>.zip</code>, or <code>.txt</code>, <code>.yaml</code> and <code>.json</code> files.
        </p>
        <div class="wp-pack__drop-actions">
          <Button
            variant="primary" icon="folder-open" :disabled="busy"
            data-test="pack-pick-folder" @click="folderInput?.click()"
          >Choose folder…</Button>
          <Button
            icon="file" :disabled="busy"
            data-test="pack-pick-files" @click="fileInput?.click()"
          >Choose files or zip…</Button>
        </div>
        <input
          ref="fileInput" type="file" multiple :accept="WILDCARD_FILE_ACCEPT"
          class="wp-pack__hidden" aria-hidden="true" tabindex="-1"
          data-test="pack-files-input" @change="onPick"
        />
        <input
          ref="folderInput" type="file" webkitdirectory
          class="wp-pack__hidden" aria-hidden="true" tabindex="-1"
          data-test="pack-folder-input" @change="onPick"
        />
      </div>

      <section v-if="folders.length" class="wp-pack__folders" data-test="pack-folders">
        <p class="wp-pack__col-title">Or convert a wildcard folder of another extension</p>
        <ul class="wp-pack__folder-list">
          <li v-for="f in folders" :key="f.id" class="wp-pack__folder">
            <span class="wp-pack__folder-label">{{ f.label }}</span>
            <code class="wp-pack__folder-path" :title="f.path">{{ f.path }}</code>
            <span class="wp-pack__folder-n">{{ plural(f.files, "file", "files") }}</span>
            <Button
              size="sm" :disabled="busy"
              :data-test="`pack-folder-${f.id}`" @click="startFolder(f)"
            >Convert</Button>
          </li>
        </ul>
      </section>

      <div class="wp-pack__explain">
        <div v-for="role in MAIN_ROLES" :key="role" class="wp-pack__explain-card">
          <span class="wp-pack__role" :data-role="role">{{ ROLE_LABEL[role] }}</span>
          <p>{{ ROLE_HINT[role] }}</p>
        </div>
      </div>
    </template>

    <!-- Step 3: folded bar above the host's picker -->
    <div v-else-if="step === 3 && report" class="wp-pack__bar" data-test="pack-loaded">
      <i class="pi pi-sitemap wp-pack__bar-icon" aria-hidden="true" />
      <span class="wp-pack__bar-text">
        <strong>{{ options.packName || "Wildcard pack" }}</strong>:
        {{ plural(report.wildcards + report.groups, "wildcard", "wildcards") }},
        <template v-if="report.stacks">{{ plural(report.stacks, "stack", "stacks") }}, </template>
        {{ plural(report.bundles, "bundle", "bundles") }}. Pick what to import below.
      </span>
      <Button icon="arrow-left" data-test="pack-back" @click="emit('back')">Back to review</Button>
    </div>

    <!-- Step 2: review the plan -->
    <template v-else-if="report">
      <header class="wp-pack__head">
        <div class="wp-pack__head-text">
          <h2 class="wp-pack__title">{{ options.packName || "Wildcard pack" }}</h2>
          <p class="wp-pack__sub" data-test="pack-summary">
            {{ plural(report.wildcards, "wildcard", "wildcards") }}<template v-if="report.groups">
              + {{ plural(report.groups, "group", "groups") }}</template>
            with {{ plural(report.options, "option", "options") }} from
            {{ plural(readFiles, "file", "files") }}.
            <template v-if="report.merged">
              {{ plural(report.merged_lists ?? 0, "list", "lists") }} were merged into
              {{ plural(report.merged, "tagged wildcard", "tagged wildcards") }}.
            </template>
            <template v-if="report.stacks">
              The pack's logic became {{ plural(report.stacks, "stack", "stacks") }}<template v-if="report.constraints">
                with {{ plural(report.constraints, "constraint", "constraints") }}</template>.
            </template>
          </p>
        </div>
        <Button variant="ghost" icon="replay" data-test="pack-start-over" @click="startOver">Start over</Button>
      </header>

      <PackCheck
        v-if="payload" :key="checkKey" :report="report" :payload="payload" :pack-name="options.packName ?? ''"
        :busy="busy || dirty" :used="used" @use="useSuggestions" @undo="undoSuggestions" @show="showRow"
      />

      <div class="wp-pack__stats" role="group" aria-label="Filter by role">
        <Chip
          v-for="role in statRoles"
          :key="role"
          variant="stat"
          class="wp-pack__stat"
          :data-role="role"
          color="var(--role)"
          :count="summary.roles[role].toLocaleString()"
          :pressed="roles.has(role)"
          :title="ROLE_HINT[role]"
          :data-test="`pack-stat-${role}`"
          @click="toggleRole(role)"
        >{{ ROLE_LABEL[role] }}</Chip>
        <div class="wp-pack__fidelity">
          <span class="wp-pack__fidelity-label">How it carries over</span>
          <div class="wp-pack__meter" aria-hidden="true">
            <span
              v-for="f in PLAN_FIDELITIES" :key="f"
              class="wp-pack__meter-seg" :data-fidelity="f"
              :style="{ width: share(summary.fidelity[f]) }"
            />
          </div>
          <div class="wp-pack__fidelity-keys" role="group" aria-label="Filter by fidelity">
            <Chip
              v-for="f in PLAN_FIDELITIES" :key="f"
              size="sm" class="wp-pack__key" :data-fidelity="f"
              :pressed="fidelities.has(f)"
              :count="summary.fidelity[f].toLocaleString()"
              :data-test="`pack-fidelity-${f}`"
              @click="toggleFidelity(f)"
            >
              <span class="wp-pack__dot" :data-fidelity="f" aria-hidden="true" />
              {{ FIDELITY_LABEL[f] }}
            </Chip>
          </div>
        </div>
      </div>

      <div class="wp-pack__grid">
        <nav class="wp-pack__domains" aria-label="Domains" data-test="pack-domains">
          <p class="wp-pack__col-title">Domains</p>
          <ListRow
            size="sm" toggle class="wp-pack__domain" :selected="domain === null"
            :count="plan.length.toLocaleString()"
            @click="domain = null"
          >All</ListRow>
          <ListRow
            v-for="d in summary.domains" :key="d.name"
            v-tooltip="`${d.entries} entry points, ${d.lossy} need a look`"
            size="sm" toggle class="wp-pack__domain" :selected="domain === d.name"
            :count="d.count.toLocaleString()"
            @click="domain = d.name"
          >
            {{ domainLabel(d.name) }}
            <template v-if="d.lossy" #end><span class="wp-pack__dot" data-fidelity="lossy" aria-hidden="true" /></template>
          </ListRow>
        </nav>

        <section class="wp-pack__list" aria-label="Plan">
          <div class="wp-pack__toolbar">
            <SearchInput
              v-model="query" class="wp-pack__search"
              placeholder="Search wildcards" aria-label="Search wildcards" data-test="pack-search"
            />
            <Chip
              v-if="report.merged" size="sm" icon="pi-objects-column" class="wp-pack__key"
              :pressed="mergedOnly" data-test="pack-merged-only"
              @click="mergedOnly = !mergedOnly"
            >Merged only</Chip>
            <span class="wp-pack__count">{{ plural(rows.length, "wildcard", "wildcards") }}</span>
          </div>
          <DataTable
            class="wp-pack__table"
            :columns="PLAN_COLUMNS"
            :rows="visibleRows"
            row-key="id"
            size="sm"
            row-clickable
            :active-key="openRow"
            :sticky-head="false"
            :row-attrs="() => ({ 'data-test': 'pack-row' })"
            empty-text="No wildcards match."
            aria-label="Wildcards in the plan"
            data-test="pack-plan"
            @row-click="(item) => (openRow = openRow === item.id ? null : item.id)"
          >
            <template #cell-name="{ row: item }">
              <span class="wp-pack__name" :title="item.name">
                <span class="wp-pack__name-text">{{ item.name }}</span>
                <span
                  v-if="item.merged_from && item.structure === 'table'" class="wp-pack__merged"
                  data-test="pack-table-chip" title="The same list name in many folders, as one wildcard"
                >table of {{ item.merged_from.length }}</span>
                <span v-else-if="item.merged_from" class="wp-pack__merged" data-test="pack-merged-chip">
                  {{ item.merged_from.length }} lists
                </span>
                <span v-if="item.children" class="wp-pack__merged" data-test="pack-stack-chip">
                  {{ item.children.length }} modules
                </span>
              </span>
            </template>
            <template #cell-role="{ row: item }"><span class="wp-pack__role" :data-role="item.role">{{ ROLE_LABEL[item.role] }}</span></template>
            <template #cell-options="{ row: item }">{{ item.options.toLocaleString() }}</template>
            <template #cell-referenced_by="{ row: item }">{{ item.referenced_by || "" }}</template>
            <template #cell-fidelity="{ row: item }">
              <span class="wp-pack__fid">
                <span class="wp-pack__dot" :data-fidelity="item.fidelity" aria-hidden="true" />
                {{ FIDELITY_LABEL[item.fidelity] }}
              </span>
            </template>
            <template #detail="{ row: item }">
            <div class="wp-pack__detail">
              <p class="wp-pack__detail-line">
                {{ ROLE_HINT[item.role] }}
                <template v-if="item.source">From <code>{{ item.source }}</code>.</template>
              </p>
              <div v-if="item.children" class="wp-pack__merge" data-test="pack-stack-detail">
                <p class="wp-pack__detail-line">
                  <template v-if="item.stack_kind === 'model'">
                    Put this bundle after a WP Model Info node: its wildcard takes the loaded model and its
                    constraints leave out what the pack's model checks rule out.
                  </template>
                  <template v-else-if="item.stack_kind === 'copies'">
                    One wildcard in place of lists that differed by one tag; the choice picks the tag. Pin
                    the choice to get one of the original lists back.
                  </template>
                  <template v-else>
                    Rolls the line's variables once, then renders it
                    <template v-if="item.output">into <code>${{ item.output }}</code></template>.
                  </template>
                </p>
                <ol class="wp-pack__stack">
                  <li v-for="c in item.children" :key="c.id" class="wp-pack__stack-item">
                    <i :class="['pi', TYPE_ICON[c.type] ?? 'pi-box']" aria-hidden="true" />
                    <span class="wp-pack__member-name" :title="c.name">{{ c.name }}</span>
                    <span class="wp-pack__stack-type">{{ c.type.replace("_", " ") }}</span>
                    <span v-if="childNote(c)" class="wp-pack__stack-note">{{ childNote(c) }}</span>
                  </li>
                </ol>
              </div>
              <div v-if="item.merged_from && item.merge_root" class="wp-pack__merge" data-test="pack-merge-detail">
                <p v-if="item.structure === 'table'" class="wp-pack__detail-line">
                  The list <code>{{ item.leaf ?? item.name.split("/").pop() }}</code> of
                  {{ plural(item.merged_from.length, "folder", "folders") }} under
                  <code>{{ item.merge_root }}/</code>, as one wildcard. Each option is tagged with the
                  folders it came from, so a reference to one folder's list became a filter on its tags.
                </p>
                <p v-else-if="item.structure === 'join'" class="wp-pack__detail-line">
                  {{ plural(item.merged_from.length, "list", "lists") }} joined in Check with AI. Each option is
                  tagged with the list it came from.
                </p>
                <p v-else class="wp-pack__detail-line">
                  One wildcard made from {{ plural(item.merged_from.length, "list", "lists") }} under
                  <code>{{ item.merge_root }}/</code>. Each option is tagged with the folders and list it
                  came from, so a reference to one list became a filter on its tags.
                </p>
                <div v-if="item.tag_groups?.length" class="wp-pack__axes" data-test="pack-axes">
                  <span class="wp-pack__label">Tag groups (rename to suit)</span>
                  <label v-for="g in item.tag_groups" :key="g.name" class="wp-pack__axis">
                    <Input size="sm"
                      class="wp-pack__axis-input" :model-value="g.name" :disabled="busy"
                      :aria-label="`Rename tag group ${g.name}`" data-test="pack-axis-name"
                      @change="renameGroup(item, g.name, $event)"
/>
                    <span class="wp-pack__axis-n">{{ plural(g.tags, "tag", "tags") }}</span>
                  </label>
                </div>
                <ul class="wp-pack__members">
                  <li v-for="m in item.merged_from.slice(0, MEMBER_PREVIEW)" :key="m.name" class="wp-pack__member">
                    <span class="wp-pack__member-tag">{{ m.tag.split(" and ").join(" + ") }}</span>
                    <span class="wp-pack__member-name" :title="m.name">{{ m.name }}</span>
                    <span class="wp-pack__member-n">{{ m.options }}</span>
                  </li>
                  <li v-if="item.merged_from.length > MEMBER_PREVIEW" class="wp-pack__member wp-pack__member--more">
                    and {{ item.merged_from.length - MEMBER_PREVIEW }} more
                  </li>
                </ul>
                <Button
                  size="sm" icon="clone" :disabled="busy"
                  data-test="pack-keep-separate"
                  @click="item.structure === 'join' ? splitJoin(item) : setSeparate(item.separate_key ?? item.merge_root, true)"
                >Keep these lists separate</Button>
              </div>
              <div v-if="item.samples?.length" class="wp-pack__samples" data-test="pack-samples">
                <span class="wp-pack__label">Sample rolls</span>
                <ul>
                  <li v-for="(t, i) in item.samples" :key="i"><code>{{ t || "(empty)" }}</code></li>
                </ul>
                <p v-for="(w, i) in item.roll_warnings ?? []" :key="`w${i}`" class="wp-pack__detail-line wp-pack__warn">
                  <i class="pi pi-exclamation-triangle" aria-hidden="true" /> {{ w.message }}
                </p>
              </div>
              <ul v-if="item.notes.length" class="wp-pack__detail-notes">
                <li v-for="(n, i) in item.notes" :key="i">
                  <i
                    :class="['pi', noteNeedsAttention(n.kind) ? 'pi-exclamation-triangle wp-pack__warn' : 'pi-info-circle wp-pack__info']"
                    aria-hidden="true"
                  />
                  <span>{{ describeNote(n.kind) }}</span>
                  <code>{{ n.detail }}</code>
                </li>
              </ul>
              <p v-else-if="!item.merged_from && !item.children" class="wp-pack__detail-line">Converted exactly.</p>
            </div>
            </template>
          </DataTable>
          <Button
            v-if="rows.length > shown" class="wp-pack__more"
            @click="shown += PAGE"
          >Show {{ Math.min(PAGE, rows.length - shown) }} more</Button>
        </section>

        <aside class="wp-pack__side">
          <section class="wp-pack__card" data-test="pack-settings">
            <p class="wp-pack__col-title">Import settings</p>
            <Field label="Pack name" for="wp-pack-name">
              <Input id="wp-pack-name" v-model="packName" placeholder="Imported wildcards" data-test="pack-name" />
            </Field>
            <Field label="Library tag" for="wp-pack-tag">
              <Input id="wp-pack-tag" v-model="packTag" placeholder="none" data-test="pack-tag" />
            </Field>
            <Field label="Category" for="wp-pack-category">
              <Input id="wp-pack-category" v-model="category" placeholder="one per domain" data-test="pack-category" />
            </Field>
            <Field label="Written for" :hint="dialectLine">
              <Select
                :model-value="dialect" :options="dialectOptions" :filterable="false"
                aria-label="Written for" data-test="pack-dialect" @update:model-value="setDialect"
              />
            </Field>
            <Field label="Bundles" :hint="bundleLine">
              <Select
                :model-value="bundleMode" :options="bundleOptions" :filterable="false"
                aria-label="Bundles" data-test="pack-bundles" @update:model-value="setBundleMode"
              />
            </Field>
            <Checkbox v-model="foldCopies" label="Fold lists that differ by one tag" data-test="pack-fold-copies" />
            <Checkbox v-model="merge" label="Merge related lists" data-test="pack-merge" />
            <p class="wp-pack__hint">
              {{ mergeLine }} A folder of small lists becomes one wildcard whose options are tagged
              by list, like one you'd build by hand.
            </p>
            <ul v-if="keptSeparate.size" class="wp-pack__kept" data-test="pack-kept">
              <li v-for="root in keptSeparate" :key="root">
                <span>Kept separate: <code>{{ separateKeyLabel(root) }}</code></span>
                <Button
                  variant="link" size="sm" :disabled="busy"
                  :aria-label="`Merge ${root} again`" @click="setSeparate(root, false)"
                >Merge again</Button>
              </li>
            </ul>
            <Button
              variant="primary" :disabled="!dirty" :loading="busy"
              data-test="pack-apply" @click="apply"
            >{{ busy ? "Converting…" : "Apply" }}</Button>
          </section>

          <section class="wp-pack__card">
            <Button
              variant="ghost" size="sm" class="wp-pack__fold"
              :icon="filesOpen ? 'pi-chevron-down' : 'pi-chevron-right'" :aria-expanded="filesOpen"
              data-test="pack-files-toggle" @click="filesOpen = !filesOpen"
            >
              Files ({{ report.files.length }})
              <span v-if="problemFiles" class="wp-pack__dot" data-fidelity="close" aria-hidden="true" />
            </Button>
            <ul v-if="filesOpen" class="wp-pack__files" data-test="pack-files">
              <li
                v-for="f in report.files" :key="f.path" class="wp-pack__file"
                :class="{
                  'wp-pack__file--error': f.status === 'error',
                  'wp-pack__file--off': excluded.has(f.path),
                  'wp-pack__file--dup': !!f.duplicates,
                }"
              >
                <span class="wp-pack__file-label">
                  <Checkbox
                    :model-value="!excluded.has(f.path)" :disabled="f.status === 'error'"
                    :aria-label="`Read ${f.path}`" @update:model-value="toggleFile(f.path)"
                  />
                  <span class="wp-pack__file-path">{{ f.path }}</span>
                </span>
                <span class="wp-pack__file-status">{{ fileStatus(f) }}</span>
              </li>
            </ul>
          </section>

          <section v-if="notes.length" class="wp-pack__card" data-test="pack-notes">
            <p class="wp-pack__col-title">Conversion notes</p>
            <ul class="wp-pack__notes">
              <li v-for="n in notes" :key="n.kind">
                <ListRow
                  size="sm" class="wp-pack__note" :aria-expanded="openNote === n.kind"
                  :icon="noteNeedsAttention(n.kind) ? 'pi-exclamation-triangle' : 'pi-info-circle'"
                  :icon-color="noteNeedsAttention(n.kind) ? 'var(--wp-warn)' : 'var(--wp-text-dim)'"
                  :count="n.count"
                  @click="openNote = openNote === n.kind ? null : n.kind"
                >{{ describeNote(n.kind) }}</ListRow>
                <ul v-if="openNote === n.kind" class="wp-pack__examples">
                  <li v-for="(ex, i) in n.examples" :key="i">
                    <span class="wp-pack__ex-name">{{ ex.wildcard }}</span>
                    <code>{{ ex.detail }}</code>
                  </li>
                  <li v-if="n.count > n.examples.length" class="wp-pack__ex-more">
                    and {{ n.count - n.examples.length }} more
                  </li>
                </ul>
              </li>
            </ul>
          </section>
        </aside>
      </div>

      <footer class="wp-pack__footer">
        <span class="wp-pack__footer-text">
          {{ plural(report.wildcards + report.groups, "wildcard", "wildcards") }}
          <template v-if="report.bundles"> and {{ plural(report.bundles, "bundle", "bundles") }}</template>
          ready. You pick what to import next.
        </span>
        <Button
          variant="primary" icon-right="arrow-right"
          :disabled="busy || dirty" :title="dirty ? 'Apply your settings first' : undefined"
          data-test="pack-continue" @click="continueToImport"
        >Continue to import</Button>
      </footer>
    </template>

    <Banner v-if="errorMsg" tone="danger" size="sm" class="wp-pack__error" data-test="pack-error">{{ errorMsg }}</Banner>
  </div>
</template>

<style scoped>
.wp-pack { display: flex; flex-direction: column; gap: var(--wp-space-6); font-size: var(--wp-text-sm); }
.wp-pack[aria-busy="true"] .wp-pack__grid { opacity: 0.6; }

/* Stepper */
.wp-pack__steps { display: flex; gap: var(--wp-space-3); margin: 0; padding: 0; list-style: none; flex-wrap: wrap; }
.wp-pack__step {
  display: inline-flex; align-items: center; gap: var(--wp-space-3);
  padding: var(--wp-space-2) var(--wp-space-5) var(--wp-space-2) var(--wp-space-2);
  border: 1px solid var(--wp-border); border-radius: var(--wp-radius-cap, 999px);
  color: var(--wp-text-muted); background: var(--wp-bg-2);
}
.wp-pack__step[data-state="current"] { color: var(--wp-text); border-color: var(--wp-accent-500); }
.wp-pack__step[data-state="done"] { color: var(--wp-text); }
.wp-pack__step-n {
  display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: var(--wp-radius-cap, 999px);
  background: var(--wp-bg-3); font-size: var(--wp-text-xs); font-weight: var(--wp-weight-semibold);
}
.wp-pack__step[data-state="current"] .wp-pack__step-n { background: var(--wp-accent-500); color: var(--wp-on-accent); }
.wp-pack__step[data-state="done"] .wp-pack__step-n { background: color-mix(in oklab, var(--wp-success) 25%, transparent); color: var(--wp-success); }

/* Step 1 */
.wp-pack__drop {
  display: flex; flex-direction: column; align-items: center; gap: var(--wp-space-4);
  padding: var(--wp-space-8) var(--wp-space-6);
  border: 2px dashed var(--wp-border); border-radius: var(--wp-radius-lg);
  background: var(--wp-bg-2); text-align: center;
}
.wp-pack__drop--active { border-color: var(--wp-accent-500); background: color-mix(in oklab, var(--wp-accent-500) 8%, var(--wp-bg-2)); }
.wp-pack__drop-icon { font-size: var(--wp-text-3xl); color: var(--wp-accent-500); }
.wp-pack__drop-title { margin: 0; font-size: var(--wp-text-lg); font-weight: var(--wp-weight-semibold); color: var(--wp-text); }
.wp-pack__drop-sub { margin: 0; max-width: 560px; color: var(--wp-text-muted); }
.wp-pack__drop-actions { display: flex; gap: var(--wp-space-4); flex-wrap: wrap; justify-content: center; }
.wp-pack__hidden { display: none; }
.wp-pack__explain { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--wp-space-4); }
.wp-pack__explain-card {
  display: flex; flex-direction: column; align-items: flex-start; gap: var(--wp-space-3);
  padding: var(--wp-space-5); border: 1px solid var(--wp-border); border-radius: var(--wp-radius-md); background: var(--wp-bg-2);
}
.wp-pack__explain-card p { margin: 0; color: var(--wp-text-muted); }

/* Role chips + fidelity dots */
.wp-pack__role {
  --role: var(--wp-text-muted);
  display: inline-flex; align-items: center; padding: 0 var(--wp-space-3); height: 20px;
  border-radius: var(--wp-radius-cap, 999px); font-size: var(--wp-text-xs); font-weight: var(--wp-weight-semibold);
  color: var(--role); background: color-mix(in oklab, var(--role) 16%, transparent);
  border: 1px solid color-mix(in oklab, var(--role) 40%, transparent); white-space: nowrap;
}
[data-role="entry"] { --role: var(--wp-accent-400); }
[data-role="composition"] { --role: var(--wp-info); }
[data-role="vocabulary"] { --role: var(--wp-text-muted); }
[data-role="group"] { --role: var(--wp-success); }
[data-role="stack"] { --role: var(--wp-warning, var(--wp-accent-400)); }
[data-role="copy"] { --role: var(--wp-info); }
[data-role="stack part"] { --role: var(--wp-text-muted); }

/* Other extensions' wildcard folders */
.wp-pack__folders { display: flex; flex-direction: column; gap: var(--wp-space-3); }
.wp-pack__folder-list { display: flex; flex-direction: column; gap: var(--wp-space-2); margin: 0; padding: 0; list-style: none; }
.wp-pack__folder {
  display: grid; grid-template-columns: minmax(8rem, auto) minmax(0, 1fr) auto auto; align-items: center;
  gap: var(--wp-space-3); padding: var(--wp-space-2) var(--wp-space-3);
  border: 1px solid var(--wp-border); border-radius: var(--wp-radius-md, 6px); background: var(--wp-bg-2);
}
.wp-pack__folder-label { font-weight: var(--wp-weight-semibold); }
.wp-pack__folder-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wp-text-muted); }
.wp-pack__folder-n { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }

/* Stacks, tag group names and sample rolls in a row's detail */
.wp-pack__stack { display: flex; flex-direction: column; gap: var(--wp-space-1); margin: 0; padding-left: var(--wp-space-6); }
.wp-pack__stack-item { display: flex; align-items: center; gap: var(--wp-space-2); min-width: 0; }
.wp-pack__stack-type, .wp-pack__stack-note { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.wp-pack__axes { display: flex; flex-wrap: wrap; align-items: center; gap: var(--wp-space-2); }
.wp-pack__axis { display: inline-flex; align-items: center; gap: var(--wp-space-1); }
.wp-pack__axis-input { width: 11rem; }
.wp-pack__axis-n { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.wp-pack__samples ul { display: flex; flex-direction: column; gap: var(--wp-space-1); margin: var(--wp-space-1) 0 0; padding: 0; list-style: none; }
.wp-pack__samples code { white-space: pre-wrap; word-break: break-word; }
.wp-pack__dot { width: 8px; height: 8px; border-radius: var(--wp-radius-cap, 999px); flex-shrink: 0; background: var(--wp-text-dim); }
.wp-pack__dot[data-fidelity="exact"], .wp-pack__meter-seg[data-fidelity="exact"] { background: var(--wp-success); }
.wp-pack__dot[data-fidelity="close"], .wp-pack__meter-seg[data-fidelity="close"] { background: var(--wp-warn); }
.wp-pack__dot[data-fidelity="lossy"], .wp-pack__meter-seg[data-fidelity="lossy"] { background: var(--wp-danger); }

/* Step 2 header + stats */
.wp-pack__head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--wp-space-5); }
.wp-pack__title { margin: 0; font-size: var(--wp-text-lg); font-weight: var(--wp-weight-semibold); color: var(--wp-text); }
.wp-pack__sub { margin: var(--wp-space-1) 0 0; color: var(--wp-text-muted); }
/* Flex, not a fixed grid: the role cards come and go (stacks, copies). */
.wp-pack__stats { display: flex; flex-wrap: wrap; gap: var(--wp-space-4); }
/* The role cards are the kit's stat chips; --role (from data-role) is their colour. */
.wp-pack__stats > .wp-pack__stat { flex: 1 1 100px; }
.wp-pack__stats > .wp-pack__fidelity { flex: 2 1 260px; }
.wp-pack__fidelity {
  display: flex; flex-direction: column; gap: var(--wp-space-3); justify-content: center;
  padding: var(--wp-space-4) var(--wp-space-5); border: 1px solid var(--wp-border); border-radius: var(--wp-radius-md); background: var(--wp-bg-2);
}
.wp-pack__fidelity-label { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.wp-pack__meter { display: flex; gap: 2px; height: 8px; border-radius: var(--wp-radius-cap, 999px); overflow: hidden; background: var(--wp-bg-3); }
.wp-pack__meter-seg { height: 100%; }
.wp-pack__fidelity-keys { display: flex; flex-wrap: wrap; gap: var(--wp-space-2); }
.wp-pack__key :deep(.wp-chip__count) { font-variant-numeric: tabular-nums; }

/* Step 2 grid */
.wp-pack__grid { display: grid; grid-template-columns: 200px minmax(0, 1fr) 280px; gap: var(--wp-space-5); align-items: start; }
.wp-pack__col-title { margin: 0 0 var(--wp-space-2); color: var(--wp-text-muted); font-size: var(--wp-text-xs); font-weight: var(--wp-weight-semibold); text-transform: uppercase; letter-spacing: 0.04em; }
.wp-pack__domains { display: flex; flex-direction: column; gap: var(--wp-space-1); position: sticky; top: var(--wp-space-4); max-height: 70vh; overflow: auto; }
.wp-pack__domains .wp-pack__domain { font-size: var(--wp-text-sm); color: var(--wp-text); }
.wp-pack__domains .wp-pack__domain[data-selected] { font-weight: var(--wp-weight-semibold); }
.wp-pack__domain :deep(.wp-list-row__count) { color: var(--wp-text-muted); }

.wp-pack__list { display: flex; flex-direction: column; gap: var(--wp-space-3); min-width: 0; }
.wp-pack__toolbar { display: flex; align-items: center; gap: var(--wp-space-4); }
.wp-pack__search { flex: 1; }
.wp-pack__count { color: var(--wp-text-muted); font-size: var(--wp-text-xs); white-space: nowrap; }
.wp-pack__table { border: 1px solid var(--wp-border); border-radius: var(--wp-radius-md); background: var(--wp-bg-1); }
.wp-pack__name { display: flex; align-items: center; gap: var(--wp-space-2); min-width: 0; font-family: var(--wp-font-mono); font-size: var(--wp-text-xs); }
.wp-pack__name-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-pack__merged {
  flex: none; padding: 0 var(--wp-space-2); border: 1px solid var(--wp-accent); border-radius: var(--wp-radius-cap, 999px);
  color: var(--wp-accent); font-family: inherit; font-size: 10px; line-height: 16px; white-space: nowrap;
}
.wp-pack__merge { display: flex; flex-direction: column; gap: var(--wp-space-2); align-items: flex-start; }
.wp-pack__members {
  list-style: none; margin: 0; padding: 0; width: 100%;
  display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--wp-space-1) var(--wp-space-4);
}
.wp-pack__member { display: flex; align-items: center; gap: var(--wp-space-2); min-width: 0; font-size: var(--wp-text-xs); }
.wp-pack__member--more { color: var(--wp-text-muted); }
.wp-pack__member-tag {
  flex: none; padding: 0 var(--wp-space-2); border-radius: var(--wp-radius-sm); background: var(--wp-bg-3);
  font-family: var(--wp-font-mono); line-height: 18px;
}
.wp-pack__member-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wp-text-muted); }
.wp-pack__member-n { color: var(--wp-text-muted); font-variant-numeric: tabular-nums; }
.wp-pack__kept { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--wp-space-1); font-size: var(--wp-text-xs); }
.wp-pack__kept li { display: flex; align-items: center; justify-content: space-between; gap: var(--wp-space-2); }
.wp-pack__kept code { font-family: var(--wp-font-mono); }
.wp-pack__fid { display: inline-flex; align-items: center; gap: var(--wp-space-2); font-size: var(--wp-text-xs); }
.wp-pack__detail { display: flex; flex-direction: column; gap: var(--wp-space-2); padding: var(--wp-space-2) var(--wp-space-2) var(--wp-space-3); }
.wp-pack__detail-line { margin: 0; color: var(--wp-text-muted); }
.wp-pack__detail-notes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--wp-space-2); }
.wp-pack__detail-notes li { display: flex; align-items: baseline; gap: var(--wp-space-3); flex-wrap: wrap; }
.wp-pack__detail-notes code, .wp-pack__examples code { font-family: var(--wp-font-mono); font-size: var(--wp-text-xs); overflow-wrap: anywhere; color: var(--wp-text); }
.wp-pack__more { align-self: center; }

/* Side column */
.wp-pack__side { display: flex; flex-direction: column; gap: var(--wp-space-4); }
.wp-pack__card { display: flex; flex-direction: column; gap: var(--wp-space-3); padding: var(--wp-space-4) var(--wp-space-5); border: 1px solid var(--wp-border); border-radius: var(--wp-radius-md); background: var(--wp-bg-2); }
.wp-pack__label { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.wp-pack__hint { margin: 0; color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.wp-pack__card .wp-pack__fold { align-self: flex-start; margin-left: -8px; color: var(--wp-text); font-weight: var(--wp-weight-semibold); }
.wp-pack__files { list-style: none; margin: 0; padding: 0; max-height: 260px; overflow: auto; overscroll-behavior: contain; border: 1px solid var(--wp-border); border-radius: var(--wp-radius-sm); background: var(--wp-bg-1); }
.wp-pack__file { display: flex; flex-direction: column; gap: var(--wp-space-1); padding: var(--wp-space-2) var(--wp-space-3); border-bottom: 1px solid var(--wp-border); }
.wp-pack__file:last-child { border-bottom: 0; }
.wp-pack__file-label { display: flex; align-items: center; gap: var(--wp-space-2); min-width: 0; }
.wp-pack__file-label :deep(.wp-checkbox) { min-height: 0; }
.wp-pack__file-path { font-family: var(--wp-font-mono); font-size: var(--wp-text-xs); overflow-wrap: anywhere; }
.wp-pack__file-status { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.wp-pack__file--off .wp-pack__file-path { color: var(--wp-text-dim); text-decoration: line-through; }
.wp-pack__file--error .wp-pack__file-status { color: var(--wp-danger); }
.wp-pack__file--dup .wp-pack__file-status { color: var(--wp-warn); }
.wp-pack__notes, .wp-pack__examples { list-style: none; margin: 0; padding: 0; }
/* A note row wraps its sentence instead of cutting it short. */
.wp-pack__notes .wp-pack__note { padding-left: 0; padding-right: 0; color: var(--wp-text); font-size: var(--wp-text-sm); }
.wp-pack__note :deep(.wp-list-row__label) { white-space: normal; }
.wp-pack__examples { display: flex; flex-direction: column; gap: var(--wp-space-2); margin: 0 0 var(--wp-space-3) var(--wp-space-6); }
.wp-pack__examples li { display: flex; flex-direction: column; gap: var(--wp-space-1); }
.wp-pack__ex-name { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.wp-pack__ex-more { color: var(--wp-text-dim); }
.wp-pack__warn { color: var(--wp-warn); }
.wp-pack__info { color: var(--wp-text-dim); }

/* Footer + folded bar */
.wp-pack__footer, .wp-pack__bar {
  display: flex; align-items: center; justify-content: space-between; gap: var(--wp-space-5);
  padding: var(--wp-space-4) var(--wp-space-5); border: 1px solid var(--wp-border); border-radius: var(--wp-radius-md); background: var(--wp-bg-2);
}
.wp-pack__footer { position: sticky; bottom: var(--wp-space-4); box-shadow: var(--wp-shadow-md); }
.wp-pack__footer-text, .wp-pack__bar-text { color: var(--wp-text-muted); flex: 1; }
.wp-pack__bar-text strong { color: var(--wp-text); }
.wp-pack__bar-icon { color: var(--wp-accent-500); }


/* Page area narrower than 900px (usePageWidth; the chat can take the rest). */
.wp-content[data-lt~="900"] .wp-pack__grid { grid-template-columns: minmax(0, 1fr); }
.wp-content[data-lt~="900"] .wp-pack__domains { position: static; flex-direction: row; flex-wrap: wrap; max-height: none; }
.wp-content[data-lt~="900"] .wp-pack__stats > .wp-pack__stat { flex-basis: 40%; }
.wp-content[data-lt~="900"] .wp-pack__stats > .wp-pack__fidelity { flex-basis: 100%; }
</style>

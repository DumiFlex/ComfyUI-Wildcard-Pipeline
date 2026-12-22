<script setup lang="ts">
/**
 * Database card — a stats strip up top, then the reference detail
 * (path/file/counts/schema) and the maintenance ops (VACUUM, integrity,
 * ANALYZE, migrate) folded away underneath. Each op runs through the
 * three-phase MaintenanceOpModal. While `runningOp` is set, all other
 * op buttons are disabled to prevent concurrent runs. The location picker
 * lives beside this card on the Library & data section.
 */
import { computed, onMounted, ref } from "vue";
import Banner from "@/kit/Banner.vue";
import Stat from "@/kit/Stat.vue";
import Button from "@/kit/Button.vue";
import Card from "@/kit/Card.vue";
import Icon from "@/kit/Icon.vue";
import MaintenanceOpModal from "./MaintenanceOpModal.vue";
import ConfirmModal from "@/kit/ConfirmModal.vue";
import { useDatabaseStore } from "../../stores/databaseStore";
import { useSystemStore } from "../../stores/systemStore";
import type { MaintenanceOp, MaintenanceResult } from "../../api/types";
import Skeleton from "@/kit/Skeleton.vue";
import DescriptionList, { type DescriptionItem } from "@/kit/DescriptionList.vue";

interface OpSpec {
  op: MaintenanceOp;
  icon: string;
  name: string;
  desc: string;
  modalTitle: string;
  modalBody: string;
  confirmLabel: string;
}

const OPS: OpSpec[] = [
  {
    op: "vacuum", icon: "pi-refresh", name: "VACUUM",
    desc: "Rebuild file, reclaim freelist space",
    modalTitle: "Run VACUUM?",
    modalBody: "Rebuilds the database file and reclaims unused space. The DB is locked during the operation.",
    confirmLabel: "Run VACUUM",
  },
  {
    op: "integrity", icon: "pi-shield", name: "Integrity check",
    desc: "PRAGMA integrity_check — read-only",
    modalTitle: "Run integrity check?",
    modalBody: "Scans the database for corruption. Read-only; safe to run any time.",
    confirmLabel: "Run check",
  },
  {
    op: "analyze", icon: "pi-chart-bar", name: "ANALYZE",
    desc: "Refresh query planner statistics",
    modalTitle: "Run ANALYZE?",
    modalBody: "Refreshes SQLite's query planner statistics. Improves performance after bulk inserts or deletes.",
    confirmLabel: "Run ANALYZE",
  },
  {
    op: "migrate", icon: "pi-history", name: "Re-run migrations",
    desc: "Force migrate(conn). Idempotent",
    modalTitle: "Re-run migrations?",
    modalBody: "Forces the migration runner to apply any pending schema versions. No-op if the DB is already current.",
    confirmLabel: "Run migrations",
  },
];

const store = useDatabaseStore();
const system = useSystemStore();

const activeSpec = ref<OpSpec | null>(null);
type Phase = "confirm" | "loading" | "result-ok" | "result-error";
const phase = ref<Phase>("confirm");
const lastResult = ref<MaintenanceResult | undefined>(undefined);

const isModalOpen = computed(() => activeSpec.value !== null);

function startOp(spec: OpSpec): void {
  activeSpec.value = spec;
  phase.value = "confirm";
  lastResult.value = undefined;
}

async function confirmOp(): Promise<void> {
  if (!activeSpec.value) return;
  phase.value = "loading";
  const result = await store.runOp(activeSpec.value.op);
  lastResult.value = result;
  phase.value = result.ok ? "result-ok" : "result-error";
}

function closeModal(): void {
  activeSpec.value = null;
  phase.value = "confirm";
  lastResult.value = undefined;
}

function refresh(): void {
  if (store.runningOp) return;
  void store.fetchInfo();
}

// Restart confirm — kicking ComfyUI interrupts running workflows
// and queued prompts, so users should explicitly confirm. Mirrors
// the same gate StaleBanner uses for its Restart pill.
const restartConfirmOpen = ref(false);
function askRestart(): void { restartConfirmOpen.value = true; }
function onRestartConfirmed(): void {
  restartConfirmOpen.value = false;
  void system.restart();
}
function onRestartCancelled(): void {
  restartConfirmOpen.value = false;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(2)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

const totalRows = computed(() =>
  store.info ? Object.values(store.info.counts).reduce((n, c) => n + (Number(c) || 0), 0) : 0,
);

const fileRows = computed<DescriptionItem[]>(() => {
  const info = store.info;
  if (!info) return [];
  return [
    { label: "Path", value: info.path, mono: true, copy: true },
    { label: "Source", key: "source", value: info.source },
    { label: "Size", value: formatBytes(info.size_bytes) },
    { label: "Last modified", value: formatDate(info.mtime_iso) },
  ];
});

const schemaRows = computed<DescriptionItem[]>(() => {
  const info = store.info;
  if (!info) return [];
  return [
    { label: "Migration version", value: `v${info.migration.current_version}` },
    { label: "Journal mode", value: info.pragma.journal_mode },
    { label: "Foreign keys", value: info.pragma.foreign_keys ? "on" : "off" },
    { label: "Page size", value: `${info.pragma.page_size} B` },
    { label: "Page count", value: info.pragma.page_count },
    { label: "Free pages", value: info.pragma.freelist_count },
  ];
});

function formatDate(iso: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

/** The tile shows the day as its value and the time under it: the whole
 *  date-time wrapped to three lines and ran out of the tile at 1024 px. */
function formatDay(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString();
}
function formatTime(iso: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? undefined : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

onMounted(() => {
  void store.fetchInfo();
  void store.fetchConfig();
});
</script>

<template>
  <Card title="Database">
    <template #actions>
      <Button
        variant="ghost"
        icon="pi-refresh"
        aria-label="Refresh database info"
        data-test="database-refresh"
        :disabled="!!store.runningOp"
        @click="refresh"
      />
    </template>

    <Banner v-if="store.lastError" tone="danger" size="sm" class="wp-db__error">
      {{ store.lastError }}
      <template #actions><Button variant="link" @click="refresh">Retry</Button></template>
    </Banner>

    <div v-else-if="store.loading && !store.info" data-test="database-loading" class="wp-db__stats">
      <Skeleton
        v-for="i in 4"
        :key="i"
        shape="block"
        height="56px"
        :label="i === 1 ? 'Loading database info' : undefined"
      />
    </div>

    <div v-else-if="store.info">
      <div class="wp-db__stats" data-test="database-stats">
        <Stat size="sm" label="on disk" :value="formatBytes(store.info.size_bytes)" />
        <Stat size="sm" label="library rows" :value="totalRows" />
        <Stat size="sm" :label="`schema · ${store.info.pragma.journal_mode}`" :value="`v${store.info.migration.current_version}`" />
        <Stat size="sm" label="last modified" :value="formatDay(store.info.mtime_iso)" :delta="formatTime(store.info.mtime_iso)" />
      </div>

      <!-- Reference detail most people never need. <details> rather than v-if
           so it is still in the page for search-in-page and tests. -->
      <details class="wp-db__details">
        <summary>File, row counts and schema</summary>
        <section class="wp-db__section">
          <h3 class="wp-db__section-title">File</h3>
          <DescriptionList :items="fileRows" data-test="database-file">
            <template #value-source="{ item }"><span class="wp-db__chip">{{ item.value }}</span></template>
          </DescriptionList>
        </section>

        <section class="wp-db__section">
          <h3 class="wp-db__section-title">Row counts</h3>
          <dl class="wp-db__rows wp-db__rows--grid">
            <div v-for="[kind, n] in Object.entries(store.info.counts)" :key="kind" class="wp-db__row">
              <dt>{{ kind }}</dt><dd>{{ n }}</dd>
            </div>
          </dl>
        </section>

        <section class="wp-db__section">
          <h3 class="wp-db__section-title">Schema</h3>
          <DescriptionList :items="schemaRows" data-test="database-schema" />
        </section>
      </details>

      <details id="db-maintenance" class="wp-db__details" data-setting="db-maintenance">
        <summary>Maintenance</summary>
        <div class="wp-db__ops">
          <div v-for="spec in OPS" :key="spec.op" class="wp-db__op-row">
            <div class="wp-db__op-info">
              <p class="wp-db__op-name"><Icon :name="spec.icon" />{{ spec.name }}</p>
              <p class="wp-db__op-desc">{{ spec.desc }}</p>
            </div>
            <Button
              :data-test="`database-run-${spec.op}`"
              :disabled="!!store.runningOp"
              :loading="store.runningOp === spec.op"
              @click="startOp(spec)"
            >Run</Button>
          </div>
          <div v-if="system.canRestart" class="wp-db__op-row" data-test="database-restart-row">
            <div class="wp-db__op-info">
              <p class="wp-db__op-name"><Icon name="pi-power-off" />Restart ComfyUI</p>
              <p class="wp-db__op-desc">
                Restart the host process via ComfyUI Manager. Needed to apply a pending move or restore.
              </p>
            </div>
            <Button
              variant="primary"
              icon="pi-power-off"
              :loading="system.restarting"
              :disabled="!!store.runningOp"
              data-test="database-restart"
              @click="askRestart"
            >Restart</Button>
          </div>
        </div>
      </details>
    </div>

    <MaintenanceOpModal
      v-if="activeSpec"
      :open="isModalOpen"
      :op="activeSpec.op"
      :title="activeSpec.modalTitle"
      :description="activeSpec.modalBody"
      :confirm-label="activeSpec.confirmLabel"
      :phase="phase"
      :result="lastResult"
      @confirm="confirmOp"
      @close="closeModal"
      @update:open="(v) => { if (!v) closeModal(); }"
    />

    <ConfirmModal
      :open="restartConfirmOpen"
      title="Restart ComfyUI?"
      body="This kicks the running ComfyUI process. Any in-flight workflows and queued prompts will be interrupted. The page will reload automatically once the server is back."
      confirm-label="Restart"
      tone="danger"
      @confirm="onRestartConfirmed"
      @cancel="onRestartCancelled"
    />
  </Card>
</template>

<style scoped>
.wp-db__stats {
  display: grid;
  /* A tile is never narrower than its value: the date can't break, and at
     1024 px an even split cut it off. */
  grid-template-columns: repeat(4, minmax(max-content, 1fr));
  gap: var(--wp-space-4);
  margin-bottom: var(--wp-space-5);
}
/* Page area narrower than 520px (usePageWidth; the chat can take the rest). */
.wp-content[data-lt~="520"] .wp-db__stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.wp-db__details {
  border-top: 1px solid var(--wp-border);
  padding: var(--wp-space-4) 0;
}
.wp-db__details:last-child { padding-bottom: 0; }
.wp-db__details > summary {
  cursor: pointer;
  font-size: var(--wp-text-sm);
  font-weight: 600;
  color: var(--wp-text-muted);
  list-style-position: inside;
}
.wp-db__details > summary:hover { color: var(--wp-text); }
.wp-db__details[open] > summary { margin-bottom: var(--wp-space-5); }
.wp-db__section { margin-bottom: var(--wp-space-6); }
.wp-db__section:last-child { margin-bottom: 0; }
.wp-db__section-title {
  font-size: var(--wp-text-sm);
  color: var(--wp-text-muted);
  margin: 0 0 var(--wp-space-4);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.wp-db__rows--grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--wp-space-3);
  margin: 0;
}
.wp-db__rows--grid .wp-db__row {
  display: flex; align-items: baseline; justify-content: space-between;
  gap: var(--wp-space-5);
  padding: var(--wp-space-3) var(--wp-space-4);
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius-sm);
  background: var(--wp-bg-2);
}
.wp-db__row dt {
  color: var(--wp-text-muted);
  font-size: var(--wp-text-sm);
  white-space: nowrap;
}
.wp-db__row dd {
  margin: 0;
  font-size: var(--wp-text-sm);
  color: var(--wp-text);
}
.wp-db__chip {
  display: inline-block; padding: 2px 8px;
  background: color-mix(in oklab, var(--wp-accent-500) 18%, transparent);
  color: var(--wp-accent-text);
  border: 1px solid color-mix(in oklab, var(--wp-accent-500) 30%, transparent);
  border-radius: var(--wp-radius-cap, 999px);
  font-size: var(--wp-text-xs);
  font-family: var(--wp-font-mono);
}
.wp-db__ops { display: flex; flex-direction: column; gap: 0; }
.wp-db__op-row {
  display: flex; align-items: center; gap: var(--wp-space-5);
  padding: var(--wp-space-4) 0;
  border-bottom: 1px dashed var(--wp-border);
}
.wp-db__op-row:last-child { border-bottom: none; }
.wp-db__op-info { flex: 1; }
.wp-db__op-name {
  font-size: var(--wp-text-md); font-weight: 500; margin: 0 0 var(--wp-space-1);
  display: inline-flex; align-items: center; gap: var(--wp-space-3);
}
.wp-db__op-desc { color: var(--wp-text-dim); font-size: var(--wp-text-xs); margin: 0; }
.wp-db__error { margin: var(--wp-space-4); }
</style>

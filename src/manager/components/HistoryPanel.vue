<script setup lang="ts">
/**
 * HistoryPanel
 *
 * Centered dialog with a master-detail two-pane layout:
 *   Left (240 px)  — clickable list of saved snapshots (newest first).
 *   Right (1fr)    — what changed from that version to the item as the editor
 *                    has it now (the views the assistant's change cards draw),
 *                    "Restore this version", a part or one option of it, and
 *                    the saved data as JSON behind a button.
 *
 * A kit Modal: click outside or Esc closes, Tab stays inside, focus goes
 * back to the History button.
 */
import { computed, ref, watch } from "vue";
import Button from "@/kit/Button.vue";
import ListRow from "@/kit/ListRow.vue";
import Modal from "@/kit/Modal.vue";
import CodeBlock from "@/kit/CodeBlock.vue";
import RelativeDate from "@/kit/RelativeDate.vue";
import type { ModuleHistoryEntry } from "../api/types";
import { useCardViewContext } from "../composables/card-views/context";
import { onlyPart, takeBackOption, versionSummary, versionViews, type VersionNow } from "../utils/version-diff";
import AiCardView from "./ai/AiCardView.vue";
import AiOptionDiff from "./ai/views/AiOptionDiff.vue";

const props = defineProps<{
  open: boolean;
  entries: ModuleHistoryEntry[];
  /** The item as the editor has it now; without it only the data shows. */
  now?: (() => VersionNow) | undefined;
}>();

const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "restore", entry: ModuleHistoryEntry): void;
  /** One option put back; the window stays open. */
  (e: "take-back", entry: ModuleHistoryEntry): void;
}>();

// Newest first — the sidecar stores oldest-first; reverse for display.
const ordered = computed<ModuleHistoryEntry[]>(() =>
  [...props.entries].reverse(),
);

const selected = ref(0);

// Reset selection whenever the list changes (e.g., new save while panel is open).
watch(ordered, () => {
  selected.value = 0;
});

const currentEntry = computed(() =>
  ordered.value[selected.value] ?? null,
);

const context = useCardViewContext();
/** Per version: what differs now. Worked out only while the window is open. */
const diffs = computed(() => {
  const now = props.open ? props.now?.() : undefined;
  return now ? ordered.value.map((e) => {
    const views = versionViews(e, now, context);
    return { views, summary: versionSummary(views) };
  }) : null;
});
const diff = computed(() => diffs.value?.[selected.value] ?? null);
/** Details and content both differ, so either can go back alone. */
const twoParts = computed(() => {
  const views = diff.value?.views ?? [];
  return views.some((v) => v.kind === "info") && views.some((v) => v.kind !== "info");
});
const showData = ref(false);
const dataShown = computed(() => showData.value || !props.now);

function restorePart(part: "details" | "content"): void {
  if (currentEntry.value && props.now) emit("restore", onlyPart(currentEntry.value, props.now(), part));
}

function takeBack(id: string): void {
  if (currentEntry.value && props.now) emit("take-back", takeBackOption(currentEntry.value, props.now(), id));
}

const TAKE_BACK: Record<string, string> = {
  added: "Take this option out again", removed: "Bring this option back", changed: "Put this option back as it was",
};

function restore(entry: ModuleHistoryEntry): void {
  emit("restore", entry);
}

function itemLabel(idx: number): string {
  return idx === 0 ? "Previous save" : `${idx + 1} saves ago`;
}

function previewJson(entry: ModuleHistoryEntry): string {
  return JSON.stringify(
    {
      name: entry.name,
      description: entry.description ?? "",
      category_id: entry.category_id ?? null,
      tags: entry.tags ?? [],
      payload: entry.payload,
    },
    null,
    2,
  );
}

function snapshotDate(entry: ModuleHistoryEntry): string {
  try {
    return new Date(entry.saved_at).toLocaleString();
  } catch {
    return entry.saved_at;
  }
}

watch(
  () => props.open,
  (next) => {
    if (next) {
      selected.value = 0;
      showData.value = false;
    }
  },
);
</script>

<template>
  <Modal :open="open" size="lg" @update:open="emit('update:open', $event)">
    <template #header="{ titleId }">
      <div>
        <h3 :id="titleId" class="wp-modal__title wp-history-panel__title">Version history</h3>
        <p class="wp-history-panel__sub">
          Last {{ entries.length }} save{{ entries.length === 1 ? "" : "s" }} ·
          older ones go as you save new ones
        </p>
      </div>
    </template>
      <div class="wp-history-panel" data-test="history-panel">
        <!-- Empty state -->
        <div
          v-if="!ordered.length"
          class="wp-history-empty"
          data-test="history-empty"
        >
          <i class="pi pi-history" />
          <p>No previous versions yet.</p>
          <p class="wp-history-empty__hint">Save a change to start tracking history.</p>
        </div>

        <!-- Two-pane body -->
        <div v-else class="wp-history-panel__body">
          <!-- Left: list of snapshots -->
          <div class="wp-history-list" data-test="history-list">
            <ListRow
              v-for="(entry, idx) in ordered"
              :key="`${entry.saved_at}-${idx}`"
              class="wp-history-item"
              :selected="idx === selected"
              :data-test="`history-entry-${idx}`"
              @click="selected = idx"
            >
              <span class="wp-history-item__top">
                <span class="wp-history-item__label">{{ itemLabel(idx) }}</span>
                <span class="wp-history-item__time">
                  <RelativeDate :value="entry.saved_at" />
                </span>
              </span>
              <span v-if="diffs" class="wp-history-item__sum" :data-test="`history-summary-${idx}`">{{ diffs[idx]?.summary || "Same as now" }}</span>
              <span v-else class="wp-history-item__name">{{ entry.name || "(untitled)" }}</span>
            </ListRow>
          </div>

          <!-- Right: preview pane -->
          <div class="wp-history-preview">
            <template v-if="currentEntry">
              <div class="wp-history-preview__head">
                <div>
                  <h4 class="wp-history-preview__name">
                    {{ diff ? "Changed since this version" : currentEntry.name || "Untitled" }}
                  </h4>
                  <div class="wp-history-preview__when">Saved {{ snapshotDate(currentEntry) }}</div>
                </div>
                <Button
                  variant="primary"
                  icon="pi-refresh"
                  :data-test="`history-restore-${selected}`"
                  @click="restore(currentEntry)"
                >Restore this version</Button>
              </div>
              <div v-if="diff" class="wp-history-preview__changes" data-test="history-changes">
                <p v-if="!diff.views.length" class="wp-history-preview__same">Nothing to show: the item reads the same now.</p>
                <template v-for="(v, i) in diff.views" :key="i">
                  <AiOptionDiff v-if="v.kind === 'options'" :view="v" full>
                    <template #row-end="{ row }">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon="pi-undo"
                        :aria-label="TAKE_BACK[row.change]"
                        :hint="TAKE_BACK[row.change]"
                        data-test="history-take-back"
                        @click="takeBack(row.id)"
                      />
                    </template>
                  </AiOptionDiff>
                  <AiCardView v-else :view="v" full />
                </template>
              </div>
              <div v-if="diff" class="wp-history-preview__more">
                <template v-if="twoParts">
                  <Button variant="secondary" size="sm" data-test="history-restore-content" @click="restorePart('content')">Restore only the content</Button>
                  <Button variant="secondary" size="sm" data-test="history-restore-details" @click="restorePart('details')">Restore only the details</Button>
                </template>
                <Button variant="ghost" size="sm" icon="pi-code" :pressed="showData" data-test="history-data" @click="showData = !showData">{{ showData ? "Hide saved data" : "Show saved data" }}</Button>
              </div>
              <CodeBlock
                v-if="dataShown"
                class="wp-history-preview__json"
                :code="previewJson(currentEntry)"
                title="Saved data"
                language="JSON"
                size="sm"
                default-wrap
              />
            </template>
            <div v-else class="wp-dim wp-history-preview__placeholder">
              Select a snapshot to preview.
            </div>
          </div>
        </div>
      </div>
  </Modal>
</template>

<style scoped>
.wp-history-panel {
  /* The two panes run to the dialog's edges. */
  margin: -12px -14px;
  height: min(560px, calc(100vh - 140px));
  display: flex;
  flex-direction: column;
}
.wp-history-panel__sub {
  margin: 2px 0 0;
  font-size: var(--wp-text-sm);
  color: var(--wp-text-muted);
}

/* Two-pane grid body */
.wp-history-panel__body {
  display: grid;
  grid-template-columns: 240px 1fr;
  flex: 1;
  min-height: 0;
}

/* Left column — snapshot list */
.wp-history-list {
  border-right: 1px solid var(--wp-border);
  overflow-y: auto;
  padding: var(--wp-space-4);
  display: flex;
  flex-direction: column;
  gap: var(--wp-space-2);
}

/* A kit ListRow holding two lines: label + time, then the saved name. */
.wp-history-item { padding: var(--wp-space-4) var(--wp-space-5); }
.wp-history-item :deep(.wp-list-row__label) { display: flex; flex-direction: column; }
.wp-history-item__top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: var(--wp-text-xs);
  color: var(--wp-text-muted);
  margin-bottom: var(--wp-space-2);
}
.wp-history-item__label {
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}
.wp-history-item__time {
  font-family: var(--wp-font-mono, ui-monospace, monospace);
}
.wp-history-item__name {
  font-size: var(--wp-text-base);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Right column — preview pane */
.wp-history-preview {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}
.wp-history-preview__head {
  padding: var(--wp-space-6) var(--wp-space-6);
  border-bottom: 1px solid var(--wp-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--wp-space-5);
  flex-shrink: 0;
}
.wp-history-preview__when { font-size: var(--wp-text-sm); color: var(--wp-text-muted); margin-top: 2px; }
.wp-history-preview__changes {
  flex: 1 1 auto; min-height: 80px; overflow-y: auto; display: flex; flex-direction: column;
  gap: var(--wp-space-4); padding: var(--wp-space-5) var(--wp-space-6); font-size: var(--wp-text-base);
}
.wp-history-preview__same { margin: 0; color: var(--wp-text-muted); }
.wp-history-preview__more {
  flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: var(--wp-space-3);
  padding: var(--wp-space-3) var(--wp-space-6); border-top: 1px solid var(--wp-border);
}
.wp-history-preview__more > :last-child { margin-left: auto; }
.wp-history-item__sum::first-letter { text-transform: uppercase; }
.wp-history-item__sum { font-size: var(--wp-text-sm); color: var(--wp-text); overflow-wrap: anywhere; white-space: normal; }
.wp-history-preview__name {
  font-size: var(--wp-text-md);
  font-weight: 600;
  margin: 0;
  color: var(--wp-text);
}
.wp-history-preview__json {
  flex: 1;
  min-height: 0;
  margin: var(--wp-space-5) var(--wp-space-6) var(--wp-space-6);
}
.wp-history-preview__json :deep(.wp-code__pre) { flex: 1; min-height: 0; }
.wp-history-preview__placeholder {
  padding: var(--wp-space-7);
  font-size: var(--wp-text-base);
}

/* Empty state */
.wp-history-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--wp-space-8);
  color: var(--wp-text-muted);
}
.wp-history-empty i {
  font-size: var(--wp-text-3xl);
  color: var(--wp-text-dim);
  margin-bottom: var(--wp-space-5);
}
.wp-history-empty p {
  margin: 0;
  font-size: var(--wp-text-base);
}
.wp-history-empty__hint {
  margin-top: var(--wp-space-2) !important;
  font-size: var(--wp-text-sm);
  color: var(--wp-text-dim);
}
.wp-history-panel__title { margin: 0; font-size: var(--wp-text-md); font-weight: 600; color: var(--wp-text); }
</style>

<script setup lang="ts">
/**
 * Import stand-ins from a saved workflow: pick one of ComfyUI's saved
 * workflows (or drop a .json), and its WP Loop / Toggles / Slider / Seeds /
 * Model Info / Context Injector nodes come back as stand-ins carrying each
 * node's own settings (`POST /wp/api/test/standins/import`). Tick the ones to
 * add; they go into the stack where the user then drags them.
 */
import { computed, ref, watch } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import DropZone from "@/kit/DropZone.vue";
import Modal from "@/kit/Modal.vue";
import Select from "@/kit/Select.vue";
import type { SelectOption } from "@/kit/select-types";
import { api } from "../../api/client";
import type { ImportedStandin, StandinSpec } from "../../api/types";
import { STANDIN_META, normaliseImported } from "../../utils/standins";

const props = defineProps<{
  open: boolean;
  /** Stand-ins the stack can still take. */
  room: number;
  /** The stack already has a Loop (only one fits, at the top). */
  hasLoop: boolean;
}>();
const emit = defineEmits<{
  (e: "update:open", v: boolean): void;
  (e: "add", specs: StandinSpec[]): void;
}>();

const workflows = ref<{ path: string; modified: number }[]>([]);
const chosen = ref("");
const source = ref("");
const nodes = ref<ImportedStandin[]>([]);
const picked = ref<Set<string>>(new Set());
const loading = ref(false);
const error = ref<string | null>(null);

const options = computed<SelectOption[]>(() =>
  workflows.value.map((w) => ({ value: w.path, label: w.path.replace(/\.json$/i, "") })));

watch(() => props.open, async (open) => {
  if (!open) return;
  error.value = null;
  try {
    workflows.value = await api.savedWorkflows();
  } catch {
    workflows.value = [];
  }
}, { immediate: true });

async function load(read: () => Promise<unknown>, name: string): Promise<void> {
  loading.value = true;
  error.value = null;
  nodes.value = [];
  picked.value = new Set();
  try {
    const workflow = await read();
    const res = await api.importStandins(workflow);
    nodes.value = res.nodes;
    source.value = name;
    // Tick what is switched on, a Loop only when the stack has none.
    picked.value = new Set(res.nodes
      .filter((n) => !n.off && !(n.kind === "loop" && props.hasLoop))
      .slice(0, props.room)
      .map((n) => n.node));
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}

async function pickSaved(path: unknown): Promise<void> {
  chosen.value = String(path ?? "");
  if (chosen.value) await load(() => api.savedWorkflow(chosen.value), chosen.value);
}

async function onFiles(files: File[]): Promise<void> {
  const file = files[0];
  if (!file) return;
  chosen.value = "";
  await load(async () => JSON.parse(await file.text()) as unknown, file.name);
}

function toggle(node: string, on: boolean): void {
  const next = new Set(picked.value);
  if (on) next.add(node); else next.delete(node);
  picked.value = next;
}

const loopBlocked = (n: ImportedStandin): boolean => n.kind === "loop" && props.hasLoop;
const tooMany = computed(() => picked.value.size > props.room);

function add(): void {
  const specs = nodes.value
    .filter((n) => picked.value.has(n.node) && !loopBlocked(n))
    .map((n) => normaliseImported(n.spec));
  emit("add", specs);
  emit("update:open", false);
}
</script>

<template>
  <Modal
    :open="open" title="Import stand-ins from a workflow" icon="sign-in" size="lg"
    @update:open="(v: boolean) => emit('update:open', v)"
  >
    <div class="wp-tris" data-test="standin-import">
      <p class="wp-tris__lead">
        Each WP node below keeps all of its settings: values per frame, negatives, words, templates and pads.
        They are added at the end of the stack. Drag each one to the spot its node has in the workflow,
        between the modules that run before and after it.
      </p>
      <div class="wp-tris__source">
        <Select
          :model-value="chosen" :options="options" size="sm"
          :placeholder="workflows.length ? 'A saved workflow…' : 'No saved workflows found'"
          :disabled="!workflows.length" aria-label="Saved workflow" data-test="standin-import-saved"
          @update:model-value="pickSaved"
        />
        <span class="wp-tris__or">or</span>
        <DropZone accept=".json,application/json" label="Drop a workflow .json" hint="or click to choose one" @files="onFiles" />
      </div>

      <Banner v-if="error" tone="danger">{{ error }}</Banner>
      <p v-else-if="loading" class="wp-tris__empty">Reading the workflow…</p>
      <p v-else-if="source && !nodes.length" class="wp-tris__empty">
        {{ source }} has no WP Loop, Toggles, Slider, Seeds, Model Info or Context Injector nodes.
      </p>

      <ul v-if="nodes.length" class="wp-tris__list">
        <li v-for="n in nodes" :key="n.node" class="wp-tris__item" data-test="standin-import-node">
          <Checkbox
            :model-value="picked.has(n.node) && !loopBlocked(n)" :disabled="loopBlocked(n)" size="sm"
            :aria-label="`Add ${n.title}`" @update:model-value="(on: boolean) => toggle(n.node, on)"
          />
          <i :class="['pi', STANDIN_META[n.kind].icon]" aria-hidden="true" />
          <span class="wp-tris__title">{{ n.title }}</span>
          <span class="wp-tris__meta">{{ STANDIN_META[n.kind].label }} #{{ n.node }}</span>
          <span v-if="n.off" class="wp-tris__flag">muted or bypassed there</span>
          <span v-if="loopBlocked(n)" class="wp-tris__flag">the stack has a Loop already</span>
          <span v-for="note in n.notes" :key="note" class="wp-tris__note">{{ note }}</span>
        </li>
      </ul>
    </div>
    <template #footer>
      <span v-if="tooMany" class="wp-tris__note">The stack takes {{ room }} more stand-in{{ room === 1 ? "" : "s" }}.</span>
      <Button variant="ghost" @click="emit('update:open', false)">Cancel</Button>
      <Button :disabled="!picked.size || tooMany" data-test="standin-import-add" @click="add">
        Add {{ picked.size || "" }} stand-in{{ picked.size === 1 ? "" : "s" }}
      </Button>
    </template>
  </Modal>
</template>

<style scoped>
.wp-tris { display: flex; flex-direction: column; gap: var(--wp-space-5); font-size: var(--wp-text-sm); }
.wp-tris__lead { margin: 0; color: var(--wp-text-muted); line-height: var(--wp-line-base); }
.wp-tris__source { display: grid; grid-template-columns: minmax(220px, 1fr) auto minmax(220px, 1fr); align-items: center; gap: var(--wp-space-5); }
.wp-tris__or { color: var(--wp-text-dim); font-size: var(--wp-text-xs); }
.wp-tris__empty { margin: 0; color: var(--wp-text-dim); }
.wp-tris__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--wp-space-2); }
.wp-tris__item {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--wp-space-3);
  padding: var(--wp-space-3) var(--wp-space-4); border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius-sm); background: var(--wp-bg-2);
}
.wp-tris__item .pi { color: var(--wp-text-muted); }
.wp-tris__title { font-weight: var(--wp-weight-medium); }
.wp-tris__meta { color: var(--wp-text-dim); font: var(--wp-text-xs) var(--wp-font-mono); }
.wp-tris__flag { font-size: var(--wp-text-xs); color: var(--wp-warn); }
.wp-tris__note { flex-basis: 100%; padding-left: 28px; font-size: var(--wp-text-xs); color: var(--wp-text-dim); }
</style>

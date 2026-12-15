<script setup lang="ts">
/**
 * Edits one stand-in (a WP node the scenario pretends is wired in where it
 * sits in the stack). A hand-made one edits its shorthand rows; one that
 * carries the node's own settings (`config`, copied from a workflow or
 * written by the AI or an agent) gets a quick edit of what a test usually
 * changes (switches, slider and seed values, Injector sockets, templates and
 * negatives) while every other setting rides along unchanged, shown in full
 * under "All settings".
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import CodeBlock from "@/kit/CodeBlock.vue";
import Disclosure from "@/kit/Disclosure.vue";
import Input from "@/kit/Input.vue";
import Select from "@/kit/Select.vue";
import WpNumber from "@/kit/WpNumber.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import type { SelectOption } from "@/kit/select-types";
import type { StandinSpec } from "../../api/types";
import {
  MAX_FRAMES, STANDIN_META, addInjectorRow, fromConfig, newStandin, patchConfigRow, quickRows,
  setInput, standinName,
} from "../../utils/standins";

const props = defineProps<{
  spec: StandinSpec;
  /** Its place in the stack, for ids and the "runs after" line. */
  index: number;
  /** "Runs after Hair, Mood" / "Runs before every module". */
  where: string;
}>();
const emit = defineEmits<{
  (e: "update:spec", v: StandinSpec): void;
  (e: "close"): void;
}>();

const s = computed(() => props.spec);
const put = (spec: StandinSpec): void => emit("update:spec", spec);
const num = (v: number | null, d = 0): number => (v === null || Number.isNaN(v) ? d : v);
const id = (part: string): string => `wp-tred-${props.index}-${part}`;
const quick = computed(() => quickRows(s.value));
const configJson = computed(() => JSON.stringify(s.value.config ?? {}, null, 2));
const showAll = ref(false);

/** Change top-level fields of the spec (its kind stays). */
function patch(fields: Record<string, unknown>): void {
  put({ ...s.value, ...fields } as StandinSpec);
}

/* Shorthand rows: each kind keeps its rows in its own shape. */
function setRow(r: number, fields: Record<string, unknown>): void {
  const spec = s.value;
  if (!("rows" in spec)) return;
  const rows: object[] = spec.rows.map((row: object, k: number) => (k === r ? { ...row, ...fields } : row));
  patch({ rows });
}
function addRow(): void {
  const spec = s.value;
  if (!("rows" in spec)) return;
  const fresh = newStandin(spec.kind);
  if (!("rows" in fresh)) return;
  put({ ...spec, rows: [...spec.rows, ...fresh.rows] } as StandinSpec);
}
function removeRow(r: number): void {
  const spec = s.value;
  if (!("rows" in spec)) return;
  put({ ...spec, rows: spec.rows.filter((_, k) => k !== r) } as StandinSpec);
}

/* Values keep an ordered list of [name, value] while editing. */
const valueRows = computed<[string, string][]>(() => (s.value.kind === "values" ? Object.entries(s.value.values) : []));
function setValues(rows: [string, string][]): void {
  put({ ...s.value, kind: "values", values: Object.fromEntries(rows) } as StandinSpec);
}
function setValueRow(r: number, name: string | null, value: string | null): void {
  setValues(valueRows.value.map(([n, v], k): [string, string] => (k === r ? [name ?? n, value ?? v] : [n, v])));
}

const seedOptions = computed<SelectOption[]>(() => {
  const spec = s.value;
  if (spec.kind !== "seeds") return [];
  const names = fromConfig(spec) ? quick.value.map((q) => q.name) : spec.rows.map((r) => r.name);
  return [
    { value: "", label: "The run's own seeds" },
    ...names.map((n) => n.trim()).filter(Boolean).map((n) => ({ value: n, label: `Row "${n}"` })),
  ];
});
function setUse(v: unknown): void {
  const spec = s.value;
  if (spec.kind !== "seeds") return;
  const next: StandinSpec = { ...spec };
  if (v) next.use = String(v);
  else delete next.use;
  put(next);
}
</script>

<template>
  <div class="wp-tred" :data-kind="s.kind" data-test="standin-editor">
    <header class="wp-tred__head">
      <i :class="['pi', STANDIN_META[s.kind].icon]" aria-hidden="true" />
      <Input
        :id="id('label')" :model-value="s.label ?? ''" size="sm" class="wp-tred__label"
        :placeholder="STANDIN_META[s.kind].label" aria-label="Stand-in name"
        @update:model-value="(v: string) => patch({ label: v || undefined })"
      />
      <span class="wp-tred__where">{{ STANDIN_META[s.kind].label }} · {{ where }}</span>
      <Button variant="ghost" size="sm" icon="pi-times" :aria-label="`Close ${standinName(s)}`" @click="emit('close')" />
    </header>

    <!-- Loop: frames, seed and frame variable, whatever its source. -->
    <div v-if="s.kind === 'loop'" class="wp-tred__fields">
      <label class="wp-tred__field">
        <span>Frames</span>
        <WpNumber
          :model-value="s.count" :min="1" :max="MAX_FRAMES" size="sm" aria-label="Frames"
          data-test="standin-loop-count"
          @update:model-value="(v) => patch({ count: num(v, 1) })"
        />
      </label>
      <label class="wp-tred__field">
        <span>Loop seed</span>
        <WpNumber
          :model-value="s.seed ?? 0" :min="0" size="sm" aria-label="Loop seed"
          @update:model-value="(v) => patch({ seed: num(v) })"
        />
      </label>
      <label v-if="!fromConfig(s)" class="wp-tred__field">
        <span>Frame number in</span>
        <Input
          :id="id('loopvar')" :model-value="s.var ?? 'iteration'" size="sm"
          placeholder="$iteration" aria-label="Frame number variable"
          @update:model-value="(v: string) => patch({ var: v })"
        />
      </label>
    </div>

    <!-- A node's own settings: quick edit of what a test changes. -->
    <template v-else-if="fromConfig(s)">
      <p v-if="!quick.length && s.kind !== 'injector'" class="wp-tred__note">
        Runs with the node's own settings.
      </p>
      <div class="wp-tred__rows" data-test="standin-quick">
        <div v-if="s.kind === 'injector' && quick.length" class="wp-tred__row wp-tred__cols" aria-hidden="true">
          <span>Variable</span><span class="wp-tred__eq" /><span>What the socket carries</span>
          <span class="wp-tred__wide">Template</span><span class="wp-tred__wide">Negative</span>
        </div>
        <div v-for="q in quick" :key="q.row" class="wp-tred__row" :data-field="q.field">
          <template v-if="q.field === 'input'">
            <Input
              :id="id(`bind-${q.row}`)" :model-value="q.name" size="sm" placeholder="$name"
              aria-label="Variable" data-test="standin-row-var"
              @update:model-value="(v: string) => put(patchConfigRow(s, q.row, { binding: v.replace(/^\$/, '') }))"
            />
            <span aria-hidden="true">=</span>
            <Input
              :id="id(`in-${q.row}`)" :model-value="(s.kind === 'injector' && q.slot ? s.inputs[q.slot] : '') ?? ''"
              size="sm" :placeholder="q.slot ? `what ${q.slot} carries` : 'general row'"
              :disabled="!q.slot" :aria-label="`Socket ${q.slot}`" data-test="standin-input"
              @update:model-value="(v: string) => q.slot && put(setInput(s, q.slot, v))"
            />
            <Input
              :id="id(`tpl-${q.row}`)" :model-value="q.template ?? ''" size="sm" class="wp-tred__wide"
              :placeholder="q.slot ? `template, e.g. a $${q.slot}` : 'template'" aria-label="Template"
              @update:model-value="(v: string) => put(patchConfigRow(s, q.row, { template: v }))"
            />
            <Input
              :id="id(`neg-${q.row}`)" :model-value="q.negative ?? ''" size="sm" class="wp-tred__wide"
              placeholder="negative" aria-label="Negative"
              @update:model-value="(v: string) => put(patchConfigRow(s, q.row, { negative: v }))"
            />
          </template>
          <template v-else>
            <code class="wp-tred__var">{{ s.kind === 'seeds' ? q.name : `$${q.name}` }}</code>
            <WpSwitch
              v-if="q.field === 'on'" size="sm" :model-value="!!q.on"
              :aria-label="q.on ? `Switch off ${q.name}` : `Switch on ${q.name}`" data-test="standin-quick-on"
              @update:model-value="(on: boolean) => put(patchConfigRow(s, q.row, { on }))"
            />
            <WpNumber
              v-else :model-value="q.value ?? 0" :min="q.min" :max="q.max" size="sm"
              :aria-label="`${q.name} value`" data-test="standin-quick-value"
              @update:model-value="(v) => put(patchConfigRow(s, q.row, { value: num(v, q.value ?? 0) }))"
            />
            <span v-if="q.perFrame" class="wp-tred__note" title="Some loop frames have their own value; this is the Base every other frame uses.">
              + values per frame
            </span>
          </template>
        </div>
        <Button v-if="s.kind === 'injector'" variant="ghost" size="sm" icon="pi-plus" @click="put(addInjectorRow(s))">Row</Button>
      </div>
      <label v-if="s.kind === 'seeds'" class="wp-tred__field wp-tred__field--row">
        <span>Stack seed from</span>
        <Select
          :model-value="s.use ?? ''" :options="seedOptions" size="sm" :filterable="false"
          aria-label="Stack seed from" data-test="standin-seed-use" @update:model-value="setUse"
        />
      </label>
      <Disclosure v-model:open="showAll" :label="s.kind === 'injector' ? 'All rows' : 'All settings'">
        <CodeBlock :code="configJson" syntax="json" max-height="260px" />
      </Disclosure>
    </template>

    <div v-else-if="s.kind === 'toggles'" class="wp-tred__rows">
      <div v-for="(r, k) in s.rows" :key="k" class="wp-tred__row">
        <Input
          :id="id(`tg-${k}`)" :model-value="r.var" size="sm" placeholder="$name"
          aria-label="Toggle variable" data-test="standin-row-var"
          @update:model-value="(v: string) => setRow(k, { var: v })"
        />
        <WpSwitch
          size="sm" :model-value="r.on" :aria-label="r.on ? 'Switch off' : 'Switch on'"
          @update:model-value="(on: boolean) => setRow(k, { on })"
        />
        <Button variant="ghost" size="sm" icon="pi-times" aria-label="Remove row" @click="removeRow(k)" />
      </div>
      <Button variant="ghost" size="sm" icon="pi-plus" @click="addRow">Row</Button>
    </div>

    <div v-else-if="s.kind === 'slider' || s.kind === 'slider2d' || s.kind === 'slider3d'" class="wp-tred__rows">
      <div v-for="(r, k) in s.rows" :key="k" class="wp-tred__row">
        <Input
          :id="id(`sl-${k}`)" :model-value="r.var" size="sm" placeholder="$name"
          aria-label="Slider variable" data-test="standin-row-var"
          @update:model-value="(v: string) => setRow(k, { var: v })"
        />
        <WpNumber
          :model-value="r.value" size="sm" aria-label="Slider value" data-test="standin-slider-value"
          @update:model-value="(v) => setRow(k, { value: num(v) })"
        />
        <Button variant="ghost" size="sm" icon="pi-times" aria-label="Remove row" @click="removeRow(k)" />
      </div>
      <Button variant="ghost" size="sm" icon="pi-plus" @click="addRow">Row</Button>
    </div>

    <div v-else-if="s.kind === 'seeds'" class="wp-tred__rows">
      <div v-for="(r, k) in s.rows" :key="k" class="wp-tred__row">
        <Input
          :id="id(`sd-${k}`)" :model-value="r.name" size="sm" placeholder="row name"
          aria-label="Seed row name" data-test="standin-row-var"
          @update:model-value="(v: string) => setRow(k, { name: v })"
        />
        <WpNumber
          :model-value="r.seed" :min="0" size="sm" aria-label="Seed"
          @update:model-value="(v) => setRow(k, { seed: num(v) })"
        />
        <Button variant="ghost" size="sm" icon="pi-times" aria-label="Remove row" @click="removeRow(k)" />
      </div>
      <div class="wp-tred__row">
        <Button variant="ghost" size="sm" icon="pi-plus" @click="addRow">Row</Button>
        <label class="wp-tred__field wp-tred__field--row">
          <span>Stack seed from</span>
          <Select
            :model-value="s.use ?? ''" :options="seedOptions" size="sm" :filterable="false"
            aria-label="Stack seed from" data-test="standin-seed-use" @update:model-value="setUse"
          />
        </label>
      </div>
    </div>

    <div v-else-if="s.kind === 'model'" class="wp-tred__fields">
      <label class="wp-tred__field">
        <span>$model_family</span>
        <Input
          :id="id('mf')" :model-value="s.family" size="sm" placeholder="sdxl"
          aria-label="Model family" @update:model-value="(v: string) => patch({ family: v })"
        />
      </label>
      <label class="wp-tred__field">
        <span>$model_variant</span>
        <Input
          :id="id('mv')" :model-value="s.variant" size="sm" placeholder="illustrious"
          aria-label="Model variant" @update:model-value="(v: string) => patch({ variant: v })"
        />
      </label>
      <label class="wp-tred__field">
        <span>$model_name</span>
        <Input
          :id="id('mn')" :model-value="s.name" size="sm" placeholder="model.safetensors"
          aria-label="Model file name" @update:model-value="(v: string) => patch({ name: v })"
        />
      </label>
    </div>

    <div v-else-if="s.kind === 'values'" class="wp-tred__rows">
      <div v-for="([n, v], k) in valueRows" :key="k" class="wp-tred__row">
        <Input
          :id="id(`vn-${k}`)" :model-value="n" size="sm" placeholder="$name"
          aria-label="Variable name" data-test="standin-row-var"
          @update:model-value="(x: string) => setValueRow(k, x, null)"
        />
        <span aria-hidden="true">=</span>
        <Input
          :id="id(`vv-${k}`)" :model-value="v" size="sm" placeholder="value"
          aria-label="Value" @update:model-value="(x: string) => setValueRow(k, null, x)"
        />
        <Button
          variant="ghost" size="sm" icon="pi-times" aria-label="Remove row"
          @click="setValues(valueRows.filter((_, j) => j !== k))"
        />
      </div>
      <Button
        variant="ghost" size="sm" icon="pi-plus"
        :disabled="valueRows.some(([n]) => !n.trim())"
        @click="setValues([...valueRows, ['', '']])"
      >Row</Button>
    </div>
  </div>
</template>

<style scoped>
.wp-tred {
  display: flex; flex-direction: column; gap: var(--wp-space-4);
  padding: var(--wp-space-5) var(--wp-space-6); border-top: 1px solid var(--wp-border);
  background: var(--wp-bg-1); font-size: var(--wp-text-sm);
}
.wp-tred__head { display: flex; align-items: center; gap: var(--wp-space-4); }
.wp-tred__head .pi { color: var(--wp-text-muted); }
.wp-tred__label :deep(.wp-input), .wp-tred__label { width: 220px; font-weight: var(--wp-weight-medium); }
.wp-tred__where { flex: 1; color: var(--wp-text-dim); font-size: var(--wp-text-xs); }
.wp-tred__note { margin: 0; color: var(--wp-text-dim); font-size: var(--wp-text-xs); white-space: nowrap; }
.wp-tred__fields { display: flex; flex-wrap: wrap; gap: var(--wp-space-5); }
.wp-tred__field { display: flex; flex-direction: column; gap: var(--wp-space-1); }
.wp-tred__field > span { font-size: var(--wp-text-xs); color: var(--wp-text-muted); font-family: var(--wp-font-mono); white-space: nowrap; }
.wp-tred__field--row { flex-direction: row; align-items: center; gap: var(--wp-space-3); }
.wp-tred__rows { display: flex; flex-direction: column; gap: var(--wp-space-2); align-items: flex-start; }
.wp-tred__row { display: flex; align-items: center; gap: var(--wp-space-3); }
.wp-tred__row :deep(.wp-input) { width: 150px; font-family: var(--wp-font-mono); }
.wp-tred__row .wp-tred__wide :deep(.wp-input), .wp-tred__row .wp-tred__wide { width: 220px; }
.wp-tred__fields :deep(.wp-input) { width: 160px; font-family: var(--wp-font-mono); }
.wp-tred__cols > span { width: 150px; font-size: var(--wp-text-xs); color: var(--wp-text-muted); }
.wp-tred__cols > .wp-tred__eq { width: 8px; }
.wp-tred__cols > .wp-tred__wide { width: 220px; }
.wp-tred__var { min-width: 140px; color: var(--wp-accent-text); font: var(--wp-text-sm) var(--wp-font-mono); }
</style>

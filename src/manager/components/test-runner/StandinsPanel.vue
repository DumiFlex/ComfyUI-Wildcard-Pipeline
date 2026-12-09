<script setup lang="ts">
/**
 * Stand-ins: WP nodes the scenario pretends sit upstream of the stack. The
 * server runs the real nodes (a Context Loop makes frames, Toggles / Slider /
 * Model Info / Values write `$vars`, Seeds can give the stack its seed), so
 * the run sees what the canvas would pass in. Pins are the one-value
 * shorthand; this is the rest.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import Input from "@/kit/Input.vue";
import Select from "@/kit/Select.vue";
import WpNumber from "@/kit/WpNumber.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import DropdownMenu from "@/kit/DropdownMenu.vue";
import type { ContextMenuEntry } from "@/kit/ContextMenu.vue";
import type { SelectOption } from "@/kit/select-types";
import type { StandinSpec } from "../../api/types";
import {
  MAX_FRAMES, MAX_STANDINS, MENU_KINDS, STANDIN_META, addStandin, fromConfig, newStandin,
} from "../../utils/standins";

const props = defineProps<{ standins: StandinSpec[] }>();
const emit = defineEmits<{ (e: "update:standins", v: StandinSpec[]): void }>();

const hasLoop = computed(() => props.standins.some((s) => s.kind === "loop"));
const full = computed(() => props.standins.length >= MAX_STANDINS);

const menu = computed<ContextMenuEntry[]>(() => MENU_KINDS.map((kind) => ({
  label: STANDIN_META[kind].label,
  icon: STANDIN_META[kind].icon,
  subtitle: kind === "loop" && hasLoop.value ? "Already added (one Loop per run)" : STANDIN_META[kind].hint,
  disabled: kind === "loop" && hasLoop.value,
  onSelect: () => emit("update:standins", addStandin(props.standins, newStandin(kind))),
})));

function put(i: number, spec: StandinSpec): void {
  emit("update:standins", props.standins.map((s, k) => (k === i ? spec : s)));
}
function removeAt(i: number): void {
  emit("update:standins", props.standins.filter((_, k) => k !== i));
}

/* Row edits: each kind keeps its rows in its own shape. */
function setRow<T extends object>(i: number, rows: T[], r: number, patch: Partial<T>): void {
  const spec = props.standins[i];
  if (!spec) return;
  put(i, { ...spec, rows: rows.map((row, k) => (k === r ? { ...row, ...patch } : row)) } as StandinSpec);
}
function addRow(i: number): void {
  const spec = props.standins[i];
  if (!spec || !("rows" in spec)) return;
  const fresh = newStandin(spec.kind);
  if (!("rows" in fresh)) return;
  put(i, { ...spec, rows: [...spec.rows, ...fresh.rows] } as StandinSpec);
}
function removeRow(i: number, r: number): void {
  const spec = props.standins[i];
  if (!spec || !("rows" in spec)) return;
  put(i, { ...spec, rows: spec.rows.filter((_, k) => k !== r) } as StandinSpec);
}

/* Values keep an ordered list of [name, value] while editing. */
function valueRows(spec: StandinSpec): [string, string][] {
  return spec.kind === "values" ? Object.entries(spec.values) : [];
}
function setValues(i: number, rows: [string, string][]): void {
  put(i, { kind: "values", values: Object.fromEntries(rows) });
}
function setValueRow(i: number, r: number, name: string | null, value: string | null): void {
  const rows = valueRows(props.standins[i] as StandinSpec).map(([n, v], k): [string, string] =>
    k === r ? [name ?? n, value ?? v] : [n, v]);
  setValues(i, rows);
}

function seedOptions(spec: StandinSpec): SelectOption[] {
  const rows = spec.kind === "seeds" ? spec.rows.filter((r) => r.name.trim()) : [];
  return [
    { value: "", label: "The run's own seeds" },
    ...rows.map((r) => ({ value: r.name.trim(), label: `Row "${r.name.trim()}"` })),
  ];
}

const num = (v: number | null, d = 0): number => (v === null || Number.isNaN(v) ? d : v);
</script>

<template>
  <div class="wp-trst" data-test="standins">
    <div class="wp-trst__bar">
      <span class="wp-trst__label">Stand-ins</span>
      <span v-if="!standins.length" class="wp-trst__hint">
        Pretend a node sits upstream: a Context Loop, Toggles, a Slider, Seeds, Model Info.
      </span>
      <DropdownMenu :items="menu" label="Add stand-in">
        <template #trigger="{ props: trigger }">
          <Button
            v-bind="trigger"
            variant="ghost"
            size="sm"
            icon="pi-plus"
            :disabled="full"
            :hint="full ? `At most ${MAX_STANDINS} stand-ins` : undefined"
            data-test="standin-add"
          >Add stand-in</Button>
        </template>
      </DropdownMenu>
    </div>

    <ol v-if="standins.length" class="wp-trst__list">
      <li
        v-for="(s, i) in standins"
        :key="i"
        class="wp-trst__item"
        :data-kind="s.kind"
        data-test="standin"
      >
        <div class="wp-trst__head">
          <i :class="['pi', STANDIN_META[s.kind].icon]" aria-hidden="true" />
          <span class="wp-trst__name">{{ STANDIN_META[s.kind].label }}</span>
          <span v-if="s.kind === 'loop' && i === 0" class="wp-trst__note">runs first</span>
          <Button
            variant="ghost"
            size="sm"
            icon="pi-times"
            class="wp-trst__x"
            :aria-label="`Remove ${STANDIN_META[s.kind].label}`"
            data-test="standin-remove"
            @click="removeAt(i)"
          />
        </div>

        <p v-if="fromConfig(s)" class="wp-trst__config" data-test="standin-config">
          Set up from the node's own settings (the AI or an agent wrote them). Remove it to set one up by hand.
        </p>

        <div v-else-if="s.kind === 'loop'" class="wp-trst__fields">
          <label class="wp-trst__field">
            <span>Frames</span>
            <WpNumber
              :model-value="s.count" :min="1" :max="MAX_FRAMES" size="sm" aria-label="Frames"
              data-test="standin-loop-count"
              @update:model-value="(v) => put(i, { ...s, count: num(v, 1) })"
            />
          </label>
          <label class="wp-trst__field">
            <span>Loop seed</span>
            <WpNumber
              :model-value="s.seed ?? 0" :min="0" size="sm" aria-label="Loop seed"
              @update:model-value="(v) => put(i, { ...s, seed: num(v) })"
            />
          </label>
          <label class="wp-trst__field">
            <span>Frame number in</span>
            <Input
              :id="`wp-trst-loopvar-${i}`" :model-value="s.var ?? 'iteration'" size="sm"
              placeholder="$iteration" aria-label="Frame number variable"
              @update:model-value="(v: string) => put(i, { ...s, var: v })"
            />
          </label>
        </div>

        <div v-else-if="s.kind === 'toggles'" class="wp-trst__rows">
          <div v-for="(r, k) in s.rows" :key="k" class="wp-trst__row">
            <Input
              :id="`wp-trst-tg-${i}-${k}`" :model-value="r.var" size="sm" placeholder="$name"
              aria-label="Toggle variable" data-test="standin-row-var"
              @update:model-value="(v: string) => setRow(i, s.rows, k, { var: v })"
            />
            <WpSwitch
              size="sm" :model-value="r.on" :aria-label="r.on ? 'Switch off' : 'Switch on'"
              @update:model-value="(on: boolean) => setRow(i, s.rows, k, { on })"
            />
            <Button variant="ghost" size="sm" icon="pi-times" aria-label="Remove row" @click="removeRow(i, k)" />
          </div>
          <Button variant="ghost" size="sm" icon="pi-plus" @click="addRow(i)">Row</Button>
        </div>

        <div v-else-if="s.kind === 'slider' || s.kind === 'slider2d' || s.kind === 'slider3d'" class="wp-trst__rows">
          <div v-for="(r, k) in s.rows" :key="k" class="wp-trst__row">
            <Input
              :id="`wp-trst-sl-${i}-${k}`" :model-value="r.var" size="sm" placeholder="$name"
              aria-label="Slider variable" data-test="standin-row-var"
              @update:model-value="(v: string) => setRow(i, s.rows, k, { var: v })"
            />
            <WpNumber
              :model-value="r.value" size="sm" aria-label="Slider value" data-test="standin-slider-value"
              @update:model-value="(v) => setRow(i, s.rows, k, { value: num(v) })"
            />
            <Button variant="ghost" size="sm" icon="pi-times" aria-label="Remove row" @click="removeRow(i, k)" />
          </div>
          <Button variant="ghost" size="sm" icon="pi-plus" @click="addRow(i)">Row</Button>
        </div>

        <div v-else-if="s.kind === 'seeds'" class="wp-trst__rows">
          <div v-for="(r, k) in s.rows" :key="k" class="wp-trst__row">
            <Input
              :id="`wp-trst-sd-${i}-${k}`" :model-value="r.name" size="sm" placeholder="row name"
              aria-label="Seed row name" data-test="standin-row-var"
              @update:model-value="(v: string) => setRow(i, s.rows, k, { name: v })"
            />
            <WpNumber
              :model-value="r.seed" :min="0" size="sm" aria-label="Seed"
              @update:model-value="(v) => setRow(i, s.rows, k, { seed: num(v) })"
            />
            <Button variant="ghost" size="sm" icon="pi-times" aria-label="Remove row" @click="removeRow(i, k)" />
          </div>
          <div class="wp-trst__row">
            <Button variant="ghost" size="sm" icon="pi-plus" @click="addRow(i)">Row</Button>
            <label class="wp-trst__field wp-trst__field--grow">
              <span>Stack seed from</span>
              <Select
                :model-value="s.use ?? ''" :options="seedOptions(s)" size="sm" :filterable="false"
                aria-label="Stack seed from" data-test="standin-seed-use"
                @update:model-value="(v) => put(i, { ...s, use: v ? String(v) : undefined } as StandinSpec)"
              />
            </label>
          </div>
        </div>

        <div v-else-if="s.kind === 'model'" class="wp-trst__fields">
          <label class="wp-trst__field">
            <span>$model_family</span>
            <Input
              :id="`wp-trst-mf-${i}`" :model-value="s.family" size="sm" placeholder="sdxl"
              aria-label="Model family" @update:model-value="(v: string) => put(i, { ...s, family: v })"
            />
          </label>
          <label class="wp-trst__field">
            <span>$model_variant</span>
            <Input
              :id="`wp-trst-mv-${i}`" :model-value="s.variant" size="sm" placeholder="illustrious"
              aria-label="Model variant" @update:model-value="(v: string) => put(i, { ...s, variant: v })"
            />
          </label>
          <label class="wp-trst__field">
            <span>$model_name</span>
            <Input
              :id="`wp-trst-mn-${i}`" :model-value="s.name" size="sm" placeholder="model.safetensors"
              aria-label="Model file name" @update:model-value="(v: string) => put(i, { ...s, name: v })"
            />
          </label>
        </div>

        <div v-else-if="s.kind === 'values'" class="wp-trst__rows">
          <div v-for="([n, v], k) in valueRows(s)" :key="k" class="wp-trst__row">
            <Input
              :id="`wp-trst-vn-${i}-${k}`" :model-value="n" size="sm" placeholder="$name"
              aria-label="Variable name" data-test="standin-row-var"
              @update:model-value="(x: string) => setValueRow(i, k, x, null)"
            />
            <span aria-hidden="true">=</span>
            <Input
              :id="`wp-trst-vv-${i}-${k}`" :model-value="v" size="sm" placeholder="value"
              aria-label="Value" @update:model-value="(x: string) => setValueRow(i, k, null, x)"
            />
            <Button
              variant="ghost" size="sm" icon="pi-times" aria-label="Remove row"
              @click="setValues(i, valueRows(s).filter((_, j) => j !== k))"
            />
          </div>
          <Button
            variant="ghost" size="sm" icon="pi-plus"
            :disabled="valueRows(s).some(([n]) => !n.trim())"
            @click="setValues(i, [...valueRows(s), ['', '']])"
          >Row</Button>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.wp-trst {
  display: flex; flex-direction: column; gap: var(--wp-space-3);
  padding: var(--wp-space-4) var(--wp-space-6); border-top: 1px solid var(--wp-border);
  background: var(--wp-bg-1); font-size: var(--wp-text-sm);
  border-radius: 0 0 var(--wp-radius) var(--wp-radius);
}
.wp-trst__bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--wp-space-4); }
.wp-trst__label {
  font-size: var(--wp-text-xs); font-weight: var(--wp-weight-semibold);
  letter-spacing: .08em; text-transform: uppercase; color: var(--wp-text-muted);
}
.wp-trst__hint { color: var(--wp-text-dim); font-size: var(--wp-text-xs); }
.wp-trst__list {
  list-style: none; margin: 0; padding: 0;
  display: flex; flex-wrap: wrap; gap: var(--wp-space-4); align-items: flex-start;
}
.wp-trst__item {
  display: flex; flex-direction: column; gap: var(--wp-space-3); min-width: 260px;
  background: var(--wp-bg-3); border: 1px solid var(--wp-border); border-radius: var(--wp-radius);
  padding: var(--wp-space-3) var(--wp-space-4) var(--wp-space-4);
}
.wp-trst__head { display: flex; align-items: center; gap: var(--wp-space-3); }
.wp-trst__head .pi { color: var(--wp-accent-text); font-size: var(--wp-text-sm); }
.wp-trst__name { font-weight: var(--wp-weight-medium); flex: 1; }
.wp-trst__note { font-size: var(--wp-text-xs); color: var(--wp-text-dim); }
.wp-trst__x.wp-btn { width: 20px; height: 20px; min-width: 0; padding: 0; color: var(--wp-text-dim); }
.wp-trst__config { margin: 0; max-width: 320px; color: var(--wp-text-dim); font-size: var(--wp-text-xs); }
.wp-trst__fields { display: flex; flex-wrap: wrap; gap: var(--wp-space-4); }
.wp-trst__field { display: flex; flex-direction: column; gap: var(--wp-space-1); }
.wp-trst__field > span { font-size: var(--wp-text-xs); color: var(--wp-text-muted); font-family: var(--wp-font-mono); }
.wp-trst__field--grow { flex: 1; flex-direction: row; align-items: center; gap: var(--wp-space-3); }
.wp-trst__field--grow > span { white-space: nowrap; }
.wp-trst__rows { display: flex; flex-direction: column; gap: var(--wp-space-2); }
.wp-trst__row { display: flex; align-items: center; gap: var(--wp-space-3); }
.wp-trst__row :deep(.wp-input) { width: 140px; font-family: var(--wp-font-mono); }
.wp-trst__fields :deep(.wp-input) { width: 150px; font-family: var(--wp-font-mono); }
</style>

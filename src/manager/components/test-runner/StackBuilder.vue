<script setup lang="ts">
/**
 * The scenario's stack: library modules and bundles that run top to bottom
 * (left to right here) like a Context node, node stand-ins (a Loop, Toggles,
 * a Slider, an Injector …) that run where they sit, as if wired between two
 * Contexts, plus pinned `$var` values that stand in for whatever an upstream
 * node would pass in.
 *
 * A stand-in card opens its editor under the cards; a module card opens the
 * inspector. A Loop stays first (it has no context input).
 *
 * Each card can be switched off, removed, or dragged to a new place
 * (Alt + arrow keys move a focused card). Clicking a card (or Enter on a
 * focused one) opens its inspector.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import Input from "@/kit/Input.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import Popover from "@/kit/Popover.vue";
import DropdownMenu from "@/kit/DropdownMenu.vue";
import type { ContextMenuEntry } from "@/kit/ContextMenu.vue";
import ModulePicker from "./ModulePicker.vue";
import StandinEditor from "./StandinEditor.vue";
import ImportStandinsModal from "./ImportStandinsModal.vue";
import { KIND_META } from "./kinds";
import type { BundleRow, ModuleRow, ScenarioStackItem, StandinSpec } from "../../api/types";
import type { StackItemView } from "../../utils/scenario";
import {
  MAX_STANDINS, MENU_KINDS, STANDIN_META, addStandin, canMove, isStandinItem, newStandin,
} from "../../utils/standins";

const props = defineProps<{
  stack: ScenarioStackItem[];
  views: StackItemView[];
  /** Per item, the `$vars` it reads that nothing earlier in the stack sets. */
  unset: string[][];
  pins: Record<string, string>;
  modules: ModuleRow[];
  bundles: BundleRow[];
  /** The card whose inspector is open. */
  inspecting?: number | null;
}>();

const emit = defineEmits<{
  (e: "update:stack", v: ScenarioStackItem[]): void;
  (e: "update:pins", v: Record<string, string>): void;
  (e: "inspect", index: number): void;
}>();

/* ------------------------------ stand-ins ------------------------------ */

/** The stand-in whose editor is open, by stack index. */
const editing = ref<number | null>(null);
const importOpen = ref(false);
const standinCount = computed(() => props.stack.filter(isStandinItem).length);
const hasLoop = computed(() => {
  const first = props.stack[0];
  return !!first && isStandinItem(first) && first.standin.kind === "loop";
});
const standinFull = computed(() => standinCount.value >= MAX_STANDINS);

function addStandinItem(spec: StandinSpec): void {
  const next = addStandin(props.stack, spec);
  if (next === props.stack) return;
  emit("update:stack", next);
  editing.value = spec.kind === "loop" ? 0 : next.length - 1;
}

const standinMenu = computed<ContextMenuEntry[]>(() => [
  ...MENU_KINDS.map((kind): ContextMenuEntry => ({
    label: STANDIN_META[kind].label,
    icon: STANDIN_META[kind].icon,
    subtitle: kind === "loop" && hasLoop.value ? "Already added (one Loop per run)" : STANDIN_META[kind].hint,
    disabled: kind === "loop" && hasLoop.value,
    onSelect: () => addStandinItem(newStandin(kind)),
  })),
  { section: "From a workflow" },
  {
    label: "Import from a workflow…",
    icon: "pi-file-import",
    subtitle: "Copy its Toggles, Sliders, Injectors … with every setting",
    onSelect: () => { importOpen.value = true; },
  },
]);

function addImported(specs: StandinSpec[]): void {
  let next = props.stack;
  for (const spec of specs) next = addStandin(next, spec);
  if (next !== props.stack) emit("update:stack", next);
}

const editingSpec = computed(() => {
  const i = editing.value;
  const item = i === null ? undefined : props.stack[i];
  return item && isStandinItem(item) ? item.standin : null;
});

function setSpec(spec: StandinSpec): void {
  const i = editing.value;
  if (i === null) return;
  emit("update:stack", props.stack.map((it, k) => (k === i && isStandinItem(it) ? { ...it, standin: spec } : it)));
}

/** "Runs after Hair, Mood" for the open stand-in. */
const editingWhere = computed(() => {
  const i = editing.value ?? 0;
  const before = props.views.slice(0, i).filter((v) => v.kind !== "standin" && v.enabled).map((v) => v.name);
  if (!before.length) return "runs before every module";
  const shown = before.length > 3 ? `${before.slice(-3).join(", ")} and ${before.length - 3} more` : before.join(", ");
  return `runs after ${shown}`;
});

function standinIcon(i: number): string {
  const item = props.stack[i];
  return item && isStandinItem(item) ? STANDIN_META[item.standin.kind].icon : "";
}
function standinKindLabel(i: number): string {
  const item = props.stack[i];
  return item && isStandinItem(item) ? STANDIN_META[item.standin.kind].label : "";
}

function openCard(i: number): void {
  const item = props.stack[i];
  if (item && isStandinItem(item)) {
    editing.value = editing.value === i ? null : i;
    return;
  }
  emit("inspect", i);
}

const pickerOpen = ref(false);

function add(item: ScenarioStackItem): void {
  emit("update:stack", [...props.stack, item]);
  pickerOpen.value = false;
}

function moveTo(from: number, to: number): void {
  if (!canMove(props.stack, from, to)) return;
  const next = [...props.stack];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  emit("update:stack", next);
  // The open editor follows its stand-in.
  const e = editing.value;
  if (e === from) editing.value = to;
  else if (e !== null && from < e && to >= e) editing.value = e - 1;
  else if (e !== null && from > e && to <= e) editing.value = e + 1;
}

function onCardKey(e: KeyboardEvent, i: number): void {
  if (e.key === "Enter" && e.target === e.currentTarget) { e.preventDefault(); openCard(i); return; }
  if (!e.altKey) return;
  if (e.key === "ArrowLeft") { e.preventDefault(); moveTo(i, i - 1); }
  else if (e.key === "ArrowRight") { e.preventDefault(); moveTo(i, i + 1); }
}

/* Drag to reorder: the card being dragged and the slot it would land in. */
const dragFrom = ref<number | null>(null);
const dragOver = ref<number | null>(null);

function onDragStart(e: DragEvent, i: number): void {
  dragFrom.value = i;
  e.dataTransfer?.setData("text/plain", String(i));
  if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
}
function onDrop(i: number): void {
  if (dragFrom.value !== null) moveTo(dragFrom.value, i);
  dragFrom.value = null;
  dragOver.value = null;
}
function onDragEnd(): void {
  dragFrom.value = null;
  dragOver.value = null;
}

function setEnabled(i: number, on: boolean): void {
  // "On" is the default, so drop the key rather than store `enabled: true`:
  // switching a card off and on again leaves the scenario unchanged.
  const next = props.stack.map((it, k) => {
    if (k !== i) return it;
    const { enabled: _was, ...rest } = it;
    return on ? rest : { ...rest, enabled: false };
  });
  emit("update:stack", next);
}

function removeAt(i: number): void {
  emit("update:stack", props.stack.filter((_, k) => k !== i));
  const e = editing.value;
  if (e === i) editing.value = null;
  else if (e !== null && e > i) editing.value = e - 1;
}

/* ---------------------------- pins ---------------------------- */

const pinName = ref("");
const pinValue = ref("");
const pinFormOpen = ref(false);
const pinEntries = computed(() => Object.entries(props.pins));
const pinNameValid = computed(() => /^\$?[A-Za-z_][A-Za-z0-9_]*$/.test(pinName.value.trim()));

function addPin(): void {
  if (!pinNameValid.value) return;
  const name = pinName.value.trim().replace(/^\$/, "");
  emit("update:pins", { ...props.pins, [name]: pinValue.value });
  pinName.value = "";
  pinValue.value = "";
  pinFormOpen.value = false;
}

function removePin(name: string): void {
  const next = { ...props.pins };
  delete next[name];
  emit("update:pins", next);
}
</script>

<template>
  <section class="wp-trs" aria-label="Stack" data-test="stack-builder">
    <header class="wp-trs__head">
      <h3>Stack</h3>
      <span class="wp-trs__sub">runs left to right, like the modules on a Context node · a stand-in runs where it sits · drag to reorder</span>
    </header>

    <ol class="wp-trs__cards">
      <li
        v-for="(v, i) in views"
        :key="`${i}:${v.id}`"
        class="wp-trs__card"
        :style="{ '--kc': KIND_META[v.kind].color }"
        :data-off="v.enabled ? 'false' : 'true'"
        :data-missing="v.missing ? 'true' : 'false'"
        :data-dragging="dragFrom === i ? 'true' : 'false'"
        :data-drop="dragOver === i && dragFrom !== i ? 'true' : 'false'"
        :data-active="(v.kind === 'standin' ? editing === i : inspecting === i) ? 'true' : 'false'"
        :data-standin="v.kind === 'standin' ? 'true' : 'false'"
        :aria-label="`${i + 1}. ${KIND_META[v.kind].label} ${v.name}`"
        :title="v.kind === 'standin' ? 'Click to edit. Drag it between the modules it runs after and before, or Alt + arrow keys' : 'Click to inspect. Drag to reorder, or Alt + arrow keys'"
        tabindex="0"
        :draggable="!(v.kind === 'standin' && i === 0 && hasLoop)"
        data-test="stack-card"
        @dragstart="onDragStart($event, i)"
        @dragover.prevent="dragOver = i"
        @dragleave="dragOver = dragOver === i ? null : dragOver"
        @drop.prevent="onDrop(i)"
        @dragend="onDragEnd"
        @keydown="onCardKey($event, i)"
        @click="openCard(i)"
      >
        <div class="wp-trs__top">
          <span class="wp-trs__step">{{ i + 1 }}</span>
          <span class="wp-trs__kind">
            <template v-if="standinIcon(i)"><i :class="['pi', standinIcon(i)]" aria-hidden="true" /> {{ standinKindLabel(i) }}</template>
            <template v-else>{{ KIND_META[v.kind].label }}</template>
          </span>
          <WpSwitch
            class="wp-trs__switch"
            size="sm"
            :model-value="v.enabled"
            :aria-label="v.enabled ? `Switch off ${v.name}` : `Switch on ${v.name}`"
            data-test="stack-toggle"
            @click.stop
            @update:model-value="(on: boolean) => setEnabled(i, on)"
          />
        </div>
        <span class="wp-trs__name">{{ v.name }}</span>
        <span class="wp-trs__detail">{{ v.missing ? "deleted from the library" : v.enabled ? v.detail : "switched off" }}</span>
        <span
          v-if="unset[i]?.length"
          class="wp-trs__unset"
          :title="`Nothing earlier in the stack sets ${unset[i].map((n) => '$' + n).join(', ')}, so it reads as empty. Add the module that writes it, or pin a value.`"
          data-test="stack-unset"
        >reads {{ unset[i].map((n) => "$" + n).join(", ") }}, not set earlier</span>
        <span
          v-else-if="v.fixedText && v.enabled"
          class="wp-trs__unset"
          title="The template is plain text with no $variables, @{references} or {a|b} choices, so it writes the same value on every run."
          data-test="stack-fixed"
        >template reads nothing, same text every run</span>
        <Button
          variant="ghost"
          size="sm"
          icon="pi-times"
          class="wp-trs__remove"
          :aria-label="`Remove ${v.name}`"
          title="Remove"
          data-test="stack-remove"
          @click.stop="removeAt(i)"
        />
      </li>
      <li class="wp-trs__add-wrap wp-trs__add-wrap--stack">
        <Popover v-model:open="pickerOpen" label="Add to stack">
          <template #trigger="{ props: triggerProps }">
            <Button
              v-bind="triggerProps"
              variant="add"
              icon="pi-plus"
              class="wp-trs__add"
              data-test="stack-add"
            >Add module or bundle</Button>
          </template>
          <ModulePicker
            :modules="modules"
            :bundles="bundles"
            @pick="add"
          />
        </Popover>
        <DropdownMenu :items="standinMenu" label="Add stand-in">
          <template #trigger="{ props: trigger }">
            <Button
              v-bind="trigger"
              variant="add"
              icon="pi-share-alt"
              class="wp-trs__add wp-trs__add--standin"
              :disabled="standinFull"
              :hint="standinFull ? `At most ${MAX_STANDINS} stand-ins` : 'A WP node that runs where it sits in the stack'"
              data-test="standin-add"
            >Add stand-in</Button>
          </template>
        </DropdownMenu>
      </li>
    </ol>

    <StandinEditor
      v-if="editingSpec && editing !== null"
      :spec="editingSpec"
      :index="editing"
      :where="editingWhere"
      @update:spec="setSpec"
      @close="editing = null"
    />
    <ImportStandinsModal
      v-model:open="importOpen"
      :room="MAX_STANDINS - standinCount"
      :has-loop="hasLoop"
      @add="addImported"
    />

    <div class="wp-trs__pins" data-test="pins">
      <span class="wp-trs__pins-label">Pinned values</span>
      <span v-for="[name, value] in pinEntries" :key="name" class="wp-trs__pin" data-test="pin">
        <code>${{ name }}</code> = <span class="wp-trs__pin-val">"{{ value }}"</span>
        <Button variant="ghost" size="sm" icon="pi-times" class="wp-trs__pin-x" :aria-label="`Remove pin $${name}`" @click="removePin(name)" />
      </span>
      <span v-if="!pinEntries.length && !pinFormOpen" class="wp-trs__pins-hint">
        Stand in for a value an upstream node would pass in, e.g. <code>$subject</code>.
      </span>
      <form v-if="pinFormOpen" class="wp-trs__pin-form" @submit.prevent="addPin">
        <Input id="wp-tr-pin-name" v-model="pinName" size="sm" placeholder="$name" aria-label="Variable name" data-test="pin-name" />
        <span>=</span>
        <Input id="wp-tr-pin-value" v-model="pinValue" size="sm" placeholder="value" aria-label="Pinned value" data-test="pin-value" />
        <Button size="sm" type="submit" :disabled="!pinNameValid" data-test="pin-add">Pin</Button>
        <Button size="sm" variant="ghost" @click="pinFormOpen = false">Cancel</Button>
      </form>
      <Button v-else variant="ghost" size="sm" icon="pi-plus" data-test="pin-open" @click="pinFormOpen = true">Pin a value</Button>
    </div>

  </section>
</template>

<style scoped>
.wp-trs {
  background: var(--wp-bg-2); border: 1px solid var(--wp-border); border-radius: var(--wp-radius);
  display: flex; flex-direction: column;
}
.wp-trs__head {
  display: flex; align-items: baseline; gap: var(--wp-space-5);
  padding: var(--wp-space-5) var(--wp-space-6); border-bottom: 1px solid var(--wp-border);
}
.wp-trs__head h3 {
  margin: 0; font-size: var(--wp-text-xs); font-weight: var(--wp-weight-semibold);
  letter-spacing: .08em; text-transform: uppercase; color: var(--wp-text-muted);
}
.wp-trs__sub { font-size: var(--wp-text-xs); color: var(--wp-text-dim); }
.wp-trs__cards {
  list-style: none; margin: 0; padding: var(--wp-space-6);
  display: flex; flex-wrap: wrap; gap: var(--wp-space-5); align-items: stretch;
}
.wp-trs__card {
  position: relative; width: 196px;
  background: var(--wp-bg-3); border: 1px solid var(--wp-border); border-radius: var(--wp-radius);
  box-shadow: inset 3px 0 0 var(--kc);
  padding: var(--wp-space-4) var(--wp-space-5) var(--wp-space-5) var(--wp-space-6);
  display: flex; flex-direction: column; gap: var(--wp-space-2);
  cursor: pointer; transition: border-color .12s, opacity .12s;
}
.wp-trs__card:hover { border-color: var(--wp-border-strong); }
.wp-trs__card:focus-visible { outline: 2px solid var(--wp-border-focus); outline-offset: 1px; }
.wp-trs__card[data-dragging="true"] { opacity: .4; cursor: grabbing; }
.wp-trs__card[data-drop="true"] { border-color: var(--wp-accent-500); }
.wp-trs__card[data-active="true"] { border-color: var(--kc); }
.wp-trs__card[data-off="true"] { box-shadow: inset 3px 0 0 var(--wp-border-strong); }
.wp-trs__card[data-off="true"] .wp-trs__name,
.wp-trs__card[data-off="true"] .wp-trs__kind { opacity: .5; }
/* A stand-in is a node, not a module: a dashed card in neutral ink. */
.wp-trs__card[data-standin="true"] { border-style: dashed; background: var(--wp-bg-2); }
.wp-trs__card[data-standin="true"] .wp-trs__kind {
  text-transform: none; letter-spacing: 0; color: var(--wp-text-muted);
  display: inline-flex; align-items: center; gap: var(--wp-space-2);
  min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.wp-trs__card[data-standin="true"][data-active="true"] { border-color: var(--wp-accent-500); border-style: solid; }
.wp-trs__card[data-missing="true"] { border-style: dashed; box-shadow: inset 3px 0 0 var(--wp-danger); }
.wp-trs__top { display: flex; align-items: center; gap: var(--wp-space-3); min-height: 20px; }
.wp-trs__step {
  font: var(--wp-weight-semibold) var(--wp-text-xs) var(--wp-font-mono);
  color: var(--wp-text-dim); font-variant-numeric: tabular-nums;
}
.wp-trs__kind {
  flex: 1; font: var(--wp-weight-medium) var(--wp-text-xs) var(--wp-font-mono);
  color: var(--kc); text-transform: uppercase; letter-spacing: .05em;
}
.wp-trs__switch { flex: none; min-height: 0; }
.wp-trs__name {
  font-weight: var(--wp-weight-medium); line-height: var(--wp-line-base);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.wp-trs__detail { font: var(--wp-text-xs) var(--wp-font-mono); color: var(--wp-text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-trs__card[data-missing="true"] .wp-trs__detail { color: var(--wp-danger-text); }
.wp-trs__unset {
  font-size: var(--wp-text-xs); color: var(--wp-warn); line-height: var(--wp-line-xs);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
/* The kit's × button, as a round badge on the card's corner. */
.wp-trs__remove.wp-btn {
  position: absolute; top: calc(-1 * var(--wp-space-4)); right: calc(-1 * var(--wp-space-4));
  width: 22px; height: 22px; min-width: 0; padding: 0; border-radius: min(50%, var(--wp-radius-cap, 999px));
  background: var(--wp-bg-4); color: var(--wp-text-muted); border: 1px solid var(--wp-border-strong);
  opacity: 0; transition: opacity .12s;
}
.wp-trs__card:hover .wp-trs__remove, .wp-trs__card:focus-within .wp-trs__remove { opacity: 1; }
.wp-trs__remove.wp-btn:hover { color: var(--wp-danger-text); border-color: var(--wp-danger); }
.wp-trs__remove:focus-visible { opacity: 1; }
@media (hover: none) { .wp-trs__remove { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .wp-trs__card, .wp-trs__remove { transition: none; } }
.wp-trs__add-wrap { position: relative; display: flex; }
.wp-trs__add-wrap--stack { flex-direction: column; gap: var(--wp-space-3); }
.wp-trs__add-wrap--stack .wp-trs__add.wp-btn { flex: 1; }
/* The kit's dashed add button, as tall as the cards beside it. */
.wp-trs__add.wp-btn { height: auto; min-width: 160px; padding: var(--wp-space-5); border-radius: var(--wp-radius); font-size: var(--wp-text-sm); font-weight: var(--wp-weight-medium); }
.wp-trs__pins {
  display: flex; flex-wrap: wrap; align-items: center; gap: var(--wp-space-4);
  padding: var(--wp-space-4) var(--wp-space-6); font-size: var(--wp-text-sm);
  border-top: 1px solid var(--wp-border); background: var(--wp-bg-1);
}
.wp-trs__pins-label {
  font-size: var(--wp-text-xs); font-weight: var(--wp-weight-semibold);
  letter-spacing: .08em; text-transform: uppercase; color: var(--wp-text-muted);
}
.wp-trs__pins-hint code { color: var(--wp-text-muted); }
.wp-trs__pins-hint { color: var(--wp-text-dim); font-size: var(--wp-text-xs); }
.wp-trs__pin {
  display: inline-flex; align-items: center; gap: var(--wp-space-2);
  font: var(--wp-text-sm) var(--wp-font-mono);
  background: var(--wp-bg-3); border: 1px solid var(--wp-border); border-radius: var(--wp-radius-sm);
  padding: var(--wp-space-1) var(--wp-space-3) var(--wp-space-1) var(--wp-space-4);
}
.wp-trs__pin code { color: var(--wp-accent-text); }
.wp-trs__pin-val { color: var(--wp-success); }
.wp-trs__pin-x.wp-btn { width: 18px; height: 18px; min-width: 0; padding: 0; color: var(--wp-text-dim); }
.wp-trs__pin-form { display: inline-flex; align-items: center; gap: var(--wp-space-3); }
.wp-trs__pin-form input {
  background: var(--wp-bg-1); color: var(--wp-text); border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius-sm); padding: var(--wp-space-2) var(--wp-space-4);
  font: var(--wp-text-sm) var(--wp-font-mono); width: 150px;
}
.wp-trs__pin-form input:focus-visible { outline: none; border-color: var(--wp-border-focus); }
</style>

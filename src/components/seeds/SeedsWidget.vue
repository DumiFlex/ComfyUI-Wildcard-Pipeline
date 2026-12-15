<script setup lang="ts">
/**
 * SeedsWidget — DOM widget for WP_Seeds, laid out like WP Toggles.
 *
 * Clean view: the seed rows (`SeedRow.vue`) under their labels, each with
 * the seed it gives the frame shown, a mode button, "Use last run's seed" and
 * a lock (on Base they lock every frame, on a frame that frame only; the
 * mode is one setting for the row, `SeedRow.vue`); a Frame bar (Base / n, like WP Toggles') and
 * "Base seed from Loop" on top inside a Context Loop. The pencil in ComfyUI's selection
 * toolbar (`editRequest`) opens the edit view: grips to reorder, the row
 * pencil (its window, `SeedEditWindow.vue`) and bin, Add seed / Add label,
 * label names, Reroll and Done. A pinned row carries
 * `data-wp-out="seed_<out>"` so `extension/row-outputs.ts` puts its INT dot
 * at the row's right edge.
 *
 * Value contract: `modelValue` is a `SeedsConfig`; every edit emits the whole
 * next config (`src/widgets/seeds.ts` fits the outputs to it).
 */
import { computed, defineAsyncComponent, ref, watch } from "vue";
import Button from "@/kit/Button.vue";
import Input from "@/kit/Input.vue";
import WpIconButton from "@/kit/WpIconButton.vue";
import SortableList from "@/kit/SortableList.vue";
import ColorField from "@/kit/ColorField.vue";
import IconPicker from "@/kit/IconPicker.vue";
import { useNodeFrame } from "../context-loop/frame-cursor";
import FrameBar from "../shared/FrameBar.vue";
import { frameIndex } from "../../extension/frame-values";
import SeedRowView from "./SeedRow.vue";
import { varColorIndex } from "../shared/var-color";
import {
  formatSeed,
  nameKey,
  newSeedId,
  newSeedRow,
  rowSeed,
  seedGroups,
  seedProblems,
  seedRows,
  nextMode,
  everyFrameLocked,
  lockOf,
  withEveryFrameLocked,
  withLock,
  withMode,
  withoutFrameLocks,
  type SeedGroup,
  type SeedLabel,
  type SeedRow,
  type SeedsConfig,
  type SeedsItem,
} from "../../extension/seeds";
import type { LastRun } from "./types";
import { pickedColor } from "../../extension/looks";

const SeedEditWindow = defineAsyncComponent(() => import("./SeedEditWindow.vue"));

const props = withDefaults(
  defineProps<{
    modelValue: SeedsConfig;
    /** The base seed the rows use (the Loop's when Base seed from Loop is on). */
    baseSeed: number;
    /** The upstream Context Loop's seed, or null with no Loop. */
    loopSeed?: number | null;
    /** Row id → the seed it started from last run. */
    lastBases?: Record<string, number>;
    /** Frames the upstream Context Loop runs (1 without one). */
    frames?: number;
    /** What the last run used, per frame. */
    lastRun?: LastRun;
    /** Row name key → titles of the Contexts set to read it. */
    usedBy?: Record<string, string[]>;
    /** Litegraph mode: 2 = muted, 4 = bypassed (dims the widget). */
    nodeMode?: number;
    /** Bumped by the pencil in ComfyUI's selection toolbar. */
    editRequest?: number;
    nodeTitle?: string;
  }>(),
  { frames: 1, loopSeed: null, lastBases: () => ({}), lastRun: () => ({}), usedBy: () => ({}), nodeMode: 0, editRequest: 0, nodeTitle: "" },
);
const emit = defineEmits<{
  "update:modelValue": [next: SeedsConfig];
  "reroll-base": [];
}>();

/** The frame shown: Base (null) or a 0-based frame. It follows the Context
 *  Loop's Edit frame; this node's own Frame bar shows a frame on this node
 *  only, until the Loop's Edit frame is picked again (`useNodeFrame`). */
const nodeFrame = useNodeFrame();
const inLoop = computed(() => props.frames > 1);
const view = computed<number | null>(() => frameIndex(nodeFrame.frame.value, props.frames));
/** The frame whose seeds the rows show (Base shows frame 1's). */
const index = computed(() => view.value ?? 0);
/** Buttons act on one frame: a frame is shown, or there is no Loop (frame 1). */
const oneFrame = computed(() => !inLoop.value || view.value !== null);
/** Row id → frames with a seed of their own. */
const frameMarks = computed<Record<string, number[]>>(() => {
  const out: Record<string, number[]> = {};
  for (const r of seedRows(props.modelValue)) {
    const ks = Object.keys(r.locks ?? {}).map(Number).filter((k) => k < props.frames);
    if (ks.length) out[r.id] = ks.sort((a, b) => a - b);
  }
  return out;
});

const editMode = ref(!seedRows(props.modelValue).length);
/** Edit view opened on its own because the node had no seeds yet. A new
 *  node mounts empty and its saved rows arrive later when a workflow loads,
 *  so rows showing up before anyone touched the widget close it again. */
let autoEdit = editMode.value;
const editing = ref<string | null>(null);
watch(() => seedRows(props.modelValue).length, (n) => {
  if (autoEdit && n > 0) {
    autoEdit = false;
    editMode.value = false;
    editing.value = null;
  }
});
watch(() => props.editRequest, () => {
  autoEdit = false;
  editMode.value = !editMode.value;
  if (!editMode.value) editing.value = null;
});
const editingRow = computed(() => seedRows(props.modelValue).find((r) => r.id === editing.value) ?? null);

const problems = computed(() => seedProblems(props.modelValue));
const skipped = computed(() => props.nodeMode === 2 || props.nodeMode === 4);
const groups = computed(() => seedGroups(props.modelValue));
const seeds = computed(() => seedRows(props.modelValue));

function seedOf(r: SeedRow): number {
  return rowSeed(r, props.baseSeed, index.value);
}
function lastOf(r: SeedRow, k = index.value): number | undefined {
  return props.lastRun[String(k)]?.[r.id];
}
/** Frames the last run left a seed for, for this row (all of them on Base,
 *  the one shown on a frame). */
function lastFrames(r: SeedRow): number[] {
  const ks = oneFrame.value ? [index.value] : Array.from({ length: props.frames }, (_, k) => k);
  return ks.filter((k) => lastOf(r, k) !== undefined);
}
/** Every frame "Use last run's seed" acts on is already locked on it. */
function atLast(r: SeedRow): boolean {
  const ks = lastFrames(r);
  return ks.length > 0 && ks.every((k) => lockOf(r, k) === lastOf(r, k));
}
/** The lock button is on: the frame shown is locked, or on Base every frame is. */
function lockedShown(r: SeedRow): boolean {
  if (!oneFrame.value) return everyFrameLocked(r, props.frames);
  return lockOf(r, index.value) !== undefined;
}
function seedHint(r: SeedRow): string {
  const last = lastOf(r);
  const lines = [view.value === null && inLoop.value ? `Base (frame 1): ${formatSeed(seedOf(r))}` : `Frame ${index.value + 1}: ${formatSeed(seedOf(r))}`];
  if (last !== undefined) lines.push(`Last run: ${formatSeed(last)}`);
  const used = props.usedBy[nameKey(r.name)];
  lines.push(used?.length ? `Read by ${used.join(", ")}` : "No Context reads it yet");
  return lines.join("\n");
}
/** A label's colour as CSS: its own pick, else its variable colour (made
 *  from the name when none was chosen, as before labels had looks). */
function labelColor(l: SeedLabel): string {
  return l.hex ?? `var(--wp-var-${l.color ?? varColorIndex(l.name || l.id)})`;
}
const root = ref<HTMLElement | null>(null);
/** The colour picker's value for a label: its own pick, else the swatch it
 *  wears now, so the picker opens on the colour you see. */
function labelPickerValue(l: SeedLabel): string {
  if (l.hex) return l.hex;
  const el = root.value;
  const v = el ? getComputedStyle(el).getPropertyValue(`--wp-var-${l.color ?? varColorIndex(l.name || l.id)}`).trim() : "";
  return v || "none";
}
function setLabelColor(l: SeedLabel, v: string): void {
  patchLabel(l, { hex: pickedColor(v) });
}
function groupOfLabel(l: SeedLabel): SeedGroup {
  return groups.value.find((g) => g.label?.id === l.id) ?? { label: l, rows: [] };
}
function groupColorOf(r: SeedRow): string | undefined {
  const l = groups.value.find((g) => g.rows.some((x) => x.id === r.id))?.label;
  return l ? labelColor(l) : undefined;
}
/** A folded label carries its rows' output dots. */
function foldedOuts(g: SeedGroup): string | undefined {
  if (!g.label?.collapsed) return undefined;
  const names = g.rows.filter((r) => r.pin && r.out).map((r) => `seed_${r.out}`);
  return names.length ? names.join(" ") : undefined;
}
function countText(g: SeedGroup): string {
  const n = g.rows.length;
  const locked = g.rows.filter((r) => lockedShown(r)).length;
  return `${n} seed${n === 1 ? "" : "s"}${locked ? ` · ${locked} locked` : ""}`;
}

/** Every edit goes out here: once the user has changed something the edit
 *  view is theirs and new rows never close it. */
function send(next: SeedsConfig): void {
  autoEdit = false;
  emit("update:modelValue", next);
}
function emitRows(rows: SeedsItem[]): void {
  send({ ...props.modelValue, rows });
}
function replace(row: SeedsItem): void {
  emitRows(props.modelValue.rows.map((r) => (r.id === row.id ? row : r)));
}
function toggleLock(r: SeedRow): void {
  // Base inside a Loop: lock every frame, each on the seed it ran with last
  // run (else the one it will use), or unlock them all.
  if (!oneFrame.value) {
    replace(
      everyFrameLocked(r, props.frames)
        ? withoutFrameLocks(r)
        : withEveryFrameLocked(r, props.frames, (k) => lastOf(r, k) ?? rowSeed(r, props.baseSeed, k)),
    );
    return;
  }
  const k = index.value;
  // Lock what this frame used last run when there is one, else what it will use.
  replace(withLock(r, k, lockOf(r, k) !== undefined ? null : (lastOf(r) ?? seedOf(r))));
}
/** The row's mode (one setting for every frame): Follow → Random → Fixed. */
function cycleMode(r: SeedRow): void {
  replace(withMode(r, nextMode(r.mode), props.baseSeed));
}
/** Lock the frame shown (on Base: every frame) on the seed it ran with last run. */
function useLast(r: SeedRow): void {
  let next = r;
  for (const k of lastFrames(r)) next = withLock(next, k, lastOf(r, k) ?? 0);
  if (next !== r) replace(next);
}
const fromLoop = computed(() => !!props.modelValue.base_from_loop && props.loopSeed !== null);
function setFromLoop(on: boolean): void {
  const next: SeedsConfig = { ...props.modelValue };
  if (on) next.base_from_loop = true;
  else delete next.base_from_loop;
  send(next);
}
function patchLabel(l: SeedLabel, p: Partial<SeedLabel>): void {
  const next: SeedLabel = { ...l, ...p };
  if (!next.collapsed) delete next.collapsed;
  if (!next.hex) delete next.hex;
  if (!next.icon) delete next.icon;
  replace(next);
}
function addSeed(): void {
  const row = newSeedRow(props.modelValue);
  emitRows([...props.modelValue.rows, row]);
  editing.value = row.id;
}
function addLabel(): void {
  emitRows([...props.modelValue.rows, { id: newSeedId(), kind: "label", name: "Group" }]);
}
function remove(id: string): void {
  if (editing.value === id) editing.value = null;
  emitRows(props.modelValue.rows.filter((r) => r.id !== id));
}
function applyWindow(next: SeedRow): void {
  replace(next);
  editing.value = null;
}
</script>

<template>
  <div ref="root" class="wp-sd" :class="{ 'wp-sd--skipped': skipped, 'wp-sd--edit': editMode }" data-test="seeds-widget">
    <div v-if="editMode || frames > 1 || loopSeed !== null" class="wp-sd__bar">
      <FrameBar
        v-if="frames > 1"
        class="wp-sd__frames"
        :count="frames"
        :frame="view"
        :marks="frameMarks"
        noun="seed"
        data-test="seeds-frame"
        @select="nodeFrame.pick"
      />
      <span class="wp-sd__spacer" />
      <Button
        v-if="loopSeed !== null"
        size="sm"
        variant="ghost"
        icon="pi-replay"
        :pressed="fromLoop"
        :hint="fromLoop
          ? `Base seed from Loop: the rows follow the Context Loop's seed (${formatSeed(loopSeed)}). Click to use this node's own`
          : 'Base seed from Loop: follow the Context Loop\'s seed instead of this node\'s base_seed'"
        data-test="seeds-from-loop"
        @click="setFromLoop(!fromLoop)"
      >From Loop</Button>
      <Button
        size="sm"
        variant="ghost"
        icon="pi-refresh"
        :disabled="fromLoop"
        :hint="fromLoop
          ? 'The base seed comes from the Loop: change the Loop\'s seed'
          : 'New base seed: every row that follows it moves; locked frames stay'"
        data-test="seeds-reroll"
        @click="emit('reroll-base')"
      >Reroll</Button>
      <Button v-if="editMode" variant="primary" size="sm" icon="pi-check" data-test="seeds-edit-done" @click="editMode = false; editing = null">Done</Button>
    </div>

    <!-- Clean view: rows under their labels, no grips. -->
    <template v-if="!editMode">
      <div v-for="(g, gi) in groups" :key="g.label?.id ?? `top-${gi}`" class="wp-sd__group" :class="{ 'is-labelled': !!g.label, 'is-open': !!g.label && !g.label.collapsed }" :style="g.label ? { '--wp-grp': labelColor(g.label) } : undefined">
        <!-- The whole header folds the group; the caret is its keyboard way in
             (its click bubbles up here). -->
        <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
        <div
          v-if="g.label"
          class="wp-sd__label"
          :style="{ color: labelColor(g.label) }"
          :data-wp-out="foldedOuts(g)"
          :data-test="`seeds-label-${g.label.id}`"
          @click="g.label && patchLabel(g.label, { collapsed: !g.label.collapsed })"
        >
          <WpIconButton
            variant="bare"
            :icon="g.label.collapsed ? 'pi-caret-right' : 'pi-caret-down'"
            :label="g.label.collapsed ? 'Unfold' : 'Fold'"
          />
          <i v-if="g.label.icon" class="pi wp-sd__label-icon" :class="`pi-${g.label.icon}`" aria-hidden="true" />
          <span class="wp-sd__label-text">{{ g.label.name || "Group" }}</span>
          <span class="wp-sd__rule" />
          <span class="wp-sd__count">{{ countText(g) }}</span>
        </div>
        <template v-if="!g.label?.collapsed">
          <SeedRowView
            v-for="r in g.rows"
            :key="r.id"
            :r="r"
            :seed="seedOf(r)"
            :frame="oneFrame ? index + 1 : null"
            :locked="lockedShown(r)"
                        :all-frames="inLoop"
            :hint="seedHint(r)"
            :problem="problems.get(r.id)"
            :last-seed="lastOf(r)"
            :at-last="atLast(r)"
            :has-last="lastFrames(r).length > 0"
            @lock="toggleLock(r)"
            @cycle="cycleMode(r)"
            @last="useLast(r)"
          />
        </template>
      </div>
      <div v-if="!seeds.length" class="wp-sd__ghost">No seeds yet: select the node and press the pencil above it.</div>
    </template>

    <!-- Edit view: one sortable list of rows and labels. -->
    <template v-else>
      <SortableList
        v-if="modelValue.rows.length"
        :model-value="modelValue.rows"
        :item-key="(r: SeedsItem) => r.id"
        :item-label="(r: SeedsItem) => r.name || (r.kind === 'label' ? 'Group' : 'Seed')"
        label="Seeds and labels"
        size="sm"
        @update:model-value="emitRows"
      >
        <template #item="{ item }">
          <div
            v-if="item.kind === 'label'"
            class="wp-sd__label"
            :class="{ 'is-open': !item.collapsed }"
            :style="{ color: labelColor(item) }"
            :data-wp-out="foldedOuts(groupOfLabel(item))"
            :data-test="`seeds-label-${item.id}`"
          >
            <Input
              size="sm"
              class="wp-sd__label-name"
              :model-value="item.name"
              placeholder="Group name"
              spellcheck="false"
              aria-label="Group name"
              @keydown.stop
              @change="patchLabel(item, { name: ($event.target as HTMLInputElement).value.trim() })"
            />
            <span class="wp-sd__rule" />
            <span class="wp-sd__count">{{ countText(groupOfLabel(item)) }}</span>
            <IconPicker
              :model-value="item.icon ?? null"
              all
              compact
              size="sm"
              :color="labelColor(item)"
              aria-label="Group icon"
              :data-test="`seeds-label-icon-${item.id}`"
              @update:model-value="(v: string | null) => patchLabel(item, { icon: v || undefined })"
            />
            <ColorField
              :model-value="labelPickerValue(item)"
              presets
              compact
              aria-label="Group colour"
              :data-test="`seeds-label-color-${item.id}`"
              @update:model-value="(v: string) => setLabelColor(item, v)"
            />
            <WpIconButton
              icon="pi-times"
              tone="danger"
              label="Remove label"
              hint="Remove the label; its seeds join the group above"
              :data-test="`seeds-label-remove-${item.id}`"
              @click="remove(item.id)"
            />
          </div>
          <div
            v-else
            class="wp-sd__member"
            :class="{ 'is-grouped': groupColorOf(item) }"
            :style="groupColorOf(item) ? { '--wp-sd-group': groupColorOf(item) } : undefined"
          >
            <SeedRowView
              :r="item"
              :seed="seedOf(item)"
              :frame="oneFrame ? index + 1 : null"
              :locked="lockedShown(item)"
                            :all-frames="inLoop"
              :hint="seedHint(item)"
              :problem="problems.get(item.id)"
              :last-seed="lastOf(item)"
              :at-last="atLast(item)"
              :has-last="lastFrames(item).length > 0"
              editable
              :editing="editing === item.id"
              @lock="toggleLock(item)"
              @cycle="cycleMode(item)"
              @last="useLast(item)"
              @edit="editing = editing === item.id ? null : item.id"
              @remove="remove(item.id)"
            />
          </div>
        </template>
      </SortableList>
      <div v-if="!seeds.length" class="wp-sd__ghost">No seeds yet. Add one for each Context or sampler that needs its own.</div>
      <div class="wp-sd__adds">
        <Button size="sm" variant="add" icon="pi-plus" block data-test="seeds-add" @click="addSeed">Add seed</Button>
        <Button size="sm" variant="add" icon="pi-tag" data-test="seeds-add-label" @click="addLabel">Add label</Button>
      </div>
    </template>

    <SeedEditWindow
      v-if="editingRow"
      :key="editingRow.id"
      :row="editingRow"
      :config="modelValue"
      :base-seed="baseSeed"
      :last-seed="lastBases[editingRow.id]"
      :frames="frames"
      :last-run="lastRun"
      :used-by="usedBy[nameKey(editingRow.name)] ?? []"
      :node-title="nodeTitle"
      @done="applyWindow"
      @cancel="editing = null"
    />
  </div>
</template>

<style scoped>
.wp-sd {
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: var(--wp-text);
  font: 12px var(--wp-font-sans, sans-serif);
  padding: 4px 0;
  min-width: 0;
}
.wp-sd--skipped { opacity: 0.45; }
.wp-sd__bar { display: flex; align-items: center; gap: 8px; min-width: 0; margin-bottom: 4px; }
.wp-sd__frames { flex: 1 1 auto; min-width: 0; }
.wp-sd__spacer { flex: 1; }
.wp-sd__group { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
/* A labelled group sits on one solid panel in its colour, its rows on it. */
.wp-sd__group.is-labelled {
  padding: 4px;
  background: color-mix(in srgb, var(--wp-grp) 22%, var(--wp-bg-1, var(--wp-bg2)));
  border-radius: min(6px, var(--wp-radius-cap, 999px));
}
.wp-sd__label {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  min-width: 0;
  /* A solid band in the label's colour, so a group reads at a glance. */
  background: color-mix(in srgb, currentColor 24%, var(--wp-bg-1, var(--wp-bg2)));
  box-shadow: inset 3px 0 0 currentColor;
  border-radius: min(4px, var(--wp-radius-cap, 999px));
  padding: 0 6px 0 8px;
}
/* Unfolded, the group's panel shows it; the side bar only marks a folded group. */
.wp-sd__label.is-open, .wp-sd__group.is-open > .wp-sd__label { box-shadow: none; }
/* The clean view's header folds its group on a click anywhere on it. */
.wp-sd__group > .wp-sd__label { cursor: pointer; }
.wp-sd__label-text, .wp-sd__label-name { color: color-mix(in srgb, currentColor 55%, var(--wp-text)); }
.wp-sd--edit .wp-sd__label { min-height: 38px; }
.wp-sd__label-icon { font-size: 11px; }
.wp-sd__label-text {
  font: 600 11px var(--wp-font-sans, sans-serif);
  padding: 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.wp-sd__label-name { flex: 0 1 auto; width: 14ch; min-width: 4ch; color: inherit; }
.wp-sd__rule { flex: 1; height: 1px; background: currentColor; opacity: 0.25; }
.wp-sd__count { font: 10.5px var(--wp-font-mono, monospace); color: var(--wp-text-dim, var(--wp-text3)); white-space: nowrap; }
.wp-sd__member { display: flex; flex: 1; min-width: 0; }
/* A grouped row wears its group's panel colour (no side bar), like the view. */
.wp-sd__member.is-grouped {
  padding: 2px 4px;
  background: color-mix(in srgb, var(--wp-sd-group) 22%, var(--wp-bg-1, var(--wp-bg2)));
  border-radius: min(6px, var(--wp-radius-cap, 999px));
}
.wp-sd :deep(.wp-sortable__row) { background: transparent; align-items: flex-start; }
.wp-sd :deep(.wp-sortable__grip) { align-self: flex-start; height: 38px; min-height: 38px; }
.wp-sd__ghost {
  padding: 4px;
  font-size: 10.5px;
  font-style: italic;
  color: var(--wp-text-dim, var(--wp-text3));
}
.wp-sd__adds { display: flex; gap: 6px; margin-top: 4px; }
.wp-sd__adds > :first-child { flex: 1; }
</style>

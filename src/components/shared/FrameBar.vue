<script setup lang="ts">
/**
 * FrameBar — the frame line of the node widgets whose rows can hold a value
 * per Context Loop frame (WP Toggles, WP Slider / 2D / 3D), shown while the
 * upstream Loop runs more than one frame. It is laid out like WP Seeds'
 * frame bar: a "Frame" caption and a `k / N` stepper on the left, which
 * follows the Loop's Edit frame; stepping it shows that frame on this node
 * only (the host passes `frame` and keeps its own pick on `select`,
 * `useNodeFrame`); empty is Base, what every
 * frame without a value of its own uses. On the right, a count: on a frame
 * the rows that have their own value there, on Base the rows that have one
 * on some frame. Each row says which in its own `FrameMark` column.
 */
import { computed } from "vue";
import WpIconButton from "@/kit/WpIconButton.vue";
import WpNumber from "@/kit/WpNumber.vue";
import { vTooltip } from "@/kit/tooltip";

const props = defineProps<{
  /** Frames the Loop runs (> 1). */
  count: number;
  /** 0-based frame shown, `null` for Base. */
  frame: number | null;
  /** Row id → 0-based frames with a value of their own. */
  marks?: Record<string, readonly number[]> | undefined;
  /** What a row holds, for the hints ("switch", "value"). */
  noun?: string | undefined;
}>();
const emit = defineEmits<{ select: [frame: number | null] }>();

const noun = computed(() => props.noun ?? "value");
const shown = computed(() => (props.frame === null ? null : props.frame + 1));
function pick(v: number | null): void {
  if (v === null) return emit("select", null);
  emit("select", Math.min(Math.max(1, Math.round(v)), props.count) - 1);
}
const lists = computed(() => Object.values(props.marks ?? {}));
/** On a frame: rows with their own value there; on Base: rows with one anywhere. */
const tally = computed(() => {
  const f = props.frame;
  return f === null ? lists.value.filter((l) => l.length > 0).length : lists.value.filter((l) => l.includes(f)).length;
});
const note = computed(() => {
  const n = tally.value;
  if (!n) return "";
  if (props.frame === null) return `${n} ${n === 1 ? "varies" : "vary"} by frame`;
  const plural = n === 1 ? "" : noun.value.endsWith("h") ? "es" : "s";
  return `${n} own ${noun.value}${plural}`;
});
const noteHint = computed(() =>
  props.frame === null
    ? `${tally.value} row${tally.value === 1 ? " has" : "s have"} a ${noun.value} of its own on some frame; the frame icon at the row's end says which`
    : `${tally.value} row${tally.value === 1 ? " has" : "s have"} a ${noun.value} of its own on frame ${props.frame + 1}; click a row's amber frame icon to put it back on Base`,
);
const hint = computed(() =>
  props.frame === null
    ? `Base: every frame without a ${noun.value} of its own. Pick a frame to give it its own; the Context Loop's Edit frame follows`
    : `Frame ${props.frame + 1}: a change here goes into this frame only. The Context Loop's Edit frame shows the same frame`,
);
</script>

<template>
  <div class="wp-fbar" :class="{ 'is-frame': frame !== null }" data-test="frame-bar">
    <span v-tooltip="hint" class="wp-fbar__cap">Frame</span>
    <WpNumber
      :model-value="shown"
      nullable
      placeholder="Base"
      :min="1"
      :max="count"
      size="sm"
      class="wp-fbar__num"
      aria-label="Frame shown"
      :suffix="`/ ${count}`"
      data-test="frame-bar-num"
      @update:model-value="pick"
    />
    <WpIconButton
      v-if="frame !== null"
      icon="pi-replay"
      label="Show Base again"
      data-test="frame-bar-base"
      @click="emit('select', null)"
    />
    <span class="wp-fbar__spacer" />
    <span v-if="note" v-tooltip="noteHint" class="wp-fbar__note" data-test="frame-bar-note">{{ note }}</span>
  </div>
</template>

<style scoped>
.wp-fbar {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.wp-fbar__cap { font-size: 10.5px; color: var(--wp-text-dim); flex: none; }
.wp-fbar__num { width: 96px; flex: none; }
.wp-fbar__spacer { flex: 1; }
.wp-fbar__note {
  font-size: 11px;
  color: var(--wp-text-dim);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
.wp-fbar.is-frame .wp-fbar__note { color: var(--wp-amber); }
.wp-fbar.is-frame .wp-fbar__num {
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--wp-amber) 55%, transparent);
  border-radius: min(4px, var(--wp-radius-cap, 999px));
}
</style>

<script setup lang="ts">
/**
 * FrameMark — a row's per-frame state, beside its name (WP Toggles, WP
 * Slider / 2D / 3D; `FrameBar` picks the frame):
 *
 * - On a frame where the row has a value of its own: an amber `#k` chip
 *   whose × puts the frame back on Base.
 * - On a frame, for a row that mutes, bypasses or locks other nodes
 *   (`wide`): a globe, since those can't change per frame and a change
 *   here moves Base.
 * - On Base, when frames hold values of their own: a quiet chip with their
 *   count, naming them in its tooltip (a Base change doesn't reach them).
 */
import { computed } from "vue";
import Chip from "@/kit/Chip.vue";
import { vTooltip } from "@/kit/tooltip";
import { frameList } from "../../extension/frame-values";

const props = defineProps<{
  /** 0-based frames with a value of their own. */
  frames: readonly number[];
  /** 0-based frame shown, `null` for Base. */
  current: number | null;
  /** The row acts on the whole graph (one value for every frame). */
  wide?: boolean | undefined;
  /** What the row holds, for the hints ("switch", "value"). */
  noun?: string | undefined;
}>();
const emit = defineEmits<{ revert: [] }>();

const noun = computed(() => props.noun ?? "value");
const own = computed(() => props.current !== null && props.frames.includes(props.current));
const baseHint = computed(() => {
  const n = props.frames.length;
  return `${n === 1 ? "Frame" : "Frames"} ${frameList(props.frames)} ${n === 1 ? "has its" : "have their"} own ${noun.value}; a change on Base doesn't reach ${n === 1 ? "it" : "them"}. Pick the frame above to change it.`;
});
const wideHint = computed(
  () => `It mutes, bypasses or locks other nodes, which can't change per frame: it has one ${noun.value} for every frame, and a change here changes Base.`,
);
</script>

<template>
  <span
    v-if="own && current !== null"
    v-tooltip="`Frame ${current + 1} has its own ${noun}. × puts it back on Base`"
    class="wp-fmark"
    data-test="frame-mark-own"
  >
    <Chip tone="warn" icon="pi-clone" removable @remove="emit('revert')">#{{ current + 1 }}</Chip>
  </span>
  <i
    v-else-if="wide && current !== null"
    v-tooltip="wideHint"
    class="pi pi-globe wp-fmark__wide"
    role="img"
    :aria-label="wideHint"
    data-test="frame-mark-wide"
  />
  <span v-else-if="current === null && frames.length" v-tooltip="baseHint" class="wp-fmark" data-test="frame-mark-base">
    <Chip icon="pi-clone">{{ frames.length }}</Chip>
  </span>
</template>

<style scoped>
.wp-fmark {
  display: inline-flex;
  align-items: center;
  flex: none;
}
.wp-fmark__wide {
  font-size: 11px;
  color: var(--wp-text-dim);
  flex: none;
}
</style>

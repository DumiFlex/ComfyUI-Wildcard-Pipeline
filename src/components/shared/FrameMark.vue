<script setup lang="ts">
/**
 * FrameMark — a row's per-frame state, as one fixed 20 px column at the
 * row's end (WP Toggles, WP Slider, the axis chips of WP Slider 2D / 3D),
 * the way WP Seeds rows end with their lock; `FrameBar` picks the frame.
 *
 * - On a frame where the row has a value of its own: an amber frame icon;
 *   a click puts the frame back on Base.
 * - On a frame, for a row that follows Base: the same icon, dim.
 * - For a row that mutes or bypasses other nodes (`wide`): a globe,
 *   since those can't change per frame (a change on a frame moves Base).
 * - On Base: the icon, quietly amber, when frames hold values of their own
 *   (its tooltip names them; a Base change doesn't reach them), else an
 *   empty cell so the rows' controls stay lined up.
 */
import { computed } from "vue";
import WpIconButton from "@/kit/WpIconButton.vue";
import { vTooltip } from "@/kit/tooltip";
import { frameList } from "../../extension/frame-values";

const props = defineProps<{
  /** 0-based frames with a value of their own. */
  frames: readonly number[];
  /** 0-based frame shown, `null` for Base. */
  current: number | null;
  /** The row acts on the whole graph (one value for every frame). */
  wide?: boolean | undefined;
  /** Why it is graph-wide, when not because it mutes or bypasses. */
  wideWhy?: string | undefined;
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
const followHint = computed(() =>
  props.current === null ? "" : `Frame ${props.current + 1} uses the Base ${noun.value}. A change here gives it its own`,
);
const wideHint = computed(() =>
  props.wideWhy
    ? `${props.wideWhy} It has one ${noun.value} for every frame, and a change here changes Base.`
    : `It mutes or bypasses other nodes, which can't change per frame: it has one ${noun.value} for every frame, and a change here changes Base.`,
);
</script>

<template>
  <span class="wp-fmark" data-test="frame-mark">
    <WpIconButton
      v-if="own && current !== null"
      icon="pi-clone"
      tone="warn"
      pressed
      :label="`Put frame ${current + 1} back on Base`"
      :hint="`Frame ${current + 1} has its own ${noun}. Click to put it back on Base`"
      data-test="frame-mark-own"
      @click="emit('revert')"
    />
    <i
      v-else-if="wide"
      v-tooltip="wideHint"
      class="pi pi-globe wp-fmark__icon"
      role="img"
      :aria-label="wideHint"
      data-test="frame-mark-wide"
    />
    <i
      v-else-if="current !== null"
      v-tooltip="followHint"
      class="pi pi-clone wp-fmark__icon"
      role="img"
      :aria-label="followHint"
      data-test="frame-mark-follow"
    />
    <i
      v-else-if="frames.length"
      v-tooltip="baseHint"
      class="pi pi-clone wp-fmark__icon is-varies"
      role="img"
      :aria-label="baseHint"
      data-test="frame-mark-base"
    />
  </span>
</template>

<style scoped>
.wp-fmark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex: none;
}
.wp-fmark__icon {
  font-size: 11px;
  color: var(--wp-text-dim);
  opacity: 0.6;
}
.wp-fmark__icon.is-varies {
  color: var(--wp-amber);
  opacity: 0.7;
}
</style>

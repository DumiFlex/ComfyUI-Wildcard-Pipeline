<script setup lang="ts">
/**
 * FrameBar — the "Frame k / N" stepper of the node widgets whose rows can
 * hold a value per Context Loop frame (WP Toggles, WP Slider / 2D / 3D),
 * shown while the upstream Loop runs more than one frame. Like WP Seeds'
 * frame stepper it follows the Loop's Edit frame and picks it there too
 * (the host passes `frame` and calls `setFrame` on `select`); empty is
 * Base, what every frame without a value of its own uses.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import WpNumber from "@/kit/WpNumber.vue";
import { vTooltip } from "@/kit/tooltip";

const props = defineProps<{
  /** Frames the Loop runs (> 1). */
  count: number;
  /** 0-based frame shown, `null` for Base. */
  frame: number | null;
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
    <Button
      v-if="frame !== null"
      size="sm"
      variant="ghost"
      icon="pi-replay"
      hint="Show Base again"
      data-test="frame-bar-base"
      @click="emit('select', null)"
    >Base</Button>
    <span v-if="frame !== null" class="wp-fbar__note" data-test="frame-bar-note">Frame {{ frame + 1 }} only</span>
  </div>
</template>

<style scoped>
.wp-fbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  min-width: 0;
}
.wp-fbar__cap {
  font-size: 11px;
  color: var(--wp-text-dim);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.wp-fbar__num { width: 92px; }
.wp-fbar__note {
  margin-left: auto;
  font-size: 11px;
  color: var(--wp-amber);
  white-space: nowrap;
}
.wp-fbar.is-frame .wp-fbar__num {
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--wp-amber) 55%, transparent);
  border-radius: min(4px, var(--wp-radius-cap, 999px));
}
</style>

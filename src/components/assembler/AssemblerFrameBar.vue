<script setup lang="ts">
/**
 * The Assembler's frame line, above its prompt editor while a Context Loop
 * upstream runs more than one frame: the shared `FrameBar` (Base or frame
 * k of N, the frames with texts of their own), and on a frame that has its
 * own prompt or negative, a line saying so with a button per text to put it
 * back on Base. The editors below show and edit the frame shown.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import FrameBar from "../shared/FrameBar.vue";
import type { FrameTextKey } from "../../extension/assembler-frames";

const props = defineProps<{
  /** Frames the Loop runs (> 1). */
  count: number;
  /** 0-based frame shown, `null` for Base. */
  frame: number | null;
  /** Text (`template` / `negative`) → frames with their own. */
  marks: Record<string, readonly number[]>;
  /** The texts the shown frame has of its own. */
  own: readonly FrameTextKey[];
}>();
const emit = defineEmits<{ select: [frame: number | null]; revert: [key: FrameTextKey] }>();

const NAMES: Record<FrameTextKey, string> = { template: "prompt", negative: "negative" };
const sentence = computed(() => {
  const names = props.own.map((k) => NAMES[k]);
  return props.frame === null ? "" : `Frame ${props.frame + 1} has its own ${names.join(" and ")}`;
});
</script>

<template>
  <div class="wp-asm-fbar" data-test="assembler-frame-bar">
    <FrameBar :count="count" :frame="frame" :marks="marks" noun="text" @select="(k: number | null) => emit('select', k)" />
    <div v-if="frame !== null && own.length" class="wp-asm-fbar__own" data-test="assembler-frame-own">
      <i class="pi pi-clone wp-asm-fbar__icon" aria-hidden="true" />
      <span class="wp-asm-fbar__text">{{ sentence }}</span>
      <Button
        v-for="key in own"
        :key="key"
        size="sm"
        variant="ghost"
        icon="replay"
        :hint="`Put frame ${frame + 1}'s ${NAMES[key]} back on Base`"
        :data-test="`assembler-frame-revert-${key}`"
        @click="emit('revert', key)"
      >
        Base {{ NAMES[key] }}
      </Button>
    </div>
  </div>
</template>

<style scoped>
.wp-asm-fbar {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.wp-asm-fbar__own {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 11px;
  color: var(--wp-amber);
}
.wp-asm-fbar__icon { font-size: 11px; flex: none; }
.wp-asm-fbar__text {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

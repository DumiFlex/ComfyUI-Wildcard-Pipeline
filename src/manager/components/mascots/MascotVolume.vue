<script setup lang="ts">
/** How loud they are. All the way down is off, and moving it up again switches the sound on. */
import Slider from "@/kit/Slider.vue";
import { DEFAULTS, MAX_VOLUME } from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";

defineProps<{ withInput?: boolean }>();
const { store, settings } = useMascots();
function to(volume: number): void {
  // Off, it goes back to the usual level: the switch should bring back something you can hear.
  store.value.set(volume ? { sound: true, volume } : { sound: false, volume: DEFAULTS.volume });
}
</script>

<template>
  <Slider :model-value="settings.sound ? settings.volume : 0" :min="0" :max="MAX_VOLUME" :with-input="withInput" aria-label="Volume" @update:model-value="to" />
</template>

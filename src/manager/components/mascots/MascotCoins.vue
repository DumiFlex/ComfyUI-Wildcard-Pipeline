<script setup lang="ts">
/** A number of coins: the figure and the coin the mascots find. */
import { coinIcon } from "../../mascots/player/pixel-mascots.mjs";

defineProps<{ n: number }>();
</script>

<template>
  <span class="wp-mascot-coins">{{ n }}<img :src="coinIcon" alt="" width="18" height="18"></span>
</template>

<style scoped>
.wp-mascot-coins { display: inline-flex; align-items: center; gap: var(--wp-space-2); }
.wp-mascot-coins img { display: block; image-rendering: pixelated; }
</style>

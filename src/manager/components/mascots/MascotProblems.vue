<script setup lang="ts">
/** What is wrong with a mascot's file, and where in it. */
import type { MascotProblem } from "../../mascots/player/pixel-mascots.mjs";

/** The rest is mostly the same mistake again. */
const MOST = 8;
defineProps<{ list: MascotProblem[] }>();
</script>

<template>
  <ul class="wp-mascot-problems" data-test="mascot-problems">
    <li v-for="(p, i) in list.slice(0, MOST)" :key="i"><code v-if="p.at">{{ p.at }}</code> {{ p.text }}</li>
    <li v-if="list.length > MOST">And {{ list.length - MOST }} more.</li>
  </ul>
</template>

<style scoped>
.wp-mascot-problems { margin: var(--wp-space-2) 0 0; padding-left: var(--wp-space-6); list-style: disc; overflow-wrap: anywhere; }
.wp-mascot-problems code { font-family: var(--wp-font-mono); }
</style>

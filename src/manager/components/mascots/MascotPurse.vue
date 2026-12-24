<script setup lang="ts">
/** The coins all mascots share, on the stage and in the settings. They go on finding them when everything is open. */
import { computed } from "vue";
import { useMascots } from "../../mascots/store";
import MascotCoins from "./MascotCoins.vue";

const { store } = useMascots();
const coins = computed(() => store.value.coins);
const HOW = "One for the first visit of a day and for every level, three at every fifth one. Now and then a mascot finds one.";
</script>

<template>
  <span v-tooltip="HOW" class="wp-mascot-purse" tabindex="0" role="note" :aria-label="`${coins} ${coins === 1 ? 'coin' : 'coins'}. ${HOW}`" data-test="mascot-purse">
    <MascotCoins :n="coins" />
  </span>
</template>

<style scoped>
.wp-mascot-purse {
  display: inline-flex; flex: none; align-items: center; height: 32px;
  font-size: 1.25em; line-height: 1; font-variant-numeric: tabular-nums;
}
</style>

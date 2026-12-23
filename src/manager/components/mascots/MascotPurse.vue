<script setup lang="ts">
/** The coins all mascots share. Not there when everything is open anyway. */
import { computed } from "vue";
import { useMascots } from "../../mascots/store";
import MascotCoins from "./MascotCoins.vue";

const { store, settings } = useMascots();
const coins = computed(() => store.value.coins);
const HOW = "One for the first visit of a day and for every level, three at every fifth one. Now and then a mascot finds one.";
</script>

<template>
  <span v-if="!settings.unlocked" v-tooltip="HOW" class="wp-mascot-purse" tabindex="0" role="note" :aria-label="`${coins} ${coins === 1 ? 'coin' : 'coins'}. ${HOW}`" data-test="mascot-purse">
    <MascotCoins :n="coins" />
  </span>
</template>

<style scoped>
.wp-mascot-purse {
  display: inline-flex; align-items: center; height: 24px; padding: 0 var(--wp-space-4);
  border: 1px solid var(--wp-border); border-radius: var(--wp-radius-cap, 999px);
  font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); font-weight: 600; font-variant-numeric: tabular-nums;
}
</style>

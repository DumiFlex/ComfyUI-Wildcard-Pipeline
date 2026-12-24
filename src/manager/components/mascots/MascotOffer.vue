<script setup lang="ts">
/** Something it doesn't have yet, once you picked it: how rare it is, when its season gives it away, and the button that buys it. */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import Chip from "@/kit/Chip.vue";
import type { Look, Pack } from "../../mascots/player/pixel-mascots.mjs";
import { freeFrom, tierOf, type Kind } from "../../mascots/shop";
import { useMascots } from "../../mascots/store";
import MascotBuy from "./MascotBuy.vue";

const props = defineProps<{ pack: Pack; kind: Kind; thing: Look; cancel: string }>();
const emit = defineEmits<{ (e: "bought"): void; (e: "cancel"): void }>();
const { store } = useMascots();
const tier = computed(() => tierOf(props.thing));
const short = computed(() => store.value.priceOf(props.thing) - store.value.coins);
const line = computed(() => [short.value > 0 && `${short.value} ${short.value === 1 ? "coin" : "coins"} short.`, freeFrom(props.thing)].filter(Boolean).join(" "));
</script>

<template>
  <div class="wp-mascot-offer" role="group" :aria-label="thing.name" data-test="mascot-offer">
    <div class="wp-mascot-offer__what">
      <span class="wp-mascot-offer__name">{{ thing.name }}<Chip v-if="tier" :color="tier.color">{{ tier.label }}</Chip></span>
      <small v-if="line">{{ line }}</small>
    </div>
    <Button size="sm" variant="ghost" data-test="mascot-offer-cancel" @click="emit('cancel')">{{ cancel }}</Button>
    <MascotBuy :pack="pack" :kind="kind" :thing="thing" @bought="emit('bought')" />
  </div>
</template>

<style scoped>
.wp-mascot-offer {
  display: flex; align-items: center; gap: var(--wp-space-3); padding: var(--wp-space-4);
  border: 1px solid var(--wp-accent-500); border-radius: var(--wp-radius); background: var(--wp-bg-2);
}
.wp-mascot-offer__what { flex: 1; min-width: 0; display: grid; gap: var(--wp-space-1); }
.wp-mascot-offer__name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--wp-space-2) var(--wp-space-3); font-size: var(--wp-text-base); line-height: var(--wp-line-base); font-weight: 600; }
.wp-mascot-offer small { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-muted); }
</style>

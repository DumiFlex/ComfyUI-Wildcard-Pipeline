<script setup lang="ts">
/** The price of something, as the button that buys it. The first press asks, the second pays. */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import type { Look, Pack } from "../../mascots/player/pixel-mascots.mjs";
import type { Kind } from "../../mascots/shop";
import { useMascots } from "../../mascots/store";
import MascotCoins from "./MascotCoins.vue";

const props = defineProps<{ pack: Pack; kind: Kind; thing: Look }>();
const emit = defineEmits<{ (e: "bought"): void }>();
const { store } = useMascots();
const sure = ref(false);
const price = computed(() => store.value.priceOf(props.thing));
const short = computed(() => price.value - store.value.coins);

function press(): void {
  if (!sure.value) {
    sure.value = true;
    return;
  }
  sure.value = false;
  if (store.value.buy(props.pack.id, props.kind, props.thing.id)) emit("bought");
}
</script>

<template>
  <Button
    size="sm"
    :variant="sure ? 'primary' : undefined"
    :disabled="short > 0"
    :hint="short > 0 ? `${short} more to go` : undefined"
    :aria-label="`${sure ? 'Yes, buy' : 'Buy'} ${thing.name} for ${price} ${price === 1 ? 'coin' : 'coins'}`"
    :data-test="`mascot-buy-${pack.id}-${thing.id}`"
    @click="press"
    @blur="sure = false"
  ><span v-if="sure" class="wp-mascot-buy__ask">Buy?</span><MascotCoins :n="price" /></Button>
</template>

<style scoped>
.wp-mascot-buy__ask { margin-right: var(--wp-space-3); }
</style>

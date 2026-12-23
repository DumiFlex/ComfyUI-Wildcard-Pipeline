<script setup lang="ts">
/**
 * Who moves in: your first mascot, and one more each time those you have
 * gained enough levels together. Without room, `buying` offers the next one
 * for coins; otherwise it shows nothing then.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import { useMascots } from "../../mascots/store";
import { mascotsOn, setMascotsOn } from "../../mascots/switch";
import MascotCoins from "./MascotCoins.vue";
import MascotPicture from "./MascotPicture.vue";

const props = withDefaults(defineProps<{ buying?: boolean }>(), { buying: false });
const { store } = useMascots();
const picked = ref("");
const price = computed(() => store.value.roomPrice ?? 0);
const short = computed(() => price.value - store.value.coins);
const first = computed(() => !store.value.met.length);
const waiting = computed(() => (store.value.room || (props.buying && price.value) ? store.value.packs.filter((p) => !store.value.met.includes(p.id)) : []));
const options = computed(() => waiting.value.map((p) => ({ value: p.id, label: p.name, hint: `${p.about}.` })));
const pack = computed(() => waiting.value.find((p) => p.id === picked.value));

const title = computed(() => {
  if (first.value) return "Who moves in first?";
  return price.value ? "Can't wait?" : "Somebody new can move in";
});
const line = computed(() => {
  if (first.value) return "The others follow later, as the one you picked gains levels.";
  return price.value ? `For ${price.value} coins the next one moves in now.` : "Pick who comes next.";
});

function take(): void {
  if (!pack.value || short.value > 0) return;
  store.value.choose(pack.value.id);
  picked.value = "";
  if (!mascotsOn.value) setMascotsOn(true);
}
</script>

<template>
  <section v-if="waiting.length" class="wp-mascot-choose" data-test="mascot-choose">
    <h3 class="wp-mascot-choose__title">{{ title }}</h3>
    <p class="wp-mascot-choose__line">
      {{ line }}
    </p>
    <ChoiceCards
      :model-value="picked"
      :options="options"
      :aria-label="first ? 'Your first mascot' : 'Your next mascot'"
      test-prefix="mascot-choose"
      @update:model-value="(id) => { picked = id; }"
    >
      <template #preview="{ option, on }">
        <span v-for="p in waiting.filter((x) => x.id === option.value)" :key="p.id" class="wp-mascot-choose__pic"><MascotPicture
          :pack="p"
          :wear="p.wear[0].id"
          :colour="p.colours[0]?.id"
          :anim="on ? p.states.party?.[0] : undefined"
          :live="on"
          :size="96"
        /></span>
      </template>
    </ChoiceCards>
    <Button variant="primary" :disabled="!pack || short > 0" :hint="short > 0 ? `${short} more to go` : undefined" data-test="mascot-take" @click="take">
      {{ pack ? `Take ${pack.name}` : "Pick one" }}<MascotCoins v-if="price" :n="price" />
    </Button>
  </section>
</template>

<style scoped>
.wp-mascot-choose {
  display: flex; flex-direction: column; align-items: flex-start; gap: var(--wp-space-4);
  padding: var(--wp-space-6); border: 1px solid var(--wp-accent-500); border-radius: var(--wp-radius);
  background: color-mix(in oklab, var(--wp-accent-500) 6%, var(--wp-bg-1));
}
/* All on one line, however tall they are. */
.wp-mascot-choose__pic { display: flex; align-items: flex-end; justify-content: center; height: 104px; }
.wp-mascot-choose__title { margin: 0; font-size: var(--wp-text-lg); line-height: var(--wp-line-lg); font-weight: 600; }
.wp-mascot-choose__line { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
</style>

<script setup lang="ts">
/**
 * Who moves in: your first mascot, and one more each time those you have
 * gained enough levels together. Shows nothing while there is no room.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import { useMascots } from "../../mascots/store";
import { mascotsOn, setMascotsOn } from "../../mascots/switch";
import MascotPicture from "./MascotPicture.vue";

const { store } = useMascots();
const picked = ref("");
const first = computed(() => !store.value.met.length);
const waiting = computed(() => (store.value.room ? store.value.packs.filter((p) => !store.value.met.includes(p.id)) : []));
const options = computed(() => waiting.value.map((p) => ({ value: p.id, label: p.name, hint: `${p.about}.` })));
const pack = computed(() => waiting.value.find((p) => p.id === picked.value));

function take(): void {
  if (!pack.value) return;
  store.value.choose(pack.value.id);
  picked.value = "";
  if (!mascotsOn.value) setMascotsOn(true);
}
</script>

<template>
  <section v-if="waiting.length" class="wp-mascot-choose" data-test="mascot-choose">
    <h3 class="wp-mascot-choose__title">{{ first ? "Who moves in first?" : "Somebody new can move in" }}</h3>
    <p class="wp-mascot-choose__line">
      {{ first ? "The others follow later, as the one you picked gains levels." : "Pick who comes next." }}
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
    <Button variant="primary" :disabled="!pack" data-test="mascot-take" @click="take">
      {{ pack ? `Take ${pack.name}` : "Pick one" }}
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

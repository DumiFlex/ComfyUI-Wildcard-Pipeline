<script setup lang="ts">
/**
 * What a mascot wears and its colour: the Looks tab of its drawer, and one
 * group per mascot in Settings › Mascots. What a higher level opens is listed
 * under the choices, so there is something to look forward to.
 */
import { computed } from "vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import RadioGroup from "@/kit/RadioGroup.vue";
import { inSeason, type Look, type Pack } from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{ pack: Pack }>();
const { store, settings, opened, coloured } = useMascots();

const now = new Date();
const wearable = (w: Look): boolean => opened(w, props.pack) || inSeason(w, settings.value, now);
const outfits = computed(() => props.pack.wear.filter(wearable).map((w) => ({ value: w.id, label: w.name })));
const colours = computed(() => props.pack.colours.map((c) => {
  const open = opened(c, props.pack);
  return { value: c.id, label: open ? c.name : `${c.name} (level ${c.level ?? 1})`, color: c.swatch, disabled: !open };
}));
const later = computed(() => props.pack.wear.filter((w) => !wearable(w)).sort((a, b) => (a.level ?? 1) - (b.level ?? 1)));
</script>

<template>
  <div class="wp-mascot-looks">
    <section v-if="colours.length" class="wp-mascot-looks__part">
      <h4 class="wp-mascot-looks__title">Colour</h4>
      <RadioGroup
        :model-value="coloured(pack)"
        :options="colours"
        variant="swatch"
        named
        :aria-label="`${pack.name}'s colour`"
        :test-prefix="`mascot-colour-${pack.id}`"
        @update:model-value="(id) => store.colour(pack.id, id)"
      />
    </section>
    <section class="wp-mascot-looks__part">
      <h4 class="wp-mascot-looks__title">Hats and outfits</h4>
      <ChoiceCards
        :model-value="store.wears(pack)"
        :options="outfits"
        compact
        :aria-label="`${pack.name}'s outfit`"
        :test-prefix="`mascot-wear-${pack.id}`"
        @update:model-value="(id) => store.wear(pack.id, id)"
      >
        <template #preview="{ option }">
          <MascotPicture :pack="pack" :wear="option.value" :colour="coloured(pack)" :size="68" />
        </template>
      </ChoiceCards>
      <p v-if="later.length" class="wp-mascot-looks__later" data-test="mascot-later">
        Still to come: {{ later.map((w) => `${w.name} (level ${w.level ?? 1})`).join(", ") }}.
      </p>
    </section>
  </div>
</template>

<style scoped>
.wp-mascot-looks { display: flex; flex-direction: column; gap: var(--wp-space-6); width: 100%; }
.wp-mascot-looks__part { min-width: 0; }
.wp-mascot-looks__title { margin: 0 0 var(--wp-space-3); font-size: var(--wp-text-base); line-height: var(--wp-line-base); font-weight: 600; }
.wp-mascot-looks__later { margin: var(--wp-space-4) 0 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-dim); }
</style>

<script setup lang="ts">
/**
 * What a mascot wears and its colour: the Looks tab of its drawer, and one
 * group per mascot in Settings › Mascots. What a higher level opens is listed
 * under the choices, so there is something to look forward to.
 */
import { computed } from "vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import RadioGroup from "@/kit/RadioGroup.vue";
import { inSeason, type Look, type Pack, type Slots } from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{ pack: Pack }>();
const { store, settings, opened, coloured } = useMascots();

const now = new Date();
const wearable = (w: Look): boolean => opened(w, props.pack) || inSeason(w, settings.value, now);
interface Rail { id: string; title: string; label: string; now: string; options: { value: string; label: string }[] }
/** Not an id a pack could use: Cobble has a look called "none". */
const NONE = "-";
const PARTS: { id: keyof Slots; title: string }[] = [
  { id: "head", title: "On the head" },
  { id: "neck", title: "Round the neck" },
  { id: "hand", title: "In the hand" },
  { id: "full", title: "Costume" },
];
const bare = computed(() => props.pack.wear[0].id);
/** One row of cards for each part of the body, or a single one when nothing goes together. */
const rails = computed<Rail[]>(() => {
  const { pack } = props;
  const name = store.value.nameOf(pack.id);
  const open = pack.wear.filter(wearable).map((w) => ({ value: w.id, label: w.name }));
  const { slots } = pack;
  if (!slots) return [{ id: "all", title: "Hats and outfits", label: `${name}'s outfit`, now: store.value.wears(pack), options: open }];
  return PARTS.map(({ id, title: usual }) => {
    const ids = slots[id] ?? [];
    const title = pack.slotNames?.[id] ?? usual;
    const own = open.filter((o) => ids.includes(o.value));
    return {
      id,
      title,
      label: `${name}: ${title.toLowerCase()}`,
      now: ids.find((x) => store.value.isOn(pack.id, x)) ?? NONE,
      // What it wears from the start can be a hat of its own (Cobble's), which then stands for "nothing else".
      options: ids.includes(bare.value) ? own : [{ value: NONE, label: id === "hand" ? "The hat's own" : "Nothing" }, ...own],
    };
  }).filter((rail) => rail.options.length > 1);
});
function pick(rail: Rail, id: string): void {
  // Picking what it already wears takes that one piece off and leaves the rest on.
  store.value.putOn(props.pack.id, id === NONE ? (rail.id === "full" ? bare.value : rail.now) : id);
}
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
    <section v-for="rail in rails" :key="rail.id" class="wp-mascot-looks__part">
      <h4 class="wp-mascot-looks__title">{{ rail.title }}</h4>
      <ChoiceCards
        :model-value="rail.now"
        :options="rail.options"
        compact
        :aria-label="rail.label"
        :test-prefix="`mascot-wear-${pack.id}`"
        @update:model-value="(id) => pick(rail, id)"
      >
        <template #preview="{ option }">
          <MascotPicture :pack="pack" :wear="option.value === NONE ? bare : option.value" :colour="coloured(pack)" :size="68" />
        </template>
      </ChoiceCards>
    </section>
    <p v-if="later.length" class="wp-mascot-looks__later" data-test="mascot-later">
      Still to come: {{ later.map((w) => `${w.name} (level ${w.level ?? 1})`).join(", ") }}.
    </p>
  </div>
</template>

<style scoped>
.wp-mascot-looks { display: flex; flex-direction: column; gap: var(--wp-space-6); width: 100%; }
.wp-mascot-looks__part { min-width: 0; }
.wp-mascot-looks__title { margin: 0 0 var(--wp-space-3); font-size: var(--wp-text-base); line-height: var(--wp-line-base); font-weight: 600; }
.wp-mascot-looks__later { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-dim); }
</style>

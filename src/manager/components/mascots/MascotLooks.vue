<script setup lang="ts">
/**
 * What a mascot wears and its colour: the Looks tab of its drawer, and one
 * group per mascot in Settings › Mascots. What it doesn't have yet is shown
 * under the choices of the same kind, with its rarity and its price.
 */
import { computed } from "vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import RadioGroup from "@/kit/RadioGroup.vue";
import type { Look, Pack, Slots } from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";
import { tierOf, type Tier } from "../../mascots/shop";
import MascotPicture from "./MascotPicture.vue";
import MascotShop from "./MascotShop.vue";

const props = defineProps<{ pack: Pack; folded?: boolean }>();
const { store, opened, shown, coloured } = useMascots();

interface Rail { id: string; title: string; label: string; now: string; options: { value: string; label: string }[]; shut: Look[] }
/** Not an id a pack could use: Cobble has a look called "none". */
const NONE = "-";
const PARTS: { id: keyof Slots; title: string }[] = [
  { id: "full", title: "Costumes" },
  { id: "head", title: "On the head" },
  { id: "neck", title: "Round the neck" },
  { id: "hand", title: "In the hand" },
];
const bare = computed(() => props.pack.wear[0].id);
/** One row of cards for each part of the body, or a single one when nothing goes together. */
const rails = computed<Rail[]>(() => {
  const { pack } = props;
  const name = store.value.nameOf(pack.id);
  const wear = shown(pack.wear, pack, "wear");
  const open = wear.filter((w) => opened(w, pack, "wear")).map((w) => ({ value: w.id, label: w.name }));
  const shut = wear.filter((w) => !opened(w, pack, "wear"));
  const { slots } = pack;
  if (!slots) return [{ id: "all", title: "Hats and outfits", label: `${name}'s outfit`, now: store.value.wears(pack), options: open, shut }];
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
      options: ids.includes(bare.value) ? own : [{ value: NONE, label: id === "hand" && title === usual ? "The hat's own" : "Nothing" }, ...own],
      shut: shut.filter((w) => ids.includes(w.id)),
    };
  }).filter((rail) => rail.options.length > 1 || rail.shut.length);
});
function pick(rail: Rail, id: string): void {
  // Picking what it already wears takes that one piece off and leaves the rest on.
  store.value.putOn(props.pack.id, id === NONE ? (rail.id === "full" ? bare.value : rail.now) : id);
}
const allColours = computed(() => shown(props.pack.colours, props.pack, "colours"));
const colours = computed(() => allColours.value.filter((c) => opened(c, props.pack, "colours"))
  .map((c) => ({ value: c.id, label: c.name, color: c.swatch })));
const shutColours = computed(() => allColours.value.filter((c) => !opened(c, props.pack, "colours")));
const tierOfId = (id: string): Tier | null => {
  const look = props.pack.wear.find((w) => w.id === id);
  return look ? tierOf(look) : null;
};
</script>

<template>
  <div class="wp-mascot-looks">
    <section v-if="colours.length" class="wp-mascot-looks__part">
      <h4 class="wp-mascot-looks__title">Colour</h4>
      <RadioGroup
        :model-value="coloured(pack)"
        :options="colours"
        class="wp-mascot-looks__colours"
        variant="swatch"
        named
        :aria-label="`${pack.name}'s colour`"
        :test-prefix="`mascot-colour-${pack.id}`"
        @update:model-value="(id) => store.colour(pack.id, id)"
      />
      <MascotShop v-if="shutColours.length" :folded="folded" :pack="pack" kind="colours" :things="shutColours" @bought="(id) => store.colour(pack.id, id)" />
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
          <span v-if="tierOfId(option.value)" class="wp-mascot-looks__tier" :title="tierOfId(option.value)?.label" :style="{ background: tierOfId(option.value)?.color }" />
          <MascotPicture :pack="pack" :wear="option.value === NONE ? bare : option.value" :colour="coloured(pack)" :size="68" />
        </template>
      </ChoiceCards>
      <MascotShop v-if="rail.shut.length" :folded="folded" :pack="pack" kind="wear" :things="rail.shut" @bought="(id) => store.putOn(pack.id, id)" />
    </section>
  </div>
</template>

<style scoped>
.wp-mascot-looks { display: flex; flex-direction: column; gap: var(--wp-space-6); width: 100%; }
.wp-mascot-looks__part { min-width: 0; }
.wp-mascot-looks__title { margin: 0 0 var(--wp-space-3); font-size: var(--wp-text-base); line-height: var(--wp-line-base); font-weight: 600; }
/* Equal columns, so a second row lines up with the first. */
.wp-mascot-looks__colours.wp-radio-group { display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); max-width: 640px; }
/* How rare it is, in the corner of its card. */
.wp-mascot-looks__part :deep(.wp-choice-card) { position: relative; }
.wp-mascot-looks__tier { position: absolute; top: 6px; right: 6px; width: 8px; height: 8px; border-radius: min(50%, var(--wp-radius-cap, 999px)); }
</style>

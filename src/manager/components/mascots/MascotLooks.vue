<script lang="ts">
import { ref } from "vue";
/** The kind you looked at last, for every mascot. */
const kindNow = ref("");
</script>

<script setup lang="ts">
/**
 * The wardrobe, one kind at a time: what it has, and what it could have.
 * Picking something it has puts it on. Picking anything else tries it on: the
 * mascot on the stage wears it, and the offer at the bottom sells it.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import ChoiceCards, { type ChoiceCardOption } from "@/kit/ChoiceCards.vue";
import { act, trying } from "../../mascots/acting";
import { byRarity, type Colour, type Look, type Pack, type Slots } from "../../mascots/player/pixel-mascots.mjs";
import { freeFrom, tierOf } from "../../mascots/shop";
import { useMascots } from "../../mascots/store";
import MascotCoins from "./MascotCoins.vue";
import MascotOffer from "./MascotOffer.vue";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{ pack: Pack }>();
const { store, settings, opened, shown, coloured } = useMascots();

interface Rack { id: string; title: string; label: string; now: string; things: Look[]; none: string }
/** Not an id a pack could use: Cobble has a look called "none". */
const NONE = "-";
const COLOURS = "colours";
const PARTS: { id: keyof Slots; title: string }[] = [
  { id: "head", title: "Head" }, { id: "neck", title: "Neck" }, { id: "hand", title: "Hand" }, { id: "full", title: "Costumes" },
];
const bare = computed(() => props.pack.wear[0].id);
const racks = computed<Rack[]>(() => {
  const { pack } = props;
  const name = store.value.nameOf(pack.id);
  const wear = byRarity(shown(pack.wear, pack, "wear"));
  const list: Rack[] = pack.slots
    ? PARTS.map(({ id, title: usual }) => {
      const ids = pack.slots?.[id] ?? [];
      const title = pack.slotNames?.[id] ?? usual;
      // What it wears from the start can be a hat of its own (Cobble's), which then stands for "nothing else".
      const none = ids.includes(bare.value) ? "" : id === "hand" && title === usual ? "The hat's own" : "Nothing";
      return { id, title, label: `${name}: ${title.toLowerCase()}`, now: ids.find((x) => store.value.isOn(pack.id, x)) ?? NONE, things: wear.filter((w) => ids.includes(w.id)), none };
    })
    : [{ id: "all", title: "Outfits", label: `${name}'s outfit`, now: store.value.wears(pack), things: wear, none: "" }];
  list.push({ id: COLOURS, title: "Colours", label: `${name}'s colour`, now: coloured(pack), things: byRarity(shown(pack.colours, pack, COLOURS)), none: "" });
  return list.filter((r) => r.things.length);
});
const rack = computed(() => racks.value.find((r) => r.id === kindNow.value) ?? racks.value[0]);
const type = computed(() => (rack.value.id === COLOURS ? COLOURS : "wear"));
const has = (thing: Look): boolean => opened(thing, props.pack, type.value);
const shut = (id: string): boolean => rack.value.things.some((t) => t.id === id && !has(t));
const about = (thing: Look): string => [tierOf(thing)?.label, !has(thing) && freeFrom(thing)].filter(Boolean).join(". ");

const options = computed<ChoiceCardOption[]>(() => [
  ...(rack.value.none ? [{ value: NONE, label: rack.value.none }] : []),
  ...rack.value.things.map((t) => ({ value: t.id, label: t.name, hint: about(t) || undefined })),
]);
const thingOf = (id: string): Look | undefined => rack.value.things.find((t) => t.id === id);
const swatchOf = (id: string): string | undefined => (type.value === COLOURS ? (thingOf(id) as Colour | undefined)?.swatch : undefined);

const tried = computed(() => (trying.value?.pet === props.pack.id && trying.value.kind === type.value ? thingOf(trying.value.id) : undefined));
const wearsNow = computed(() => {
  const on = store.value.wears(props.pack).split("+");
  return props.pack.wear.filter((w) => on.includes(w.id)).map((w) => w.name).join(", ");
});

function show(id: string): void {
  trying.value = null;
  kindNow.value = id;
}
function putOn(id: string): void {
  if (type.value === COLOURS) store.value.colour(props.pack.id, id);
  // Picking what it already wears takes that one piece off and leaves the rest on.
  else if (id === NONE) store.value.putOn(props.pack.id, rack.value.id === "full" ? bare.value : rack.value.now);
  else store.value.putOn(props.pack.id, id);
}
function pick(id: string): void {
  const thing = thingOf(id);
  if (thing && !has(thing)) {
    trying.value = { pet: props.pack.id, kind: type.value, id };
    return;
  }
  const back = !!tried.value && id === rack.value.now;
  trying.value = null;
  if (back) return;
  putOn(id);
  act(props.pack, "tap");
}
function bought(thing: Look): void {
  trying.value = null;
  putOn(thing.id);
  act(props.pack, "party");
}
</script>

<template>
  <div class="wp-mascot-looks">
    <div class="wp-mascot-looks__kinds" role="group" aria-label="What to change">
      <Button
        v-for="r in racks"
        :key="r.id"
        size="sm"
        :pressed="r.id === rack.id"
        :data-test="`mascot-kind-${r.id}`"
        @click="show(r.id)"
      >{{ r.title }}</Button>
    </div>
    <ChoiceCards
      :key="rack.id"
      :model-value="tried?.id ?? rack.now"
      :options="options"
      compact
      class="wp-mascot-looks__cards"
      :aria-label="rack.label"
      :test-prefix="type === COLOURS ? `mascot-colour-${pack.id}` : `mascot-wear-${pack.id}`"
      @update:model-value="pick"
    >
      <template #preview="{ option }">
        <span class="wp-mascot-looks__pic" :data-shut="shut(option.value) || undefined">
          <span v-if="swatchOf(option.value)" class="wp-mascot-looks__swatch" :style="{ background: swatchOf(option.value) }" />
          <MascotPicture v-else :pack="pack" :wear="option.value === NONE ? bare : option.value" :colour="coloured(pack)" :zoom="1.5" />
        </span>
        <template v-for="t in rack.things.filter((x) => x.id === option.value && tierOf(x))" :key="t.id">
          <span class="wp-mascot-looks__tier" :style="{ background: tierOf(t)?.color }" />
          <span v-if="!has(t)" class="wp-mascot-looks__price"><MascotCoins :n="store.priceOf(t)" /></span>
        </template>
      </template>
    </ChoiceCards>
    <div class="wp-mascot-looks__foot">
      <MascotOffer v-if="tried" :pack="pack" :kind="type" :thing="tried" cancel="Take off" @cancel="trying = null" @bought="bought(tried)" />
      <p v-else class="wp-mascot-looks__line">
        Wears: {{ wearsNow }}. {{ settings.unlocked ? "Pick something to put it on." : "Pick anything with a price to try it on first." }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.wp-mascot-looks { display: flex; flex-direction: column; gap: var(--wp-space-4); }
.wp-mascot-looks__kinds { display: flex; flex-wrap: wrap; gap: var(--wp-space-2); }
.wp-mascot-looks__cards.wp-choice-cards { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); }
.wp-mascot-looks__cards :deep(.wp-choice-card) { position: relative; text-align: center; }
/* All standing on one line, however tall they are. */
.wp-mascot-looks__pic { display: flex; align-items: flex-end; justify-content: center; height: 90px; }
.wp-mascot-looks__pic[data-shut] { opacity: 0.6; }
.wp-mascot-looks__cards :deep(.wp-choice-card:is(:hover, [aria-checked="true"])) .wp-mascot-looks__pic { opacity: 1; }
.wp-mascot-looks__swatch { width: 40px; height: 40px; margin: auto; border: 1px solid var(--wp-border); border-radius: min(50%, var(--wp-radius-cap, 999px)); }
/* How rare it is, in the corner of its card. */
.wp-mascot-looks__tier { position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: min(50%, var(--wp-radius-cap, 999px)); }
.wp-mascot-looks__price { position: absolute; top: 2px; left: 6px; font-size: var(--wp-text-xs); font-weight: 600; }
.wp-mascot-looks__foot { position: sticky; bottom: 0; margin-top: auto; padding: var(--wp-space-3) 0 var(--wp-space-4); background: var(--wp-bg-1); }
.wp-mascot-looks__line { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
</style>

<script setup lang="ts">
/** What a mascot doesn't have yet, the most common first: rarity, price, and the season that gives it away. */
import { computed } from "vue";
import Chip from "@/kit/Chip.vue";
import Disclosure from "@/kit/Disclosure.vue";
import { byRarity, type Look, type Pack } from "../../mascots/player/pixel-mascots.mjs";
import { freeFrom, tierOf, type Kind } from "../../mascots/shop";
import { useMascots } from "../../mascots/store";
import MascotBuy from "./MascotBuy.vue";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{
  pack: Pack;
  kind: Kind;
  things: Look[];
  /** Start closed: Settings lists every mascot one below the other. */
  folded?: boolean;
}>();
const emit = defineEmits<{ (e: "bought", id: string): void }>();
const { coloured } = useMascots();
const rows = computed(() => byRarity(props.things)
  .map((thing) => ({ thing, tier: tierOf(thing), when: freeFrom(thing) })));
/** A colour can be a small part of a drawing (Cobble's embers), so it is shown on its own too. */
const swatchOf = (thing: Look): string | undefined => (props.kind === "colours" ? props.pack.colours.find((c) => c.id === thing.id)?.swatch : undefined);
</script>

<template>
  <Disclosure :default-open="!folded" lazy size="sm" label="To collect" :count="rows.length" :trigger-attrs="{ 'data-test': `mascot-shop-${kind}-${things[0].id}` }" class="wp-mascot-shop">
    <ul class="wp-mascot-shop__list">
      <li v-for="{ thing, tier, when } in rows" :key="thing.id" class="wp-mascot-shop__card" :data-test="`mascot-shut-${thing.id}`">
        <span class="wp-mascot-shop__pic">
          <MascotPicture :pack="pack" :wear="kind === 'wear' ? thing.id : pack.wear[0].id" :colour="kind === 'colours' ? thing.id : coloured(pack)" :size="68" />
        </span>
        <span class="wp-mascot-shop__name"><span v-if="swatchOf(thing)" class="wp-mascot-shop__swatch" :style="{ background: swatchOf(thing) }" />{{ thing.name }}</span>
        <Chip v-if="tier" :color="tier.color">{{ tier.label }}</Chip>
        <small v-if="when" class="wp-mascot-shop__when">{{ when }}</small>
        <MascotBuy class="wp-mascot-shop__buy" :pack="pack" :kind="kind" :thing="thing" @bought="emit('bought', thing.id)" />
      </li>
    </ul>
  </Disclosure>
</template>

<style scoped>
.wp-mascot-shop { margin-top: var(--wp-space-3); }
.wp-mascot-shop__list {
  list-style: none; margin: var(--wp-space-2) 0 0; padding: 0;
  display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: var(--wp-space-3);
}
.wp-mascot-shop__card {
  display: flex; flex-direction: column; align-items: center; gap: var(--wp-space-2); min-width: 0; padding: var(--wp-space-3);
  border: 1px dashed var(--wp-border); border-radius: var(--wp-radius);
  font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); text-align: center;
}
.wp-mascot-shop__pic { opacity: 0.6; }
.wp-mascot-shop__card:hover .wp-mascot-shop__pic, .wp-mascot-shop__card:focus-within .wp-mascot-shop__pic { opacity: 1; }
.wp-mascot-shop__name { color: var(--wp-text-muted); }
.wp-mascot-shop__swatch { display: inline-block; width: 8px; height: 8px; margin-right: var(--wp-space-2); border-radius: min(50%, var(--wp-radius-cap, 999px)); }
.wp-mascot-shop__when { font-size: inherit; color: var(--wp-text-dim); }
/* The prices line up, whatever stands above them. */
.wp-mascot-shop__buy { margin-top: auto; }
</style>

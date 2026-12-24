<script setup lang="ts">
/** Where they may go: a small drawing of the manager with somebody at every place that is on, beside the switches. */
import { computed } from "vue";
import Checkbox from "@/kit/Checkbox.vue";
import type { Pack } from "../../mascots/player/pixel-mascots.mjs";
import { PLACES, useMascots } from "../../mascots/store";
import MascotPicture from "./MascotPicture.vue";

const { store, settings, coloured } = useMascots();
const on = (id: string): boolean => settings.value.places.includes(id);
/** The last place left stays ticked: they have to stand somewhere. */
const last = (id: string): boolean => settings.value.places.length === 1 && on(id);
function set(id: string, to: boolean): void {
  store.value.set({ places: PLACES.map((p) => p.id).filter((p) => (p === id ? to : on(p))) });
}

/** Yours first, then whoever else can be there. */
const standing = computed(() => {
  const mine = [...store.value.packs].sort((a, b) => Number(store.value.met.includes(b.id)) - Number(store.value.met.includes(a.id)));
  const spots: { id: string; can: (p: Pack) => boolean }[] = [
    { id: "ceiling", can: (p) => !!p.hang },
    { id: "messages", can: (p) => p.id === "gus" },
    { id: "cards", can: () => true },
    { id: "floor", can: () => true },
    { id: "chat", can: () => true },
  ];
  const taken = new Set<string>();
  return spots.flatMap(({ id, can }) => {
    const pack = mine.find((p) => can(p) && !taken.has(p.id));
    if (!pack) return [];
    taken.add(pack.id);
    return [{ id, pack, anim: id === "ceiling" ? pack.hang?.states.idle?.[0] ?? "" : "" }];
  });
});
</script>

<template>
  <div class="wp-mascot-places">
    <div class="wp-mascot-places__map" aria-hidden="true">
      <span class="wp-mascot-places__bar" />
      <span class="wp-mascot-places__nav" />
      <span class="wp-mascot-places__card" />
      <span class="wp-mascot-places__card wp-mascot-places__card--two" />
      <span class="wp-mascot-places__chat"><span class="wp-mascot-places__said" /><span class="wp-mascot-places__box" /></span>
      <span v-for="s in standing" :key="s.id" class="wp-mascot-places__who" :data-at="s.id" :data-off="!on(s.id) || undefined">
        <MascotPicture :pack="s.pack" :wear="store.wears(s.pack)" :colour="coloured(s.pack)" :anim="s.anim" :size="36" />
      </span>
    </div>
    <div class="wp-mascot-places__list">
      <Checkbox
        v-for="p in PLACES"
        :key="p.id"
        :model-value="on(p.id)"
        :label="p.label"
        :disabled="last(p.id)"
        :data-test="`mascots-place-${p.id}`"
        @update:model-value="(to) => set(p.id, to)"
      />
    </div>
  </div>
</template>

<style scoped>
.wp-mascot-places { display: flex; flex-wrap: wrap; align-items: center; gap: var(--wp-space-5) var(--wp-space-6); }
.wp-mascot-places__list { display: grid; gap: var(--wp-space-3); }
.wp-mascot-places__map { position: relative; flex: none; width: 320px; max-width: 100%; height: 190px; overflow: hidden; border: 1px solid var(--wp-border); border-radius: var(--wp-radius); background: var(--wp-bg-0, var(--wp-bg)); }
.wp-mascot-places__map > span { position: absolute; }
.wp-mascot-places__bar { inset: 0 0 auto; height: 14px; border-bottom: 1px solid var(--wp-border); background: var(--wp-bg-2); }
.wp-mascot-places__nav { inset: 14px auto 0 0; width: 44px; border-right: 1px solid var(--wp-border); background: var(--wp-bg-1); }
.wp-mascot-places__card { left: 56px; top: 98px; width: 64px; height: 36px; border: 1px solid var(--wp-border); border-radius: min(4px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-2); }
.wp-mascot-places__card--two { left: 130px; }
.wp-mascot-places__chat { inset: 14px 0 0 auto; width: 104px; border-left: 1px solid var(--wp-border); background: var(--wp-bg-1); }
.wp-mascot-places__chat > span { position: absolute; right: 8px; border-radius: min(4px, var(--wp-radius-cap, 999px)); }
.wp-mascot-places__said { top: 58px; width: 62px; height: 18px; background: color-mix(in oklab, var(--wp-accent-500) 35%, var(--wp-bg-2)); }
.wp-mascot-places__box { bottom: 8px; left: 8px; height: 28px; border: 1px solid var(--wp-border); background: var(--wp-bg-2); }
.wp-mascot-places__who { translate: -50% 0; transition: opacity 160ms; }
.wp-mascot-places__who[data-off] { opacity: 0.16; }
.wp-mascot-places__who[data-at="ceiling"] { left: 84px; top: 14px; }
.wp-mascot-places__who[data-at="cards"] { left: 162px; bottom: 90px; }
.wp-mascot-places__who[data-at="floor"] { left: 90px; bottom: 0; }
.wp-mascot-places__who[data-at="messages"] { left: 278px; bottom: 116px; }
.wp-mascot-places__who[data-at="chat"] { left: 264px; bottom: 36px; }
</style>

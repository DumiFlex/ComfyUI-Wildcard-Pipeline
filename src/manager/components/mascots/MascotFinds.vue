<script setup lang="ts">
/** The secrets a mascot has been caught at, and its achievements. */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import ProgressBar from "@/kit/ProgressBar.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import WpTabs from "@/kit/WpTabs.vue";
import { achievementsOf, medalDay, secretsOf, type Pack, type SecretState } from "../../mascots/player/pixel-mascots.mjs";
import { act } from "../../mascots/acting";
import { mutePageEgg, PAGE_EGGS, pageEggs } from "../../mascots/page-eggs";
import { playPageEgg } from "../../mascots/page-watch";
import { useMascots } from "../../mascots/store";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{ pack: Pack }>();
const { store, settings, own } = useMascots();
const part = ref<"secrets" | "achievements" | "pages">("secrets");

/** What the medal is made of so far. */
const METALS = { bronze: "Bronze", silver: "Silver", gold: "Gold" };

const pet = computed(() => store.value.pet(props.pack.id));
const free = computed(() => !!pet.value && store.value.world?.mode() !== "hidden");
/** Found ones first; the order stays the pack's otherwise. */
const secrets = computed(() => [...secretsOf(props.pack, own(props.pack))].sort((a, b) => Number(b.found) - Number(a.found)));
const badges = computed(() => [...achievementsOf(props.pack, own(props.pack))]
  .sort((a, b) => Number(b.got) - Number(a.got) || b.n / b.of - a.n / a.of));
/** These belong to the pages, so they are the same whoever you look at. */
const pages = computed(() => PAGE_EGGS
  .map((e) => ({ ...e, found: pageEggs.value.found.includes(e.id), alone: !pageEggs.value.muted.includes(e.id) }))
  .sort((a, b) => Number(b.found) - Number(a.found)));
const tallies = computed(() => ({
  secrets: [secrets.value.filter((s) => s.found).length, secrets.value.length],
  achievements: [badges.value.filter((b) => b.got).length, badges.value.length],
  pages: [pages.value.filter((e) => e.found).length, pages.value.length],
}));
const parts = computed(() => ([["secrets", "Secrets"], ["achievements", "Achievements"], ["pages", "Pages"]] as const)
  .map(([id, label]) => ({ id, label: `${label} ${tallies.value[id].join("/")}` })));
const tally = computed(() => {
  const [have, all] = tallies.value[part.value];
  return { have, all, left: have < all ? `${all - have} to go` : "All of them" };
});
/** It plays on the page, and on the stage too when the drawing is its own. */
function again(s: SecretState): void {
  pet.value?.secret(s.id);
  act(props.pack, s.id, { wear: s.wear?.[0] });
}
const alone = (s: SecretState): boolean => !settings.value.muted.includes(`${props.pack.id}:${s.id}`);
const hint = (s: SecretState): string => (s.locked ? `Level ${s.level ?? 1}` : s.hint);
</script>

<template>
  <div class="wp-mascot-finds">
    <WpTabs v-model="part" :tabs="parts" size="sm" aria-label="Secrets, achievements or pages" test-prefix="mascot-finds" />
    <div class="wp-mascot-finds__tally" data-test="mascot-tally">
      <ProgressBar :value="tally.have" :max="tally.all" :label="`${tally.have} of ${tally.all}`" size="sm" />{{ tally.left }}
    </div>
    <template v-if="part === 'pages'">
      <p class="wp-mascot-finds__help">Hidden on the pages of the manager. Whoever is free plays them, and one you find is found for all of them.</p>
      <ul class="wp-mascot-finds__list">
        <li v-for="e in pages" :key="e.id" class="wp-mascot-finds__row" :data-test="`mascot-page-${e.id}`">
          <span class="wp-mascot-finds__name">{{ e.found ? e.name : "???" }}<small>{{ e.found ? e.about : e.hint }}</small></span>
          <template v-if="e.found">
            <Button
              size="sm"
              variant="ghost"
              icon="pi-play"
              :disabled="!free"
              :aria-label="`Show ${e.name} again`"
              @click="playPageEgg(store, e.id, pet)"
            />
            <WpSwitch
              v-tooltip="e.alone ? 'Happens by itself' : 'Only when you play it'"
              :model-value="e.alone"
              size="md"
              :aria-label="`${e.name} happens by itself`"
              :data-test="`mascot-page-alone-${e.id}`"
              @update:model-value="(on) => mutePageEgg(e.id, !on)"
            />
          </template>
        </li>
      </ul>
    </template>
    <template v-else-if="part === 'secrets'">
      <p class="wp-mascot-finds__help">They happen on their own, or when you do something clever. Play one you have found to see it again. Switch it off, and it only plays when you press that.</p>
      <ul class="wp-mascot-finds__list">
        <li v-for="s in secrets" :key="s.id" class="wp-mascot-finds__row" :data-shut="!s.found || undefined">
          <span class="wp-mascot-finds__pic">
            <MascotPicture :pack="pack" :anim="s.found ? s.id : ''" :wear="s.wear?.[0] ?? pack.wear[0].id" :size="64" />
          </span>
          <span class="wp-mascot-finds__name">{{ s.found ? s.name : "???" }}<small>{{ hint(s) }}</small></span>
          <Button
            v-if="s.found && !s.on"
            size="sm"
            variant="ghost"
            icon="pi-play"
            :disabled="!free"
            :aria-label="`Show ${s.name} again`"
            @click="again(s)"
          />
          <WpSwitch
            v-if="s.found"
            v-tooltip="alone(s) ? 'Happens by itself' : 'Only when you play it'"
            :model-value="alone(s)"
            size="md"
            :aria-label="`${s.name} happens by itself`"
            :data-test="`mascot-alone-${s.id}`"
            @update:model-value="(on) => store.mute(pack.id, s.id, !on)"
          />
        </li>
      </ul>
    </template>
    <template v-else>
      <p class="wp-mascot-finds__help">Every one is a medal. Most start in bronze and go on to silver and gold.</p>
      <ul class="wp-mascot-finds__list">
        <li v-for="b in badges" :key="b.id" class="wp-mascot-finds__row">
          <span class="wp-mascot-finds__pic"><MascotPicture :pack="pack" :badge="b.id" :got="b.metal" :size="48" /></span>
          <span class="wp-mascot-finds__name">
            {{ b.name }}<small>{{ b.metal ? `${METALS[b.metal]}. ${b.done ? "" : "Next: "}` : "" }}{{ b.how }}</small>
            <ProgressBar v-if="!b.done && b.of > 1" :value="b.n" :max="b.of" size="sm" :label="b.name" />
          </span>
          <span class="wp-mascot-finds__far">{{ b.done ? medalDay(b.at) || "Reached" : `${b.n} of ${b.of}` }}</span>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.wp-mascot-finds { display: flex; flex-direction: column; gap: var(--wp-space-4); padding-bottom: var(--wp-space-5); }
.wp-mascot-finds__tally { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: var(--wp-space-4); font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-muted); }
.wp-mascot-finds__help { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
.wp-mascot-finds__list { list-style: none; margin: 0; padding: 0; }
.wp-mascot-finds__row {
  display: flex;
  align-items: center;
  gap: var(--wp-space-4);
  min-height: 56px;
  padding: var(--wp-space-3) 0;
  border-top: 1px solid var(--wp-border);
}
.wp-mascot-finds__pic { flex: 0 0 64px; }
.wp-mascot-finds__row[data-shut] .wp-mascot-finds__pic { filter: contrast(0); opacity: 0.35; }
.wp-mascot-finds__name { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--wp-space-1); font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); }
.wp-mascot-finds__name small { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-dim); }
.wp-mascot-finds__far { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-muted); white-space: nowrap; }
</style>

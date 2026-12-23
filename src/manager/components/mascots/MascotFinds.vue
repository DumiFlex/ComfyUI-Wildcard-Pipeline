<script setup lang="ts">
/** The secrets a mascot has been caught at, and its achievements. */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import ProgressBar from "@/kit/ProgressBar.vue";
import WpSegmented from "@/kit/WpSegmented.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import { achievementsOf, secretsOf, type Pack, type SecretState } from "../../mascots/player/pixel-mascots.mjs";
import { mutePageEgg, PAGE_EGGS, pageEggs } from "../../mascots/page-eggs";
import { playPageEgg } from "../../mascots/page-watch";
import { useMascots } from "../../mascots/store";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{ pack: Pack }>();
const { store, settings, own } = useMascots();
const part = ref<"secrets" | "achievements" | "pages">("secrets");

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
const PARTS = [
  { value: "secrets" as const, label: "Secrets" },
  { value: "achievements" as const, label: "Achievements" },
  { value: "pages" as const, label: "Pages" },
];
const tally = computed(() => {
  if (part.value === "achievements") return `${badges.value.filter((b) => b.got).length} of ${badges.value.length} reached.`;
  const list = part.value === "pages" ? pages.value : secrets.value;
  return `${list.filter((x) => x.found).length} of ${list.length} found.`;
});
const alone = (s: SecretState): boolean => !settings.value.muted.includes(`${props.pack.id}:${s.id}`);
const hint = (s: SecretState): string => (s.locked ? `Level ${s.level ?? 1}` : s.hint);
</script>

<template>
  <div class="wp-mascot-finds">
    <WpSegmented v-model="part" :options="PARTS" block aria-label="Secrets, achievements or pages" test-prefix="mascot-finds" />
    <template v-if="part === 'pages'">
      <p class="wp-mascot-finds__help"><b data-test="mascot-tally">{{ tally }}</b> Hidden on the pages of the manager. Whoever is free plays them, and one you find is found for all of them.</p>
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
      <p class="wp-mascot-finds__help"><b data-test="mascot-tally">{{ tally }}</b> They happen on their own, or when you do something clever. Play one you have found to see it again. Switch it off, and it only plays when you press that.</p>
      <ul class="wp-mascot-finds__list">
        <li v-for="s in secrets" :key="s.id" class="wp-mascot-finds__row" :data-shut="!s.found || undefined">
          <span class="wp-mascot-finds__pic">
            <MascotPicture :pack="pack" :anim="s.found ? s.id : ''" :wear="s.wear?.[0] ?? 'plain'" :size="44" />
          </span>
          <span class="wp-mascot-finds__name">{{ s.found ? s.name : "???" }}<small>{{ hint(s) }}</small></span>
          <Button
            v-if="s.found && !s.on"
            size="sm"
            variant="ghost"
            icon="pi-play"
            :disabled="!free"
            :aria-label="`Show ${s.name} again`"
            @click="pet?.secret(s.id)"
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
      <p class="wp-mascot-finds__help"><b data-test="mascot-tally">{{ tally }}</b> Each one gives a little experience.</p>
      <ul class="wp-mascot-finds__list">
        <li v-for="b in badges" :key="b.id" class="wp-mascot-finds__row">
          <span class="wp-mascot-finds__pic"><MascotPicture :pack="pack" :badge="b.id" :got="b.got" :size="48" /></span>
          <span class="wp-mascot-finds__name">
            {{ b.name }}<small>{{ b.how }}</small>
            <ProgressBar v-if="!b.got && b.of > 1" :value="b.n" :max="b.of" size="sm" :label="b.name" />
          </span>
          <span class="wp-mascot-finds__far">{{ b.got ? "Reached" : `${b.n} of ${b.of}` }}</span>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.wp-mascot-finds { display: flex; flex-direction: column; gap: var(--wp-space-4); }
.wp-mascot-finds__help { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
.wp-mascot-finds__help b { font-weight: 600; color: var(--wp-text); }
.wp-mascot-finds__list { list-style: none; margin: 0; padding: 0; }
.wp-mascot-finds__row {
  display: flex;
  align-items: center;
  gap: var(--wp-space-4);
  min-height: 56px;
  padding: var(--wp-space-3) 0;
  border-top: 1px solid var(--wp-border);
}
.wp-mascot-finds__pic { flex: 0 0 48px; }
.wp-mascot-finds__row[data-shut] .wp-mascot-finds__pic { filter: contrast(0); opacity: 0.35; }
.wp-mascot-finds__name { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--wp-space-1); font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); }
.wp-mascot-finds__name small { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-dim); }
.wp-mascot-finds__far { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-muted); white-space: nowrap; }
</style>

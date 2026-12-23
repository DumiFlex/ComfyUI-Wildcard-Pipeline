<script lang="ts">
import { ref } from "vue";
/** Stays as you left it: starting a scene closes the panel. */
const more = ref(false);
</script>

<script setup lang="ts">
/** Name, level, snacks and things to do together. */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import Disclosure from "@/kit/Disclosure.vue";
import Input from "@/kit/Input.vue";
import ProgressBar from "@/kit/ProgressBar.vue";
import { useToast } from "@/kit/useToast";
import { MAX_LEVEL, progress, type Food, type Pack } from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";
import MascotChoose from "./MascotChoose.vue";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{ pack: Pack }>();
const { store, settings, own: ownOf, level: levelOf, opened, coloured } = useMascots();

const own = computed(() => ownOf(props.pack));
const level = computed(() => levelOf(props.pack));
const pet = computed(() => store.value.pet(props.pack.id));
const hidden = computed(() => store.value.world?.mode() === "hidden");
const free = computed(() => !!pet.value && !hidden.value);
const quiet = computed(() => settings.value.quiet !== "off");
const toast = useToast();
const HUNGRY_AFTER = 90;
const GROUP_NAMES: Record<string, string> = {
  party: "Have a party",
  heroes: "Heroes, assemble",
  race: "Run a race",
  snow: "Snowball fight",
};
/** What they do to each other: whoever has it in mind starts it, not the one whose panel this is. */
const PRANK_NAMES: Record<string, string> = {
  chase: "Start a chase",
  wake: "Wake the sleeper",
  fish: "Steal a fish",
  ice: "Slip on the ice",
  lullaby: "Sing everyone to sleep",
  tower: "Build a tower",
  campfire: "Sit round a campfire",
  fountain: "Ride the fountain",
  bath: "Take a bath together",
  ride: "Give somebody a ride",
  hat: "Take somebody's hat",
  tongue: "Snatch a snack",
  hide: "Play hide and seek",
  goal: "Play football",
  copy: "Copy somebody",
  band: "Start a band",
  story: "Tell a story",
  photo: "Take a group photo",
  yawn: "Pass on a yawn",
  share: "Share a snack",
  sit: "Sit together",
  huff: "Bicker about room",
  revenge: "Get their own back",
  steal: "Steal somebody's surprise",
};
const pranks = computed(() => {
  const together = store.value.world?.together;
  const out = settings.value.pets;
  return together && out.length > 1 ? Object.keys(PRANK_NAMES).filter((id) => together.possible(id, out)) : [];
});
const group = computed(() => (settings.value.pets.length > 1
  ? (store.value.world?.together.choices ?? []).filter((id) => GROUP_NAMES[id])
  : []));

/** How it gets along with the others: they remember who shares and who honks. */
const company = computed(() => {
  const together = store.value.world?.together;
  const named = (tie: string): string => store.value.met
    .filter((id) => id !== props.pack.id && together?.tie(props.pack.id, id) === tie)
    .map((id) => store.value.nameOf(id))
    .join(", ");
  const friends = named("friends");
  const rivals = named("rivals");
  return [friends && `Friends with ${friends}.`, rivals && `Not on speaking terms with ${rivals}.`].filter(Boolean).join(" ");
});

const levelLine = computed(() => (level.value >= MAX_LEVEL
  ? `Level ${level.value}, as high as it goes`
  : `Level ${level.value}, ${Math.floor(progress(own.value.xp) * 100)}% to the next`));
/** What the next level brings, so there is a reason to get there. */
const nextUp = computed(() => {
  const { pack } = props;
  if (settings.value.unlocked || level.value >= MAX_LEVEL) return "";
  const news = [...pack.wear, ...pack.colours, ...pack.foods].filter((x) => x.level === level.value + 1).map((x) => x.name);
  return news.length ? `Next: ${news.join(", ")}` : "";
});
const count = (key: string): number => own.value.n[key] ?? 0;

function rename(name: string): void {
  store.value.edit((save) => { save.pets[props.pack.id].name = name.slice(0, 24); });
}
function snackLine(food: Food): string {
  return opened(food, props.pack) ? `${own.value.snacks[food.id] ?? 0} left` : `Level ${food.level ?? 1}`;
}
function feed(food: Food): void {
  pet.value?.feed(food.id);
  store.value.show(props.pack.id);
}
function playTogether(id: string): void {
  const together = store.value.world?.together;
  if (!pet.value || !together) return;
  const prank = id in PRANK_NAMES;
  if (prank ? !together.ready(id, null, true) : !together.others(pet.value, true).length) {
    toast.push({ severity: "info", summary: "The others are busy", detail: "Try again in a moment." });
    return;
  }
  const lead = prank ? null : pet.value;
  store.value.show(null);
  // Closing the panel widens the floor and moves everybody on it, which breaks off a scene that has already begun.
  requestAnimationFrame(() => requestAnimationFrame(() => together.play(id, lead, true)));
}
function ball(): void {
  store.value.world?.ball(pet.value);
  store.value.show(props.pack.id);
}
</script>

<template>
  <div class="wp-mascot-care">
    <MascotChoose />
    <div class="wp-mascot-care__who">
      <div class="wp-mascot-care__pic">
        <MascotPicture :pack="pack" :wear="store.wears(pack)" :colour="coloured(pack)" :size="96" />
      </div>
      <div class="wp-mascot-care__facts">
        <Input
          :model-value="own.name"
          :placeholder="pack.name"
          aria-label="Name"
          data-test="mascot-name"
          @update:model-value="rename"
        />
        <ProgressBar :value="progress(own.xp) * 100" :label="levelLine" size="sm" />
        <p class="wp-mascot-care__line">{{ levelLine }}</p>
        <p v-if="nextUp" class="wp-mascot-care__line" data-test="mascot-next-look">{{ nextUp }}</p>
        <p class="wp-mascot-care__line">
          Fed {{ count("feed") }} times, played {{ count("play") }} times, days in a row: {{ own.days || 1 }}
        </p>
        <p v-if="company" class="wp-mascot-care__line" data-test="mascot-company">{{ company }}</p>
        <p v-if="settings.hunger" class="wp-mascot-care__line">
          {{ own.empty >= HUNGRY_AFTER ? "Could eat something" : "Well fed" }}
        </p>
      </div>
    </div>

    <p v-if="hidden" class="wp-mascot-care__line">Quiet mode is hiding them right now.</p>

    <section>
      <h4 class="wp-mascot-care__title">Do something</h4>
      <div class="wp-mascot-care__acts">
        <Button size="sm" :disabled="!free" data-test="mascot-ball" @click="ball">
          {{ store.world?.toy ? "Put the ball away" : "Play ball" }}
        </Button>
        <Button size="sm" :disabled="!free || !settings.things" @click="pet?.fetch()">Bring me something</Button>
        <Button size="sm" :disabled="!free" @click="pet?.trick()">Show a trick</Button>
        <Button size="sm" :pressed="quiet" data-test="mascot-quiet" @click="store.set({ quiet: quiet ? 'off' : 'peek' })">
          {{ quiet ? "End quiet" : "Quiet for now" }}
        </Button>
      </div>
    </section>

    <section>
      <h4 class="wp-mascot-care__title">Snacks</h4>
      <p class="wp-mascot-care__line">
        Saving your work earns snacks. A mascot that hasn't eaten for a while only daydreams about food; it never starves.
      </p>
      <ul class="wp-mascot-care__snacks">
        <li v-for="food in pack.foods" :key="food.id" class="wp-mascot-care__snack" :data-shut="!opened(food, pack) || undefined">
          <span class="wp-mascot-care__food"><MascotPicture :pack="pack" :thing="food.id" :size="32" /></span>
          <span class="wp-mascot-care__name">{{ food.name }}<small>{{ snackLine(food) }}</small></span>
          <Button
            v-if="opened(food, pack)"
            size="sm"
            :disabled="!own.snacks[food.id] || !free"
            :aria-label="`Give ${food.name}`"
            :data-test="`mascot-feed-${food.id}`"
            @click="feed(food)"
          >Give</Button>
        </li>
      </ul>
    </section>

    <section v-if="pack.acts?.length">
      <h4 class="wp-mascot-care__title">Special moves</h4>
      <div class="wp-mascot-care__acts">
        <Button
          v-for="act in pack.acts"
          :key="act.id"
          size="sm"
          :disabled="!free"
          :data-test="`mascot-act-${act.id}`"
          @click="pet?.special(act.id)"
        >{{ act.name }}</Button>
      </div>
    </section>

    <section v-if="group.length">
      <h4 class="wp-mascot-care__title">All together</h4>
      <p class="wp-mascot-care__line">The others come over from wherever they are.</p>
      <div class="wp-mascot-care__acts wp-mascot-care__acts--below">
        <Button
          v-for="id in group"
          :key="id"
          size="sm"
          :disabled="!free"
          :data-test="`mascot-group-${id}`"
          @click="playTogether(id)"
        >{{ GROUP_NAMES[id] }}</Button>
      </div>
      <Disclosure
        v-if="pranks.length"
        v-model:open="more"
        class="wp-mascot-care__acts--below"
        label="What they get up to with each other"
        size="sm"
        :count="pranks.length"
        :trigger-attrs="{ 'data-test': 'mascot-pranks' }"
      >
        <div class="wp-mascot-care__acts">
          <Button
            v-for="id in pranks"
            :key="id"
            size="sm"
            :disabled="!free"
            :data-test="`mascot-group-${id}`"
            @click="playTogether(id)"
          >{{ PRANK_NAMES[id] }}</Button>
        </div>
      </Disclosure>
    </section>
  </div>
</template>

<style scoped>
.wp-mascot-care { display: flex; flex-direction: column; gap: var(--wp-space-6); }
.wp-mascot-care__who { display: flex; gap: var(--wp-space-5); align-items: center; }
.wp-mascot-care__pic { flex: 0 0 104px; }
.wp-mascot-care__facts { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--wp-space-3); }
.wp-mascot-care__line { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
.wp-mascot-care__title { margin: 0 0 var(--wp-space-3); font-size: var(--wp-text-base); line-height: var(--wp-line-base); font-weight: 600; }
.wp-mascot-care__acts { display: flex; flex-wrap: wrap; gap: var(--wp-space-3); }
.wp-mascot-care__acts--below { margin-top: var(--wp-space-3); }
.wp-mascot-care__snacks {
  list-style: none;
  margin: var(--wp-space-3) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: var(--wp-space-3);
}
.wp-mascot-care__snack {
  display: flex;
  align-items: center;
  gap: var(--wp-space-3);
  min-width: 0;
  padding: var(--wp-space-3);
  border: 1px solid var(--wp-border);
  border-radius: min(8px, var(--wp-radius-cap, 999px));
}
.wp-mascot-care__snack[data-shut] .wp-mascot-care__food { opacity: 0.4; }
.wp-mascot-care__food { flex: 0 0 40px; }
.wp-mascot-care__name { flex: 1; min-width: 0; display: flex; flex-direction: column; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); }
.wp-mascot-care__name small { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-dim); }
</style>

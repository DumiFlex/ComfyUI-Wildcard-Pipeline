<script lang="ts">
import { ref } from "vue";
/** Stays as you left it: starting a scene closes the panel. */
const kindNow = ref("");
</script>

<script setup lang="ts">
/** Snacks, tricks and things to do together. */
import { computed } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import WpTabs, { type TabItem } from "@/kit/WpTabs.vue";
import { useToast } from "@/kit/useToast";
import { act } from "../../mascots/acting";
import { byRarity, type Act, type Food, type Pack } from "../../mascots/player/pixel-mascots.mjs";
import { mascotPanel } from "../../mascots/panel";
import { useMascots } from "../../mascots/store";
import { mascotsOn, setMascotsOn } from "../../mascots/switch";
import { tierOf } from "../../mascots/shop";
import MascotCoins from "./MascotCoins.vue";
import MascotOffer from "./MascotOffer.vue";
import MascotPicture from "./MascotPicture.vue";

const props = defineProps<{ pack: Pack; inPanel?: boolean }>();
const emit = defineEmits<{ (e: "invite"): void }>();
const { store, settings, own: ownOf, opened, shown } = useMascots();

const own = computed(() => ownOf(props.pack));
const name = computed(() => store.value.nameOf(props.pack.id));
const pet = computed(() => store.value.pet(props.pack.id));
const hidden = computed(() => store.value.world?.mode() === "hidden");
const free = computed(() => !!pet.value && !hidden.value);
const isOut = computed(() => settings.value.pets.includes(props.pack.id));
const toast = useToast();
const HUNGRY_AFTER = 90;

type Kind = "games" | "cosy" | "pranks";
const KINDS: TabItem<Kind>[] = [{ id: "games", label: "Games" }, { id: "cosy", label: "Cosy" }, { id: "pranks", label: "Pranks" }];
/** What they do together. `lead`: the one whose panel this is starts it; anything else is up to whoever has it in mind. */
const SCENES: Record<string, { name: string; kind: Kind; lead?: boolean }> = {
  race: { name: "Run a race", kind: "games", lead: true },
  heroes: { name: "Heroes, assemble", kind: "games", lead: true },
  snow: { name: "Snowball fight", kind: "games", lead: true },
  goal: { name: "Play football", kind: "games" },
  hide: { name: "Play hide and seek", kind: "games" },
  tower: { name: "Build a tower", kind: "games" },
  chase: { name: "Start a chase", kind: "games" },
  ice: { name: "Slip on the ice", kind: "games" },
  fountain: { name: "Ride the fountain", kind: "games" },
  ride: { name: "Give somebody a ride", kind: "games" },
  copy: { name: "Copy somebody", kind: "games" },
  party: { name: "Have a party", kind: "cosy", lead: true },
  campfire: { name: "Sit round a campfire", kind: "cosy" },
  carol: { name: "Sing a carol", kind: "cosy" },
  band: { name: "Start a band", kind: "cosy" },
  story: { name: "Tell a story", kind: "cosy" },
  listen: { name: "Listen to music", kind: "cosy" },
  photo: { name: "Take a group photo", kind: "cosy" },
  sit: { name: "Sit together", kind: "cosy" },
  share: { name: "Share a snack", kind: "cosy" },
  bath: { name: "Take a bath together", kind: "cosy" },
  lullaby: { name: "Sing everyone to sleep", kind: "cosy" },
  yawn: { name: "Pass on a yawn", kind: "cosy" },
  morning: { name: "Say good morning", kind: "cosy" },
  setfree: { name: "Let the fish go", kind: "cosy" },
  wake: { name: "Wake the sleeper", kind: "pranks" },
  peck: { name: "Set the bird on somebody", kind: "pranks" },
  nest: { name: "Move into a hat", kind: "pranks" },
  squatter: { name: "Take over a nest", kind: "pranks" },
  housecall: { name: "Visit the small house", kind: "cosy" },
  spell: { name: "Enchant a snack", kind: "pranks" },
  hatjet: { name: "Juggle a hat", kind: "pranks" },
  fish: { name: "Steal a fish", kind: "pranks" },
  hat: { name: "Take somebody's hat", kind: "pranks" },
  tongue: { name: "Snatch a snack", kind: "pranks" },
  huff: { name: "Bicker about room", kind: "pranks" },
  revenge: { name: "Get their own back", kind: "pranks" },
  steal: { name: "Steal somebody's surprise", kind: "pranks" },
  block: { name: "Stand in the way", kind: "pranks" },
  unplug: { name: "Pull the plug", kind: "pranks" },
  soak: { name: "Rain on somebody", kind: "pranks" },
  shock: { name: "Give a small shock", kind: "pranks" },
  behind: { name: "Tap and hide", kind: "pranks" },
  shove: { name: "Shove somebody along", kind: "pranks" },
};
const scenes = computed(() => {
  const together = store.value.world?.together;
  const out = settings.value.pets;
  if (!together || out.length < 2) return [];
  const fit = together.scenes(out);
  return Object.keys(SCENES).filter((id) => fit.includes(id));
});
const kinds = computed(() => KINDS.filter((k) => scenes.value.some((id) => SCENES[id].kind === k.id)));
const kind = computed(() => (kinds.value.find((k) => k.id === kindNow.value) ?? kinds.value[0])?.id);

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

const count = (key: string): number => own.value.n[key] ?? 0;
const facts = computed(() => [
  settings.value.hunger && (own.value.empty >= HUNGRY_AFTER ? "Could eat something." : "Well fed."),
  `Fed ${count("feed")} times, played ${count("play")} times, days in a row: ${own.value.days || 1}.`,
].filter(Boolean).join(" "));

const foods = computed(() => byRarity(shown(props.pack.foods, props.pack, "foods")));
const wanted = ref("");
const want = computed(() => foods.value.find((f) => f.id === wanted.value && !opened(f, props.pack, "foods")));

function snack(food: Food): void {
  if (!opened(food, props.pack, "foods")) {
    wanted.value = wanted.value === food.id ? "" : food.id;
    return;
  }
  pet.value?.feed(food.id);
  act(props.pack, food.after ?? food.eat, { item: food.id, skip: food.skip });
  store.value.tell();
}
function ball(): void {
  if (!store.value.world?.toy) act(props.pack, "kick");
  store.value.world?.ball(pet.value);
  store.value.tell();
}
function trick(): void {
  pet.value?.trick();
  act(props.pack, "moment");
}
function special(move: Act): void {
  pet.value?.special(move.id);
  const anim = [move.play, move.id].find((x): x is string => typeof x === "string" && x in props.pack.anims);
  act(props.pack, anim ?? "moment");
}
function playTogether(id: string): void {
  const together = store.value.world?.together;
  if (!pet.value || !together) return;
  const lead = SCENES[id].lead ? pet.value : null;
  if (lead ? !together.others(lead, true).length : !together.ready(id, null, true)) {
    toast.push({ severity: "info", summary: "The others are busy", detail: "Try again in a moment." });
    return;
  }
  if (props.inPanel) mascotPanel.value = false;
  // Closing the panel widens the floor and moves everybody on it, which breaks off a scene that has already begun.
  requestAnimationFrame(() => requestAnimationFrame(() => together.play(id, lead, true)));
}
function comeOut(): void {
  const pets = store.value.packs.map((p) => p.id).filter((id) => id === props.pack.id || settings.value.pets.includes(id));
  store.value.set({ pets });
  if (!mascotsOn.value) setMascotsOn(true);
}
</script>

<template>
  <div class="wp-mascot-care">
    <Banner v-if="inPanel && store.room" tone="info" data-test="mascot-invite">
      Somebody new can move in.
      <template #actions><Button size="sm" variant="primary" @click="emit('invite')">Choose</Button></template>
    </Banner>
    <Banner v-if="!isOut || !mascotsOn" tone="info">
      {{ isOut ? "The mascots are switched off." : `${name} is not on the page.` }}
      <template #actions><Button size="sm" data-test="mascot-come-out" @click="comeOut">Bring {{ name }} out</Button></template>
    </Banner>
    <Banner v-else-if="hidden" tone="info">
      Quiet mode is hiding them right now.
      <template v-if="settings.quiet === 'hidden'" #actions><Button size="sm" @click="store.set({ quiet: 'off' })">End quiet mode</Button></template>
    </Banner>

    <section>
      <h4 class="wp-mascot-care__title">Snacks <small>Saving your work earns more</small></h4>
      <div class="wp-mascot-care__snacks">
        <Button
          v-for="food in foods"
          :key="food.id"
          class="wp-mascot-care__snack"
          :data-shut="!opened(food, pack, 'foods') || undefined"
          :pressed="opened(food, pack, 'foods') ? undefined : want === food"
          :disabled="opened(food, pack, 'foods') && (!own.snacks[food.id] || !free)"
          :hint="tierOf(food)?.label"
          :aria-label="opened(food, pack, 'foods') ? `Give ${food.name}, ${own.snacks[food.id] ?? 0} left` : `${food.name}, ${store.priceOf(food)} coins`"
          :data-test="`mascot-feed-${food.id}`"
          @click="snack(food)"
        >
          <span class="wp-mascot-care__food"><MascotPicture :pack="pack" :thing="food.id" :size="32" /></span>
          <span class="wp-mascot-care__name">{{ food.name }}</span>
          <span v-if="opened(food, pack, 'foods')" class="wp-mascot-care__count">{{ own.snacks[food.id] ?? 0 }}</span>
          <span v-else class="wp-mascot-care__count"><MascotCoins :n="store.priceOf(food)" /></span>
        </Button>
      </div>
      <MascotOffer v-if="want" class="wp-mascot-care__below" :pack="pack" kind="foods" :thing="want" cancel="Not now" @cancel="wanted = ''" @bought="wanted = ''" />
    </section>

    <section>
      <h4 class="wp-mascot-care__title">With {{ name }}</h4>
      <div class="wp-mascot-care__acts">
        <Button size="sm" :disabled="!free || !settings.things" @click="pet?.fetch()">Bring me something</Button>
        <Button size="sm" :disabled="!free" data-test="mascot-trick" @click="trick">Show a trick</Button>
        <Button
          v-for="move in pack.acts"
          :key="move.id"
          size="sm"
          :disabled="!free"
          :data-test="`mascot-act-${move.id}`"
          @click="special(move)"
        >{{ move.name }}</Button>
        <!-- Last, so nothing moves when it says something else. -->
        <Button size="sm" :disabled="!free" data-test="mascot-ball" @click="ball">{{ store.world?.toy ? "Put the ball away" : "Play ball" }}</Button>
      </div>
      <p class="wp-mascot-care__line wp-mascot-care__below">{{ facts }}</p>
      <p v-if="company" class="wp-mascot-care__line" data-test="mascot-company">{{ company }}</p>
    </section>

    <section v-if="kind">
      <h4 class="wp-mascot-care__title">
        All together
        <Button size="sm" variant="ghost" icon="pi-sparkles" class="wp-mascot-care__any" :disabled="!free" data-test="mascot-surprise" @click="playTogether(scenes[Math.floor(Math.random() * scenes.length)])">Surprise me</Button>
      </h4>
      <WpTabs :model-value="kind" :tabs="kinds" size="sm" aria-label="What to do together" test-prefix="mascot-together" @update:model-value="(k) => { kindNow = k; }" />
      <div class="wp-mascot-care__acts wp-mascot-care__below">
        <Button
          v-for="id in scenes.filter((x) => SCENES[x].kind === kind)"
          :key="id"
          size="sm"
          :disabled="!free"
          :data-test="`mascot-group-${id}`"
          @click="playTogether(id)"
        >{{ SCENES[id].name }}</Button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.wp-mascot-care { display: flex; flex-direction: column; gap: var(--wp-space-6); padding-bottom: var(--wp-space-5); }
.wp-mascot-care__line { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
.wp-mascot-care__title { display: flex; align-items: center; gap: var(--wp-space-3); min-height: 24px; margin: 0 0 var(--wp-space-3); font-size: var(--wp-text-base); line-height: var(--wp-line-base); font-weight: 600; }
.wp-mascot-care__title small { font-size: var(--wp-text-xs); font-weight: 400; color: var(--wp-text-muted); }
.wp-mascot-care__any { margin-left: auto; }
.wp-mascot-care__acts { display: flex; flex-wrap: wrap; gap: var(--wp-space-3); }
.wp-mascot-care__below { margin-top: var(--wp-space-4); }
.wp-mascot-care__snacks { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: var(--wp-space-3); }
.wp-mascot-care__snacks .wp-mascot-care__snack { position: relative; flex-direction: column; gap: var(--wp-space-2); height: auto; min-width: 0; padding: var(--wp-space-4) var(--wp-space-2) var(--wp-space-3); }
.wp-mascot-care__food { display: flex; align-items: center; justify-content: center; height: 36px; }
.wp-mascot-care__snack[data-shut] .wp-mascot-care__food { opacity: 0.6; }
.wp-mascot-care__name { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); white-space: normal; text-align: center; }
.wp-mascot-care__count { position: absolute; top: 4px; right: 8px; font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); font-variant-numeric: tabular-nums; color: var(--wp-text-muted); }
</style>

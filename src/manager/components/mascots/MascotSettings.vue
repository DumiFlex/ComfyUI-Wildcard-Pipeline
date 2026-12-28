<script lang="ts">
import { computed, ref, watch } from "vue";
import type { TabItem } from "@/kit/WpTabs.vue";

type Group = "who" | "where" | "does" | "sound" | "progress" | "app";
const GROUPS: TabItem<Group>[] = [
  { id: "who", label: "Mascots" }, { id: "where", label: "Places" }, { id: "does", label: "Behaviour" },
  { id: "sound", label: "Sound" }, { id: "progress", label: "Progress" }, { id: "app", label: "App" },
];
/** Which tab each setting is on, so a search or a link to one opens it. */
export const GROUP_OF: Record<string, Group> = {
  "mascots-size": "who", "mascots-season": "who", "mascots-own": "who",
  "mascots-places": "where", "mascots-wander": "where", "mascots-side": "where", "mascots-home": "where",
  "mascots-surprises": "does", "mascots-things": "does", "mascots-tidy": "does", "mascots-sleep": "does", "mascots-hunger": "does",
  "mascots-bubbles": "does", "mascots-eyes": "does", "mascots-company": "does", "mascots-shake": "does", "mascots-helpers": "does", "mascots-through": "does",
  "mascots-volume": "sound", "mascots-ears": "sound", "mascots-quiet": "sound", "mascots-hours": "sound", "mascots-typing": "sound",
  "mascots-unlocked": "progress", "mascots-snacks": "progress", "mascots-coins": "progress", "mascots-restart": "progress",
  "mascots-reset": "app",
};
/** Stays where you left it when the panel closes. */
const group = ref<Group>("who");
</script>

<script setup lang="ts">
/** The mascots' settings: Settings › Mascots under the on/off switch, and the Settings tab of the panel. */
import { useRoute } from "vue-router";
import Button from "@/kit/Button.vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import ConfirmModal from "@/kit/ConfirmModal.vue";
import Disclosure from "@/kit/Disclosure.vue";
import Select from "@/kit/Select.vue";
import SettingGroup from "@/kit/SettingGroup.vue";
import Slider from "@/kit/Slider.vue";
import WpSegmented, { type SegmentedOption } from "@/kit/WpSegmented.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import WpTabs from "@/kit/WpTabs.vue";
import type { SelectOption } from "@/kit/select-types";
import { MASCOT_CREDITS } from "../../config/links";
import SettingRow from "../settings/SettingRow.vue";
import {
  MAX_HELPERS, MAX_THINGS,
  type Ears, type MascotSettings, type Pack, type Quiet, type Side, type Size, type Surprises, type Wander,
} from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";
import { forgetPageEggs } from "../../mascots/page-eggs";
import { asked } from "../../mascots/saving";
import { mascotsOn, setMascotsOn } from "../../mascots/switch";
import MascotChoose from "./MascotChoose.vue";
import MascotHome, { type MascotTab } from "./MascotHome.vue";
import MascotOwn from "./MascotOwn.vue";
import MascotPicture from "./MascotPicture.vue";
import MascotPlaces from "./MascotPlaces.vue";
import MascotPurse from "./MascotPurse.vue";
import MascotVolume from "./MascotVolume.vue";

const props = withDefaults(defineProps<{
  /** In the panel, which shows the mascots themselves above. */
  inPanel?: boolean;
}>(), { inPanel: false });

const { store, settings, level, coloured } = useMascots();

const route = useRoute();
watch(() => route?.hash, (hash) => {
  const to = GROUP_OF[hash?.slice(1) ?? ""];
  if (to && !props.inPanel) group.value = to;
}, { immediate: true });
/** Another group begins at its top. */
const root = ref<HTMLElement | null>(null);
watch(group, () => { root.value?.closest(".wp-mascot-home__page")?.scrollTo?.({ top: 0 }); });

/** Whose stage this is: the one you picked, else the first who is out. */
const looking = ref("");
const tab = ref<MascotTab>("care");
const shownPack = computed(() => here.value.find((p) => p.id === looking.value)
  ?? here.value.find((p) => settings.value.pets.includes(p.id)) ?? here.value[0]);

/** `zoom`: the four next to each other as they compare on the page. */
const SIZES: { value: Size; label: string; zoom: number }[] = [
  { value: "small", label: "Tiny", zoom: 0.5 }, { value: "compact", label: "Small", zoom: 0.625 }, { value: "medium", label: "Medium", zoom: 0.75 },
  { value: "large", label: "Large", zoom: 1 }, { value: "huge", label: "Huge", zoom: 1.5 },
];
const WANDER: SegmentedOption<Wander>[] = [
  { value: "none", label: "Stay put" }, { value: "little", label: "A little" },
  { value: "some", label: "Some" }, { value: "lots", label: "Everywhere" },
];
const SIDES: SegmentedOption<Side>[] = [
  { value: "auto", label: "Automatic" }, { value: "left", label: "Left" },
  { value: "middle", label: "Middle" }, { value: "right", label: "Right" },
];
const SURPRISES: SegmentedOption<Surprises>[] = [
  { value: "never", label: "Never" }, { value: "rarely", label: "Rarely" },
  { value: "sometimes", label: "Sometimes" }, { value: "often", label: "Often" },
];
const QUIET: SegmentedOption<Quiet>[] = [
  { value: "off", label: "Off" }, { value: "calm", label: "Sit still" },
  { value: "peek", label: "Only peek" }, { value: "hidden", label: "Hide" },
];
const EARS: SegmentedOption<Ears>[] = [{ value: "stereo", label: "Stereo" }, { value: "single", label: "Single" }];
type Minutes = "1" | "5" | "15" | "0";
const MINUTES: SegmentedOption<Minutes>[] = [
  { value: "1", label: "1 min" }, { value: "5", label: "5 min" },
  { value: "15", label: "15 min" }, { value: "0", label: "Never" },
];
const HOURS: SelectOption[] = [
  { value: "", label: "Not set" },
  ...Array.from({ length: 48 }, (_, i) => {
    const at = `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`;
    return { value: at, label: at };
  }),
];

/** Said for everybody the build brings, moved in or not: they are all shown when you choose. */
const credits = computed(() => store.value.packs.flatMap((p) => [
  p.basedOn && `${p.name} is a fan-made mascot based on ${p.basedOn.what}. Not affiliated with ${p.basedOn.owner}.`,
  p.inspiredBy && `Some of ${p.name}'s tricks are inspired by ${p.inspiredBy}. Not affiliated with them.`,
]).filter((line): line is string => !!line));
const early = ref(false);

function set(change: Partial<MascotSettings>): void {
  store.value.set(change);
}
/** Back to the usual, but who moved in and who is open is no setting to lose by accident. */
function reset(): void {
  const { unlocked, pets, muted } = settings.value;
  store.value.reset();
  set({ unlocked, pets, muted });
}
/** Opened with nobody there yet, somebody should come out. */
function unlock(unlocked: boolean): void {
  const { pets } = settings.value;
  set(unlocked && !pets.length ? { unlocked, pets: [store.value.packs[0].id] } : { unlocked });
}
const here = computed(() => store.value.packs.filter((p) => store.value.met.includes(p.id)));
const sample = computed(() => shownPack.value ?? store.value.packs[0]);
const nextLine = computed(() => {
  const { room, next } = store.value;
  return next && !room ? `The next one moves in when your mascots have ${next.of} levels together. Now: ${next.n}.` : "";
});
/** Keep the order the packs come in: the first one speaks for all of them. */
function pick(pack: Pack, on: boolean): void {
  const pets = store.value.packs.map((p) => p.id).filter((id) => (id === pack.id ? on : settings.value.pets.includes(id)));
  set({ pets });
  if (on) store.value.hello(pack.id);
  if (on && !mascotsOn.value) setMascotsOn(true);
}

/** Whose progress is about to go: one mascot, or all of them. */
const ALL = "all";
const asking = ref("");
const askingName = computed(() => (asking.value && asking.value !== ALL ? store.value.nameOf(asking.value) : "all mascots"));
function startOver(): void {
  store.value.restart(asking.value === ALL ? undefined : asking.value);
  if (asking.value === ALL) forgetPageEggs();
  asking.value = "";
}
</script>

<template>
  <div ref="root" class="wp-mascot-set" :data-in-panel="inPanel || undefined">
    <template v-if="!inPanel">
      <MascotChoose v-if="asked" class="wp-mascot-set__choose" />
      <div v-if="shownPack" class="wp-card wp-mascot-set__home">
        <MascotHome :pack="shownPack" :tab="tab" :crew="here" @pick="(id) => { looking = id; }" @update:tab="(id) => { tab = id; }" />
      </div>
    </template>
    <!-- The same groups in the same order as in every other place the mascots live: docs/panel.md in DumiFlex/pixel-mascots. -->
    <WpTabs v-model="group" class="wp-mascot-set__groups" :tabs="GROUPS" :size="inPanel ? 'sm' : 'md'" aria-label="Mascot settings" test-prefix="mascots-group" />
    <div :key="group" class="wp-mascot-set__group">
      <template v-if="group === 'who'">
        <SettingGroup title="Who is here">
          <SettingRow v-if="inPanel" label="Show mascots" hint="Off, nobody is out on the page. They keep their levels and finds.">
            <WpSwitch :model-value="mascotsOn" size="md" aria-label="Show mascots" data-test="mascot-panel-switch" @update:model-value="setMascotsOn" />
          </SettingRow>
          <div v-if="here.length" class="wp-mascot-set__crew">
            <div v-for="pack in here" :key="pack.id" class="wp-mascot-set__one" :data-in="!settings.pets.includes(pack.id) || undefined">
              <span class="wp-mascot-set__pic"><MascotPicture :pack="pack" :wear="store.wears(pack)" :colour="coloured(pack)" :zoom="1.5" /></span>
              <span class="wp-mascot-set__name">{{ store.nameOf(pack.id) }}<small>Level {{ level(pack) }}</small></span>
              <WpSwitch
                :model-value="settings.pets.includes(pack.id)"
                size="md"
                :aria-label="`Show ${store.nameOf(pack.id)}`"
                :data-test="`mascot-pick-${pack.id}`"
                @update:model-value="(on) => pick(pack, on)"
              />
            </div>
          </div>
          <p v-if="nextLine" class="wp-mascot-set__next" data-test="mascots-next">{{ nextLine }}</p>
          <Disclosure
            v-if="nextLine && store.roomPrice"
            v-model:open="early"
            class="wp-mascot-set__buy"
            size="sm"
            label="Let the next one in early"
            :trigger-attrs="{ 'data-test': 'mascots-early' }"
          >
            <MascotChoose buying />
          </Disclosure>
          <SettingRow label="Size" hint="How big they are drawn." setting-key="mascots-size" stacked>
            <ChoiceCards class="wp-mascot-set__sizes" compact :model-value="settings.size" :options="SIZES" aria-label="Size" test-prefix="mascots-size" @update:model-value="(size) => set({ size })">
              <template #preview="{ option }">
                <span class="wp-mascot-set__size">
                  <MascotPicture v-if="sample" :pack="sample" :wear="store.wears(sample)" :colour="coloured(sample)" :zoom="SIZES.find((s) => s.value === option.value)?.zoom" />
                </span>
              </template>
            </ChoiceCards>
          </SettingRow>
          <SettingRow
            label="Dress for the season"
            hint="Santa hats over Christmas, bunny ears at Easter and so on, unless you picked an outfit yourself or have just started over."
            setting-key="mascots-season"
          >
            <WpSwitch :model-value="settings.season" size="md" aria-label="Dress for the season" @update:model-value="(season) => set({ season })" />
          </SettingRow>
        </SettingGroup>
        <SettingGroup title="Your own mascots">
          <MascotOwn />
        </SettingGroup>
      </template>

      <template v-else-if="group === 'where'">
        <SettingGroup>
          <SettingRow label="Where they may go" hint="A mascot steps aside when the pointer reaches a button behind it." setting-key="mascots-places" stacked>
            <MascotPlaces />
          </SettingRow>
          <SettingRow label="How much they wander" hint="How far they stroll, and how often." setting-key="mascots-wander">
            <WpSegmented :model-value="settings.wander" :options="WANDER" aria-label="How much they wander" test-prefix="mascots-wander" @update:model-value="(wander) => set({ wander })" />
          </SettingRow>
          <SettingRow label="Home side" hint="Where they rest. Drag a mascot to give it its own spot." setting-key="mascots-side">
            <WpSegmented :model-value="settings.side" :options="SIDES" aria-label="Home side" test-prefix="mascots-side" @update:model-value="(side) => set({ side })" />
          </SettingRow>
          <SettingRow label="Everybody back home" hint="After you dragged them around." setting-key="mascots-home">
            <Button size="sm" data-test="mascots-home" @click="store.goHome()">Send</Button>
          </SettingRow>
        </SettingGroup>
      </template>

      <template v-else-if="group === 'does'">
        <SettingGroup>
          <SettingRow label="Secrets happen" hint="How often a secret happens on its own." setting-key="mascots-surprises">
            <WpSegmented :model-value="settings.surprises" :options="SURPRISES" aria-label="Secrets happen" test-prefix="mascots-surprises" @update:model-value="(surprises) => set({ surprises })" />
          </SettingRow>
          <SettingRow label="Things lying around" hint="Books, balls and other finds they bring you, all mascots together. 0 keeps the page clean." setting-key="mascots-things">
            <Slider :model-value="settings.things" :min="0" :max="MAX_THINGS" with-input aria-label="Things lying around" @update:model-value="(things) => set({ things })" />
          </SettingRow>
          <SettingRow label="Tidied up after" hint="They take back what nobody plays with." setting-key="mascots-tidy">
            <WpSegmented :model-value="(String(settings.tidy) as Minutes)" :options="MINUTES" aria-label="Tidied up after" @update:model-value="(v) => set({ tidy: Number(v) })" />
          </SettingRow>
          <SettingRow label="Fall asleep after" hint="How long nothing happens before they doze off." setting-key="mascots-sleep">
            <WpSegmented :model-value="(String(settings.sleep) as Minutes)" :options="MINUTES" aria-label="Fall asleep after" @update:model-value="(v) => set({ sleep: Number(v) })" />
          </SettingRow>
          <SettingRow label="Get peckish now and then" hint="They daydream about food now and then. They never starve." setting-key="mascots-hunger">
            <WpSwitch :model-value="settings.hunger" size="md" aria-label="Get peckish now and then" @update:model-value="(hunger) => set({ hunger })" />
          </SettingRow>
          <SettingRow label="Speech bubbles" hint="News, secrets and snacks they tell you about." setting-key="mascots-bubbles">
            <WpSwitch :model-value="settings.bubbles" size="md" aria-label="Speech bubbles" @update:model-value="(bubbles) => set({ bubbles })" />
          </SettingRow>
          <SettingRow label="Look at the pointer" hint="They watch where you go." setting-key="mascots-eyes">
            <WpSwitch :model-value="settings.eyes" size="md" aria-label="Look at the pointer" @update:model-value="(eyes) => set({ eyes })" />
          </SettingRow>
          <SettingRow label="Keep me company while I type" hint="They sit down and look at where you write." setting-key="mascots-company">
            <WpSwitch :model-value="settings.company" size="md" aria-label="Keep me company while I type" @update:model-value="(company) => set({ company })" />
          </SettingRow>
          <SettingRow label="Shake the page" hint="They always throw each other in the air when a heavy one lands. This shakes the page too." setting-key="mascots-shake">
            <WpSwitch :model-value="settings.shake" size="md" aria-label="Shake the page" data-test="mascots-shake" @update:model-value="(shake) => set({ shake })" />
          </SettingRow>
          <SettingRow label="Little helpers" hint="How many small ones show up while the Pack Builder writes several items at once." setting-key="mascots-helpers">
            <Slider :model-value="settings.helpers" :min="0" :max="MAX_HELPERS" with-input aria-label="Little helpers" @update:model-value="(helpers) => set({ helpers })" />
          </SettingRow>
          <SettingRow v-if="!inPanel" label="Clicks go through them" hint="They are only to look at: you can't pick one up, and nothing is ever in the way." setting-key="mascots-through">
            <WpSwitch :model-value="settings.through" size="md" aria-label="Clicks go through them" @update:model-value="(through) => set({ through })" />
          </SettingRow>
        </SettingGroup>
      </template>

      <template v-else-if="group === 'sound'">
        <SettingGroup>
          <SettingRow label="Volume" hint="All the way down is off. One sound at a time, and none while you type, in quiet mode or when you are in another window." setting-key="mascots-volume">
            <MascotVolume with-input />
          </SettingRow>
          <SettingRow label="Stereo or single" hint="Stereo comes from the side they are on. Single sounds the same in both ears." setting-key="mascots-ears">
            <WpSegmented :model-value="settings.ears" :options="EARS" aria-label="Stereo or single" test-prefix="mascots-ears" @update:model-value="(ears) => set({ ears })" />
          </SettingRow>
          <SettingRow label="Quiet mode" hint="Calm them down, or send them away for a while." setting-key="mascots-quiet">
            <WpSegmented :model-value="settings.quiet" :options="QUIET" aria-label="Quiet mode" test-prefix="mascots-quiet" @update:model-value="(quiet) => set({ quiet })" />
          </SettingRow>
          <SettingRow label="Quiet hours" hint="Between these times they only peek over the edge." setting-key="mascots-hours">
            <span class="wp-mascot-set__hours">
              <span class="wp-mascot-set__hour"><Select :model-value="settings.quietFrom" :options="HOURS" :filterable="false" aria-label="Quiet from" @update:model-value="(v) => set({ quietFrom: String(v) })" /></span>
              <span>to</span>
              <span class="wp-mascot-set__hour"><Select :model-value="settings.quietTo" :options="HOURS" :filterable="false" aria-label="Quiet until" @update:model-value="(v) => set({ quietTo: String(v) })" /></span>
            </span>
          </SettingRow>
          <SettingRow label="Hold still while I type" hint="No walking or tricks until you pause." setting-key="mascots-typing">
            <WpSwitch :model-value="settings.quietTyping" size="md" aria-label="Hold still while I type" @update:model-value="(quietTyping) => set({ quietTyping })" />
          </SettingRow>
        </SettingGroup>
      </template>

      <template v-else-if="group === 'progress'">
        <SettingGroup>
          <SettingRow
            label="Open everything now"
            hint="Every mascot, colour, outfit and snack is open. Off, you begin with one mascot, buy looks with the coins they find, and the others move in with the levels."
            setting-key="mascots-unlocked"
          >
            <WpSwitch
              :model-value="settings.unlocked"
              size="md"
              aria-label="Open everything now"
              data-test="mascots-unlocked"
              @update:model-value="unlock"
            />
          </SettingRow>
          <SettingRow label="Earn snacks" hint="A snack for every save, to feed them with." setting-key="mascots-snacks">
            <WpSwitch :model-value="settings.snacks" size="md" aria-label="Earn snacks" @update:model-value="(snacks) => set({ snacks })" />
          </SettingRow>
          <SettingRow v-if="!settings.unlocked && !inPanel" label="Coins" hint="All mascots share them. You get one for the first visit of a day and for every level, and now and then a mascot finds one." setting-key="mascots-coins">
            <MascotPurse />
          </SettingRow>
          <SettingRow label="Start over" hint="Levels, snacks, secrets and achievements go back to the beginning. Names and settings stay. All of them also lets you choose your first one again." setting-key="mascots-restart">
            <span class="wp-mascot-set__who">
              <Button v-for="pack in here" :key="pack.id" size="sm" :data-test="`mascots-restart-${pack.id}`" @click="asking = pack.id">{{ store.nameOf(pack.id) }}</Button>
              <Button size="sm" data-test="mascots-restart-all" @click="asking = ALL">All of them</Button>
            </span>
          </SettingRow>
        </SettingGroup>
      </template>

      <template v-else>
        <SettingGroup>
          <SettingRow label="Reset settings" hint="Back to how they came. Mascots and progress stay." setting-key="mascots-reset">
            <Button size="sm" data-test="mascots-reset" @click="reset">Reset</Button>
          </SettingRow>
        </SettingGroup>
      </template>
    </div>
    <div v-if="group === 'app'" class="wp-mascot-set__credit" data-test="mascots-credits">
      <p>Settings and progress are saved with your library, so every browser you open the manager in has them.</p>
      <p v-for="line in credits" :key="line">{{ line }}</p>
      <p>
        Many easter eggs and costumes are a nod to films, games and memes.
        <a :href="MASCOT_CREDITS" target="_blank" rel="noopener">All credits</a>
      </p>
    </div>
    <ConfirmModal
      :open="!!asking"
      :title="`Start ${askingName} over?`"
      body="Levels, snacks, secrets and achievements are gone for good."
      confirm-label="Start over"
      tone="danger"
      @confirm="startOver"
      @cancel="asking = ''"
    />
  </div>
</template>

<style scoped>
.wp-mascot-set { display: contents; }
/* The panel is narrow, which stacks every row; one with only a switch or a picture still fits on a line. */
.wp-mascot-set[data-in-panel] :deep(.wp-set-row:has(> .wp-set-row__control > .wp-switch)) { flex-direction: row; align-items: center; }
.wp-mascot-set__groups { flex: none; margin-bottom: var(--wp-space-5); }
/* All six are to be seen on a phone too. */
@media (max-width: 480px) {
  .wp-mascot-set__groups :deep(.wp-tabset__tab) { padding-inline: 5px; }
}
/* In the panel they stay in reach while a long one scrolls under them. */
.wp-mascot-set[data-in-panel] .wp-mascot-set__groups { position: sticky; top: calc(-1 * var(--wp-space-5)); z-index: 1; background: var(--wp-bg-1); }
.wp-mascot-set__home { overflow: hidden; margin-bottom: var(--wp-space-7); padding: 0; }
.wp-mascot-set__crew { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: var(--wp-space-3); padding: var(--wp-space-5); }
.wp-mascot-set__one { display: flex; flex-direction: column; align-items: center; gap: var(--wp-space-3); min-width: 0; padding: var(--wp-space-4) var(--wp-space-3); border: 1px solid var(--wp-border); border-radius: var(--wp-radius); }
.wp-mascot-set__one[data-in] .wp-mascot-set__pic { opacity: 0.4; }
.wp-mascot-set__pic { display: flex; align-items: flex-end; justify-content: center; height: 90px; }
.wp-mascot-set__name { display: grid; max-width: 100%; overflow: hidden; text-align: center; text-overflow: ellipsis; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); font-weight: 600; }
.wp-mascot-set__name small { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); font-weight: 400; color: var(--wp-text-muted); }
.wp-mascot-set__sizes.wp-choice-cards { grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); max-width: 640px; }
.wp-mascot-set__sizes :deep(.wp-choice-card) { text-align: center; }
.wp-mascot-set__size { display: flex; align-items: flex-end; justify-content: center; height: 76px; overflow: hidden; }
.wp-mascot-set__who { display: flex; align-items: center; gap: var(--wp-space-4); flex-wrap: wrap; }
.wp-mascot-set__hours { display: flex; align-items: center; gap: var(--wp-space-4); }
.wp-mascot-set__hour { display: block; width: 112px; }
/* a setting row's Select is 200px wide at least; two of them stand side by side here */
.wp-mascot-set__hours .wp-mascot-set__hour :deep(.wp-select) { min-width: 0; }
.wp-mascot-set__choose { margin-bottom: var(--wp-space-7); }
.wp-mascot-set__next { margin: 0; padding: var(--wp-space-4) var(--wp-space-6); font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
.wp-mascot-set__buy { margin: 0 var(--wp-space-6) var(--wp-space-5); }
.wp-mascot-set__credit p { margin: 0 0 var(--wp-space-2); }
.wp-mascot-set__credit a { color: var(--wp-accent-text, var(--wp-accent-500)); }
.wp-mascot-set__credit { font-size: var(--wp-text-xs); line-height: var(--wp-line-xs); color: var(--wp-text-dim); }
</style>

<script lang="ts">
export type MascotTab = "care" | "looks" | "finds" | "settings";
export const MASCOT_TABS: { id: MascotTab; label: string }[] = [
  { id: "care", label: "Care" },
  { id: "looks", label: "Outfits" },
  { id: "finds", label: "Finds" },
];
</script>

<script setup lang="ts">
/**
 * One mascot at home: on its stage with its name and level, the others to
 * switch to, and Care, Outfits and Finds beside it (or below, where it is
 * narrow). The panel on the page and Settings › Mascots both show it.
 */
import { computed, onBeforeUnmount, ref, watch } from "vue";
import Button from "@/kit/Button.vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import InlineEdit from "@/kit/InlineEdit.vue";
import ProgressBar from "@/kit/ProgressBar.vue";
import WpTabs, { type TabItem } from "@/kit/WpTabs.vue";
import { trying } from "../../mascots/acting";
import { MAX_LEVEL, progress, putOn, type Pack } from "../../mascots/player/pixel-mascots.mjs";
import { useMascots } from "../../mascots/store";
import MascotCare from "./MascotCare.vue";
import MascotChoose from "./MascotChoose.vue";
import MascotFinds from "./MascotFinds.vue";
import MascotLooks from "./MascotLooks.vue";
import MascotPicture from "./MascotPicture.vue";
import MascotPurse from "./MascotPurse.vue";
import MascotStage from "./MascotStage.vue";

const props = withDefaults(defineProps<{
  pack: Pack;
  tab: MascotTab;
  /** Who you can switch to. */
  crew: Pack[];
  tabs?: TabItem<MascotTab>[];
  /** In the panel: as high as the panel, only the page under the stage scrolls. */
  fill?: boolean;
}>(), { tabs: () => MASCOT_TABS, fill: false });
const emit = defineEmits<{ (e: "pick", id: string): void; (e: "update:tab", tab: MascotTab): void }>();
defineSlots<{ settings?(): unknown }>();

const { store, own, level: levelOf, coloured } = useMascots();
const name = computed(() => store.value.nameOf(props.pack.id));
const level = computed(() => levelOf(props.pack));
const xp = computed(() => progress(own(props.pack).xp) * 100);
const levelHint = computed(() => (level.value >= MAX_LEVEL ? "As high as it goes" : `${Math.floor(xp.value)}% to level ${level.value + 1}`));

const tried = computed(() => (trying.value?.pet === props.pack.id ? trying.value : null));
const wear = computed(() => {
  const now = store.value.wears(props.pack);
  return tried.value?.kind === "wear" ? putOn(props.pack, now, tried.value.id) : now;
});
const colour = computed(() => (tried.value?.kind === "colours" ? tried.value.id : coloured(props.pack)));
watch([() => props.pack.id, () => props.tab], () => { trying.value = null; });
onBeforeUnmount(() => { trying.value = null; });

/** Somebody new can move in, and you are looking at who. */
const choosing = ref(false);
watch(() => store.value.room, () => { choosing.value = false; });

const faces = computed(() => props.crew.map((p) => ({ value: p.id, label: store.value.nameOf(p.id) })));
function pick(id: string): void {
  emit("pick", id);
  store.value.hello(id);
}
function rename(to: string): void {
  store.value.edit((save) => { save.pets[props.pack.id].name = to === props.pack.name ? "" : to; });
}
</script>

<template>
  <div class="wp-mascot-home" :data-fill="fill || undefined">
    <div v-if="choosing && store.room" class="wp-mascot-home__new">
      <Button size="sm" variant="ghost" icon="pi-arrow-left" @click="choosing = false">Back</Button>
      <MascotChoose />
    </div>
    <div v-else class="wp-mascot-home__in">
      <div class="wp-mascot-home__side">
        <MascotStage :pack="pack" :wear="wear" :colour="colour" :name="name" class="wp-mascot-home__stage" @poke="store.hello(pack.id)">
          <InlineEdit
            :model-value="name"
            label="Name"
            :placeholder="pack.name"
            :required="false"
            :maxlength="24"
            size="lg"
            class="wp-mascot-stage__name wp-mascot-home__name"
            data-test="mascot-name"
            @update:model-value="rename"
          />
          <span v-tooltip="levelHint" class="wp-mascot-home__level">
            <ProgressBar :value="xp" :label="`Level ${level}. ${levelHint}`" class="wp-mascot-home__bar" />Level {{ level }}
          </span>
          <template #corner><MascotPurse /></template>
        </MascotStage>
        <ChoiceCards
          v-if="faces.length > 1"
          class="wp-mascot-home__crew"
          compact
          :model-value="pack.id"
          :options="faces"
          aria-label="Mascot"
          test-prefix="mascot-face"
          @update:model-value="pick"
        >
          <template #preview="{ option }">
            <span v-for="p in crew.filter((x) => x.id === option.value)" :key="p.id" class="wp-mascot-home__face">
              <MascotPicture :pack="p" :wear="store.wears(p)" :colour="coloured(p)" :zoom="1" />
            </span>
          </template>
        </ChoiceCards>
      </div>
      <div class="wp-mascot-home__main">
        <WpTabs
          :model-value="tab"
          :tabs="tabs"
          :aria-label="name"
          test-prefix="mascot-tab"
          class="wp-mascot-home__tabs"
          @update:model-value="(id) => emit('update:tab', id)"
        />
        <div :key="`${pack.id}-${tab}`" class="wp-mascot-home__page">
          <MascotCare v-if="tab === 'care'" :pack="pack" :in-panel="fill" @invite="choosing = true" />
          <MascotLooks v-else-if="tab === 'looks'" :pack="pack" />
          <MascotFinds v-else-if="tab === 'finds'" :pack="pack" />
          <slot v-else name="settings" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wp-mascot-home { container: wp-mascot-home / inline-size; }
.wp-mascot-home__in { display: flex; flex-direction: column; min-width: 0; }
.wp-mascot-home__main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.wp-mascot-home__tabs { flex: none; padding: 0 var(--wp-space-4); }
.wp-mascot-home__page { display: flex; flex-direction: column; padding: var(--wp-space-5) var(--wp-space-5) 0; }
.wp-mascot-home__page > * { flex: 1 0 auto; min-width: 0; }
.wp-mascot-home__new { display: grid; justify-items: start; gap: var(--wp-space-4); padding: var(--wp-space-5); overflow: auto; }
/* The room for its hover box hangs out to the left, so the letters line up with the bar. */
.wp-mascot-home__name.wp-inline-edit { margin-left: -5px; }
.wp-mascot-home__name :deep(:is(button, input)) { text-shadow: inherit; }
/* It cuts off what is too long, but not the outline. */
.wp-mascot-home__name :deep(.wp-inline-edit__text) { margin: -2px; padding: 2px; }
.wp-mascot-home__name :deep(.wp-inline-edit__pen) { position: absolute; left: 100%; }
.wp-mascot-home__level {
  display: grid; gap: 5px; margin-left: 2px;
}
.wp-mascot-home__bar { width: 100px; }
.wp-mascot-home__bar :deep(.wp-progress__track) { box-sizing: border-box; height: 10px; border: 2px solid var(--_ink); border-radius: 0; background: rgb(82 75 112); }
/* A first step from the start, so an empty bar still reads as one. */
.wp-mascot-home__bar :deep(.wp-progress__fill) { min-width: 4px; border-radius: 0; background: rgb(255 192 77); }
/* All eight fit in two even rows, and a short row stands in the middle. */
.wp-mascot-home__crew.wp-choice-cards { display: flex; flex-wrap: wrap; justify-content: center; max-width: 380px; margin-inline: auto; padding: var(--wp-space-4); }
.wp-mascot-home__crew :deep(.wp-choice-card) { flex: 0 1 76px; align-items: center; padding: var(--wp-space-2); text-align: center; }
.wp-mascot-home__crew :deep(.wp-choice-card__name) { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-mascot-home__face { display: flex; align-items: flex-end; justify-content: center; height: 60px; }

.wp-mascot-home[data-fill], .wp-mascot-home[data-fill] .wp-mascot-home__in { height: 100%; }
.wp-mascot-home[data-fill] .wp-mascot-home__side { flex: none; }
.wp-mascot-home[data-fill] .wp-mascot-home__main { flex: 1; }
.wp-mascot-home[data-fill] .wp-mascot-home__page { flex: 1; min-height: 0; overflow: auto; scrollbar-width: thin; }

@container wp-mascot-home (min-width: 680px) {
  .wp-mascot-home__in { flex-direction: row; height: 520px; }
  .wp-mascot-home__side { display: flex; flex-direction: column; flex: 0 0 344px; border-right: 1px solid var(--wp-border); overflow: auto; scrollbar-width: thin; }
  .wp-mascot-home__stage { flex: 1 0 200px; }
  .wp-mascot-home__main { flex: 1; }
  .wp-mascot-home__page { flex: 1; min-height: 0; overflow: auto; scrollbar-width: thin; }
}
</style>

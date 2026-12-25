<script setup lang="ts">
/**
 * Who moves in: your first mascot, and one more each time those you have
 * gained enough levels together. The one you look at stands on the stage and
 * says hello. Without room, `buying` offers the next one for coins; otherwise
 * it shows nothing then.
 */
import { computed, nextTick, ref } from "vue";
import Button from "@/kit/Button.vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import { act } from "../../mascots/acting";
import { useMascots } from "../../mascots/store";
import { mascotsOn, setMascotsOn } from "../../mascots/switch";
import MascotCoins from "./MascotCoins.vue";
import MascotPicture from "./MascotPicture.vue";
import MascotStage from "./MascotStage.vue";

const props = withDefaults(defineProps<{ buying?: boolean }>(), { buying: false });
const { store } = useMascots();
const picked = ref("");
const price = computed(() => store.value.roomPrice ?? 0);
const short = computed(() => price.value - store.value.coins);
/** One you added yourself needs no room, so it is never the first. */
const first = computed(() => !store.value.packs.some((p) => !p.custom && store.value.met.includes(p.id)));
const waiting = computed(() => (store.value.room || (props.buying && price.value) ? store.value.packs.filter((p) => !store.value.met.includes(p.id)) : []));
const options = computed(() => waiting.value.map((p) => ({ value: p.id, label: p.name })));
/** Somebody always stands on the stage. */
const pack = computed(() => waiting.value.find((p) => p.id === picked.value) ?? waiting.value[0]);

const title = computed(() => {
  if (first.value) return "Who moves in first?";
  return price.value ? "Can't wait?" : "Somebody new can move in";
});
const line = computed(() => {
  if (first.value) return "The others follow later, as the one you picked gains levels.";
  return price.value ? `For ${price.value} coins the next one moves in now.` : "Pick who comes next.";
});

async function pick(id: string): Promise<void> {
  picked.value = id;
  store.value.hello(id);
  await nextTick();
  act(pack.value, "party");
}
function take(): void {
  if (short.value > 0) return;
  store.value.choose(pack.value.id);
  picked.value = "";
  if (!mascotsOn.value) setMascotsOn(true);
}
</script>

<template>
  <section v-if="waiting.length" class="wp-mascot-choose" data-test="mascot-choose">
    <div class="wp-mascot-choose__head">
      <h3 class="wp-mascot-choose__title">{{ title }}</h3>
      <p class="wp-mascot-choose__line">{{ line }}</p>
    </div>
    <MascotStage class="wp-mascot-choose__stage" :pack="pack" :wear="pack.wear[0].id" :colour="pack.colours[0]?.id ?? ''" :name="pack.name" @poke="store.hello(pack.id)">
      <strong class="wp-mascot-stage__name">{{ pack.name }}</strong>
    </MascotStage>
    <p class="wp-mascot-choose__line wp-mascot-choose__about">{{ pack.about }}.</p>
    <ChoiceCards
      class="wp-mascot-choose__faces"
      compact
      :model-value="pack.id"
      :options="options"
      :aria-label="first ? 'Your first mascot' : 'Your next mascot'"
      test-prefix="mascot-choose"
      @update:model-value="pick"
    >
      <template #preview="{ option }">
        <span v-for="p in waiting.filter((x) => x.id === option.value)" :key="p.id" class="wp-mascot-choose__face">
          <MascotPicture :pack="p" :wear="p.wear[0].id" :colour="p.colours[0]?.id" :zoom="1" />
        </span>
      </template>
    </ChoiceCards>
    <div class="wp-mascot-choose__foot">
      <Button variant="primary" :disabled="short > 0" :hint="short > 0 ? `${short} more to go` : undefined" data-test="mascot-take" @click="take">
        <span class="wp-mascot-choose__take">Take {{ pack.name }} <MascotCoins v-if="price" :n="price" /></span>
      </Button>
    </div>
  </section>
</template>

<style scoped>
.wp-mascot-choose {
  container: wp-mascot-choose / inline-size; width: 100%; min-width: 0; overflow: hidden;
  border: 1px solid var(--wp-accent-500); border-radius: var(--wp-radius); background: var(--wp-bg-1);
}
.wp-mascot-choose__head, .wp-mascot-choose__foot { padding: var(--wp-space-5); }
.wp-mascot-choose__foot { display: flex; justify-content: center; padding-top: 0; }
.wp-mascot-choose__take { display: inline-flex; align-items: center; gap: var(--wp-space-3); }
.wp-mascot-choose__stage { height: 220px; }
/* All eight in one row, or four and four where it is narrow: nobody stands alone. */
.wp-mascot-choose__faces.wp-choice-cards { display: flex; flex-wrap: wrap; justify-content: center; max-width: 380px; margin-inline: auto; padding: var(--wp-space-5); }
.wp-mascot-choose__faces :deep(.wp-choice-card) { flex: 0 1 76px; align-items: center; text-align: center; }
.wp-mascot-choose__face { display: flex; align-items: flex-end; justify-content: center; height: 56px; }
@container wp-mascot-choose (min-width: 720px) {
  .wp-mascot-choose__faces.wp-choice-cards { max-width: none; }
}
@container wp-mascot-choose (min-width: 980px) {
  .wp-mascot-choose__faces :deep(.wp-choice-card) { flex-basis: 108px; }
  .wp-mascot-choose__face { height: 80px; transform: scale(1.5); transform-origin: bottom; }
}
.wp-mascot-choose__title { margin: 0; font-size: var(--wp-text-lg); line-height: var(--wp-line-lg); font-weight: 600; }
.wp-mascot-choose__about { padding: var(--wp-space-4) var(--wp-space-5) 0; text-align: center; }
.wp-mascot-choose__line { margin: 0; font-size: var(--wp-text-sm); line-height: var(--wp-line-sm); color: var(--wp-text-muted); }
</style>

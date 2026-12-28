<script setup lang="ts">
/**
 * One mascot's drawer: its stage, and under it what you can do with it (Care),
 * what it wears (Outfits), what it has found (Finds) and how all of them behave
 * (Settings). Opens from the button in the top bar, the ⋯ on the mascot, a
 * right-click on it, or the news it brings. It doesn't dim the page, so you see
 * what you do. Before anybody has moved in you choose your first one here.
 */
import { computed, ref, watch } from "vue";
import Button from "@/kit/Button.vue";
import Drawer from "@/kit/Drawer.vue";
import type { TabItem } from "@/kit/WpTabs.vue";
import LoadingMark from "@/kit/LoadingMark.vue";
import { mascotPanel } from "../../mascots/panel";
import { asked } from "../../mascots/saving";
import { PANEL_WIDTH, useMascots } from "../../mascots/store";
import { mascotsOn } from "../../mascots/switch";
import MascotChoose from "./MascotChoose.vue";
import MascotHome, { MASCOT_TABS, type MascotTab } from "./MascotHome.vue";
import MascotSettings from "./MascotSettings.vue";
import MascotVolume from "./MascotVolume.vue";

const TABS: TabItem<MascotTab>[] = [...MASCOT_TABS, { id: "settings", label: "Settings" }];

const { store, settings } = useMascots();
const sound = computed(() => settings.value.sound);
const quiet = computed(() => settings.value.quiet !== "off");

const pack = computed(() => (store.value.open ? store.value.pack(store.value.open) : undefined));
const tab = computed<MascotTab>(() => TABS.find((t) => t.id === store.value.tab)?.id ?? "care");
const here = computed(() => store.value.packs.filter((p) => store.value.met.includes(p.id)));
const out = computed(() => here.value.filter((p) => settings.value.pets.includes(p.id)));

/** Whose panel it was last, so the button in the top bar comes back to it. */
const last = ref("");
const host = computed(() => here.value.find((p) => p.id === last.value) ?? out.value[0] ?? here.value[0]);
watch(() => store.value.open, (id) => {
  if (!id) return;
  last.value = id;
  mascotPanel.value = true;
});
/* The player closes the panel of one who goes in; here the next one takes its place. */
watch([mascotPanel, () => host.value?.id, () => store.value.open], ([open, id]) => {
  if (!open) store.value.show(null);
  else if (id && !store.value.open) store.value.show(id, tab.value);
}, { immediate: true });
</script>

<template>
  <Drawer
    :open="mascotPanel"
    title="Mascots"
    :width="PANEL_WIDTH"
    :modal="false"
    @update:open="mascotPanel = false"
  >
    <template #header>
      <Button
        v-if="mascotsOn"
        variant="ghost"
        size="sm"
        :icon="quiet ? 'pi-moon' : 'pi-sun'"
        :pressed="quiet"
        :hint="quiet ? 'End quiet mode' : 'Quiet for now'"
        aria-label="Quiet mode"
        data-test="mascot-quiet"
        @click="store.set({ quiet: quiet ? 'off' : 'peek' })"
      />
      <Button
        v-if="mascotsOn"
        variant="ghost"
        size="sm"
        icon="pi-arrow-up-left"
        :pressed="settings.through"
        :hint="settings.through ? 'Clicks go through them. Make them clickable again' : 'Let clicks go through them'"
        aria-label="Clicks go through them"
        data-test="mascot-through"
        @click="store.set({ through: !settings.through })"
      />
      <Button
        variant="ghost"
        size="sm"
        :icon="sound ? 'pi-volume-up' : 'pi-volume-off'"
        :pressed="sound"
        :hint="sound ? 'Turn sound off' : 'Turn sound on'"
        aria-label="Sound"
        data-test="mascot-sound"
        @click="store.set({ sound: !sound })"
      />
      <MascotVolume class="wp-mascot-panel__volume" />
    </template>
    <MascotHome
      v-if="pack"
      class="wp-mascot-panel"
      fill
      :pack="pack"
      :tab="tab"
      :tabs="TABS"
      :crew="out.length ? out : here"
      @pick="(id) => store.show(id, tab)"
      @update:tab="(id) => store.show(store.open, id)"
    >
      <template #settings><MascotSettings in-panel /></template>
    </MascotHome>
    <MascotChoose v-else-if="asked" />
    <div v-else class="wp-mascot-panel-wait"><LoadingMark block label="Loading your mascots" /></div>
  </Drawer>
</template>

<style scoped>
/* The stage reaches the drawer's edges, and only what is under it scrolls. */
.wp-mascot-panel.wp-mascot-home { height: calc(100% + 2 * var(--wp-space-5)); margin: calc(-1 * var(--wp-space-5)); }
.wp-mascot-panel__volume { width: 64px; }
</style>

<style>
/* Under the top bar, whose button closes it again (as the assistant's drawer does). */
.wp-drawer:has(> .wp-drawer__body > :is(.wp-mascot-home, .wp-mascot-choose, .wp-mascot-panel-wait)) { top: var(--wp-topbar-h, 48px); }
</style>

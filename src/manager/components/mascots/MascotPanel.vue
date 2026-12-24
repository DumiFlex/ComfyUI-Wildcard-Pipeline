<script setup lang="ts">
/**
 * One mascot's drawer: its stage, and under it what you can do with it (Care),
 * what it wears (Outfits), what it has found (Finds) and how all of them behave
 * (Settings). Opens from the ⋯ on the mascot, a right-click on it, or the news
 * it brings. It doesn't dim the page, so you see what you do.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import Drawer from "@/kit/Drawer.vue";
import type { TabItem } from "@/kit/WpTabs.vue";
import { PANEL_WIDTH, useMascots } from "../../mascots/store";
import MascotHome, { MASCOT_TABS, type MascotTab } from "./MascotHome.vue";
import MascotPurse from "./MascotPurse.vue";
import MascotSettings from "./MascotSettings.vue";
import MascotVolume from "./MascotVolume.vue";

const TABS: TabItem<MascotTab>[] = [...MASCOT_TABS, { id: "settings", label: "Settings" }];

const { store, settings } = useMascots();
const sound = computed(() => settings.value.sound);
const quiet = computed(() => settings.value.quiet !== "off");

const pack = computed(() => (store.value.open ? store.value.pack(store.value.open) : undefined));
const tab = computed<MascotTab>(() => TABS.find((t) => t.id === store.value.tab)?.id ?? "care");
const out = computed(() => store.value.packs.filter((p) => settings.value.pets.includes(p.id)));
</script>

<template>
  <Drawer
    :open="!!pack"
    title="Mascots"
    :width="PANEL_WIDTH"
    :modal="false"
    @update:open="store.show(null)"
  >
    <template #header>
      <MascotPurse />
      <Button
        variant="ghost"
        size="sm"
        icon="pi-moon"
        :pressed="quiet"
        :hint="quiet ? 'End quiet mode' : 'Quiet for now'"
        aria-label="Quiet mode"
        data-test="mascot-quiet"
        @click="store.set({ quiet: quiet ? 'off' : 'peek' })"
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
      :crew="out"
      @pick="(id) => store.show(id, tab)"
      @update:tab="(id) => store.show(store.open, id)"
    >
      <template #settings><MascotSettings in-panel /></template>
    </MascotHome>
  </Drawer>
</template>

<style scoped>
/* The stage reaches the drawer's edges, and only what is under it scrolls. */
.wp-mascot-panel.wp-mascot-home { height: calc(100% + 2 * var(--wp-space-5)); margin: calc(-1 * var(--wp-space-5)); }
.wp-mascot-panel__volume { width: 64px; }
</style>

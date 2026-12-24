<script setup lang="ts">
/**
 * One mascot's drawer: feed it and play (Care), what it has found (Finds),
 * what it wears (Looks) and how all of them behave (Settings). Opens from the ⋯ on the mascot, a right-click on it,
 * or Settings › Mascots. It doesn't dim the page, so you see what you do.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import Drawer from "@/kit/Drawer.vue";
import WpSegmented from "@/kit/WpSegmented.vue";
import WpTabs from "@/kit/WpTabs.vue";
import { PANEL_WIDTH, useMascots } from "../../mascots/store";
import MascotCare from "./MascotCare.vue";
import MascotFinds from "./MascotFinds.vue";
import MascotLooks from "./MascotLooks.vue";
import MascotPurse from "./MascotPurse.vue";
import MascotSettings from "./MascotSettings.vue";
import MascotVolume from "./MascotVolume.vue";

type Tab = "care" | "finds" | "looks" | "settings";
const TABS: { id: Tab; label: string }[] = [
  { id: "care", label: "Care" },
  { id: "finds", label: "Finds" },
  { id: "looks", label: "Looks" },
  { id: "settings", label: "Settings" },
];

const { store, settings } = useMascots();
const sound = computed(() => settings.value.sound);

const pack = computed(() => (store.value.open ? store.value.pack(store.value.open) : undefined));
const tab = computed<Tab>(() => TABS.find((t) => t.id === store.value.tab)?.id ?? "care");
const out = computed(() => settings.value.pets.map((id) => ({ value: id, label: store.value.nameOf(id) })));
</script>

<template>
  <Drawer
    :open="!!pack"
    :title="tab === 'settings' ? 'All mascots' : pack ? store.nameOf(pack.id) : ''"
    :width="PANEL_WIDTH"
    :modal="false"
    @update:open="store.show(null)"
  >
    <template #header>
      <MascotPurse />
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
    <div v-if="pack" class="wp-mascot-panel">
      <WpSegmented
        v-if="out.length > 1 && tab !== 'settings'"
        :model-value="pack.id"
        :options="out"
        block
        aria-label="Mascot"
        @update:model-value="(id) => store.show(id)"
      />
      <WpTabs
        :model-value="tab"
        :tabs="TABS"
        :aria-label="store.nameOf(pack.id)"
        test-prefix="mascot-tab"
        @update:model-value="(id) => store.show(store.open, id)"
      >
        <template #panel>
          <div class="wp-mascot-panel__body">
            <MascotCare v-if="tab === 'care'" :pack="pack" />
            <MascotFinds v-else-if="tab === 'finds'" :key="pack.id" :pack="pack" />
            <MascotLooks v-else-if="tab === 'looks'" :pack="pack" />
            <MascotSettings v-else in-panel />
          </div>
        </template>
      </WpTabs>
    </div>
  </Drawer>
</template>

<style scoped>
.wp-mascot-panel { display: flex; flex-direction: column; gap: var(--wp-space-5); }
.wp-mascot-panel__volume { width: 72px; }
.wp-mascot-panel__body { padding-top: var(--wp-space-5); }
</style>

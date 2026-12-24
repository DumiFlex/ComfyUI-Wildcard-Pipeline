<script setup lang="ts">
/**
 * Settings › Mascots. The switch is here; everything else loads with the
 * player (`MascotSettings`), so opening Settings doesn't.
 */
import { defineAsyncComponent } from "vue";
import SettingGroup from "@/kit/SettingGroup.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import SettingRow from "../SettingRow.vue";
import { mascotsOn, setMascotsOn } from "../../../mascots/switch";

const MascotSettings = defineAsyncComponent(() => import("../../mascots/MascotSettings.vue"));
</script>

<template>
  <SettingGroup title="Mascots">
    <SettingRow
      label="Show mascots"
      hint="Small pixel characters that walk around the manager. They react to saves, test runs and errors, and work without the AI assistant."
      setting-key="mascots-on"
    >
      <WpSwitch
        :model-value="mascotsOn"
        size="md"
        aria-label="Show mascots"
        data-test="settings-mascots-on"
        @update:model-value="setMascotsOn"
      />
    </SettingRow>
  </SettingGroup>
  <MascotSettings />
</template>

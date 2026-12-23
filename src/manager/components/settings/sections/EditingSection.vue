<script setup lang="ts">
import WpSwitch from "@/kit/WpSwitch.vue";
import WpSegmented from "@/kit/WpSegmented.vue";
import Select from "@/kit/Select.vue";
import type { SelectOption } from "@/kit/select-types";
import SettingGroup from "@/kit/SettingGroup.vue";
import SettingRow from "../SettingRow.vue";
import { useUiStore, type EditorDetails, type SubcatDefault } from "../../../stores/uiStore";

const ui = useUiStore();

const DETAILS_OPTIONS = [{ value: "folded", label: "Folded" }, { value: "open", label: "Open" }];

const SUBCAT_DEFAULT_OPTIONS: SelectOption[] = [
  { value: "populated", label: "Expanded when it has groups" },
  { value: "always", label: "Always expanded" },
  { value: "never", label: "Always collapsed" },
];
</script>

<template>
  <SettingGroup title="All editors">
    <SettingRow
      label="Details at the top"
      hint="How name, category, tags and description start when you open a saved item. Folded, they show on one line with an Edit details button. A new item always starts open."
      setting-key="editor-details"
    >
      <WpSegmented
        :model-value="ui.editorDetails"
        :options="DETAILS_OPTIONS"
        aria-label="Details at the top of editors"
        data-test="settings-editor-details"
        @update:model-value="(v) => ui.setEditorDetails(v as EditorDetails)"
      />
    </SettingRow>
  </SettingGroup>
  <SettingGroup title="Wildcard editor">
    <SettingRow
      label="Keep empty tag groups"
      hint="A group with no tags in it normally disappears when you save the wildcard. Turn this on to keep the empty box so you can fill it later."
      setting-key="keep-empty-groups"
    >
      <WpSwitch
        size="md"
        :model-value="ui.keepEmptyTagGroups"
        aria-label="Keep empty tag groups"
        data-test="settings-keep-empty-groups"
        @update:model-value="ui.setKeepEmptyTagGroups($event)"
      />
    </SettingRow>
    <SettingRow
      label="Sub-categories panel"
      hint="Whether the sub-categories / axes panel starts open when you edit a wildcard. Collapsed, it shows its groups on one line."
      setting-key="subcat-panel"
    >
      <Select
        :model-value="ui.subcatDefault"
        :options="SUBCAT_DEFAULT_OPTIONS"
        :filterable="false"
        aria-label="Sub-categories panel default"
        data-test="settings-subcat-default"
        @update:model-value="(v) => ui.setSubcatDefault(v as SubcatDefault)"
      />
    </SettingRow>
  </SettingGroup>
</template>

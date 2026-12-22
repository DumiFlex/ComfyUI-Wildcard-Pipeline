<script setup lang="ts">
/**
 * ProposedOptionRow — an option the assistant proposes, as a tinted row of
 * the option list, in the list's own columns, and editable before it is
 * kept. A change to an option the filter hides gets a row too (the others
 * show in the row of their option, `ProposedChange`). Nothing here is in the
 * draft.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import WpNumber from "@/kit/WpNumber.vue";
import type { WildcardOption } from "../../api/types";
import type { PageRow } from "../../utils/page-review";
import { formatProbability } from "../../utils/percent";
import NegativeField from "../NegativeField.vue";
import RichTextInput from "../RichTextInput.vue";
import type { TagGroup } from "../TagPickerMenu.vue";
import OptionTagsCell from "./OptionTagsCell.vue";
import ProposedChange from "./ProposedChange.vue";

const props = defineProps<{
  row: PageRow;
  /** The new option as the user may edit it here; null for a change. */
  option: WildcardOption | null;
  /** The list has its tick column (bulk edit). */
  bulk: boolean;
  /** The new option's share of the draw if every proposed one is kept. */
  percent: number;
  /** The `@{}` lookups the value and negative fields share. */
  refs: Record<string, unknown>;
  groups: TagGroup[];
  allTags: string[];
  tagStyle: (tag: string) => Record<string, string>;
  pickerOpen: boolean;
}>();
const emit = defineEmits<{ keep: []; skip: []; "update:picker-open": [open: boolean] }>();

const tags = computed(() => props.option?.sub_categories ?? []);
const label = computed(() => props.row.diff.text || "the null option");

function toggleTag(tag: string): void {
  const o = props.option;
  if (!o) return;
  o.sub_categories = tags.value.includes(tag) ? tags.value.filter((t) => t !== tag) : [...tags.value, tag];
}

function setNegative(v: string | undefined): void {
  const o = props.option;
  if (!o) return;
  if (v === undefined) delete o.negative;
  else o.negative = v;
}
</script>

<template>
  <tr class="wp-prop-row" :data-change="row.diff.change" data-test="page-review-row">
    <template v-if="option && !option.is_null">
      <td v-if="bulk" />
      <td><span class="wp-prop-row__mark" aria-hidden="true">+</span><span class="wp-sr-only">Proposed option</span></td>
      <td>
        <WpNumber
          commit="input" class="wp-prop-row__weight" size="sm" :min="0.01" :step="0.1"
          :model-value="option.weight" aria-label="Weight of the proposed option"
          @update:model-value="(v) => { if (option && typeof v === 'number') option.weight = v }"
        />
      </td>
      <td>
        <RichTextInput
          :model-value="option.value" surface="wildcard" wrap v-bind="refs"
          aria-label="Proposed option value" @update:model-value="(v: string) => { if (option) option.value = v }"
        />
        <NegativeField
          :model-value="option.negative" surface="wildcard" label="option"
          :test-id="`page-review-neg-${option.id}`" v-bind="refs" @update:model-value="setNegative"
        />
      </td>
      <td>
        <OptionTagsCell
          :option-id="`new-${option.id}`" :tags="tags"
          :view="{ visible: tags, hiddenCount: 0, hiddenHasMatch: false }"
          :expanded="false" :picker-open="pickerOpen" :groups="groups" :all-tags="allTags" :tag-style="tagStyle"
          @toggle-tag="toggleTag" @update:picker-open="(v: boolean) => emit('update:picker-open', v)"
        />
      </td>
      <td><span class="wp-prop-row__share wp-mono" title="Its share if you keep everything proposed">{{ formatProbability(percent) }}</span></td>
    </template>
    <td v-else :colspan="bulk ? 7 : 6">
      <!-- A change to an option the filter hides names it here. -->
      <ProposedChange :row="row" @keep="emit('keep')" @skip="emit('skip')" />
    </td>
    <td v-if="option && !option.is_null">
      <div class="wp-prop-row__acts">
        <Button size="sm" variant="secondary" icon="pi-check" class="wp-prop-row__keep" :aria-label="`Keep: ${label}`" data-test="page-review-keep" @click="emit('keep')" />
        <Button size="sm" variant="secondary" icon="pi-times" :aria-label="`Skip: ${label}`" data-test="page-review-skip" @click="emit('skip')" />
      </div>
    </td>
  </tr>
</template>

<style scoped>
.wp-prop-row > td, .wp-prop-row:hover > td { background: color-mix(in oklab, var(--wp-success) 11%, var(--wp-bg-1)); }
.wp-prop-row > td:first-child { box-shadow: inset 3px 0 0 var(--wp-success); }
.wp-prop-row[data-change="changed"] > td, .wp-prop-row[data-change="changed"]:hover > td { background: color-mix(in oklab, var(--wp-warn) 9%, var(--wp-bg-1)); }
.wp-prop-row[data-change="changed"] > td:first-child { box-shadow: inset 3px 0 0 var(--wp-warn); }
.wp-prop-row[data-change="removed"] > td, .wp-prop-row[data-change="removed"]:hover > td { background: color-mix(in oklab, var(--wp-danger) 9%, var(--wp-bg-1)); }
.wp-prop-row[data-change="removed"] > td:first-child { box-shadow: inset 3px 0 0 var(--wp-danger); }
.wp-prop-row__mark { display: inline-block; width: 14px; text-align: center; font-weight: 600; color: var(--wp-success); }
.wp-prop-row__weight { width: 76px; }
.wp-prop-row__share { color: var(--wp-text-muted); }
.wp-prop-row__acts { display: flex; gap: 4px; justify-content: flex-end; }
.wp-prop-row__keep { color: var(--wp-success); }
</style>

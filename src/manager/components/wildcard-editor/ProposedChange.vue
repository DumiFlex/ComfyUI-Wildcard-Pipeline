<script setup lang="ts">
/**
 * ProposedChange — what the assistant would make of one option, inside that
 * option's row: old → new, or that it goes, with Keep and Skip. The option itself stays editable above it.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import type { PageRow } from "../../utils/page-review";
import AiOptionRow from "../ai/views/AiOptionRow.vue";

const props = defineProps<{ row: PageRow }>();
const emit = defineEmits<{ keep: []; skip: [] }>();

const SAY: Record<string, string> = {
  added: "Proposed: add the null option", changed: "Proposed change", removed: "Proposed removal",
};
const label = computed(() => props.row.diff.text || "the null option");
</script>

<template>
  <div class="wp-prop-change" :data-change="row.diff.change" data-test="page-review-change">
    <div class="wp-prop-change__head">
      <p class="wp-prop-change__say">{{ SAY[row.diff.change] }}</p>
      <Button size="sm" variant="secondary" icon="pi-check" class="wp-prop-change__keep" :aria-label="`Keep the change to ${label}`" data-test="page-review-keep" @click="emit('keep')" />
      <Button size="sm" variant="secondary" icon="pi-times" :aria-label="`Skip the change to ${label}`" data-test="page-review-skip" @click="emit('skip')" />
    </div>
    <p v-if="row.edited" class="wp-prop-change__edited">You edited it since. Keeping this replaces your edit.</p>
    <AiOptionRow v-if="row.diff.change === 'changed'" :row="row.diff" full />
  </div>
</template>

<style scoped>
.wp-prop-change { display: flex; flex-direction: column; gap: 2px; margin-top: 6px; }
.wp-prop-change__head { display: flex; align-items: center; gap: 4px; }
.wp-prop-change__say { flex: 1; min-width: 0; margin: 0; font-size: 12px; color: var(--wp-text-muted); }
.wp-prop-change__edited { margin: 0; font-size: 12px; color: var(--wp-warn); }
.wp-prop-change__keep { color: var(--wp-success); }
</style>

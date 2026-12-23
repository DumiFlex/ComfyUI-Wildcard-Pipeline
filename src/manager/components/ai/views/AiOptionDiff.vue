<script setup lang="ts">
/**
 * AiOptionDiff — a wildcard edit drawn like the wildcard editor's option
 * list: each option with its share of the draw, tags and negative, marked
 * + new, − removed or ~ changed (old struck → new). The options the edit
 * leaves alone fold into "N unchanged" in the chat; the magnifier (`full`)
 * lists them, dimmed.
 */
import { computed } from "vue";
import type { CardView, OptionDiffRow } from "../../../composables/card-views/types";
import AiInfoDiff from "./AiInfoDiff.vue";
import AiOptionRow from "./AiOptionRow.vue";

type View = Extract<CardView, { kind: "options" }>;
const props = defineProps<{ view: View; full?: boolean }>();
defineSlots<{ "row-end"?(p: { row: OptionDiffRow }): unknown }>();

/** Changed rows the chat card shows before "+N more". */
const CAP = 8;

const MARK: Record<string, string> = { added: "+", removed: "−", changed: "~", same: "" };
const LABEL: Record<string, string> = { added: "New option", removed: "Removed", changed: "Changed", same: "Unchanged" };

const changed = computed(() => props.view.rows.filter((r) => r.change !== "same"));
const shown = computed<OptionDiffRow[]>(() => (props.full ? props.view.rows : changed.value.slice(0, CAP)));
const more = computed(() => (props.full ? 0 : Math.max(0, changed.value.length - CAP)));
</script>

<template>
  <div class="wp-ai-optdiff" data-test="ai-card-option-diff">
    <AiInfoDiff v-if="view.fields.length" :rows="view.fields" :full="full" />
    <template v-if="view.rows.length">
      <p class="wp-ai-optdiff__head">
        <span>{{ view.before }} → {{ view.after }} option{{ view.after === 1 ? "" : "s" }}</span>
        <span v-if="view.same && !full" data-test="ai-card-unchanged"> · {{ view.same }} unchanged</span>
      </p>
      <ul class="wp-ai-optdiff__rows">
        <li v-for="r in shown" :key="r.id + r.change" :data-change="r.change" data-test="ai-card-option-row">
          <span class="wp-ai-diff__mark" aria-hidden="true">{{ MARK[r.change] }}</span><span class="wp-ai-diff__sr">{{ LABEL[r.change] }}: </span>
          <AiOptionRow :row="r" :full="full" />
          <slot name="row-end" :row="r" />
        </li>
      </ul>
      <p v-if="more" class="wp-ai-diff__more" data-test="ai-card-more">+{{ more }} more change{{ more === 1 ? "" : "s" }}</p>
    </template>
  </div>
</template>

<style scoped src="./card-diff.css"></style>
<style scoped>
.wp-ai-optdiff { display: flex; flex-direction: column; gap: 6px; }
.wp-ai-optdiff__head { margin: 0; font-size: 11.5px; color: var(--wp-text-muted); }
.wp-ai-optdiff__rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.wp-ai-optdiff__rows > li { display: flex; gap: 6px; align-items: baseline; padding: 2px 6px 2px 2px; border-radius: min(4px, var(--wp-radius-cap, 999px)); }
.wp-ai-optdiff__rows > li[data-change="added"] { background: color-mix(in oklab, var(--wp-success) 9%, transparent); }
.wp-ai-optdiff__rows > li[data-change="removed"] { background: color-mix(in oklab, var(--wp-danger) 8%, transparent); }
</style>

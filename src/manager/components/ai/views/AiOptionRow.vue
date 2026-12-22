<script setup lang="ts">
/**
 * One changed option of a wildcard edit: its text (old struck → new), share
 * of the draw, tags and negative. Drawn in the change card's list
 * (`AiOptionDiff`) and under the option itself in the open editor
 * (`ProposedOptionRow`).
 */
import { computed } from "vue";
import type { OptionDiffRow } from "../../../composables/card-views/types";
import { formatProbability } from "../../../utils/percent";
import AiSyntax from "../AiSyntax.vue";

const props = defineProps<{ row: OptionDiffRow; full?: boolean }>();

/** The share old → new, only when it moves enough to read differently. */
const shareMoved = computed(() => props.row.wasShare !== null
  && formatProbability(props.row.wasShare) !== formatProbability(props.row.share));
</script>

<template>
  <div class="wp-ai-optrow__body">
    <div class="wp-ai-optrow__line">
      <span class="wp-ai-optrow__text" :class="{ 'wp-ai-diff__was': row.change === 'removed', 'wp-ai-optrow__clamp': !full }">
        <template v-if="row.wasText !== null"><span class="wp-ai-diff__was"><AiSyntax v-if="row.wasText" :text="row.wasText" /><template v-else>nothing</template></span><span class="wp-ai-diff__arrow" aria-label="becomes">→</span></template>
        <template v-if="row.empty">∅ nothing</template><AiSyntax v-else :text="row.text" />
      </span>
      <span class="wp-ai-optrow__share wp-mono" :title="row.wasWeight !== null ? `Weight ${row.wasWeight} → ${row.weight}` : `Weight ${row.weight}`">
        <template v-if="shareMoved"><span class="wp-ai-diff__was">{{ formatProbability(row.wasShare ?? 0) }}</span><span class="wp-ai-diff__arrow">→</span></template>{{ formatProbability(row.share) }}
      </span>
    </div>
    <div v-if="row.tags.length || row.fallback || row.wasFallback !== null" class="wp-ai-optrow__chips">
      <span v-if="row.fallback || row.wasFallback !== null" class="wp-ai-diff__chip" :data-change="row.wasFallback === null ? undefined : row.fallback ? 'added' : 'removed'"><i class="pi pi-shield" aria-hidden="true" />&nbsp;fallback</span>
      <span v-for="t in row.tags" :key="t.tag" class="wp-ai-diff__chip" :data-change="t.change === 'same' ? undefined : t.change">#{{ t.tag }}</span>
    </div>
    <div v-if="row.negative || row.wasNegative" class="wp-ai-optrow__neg" :class="{ 'wp-ai-optrow__clamp': !full }">
      <span class="wp-ai-optrow__neg-label">Negative</span>
      <template v-if="row.wasNegative !== null"><span class="wp-ai-diff__was"><AiSyntax v-if="row.wasNegative" :text="row.wasNegative" /><template v-else>none</template></span><span class="wp-ai-diff__arrow" aria-label="becomes">→</span></template>
      <AiSyntax v-if="row.negative" :text="row.negative" /><span v-else class="wp-ai-diff__none">none</span>
    </div>
  </div>
</template>

<style scoped src="./card-diff.css"></style>
<style scoped>
.wp-ai-optrow__body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.wp-ai-optrow__line { display: flex; gap: 8px; align-items: baseline; }
.wp-ai-optrow__text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.wp-ai-optrow__share { flex: none; font-size: 11.5px; color: var(--wp-text-muted); white-space: nowrap; }
.wp-ai-optrow__chips { display: flex; flex-wrap: wrap; gap: 4px; }
.wp-ai-optrow__neg { font-size: 12px; color: var(--wp-text-muted); overflow-wrap: anywhere; }
.wp-ai-optrow__neg-label { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; margin-right: 6px; color: var(--wp-danger); }
.wp-ai-optrow__clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; }
</style>

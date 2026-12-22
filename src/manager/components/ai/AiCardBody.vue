<script setup lang="ts">
/**
 * AiCardBody — one proposed change in full: what it's for, a new item's
 * description and tags, its new options with their ticks, its content the
 * way the item's editor lays it out, and its warnings. The card preview and
 * the review window both draw it.
 *
 * `changes` leaves out the parts a change doesn't touch.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import type { AiChatProposal } from "../../api/types";
import { cardMeta, cardOptions, cardTicks, cardViews, otherPreview } from "../../composables/aiCards";
import { useCardViewContext } from "../../composables/card-views/context";
import { changesOnly } from "../../utils/review";
import AiCardView from "./AiCardView.vue";
import AiSyntax from "./AiSyntax.vue";

const props = defineProps<{
  proposal: AiChatProposal;
  /** Ids of the new options (or pickable items) the user unticked. */
  skipped?: readonly string[] | undefined;
  locked?: boolean | undefined;
  changes?: boolean | undefined;
  /** Without its summary and warnings, where the card around it has them. */
  bare?: boolean | undefined;
}>();
const emit = defineEmits<{ toggle: [id: string]; "toggle-all": [on: boolean] }>();

const meta = computed(() => cardMeta(props.proposal));
const options = computed(() => cardOptions(props.proposal));
const viewContext = useCardViewContext();
const allViews = computed(() => cardViews(props.proposal, viewContext));
const views = computed(() => (props.changes ? allViews.value.map(changesOnly) : allViews.value));
const lines = computed(() => (views.value.length ? [] : otherPreview(props.proposal, options.value)));
/** Ticks an item view draws (bulk items, new categories); options tick here. */
const itemTicks = computed(() => (cardTicks(props.proposal) && !options.value ? props.skipped ?? [] : undefined));
const kept = computed(() => options.value?.filter((o) => !props.skipped?.includes(o.id)).length ?? 0);
</script>

<template>
  <div class="wp-ai-preview" :data-bare="bare || undefined">
    <p v-if="!bare" class="wp-ai-preview__summary">{{ proposal.summary }}</p>
    <dl v-if="meta" class="wp-ai-preview__meta">
      <template v-if="meta.variable">
        <dt>Variable</dt><dd><code>${{ meta.variable }}</code></dd>
      </template>
      <dt>Description</dt>
      <dd :data-empty="!meta.description || undefined">{{ meta.description || "None" }}</dd>
      <dt>Tags</dt>
      <dd>
        <span v-for="t in meta.tags" :key="t" class="wp-ai-preview__chip">#{{ t }}</span>
        <span v-if="!meta.tags.length" data-empty="true">None</span>
      </dd>
    </dl>
    <section v-if="options" :class="['wp-ai-preview__opts', { 'wp-ai-preview__opts--ticks': options.length > 1 }]">
      <div class="wp-ai-preview__opts-head">
        <h4>{{ skipped?.length ? `${kept} of ${options.length}` : options.length }} option{{ options.length === 1 ? "" : "s" }}</h4>
        <Button
          v-if="!locked && options.length > 1"
          variant="link"
          size="sm"
          data-test="ai-preview-tick-all"
          @click="emit('toggle-all', kept < options.length)"
        >{{ kept < options.length ? "Tick all" : "Untick all" }}</Button>
      </div>
      <ol>
        <li v-for="o in options" :key="o.id" :data-off="skipped?.includes(o.id) || undefined">
          <Checkbox
            v-if="options.length > 1"
            size="sm"
            :model-value="!skipped?.includes(o.id)"
            :disabled="locked"
            :aria-label="`Keep ${o.empty ? 'the empty option' : o.text}`"
            data-test="ai-preview-option"
            @update:model-value="emit('toggle', o.id)"
          />
          <span class="wp-ai-preview__opt-text"><template v-if="o.empty">∅ nothing</template><AiSyntax v-else :text="o.text" /></span>
          <span v-if="o.weight !== 1" class="wp-ai-preview__dim">×{{ o.weight }}</span>
          <span v-if="o.fallback" class="wp-ai-preview__chip">fallback</span>
          <span v-for="t in o.tags" :key="t" class="wp-ai-preview__chip">#{{ t }}</span>
          <span v-if="o.negative" class="wp-ai-preview__neg">− <AiSyntax :text="o.negative" /></span>
        </li>
      </ol>
    </section>
    <AiCardView v-for="(v, j) in views" :key="j" :view="v" full :skip="itemTicks" :locked="locked" @toggle="(id) => emit('toggle', id)" />
    <ul v-if="lines.length" class="wp-ai-preview__lines">
      <li v-for="(l, i) in lines" :key="i"><AiSyntax :text="l" /></li>
    </ul>
    <ul v-if="proposal.warnings.length && !bare" class="wp-ai-preview__warnings">
      <li v-for="(w, i) in proposal.warnings" :key="i"><i class="pi pi-exclamation-triangle" aria-hidden="true" /> {{ w }}</li>
    </ul>
  </div>
</template>

<style scoped>
.wp-ai-preview { display: flex; flex-direction: column; gap: 12px; font-size: 13px; }
.wp-ai-preview__summary { margin: 0; color: var(--wp-text-muted); }
.wp-ai-preview__meta { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; margin: 0; }
.wp-ai-preview__meta dt { color: var(--wp-text-dim); }
.wp-ai-preview__meta dd { margin: 0; display: flex; flex-wrap: wrap; gap: 4px; overflow-wrap: anywhere; white-space: pre-wrap; }
.wp-ai-preview__meta [data-empty] { color: var(--wp-text-dim); font-style: italic; }
.wp-ai-preview__chip { font-size: 11px; padding: 0 6px; border-radius: var(--wp-radius-cap, 999px); background: var(--wp-bg-3); color: var(--wp-accent-400, var(--wp-accent-500)); }
.wp-ai-preview__opts { border: 1px solid var(--wp-border); border-radius: min(6px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-1, var(--wp-bg-2)); padding: 6px 10px; }
.wp-ai-preview__opts-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0 0 4px; }
.wp-ai-preview__opts h4 { margin: 0; font-size: 12px; font-weight: 600; color: var(--wp-text-muted); }
.wp-ai-preview__opts ol { margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 3px; }
.wp-ai-preview__opts li { overflow-wrap: anywhere; }
.wp-ai-preview__opts--ticks ol { padding-left: 0; list-style: none; }
.wp-ai-preview__opts--ticks li { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; }
.wp-ai-preview__opts--ticks li > span + span { margin-left: 0; }
.wp-ai-preview[data-bare] { gap: 8px; }
.wp-ai-preview[data-bare] .wp-ai-preview__opts li:not([data-off]) {
  padding: 2px 6px; margin-inline: -4px; border-radius: min(4px, var(--wp-radius-cap, 999px));
  background: color-mix(in oklab, var(--wp-success) 14%, transparent);
}
.wp-ai-preview__opts li[data-off] .wp-ai-preview__opt-text { color: var(--wp-text-dim); text-decoration: line-through; }
.wp-ai-preview__opts li > span + span { margin-left: 6px; }
.wp-ai-preview__dim { color: var(--wp-text-muted); font-size: 12px; }
.wp-ai-preview__neg { font-size: 12px; color: var(--wp-danger); }
.wp-ai-preview__lines { margin: 0; padding-left: 18px; overflow-wrap: anywhere; }
.wp-ai-preview__warnings { list-style: none; margin: 0; padding: 0; color: var(--wp-warn); font-size: 12.5px; display: flex; flex-direction: column; gap: 4px; overflow-wrap: anywhere; }
</style>

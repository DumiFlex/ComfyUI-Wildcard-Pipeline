<script setup lang="ts">
/**
 * AiPromptCompare — "What it does to a prompt": the same items run on the
 * same seed as they are now and with the changes in, side by side, the
 * words that differ marked. It starts on a seed that shows the change;
 * "Another seed" moves to the next one that does. Nothing is saved and no
 * model is asked.
 */
import { computed, onBeforeUnmount, ref, watch } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import { api } from "../../api/client";
import type { AiCompareChange, AiCompareResult } from "../../api/types";
import { diffWords, type TextPart } from "../../utils/card-diff";

const props = defineProps<{
  changes: AiCompareChange[];
  /** The change looked at: seeds where it shows come first. */
  focus: string;
  /** What the "with" side holds, in words ("this change and 2 accepted"). */
  what: string;
  /** Runs the comparison instead of `/ai/compare` on `changes` (a version of
   *  a bundle); asked again when `focus` changes. */
  runner?: ((seed: number) => Promise<AiCompareResult>) | undefined;
}>();

const result = ref<AiCompareResult | null>(null);
const error = ref("");
const loading = ref(false);
let turn = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

async function run(seed: number): Promise<void> {
  const mine = ++turn;
  loading.value = true;
  try {
    const got = props.runner
      ? await props.runner(seed)
      : await api.ai.compare({ changes: props.changes, seed, focus: props.focus });
    if (mine !== turn) return;
    result.value = got;
    error.value = "";
  } catch (err) {
    if (mine !== turn) return;
    result.value = null;
    error.value = err instanceof Error ? err.message : String(err);
  } finally {
    if (mine === turn) loading.value = false;
  }
}

/** Stepping through the list with J / K shouldn't run every change passed. */
const DELAY_MS = 200;
watch(() => JSON.stringify([props.focus, props.changes]), () => {
  clearTimeout(timer);
  turn += 1;
  loading.value = true;
  timer = setTimeout(() => void run(1), DELAY_MS);
}, { immediate: true });
onBeforeUnmount(() => { clearTimeout(timer); turn += 1; });

const parts = computed(() => (result.value?.now ? diffWords(result.value.now.prompt, result.value.with.prompt, { inline: false }) : []));
const negParts = computed(() => (result.value?.now ? diffWords(result.value.now.negative, result.value.with.negative, { inline: false }) : []));
const side = (list: TextPart[], drop: TextPart["change"]): TextPart[] => list.filter((x) => x.change !== drop);
const hasNegative = computed(() => !!(result.value?.now?.negative || result.value?.with.negative));

const through = computed(() => {
  const r = result.value;
  if (!r) return "";
  return r.template ? `through ${r.template}` : r.items.length === 1 ? "" : "values joined, no template reads them";
});
</script>

<template>
  <section class="wp-ai-compare" :aria-busy="loading" data-test="ai-compare">
    <div class="wp-ai-compare__head">
      <h4>What it does to a prompt</h4>
      <span v-if="result" class="wp-ai-compare__seed" data-test="ai-compare-seed">seed {{ result.seed }}<template v-if="through"> · {{ through }}</template></span>
      <Button
        v-if="result"
        variant="ghost"
        size="sm"
        icon="pi-refresh"
        :disabled="loading"
        data-test="ai-compare-next"
        @click="run((result?.seed ?? 0) + 1)"
      >Another seed</Button>
    </div>
    <Banner v-if="error" tone="info" size="sm" data-test="ai-compare-error">Couldn't run it: {{ error }}</Banner>
    <template v-else-if="result">
      <Banner v-if="result.same" tone="info" size="sm" data-test="ai-compare-same">None of {{ result.tried }} seeds gave a different prompt.</Banner>
      <div class="wp-ai-compare__sides" :data-stale="loading || undefined">
        <div v-if="result.now" class="wp-ai-compare__side" data-test="ai-compare-now">
          <span class="wp-ai-compare__label">Now</span>
          <p><template v-for="(x, i) in side(parts, 'added')" :key="i"><del v-if="x.change === 'removed'">{{ x.text }}</del><template v-else>{{ x.text }}</template></template><em v-if="!result.now.prompt">Nothing</em></p>
          <p v-if="hasNegative" class="wp-ai-compare__neg"><span>Negative</span> <template v-for="(x, i) in side(negParts, 'added')" :key="i"><del v-if="x.change === 'removed'">{{ x.text }}</del><template v-else>{{ x.text }}</template></template></p>
        </div>
        <div class="wp-ai-compare__side" data-test="ai-compare-with">
          <span class="wp-ai-compare__label">With {{ what }}</span>
          <template v-if="result.now">
            <p><template v-for="(x, i) in side(parts, 'removed')" :key="i"><ins v-if="x.change === 'added'">{{ x.text }}</ins><template v-else>{{ x.text }}</template></template><em v-if="!result.with.prompt">Nothing</em></p>
            <p v-if="hasNegative" class="wp-ai-compare__neg"><span>Negative</span> <template v-for="(x, i) in side(negParts, 'removed')" :key="i"><ins v-if="x.change === 'added'">{{ x.text }}</ins><template v-else>{{ x.text }}</template></template></p>
          </template>
          <template v-else>
            <p>{{ result.with.prompt }}<em v-if="!result.with.prompt">Nothing</em></p>
            <p v-if="hasNegative" class="wp-ai-compare__neg"><span>Negative</span> {{ result.with.negative }}</p>
          </template>
        </div>
      </div>
    </template>
    <p v-else class="wp-ai-compare__wait">Running both versions…</p>
  </section>
</template>

<style scoped>
.wp-ai-compare { display: flex; flex-direction: column; gap: 8px; container: wp-ai-compare / inline-size; }
.wp-ai-compare__head { display: flex; align-items: center; gap: 10px; min-height: 28px; }
.wp-ai-compare__head h4 { margin: 0; font-size: 12.5px; font-weight: 600; color: var(--wp-text-muted); white-space: nowrap; }
.wp-ai-compare__seed { flex: 1; min-width: 0; font-size: 12px; color: var(--wp-text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-ai-compare__sides { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 12px; transition: opacity 120ms; }
.wp-ai-compare__sides[data-stale] { opacity: 0.5; }
@container wp-ai-compare (max-width: 520px) { .wp-ai-compare__sides { grid-auto-flow: row; } }
.wp-ai-compare__side { border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); padding: 10px 12px; min-width: 0; }
.wp-ai-compare__label { font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-compare__side p { margin: 4px 0 0; font-family: var(--wp-font-mono, monospace); font-size: 12.5px; line-height: 1.6; overflow-wrap: anywhere; white-space: pre-wrap; }
.wp-ai-compare__neg { color: var(--wp-text-muted); }
.wp-ai-compare__neg span { font-family: var(--wp-font-sans, sans-serif); font-size: 11.5px; color: var(--wp-danger); }
.wp-ai-compare__side ins { text-decoration: none; background: color-mix(in oklab, var(--wp-success) 26%, transparent); }
.wp-ai-compare__side del { text-decoration: none; background: color-mix(in oklab, var(--wp-danger) 26%, transparent); }
.wp-ai-compare__side em, .wp-ai-compare__wait { color: var(--wp-text-dim); }
.wp-ai-compare__wait { margin: 0; font-size: 12.5px; }
</style>

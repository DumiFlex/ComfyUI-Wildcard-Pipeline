<script setup lang="ts">
/**
 * AiTestCard — a chat run_test as a card: each variable's top values as
 * bars (with the share before the proposed changes when the run compared
 * them), options never picked, warnings and sample prompts. "Open in Test
 * Runner" runs the same stack there, where the user can dig in.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import type { AiTestCard } from "../../api/types";

const props = defineProps<{ card: AiTestCard; full?: boolean }>();
const emit = defineEmits<{ (e: "open"): void; (e: "zoom"): void }>();

/** Never-picked lists and warnings shown before the preview's full list. */
const NOTES_SHOWN = 2;
/** Variables and values per variable the compact card shows. */
const VARS_SHOWN = 3;
const TOPS_SHOWN = 3;

const shown = computed(() => props.full ? props.card.vars
  : props.card.vars.filter((v) => !v.internal).slice(0, VARS_SHOWN));
const never = computed(() => props.full ? props.card.never : props.card.never.slice(0, NOTES_SHOWN));
const warnings = computed(() => props.full ? props.card.warnings
  : props.card.warnings.slice(0, NOTES_SHOWN));
const hiddenNotes = computed(() => props.card.never.length + props.card.warnings.length
  - never.value.length - warnings.value.length);
const hidden = computed(() => props.card.vars.length - shown.value.length);
const expanded = ref(false);
/** Folded: the title line and a one-line summary only. */
const folded = ref(false);
/** Variables whose every value shows. */
const openVars = ref(new Set<string>());

function tops(v: AiTestCard["vars"][number]): AiTestCard["vars"][number]["tops"] {
  return props.full || openVars.value.has(v.name) ? v.tops : v.tops.slice(0, TOPS_SHOWN);
}

function toggleVar(name: string): void {
  const next = new Set(openVars.value);
  if (next.has(name)) next.delete(name);
  else next.add(name);
  openVars.value = next;
}

const summary = computed(() => {
  const c = props.card;
  const parts = [`${c.vars.length} variable${c.vars.length === 1 ? "" : "s"}`];
  if (c.never.length) parts.push(`${c.never.length} with options never picked`);
  if (c.warnings.length) parts.push(`${c.warnings.length} warning${c.warnings.length === 1 ? "" : "s"}`);
  return parts.join(" · ");
});

function delta(top: { pct: number; was?: number }): string {
  if (top.was === undefined || top.was === top.pct) return "";
  return `${top.was}% → `;
}
</script>

<template>
  <article class="wp-ai-test" data-test="ai-test-card">
    <header class="wp-ai-test__head">
      <i class="pi pi-play-circle" aria-hidden="true" />
      <span class="wp-ai-test__title">
        Test run · {{ card.runs }} seed{{ card.runs === 1 ? "" : "s" }}
        <template v-if="card.compared"> · was → now</template>
      </span>
      <span v-if="card.failed" class="wp-ai-test__bad">{{ card.failed }} failed</span>
      <Button
        v-if="!full"
        variant="ghost"
        size="sm"
        icon="pi-search-plus"
        aria-label="Show the whole test run"
        title="Show the whole test run"
        data-test="ai-test-zoom"
        @click="emit('zoom')"
      />
      <Button
        v-if="!full"
        variant="ghost"
        size="sm"
        :icon="folded ? 'pi-chevron-down' : 'pi-chevron-up'"
        :aria-label="folded ? 'Show the test run' : 'Fold the test run'"
        :aria-expanded="!folded"
        data-test="ai-test-fold"
        @click="folded = !folded"
      />
    </header>
    <p v-if="folded" class="wp-ai-test__dim wp-ai-test__note" data-test="ai-test-summary">{{ summary }}</p>
    <template v-else>

    <div v-for="v in (expanded ? card.vars : shown)" :key="v.name" class="wp-ai-test__var" data-test="ai-test-var">
      <div class="wp-ai-test__var-head">
        <code>${{ v.name }}</code>
        <span class="wp-ai-test__dim">{{ v.distinct }} different{{ v.set === undefined ? "" : `, set in ${v.set} of ${card.runs} runs` }}</span>
      </div>
      <div v-for="(t, i) in tops(v)" :key="i" class="wp-ai-test__bar-row">
        <span class="wp-ai-test__value" :title="t.v">{{ t.v || "(empty)" }}</span>
        <span class="wp-ai-test__bar" aria-hidden="true">
          <span v-if="t.was !== undefined" class="wp-ai-test__bar-was" :style="{ width: `${t.was}%` }" />
          <span class="wp-ai-test__bar-now" :style="{ width: `${t.pct}%` }" />
        </span>
        <span class="wp-ai-test__pct">{{ delta(t) }}{{ t.pct }}%</span>
      </div>
      <Button
        v-if="!full && v.tops.length > TOPS_SHOWN"
        variant="link"
        size="sm"
        class="wp-ai-test__more"
        data-test="ai-test-var-more"
        @click="toggleVar(v.name)"
      >{{ openVars.has(v.name) ? "Show fewer" : `${v.tops.length - TOPS_SHOWN} more value${v.tops.length - TOPS_SHOWN === 1 ? "" : "s"}` }}</Button>
    </div>
    <Button
      v-if="!full && (hidden > 0 || (expanded && card.vars.length > shown.length))"
      variant="link"
      size="sm"
      class="wp-ai-test__more"
      @click="expanded = !expanded"
    >{{ expanded ? "Show fewer" : `${hidden} more variable${hidden === 1 ? "" : "s"}` }}</Button>

    <p v-for="n in never" :key="n.name" class="wp-ai-test__note" data-test="ai-test-never">
      <i class="pi pi-eye-slash" aria-hidden="true" />
      Never picked in <b>{{ n.name }}</b>: <span :class="{ 'wp-ai-test__clamp': !full }">{{ n.values.join(", ") }}{{ n.more ? ` (+${n.more})` : "" }}</span>
    </p>
    <p v-for="(w, i) in warnings" :key="`w${i}`" class="wp-ai-test__note wp-ai-test__warn">
      <i class="pi pi-exclamation-triangle" aria-hidden="true" />
      {{ w.text }} <span class="wp-ai-test__dim">({{ w.count }} of {{ card.runs }})</span>
    </p>
    <p v-if="!full && hiddenNotes > 0" class="wp-ai-test__dim wp-ai-test__note">+{{ hiddenNotes }} more in the full view</p>
    <details v-if="card.prompts.length" class="wp-ai-test__prompts" :open="full">
      <summary>Sample prompts</summary>
      <p v-for="(p, i) in card.prompts" :key="i" :class="{ 'wp-ai-test__clamp': !full }">{{ p.p }}<span v-if="p.n" class="wp-ai-test__dim"> · negative: {{ p.n }}</span></p>
    </details>
    </template>

    <footer class="wp-ai-test__foot">
      <Button
        size="sm"
        variant="secondary"
        icon="pi-external-link"
        :disabled="!card.stack.length"
        :title="card.stack.length ? 'Run the same stack in the Test Runner' : 'Everything in this run is still a card'"
        data-test="ai-test-open"
        @click="emit('open')"
      >Open in Test Runner</Button>
    </footer>
  </article>
</template>

<style scoped>
.wp-ai-test { display: flex; flex-direction: column; gap: 6px; padding: 8px 10px; border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-sunken, rgb(0 0 0 / 15%)); font-size: 12px; }
.wp-ai-test__head { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.wp-ai-test__title { flex: 1; }
.wp-ai-test__bad { color: var(--wp-danger); font-weight: 500; }
.wp-ai-test__var { display: flex; flex-direction: column; gap: 2px; }
.wp-ai-test__var .wp-ai-test__more { margin-top: -2px; }
.wp-ai-test__var-head { display: flex; justify-content: space-between; gap: 8px; }
.wp-ai-test__dim { color: var(--wp-text-dim); font-weight: 400; }
.wp-ai-test__bar-row { display: grid; grid-template-columns: minmax(0, 1fr) 72px auto; align-items: center; gap: 6px; }
.wp-ai-test__value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-ai-test__bar { position: relative; height: 6px; border-radius: min(3px, var(--wp-radius-cap, 999px)); background: var(--wp-border); overflow: hidden; }
.wp-ai-test__bar-was { position: absolute; inset: 0 auto 0 0; background: var(--wp-text-dim); opacity: 0.45; }
.wp-ai-test__bar-now { position: absolute; inset: 0 auto 0 0; background: var(--wp-accent-500); }
.wp-ai-test__pct { font-variant-numeric: tabular-nums; color: var(--wp-text-muted); white-space: nowrap; }
.wp-ai-test__more { align-self: flex-start; }
.wp-ai-test__note { margin: 0; display: flex; gap: 6px; align-items: baseline; overflow-wrap: anywhere; }
.wp-ai-test__warn { color: var(--wp-warn); }
.wp-ai-test__prompts summary { cursor: pointer; color: var(--wp-text-muted); }
.wp-ai-test__prompts p { margin: 4px 0 0; overflow-wrap: anywhere; }
.wp-ai-test__foot { display: flex; justify-content: flex-end; }
.wp-ai-test__clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; }
</style>

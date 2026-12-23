<script setup lang="ts">
/**
 * The **Check with AI** card on the Wildcard packs review. It reads the
 * converted pack and lists suggestions; `use` hands the ticked ones to
 * PackConverter, which converts again with them. Nothing is imported here.
 */
import { computed } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import Disclosure from "@/kit/Disclosure.vue";
import ProgressBar from "@/kit/ProgressBar.vue";
import AiSyntax from "../components/ai/AiSyntax.vue";
import { useAiConfig } from "../composables/useAiConfig";
import { usePackCheck } from "../composables/usePackCheck";
import type { RawPayload } from "./migrations";
import type { Suggestion, SuggestionKind } from "./pack-check";
import type { WildcardFilesReport } from "./wildcard-files";

const props = defineProps<{
  report: WildcardFilesReport;
  payload: RawPayload;
  packName: string;
  /** The converter is running, or its settings aren't applied yet. */
  busy: boolean;
  /** How many suggestions are in use; 0 when none (Undo shows otherwise). */
  used: number;
}>();
const emit = defineEmits<{ use: [list: Suggestion[]]; undo: []; show: [id: string] }>();

const { config, ready } = useAiConfig();
const { s, picked, run, stop, reset } = usePackCheck();

const KINDS: Array<{ kind: SuggestionKind; label: string; hint: string }> = [
  { kind: "fix", label: "Repaired lines", hint: "Lines that used something with no match here. Compare each with its original." },
  { kind: "name", label: "Clearer names", hint: "References follow the new name." },
  { kind: "group", label: "Tag group names", hint: "What a merged wildcard's tags are about." },
  { kind: "join", label: "Lists that look like one", hint: "Each option gets a tag for the list it came from. Tick the ones you agree with." },
  { kind: "apart", label: "Merged lists to keep apart", hint: "Tick one to get its lists back as separate wildcards." },
];
const sections = computed(() => KINDS
  .map((k) => ({ ...k, rows: s.suggestions.filter((x) => x.kind === k.kind) }))
  .filter((k) => k.rows.length));

const plural = (n: number, one: string): string => `${n.toLocaleString()} ${one}${n === 1 ? "" : "s"}`;
const lines = computed(() => props.report.fix_total ?? 0);
const starters = computed(() => s.start
  .map((id) => props.report.plan.find((p) => p.id === id))
  .filter((p) => p !== undefined));

const allOn = (rows: Suggestion[]): boolean => rows.every((r) => r.on);
function setAll(rows: Suggestion[], on: boolean): void {
  for (const r of rows) r.on = on;
}

function start(): void {
  void run(props.report, props.payload, props.packName);
}

function use(): void {
  const list = s.suggestions.filter((x) => x.on);
  reset();
  emit("use", list);
}
</script>

<template>
  <section v-if="ready" class="wp-pack-check" data-test="pack-check" aria-label="Check with AI">
    <div class="wp-pack-check__head">
      <i class="pi pi-microchip-ai wp-pack-check__icon" aria-hidden="true" />
      <div class="wp-pack-check__text">
        <h3>Check with AI</h3>
        <p v-if="s.phase === 'idle' && used" data-test="pack-check-used">
          {{ plural(used, "suggestion") }} in use. The plan below shows the result.
        </p>
        <p v-else-if="s.phase === 'idle'">
          <template v-if="lines">Repairs {{ plural(lines, "line") }} that lost something, clears</template><template v-else>Clears</template>
          up names and finds lists that belong together. You tick what to use; nothing is imported yet.
          Samples of the pack go to {{ config?.model }}.
        </p>
        <p v-else-if="s.phase === 'running'" aria-live="polite">Reading the pack. Suggestions show as they come in.</p>
        <p v-else-if="s.summary" data-test="pack-check-summary">{{ s.summary }}</p>
        <p v-else>{{ s.suggestions.length ? "Here is what it found." : s.stopped ? "Stopped." : "Nothing to suggest: the pack reads fine as it is." }}</p>
        <p v-if="s.phase === 'done' && starters.length" class="wp-pack-check__start">
          Start with
          <Button v-for="p in starters" :key="p.id" variant="secondary" size="sm" data-test="pack-check-start" @click="emit('show', p.id)">{{ p.name }}</Button>
        </p>
      </div>
      <Button v-if="s.phase === 'running'" icon="pi-stop" data-test="pack-check-stop" @click="stop">Stop</Button>
      <template v-else>
        <Button v-if="s.phase === 'idle' && used" variant="ghost" icon="pi-undo" :disabled="busy" data-test="pack-check-undo" @click="emit('undo')">Undo</Button>
        <Button
          :variant="s.phase === 'done' || used ? 'secondary' : 'primary'" icon="pi-microchip-ai" :disabled="busy"
          data-test="pack-check-run" @click="start"
        >{{ s.phase === "done" || used ? "Check again" : "Check with AI" }}</Button>
      </template>
    </div>

    <ProgressBar v-if="s.phase === 'running'" size="sm" :value="s.done" :max="s.total" label="Checking the pack" />
    <Banner v-if="s.phase === 'done' && s.failed" tone="warn" size="sm" data-test="pack-check-failed">
      {{ s.failed }} of {{ s.total }} requests failed: {{ s.error }}
    </Banner>
    <p v-if="s.phase === 'done' && s.skipped" class="wp-pack-check__note">{{ plural(s.skipped, "more list") }} not read: a check looks at the 300 that matter most.</p>

    <Disclosure
      v-for="k in sections" :key="k.kind" :label="k.label" :count="k.rows.length" default-open boxed
      :trigger-attrs="{ 'data-test': `pack-check-${k.kind}` }"
    >
      <div class="wp-pack-check__hint">
        <span>{{ k.hint }}</span>
        <Button variant="link" size="sm" @click="setAll(k.rows, !allOn(k.rows))">{{ allOn(k.rows) ? "Untick all" : "Tick all" }}</Button>
      </div>
      <ul class="wp-pack-check__rows">
        <li v-for="r in k.rows" :key="r.key" :data-off="!r.on || undefined" data-test="pack-check-row">
          <Checkbox v-model="r.on" :aria-label="`Use ${r.after || 'nothing'} for ${r.before}`" />
          <div class="wp-pack-check__pair">
            <span v-if="r.where" class="wp-pack-check__where">{{ r.where }}</span>
            <span class="wp-pack-check__old">{{ r.before }}</span>
            <i class="pi pi-arrow-right wp-pack-check__arrow" aria-hidden="true" />
            <span class="wp-pack-check__new"><AiSyntax v-if="r.after" :text="r.after" /><em v-else>left out</em></span>
            <span v-if="r.why" class="wp-pack-check__why">{{ r.why }}</span>
          </div>
        </li>
      </ul>
    </Disclosure>
    <Disclosure
      v-if="s.phase === 'done' && s.left.length" label="Lines to look at yourself" :count="s.left.length" boxed
      :trigger-attrs="{ 'data-test': 'pack-check-left' }"
    >
      <ul class="wp-pack-check__rows wp-pack-check__rows--left">
        <li v-for="(l, i) in s.left" :key="i"><span class="wp-pack-check__where">{{ l.name }}</span><code>{{ l.before }}</code><span class="wp-pack-check__why">{{ l.why }}</span></li>
      </ul>
    </Disclosure>

    <div v-if="s.phase === 'done' && s.suggestions.length" class="wp-pack-check__foot">
      <Button variant="ghost" data-test="pack-check-dismiss" @click="reset">Use none</Button>
      <Button variant="primary" icon="pi-check" :disabled="!picked || busy" data-test="pack-check-use" @click="use">Use {{ plural(picked, "suggestion") }}</Button>
    </div>
  </section>
</template>

<style scoped>
.wp-pack-check {
  display: flex; flex-direction: column; gap: var(--wp-space-3); padding: var(--wp-space-4);
  border: 1px solid var(--wp-border); border-radius: min(10px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-2);
}
.wp-pack-check__head { display: flex; align-items: flex-start; gap: var(--wp-space-3); }
.wp-pack-check__icon { margin-top: 2px; font-size: 18px; color: var(--wp-accent-500); }
.wp-pack-check__text { flex: 1; min-width: 0; }
.wp-pack-check__text h3 { margin: 0; font-size: var(--wp-text-md); font-weight: 600; }
.wp-pack-check__text p { margin: 4px 0 0; max-width: 90ch; color: var(--wp-text-muted); line-height: 1.5; }
.wp-pack-check__text .wp-pack-check__start { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; }
.wp-pack-check__note { margin: 0; color: var(--wp-text-muted); }
.wp-pack-check__hint { display: flex; align-items: center; justify-content: space-between; gap: 12px; color: var(--wp-text-muted); }
.wp-pack-check__rows { margin: 0; padding: 0; list-style: none; max-height: 340px; overflow-y: auto; }
.wp-pack-check__rows li { display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 10px; padding: 7px 2px; border-top: 1px solid var(--wp-border); }
.wp-pack-check__pair { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; line-height: 1.5; overflow-wrap: anywhere; }
.wp-pack-check__where { font-size: 12px; color: var(--wp-text-muted); }
.wp-pack-check__old { color: var(--wp-text-muted); }
.wp-pack-check__arrow { font-size: 11px; color: var(--wp-text-dim); }
.wp-pack-check__rows li[data-off] .wp-pack-check__new { color: var(--wp-text-dim); }
.wp-pack-check__why { flex-basis: 100%; font-size: 12px; color: var(--wp-text-muted); }
.wp-pack-check__rows--left li { display: flex; flex-wrap: wrap; gap: 2px 10px; }
.wp-pack-check__foot { display: flex; justify-content: flex-end; gap: 8px; }
</style>

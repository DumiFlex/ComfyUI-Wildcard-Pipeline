<script setup lang="ts">
/**
 * AiChanges — "Changes in this chat", the right side of the full-page
 * assistant: every change the chat proposed, in full, with a tick. What
 * still waits comes first; what was applied or dismissed folds into one
 * line each below, with Undo. Test first runs a prompt with and without the
 * ticked changes; Apply writes them in order.
 *
 * Unticking a change unticks what needs it, ticking one ticks what it needs.
 */
import { computed, nextTick, ref, watch } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import type { AiCompareChange } from "../../api/types";
import { cardTicks } from "../../composables/aiCards";
import { useAiChat } from "../../composables/useAiChat";
import type { ReviewCard } from "../../composables/useReview";
import { isWaiting, plural } from "../../utils/chat-changes";
import { compareChange } from "../../utils/review";
import { scrollInPane } from "../../utils/scroll-in-pane";
import AiCardBody from "./AiCardBody.vue";
import AiCardWarnings from "./AiCardWarnings.vue";
import AiPromptCompare from "./AiPromptCompare.vue";

const props = defineProps<{ cards: ReviewCard[] }>();
const emit = defineEmits<{ review: [pid: string] }>();
const chat = useAiChat();

const off = ref(new Set<string>());
const busy = ref(false);
const testing = ref(false);
const root = ref<HTMLElement | null>(null);

const numbered = computed(() => props.cards.map((c, i) => ({ ...c, n: i + 1 })));
const waiting = computed(() => numbered.value.filter(isWaiting));
const done = computed(() => numbered.value.filter((c) => !isWaiting(c)));

const skipOf = (c: ReviewCard): string[] => c.entry.skip?.[c.p.pid] ?? [];
/** Every option of a card unticked: nothing left to apply. */
function emptied(c: ReviewCard): boolean {
  const ticks = cardTicks(c.p);
  return !!ticks?.length && ticks.every((id) => skipOf(c).includes(id));
}
const isOn = (c: ReviewCard): boolean => !off.value.has(c.p.pid) && !emptied(c);
const ticked = computed(() => waiting.value.filter(isOn));
const left = computed(() => waiting.value.filter((c) => !isOn(c)));

const needs = (c: ReviewCard): string[] => chat.chainOf(c.entry, c.p).map((n) => n.p.pid);

function tick(c: ReviewCard, on: boolean): void {
  const next = new Set(off.value);
  if (on) {
    for (const pid of [c.p.pid, ...needs(c)]) next.delete(pid);
    if (emptied(c)) chat.setAllOptions(c.entry, c.p, true);
  } else {
    next.add(c.p.pid);
    for (const other of waiting.value) if (needs(other).includes(c.p.pid)) next.add(other.p.pid);
  }
  off.value = next;
}

/** What the change does, and which one it waits on. */
function note(c: ReviewCard): string {
  const need = needs(c).map((pid) => props.cards.findIndex((x) => x.p.pid === pid) + 1).filter((n) => n > 0);
  return need.length ? `${c.p.summary}, needs ${need.join(" and ")}` : c.p.summary;
}

const STATE: Record<string, string> = {
  applied: "Applied", editor: "In the editor", opened: "Opened in an editor", dismissed: "Dismissed",
};
const canUndo = (c: ReviewCard): boolean => ["applied", "editor"].includes(c.entry.status[c.p.pid] ?? "");

/* ── One prompt with and without the ticked changes ── */

const compared = computed(() => {
  const changes = ticked.value.map((c) => compareChange(c.p, new Set(skipOf(c)))).filter((x): x is AiCompareChange => x !== null);
  return changes[0] ? { changes, focus: changes[0].id, what: plural(changes.length, "change") } : null;
});
watch(compared, (c) => { if (!c) testing.value = false; });

/* ── Acting ── */

async function run(fn: () => Promise<void>): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  try { await fn(); } finally { busy.value = false; }
}

/** Card by card, an answer's own cards in one go so links resolve. */
function apply(): Promise<void> {
  return run(async () => {
    for (const c of ticked.value) if (isWaiting(c)) await chat.applyMany(c.entry, [c.p]);
    testing.value = false;
  });
}

/** Unticked ones when some are ticked, else everything. */
const toDismiss = computed(() => (left.value.length ? left.value : waiting.value));
function dismiss(): void {
  for (const c of toDismiss.value) chat.dismiss(c.entry, c.p);
  off.value = new Set();
}

/** Bring a change into view (the conversation's "shown on the right"). */
function reveal(pid: string): void {
  void nextTick(() => {
    const el = root.value?.querySelector<HTMLElement>(`[data-pid="${CSS.escape(pid)}"]`);
    if (!el) return;
    scrollInPane(el);
    el.classList.remove("wp-attention");
    void el.offsetWidth;
    el.classList.add("wp-attention");
  });
}
defineExpose({ reveal });
</script>

<template>
  <section ref="root" class="wp-ai-changes" aria-labelledby="wp-ai-changes-title" data-test="ai-changes">
    <header class="wp-ai-changes__head">
      <h3 id="wp-ai-changes-title">Changes in this chat</h3>
      <span data-test="ai-changes-count">{{ waiting.length ? `${waiting.length} waiting` : "None waiting" }}</span>
    </header>
    <div class="wp-ai-changes__list">
      <article v-for="c in waiting" :key="c.p.pid" class="wp-ai-changes__card" :data-off="!isOn(c) || undefined" :data-pid="c.p.pid" data-test="ai-changes-card">
        <header class="wp-ai-changes__card-head">
          <span class="wp-ai-changes__num" aria-hidden="true">{{ c.n }}</span>
          <span class="wp-ai-changes__what">
            <span class="wp-ai-changes__title">{{ c.p.title }}</span>
            <span class="wp-ai-changes__note">{{ note(c) }}</span>
          </span>
          <Button variant="ghost" size="sm" icon="pi-window-maximize" :aria-label="`Review ${c.p.title}`" hint="Open in the review window" data-test="ai-changes-review" @click="emit('review', c.p.pid)" />
          <Checkbox :model-value="isOn(c)" :aria-label="`Include ${c.p.title}`" data-test="ai-changes-tick" @update:model-value="(v) => tick(c, v === true)" />
        </header>
        <Banner v-if="c.entry.errors[c.p.pid]" tone="danger" size="sm">{{ c.entry.errors[c.p.pid] }}</Banner>
        <!-- A fix changes the card in place: the key draws it anew. -->
        <AiCardBody
          :key="c.p.fixes?.length ?? 0"
          :proposal="c.p"
          :skipped="skipOf(c)"
          changes
          bare
          @toggle="(id) => chat.toggleOption(c.entry, c.p, id)"
          @toggle-all="(on) => chat.setAllOptions(c.entry, c.p, on)"
        />
        <AiCardWarnings :entry="c.entry" :proposal="c.p" />
      </article>
      <section v-if="done.length" class="wp-ai-changes__done" aria-label="Done">
        <h4>Done</h4>
        <div v-for="c in done" :key="c.p.pid" class="wp-ai-changes__row" :data-pid="c.p.pid" data-test="ai-changes-done">
          <i :class="['pi', canUndo(c) ? 'pi-check' : 'pi-minus-circle']" :data-ok="canUndo(c) || undefined" aria-hidden="true" />
          <span class="wp-ai-changes__what">
            <span class="wp-ai-changes__title">{{ c.p.title }}</span>
            <span class="wp-ai-changes__note">{{ c.entry.errors[c.p.pid] || STATE[c.entry.status[c.p.pid] ?? ""] }}</span>
          </span>
          <Button v-if="canUndo(c)" variant="ghost" size="sm" :disabled="busy" data-test="ai-changes-undo" @click="run(() => chat.undo(c.entry, c.p))">Undo</Button>
        </div>
      </section>
    </div>
    <div v-if="testing && compared" class="wp-ai-changes__test" data-test="ai-changes-test">
      <AiPromptCompare :changes="compared.changes" :focus="compared.focus" :what="compared.what" />
    </div>
    <footer v-if="waiting.length" class="wp-ai-changes__foot">
      <Button variant="ghost" size="sm" :disabled="busy" data-test="ai-changes-dismiss" @click="dismiss">{{ left.length && left.length < waiting.length ? `Dismiss the other ${left.length}` : `Dismiss all` }}</Button>
      <Button variant="secondary" size="sm" icon="pi-bolt" :disabled="!compared" :pressed="testing" :hint="compared ? 'Run one prompt with and without these changes' : 'Nothing ticked changes a prompt'" data-test="ai-changes-test-first" @click="testing = !testing">Test first</Button>
      <Button variant="primary" size="sm" icon="pi-check" :disabled="!ticked.length" :loading="busy" data-test="ai-changes-apply" @click="apply">{{ ticked.length === waiting.length && ticked.length > 1 ? `Apply all ${ticked.length}` : `Apply ${ticked.length || ""}` }}</Button>
    </footer>
  </section>
</template>

<style scoped>
.wp-ai-changes { display: flex; flex-direction: column; min-height: 0; min-width: 0; font-size: 13px; }
.wp-ai-changes__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 14px 14px 10px; }
.wp-ai-changes__head h3 { margin: 0; font-size: 14px; font-weight: 600; }
.wp-ai-changes__head span { color: var(--wp-text-muted); }
.wp-ai-changes__list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 14px 14px; display: flex; flex-direction: column; gap: 10px; }
.wp-ai-changes__card {
  flex: none; display: flex; flex-direction: column; gap: 8px; padding: 10px;
  border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-2);
}
.wp-ai-changes__card[data-off] > :not(.wp-ai-changes__card-head) { opacity: 0.5; }
.wp-ai-changes__card-head { display: flex; align-items: flex-start; gap: 8px; }
.wp-ai-changes__num {
  flex: none; width: 20px; height: 20px; margin-top: 1px; border-radius: min(50%, var(--wp-radius-cap, 999px));
  display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600;
  background: color-mix(in oklab, var(--wp-accent-500) 18%, transparent); color: var(--wp-accent-text, var(--wp-accent-500));
}
.wp-ai-changes__what { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; overflow-wrap: anywhere; }
.wp-ai-changes__title { font-weight: 600; line-height: 22px; }
.wp-ai-changes__note { font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-changes__done { display: flex; flex-direction: column; gap: 6px; }
.wp-ai-changes__done h4 { margin: 4px 0 0; font-size: 12px; font-weight: 600; color: var(--wp-text-muted); }
.wp-ai-changes__row { display: flex; align-items: center; gap: 8px; padding: 4px 0; }
.wp-ai-changes__row .wp-ai-changes__title { font-weight: 500; line-height: 1.4; }
.wp-ai-changes__row > .pi { color: var(--wp-text-dim); }
.wp-ai-changes__row > .pi[data-ok] { color: var(--wp-success); }
.wp-ai-changes__test { flex: none; max-height: 45%; overflow-y: auto; padding: 10px 14px; border-top: 1px solid var(--wp-border); }
.wp-ai-changes__foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; padding: 10px 14px; border-top: 1px solid var(--wp-border); }
.wp-ai-changes__foot > :first-child { margin-right: auto; }
</style>

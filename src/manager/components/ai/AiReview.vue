<script setup lang="ts">
/**
 * AiReview — go through an answer's changes one by one: every change in a
 * list with what was decided about it, the selected one in full beside it
 * (only what changes, or the whole item), and one prompt before and after.
 * Accept and skip only mark a change; Apply writes the accepted ones and
 * dismisses the skipped ones, and anything not looked at keeps waiting.
 *
 * J / K (or the arrows) move, Space accepts, X skips, Enter applies.
 * `onKeydown` is exposed for the window around it, since a dialog's keys
 * arrive there.
 */
import { computed, nextTick, ref, toRef, watch } from "vue";
import Banner from "@/kit/Banner.vue";
import Button from "@/kit/Button.vue";
import Kbd from "@/kit/Kbd.vue";
import ListRow from "@/kit/ListRow.vue";
import WpSegmented from "@/kit/WpSegmented.vue";
import type { AiCompareChange } from "../../api/types";
import { cardOptions, cardTicks, cardViews } from "../../composables/aiCards";
import { useCardViewContext } from "../../composables/card-views/context";
import { useAiChat } from "../../composables/useAiChat";
import { useReview, type ReviewCard } from "../../composables/useReview";
import { compareChange, hasUnchanged } from "../../utils/review";
import AiCardBody from "./AiCardBody.vue";
import AiPromptCompare from "./AiPromptCompare.vue";

const props = defineProps<{
  cards: ReviewCard[];
  /** The change to start on; the first one still waiting when left out. */
  start?: string | undefined;
}>();
const emit = defineEmits<{ done: [] }>();

const chat = useAiChat();
const cardsRef = toRef(props, "cards");
const review = useReview(cardsRef);
const listEl = ref<HTMLElement | null>(null);

const selected = ref(props.start ?? props.cards.find((c) => !c.entry.status[c.p.pid])?.p.pid ?? props.cards[0]?.p.pid ?? "");
watch(() => props.start, (pid) => { if (pid) selected.value = pid; });
const at = computed(() => Math.max(0, props.cards.findIndex((c) => c.p.pid === selected.value)));
const current = computed<ReviewCard | undefined>(() => props.cards[at.value]);

const show = ref<"changes" | "whole">("changes");
const SHOW = [{ value: "changes" as const, label: "Changes only" }, { value: "whole" as const, label: "Whole item" }];
const viewContext = useCardViewContext();
const canFold = computed(() => !!current.value && hasUnchanged(cardViews(current.value.p, viewContext)));

const skipOf = (c: ReviewCard): string[] => c.entry.skip?.[c.p.pid] ?? [];
/** Every option of a card unticked: nothing left to accept. */
function emptied(c: ReviewCard): boolean {
  const ticks = cardTicks(c.p);
  return !!ticks && ticks.every((id) => skipOf(c).includes(id));
}

const STATE: Record<string, { icon: string; label: string; tone: string }> = {
  accepted: { icon: "pi-check-circle", label: "Accepted", tone: "ok" },
  skipped: { icon: "pi-minus-circle", label: "Skipped", tone: "off" },
  open: { icon: "pi-circle", label: "Not decided", tone: "wait" },
  applied: { icon: "pi-check", label: "Applied", tone: "ok" },
  editor: { icon: "pi-check", label: "In the editor", tone: "ok" },
  opened: { icon: "pi-external-link", label: "Opened in an editor", tone: "wait" },
  dismissed: { icon: "pi-minus-circle", label: "Dismissed", tone: "off" },
  replaced: { icon: "pi-replay", label: "Replaced by a newer card", tone: "off" },
  failed: { icon: "pi-times-circle", label: "Failed", tone: "bad" },
};
function stateOf(c: ReviewCard): { icon: string; label: string; tone: string } {
  return STATE[c.entry.status[c.p.pid] ?? review.verdict(c) ?? "open"] ?? STATE.open;
}

/** A row's second line: what the change does, and which one it waits on. */
function note(c: ReviewCard): string {
  const need = chat.chainOf(c.entry, c.p).map((n) => props.cards.findIndex((x) => x.p.pid === n.p.pid) + 1).filter((n) => n > 0);
  const opts = cardOptions(c.p);
  const left = skipOf(c).length;
  const what = opts && left ? `${opts.length - left} of ${opts.length} options` : c.p.summary;
  return need.length ? `${what}, needs ${need.join(" and ")}` : what;
}

const summary = computed(() => {
  const parts = [];
  if (review.accepted.value.length) parts.push(`${review.accepted.value.length} accepted`);
  if (review.skipped.value.length) parts.push(`${review.skipped.value.length} skipped`);
  if (review.open.value.length) parts.push(`${review.open.value.length} to look at`);
  return parts.join(", ") || "All done";
});
defineExpose({ onKeydown, summary });

/* ── The prompt before and after: this change, what it needs and the accepted ones ── */

const compared = computed(() => {
  const c = current.value;
  if (!c || !review.pending(c)) return null;
  const pids = new Set([...review.accepted.value.map((x) => x.p.pid),
    ...chat.chainOf(c.entry, c.p).map((n) => n.p.pid), c.p.pid]);
  const own = compareChange(c.p, new Set(skipOf(c)));
  if (!own) return null;
  const needed = chat.chainOf(c.entry, c.p).filter((n) => !props.cards.some((x) => x.p.pid === n.p.pid));
  const changes = [...needed, ...props.cards.filter((x) => pids.has(x.p.pid))]
    .map((x) => compareChange(x.p, new Set(skipOf(x)))).filter((x): x is AiCompareChange => x !== null);
  const others = changes.length - 1;
  return { changes, focus: own.id, what: others ? `this change and ${others} more` : "this change" };
});

/* ── Moving and deciding ── */

function go(step: number): void {
  const next = props.cards[Math.min(props.cards.length - 1, Math.max(0, at.value + step))];
  if (next) selected.value = next.p.pid;
  void nextTick(() => {
    const row = listEl.value?.querySelector<HTMLElement>("[aria-current]");
    row?.scrollIntoView?.({ block: "nearest" });
    if (listEl.value?.contains(document.activeElement)) row?.focus();
  });
}

/** On to the next undecided change, from here down and then from the top. */
function goOpen(): void {
  const order = [...props.cards.slice(at.value + 1), ...props.cards.slice(0, at.value)];
  const next = order.find((c) => review.pending(c) && !review.verdict(c));
  if (next) go(props.cards.indexOf(next) - at.value);
}

function accept(): void {
  const c = current.value;
  if (!c || !review.pending(c) || emptied(c)) return;
  review.set(c, "accepted");
  goOpen();
}

function skip(): void {
  const c = current.value;
  if (!c || !review.pending(c)) return;
  review.set(c, "skipped");
  goOpen();
}

async function apply(): Promise<void> {
  if (!review.accepted.value.length && !review.skipped.value.length) return;
  await review.apply();
  if (!props.cards.some((c) => review.pending(c) || c.entry.status[c.p.pid] === "failed" || c.entry.errors[c.p.pid])) emit("done");
}

const applyLabel = computed(() => {
  const yes = review.accepted.value.length;
  if (yes) return `Apply ${yes} accepted`;
  return review.skipped.value.length ? `Dismiss ${review.skipped.value.length} skipped` : "Apply accepted";
});

/** A focused control keeps its own keys; a list row gives them to the review. */
function ownsKeys(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (listEl.value?.contains(el)) return false;
  return !!el.closest("button, a, input, textarea, select, [role=radio], [role=checkbox], [contenteditable]");
}

function onKeydown(ev: KeyboardEvent): void {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.defaultPrevented) return;
  const el = ev.target;
  if (el instanceof HTMLElement && el.closest("input:not([type=checkbox]), textarea, [contenteditable]")) return;
  const k = ev.key.toLowerCase();
  const free = !ownsKeys(el);
  if (k === "j" || (k === "arrowdown" && free)) go(1);
  else if (k === "k" || (k === "arrowup" && free)) go(-1);
  else if (k === "x") skip();
  else if (k === " " && free) accept();
  else if (k === "enter" && free) void apply();
  else return;
  ev.preventDefault();
}
</script>

<template>
  <div class="wp-ai-review" data-test="ai-review">
    <!-- The rows are buttons; the group only sees their keys first, so Space and Enter on a row decide instead of pressing it. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div ref="listEl" class="wp-ai-review__list" role="group" aria-label="Changes" @keydown.capture="onKeydown">
      <ListRow
        v-for="(c, i) in cards"
        :key="c.p.pid"
        class="wp-ai-review__row"
        :selected="i === at"
        :muted="stateOf(c).tone === 'off'"
        :description="note(c)"
        :data-pid="c.p.pid"
        data-test="ai-review-row"
        @click="selected = c.p.pid"
      >
        <template #start><span class="wp-ai-review__num" aria-hidden="true">{{ i + 1 }}</span></template>
        {{ c.p.title }}
        <template #end>
          <i v-if="c.p.warnings.length && review.pending(c)" class="pi pi-exclamation-triangle wp-ai-review__warn" role="img" :aria-label="`${c.p.warnings.length} warnings`" />
          <i :class="['pi', stateOf(c).icon, 'wp-ai-review__state']" :data-tone="stateOf(c).tone" role="img" :aria-label="stateOf(c).label" :title="stateOf(c).label" />
        </template>
      </ListRow>
    </div>

    <div v-if="current" class="wp-ai-review__detail" data-test="ai-review-detail">
      <div class="wp-ai-review__head">
        <h4>{{ current.p.title }}</h4>
        <WpSegmented v-if="canFold" v-model="show" size="sm" :options="SHOW" aria-label="What to show" test-prefix="ai-review-show" />
      </div>
      <Banner v-if="current.entry.errors[current.p.pid]" tone="danger" size="sm">{{ current.entry.errors[current.p.pid] }}</Banner>
      <Banner v-for="w in chat.linkWarnings(current.entry, current.p)" :key="w" tone="warn" size="sm">{{ w }}</Banner>
      <AiCardBody
        :proposal="current.p"
        :skipped="skipOf(current)"
        :locked="!review.pending(current)"
        :changes="show === 'changes'"
        @toggle="(id) => current && chat.toggleOption(current.entry, current.p, id)"
        @toggle-all="(on) => current && chat.setAllOptions(current.entry, current.p, on)"
      />
      <AiPromptCompare v-if="compared" :changes="compared.changes" :focus="compared.focus" :what="compared.what" />
    </div>

    <footer class="wp-ai-review__foot">
      <span class="wp-ai-review__keys" aria-hidden="true">
        <Kbd keys="J" size="sm" /><Kbd keys="K" size="sm" /> move <Kbd keys="Space" size="sm" /> accept <Kbd keys="X" size="sm" /> skip <Kbd keys="Enter" size="sm" /> apply
      </span>
      <template v-if="current && review.pending(current)">
        <Button variant="ghost" size="sm" data-test="ai-review-skip" @click="skip">Skip this one</Button>
        <Button variant="secondary" size="sm" :disabled="emptied(current)" data-test="ai-review-accept" @click="accept">{{ review.open.value.length > 1 ? "Accept and next" : "Accept" }}</Button>
      </template>
      <Button variant="primary" size="sm" icon="pi-check" :loading="review.busy.value" :disabled="!review.accepted.value.length && !review.skipped.value.length" data-test="ai-review-apply" @click="apply">{{ applyLabel }}</Button>
    </footer>
  </div>
</template>

<style scoped>
.wp-ai-review {
  display: grid; grid-template: minmax(0, 1fr) auto / minmax(200px, 300px) minmax(0, 1fr);
  height: 100%; min-height: 0;
}
.wp-ai-review__list { overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 4px; border-right: 1px solid var(--wp-border); }
.wp-ai-review__row { flex: none; }
.wp-ai-review__num {
  flex: none; width: 20px; height: 20px; border-radius: min(50%, var(--wp-radius-cap, 999px));
  display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600;
  background: color-mix(in oklab, var(--wp-accent-500) 18%, transparent); color: var(--wp-accent-text, var(--wp-accent-500));
}
.wp-ai-review__state { font-size: 14px; color: var(--wp-text-dim); }
.wp-ai-review__state[data-tone="ok"] { color: var(--wp-success); }
.wp-ai-review__state[data-tone="bad"] { color: var(--wp-danger); }
.wp-ai-review__warn { font-size: 12px; color: var(--wp-warn); margin-right: 6px; }
.wp-ai-review__detail { overflow-y: auto; padding: 14px 18px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.wp-ai-review__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 28px; }
.wp-ai-review__head h4 { margin: 0; font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.wp-ai-review__foot {
  grid-column: 1 / -1; display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap;
  padding: 10px 16px; border-top: 1px solid var(--wp-border);
}
.wp-ai-review__keys { margin-right: auto; display: inline-flex; align-items: center; gap: 5px; font-size: 12px; color: var(--wp-text-muted); }
@media (max-width: 760px) {
  .wp-ai-review { grid-template: minmax(80px, 30%) minmax(0, 1fr) auto / minmax(0, 1fr); }
  .wp-ai-review__list { border-right: 0; border-bottom: 1px solid var(--wp-border); }
  .wp-ai-review__keys { display: none; }
}
</style>

<script setup lang="ts">
/**
 * AiCardGroup — the plan card: every change card of one answer as one card
 * with numbered steps (`utils/card-groups.ts`). A step is the cards that do
 * one kind of thing; a lone card is its own step. Each card is a row with a
 * tick, its summary, its warnings and how it stands, and a labelled
 * Show / Hide that opens it in place, one at a time: the drawer teleports
 * that card's body (options, items, rules, warnings and their fixes, Open
 * in editor) into the row's `bodyId` slot, without its own Apply /
 * Dismiss. Inside it the card's options, items or new categories tick one
 * by one, so a step can be taken in part. A step's own tick ticks all its
 * cards.
 *
 * Applying goes card by card through `useAiChat`, in the plan's order,
 * with "apply that one first" links honoured (`applyAll`), so the plan
 * does exactly what pressing each Apply in turn would.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import ListRow from "@/kit/ListRow.vue";
import Checkbox from "@/kit/Checkbox.vue";
import type { AiChatProposal } from "../../api/types";
import { cardTicks } from "../../composables/aiCards";
import { useAiChat, type ChatAssistantEntry } from "../../composables/useAiChat";
import { stepTitle, type CardGroup } from "../../utils/card-groups";

const props = defineProps<{
  entry: ChatAssistantEntry;
  group: CardGroup;
  /** The answer's cards; the plan's are picked out by id. */
  proposals: AiChatProposal[];
  /** The rows open in place, by card id (at most one). */
  open: Set<string>;
  /** Element id where an open row's card body goes (`bodyId(pid)`). */
  bodyId: (pid: string) => string;
  /** `entry.status` copied, so the plan redraws when a card changes. */
  status: Record<string, string>;
  /** `entry.skip` copied, so a row's "2 of 4" follows its inner ticks. */
  skip?: Record<string, string[]> | undefined;
}>();
const emit = defineEmits<{ toggle: [pid: string]; review: [] }>();
const chat = useAiChat();

const byPid = computed(() => new Map(props.proposals.map((p) => [p.pid, p])));
const steps = computed(() => props.group.steps.map((st) => {
  const cards = st.pids.map((pid) => byPid.value.get(pid)).filter((p): p is AiChatProposal => !!p);
  return { key: st.key, cards, title: stepTitle(st, cards) };
}).filter((st) => st.cards.length));
const cards = computed(() => steps.value.flatMap((st) => st.cards));

/** Rows the user unticked: Apply leaves them, Dismiss takes them. */
const unticked = ref(new Set<string>());
const busy = ref(false);

const stateOf = (p: AiChatProposal): string => props.status[p.pid] ?? "pending";
/** A card's inner ticks: how many of its options / items are kept. */
function inner(p: AiChatProposal): { kept: number; all: number } | null {
  const ids = cardTicks(p);
  if (!ids) return null;
  const off = new Set(props.skip?.[p.pid] ?? []);
  return { kept: ids.filter((id) => !off.has(id)).length, all: ids.length };
}
/** Ticked, and with something left to apply inside it. */
const isOn = (p: AiChatProposal): boolean => !unticked.value.has(p.pid) && (inner(p)?.kept ?? 1) > 0;

const pending = computed(() => cards.value.filter((p) => stateOf(p) === "pending"));
const ticked = computed(() => pending.value.filter(isOn));
const applied = computed(() => cards.value.filter((p) => stateOf(p) === "applied" || stateOf(p) === "editor"));
const failed = computed(() => cards.value.filter((p) => stateOf(p) === "failed"));
const warnings = (p: AiChatProposal): string[] => p.warnings.filter((w) => !p.notes?.includes(w));
const warned = computed(() => cards.value.filter((p) => warnings(p).length).length);
/** Rows still waiting that the user unticked: Dismiss takes these. */
const left = computed(() => pending.value.filter((p) => !isOn(p)));
const fixable = computed(() => pending.value.filter((p) => (p.fixes?.length ?? 0) > 0));

function tickMany(list: AiChatProposal[], on: boolean): void {
  const next = new Set(unticked.value);
  for (const p of list) {
    if (on) next.delete(p.pid);
    else next.add(p.pid);
    // Ticking a card with everything inside unticked ticks those back too.
    if (on && inner(p)?.kept === 0) chat.setAllOptions(props.entry, p, true);
  }
  unticked.value = next;
}

/** A step's tick: on when all its waiting cards are, mixed when some are. */
function stepState(list: AiChatProposal[]): { on: boolean; mixed: boolean; waiting: AiChatProposal[] } {
  const waiting = list.filter((p) => stateOf(p) === "pending");
  const n = waiting.filter(isOn).length;
  return { on: !!waiting.length && n === waiting.length, mixed: n > 0 && n < waiting.length, waiting };
}

function rowNote(p: AiChatProposal): string {
  if (stateOf(p) === "applied" && props.entry.auto?.[p.pid]) return "Applied automatically";
  const i = inner(p);
  if (!i || i.kept === i.all) return "";
  if (stateOf(p) === "pending") return `${i.kept} of ${i.all} ticked`;
  return stateOf(p) === "applied" ? `${i.kept} of ${i.all} applied` : "";
}

async function run(fn: () => Promise<void>): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  try { await fn(); } finally { busy.value = false; }
}

/** Apply the ticked rows in order; one that waits on another card applies
 *  that one first, as its own "Apply all" would. */
function applyTicked(): Promise<void> {
  return run(() => chat.applyMany(props.entry, ticked.value));
}

/** Dismiss what the user unticked: unticking means "not these". */
function dismissLeft(): void {
  for (const p of left.value) chat.dismiss(props.entry, p);
  unticked.value = new Set();
}

/** Undo every applied row, newest first, so later changes come off
 *  before what they were built on. */
function undoAll(): Promise<void> {
  return run(async () => {
    for (const p of [...applied.value].reverse()) await chat.undo(props.entry, p);
  });
}

function fixAll(): Promise<void> {
  return run(async () => {
    for (const p of fixable.value) await chat.fixAll(props.entry, p);
  });
}

const ICON: Record<string, string> = {
  pending: "pi-circle", applied: "pi-check-circle", editor: "pi-check-circle", dismissed: "pi-minus-circle",
  failed: "pi-times-circle", replaced: "pi-replay", opened: "pi-external-link",
};
const STATE: Record<string, string> = {
  pending: "Not applied", applied: "Applied", editor: "In the editor", dismissed: "Dismissed",
  failed: "Failed", replaced: "Replaced by a newer card", opened: "Opened in an editor",
};
</script>

<template>
  <article class="wp-ai-group" data-test="ai-chat-group" :data-key="group.key">
    <div class="wp-ai-group__head">
      <Button v-if="pending.length" variant="outline" size="sm" icon="pi-window-maximize" class="wp-ai-group__review" hint="Go through the changes one by one in a window" data-test="ai-group-review" @click="emit('review')">Review</Button>
      <span class="wp-ai-group__name">{{ cards.length }} changes{{ steps.length > 1 ? ` in ${steps.length} steps` : "" }}</span>
      <span class="wp-ai-group__counts" data-test="ai-group-counts">
        {{ applied.length ? `${applied.length} applied · ` : "" }}{{ failed.length ? `${failed.length} failed (show it to see why and retry) · ` : "" }}{{ pending.length }} to review{{ warned ? ` · ${warned} with warnings` : "" }}
      </span>
    </div>
    <div v-if="pending.length > 1" class="wp-ai-group__bar">
      <span>{{ ticked.length }} of {{ pending.length }} ticked</span>
      <Button variant="link" size="sm" data-test="ai-group-tick-all" @click="tickMany(pending, ticked.length < pending.length)">
        {{ ticked.length < pending.length ? "Tick all" : "Untick all" }}
      </Button>
    </div>
    <ol class="wp-ai-group__steps">
      <li v-for="(st, n) in steps" :key="st.key" class="wp-ai-group__step" data-test="ai-group-step">
        <div v-if="st.cards.length > 1" class="wp-ai-group__step-head">
          <span class="wp-ai-group__num" aria-hidden="true">{{ n + 1 }}</span>
          <Checkbox
            v-if="stepState(st.cards).waiting.length"
            :model-value="stepState(st.cards).on"
            :indeterminate="stepState(st.cards).mixed"
            :aria-label="`Include step ${n + 1}: ${st.title}`"
            data-test="ai-group-step-tick"
            @update:model-value="tickMany(stepState(st.cards).waiting, !stepState(st.cards).on)"
          />
          <span class="wp-ai-group__step-title">{{ st.title }}</span>
        </div>
        <ul class="wp-ai-group__rows" :data-nested="st.cards.length > 1 || undefined">
          <li v-for="p in st.cards" :key="p.pid" class="wp-ai-group__row" :data-state="stateOf(p)" :data-open="open.has(p.pid) || undefined" :data-pid="p.pid" data-test="ai-group-row">
            <div class="wp-ai-group__line">
              <span v-if="st.cards.length === 1" class="wp-ai-group__num" aria-hidden="true">{{ n + 1 }}</span>
              <Checkbox v-if="stateOf(p) === 'pending'" :model-value="isOn(p)" :aria-label="`Include ${p.title}`" data-test="ai-group-tick" @update:model-value="tickMany([p], !isOn(p))" />
              <i v-else :class="['pi', ICON[stateOf(p)] ?? 'pi-circle', 'wp-ai-group__state']" :title="STATE[stateOf(p)]" aria-hidden="true" />
              <ListRow
                class="wp-ai-group__open"
                :aria-expanded="open.has(p.pid)"
                data-test="ai-group-open"
                @click="emit('toggle', p.pid)"
              >
                <span class="wp-ai-group__title">{{ p.title }}</span>
                <span class="wp-ai-group__summary">{{ rowNote(p) || p.summary }}</span>
                <template #end>
                  <span v-if="warnings(p).length" class="wp-ai-group__warn" data-test="ai-group-warn">
                    <i class="pi pi-exclamation-triangle" aria-hidden="true" /> {{ warnings(p).length }}
                  </span>
                  <span v-if="entry.errors[p.pid]" class="wp-ai-group__err" role="alert">{{ entry.errors[p.pid] }}</span>
                  <span class="wp-ai-group__show" data-test="ai-group-show">
                    {{ open.has(p.pid) ? "Hide" : "Show" }}
                    <i :class="['pi', open.has(p.pid) ? 'pi-chevron-up' : 'pi-chevron-down']" aria-hidden="true" />
                  </span>
                </template>
              </ListRow>
            </div>
            <!-- Always there (empty when folded): the drawer's Teleport needs its target to stay put. -->
            <div :id="bodyId(p.pid)" class="wp-ai-group__body" data-test="ai-group-body" />
          </li>
        </ul>
      </li>
    </ol>
    <div class="wp-ai-group__actions">
      <Button v-if="fixable.length > 1" variant="ghost" size="sm" icon="pi-wrench" :disabled="busy" data-test="ai-group-fix-all" @click="fixAll">Fix all {{ fixable.length }}</Button>
      <Button v-if="applied.length" variant="ghost" size="sm" :disabled="busy" data-test="ai-group-undo" @click="undoAll">Undo all {{ applied.length }}</Button>
      <Button v-if="left.length" variant="ghost" size="sm" :disabled="busy" data-test="ai-group-dismiss" @click="dismissLeft">{{ left.length === pending.length ? `Dismiss all ${left.length}` : `Dismiss the other ${left.length}` }}</Button>
      <Button v-if="ticked.length" variant="primary" size="sm" icon="pi-check" :loading="busy" data-test="ai-group-apply" @click="applyTicked">{{ ticked.length === pending.length && pending.length > 1 ? "Apply all" : `Apply ${ticked.length}` }}</Button>
    </div>
  </article>
</template>

<style scoped>
.wp-ai-group {
  border: 1px solid color-mix(in oklab, var(--wp-accent-500) 35%, var(--wp-border));
  border-radius: min(8px, var(--wp-radius-cap, 999px)); padding: 10px; display: flex; flex-direction: column; gap: 6px;
  background: color-mix(in oklab, var(--wp-accent-500) 4%, var(--wp-bg-2));
}
.wp-ai-group__head { position: relative; display: flex; flex-direction: column; gap: 1px; }
.wp-ai-group__head:has(.wp-ai-group__review) { padding-right: 92px; }
.wp-ai-group__review { position: absolute; top: 0; right: 0; }
.wp-ai-group__name { font-weight: 600; font-size: 13px; overflow-wrap: anywhere; }
.wp-ai-group__counts { font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-group__actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.wp-ai-group__bar { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--wp-text-muted); padding: 0 2px; }
.wp-ai-group__steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.wp-ai-group__step { display: flex; flex-direction: column; gap: 4px; }
.wp-ai-group__step-head { display: flex; align-items: center; gap: 8px; padding: 2px 8px; font-size: 12.5px; }
.wp-ai-group__step-title { font-weight: 600; min-width: 0; overflow-wrap: anywhere; }
.wp-ai-group__num {
  flex: none; width: 18px; height: 18px; border-radius: min(50%, var(--wp-radius-cap, 999px));
  display: inline-flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600;
  background: color-mix(in oklab, var(--wp-accent-500) 18%, transparent); color: var(--wp-accent-text, var(--wp-accent-500));
}
.wp-ai-group__rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border: 1px solid var(--wp-border); border-radius: var(--wp-radius-sm); overflow: hidden; }
.wp-ai-group__rows[data-nested] { margin-left: 26px; }
.wp-ai-group__row { display: flex; flex-direction: column; border-top: 1px solid var(--wp-border); font-size: 12.5px; }
.wp-ai-group__line { display: flex; align-items: center; gap: 8px; padding: 4px 8px; }
.wp-ai-group__row[data-open] > .wp-ai-group__line { background: color-mix(in oklab, var(--wp-accent-500) 8%, transparent); }
.wp-ai-group__body { border-top: 1px dashed var(--wp-border); }
.wp-ai-group__body:empty { display: none; }
.wp-ai-group__row:first-child { border-top: 0; }
.wp-ai-group__row[data-state="dismissed"], .wp-ai-group__row[data-state="replaced"] { opacity: 0.55; }
.wp-ai-group__state { flex: none; font-size: 13px; color: var(--wp-text-muted); }
.wp-ai-group__row[data-state="applied"] .wp-ai-group__state, .wp-ai-group__row[data-state="editor"] .wp-ai-group__state { color: var(--wp-success); }
.wp-ai-group__row[data-state="failed"] .wp-ai-group__state { color: var(--wp-danger, var(--wp-warn)); }
.wp-ai-group__open { flex: 1; min-width: 0; width: auto; min-height: 0; padding: 4px 6px; }
.wp-ai-group__open :deep(.wp-list-row__label) { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; white-space: normal; }
/* The whole title, in the narrow drawer too: the summary goes under it when both don't fit. */
.wp-ai-group__title { min-width: 0; overflow-wrap: anywhere; font-weight: 500; }
.wp-ai-group__summary { flex: 0 1 auto; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wp-text-muted); }
.wp-ai-group__warn { flex: none; color: var(--wp-warn); font-size: 11.5px; }
.wp-ai-group__err { flex: none; color: var(--wp-danger, var(--wp-warn)); font-size: 11.5px; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-ai-group__show {
  flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; font-size: 12px;
  border: 1px solid var(--wp-border-strong, var(--wp-border)); border-radius: var(--wp-radius-sm); color: var(--wp-text);
}
.wp-ai-group__show .pi { font-size: 10px; color: var(--wp-text-muted); }
</style>

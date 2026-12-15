<script setup lang="ts">
/**
 * PackTrace: "How this plan was made", folded on the Plan step. Kept with
 * the round's answer (`trace`, `wp_api/_ai_progress.trace`):
 *
 *   ▸ How this plan was made · 3 model calls · 48s
 *       Writing the plan 21s ─ Another draft (2 of 3) 19s ─ Checking the plan
 *       Model calls: what each was for, its time, tokens and how it ended,
 *         its reasoning folded
 *       Drafts: each one's score and why, the kept one marked
 *       What the code changed, grouped ("Matched to your request", …)
 *
 * Built from the kit's Disclosure, Timeline and Badge.
 */
import { computed } from "vue";
import Badge from "@/kit/Badge.vue";
import Disclosure from "@/kit/Disclosure.vue";
import Timeline, { type TimelineItem } from "@/kit/Timeline.vue";
import type { AiPackTrace, AiPackTraceCall } from "../../api/types";

const props = withDefaults(defineProps<{
  trace?: AiPackTrace | null | undefined;
  /** The code's changes, grouped (`plan.applied_groups`). */
  groups?: Array<{ group: string; lines: string[] }> | undefined;
  /** Every change line (`plan.applied`); the ones no group holds show as "Other". */
  applied?: string[] | undefined;
}>(), { trace: null, groups: () => [], applied: () => [] });

function secs(s: number): string {
  if (s < 1) return "<1s";
  if (s < 60) return `${Math.round(s)}s`;
  return `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s`;
}

function count(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

const steps = computed<TimelineItem[]>(() => (props.trace?.steps ?? []).map((s, i) => ({
  id: i, title: s.label, time: secs(s.seconds), tone: "success", icon: "pi-check",
})));

const calls = computed(() => props.trace?.calls ?? []);

const FINISH: Record<string, string> = {
  stop: "finished", end_turn: "finished", tool_use: "finished", completed: "finished",
  length: "ran out of room", max_tokens: "ran out of room", max_output_tokens: "ran out of room",
  stopped: "stopped", "stopped early": "stopped early",
};

function callLine(c: AiPackTraceCall): string {
  const bits = [secs(c.seconds)];
  if (c.tokens_in !== undefined) bits.push(`${count(c.tokens_in)} in`);
  if (c.tokens_out !== undefined) bits.push(`${count(c.tokens_out)} out`);
  else if (c.tokens_out_about) bits.push(`about ${count(c.tokens_out_about)} out`);
  if (c.thought_about) bits.push(`thought about ${count(c.thought_about)}`);
  return bits.join(" · ");
}

function finishTone(c: AiPackTraceCall): "success" | "warn" | "neutral" {
  const f = FINISH[c.finish] ?? "";
  return f === "finished" ? "success" : f ? "warn" : "neutral";
}

const drafts = computed(() => props.trace?.drafts ?? []);

const changes = computed(() => {
  const grouped = props.groups.filter((g) => g.lines.length);
  const held = new Set(grouped.flatMap((g) => g.lines));
  // The drafts section already says which draft was kept.
  const rest = props.applied.filter((l) => !held.has(l) && !(drafts.value.length && l.startsWith("Kept draft ")));
  return rest.length ? [...grouped, { group: "Other", lines: rest }] : grouped;
});

const summary = computed(() => {
  const bits: string[] = [];
  const n = calls.value.length;
  if (n) bits.push(`${n} model call${n === 1 ? "" : "s"}`);
  if (props.trace) bits.push(secs(props.trace.seconds));
  const c = changes.value.reduce((a, g) => a + g.lines.length, 0);
  if (c) bits.push(`${c} code change${c === 1 ? "" : "s"}`);
  return bits.join(" · ");
});

const shown = computed(() => steps.value.length > 0 || changes.value.length > 0);
</script>

<template>
  <Disclosure v-if="shown" size="sm" label="How this plan was made" :count="summary" class="wp-pack-trace" data-test="pack-trace">
    <div class="wp-pack-trace__body">
      <section v-if="steps.length" class="wp-pack-trace__part">
        <h4>Steps</h4>
        <Timeline :items="steps" size="sm" aria-label="How the plan was made" />
      </section>

      <section v-if="calls.length" class="wp-pack-trace__part" data-test="pack-trace-calls">
        <h4>Model calls</h4>
        <div v-for="(c, i) in calls" :key="i" class="wp-pack-trace__call">
          <div class="wp-pack-trace__call-head">
            <span class="wp-pack-trace__call-for">{{ c.for || `Call ${i + 1}` }}</span>
            <Badge v-if="c.finish" dot :tone="finishTone(c)" :text="FINISH[c.finish] ?? c.finish" />
            <span class="wp-pack-trace__dim">{{ callLine(c) }}</span>
          </div>
          <Disclosure v-if="c.reasoning" size="sm" label="Its reasoning" class="wp-pack-trace__reasoning">
            <p>{{ c.reasoning }}</p>
          </Disclosure>
        </div>
      </section>

      <section v-if="drafts.length" class="wp-pack-trace__part" data-test="pack-trace-drafts">
        <h4>Drafts</h4>
        <div v-for="(d, i) in drafts" :key="i" class="wp-pack-trace__call-head wp-pack-trace__draft" :data-kept="d.kept || undefined">
          <span class="wp-pack-trace__call-for">Draft {{ i + 1 }}<template v-if="d.title"> · {{ d.title }}</template></span>
          <Badge v-if="d.kept" dot tone="success" text="kept" />
          <span class="wp-pack-trace__dim">score {{ d.score }}<template v-if="d.reasons.length"> · {{ d.reasons.join("; ") }}</template></span>
        </div>
      </section>

      <section v-if="changes.length" class="wp-pack-trace__part" data-test="pack-trace-changes">
        <h4>What the code changed</h4>
        <div v-for="g in changes" :key="g.group" class="wp-pack-trace__group">
          <span class="wp-pack-trace__group-name">{{ g.group }}</span>
          <ul class="wp-pack-trace__list">
            <li v-for="(l, i) in g.lines" :key="i">{{ l }}</li>
          </ul>
        </div>
      </section>
    </div>
  </Disclosure>
</template>

<style scoped>
.wp-pack-trace { margin-top: 6px; }
.wp-pack-trace__body { display: flex; flex-direction: column; gap: 12px; padding: 6px 0 2px; }
.wp-pack-trace__part h4 { margin: 0 0 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: var(--wp-text-dim); }
.wp-pack-trace__call { padding: 6px 0; border-top: 1px solid var(--wp-border); }
.wp-pack-trace__call:first-of-type { border-top: 0; padding-top: 0; }
.wp-pack-trace__call-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 12px; }
.wp-pack-trace__call-for { font-weight: 600; color: var(--wp-text); }
.wp-pack-trace__dim { font-size: 12px; color: var(--wp-text-dim); }
.wp-pack-trace__reasoning p { margin: 4px 0 0; padding-left: 8px; border-left: 2px solid var(--wp-border); font-size: 12px; font-style: italic; color: var(--wp-text-muted); white-space: pre-wrap; max-height: 240px; overflow-y: auto; }
.wp-pack-trace__list { margin: 0; padding-left: 18px; font-size: 12px; color: var(--wp-text-muted); }
.wp-pack-trace__list li { margin: 2px 0; }
.wp-pack-trace__draft { padding: 2px 0; }
.wp-pack-trace__draft:not([data-kept]) .wp-pack-trace__call-for { font-weight: 400; color: var(--wp-text-muted); }
.wp-pack-trace__group + .wp-pack-trace__group { margin-top: 8px; }
.wp-pack-trace__group-name { font-size: 12px; font-weight: 600; color: var(--wp-text); }
</style>

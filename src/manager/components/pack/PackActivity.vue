<script setup lang="ts">
/**
 * PackActivity: what the model is doing while a plan is made, refined or
 * one part rewritten, streamed in from the server (`X-WP-Stream`,
 * `wp_api/_ai_progress.py`): the steps so far ("Writing the plan",
 * "Another draft to compare (2 of 3)", "Checking the plan") as a timeline,
 * the running one pulsing, and the model's reasoning as it arrives.
 *
 * It follows the chat's settings: the reasoning shows only while Show
 * thinking is on, and is typed out word by word while Type out replies is
 * on (folded otherwise).
 */
import { computed, nextTick, ref, watch } from "vue";
import Disclosure from "@/kit/Disclosure.vue";
import Timeline, { type TimelineItem } from "@/kit/Timeline.vue";
import { useSmoothText } from "../../composables/useSmoothText";
import { useUiStore } from "../../stores/uiStore";
import type { PackActivity } from "../../composables/usePackBuilder";

const props = defineProps<{ activity: PackActivity }>();
const ui = useUiStore();

function secs(s: number): string {
  return s < 1 ? "<1s" : `${Math.round(s)}s`;
}

const items = computed<TimelineItem[]>(() => {
  const steps = props.activity.steps;
  return steps.map((s, i) => {
    const next = steps[i + 1];
    const last = !next;
    return {
      id: i,
      title: s.label,
      ...(next ? { time: secs(next.at - s.at) } : {}),
      tone: last ? "accent" : "success",
      icon: last ? undefined : "pi-check",
      pending: last,
    };
  });
});

const typed = useSmoothText(() => props.activity.thought);
const thought = computed(() => (ui.chatTyping ? typed.value : props.activity.thought));
const showThinking = computed(() => ui.chatThinking && props.activity.thought.trim() !== "");

const box = ref<HTMLElement | null>(null);
watch(thought, async () => {
  await nextTick();
  const el = box.value;
  // Keep the newest words in view, unless the user scrolled up to read.
  if (el && el.scrollHeight - el.scrollTop - el.clientHeight < 48) el.scrollTop = el.scrollHeight;
});
</script>

<template>
  <div class="wp-pack-activity wp-enter-fade" data-test="pack-activity">
    <Timeline v-if="items.length" :items="items" size="sm" aria-label="What the model is doing" />
    <Disclosure
      v-if="showThinking"
      :key="ui.chatTyping ? 'typed' : 'folded'"
      :default-open="ui.chatTyping"
      size="sm"
      label="Thinking"
      class="wp-pack-activity__thinking"
      data-test="pack-activity-thinking"
    >
      <p ref="box" class="wp-pack-activity__thought">{{ thought }}</p>
    </Disclosure>
  </div>
</template>

<style scoped>
.wp-pack-activity { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; padding: 10px 12px; border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-2); }
.wp-pack-activity__thought { margin: 4px 0 0; padding-left: 8px; border-left: 2px solid var(--wp-border); font-size: 12px; font-style: italic; color: var(--wp-text-muted); white-space: pre-wrap; max-height: 180px; overflow-y: auto; }
</style>

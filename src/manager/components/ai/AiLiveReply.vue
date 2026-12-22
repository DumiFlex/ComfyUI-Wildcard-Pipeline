<script setup lang="ts">
/**
 * The answer on its way: the steps so far, the reasoning and the reply as
 * they stream, and the status line. Its own component so a streamed token
 * re-renders only this, not the whole drawer with every message before it
 * (the drawer passes the refs, never their values).
 */
import { computed, onBeforeUnmount, ref, watch, type Ref } from "vue";
import AiActivity from "./AiActivity.vue";
import AiMessage from "./AiMessage.vue";
import AiWorking from "./AiWorking.vue";
import { useSmoothText } from "../../composables/useSmoothText";
import type { AiPhase } from "../../api/ai-progress";
import type { LiveAnswer } from "../../composables/aiChatShell";

const props = defineProps<{
  live: Readonly<Ref<LiveAnswer>>;
  /** The page call running now ("Opening Hair Color"), or "". */
  running: Readonly<Ref<string>>;
  typing: boolean;
  showThinking: boolean;
}>();

const emit = defineEmits<{ (e: "grow"): void }>();

const livePhase = computed<AiPhase>(() => {
  const l = props.live.value;
  return l.text ? "writing" : l.thinking ? "thinking" : "reading";
});

/** Seconds since the model was asked with nothing back yet. A server
 *  sends nothing while it is busy with another request, loads the model or
 *  reads the prompt, and can't say which; past WAIT_HINT_S the line says so. */
const WAIT_HINT_S = 10;
const now = ref(Date.now());
const clock = setInterval(() => { now.value = Date.now(); }, 1000);
onBeforeUnmount(() => clearInterval(clock));
const waitedS = computed(() => {
  const since = props.live.value.waitingSince;
  return since === undefined ? 0 : Math.max(0, Math.floor((now.value - since) / 1000));
});

const liveStatus = computed(() => {
  const l = props.live.value;
  if (props.running.value) return `${props.running.value}…`;
  if (l.status) return `${l.status}…`;
  if (l.doing) return `${l.doing}…`;
  if (l.text) return "Writing the answer…";
  if (l.thinking) return "Thinking…";
  // llama.cpp says how far it has read the prompt.
  if (l.progress !== undefined && l.progress < 100) return `Reading the prompt · ${l.progress}%`;
  if (waitedS.value >= WAIT_HINT_S) {
    return "Waiting for the model… nothing back yet: it may be busy with another request, "
      + "loading, or still reading the prompt.";
  }
  // Nothing back yet: the model is reading the prompt (the message, or
  // what its last calls found).
  return (l.n ?? 1) > 1 ? "Reading what it found…" : "Reading your message…";
});

/** The reasoning as it streams, while Type out replies and Show thinking are on. */
const liveThought = useSmoothText(() => (props.showThinking ? props.live.value.thought ?? "" : ""));
/** The reply as it types out, paced word by word (`useSmoothText`). */
const liveText = useSmoothText(() => props.live.value.text);

// What streams in follows the bottom of the chat (the drawer decides).
watch(() => [props.live.value, liveText.value, liveThought.value], () => emit("grow"));
</script>

<template>
  <div class="wp-ai-chat__reply wp-ai-chat__live" data-test="ai-chat-live">
    <AiActivity
      :steps="live.value.steps"
      running
      :thinking="live.value.thinking"
      :thought="liveThought"
      :typing="typing"
    />
    <AiMessage v-if="liveText" :text="liveText" live answer />
    <AiWorking class="wp-ai-chat__status" :text="liveStatus" :phase="livePhase" :exact="!!(running.value || live.value.doing)" :size="22" data-test="ai-chat-loading" />
  </div>
</template>

<style scoped>
.wp-ai-chat__status { margin: 0; font-size: 12px; color: var(--wp-text-muted); display: flex; gap: 6px; align-items: center; }
</style>

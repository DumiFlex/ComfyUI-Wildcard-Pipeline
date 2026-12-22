<script setup lang="ts">
/**
 * AiStart — what an empty chat shows: four subjects that each offer a few
 * ready requests, the page's own starters where there are any, chats to
 * pick up again (those with changes still waiting first) and the worst thing
 * Library health found. A request fills the box; nothing is sent from it.
 */
import { computed, onMounted, ref } from "vue";
import Button from "@/kit/Button.vue";
import ChoiceCards from "@/kit/ChoiceCards.vue";
import ListRow from "@/kit/ListRow.vue";
import { api } from "../../api/client";
import type { AiChatSummary } from "../../api/types";
import { useHealthStore } from "../../stores/healthStore";
import { chatDay, pickUp, plural } from "../../utils/chat-changes";
import { plainMentions } from "../../utils/chat-completions";
import { findingAsk, startSubjects, topFinding, type StartId } from "../../utils/chat-start";
import type { StarterLibrary } from "../../utils/chat-starters";

const props = defineProps<{
  library: StarterLibrary;
  /** Questions about the page that is open; empty where there are none. */
  starters: string[];
}>();
const emit = defineEmits<{
  suggest: [text: string];
  ask: [text: string];
  /** `review`: open its waiting changes too. */
  pick: [id: string, review: boolean];
}>();

const subjects = computed(() => startSubjects(props.library));
const picked = ref<StartId | "">("");
const asks = computed(() => subjects.value.find((s) => s.value === picked.value)?.asks ?? []);
const iconOf = (v: string): string => subjects.value.find((s) => s.value === v)?.icon ?? "";

const chats = ref<AiChatSummary[]>([]);
const recent = computed(() => pickUp(chats.value));
const when = (c: AiChatSummary): string => (c.waiting ? `${plural(c.waiting, "change")} still waiting` : chatDay(c.updated_at, new Date()));

const health = useHealthStore();
const finding = computed(() => topFinding(health.findings, health.ignored));
const findingTitle = computed(() => health.checks.find((c) => c.id === finding.value?.check)?.title ?? "");

onMounted(async () => {
  health.ensure();
  try {
    chats.value = (await api.ai.chats("")).chats;
  } catch {
    chats.value = []; // The Chats list says what went wrong; here it is an extra.
  }
});
</script>

<template>
  <div class="wp-ai-start" data-test="ai-chat-empty">
    <header>
      <h2>What would you like to do?</h2>
      <p>Changes come as cards. Nothing is saved until you apply it.</p>
    </header>
    <ChoiceCards v-model="picked" class="wp-ai-start__subjects" :options="subjects" aria-label="What would you like to do?" test-prefix="ai-start">
      <template #preview="{ option }"><i :class="['pi', iconOf(option.value), 'wp-ai-start__icon']" aria-hidden="true" /></template>
    </ChoiceCards>
    <div v-if="asks.length" class="wp-ai-start__asks wp-enter-fade" role="group" aria-label="Ready requests">
      <ListRow v-for="s in asks" :key="s" data-test="ai-start-ask" @click="emit('suggest', s)">{{ s }}</ListRow>
    </div>

    <section v-if="starters.length" class="wp-ai-start__group">
      <h3>On this page</h3>
      <div class="wp-ai-start__box">
        <ListRow v-for="s in starters" :key="s" data-test="ai-chat-suggestion" @click="emit('suggest', s)">{{ s }}</ListRow>
      </div>
    </section>

    <section v-if="recent.length" class="wp-ai-start__group" data-test="ai-start-recent">
      <h3>Pick up where you left off</h3>
      <div class="wp-ai-start__box">
        <div v-for="c in recent" :key="c.id" class="wp-ai-start__row" data-test="ai-start-chat">
          <i :class="['pi', c.waiting ? 'pi-clone' : 'pi-comments']" :data-tone="c.waiting ? 'accent' : undefined" aria-hidden="true" />
          <span class="wp-ai-start__text">
            <span class="wp-ai-start__name" :title="plainMentions(c.title)">{{ plainMentions(c.title) }}</span>
            <span class="wp-ai-start__note">{{ when(c) }}</span>
          </span>
          <Button variant="secondary" size="sm" :aria-label="`${c.waiting ? 'Review' : 'Open'} ${plainMentions(c.title)}`" @click="emit('pick', c.id, !!c.waiting)">{{ c.waiting ? "Review" : "Open" }}</Button>
        </div>
      </div>
    </section>

    <section v-if="finding" class="wp-ai-start__group" data-test="ai-start-health">
      <h3>Seen in your library</h3>
      <div class="wp-ai-start__box">
        <div class="wp-ai-start__row">
          <i class="pi pi-exclamation-triangle" :data-tone="finding.severity === 'problem' ? 'danger' : 'warn'" aria-hidden="true" />
          <span class="wp-ai-start__text">
            <span class="wp-ai-start__name">{{ finding.item.name || "Unnamed" }}: {{ findingTitle }}</span>
            <span class="wp-ai-start__note">{{ finding.detail }}</span>
          </span>
          <Button variant="secondary" size="sm" :aria-label="`Ask about ${finding.item.name}`" data-test="ai-start-health-ask" @click="emit('ask', findingAsk(finding, findingTitle))">Ask</Button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.wp-ai-start { display: flex; flex-direction: column; gap: 14px; font-size: 13px; }
.wp-ai-start h2 { margin: 0; font-size: 18px; font-weight: 600; }
.wp-ai-start header p { margin: 4px 0 0; color: var(--wp-text-muted); }
.wp-ai-start .wp-ai-start__subjects { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
.wp-ai-start__icon { font-size: 15px; color: var(--wp-accent-text); }
.wp-ai-start__asks, .wp-ai-start__box {
  display: flex; flex-direction: column; border: 1px solid var(--wp-border);
  border-radius: min(8px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-2); padding: 4px;
}
.wp-ai-start__asks :deep(.wp-list-row__label), .wp-ai-start__box :deep(.wp-list-row__label) { white-space: normal; overflow-wrap: anywhere; }
.wp-ai-start__group { display: flex; flex-direction: column; gap: 8px; }
.wp-ai-start__group h3 { margin: 4px 0 0; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; color: var(--wp-text-dim); }
.wp-ai-start__row { display: flex; align-items: center; gap: 10px; padding: 7px 8px; }
.wp-ai-start__row + .wp-ai-start__row { border-top: 1px solid var(--wp-border); }
.wp-ai-start__row > .pi { flex: none; color: var(--wp-text-dim); }
.wp-ai-start__row > .pi[data-tone="accent"] { color: var(--wp-accent-text); }
.wp-ai-start__row > .pi[data-tone="warn"] { color: var(--wp-warn); }
.wp-ai-start__row > .pi[data-tone="danger"] { color: var(--wp-danger); }
.wp-ai-start__text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.wp-ai-start__name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-ai-start__note { font-size: 12px; color: var(--wp-text-muted); overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
</style>

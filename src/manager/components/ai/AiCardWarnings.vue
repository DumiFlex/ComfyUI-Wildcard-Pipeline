<script setup lang="ts">
/**
 * AiCardWarnings — what a change card warns about, each with its way out:
 * the card's own fix when it has one, else Ask to fix, which sends the
 * warning back to the assistant for a new card. Notes only inform.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import type { AiCardFix, AiChatProposal } from "../../api/types";
import { useAiChat, type ChatAssistantEntry } from "../../composables/useAiChat";
import AiMessage from "./AiMessage.vue";

const props = defineProps<{ entry: ChatAssistantEntry; proposal: AiChatProposal }>();
const chat = useAiChat();

/** Warnings shown before "N more warnings". */
const SHOWN = 3;
const all = ref(false);
/** A fix or an Apply changes the card in place and republishes the chat, so
 *  what is drawn is read again whenever the chat's entries are. */
const now = computed(() => {
  void chat.entries.value;
  const { warnings, notes = [], fixes = [], pid } = props.proposal;
  return {
    warnings: [...warnings], notes: [...notes], fixes: [...fixes],
    links: chat.linkWarnings(props.entry, props.proposal), open: !props.entry.status[pid],
  };
});
const shown = computed(() => (all.value ? now.value.warnings : now.value.warnings.slice(0, SHOWN)));
const more = computed(() => now.value.warnings.length - SHOWN);

const isNote = (w: string): boolean => now.value.notes.includes(w);
/** The card's own fix for a warning, when it has one (else the model fixes it). */
const fixFor = (w: string): AiCardFix | undefined => now.value.fixes.find((f) => f.warning === w);
</script>

<template>
  <ul v-if="now.warnings.length || now.links.length" class="wp-ai-warnings">
    <li v-for="w in now.links" :key="w" data-test="ai-chat-link-warning"><i class="pi pi-exclamation-triangle" aria-hidden="true" /> {{ w }}</li>
    <li v-for="(w, j) in shown" :key="j" data-test="ai-chat-warning" :data-note="isNote(w) ? 'true' : undefined">
      <i :class="['pi', isNote(w) ? 'pi-info-circle' : 'pi-exclamation-triangle']" aria-hidden="true" />
      <span class="wp-ai-warnings__body"><AiMessage v-if="w.includes('[[')" class="wp-ai-warnings__text" :text="w" :refs="entry.result.refs" /><template v-else>{{ w }}</template></span>
      <template v-if="now.open && proposal.op.op !== 'delete' && !isNote(w)">
        <Button
          v-if="fixFor(w)"
          variant="outline"
          size="sm"
          icon="pi-wrench"
          class="wp-ai-warnings__fix"
          :hint="`Fix it on the card: ${fixFor(w)?.label}`"
          data-test="ai-chat-fix"
          @click="chat.fix(entry, proposal, fixFor(w)?.key ?? '')"
        >{{ fixFor(w)?.label }}</Button>
        <Button
          v-else
          variant="outline"
          size="sm"
          icon="pi-sparkles"
          class="wp-ai-warnings__fix"
          :disabled="chat.loading.value"
          hint="Send this warning back to the assistant; its new card replaces this one"
          data-test="ai-chat-ask-fix"
          @click="chat.askFix(proposal, w)"
        >Ask to fix</Button>
      </template>
    </li>
    <li v-if="more > 0" class="wp-ai-warnings__more">
      <Button variant="link" size="sm" class="wp-ai-warnings__link" data-test="ai-chat-more-warnings" @click="all = !all">{{ all ? "Fewer warnings" : `${more} more warning${more === 1 ? "" : "s"}` }}</Button>
    </li>
    <li v-if="now.open && now.fixes.length > 1" class="wp-ai-warnings__more">
      <Button variant="outline" size="sm" icon="pi-wrench" class="wp-ai-warnings__fix" data-test="ai-chat-fix-all" @click="chat.fixAll(entry, proposal)">Fix all {{ now.fixes.length }}</Button>
    </li>
  </ul>
</template>

<style scoped>
.wp-ai-warnings { list-style: none; margin: 0; padding: 0; font-size: 12px; color: var(--wp-warn); display: flex; flex-direction: column; gap: 2px; }
.wp-ai-warnings li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 6px; }
.wp-ai-warnings li[data-note="true"] { color: var(--wp-text-muted); }
.wp-ai-warnings__body { flex: 1 1 200px; min-width: 0; overflow-wrap: anywhere; }
.wp-ai-warnings__text { display: inline; }
.wp-ai-warnings__text :deep(p) { display: inline; margin: 0; }
.wp-ai-warnings .wp-ai-warnings__more { justify-content: flex-end; }
.wp-ai-warnings .wp-ai-warnings__link { font-size: 11px; text-decoration: underline; }
/* Fix it: a small outlined action in the warning's tone, at the end of its line. */
.wp-ai-warnings .wp-ai-warnings__fix {
  flex: none; margin-left: auto; font-size: 11.5px;
  border-color: color-mix(in srgb, var(--wp-warn) 45%, transparent);
  background: color-mix(in srgb, var(--wp-warn) 10%, transparent);
}
.wp-ai-warnings .wp-ai-warnings__fix:hover:not(:disabled) { background: color-mix(in srgb, var(--wp-warn) 22%, transparent); }
.wp-ai-warnings__fix :deep(.pi) { font-size: 10px; color: var(--wp-warn); }
</style>

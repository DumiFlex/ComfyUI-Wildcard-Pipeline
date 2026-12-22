<script setup lang="ts">
/**
 * AiCardPreview — a chat card shown whole in a modal (the card's magnifier):
 * every option, the full grid or rule tree, the whole description and every
 * warning, which the card in the drawer caps to keep the chat readable.
 * Its buttons are the card's own (the drawer handles them), and its ticks
 * (options, bulk items, new categories) are the card's ticks too.
 */
import { computed } from "vue";
import Modal from "@/kit/Modal.vue";
import Button from "@/kit/Button.vue";
import AiCardBody from "./AiCardBody.vue";
import AiTestCard from "./AiTestCard.vue";
import type { AiChatProposal, AiTestCard as TestCard } from "../../api/types";

const props = defineProps<{
  /** The card to show: a proposal, or a test run. */
  proposal?: AiChatProposal | null;
  test?: TestCard | null;
  /** Options the user unticked on the card. */
  skipped?: readonly string[];
  /** Applied or dismissed: the ticks are shown but can't change. */
  locked?: boolean;
  /** The card can still be applied (no status, nothing blocking). */
  canApply?: boolean;
  /** Why it can't be applied yet, if it is waiting. */
  blocked?: string;
  applyLabel?: string;
  canOpenInEditor?: boolean;
}>();
const emit = defineEmits<{
  (e: "close"): void;
  (e: "apply"): void;
  (e: "dismiss"): void;
  (e: "open-editor"): void;
  (e: "open-test"): void;
  (e: "toggle", id: string): void;
  (e: "toggle-all", on: boolean): void;
}>();

const p = computed(() => props.proposal ?? null);
const title = computed(() => p.value?.title ?? (props.test ? "Test run" : ""));
const pending = computed(() => !!p.value && props.canApply !== undefined);
</script>

<template>
  <Modal :open="!!proposal || !!test" :title="title" size="lg" @update:open="(v) => { if (!v) emit('close'); }">
    <div class="wp-ai-preview__scroll" data-test="ai-card-preview">
      <AiCardBody v-if="p" :proposal="p" :skipped="skipped" :locked="locked" @toggle="(id) => emit('toggle', id)" @toggle-all="(on) => emit('toggle-all', on)" />
      <AiTestCard v-else-if="test" :card="test" full @open="emit('open-test')" />
    </div>
    <template v-if="pending" #footer>
      <span v-if="blocked" class="wp-ai-preview__blocked">{{ blocked }}</span>
      <Button variant="ghost" size="sm" data-test="ai-preview-dismiss" @click="emit('dismiss')">Dismiss</Button>
      <Button
        v-if="canOpenInEditor"
        variant="secondary"
        size="sm"
        icon="pi-pencil"
        data-test="ai-preview-open-editor"
        @click="emit('open-editor')"
      >Open in editor</Button>
      <Button
        variant="primary"
        size="sm"
        icon="pi-check"
        :disabled="!canApply"
        data-test="ai-preview-apply"
        @click="emit('apply')"
      >{{ applyLabel || "Apply" }}</Button>
    </template>
  </Modal>
</template>

<style scoped>
.wp-ai-preview__scroll { max-height: 70vh; overflow-y: auto; padding-right: 4px; }
.wp-ai-preview__blocked { margin-right: auto; font-size: 12px; color: var(--wp-text-muted); }
</style>

<script setup lang="ts">
/** AiReviewModal — an answer's changes in the review window (`AiReview`). */
import { computed, ref } from "vue";
import Modal from "@/kit/Modal.vue";
import type { ReviewCard } from "../../composables/useReview";
import AiReview from "./AiReview.vue";

const props = defineProps<{ cards: ReviewCard[]; start?: string | undefined }>();
const emit = defineEmits<{ close: [] }>();

const view = ref<InstanceType<typeof AiReview> | null>(null);
const title = computed(() => `Review ${props.cards.length} change${props.cards.length === 1 ? "" : "s"}`);
</script>

<template>
  <Modal :open="cards.length > 0" size="full" flush @keydown="(ev) => view?.onKeydown(ev)" @update:open="(v) => { if (!v) emit('close'); }">
    <template #header="{ titleId }">
      <h3 :id="titleId" class="wp-ai-review-title">{{ title }} <span data-test="ai-review-summary">{{ view?.summary }}</span></h3>
    </template>
    <AiReview ref="view" :cards="cards" :start="start" @done="emit('close')" />
  </Modal>
</template>

<style scoped>
.wp-ai-review-title { margin: 0; font-size: var(--wp-text-md); font-weight: 600; }
.wp-ai-review-title span { margin-left: 8px; font-size: 13px; font-weight: 400; color: var(--wp-text-muted); }
</style>

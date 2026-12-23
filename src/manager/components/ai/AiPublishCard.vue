<script setup lang="ts">
/**
 * AiPublishCard — a community post the assistant wrote for a library item.
 * It publishes nothing: the button opens the site's publish form with these
 * texts filled in, where the user checks them and presses Publish.
 */
import Button from "@/kit/Button.vue";
import Chip from "@/kit/Chip.vue";
import type { AiPublishCard } from "../../api/types";

defineProps<{ card: AiPublishCard; busy?: boolean }>();
const emit = defineEmits<{ (e: "open"): void }>();
</script>

<template>
  <article class="wp-ai-pub" data-test="ai-publish-card">
    <header class="wp-ai-pub__head">
      <i class="pi pi-share-alt" aria-hidden="true" />
      <span>Community post for {{ card.item }}</span>
    </header>
    <dl class="wp-ai-pub__fields">
      <dt>Name</dt>
      <dd class="wp-ai-pub__name">{{ card.name }}</dd>
      <dt>Description</dt>
      <dd class="wp-ai-pub__text" data-test="ai-publish-description">{{ card.description }}</dd>
      <template v-if="card.tags.length || card.nsfw">
        <dt>Tags</dt>
        <dd class="wp-ai-pub__tags">
          <Chip v-if="card.nsfw" tone="danger" size="sm">NSFW</Chip>
          <Chip v-for="t in card.tags" :key="t" size="sm">{{ t }}</Chip>
        </dd>
      </template>
      <template v-if="card.change_note">
        <dt>What's new</dt>
        <dd class="wp-ai-pub__text">{{ card.change_note }}</dd>
      </template>
    </dl>
    <p v-for="n in card.notes" :key="n" class="wp-ai-pub__note"><i class="pi pi-info-circle" aria-hidden="true" /> {{ n }}</p>
    <footer class="wp-ai-pub__foot">
      <span class="wp-ai-pub__note">Nothing is published yet. You check the form and press Publish there.</span>
      <Button variant="primary" size="sm" icon="pi-external-link" :loading="busy" data-test="ai-publish-open" @click="emit('open')">Open publish form</Button>
    </footer>
  </article>
</template>

<style scoped>
.wp-ai-pub { display: flex; flex-direction: column; gap: 8px; padding: 10px; border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-sunken, rgb(0 0 0 / 15%)); font-size: 12px; }
.wp-ai-pub__head { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.wp-ai-pub__fields { display: flex; flex-direction: column; gap: 2px; margin: 0; }
.wp-ai-pub__fields dt { margin-top: 4px; color: var(--wp-text-dim); }
.wp-ai-pub__fields dd { margin: 0; overflow-wrap: anywhere; }
.wp-ai-pub__name { font-family: var(--wp-font-mono); }
.wp-ai-pub__text { white-space: pre-wrap; }
.wp-ai-pub__tags { display: flex; flex-wrap: wrap; gap: 4px; }
.wp-ai-pub__note { margin: 0; color: var(--wp-text-dim); }
.wp-ai-pub__foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.wp-ai-pub__foot :deep(.wp-btn) { flex: none; }
</style>

<script setup lang="ts">
/**
 * AiCommunityCard — community posts the assistant found or read, as the
 * site's own cards. A click opens the post in the Community tab, where the
 * user can install it. A post the user already has says so, and one the
 * assistant read lists what updating would change.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import PostCard from "@/kit/PostCard.vue";
import type { AiCommunityCard, AiCommunityPost } from "../../api/types";

const props = defineProps<{ card: AiCommunityCard }>();
const emit = defineEmits<{ (e: "open", slug: string): void }>();

const AT_FIRST = 3;
const all = ref(false);
const shown = computed(() => (all.value ? props.card.posts : props.card.posts.slice(0, AT_FIRST)));
const more = computed(() => props.card.posts.length - shown.value.length);

function mine(p: AiCommunityPost): string {
  if (!p.mine) return "";
  const old = p.mine.version && p.version > p.mine.version;
  return `In your library as ${p.mine.name}` + (old ? `, v${p.mine.version} (v${p.version} is out)` : "");
}
</script>

<template>
  <section class="wp-ai-comm" data-test="ai-community-card">
    <p v-if="card.query" class="wp-ai-comm__head">
      <i class="pi pi-users" aria-hidden="true" />
      {{ card.posts.length ? `Community packs for “${card.query}”` : `No community packs for “${card.query}”` }}
    </p>
    <div v-for="p in shown" :key="p.slug" class="wp-ai-comm__post">
      <PostCard
        as="button"
        type="button"
        class="wp-ai-comm__card"
        :aria-label="`Open ${p.slug} in the Community tab`"
        :post="{
          slug: p.slug, kind: p.kind, subtype: p.subtype, description: p.description, tags: p.tags,
          stars: p.stars, downloads: p.downloads, updatedAt: p.updated, rating: p.nsfw ? 'nsfw' : 'sfw',
          version: p.version || null, samples: p.samples, bundleModules: p.holds,
        }"
        data-test="ai-community-post"
        @click="emit('open', p.slug)"
      />
      <p v-if="mine(p)" class="wp-ai-comm__mine" data-test="ai-community-mine"><i class="pi pi-check" aria-hidden="true" /> {{ mine(p) }}</p>
      <template v-if="p.changes?.length">
        <p class="wp-ai-comm__dim">What an update would change in your copy:</p>
        <ul class="wp-ai-comm__changes" data-test="ai-community-changes">
          <li v-for="(c, i) in p.changes" :key="i">{{ c }}</li>
        </ul>
      </template>
    </div>
    <Button v-if="more > 0" variant="ghost" size="sm" icon="pi-chevron-down" data-test="ai-community-more" @click="all = true">Show {{ more }} more</Button>
  </section>
</template>

<style scoped>
.wp-ai-comm { display: flex; flex-direction: column; gap: 8px; font-size: 12px; }
.wp-ai-comm p { margin: 0; }
.wp-ai-comm__head { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.wp-ai-comm__post { display: flex; flex-direction: column; gap: 4px; }
.wp-ai-comm__card { width: 100%; text-align: left; }
.wp-ai-comm__mine { color: var(--wp-success); }
.wp-ai-comm__dim { color: var(--wp-text-dim); }
.wp-ai-comm__changes { margin: 0; padding-left: 18px; list-style: disc; overflow-wrap: anywhere; }
</style>

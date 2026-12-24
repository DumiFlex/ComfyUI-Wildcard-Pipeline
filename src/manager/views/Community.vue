<script setup lang="ts">
/**
 * Community: the community site as a tab (CommunityFrame.vue).
 *
 * Navigation mirrors both ways: the frame's own clicks land in the router
 * (`/community/...`), and router changes move the frame. Sharing has its own
 * window (ShareWindow.vue).
 */
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import CommunityFrame from "../components/CommunityFrame.vue";
import { communityPath, parseCommunityPath } from "../community/routes";
import type { FrameTarget } from "../community/frameBridge";

const route = useRoute();
const router = useRouter();

// vue-router's `:rest(.*)*` hands back an array of segments.
const target = computed<FrameTarget>(() => {
  const raw = route.params.rest;
  return parseCommunityPath((Array.isArray(raw) ? raw : raw ? [raw] : []).filter(Boolean));
});
</script>

<template>
  <CommunityFrame
    ledges
    :target="target"
    @navigate="(next) => router.replace(communityPath(next))"
    @close="router.replace('/dashboard')"
  />
</template>

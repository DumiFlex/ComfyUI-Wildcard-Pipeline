<script setup lang="ts">
/**
 * The Share window: the community page's Share form over the page you are
 * on. The form, the sign-in and the upload live on the community side; this
 * hands it the item (`share-store.ts`) and closes when it is done.
 */
import { computed } from "vue";
import { useRouter } from "vue-router";
import Modal from "@/kit/Modal.vue";
import CommunityFrame from "./CommunityFrame.vue";
import { communityPath } from "../community/routes";
import type { FrameTarget } from "../community/frameBridge";
import { mainItem } from "../import-export/pack-payload";
import { useShareStore } from "../import-export/share-store";

const share = useShareStore();
const router = useRouter();
const target: FrameTarget = { view: "publish" };
const title = computed(() =>
  share.draft ? `Share ${String(mainItem(share.draft.payload).name ?? (share.draft.title || "this workflow"))}` : "Share");

function onNavigate(next: FrameTarget): void {
  share.close();
  void router.push(communityPath(next));
}
</script>

<template>
  <Modal
    :open="share.open"
    :title="title"
    icon="share-alt"
    accent="brand"
    size="md"
    flush
    :close-on-backdrop="false"
    @update:open="(v: boolean) => !v && share.close()"
  >
    <div class="wp-share-window" data-test="share-window">
      <CommunityFrame :target="target" bare :draft="share.draft" @navigate="onNavigate" @close="share.close()" />
    </div>
  </Modal>
</template>

<style scoped>
.wp-share-window {
  display: flex;
  height: min(74vh, 760px);
}
.wp-share-window > * {
  flex: 1;
  min-width: 0;
}
</style>

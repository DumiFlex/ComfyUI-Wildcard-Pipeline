import { watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useToast } from "@/kit/useToast";
import { takeOffer } from "../community/canvas-workflows";
import { useShareStore } from "../import-export/share-store";

/**
 * "Share this workflow" on the canvas opens the manager with `?workflow=<id>`:
 * fetch it from that canvas tab and open the Share window with it. Called once
 * by `AppLayout`.
 */
export function useWorkflowShare(): void {
  const route = useRoute();
  const router = useRouter();
  const share = useShareStore();
  const toast = useToast();
  watch(() => route.query.workflow, async (id) => {
    if (typeof id !== "string" || !id) return;
    const query = { ...route.query };
    delete query.workflow;
    void router.replace({ path: route.path, query, hash: route.hash });
    const draft = await takeOffer(id);
    if (draft) share.openDraft(draft);
    else toast.push({ severity: "warn", summary: "That workflow is no longer here", detail: "Press Share this workflow in ComfyUI again." });
  }, { immediate: true });
}

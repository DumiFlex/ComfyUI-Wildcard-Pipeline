/**
 * The Share window's state. Every Share button calls `share`, which packs the
 * item with everything it needs and opens the window (ShareWindow.vue, in
 * AppLayout) over the page you are on.
 */
import { ref, shallowRef } from "vue";
import { defineStore } from "pinia";
import type { BundleRow, ModuleRow } from "../api/types";
import { useCategoryStore } from "../stores/categoryStore";
import { buildShareDraft, type ShareDraft } from "./pack";
import type { PublishablePayload } from "./single-row-publish";

export const useShareStore = defineStore("share", () => {
  const open = ref(false);
  const draft = shallowRef<ShareDraft | null>(null);

  /** Throws when the item, or one it needs, can't be shared. */
  async function share(pub: PublishablePayload, modules: ModuleRow[], bundles: BundleRow[]): Promise<void> {
    const categories = useCategoryStore();
    // Only for the helpers' folders; sharing works without them.
    if (!categories.listed) await categories.fetchAll().catch(() => undefined);
    draft.value = buildShareDraft(pub, { modules, bundles, categories: categories.items });
    open.value = true;
  }

  /** A draft that is ready as it is: a workflow from the canvas. */
  function openDraft(next: ShareDraft): void {
    draft.value = next;
    open.value = true;
  }

  function close(): void {
    open.value = false;
    draft.value = null;
  }

  return { open, draft, share, openDraft, close };
});

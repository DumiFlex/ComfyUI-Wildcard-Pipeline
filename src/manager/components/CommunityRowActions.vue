<script setup lang="ts">
/**
 * Two-button row action group: Share (opens the Share window) + Copy-payload.
 *
 * Drops into every list view's #actions slot + every editor's footer
 * toolbar. Same engine-row shape as the Export tab's Share button: both go
 * through the `single-row-publish` helpers.
 *
 * Renders as bare icon buttons styled to match the existing
 * actions-column convention (the trash icon at the row's right
 * edge). Sized small so they don't dominate the row.
 */
import { ref } from "vue";
import type { BundleRow, ModuleRow } from "../api/types";
import Button from "@/kit/Button.vue";
import { useToast } from "@/kit/useToast";
import { useModuleStore } from "../stores/moduleStore";
import { useBundleStore } from "../stores/bundleStore";
import { useShareStore } from "../import-export/share-store";
import {
  buildBundlePublishable,
  buildModulePublishable,
  copyPayloadToClipboard,
  type PublishablePayload,
} from "../import-export/single-row-publish";

interface Props {
  /** Library row to act on. Module rows carry `type`; bundle rows carry `children`. */
  row: ModuleRow | BundleRow;
  /** Discriminator for the shape — module vs bundle. */
  kind: "module" | "bundle";
  /**
   * When true, renders Share+Copy as full pill buttons (label+icon).
   * Default is icon-only, which is what the per-row actions column
   * wants. Editor footers pass `true` so the action is more
   * discoverable next to the Delete pill.
   */
  labeled?: boolean;
}
const props = defineProps<Props>();
const toast = useToast();
const moduleStore = useModuleStore();
const bundleStore = useBundleStore();
const shareWindow = useShareStore();

/** Build the publishable payload. Bundle children ship as verbatim
 *  widget snapshots (history stripped); modules ship as engine rows. */
function publishablePayload(): PublishablePayload {
  if (props.kind === "bundle") {
    return buildBundlePublishable(props.row as BundleRow);
  }
  // Pass the catalog so a constraint missing its cached axis names gets them
  // backfilled from the live wildcards (same catalog the editor resolves from).
  return buildModulePublishable(props.row as ModuleRow, moduleStore.catalog);
}

const sharing = ref(false);

async function onShare() {
  if (sharing.value) return;
  sharing.value = true;
  try {
    await shareWindow.share(publishablePayload(), moduleStore.catalog, bundleStore.catalog);
  } catch (e) {
    toast.push({
      severity: "error",
      summary: "Can't share this",
      detail: e instanceof Error ? e.message : String(e),
      life: 5000,
    });
  } finally {
    sharing.value = false;
  }
}

async function onCopy() {
  const ok = await copyPayloadToClipboard(publishablePayload());
  if (ok) {
    toast.push({
      severity: "success",
      summary: "Payload copied",
      detail: "Ready to paste into Import / Export → Import.",
      life: 2500,
    });
  } else {
    toast.push({
      severity: "error",
      summary: "Copy failed",
      detail: "Clipboard access was denied by the browser.",
      life: 3500,
    });
  }
}
</script>

<template>
  <!-- Labeled mode wraps the two pills in a single flex container so
       hosts that flex-distribute their children (editor header-extra
       uses justify-content: space-between) keep the two buttons
       grouped instead of splitting Share to the middle and Copy
       to the far right. Icon-only mode stays as a fragment because
       row-action cells expect each button as a sibling flex item. -->
  <div v-if="labeled" class="wpc-row-actions-labeled">
    <Button
      variant="secondary"
      size="sm"
      icon="pi-share-alt"
      :loading="sharing"
      :disabled="sharing"
      :aria-label="`Share ${row.name}`"
      :title="`Share ${row.name}`"
      @click="onShare"
    >Share</Button>
    <Button
      variant="ghost"
      size="sm"
      icon="pi-copy"
      :aria-label="`Copy ${row.name} payload`"
      :title="`Copy ${row.name} payload to clipboard`"
      @click="onCopy"
    >Copy</Button>
  </div>
  <template v-else>
    <Button
      variant="ghost"
      size="sm"
      icon="pi-share-alt"
      :loading="sharing"
      :disabled="sharing"
      :aria-label="`Share ${row.name}`"
      :title="`Share ${row.name}`"
      @click="onShare"
    />
    <Button
      variant="ghost"
      size="sm"
      icon="pi-copy"
      :aria-label="`Copy ${row.name} payload`"
      :title="`Copy ${row.name} payload to clipboard`"
      @click="onCopy"
    />
  </template>
</template>

<style scoped>
.wpc-row-actions-labeled {
  display: inline-flex;
  align-items: center;
  gap: var(--wp-space-2);
}
</style>

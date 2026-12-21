<script setup lang="ts">
/**
 * CombineInstanceModal — single-pane v2 modal for combine modules.
 * Mirrors WildcardInstanceModal + FixedValuesInstanceModal: brand-gradient
 * head with kind icon (pi pi-link) + mint --wp-kind-combine accent,
 * three stacked sections (Identity / Template / Runtime), and a
 * footer with SPA link + reset overrides + drift kebab + cancel/save.
 *
 * Library-defining edits (template, output_var, description, tags)
 * remain in the SPA. The modal exposes only the per-instance overrides
 * a user might need at queue time: name, variable binding, template
 * override, locked seed, hide-from-prompt.
 */
import Kbd from "@/kit/Kbd.vue";
import { computed, inject, onMounted, ref } from "vue";
import { type ResolvedValue } from "../../../../widgets/richTokenize";
import type { ModuleEntry } from "../../../../widgets/_shared";
import IdentitySection from "./sections/IdentitySection.vue";
import TemplateSection from "./sections/TemplateSection.vue";
import type { VarProducerLike } from "../../../../manager/components/RefChip.vue";
import RuntimeSection from "./sections/RuntimeSection.vue";
import type { ModuleRow } from "../../../../manager/api/types";
import {
  buildWildcardRefData,
  collectLibraryWildcardRefs,
} from "../../../../manager/utils/library-suggestions";
import { CONTEXT_POOLS_KEY, overlayContextPools } from "../../../../extension/context-pools";
import InstanceIdChip from "../InstanceIdChip.vue";
import Button from "@/kit/Button.vue";
import Modal from "@/kit/Modal.vue";


/** Platform-correct save chord for the footer hint. */
const props = withDefaults(
  defineProps<{
    module: ModuleEntry;
    isDrifted?: boolean;
    /** True when draft has unsaved instance edits. Gates "Save to library"
     *  visibility — pushing an unmodified payload back is a no-op. */
    isModified?: boolean;
    /** Upstream var names from chain — fed into TemplateSection's
     *  insert-var dropdown so users don't have to remember which
     *  bindings they can reach from this module. */
    upstreamVars?: string[];
    /** `$var` → who writes it. Feeds the template editor's `$` autocomplete
     *  so each suggestion names its producing module rather than listing a
     *  bare name the user has to recognise from memory. */
    upstreamProducers?: Record<string, VarProducerLike>;
    /** Resolved upstream-var snapshot — drives the TemplateSection's
     *  live preview pane with substituted values. */
    upstreamResolved?: Record<string, ResolvedValue>;
    /** Sibling var names produced by other modules in this same Context
     *  node. Combined with upstreamVars to populate the dropdown. */
    siblingVars?: string[];
    /** When true, a frame override context is active. Run-level and
     *  structural controls are disabled in frame mode. */
    frameActive?: boolean;
  }>(),
  {
    isDrifted: false,
    isModified: false,
    upstreamVars: () => [],
    upstreamResolved: () => ({}),
    siblingVars: () => [],
  },
);

// ── Library catalog → `@{}` ref-data (schema v17) ─────────────────
//
// The template (and negative) can pick from wildcards with `@{}`, so the
// editor needs the same per-wildcard ref-data the derivation modal builds:
// the library fetched once on mount, with this node's own pools overlaid
// (the engine resolves a ref against the snapshot when it has one).
const catalog = ref<ModuleRow[]>([]);
const contextPools = inject(CONTEXT_POOLS_KEY, undefined);
const refData = computed(() =>
  overlayContextPools(buildWildcardRefData(catalog.value), contextPools?.value));
const refSuggestions = computed(() =>
  collectLibraryWildcardRefs({ catalog: catalog.value }, props.module.id, refData.value.uuidToName),
);

onMounted(async () => {
  // Fire-and-forget, as in the derivation modal: until it resolves the
  // `@` list is empty and chips fall back to their cached names.
  try {
    if (typeof fetch !== "function") return;
    const res = await fetch("/wp/api/modules", { credentials: "same-origin" });
    if (!res.ok) return;
    const json = (await res.json()) as { items?: ModuleRow[] };
    if (Array.isArray(json.items)) catalog.value = json.items;
  } catch {
    // Non-fatal — the editor still works without `@{}` data.
  }
});

const emit = defineEmits<{
  "update": [patch: Partial<ModuleEntry>];
  "save": [];
  "cancel": [];
  "open-spa": [];
  "save-to-library": [];
  "clear-all-overrides": [];
}>();
/** The kit Modal closes on Escape, the backdrop and its ×: that is Cancel. */
function onModalOpen(open: boolean): void {
  if (!open) emit("cancel");
}
/** Ctrl/Cmd+Enter saves from anywhere in the window. */
function onModalKey(ev: KeyboardEvent): void {
  if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
    ev.preventDefault();
    emit("save");
  }
}

const isLibraryTracked = computed(() => Boolean(props.module.payload_hash));
// See WildcardInstanceModal — PushToLibraryModal owns the update vs fork
// choice, so save-to-library is always available when payload exists.
const canSaveToLibrary = computed(() => Boolean(props.module.payload));

function spaUrl(): string {
  // SPA base is `/wp/`. Combine library editor lives at
  // `/wp/combines/<id>/edit`. Route may not exist yet — link is
  // ornamental until SPA support lands.
  return `/wp/combines/${props.module.id}/edit`;
}

function onUpdate(patch: Partial<ModuleEntry>): void {
  emit("update", patch);
}

function onSpaClick(): void {
  emit("open-spa");
  window.open(spaUrl(), "_blank", "noopener");
}
</script>

<template>
  <Modal :open="true" size="lg" flush accent="var(--wp-kind-combine)" icon="link" @update:open="onModalOpen" @keydown="onModalKey">
    <template #header="{ titleId }">
      <div class="wp-cbm__title-block">
        <div class="wp-cbm__title-row">
          <span :id="titleId" class="wp-cbm__name" data-test="cbm-name">{{ module.meta?.name ?? module.type }}</span>
          <span class="wp-cbm__chip" data-test="cbm-chip">combine</span>
          <InstanceIdChip :id="module.id" :uid="module._uid" />
        </div>
        <div class="wp-cbm__sub">Library entry · template fills $vars and @wildcards into its output</div>
      </div>
    </template>
  <div class="cbm">
    <slot name="banner" />
    
    <IdentitySection
      :module="module"
      :upstream-vars="upstreamVars"
      :sibling-vars="siblingVars"
      :frame-active="frameActive"
      @update="onUpdate"
    />
    <TemplateSection
      :upstream-producers="upstreamProducers"
      :module="module"
      :upstream-vars="upstreamVars"
      :upstream-resolved="upstreamResolved"
      :sibling-vars="siblingVars"
      :ref-suggestions="refSuggestions"
      :ref-data="refData"
      @update="onUpdate"
    />
    <div class="wp-cbm__dock">
    <RuntimeSection :module="module" :frame-active="frameActive" @update="onUpdate" />

        </div>
  </div>
    <template #footer>
      <a
        v-if="isLibraryTracked"
        class="wp-cbm__spa-link"
        :href="spaUrl()"
        target="_blank"
        rel="noopener"
        data-test="cbm-spa-link"
        @click.prevent="onSpaClick"
      >
        <i class="pi pi-external-link" aria-hidden="true" />
        Edit library entry in SPA
      </a>
      <Button
        size="sm"
        variant="ghost"
        icon="pi-replay"
        data-test="cbm-clear-all"
        title="Clear all instance overrides on this combine"
        @click="emit('clear-all-overrides')"
      >Reset overrides</Button>
      <span class="wp-cbm__hint">
        <Kbd keys="Esc" size="sm" /> cancel · <Kbd keys="Mod+Enter" size="sm" /> save
      </span>
      <Button
        v-if="canSaveToLibrary"
        size="sm"
        data-test="cbm-save-lib"
        @click="emit('save-to-library')"
      >Save to library</Button>
      <Button size="sm" data-test="cbm-cancel" @click="emit('cancel')">Cancel</Button>
      <Button size="sm" variant="primary" data-test="cbm-save" @click="emit('save')">Save</Button>
    </template>
  </Modal>
</template>

<style scoped>
.cbm {
  display: flex;
  flex-direction: column;
  font-family: var(--wp-font-sans, sans-serif);
  font-size: 12px;
  color: var(--wp-text);
}
/* The frame, the coloured header and the footer row are the kit Modal's;
 * the title block's styles live in src/components/context/editors/_modal-head.css
 * (imported once by ContextWidget). Every modal in this family shares
 * the same accent-tinted gradient + chip + close button. */
.wp-cbm__dock {
  position: sticky;
  bottom: 0;
  z-index: 2;
  background: var(--wp-bg2);
}
.wp-cbm__spa-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font: 10px var(--wp-font-sans);
  color: var(--wp-text-muted, var(--wp-text2));
  text-decoration: none;
}
.wp-cbm__spa-link:hover { color: var(--wp-accent-text, var(--wp-text)); }
.wp-cbm__hint {
  margin-left: auto;
  font: 10px var(--wp-font-sans);
  color: var(--wp-text-dim, var(--wp-text3));
}
</style>

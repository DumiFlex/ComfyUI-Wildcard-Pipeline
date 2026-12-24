<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { getActivePinia } from "pinia";
import { RouterView } from "vue-router";
import AppTopbar from "./AppTopbar.vue";
import AppSidebar from "./AppSidebar.vue";
import StaleBanner from "../components/StaleBanner.vue";
import { usePageWidth } from "../composables/usePageWidth";
import ErrorBoundary from "../components/ErrorBoundary.vue";
import ToastHost from "@/kit/ToastHost.vue";
import TweaksPanel from "../components/TweaksPanel.vue";
import { useUiStore } from "../stores/uiStore";
import { mascotPanel } from "../mascots/panel";
import { askMascotsOn, mascotsOn } from "../mascots/switch";
import { useAiConfig } from "../composables/useAiConfig";
import { useSavedRequests } from "../composables/useSavedRequests";
import { useAiChatShell } from "../composables/aiChatShell";
import { useAskHandoff } from "../composables/useAskHandoff";
import { useWorkflowShare } from "../composables/useWorkflowShare";
import { useCommandIndex } from "../composables/useCommandIndex";
import { useRecentStore } from "../stores/recentStore";
import { useStaleStore } from "../stores/staleStore";
import { useSystemStore } from "../stores/systemStore";
import { useModuleStore } from "../stores/moduleStore";
import { useBundleStore } from "../stores/bundleStore";
import { useTemplateStore } from "../stores/templateStore";
import { useCategoryStore } from "../stores/categoryStore";
import { useCommunityUpdateStore } from "../stores/communityUpdateStore";
import { useCascadeStore } from "../cascade/cascade-store";
import { repairLibraryOnce } from "../import-export/uuid-repair-boot";
import { api } from "../api/client";
import { libraryVersion } from "../composables/useLibraryChanged";
import {
  hashes as libraryHashes,
  bundleHashes as libraryBundleHashes,
  subscribe as subscribeDrift,
  unsubscribe as unsubscribeDrift,
} from "../../components/context/drift-store";

const ui = useUiStore();
const aiChat = useAiChatShell();
const savedRequests = useSavedRequests();
function onNavClick(ev: MouseEvent): void {
  if (ev.target instanceof Element && ev.target.closest("a")) aiChat.full.value = false;
}
const aiConfig = useAiConfig();
// Loaded the first time the assistant opens, so the manager doesn't pay for
// it when the assistant is off.
const AiChatDrawer = defineAsyncComponent(() => import("../components/ai/AiChatDrawer.vue"));
const AiSelectionChip = defineAsyncComponent(() => import("../components/ai/AiSelectionChip.vue"));
// The mascots bring their player along, so only once they are switched on.
const MascotLayer = defineAsyncComponent(() => import("../components/mascots/MascotLayer.vue"));
/* Their panel opens without them too: to choose the first one, or to turn them on. */
const MascotPanel = defineAsyncComponent(() => import("../components/mascots/MascotPanel.vue"));
const mascotPanelUsed = ref(false);
watch(mascotPanel, (open) => { if (open) mascotPanelUsed.value = true; });
// "Ask about this page" in the canvas help frame lands here (`?ask=`).
useAskHandoff();
useWorkflowShare();
const commandIndex = useCommandIndex();
const recent = useRecentStore();
const stale = useStaleStore();
const system = useSystemStore();
const moduleStore = useModuleStore();
const bundleStore = useBundleStore();
const templateStore = useTemplateStore();
const categoryStore = useCategoryStore();
const communityUpdateStore = useCommunityUpdateStore();
const cascadeStore = useCascadeStore();
/** The Share window loads once something has used its store (a Share
 *  button), which registers itself in pinia's state then: it brings the Zod
 *  validators (~40 KB gzip), which the boot chunk shouldn't carry. */
const ShareWindow = defineAsyncComponent(() => import("../components/ShareWindow.vue"));
const pinia = getActivePinia();
const shareUsed = computed(() => !!pinia && "share" in pinia.state.value);

const paletteOpen = ref(false);
const shortcutsOpen = ref(false);
const feedbackOpen = ref(false);
// The palette and the two dialogs load the first time they open (and stay
// mounted after, so closing still animates): none is needed to boot.
const CommandPalette = defineAsyncComponent(() => import("../components/CommandPalette.vue"));
const ShortcutsHelp = defineAsyncComponent(() => import("../components/ShortcutsHelp.vue"));
const SavedRequests = defineAsyncComponent(() => import("../components/ai/SavedRequests.vue"));
const FeedbackModal = defineAsyncComponent(() => import("../components/FeedbackModal.vue"));
const paletteUsed = ref(false);
const shortcutsUsed = ref(false);
const feedbackUsed = ref(false);
watch(paletteOpen, (v) => { if (v) paletteUsed.value = true; });
watch(shortcutsOpen, (v) => { if (v) shortcutsUsed.value = true; });
watch(feedbackOpen, (v) => { if (v) feedbackUsed.value = true; });

/** Nav items that open something in-app rather than navigating. The sidebar
 *  and topbar both emit this so neither needs to own modal state. */
function onNavAction(name: "feedback"): void {
  if (name === "feedback") feedbackOpen.value = true;
}

/** Predicate: target is a typing surface where global single-modifier
 *  shortcuts should defer to the input. Cmd+K and Cmd+/ still fire —
 *  those are deliberately global — but Cmd+B (sidebar toggle) and
 *  similar should pass through if the user is typing. */
function isTypingTarget(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName?.toLowerCase();
  if (tag === "input" || tag === "textarea") return true;
  if (el.isContentEditable) return true;
  return false;
}

/** Compact fingerprint of a hashes map — sorted "id:hash" pairs joined.
 *  Changes when ANY key is added, removed, or its hash flips. Returns
 *  empty string while the polled map is still null (first fetch in
 *  flight) so the watcher doesn't fire on transition-to-loaded. */
function hashesFingerprint(
  map: Record<string, string | { type?: string; payload_hash: string }> | null,
): string {
  if (map === null) return "";
  const keys = Object.keys(map).sort();
  if (keys.length === 0) return "empty";
  // Handles both the module map ({type, payload_hash}) and the bundle map
  // (flat payload_hash strings) — both feed this watcher.
  return keys.map((k) => {
    const v = map[k];
    return typeof v === "string" ? `${k}:${v}` : `${k}:${v.type ?? ""}:${v.payload_hash}`;
  }).join("|");
}

function onKeydown(e: KeyboardEvent) {
  if (!(e.metaKey || e.ctrlKey)) return;
  const key = e.key.toLowerCase();

  // Palette — Cmd/Ctrl + K. Suppress while typing so editor finds /
  // replaces aren't hijacked.
  if (key === "k") {
    if (isTypingTarget(e.target)) return;
    e.preventDefault();
    paletteOpen.value = !paletteOpen.value;
    return;
  }

  // Shortcut help — Cmd/Ctrl + /. Fires from anywhere; '/' isn't a
  // common in-editor binding so global wins.
  if (key === "/") {
    e.preventDefault();
    shortcutsOpen.value = !shortcutsOpen.value;
    return;
  }

  // Sidebar toggle — Cmd/Ctrl + B. Skip while typing (Bold etc.).
  if (key === "b") {
    if (isTypingTarget(e.target)) return;
    e.preventDefault();
    ui.toggleSidebar();
    return;
  }
}

function onServerRestarted(ev: Event): void {
  const detail = (ev as CustomEvent<{ version?: string } | undefined>).detail;
  stale.markStale(detail?.version);
}

/** How often to ping for restart-detection while the tab is visible.
 *  30s is a balance — fast enough that a user staring at the page
 *  notices the banner soon after restart, slow enough to be invisible
 *  in DevTools/network panels. */
const STALE_POLL_MS = 30_000;
let stalePollHandle: ReturnType<typeof setInterval> | null = null;

function pingForRestart(): void {
  if (stale.isStale) return;  // already flagged, no point re-polling
  void api.database.config().catch(() => undefined);
}

function startStalePoll(): void {
  if (stalePollHandle !== null) return;
  stalePollHandle = setInterval(pingForRestart, STALE_POLL_MS);
}

function stopStalePoll(): void {
  if (stalePollHandle === null) return;
  clearInterval(stalePollHandle);
  stalePollHandle = null;
}

/** The library drift poll (`drift-store`, every 5 s) runs only while this
 *  tab is visible. Subscribing again polls at once, so coming back catches
 *  up on whatever changed meanwhile (the hash watch below refetches). */
let driftSubscribed = false;
function setDriftPolling(on: boolean): void {
  if (on === driftSubscribed) return;
  driftSubscribed = on;
  if (on) subscribeDrift();
  else unsubscribeDrift();
}

/** Pause polling when tab hidden, resume on focus. Also fire one
 *  immediate ping on focus so we don't have to wait the full
 *  interval after the user returns. */
function onVisibilityChange(): void {
  if (document.visibilityState === "visible") {
    pingForRestart();
    startStalePoll();
    setDriftPolling(true);
  } else {
    stopStalePoll();
    setDriftPolling(false);
  }
}

const pageEl = ref<HTMLElement | null>(null);
usePageWidth(pageEl);

// Which catalogs have loaded at least once. Recently opened is pruned
// against them only then, so a failed fetch never empties it.
const catalogsLoaded = { modules: false, bundles: false };
/** `fresh` false at boot: a list page mounting first may already have
 *  started the fetch, and that one request serves both. */
function fetchModuleCatalog(fresh = true): Promise<void> {
  return (fresh ? moduleStore.fetchCatalog() : moduleStore.ensureCatalog())
    .then(() => { catalogsLoaded.modules = true; });
}
function fetchBundleCatalog(fresh = true): Promise<void> {
  return (fresh ? bundleStore.fetchCatalog() : bundleStore.ensureCatalog())
    .then(() => { catalogsLoaded.bundles = true; });
}
function pruneRecent(): void {
  if (!catalogsLoaded.modules || !catalogsLoaded.bundles) return;
  recent.prune(new Set([...moduleStore.catalog, ...bundleStore.catalog].map((r) => r.id)));
}

/** Fetch every library list some page has loaded, after a change the
 *  drift poll can't be relied on to catch in time (a cascade delete or
 *  undo, a chat card applied or undone). The stores are the one copy the
 *  list pages, editors and sidebar read, so refreshing them here keeps
 *  every page live without each one watching for changes itself. */
async function refreshLibrary(): Promise<void> {
  const jobs: Promise<unknown>[] = [
    fetchModuleCatalog(),
    fetchBundleCatalog(),
    templateStore.fetchCatalog(),
    categoryStore.fetchAll(),
  ];
  // A list page's rows are derived from these catalogs, so they follow.
  await Promise.allSettled(jobs);
  cascadeStore.rebuildFromCatalogs(moduleStore.catalog, bundleStore.catalog, categoryStore.items);
  pruneRecent();
}
watch(libraryVersion, () => { void refreshLibrary(); });

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("wp:server-restarted", onServerRestarted);
  document.addEventListener("visibilitychange", onVisibilityChange);
  // Kick off the heartbeat. visibilitychange controls pause/resume.
  if (document.visibilityState === "visible") startStalePoll();
  void askMascotsOn();
  // One-shot detection of ComfyUI Manager's reboot endpoint so banners
  // know whether to surface a "Restart ComfyUI" button alongside their
  // existing reload/cancel actions.
  void system.detectRestartCapability();
  // Eager-fetch the three library stores so sidebar count badges,
  // Cmd+K palette index, and Recents section have real data on cold
  // load. Dashboard fetches via api.* directly and does not touch
  // these stores; list views fetch lazily on mount but only after the
  // user navigates to them. AppLayout mounts once for the entire SPA
  // lifetime, so this is a one-time cost per app load.
  // After all three fetches complete, bootstrap the cascade reverse-dep
  // index so the "used by" counts in editors show real numbers immediately.
  // Errors on individual fetches are swallowed — the lazy list-view
  // fetches still run on actual usage if a fetch fails here.
  Promise.all([
    fetchModuleCatalog(false).catch(() => undefined),
    fetchBundleCatalog(false).catch(() => undefined),
    templateStore.ensureCatalog().catch(() => undefined),
    categoryStore.fetchAll().catch(() => undefined),
  ]).then(() => {
    cascadeStore.rebuildFromCatalogs(
      moduleStore.catalog, bundleStore.catalog, categoryStore.items,
    );
    pruneRecent();
    // One-time repair of any pre-existing non-8-hex module/bundle ids (a
    // `coloruni`-style id can't be nested-referenced). Gated + fire-and-forget;
    // refresh the catalogs + cascade index only if it actually rekeyed rows.
    // Reuses the rows just loaded; a failed boot fetch lets it ask itself.
    void repairLibraryOnce(catalogsLoaded.modules && catalogsLoaded.bundles ? {
      modules: () => moduleStore.catalog,
      bundles: () => bundleStore.catalog,
    } : undefined).then((repaired) => {
      if (repaired <= 0) return;
      void Promise.all([
        moduleStore.fetchCatalog().catch(() => undefined),
        bundleStore.fetchCatalog().catch(() => undefined),
      ]).then(() => {
        cascadeStore.rebuildFromCatalogs(
          moduleStore.catalog, bundleStore.catalog, categoryStore.items,
        );
      });
    });
    // Cross-check community-installed rows against the community
    // for newer versions. Runs after the library snapshot is in
    // place; failures (offline, CORS, server down) clear the
    // store quietly so we never block the UI on the embed host.
    void communityUpdateStore.check({
      modules: moduleStore.catalog,
      bundles: bundleStore.catalog,
    });
  }).catch(() => undefined);

  // Live-refresh sidebar count badges + catalogs whenever the drift
  // store's polled hash maps change (insert/delete/update from any
  // surface — graph-side ContextWidget writes, SPA edits, external
  // tools). The store polls every 5s; we react to ANY hash-map delta
  // (keys OR values) so renames/payload edits propagate too, rather
  // than wiring explicit pub/sub into every mutation site.
  // subscribe() is ref-counted so this is safe alongside ContextWidget.
  //
  // Guard: skip the first non-empty transition (prev === "" means the
  // poll just landed for the first time). The onMounted fetchCatalog
  // above already covers cold-load; firing again here would race that
  // request and double-mutate catalog.value mid-render — Vue's patcher
  // observed a null parentNode on insertBefore in the wild.
  setDriftPolling(document.visibilityState !== "hidden");
  // After the catalog refetch resolves, rebuild the cascade reverse-dep
  // index so a wildcard delete (etc.) immediately routes through the cascade
  // impact dialog. `rebuildFromCatalogs` is a pure read+build — safe to call
  // from a watch handler. This self-heals the index on ANY external write
  // (graph-side ContextWidget, SPA edits, the starter-set tutorial, external
  // tools), not just cascade-applies.
  watch(
    () => hashesFingerprint(libraryHashes.value),
    (next, prev) => {
      if (prev === undefined || prev === "" || next === prev) return;
      fetchModuleCatalog()
        .then(() => {
          cascadeStore.rebuildFromCatalogs(
            moduleStore.catalog, bundleStore.catalog, categoryStore.items,
          );
          pruneRecent();
          // Library changed (insert / delete / edit, from ANY surface) —
          // re-run the community update check so per-row pills track
          // reality without a manual refresh: a pill clears after an
          // in-place update, and reappears after the user deletes an
          // install-as-new copy of a post (#4 / #6).
          void communityUpdateStore.check({
            modules: moduleStore.catalog,
            bundles: bundleStore.catalog,
          });
        })
        .catch(() => undefined);
    },
  );
  watch(
    () => hashesFingerprint(libraryBundleHashes.value),
    (next, prev) => {
      if (prev === undefined || prev === "" || next === prev) return;
      fetchBundleCatalog()
        .then(() => {
          cascadeStore.rebuildFromCatalogs(
            moduleStore.catalog, bundleStore.catalog, categoryStore.items,
          );
          pruneRecent();
          // See the module-hash watch above — same recheck, for bundle
          // inserts / deletes / edits (#4 / #6).
          void communityUpdateStore.check({
            modules: moduleStore.catalog,
            bundles: bundleStore.catalog,
          });
        })
        .catch(() => undefined);
    },
  );
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  window.removeEventListener("wp:server-restarted", onServerRestarted);
  document.removeEventListener("visibilitychange", onVisibilityChange);
  stopStalePoll();
  setDriftPolling(false);
});
</script>

<template>
  <div class="wp-app">
    <a href="#wp-main" class="wp-skip-link">Skip to main content</a>
    <StaleBanner />
    <AppTopbar />
    <div
      class="wp-body"
      :data-collapsed="ui.sidebarCollapsed || undefined"
      :data-ai-chat="aiChat.open.value || undefined"
    >
      <!-- A link to the page already open changes no route: the full-page chat steps aside here. -->
      <AppSidebar @action="onNavAction" @click.capture="onNavClick" />
      <main id="wp-main" ref="pageEl" class="wp-content" tabindex="-1" :inert="aiChat.open.value && aiChat.full.value ? true : undefined">
        <ErrorBoundary>
          <RouterView v-slot="{ Component, route }">
            <Transition name="route-fade" mode="out-in">
              <!-- Key by `route.meta.layoutKey` when set so a view that backs
                   several param routes (e.g. Docs.vue across /docs/:page) stays
                   mounted across those navigations — its sub-nav keeps scroll
                   position. Falls back to route.path for every other view. -->
              <component
                :is="Component"
                :key="typeof route.meta.layoutKey === 'string' ? route.meta.layoutKey : route.path"
              />
            </Transition>
          </RouterView>
        </ErrorBoundary>
      </main>
    </div>
    <AiChatDrawer v-if="aiChat.open.value" />
    <AiSelectionChip v-if="aiConfig.ready.value" />
    <MascotLayer v-if="mascotsOn" />
    <MascotPanel v-if="mascotsOn || mascotPanelUsed" />
    <ToastHost />
    <TweaksPanel />
    <CommandPalette v-if="paletteUsed" v-model:open="paletteOpen" :items="commandIndex" :recent-ids="recent.recentIds" />
    <ShortcutsHelp v-if="shortcutsUsed" v-model:open="shortcutsOpen" />
    <SavedRequests v-if="savedRequests.editing.value" :text="savedRequests.editing.value.text" @close="savedRequests.editing.value = null" />
    <FeedbackModal v-if="feedbackUsed" v-model:open="feedbackOpen" />
    <ShareWindow v-if="shareUsed" />
  </div>
</template>

<!--
  Route-fade transition classes — UNSCOPED on purpose. Vue Transition
  injects `.route-fade-*` classes onto the routed component's root
  element, which carries its OWN scope attr (not AppLayout's). Scoped
  CSS here would never match. Prefix `route-fade-` is unique enough to
  not collide with anything else in the global namespace.
-->
<style>
.route-fade-enter-active,
.route-fade-leave-active {
  transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1),
              opacity 160ms ease;
}
.route-fade-enter-from { opacity: 0; transform: translateY(6px); }
.route-fade-leave-to { opacity: 0; transform: translateY(-4px); }
.route-fade-leave-active { transition-duration: 100ms; }

/* Wide screens make room for the assistant chat instead of covering the page. */
@media (min-width: 1200px) {
  .wp-body[data-ai-chat] > .wp-content { margin-right: min(var(--wp-ai-chat-w, 440px), 100vw); }
}

@media (prefers-reduced-motion: reduce) {
  .route-fade-enter-active,
  .route-fade-leave-active { transition: none; }
  .route-fade-enter-from,
  .route-fade-leave-to { transform: none; }
}
</style>

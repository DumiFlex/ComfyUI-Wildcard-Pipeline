<script setup lang="ts">
import Kbd from "@/kit/Kbd.vue";
import { computed, defineAsyncComponent, ref } from "vue";
import { useRouter } from "vue-router";
import Icon from "@/kit/Icon.vue";
import Button from "@/kit/Button.vue";
import Chip from "@/kit/Chip.vue";
import { vTooltip } from "@/kit/tooltip";
import Popover from "@/kit/Popover.vue";
import { DISCORD_INVITE, GITHUB_REPO } from "../config/links";
import { useBrowserHistory } from "../composables/useBrowserHistory";
import { useReleaseCheck } from "../composables/useReleaseCheck";
import { useUiStore } from "../stores/uiStore";
import { useAiChatShell } from "../composables/aiChatShell";
import AiWorking from "../components/ai/AiWorking.vue";
import { activeAiRequests } from "../api/ai-progress";
import { aiDebugEnabled, aiDebugUnseen, type AiDebugRow } from "../api/ai-debug";
import { useAiConfig } from "../composables/useAiConfig";
import { useTweaksStore } from "../stores/tweaksStore";
import { useEngagementStore } from "../stores/engagementStore";
import { isMac } from "../utils/platform";
import Logo from "@/kit/Logo.vue";
/* The AI debug log's list (Settings › AI assistant › Debug log). Loaded with
   the top bar, not on first open: an async list renders nothing the first
   time, so its popover was measured empty and placed off to the right. */
import AiDebugList from "../components/ai/AiDebugList.vue";

const ui = useUiStore();
const tweaks = useTweaksStore();
const engagement = useEngagementStore();
const aiChat = useAiChatShell();
/** Something is waiting on the model: shown here on every page, so it's
 *  never a guess whether the AI is still working. The open chat shows its
 *  own line, so it only counts here while the drawer is closed. */
const aiRequests = computed(() => activeAiRequests.value.length);
const chatBusy = computed(() => aiChat.loading.value && !aiChat.open.value);
const { ready: aiReady } = useAiConfig();
const AiDebugView = defineAsyncComponent(() => import("../components/ai/AiDebugView.vue"));
const debugOpen = ref(false);
/** The record open in the View window (it outlives the list's popover). */
const debugViewed = ref<AiDebugRow | null>(null);
function viewDebug(row: AiDebugRow): void {
  debugOpen.value = false;
  debugViewed.value = row;
}

// Version is injected at build time from package.json via vite's
// `define` config (see config/vite.config.mts). The release check composable
// looks up the latest GitHub release once per app session and surfaces a
// `hasUpdate` flag + severity classification (major/minor/patch).
const { current: version, latestVersion, hasUpdate, severity } = useReleaseCheck();

// Unread dot on the What's new button: lit when the running version differs
// from the last one whose notes were opened. Distinct from `hasUpdate`, which
// is about a version you do NOT have yet — this is about the one you just
// got. Clears when the page is visited.
const hasUnreadNews = computed(() => engagement.hasUnseenRelease(version));

// Pill tone follows severity: major bump → amber warn (read changelog
// first), minor/patch → accent purple (safe to upgrade).
const updatePillTone = computed(() => (severity.value === "major" ? "warn" : "accent"));
const updateTooltip = computed(() => {
  if (!hasUpdate.value) return "";
  const v = latestVersion.value;
  if (severity.value === "major") return `v${v} — breaking changes, review release notes`;
  if (severity.value === "minor") return `v${v} — new features available`;
  return `v${v} — patch update available`;
});
const versionTooltip = computed(() =>
  hasUpdate.value
    ? `v${version} — update v${latestVersion.value} available on GitHub`
    : `v${version} — open repository on GitHub`,
);
const repoUrl = GITHUB_REPO;

// The update pill opens the in-app Update dialog (changelog + one-click
// update via ComfyUI Manager) rather than linking straight to GitHub.
const updateDialogOpen = ref(false);
/** Loaded the first time it opens (not needed to boot). */
const UpdateDialog = defineAsyncComponent(() => import("../components/UpdateDialog.vue"));
const updateDialogUsed = ref(false);
function openUpdateDialog(): void { updateDialogOpen.value = true; updateDialogUsed.value = true; }

/** Theme button icon — mirrors prototype (current state, not next). */
const themeIcon = computed(() => {
  // The ComfyUI palette theme decides dark or light: show what it picked.
  switch (ui.schemeOverride ?? ui.themeMode) {
    case "light": return "pi-sun";
    case "dark":  return "pi-moon";
    default:      return "pi-desktop";
  }
});
const themeLabel = computed(() =>
  ui.schemeOverride ? `Theme: ${ui.schemeOverride}, set by your ComfyUI palette` : `Theme: ${ui.themeMode}`);

const router = useRouter();
const { canGoBack } = useBrowserHistory();

function onBack(): void {
  router.back();
}

/** Click-to-open palette shortcut hint. Dispatching a synthetic
 *  Ctrl+K keydown reuses the same handler AppLayout installs for the
 *  keyboard shortcut — keeps palette ownership in one place. The
 *  visible label adapts to mac (⌘K) / windows (Ctrl K). */
const mac = isMac();
const paletteShortcut = computed(() => ({
  tooltip: mac ? "Search modules and commands (⌘ K)" : "Search modules and commands (Ctrl+K)",
}));
function openPalette(): void {
  window.dispatchEvent(new KeyboardEvent("keydown", {
    key: "k",
    ctrlKey: !mac,
    metaKey: mac,
    bubbles: true,
  }));
}
</script>

<template>
  <header class="wp-topbar">
    <Button
      variant="ghost"
      icon="pi-bars"
      aria-label="Toggle sidebar"
      data-test="topbar-toggle"
      @click="ui.toggleSidebar"
    />

    <RouterLink to="/dashboard" class="wp-topbar__brand" data-test="topbar-brand">
      <Logo :size="28" decorative />
      <span class="wp-topbar__brand-text">Wildcard Pipeline</span>
      <!-- Version chip + optional update dot. Anchor (NOT a nested
           RouterLink) so clicking it opens GitHub in a new tab instead
           of routing to /dashboard. `click.stop` keeps the outer
           RouterLink from firing first. -->
      <a
        class="wp-topbar__version"
        :href="repoUrl"
        :title="versionTooltip"
        target="_blank"
        rel="noopener"
        data-test="topbar-version"
        @click.stop
      >v{{ version }}</a>
      <Chip
        v-if="hasUpdate && latestVersion"
        v-tooltip="updateTooltip"
        as="button"
        :tone="updatePillTone"
        class="wp-topbar__update-pill"
        :data-severity="severity ?? undefined"
        data-test="topbar-update-indicator"
        @click.stop.prevent="openUpdateDialog"
      ><span class="wp-topbar__update-arrow" aria-hidden="true">↑</span>v{{ latestVersion }}</Chip>
    </RouterLink>

    <div class="wp-topbar__spacer" />
    <AiWorking
      v-if="aiRequests"
      :key="activeAiRequests[0]?.id"
      inline
      :size="20"
      label=""
      class="wp-topbar__ai-working"
      data-test="topbar-ai-working"
    />
    <AiWorking
      v-else-if="chatBusy"
      inline
      :size="20"
      text="The chat is answering"
      :phase="aiChat.live.value.text ? 'writing' : aiChat.live.value.thinking ? 'thinking' : 'reading'"
      class="wp-topbar__ai-working"
      data-test="topbar-ai-working"
    />

    <Button
      variant="outline"
      size="sm"
      icon="pi-search"
      class="wp-topbar__palette-hint"
      :hint="paletteShortcut.tooltip"
      data-test="topbar-palette" data-ai-anchor="command-palette" data-ai-label="Command palette (search everything)"
      @click="openPalette"
    >
      <span class="wp-topbar__palette-label">Search</span>
      <Kbd keys="Mod+K" size="sm" aria-hidden="true" />
    </Button>

    <Popover v-if="aiDebugEnabled" v-model:open="debugOpen" label="AI debug log" placement="bottom-end">
      <template #trigger="{ props: triggerProps }">
        <span class="wp-topbar__debug">
          <Button
            v-bind="triggerProps"
            variant="ghost"
            icon="pi-code"
            :aria-label="aiDebugUnseen ? `AI debug log, ${aiDebugUnseen} new` : 'AI debug log'"
            hint="AI debug log"
            data-test="topbar-ai-debug"
          />
          <span v-if="aiDebugUnseen" class="wp-topbar__debug-count" aria-hidden="true">{{ aiDebugUnseen > 9 ? "9+" : aiDebugUnseen }}</span>
        </span>
      </template>
      <AiDebugList @close="debugOpen = false" @view="viewDebug" />
    </Popover>
    <AiDebugView v-if="debugViewed" :row="debugViewed" @close="debugViewed = null" />

    <Button
      v-if="aiReady || aiChat.open.value"
      variant="ghost"
      icon="pi-microchip-ai"
      :pressed="aiChat.open.value"
      aria-label="AI assistant"
      data-test="topbar-ai"
      @click="aiChat.open.value = !aiChat.open.value"
    />

    <Button
      variant="ghost"
      icon="pi-arrow-left"
      :disabled="!canGoBack"
      aria-label="Back"
      data-test="topbar-back"
      @click="onBack"
    />

    <Button
      variant="ghost"
      :icon="themeIcon"
      :aria-label="themeLabel"
      :disabled="ui.schemeOverride !== null"
      data-test="topbar-theme"
      @click="ui.cycleTheme"
    />

    <Button
      variant="ghost"
      icon="pi-sliders-h"
      aria-label="Tweaks"
      data-test="topbar-tweaks"
      @click="tweaks.togglePanel"
    />

    <RouterLink
      to="/whats-new"
      class="wp-topbar__icon-btn wp-topbar__news"
      :aria-label="hasUnreadNews ? `What's new in v${version} (unread)` : `What's new`"
      :title="hasUnreadNews ? `What's new in v${version}` : `What's new`"
      data-test="topbar-whats-new" data-ai-anchor="whats-new" data-ai-label="What's new"
    >
      <!-- A megaphone is what "here is an announcement" looks like, so the
           dot moves rather than the glyph: its horn occupies the top-right
           corner, and a dot there reads as part of the icon. `pi-gift` says
           reward, `pi-bell` promises actionable alerts this button does not
           deliver, and `pi-sparkles` is the wildcard kind icon everywhere
           else. -->
      <Icon name="pi-megaphone" />
      <span
        v-if="hasUnreadNews"
        class="wp-topbar__news-dot"
        data-test="topbar-whats-new-dot"
        aria-hidden="true"
      />
    </RouterLink>

    <!-- Discord gets a permanent home here: it's the fastest route to a human,
         and it used to be buried in the community tab's offline fallback. -->
    <a
      :href="DISCORD_INVITE"
      target="_blank"
      rel="noopener noreferrer"
      class="wp-topbar__icon-btn wp-topbar__discord"
      aria-label="Join the Discord"
      title="Join the Discord"
      data-test="topbar-discord"
    >
      <Icon name="pi-discord" />
    </a>

    <RouterLink
      to="/settings"
      class="wp-topbar__icon-btn"
      aria-label="Settings"
      title="Settings"
      data-test="topbar-settings" data-ai-anchor="settings" data-ai-label="Settings"
    >
      <Icon name="pi-cog" />
    </RouterLink>

    <UpdateDialog v-if="updateDialogUsed" :open="updateDialogOpen" @close="updateDialogOpen = false" />
  </header>
</template>

<style scoped>
/* Layout primitives — .wp-topbar, .wp-topbar__brand, .wp-topbar__version,
   .wp-topbar__spacer, .wp-topbar__icon-btn — are all defined globally in
   tokens.css. Community status pill + user menu styles moved to the
   feat/community-tab branch alongside the views that use them. */

/* Discord brand tint on hover so it reads as the social route, not another
   settings control. */
.wp-topbar__discord:hover { color: var(--wp-brand-discord); }

/* The links left as links match the Button icon buttons beside them:
 * the control height, and a hover fill without a border. */
.wp-topbar__icon-btn {
  width: var(--wp-control-h-md);
  height: var(--wp-control-h-md);
}
.wp-topbar__icon-btn:hover { border-color: transparent; }
.wp-topbar__ai-working { margin-right: 14px; min-width: 0; }

/* What's new — an unread dot in the icon's BOTTOM-right corner, which is the
 * only corner the megaphone's horn leaves empty; at top-right it merged into
 * the glyph and stopped reading as a marker. Sized as a status dot rather
 * than a badge: there is only ever one release to announce, so there is no
 * count worth showing. The ring matches the bar behind it so the dot stays
 * legible wherever it lands. */
.wp-topbar__news { position: relative; }
.wp-topbar__news-dot {
  position: absolute;
  bottom: 4px;
  right: 4px;
  width: 7px;
  height: 7px;
  border-radius: var(--wp-radius-cap, 999px);
  background: var(--wp-accent-500);
  box-shadow: 0 0 0 2px var(--wp-bg-1);
  pointer-events: none;
}

/* The AI debug log's button: a count of requests since the list was opened. */
.wp-topbar__debug { position: relative; }
.wp-topbar__debug-count {
  position: absolute;
  top: 2px;
  right: 1px;
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  border-radius: var(--wp-radius-cap, 999px);
  background: var(--wp-accent-500);
  color: var(--wp-on-accent);
  font-size: 9px;
  font-weight: 700;
  line-height: 14px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

/* Wordmark: plain text next to the logo (Orbit has no gradient text). */
.wp-topbar__brand-text {
  color: var(--wp-text);
}

/* Command-palette discovery affordance. Lives just before the back
 * arrow in the topbar so the global Cmd/Ctrl + K shortcut is
 * visually advertised rather than hidden behind tribal knowledge.
 * Click also opens the palette (synthetic keydown — see script).
 * A pill: the extra class beats the Button's own corner. */
.wp-topbar .wp-topbar__palette-hint {
  gap: 8px;
  padding: 0 10px;
  height: 28px;
  margin-right: 4px;
  border-color: var(--wp-border);
  border-radius: var(--wp-radius-cap, 999px);
  color: var(--wp-text-dim);
  font-weight: 400;
}
.wp-topbar .wp-topbar__palette-hint:hover { color: var(--wp-text); }
.wp-topbar__palette-hint :deep(.wp-btn__label) { display: inline-flex; align-items: center; gap: 8px; }
.wp-topbar__palette-label { color: inherit; }

/* Version chip is now an `<a>` so it can link to GitHub; kill the
 * default anchor styling so it keeps the chip look from tokens.css. */
a.wp-topbar__version {
  text-decoration: none;
  cursor: pointer;
  transition: color 120ms ease, border-color 120ms ease, background 120ms ease;
}
a.wp-topbar__version:hover {
  color: var(--wp-text);
  border-color: var(--wp-border-strong, var(--wp-text-dim));
  background: color-mix(in oklab, var(--wp-bg-3) 60%, transparent);
}

/* Update-available pill next to the version chip, a Chip toned by
 * severity (major → warn, minor/patch → accent), in the version chip's
 * mono type. Clicking opens the Update dialog; click.stop.prevent keeps
 * the outer RouterLink from navigating. */
.wp-topbar__update-pill {
  gap: 3px;
  font-family: var(--wp-font-mono);
}
.wp-topbar__update-arrow {
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}
@media (max-width: 640px) {
  .wp-topbar__palette-label { display: none; }
}
</style>

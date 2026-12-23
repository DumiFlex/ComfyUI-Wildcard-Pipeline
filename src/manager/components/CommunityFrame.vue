<script setup lang="ts">
/**
 * The community page in a sandboxed iframe, for the Community tab and the
 * Share window.
 *
 * The page (`${WPC_API_URL}/embed-frame.html`) runs on the community origin,
 * so nothing it loads executes in ComfyUI and its sign-in stays out of
 * ComfyUI's storage. It reaches this library only through the requests
 * `community/frameBridge.ts` serves (install a pack, link a shared row).
 *
 * `target` is where it opens; later changes move the page over the bridge
 * instead of reloading it. No `ready` within READY_TIMEOUT_MS shows the
 * offline card (host down, offline, or a server too old for this page).
 */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Card from "@/kit/Card.vue";
import Button from "@/kit/Button.vue";
import LoadingMark from "@/kit/LoadingMark.vue";
import { DISCORD_INVITE, WPC_API_URL, WPC_EMBED_FRAME_URL } from "../config/links";
import { connectFrame, type FrameBridge, type FrameTarget } from "../community/frameBridge";
import { readAppearance, watchAppearance } from "../community/appearance";
import { createHostRuntime } from "../community/hostRuntime";
import { readLegacyTokens, wipeLegacyTokens } from "../community/tokenStore";
import type { ShareDraft } from "../import-export/pack";
import { useUiStore } from "../stores/uiStore";

const READY_TIMEOUT_MS = 10_000;

const props = defineProps<{
  target: FrameTarget;
  /** Only the view, without the page's own header. */
  bare?: boolean;
  /** The item the Share form starts from. */
  draft?: ShareDraft | null;
}>();
const emit = defineEmits<{
  (e: "navigate", target: FrameTarget): void;
  (e: "close"): void;
}>();
const ui = useUiStore();

const frameEl = ref<HTMLIFrameElement | null>(null);
const frameKey = ref(0);
const loadError = ref<string | null>(null);
const loading = ref(true);
let bridge: FrameBridge | null = null;
let readyTimer: ReturnType<typeof setTimeout> | null = null;
let stopAppearance: (() => void) | null = null;

// The frame's address is set when it is created.
function buildSrc(): string {
  const q = new URLSearchParams({ view: props.target.view, theme: ui.themeMode });
  if (props.target.slug) q.set("slug", props.target.slug);
  if (props.target.username) q.set("username", props.target.username);
  if (props.bare) q.set("bare", "1");
  return `${WPC_EMBED_FRAME_URL}?${q.toString()}`;
}
const frameSrc = ref(buildSrc());

function stopTimer() {
  if (readyTimer !== null) clearTimeout(readyTimer);
  readyTimer = null;
}

function connect() {
  bridge?.dispose();
  stopTimer();
  if (!frameEl.value) return;
  bridge = connectFrame({
    iframe: frameEl.value,
    origin: new URL(WPC_EMBED_FRAME_URL).origin,
    runtime: createHostRuntime(),
    // Raw mode, not the resolved colour: the embed resolves "auto" itself.
    theme: () => ui.themeMode,
    // Palette, look and resolved light/dark, so the page wears this theme.
    appearance: () => readAppearance(),
    // Settings → General → "Share anonymous usage stats".
    analytics: () => ui.usageStats,
    legacyTokens: readLegacyTokens,
    onTokensAdopted: wipeLegacyTokens,
    onReady: () => {
      stopTimer();
      loading.value = false;
      loadError.value = null;
      // A share link goes over the bridge: its token stays out of addresses.
      if (props.target.share) bridge?.navigate(props.target);
    },
    onNavigate: (target) => emit("navigate", target),
    onClose: () => emit("close"),
  });
  readyTimer = setTimeout(() => {
    readyTimer = null;
    if (!loading.value) return;
    loading.value = false;
    loadError.value = `No answer from ${WPC_API_URL} within ${READY_TIMEOUT_MS / 1000} s.`;
  }, READY_TIMEOUT_MS);
  if (props.draft) bridge.share(props.draft);
}

async function retry() {
  loadError.value = null;
  loading.value = true;
  frameKey.value += 1;
  frameSrc.value = buildSrc();
  await nextTick();
  connect();
}

// Moves the page, so it keeps its scroll position and fetched lists.
watch(() => props.target, (target) => bridge?.navigate(target));
watch(() => ui.themeMode, (mode) => bridge?.setTheme(mode));

onMounted(() => {
  // Theme, palette, look and accent all land on <html>; one observer
  // forwards every change.
  stopAppearance = watchAppearance((a) => bridge?.setAppearance(a));
  connect();
});

onBeforeUnmount(() => {
  stopAppearance?.();
  stopAppearance = null;
  stopTimer();
  bridge?.dispose();
  bridge = null;
});
</script>

<template>
  <div class="wp-community-root">
    <LoadingMark v-if="loading" :size="48" block>Opening Community…</LoadingMark>
    <iframe
      v-if="!loadError"
      :key="frameKey"
      ref="frameEl"
      class="wp-community-frame"
      :class="{ 'wp-community-frame--loading': loading }"
      :src="frameSrc"
      title="Wildcard Pipeline Community"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-downloads"
      allow="clipboard-write"
      referrerpolicy="strict-origin"
    />

    <Card v-if="loadError" title="Community is offline" class="wp-community-offline">
      <p class="wp-community-offline__lead">
        We couldn't load the community right now. The host may be down,
        your network may be offline, or the community server may need an
        update for this version of the extension.
      </p>
      <pre class="wp-community-offline__detail">{{ loadError }}</pre>
      <div class="wp-community-offline__actions">
        <Button variant="primary" icon="pi-refresh" @click="retry">Retry</Button>
        <Button
          as="a"
          variant="ghost"
          icon="pi-discord"
          :href="DISCORD_INVITE"
          target="_blank"
          rel="noopener"
        >Open Discord invite</Button>
      </div>
    </Card>
  </div>
</template>

<style scoped>
.wp-community-root {
  position: relative;
  min-height: 100%;
  display: flex;
  flex-direction: column;
}
.wp-community-frame {
  flex: 1;
  min-height: 0;
  width: 100%;
  border: 0;
  /* The page draws square edges; the tab rounds them by the look, and the
     page's own colour fills the frame from the first paint. */
  border-radius: min(8px, var(--wp-radius-cap, 999px));
  background: var(--wp-bg);
  color-scheme: dark;
}
:global(html.wp-theme-light) .wp-community-frame { color-scheme: light; }
.wp-community-frame--loading {
  /* Loads behind the spinner; position: absolute keeps it out of the flow. */
  position: absolute;
  visibility: hidden;
}
.wp-community-offline {
  margin: var(--wp-space-6);
  max-width: 640px;
}
.wp-community-offline__lead {
  margin: 0 0 var(--wp-space-3);
  color: var(--wp-text);
  font-size: var(--wp-text-base);
}
.wp-community-offline__detail {
  margin: 0 0 var(--wp-space-4);
  padding: var(--wp-space-3);
  font-family: var(--wp-font-mono);
  font-size: var(--wp-text-xs);
  color: var(--wp-text-dim);
  background: var(--wp-bg-elevated);
  border-radius: min(8px, var(--wp-radius-cap, 999px));
  white-space: pre-wrap;
  word-break: break-word;
}
.wp-community-offline__actions {
  display: flex;
  gap: var(--wp-space-2);
  flex-wrap: wrap;
}
.wp-community-offline__actions .wp-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--wp-space-2);
  text-decoration: none;
}
</style>

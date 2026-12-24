<script setup lang="ts">
/**
 * The mascots over the manager: one see-through layer between the top bar and
 * the bottom of the window, above the page and the assistant, under every
 * dialog, menu and toast. It mounts once in the app shell and stays through
 * page changes; the player finds a mascot a new spot when the card under it
 * goes away.
 */
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useToast } from "@/kit/useToast";
import { chatLive, chatLoading, chatOpen } from "../../composables/aiChatShell";
import { css } from "../../mascots/player/pixel-mascots.mjs";
import { chatPacking, chatWaits, hostState, onMoment, packItems, working, type Moment } from "../../mascots/signals";
import { PANEL_WIDTH, useMascots } from "../../mascots/store";
import { watchPages } from "../../mascots/page-watch";
import MascotPanel from "./MascotPanel.vue";

/** Several saves in a row are one piece of good news. About as often as an assistant finishes an
 *  answer, which is what the player's calm pace was measured with. */
const CALM_MS: Record<Moment, number> = { done: 180_000, failed: 60_000, tool: 0 };

const { store } = useMascots();
const { toasts } = useToast();
const route = useRoute();
const layer = ref<HTMLElement | null>(null);
const top = ref(48);
const offs: (() => void)[] = [];
const last: Record<Moment, number> = { done: -1e9, failed: -1e9, tool: -1e9 };

function moment(kind: Moment): void {
  const t = performance.now();
  if (t - last[kind] < CALM_MS[kind]) return;
  last[kind] = t;
  store.value.world?.onMoment(kind);
}

/** The "update your tab" banner pushes the top bar down. */
function measure(): void {
  const bar = document.querySelector(".wp-topbar");
  top.value = bar ? Math.max(0, Math.round(bar.getBoundingClientRect().bottom)) : 0;
}

onMounted(() => {
  const el = layer.value;
  if (!el) return;
  const style = document.createElement("style");
  style.dataset.wpMascots = "";
  style.textContent = css;
  document.head.append(style);
  measure();
  offs.push(() => style.remove(), store.value.mount(el), onMoment(moment));
  if (route) offs.push(watchPages(() => store.value, route));
  const app = document.querySelector(".wp-app");
  if (app && typeof MutationObserver !== "undefined") {
    const seen = new MutationObserver(measure);
    seen.observe(app, { childList: true });
    offs.push(() => seen.disconnect());
  }
  window.addEventListener("resize", measure);
  offs.push(() => window.removeEventListener("resize", measure));
  let shown = "";
  offs.push(watch(
    () => hostState({
      waits: chatWaits.value, packItems: packItems.value, working: working.value,
      chatLoading: chatLoading.value, live: chatLive.value,
      packing: chatPacking.value, chatOpen: chatOpen.value,
    }),
    (now) => {
      // A streaming answer changes many times a second; the state rarely does.
      const key = JSON.stringify(now);
      if (key === shown) return;
      shown = key;
      store.value.world?.onState(now);
    },
    { immediate: true },
  ));
  offs.push(watch(
    () => toasts.value.filter((x) => x.severity === "error").at(-1)?.id,
    (id) => { if (id) moment("failed"); },
  ));
});

onBeforeUnmount(() => {
  store.value.show(null);
  for (const off of offs.splice(0)) off();
});
</script>

<template>
  <div class="wp-mascots" :style="{ top: `${top}px`, right: store.open ? `min(${PANEL_WIDTH}, 100vw)` : '0' }" data-test="mascot-layer">
    <div ref="layer" />
  </div>
  <MascotPanel />
</template>

<style scoped>
.wp-mascots {
  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: none;
  --pxm-bg: var(--wp-bg-2);
  --pxm-text: var(--wp-text);
  --pxm-text-soft: var(--wp-text-muted);
  --pxm-line: var(--wp-border-strong);
  --pxm-accent: var(--wp-accent-500);
  --pxm-font: var(--wp-font);
}
</style>

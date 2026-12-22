import { onBeforeUnmount, onMounted, watch } from "vue";
import { ASK_KEY, ASK_WINDOW, takeAsk } from "../../extension/ask-assistant";
import { droppedRun } from "../utils/dropped-text";
import { useRoute, useRouter } from "vue-router";
import { ASK_PARAM } from "../router/frame-mode";
import { useAiChatShell } from "./aiChatShell";

/**
 * A question handed over from the canvas help frame (`?ask=`, see
 * `askInManagerUrl`): open the assistant chat with it in the box, ready to
 * send or edit, then drop it from the address so a reload doesn't ask again.
 *
 * The canvas's Ask (`extension/ask-assistant.ts`) hands over a report too: it
 * waits in localStorage for the one tab the canvas opened for it, which
 * attaches it to the box. Words already typed there stay.
 * Called once by `AppLayout`, the shell that has the chat.
 */
export function useAskHandoff(): void {
  const route = useRoute();
  const router = useRouter();
  const chat = useAiChatShell();
  watch(() => route.query[ASK_PARAM], (asked) => {
    if (typeof asked !== "string" || !asked.trim()) return;
    chat.input.value = asked;
    chat.open.value = true;
    const query = { ...route.query };
    delete query[ASK_PARAM];
    void router.replace({ path: route.path, query, hash: route.hash });
  }, { immediate: true });

  function take(): void {
    if (window.name !== ASK_WINDOW) return;
    const ask = takeAsk();
    if (!ask) return;
    chat.dropped.value = droppedRun(ask.name, ask.text);
    if (!chat.input.value.trim()) chat.input.value = ask.message;
    chat.open.value = true;
  }
  function onStorage(ev: StorageEvent): void {
    if (ev.key === ASK_KEY && ev.newValue) take();
  }
  onMounted(() => {
    window.addEventListener("storage", onStorage);
    take();
  });
  onBeforeUnmount(() => window.removeEventListener("storage", onStorage));
}

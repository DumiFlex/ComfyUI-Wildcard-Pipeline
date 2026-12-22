import { defineStore } from "pinia";
import { ref } from "vue";

import { detectManager, MANAGER_ROUTES, type ManagerFlavor } from "../utils/comfy-manager-api";

/**
 * Detects + drives the ComfyUI Manager reboot endpoint: `/manager/reboot`
 * on the legacy custom node, `/v2/manager/reboot` on the Manager built into
 * ComfyUI (see `utils/comfy-manager-api.ts`).
 *
 * Detection: `detectManager` (our server reads the Manager routes off
 * its own router, so an install without a Manager logs no 404s). The
 * result is cached in `canRestart` for the rest of the session.
 *
 * Restart flow:
 *   1. Set `restarting = true`.
 *   2. Fire POST /manager/reboot (the same effective request Manager's
 *      restart button uses). Connection will drop mid-flight — that's
 *      normal; the `catch` swallows it.
 *   3. Wait 2s head start, then poll `/wp/api/database/config` once a
 *      second. First 2xx response means server is back.
 *   4. window.location.reload() — fresh JS bundle + new startup id.
 *
 * If the server doesn't come back within `RESTART_TIMEOUT_MS`, surface
 * `restartError` so the UI can show a "couldn't restart" message and
 * let the user reload manually.
 */
export const useSystemStore = defineStore("system", () => {
  /** null = not yet probed; true/false = result. */
  const canRestart = ref<boolean | null>(null);
  const restarting = ref(false);
  const restartError = ref<string | null>(null);

  /** Which Manager answered the probe; picks the reboot route. */
  let flavor: ManagerFlavor = "v3";

  let probing: Promise<void> | null = null;

  /** Probe once per session; callers that ask while it runs share it (the
   *  layout and the Backups panel both ask on load). */
  function detectRestartCapability(): Promise<void> {
    if (canRestart.value !== null) return Promise.resolve();
    probing ??= (async () => {
      const found = await detectManager();
      if (found) flavor = found;
      canRestart.value = found !== null;
    })();
    return probing;
  }

  const RESTART_HEAD_START_MS = 2000;
  const RESTART_POLL_INTERVAL_MS = 1000;
  const RESTART_TIMEOUT_MS = 60_000;

  async function waitForServerBack(): Promise<boolean> {
    await new Promise<void>((r) => setTimeout(r, RESTART_HEAD_START_MS));
    const deadline = Date.now() + RESTART_TIMEOUT_MS;
    while (Date.now() < deadline) {
      try {
        const resp = await fetch("/wp/api/database/config", { method: "GET" });
        if (resp.ok) return true;
      } catch {
        /* server still down or in transit — keep polling */
      }
      await new Promise<void>((r) => setTimeout(r, RESTART_POLL_INTERVAL_MS));
    }
    return false;
  }

  async function restart(): Promise<void> {
    restarting.value = true;
    restartError.value = null;
    try {
      await fetch(MANAGER_ROUTES[flavor].reboot, { method: "POST" });
    } catch {
      /* expected — connection drops as server shuts down */
    }
    const back = await waitForServerBack();
    if (!back) {
      restarting.value = false;
      restartError.value = "Server did not come back within 60s. Reload manually.";
      return;
    }
    window.location.reload();
  }

  return {
    canRestart,
    restarting,
    restartError,
    detectRestartCapability,
    restart,
  };
});

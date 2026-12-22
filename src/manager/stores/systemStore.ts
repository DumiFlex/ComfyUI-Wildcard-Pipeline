import { defineStore } from "pinia";
import { ref } from "vue";

import { useToast } from "@/kit/useToast";
import {
  detectManager,
  hasRestarted,
  MANAGER_ROUTES,
  managerPost,
  restartRefusal,
  serverIdentity,
  type ManagerFlavor,
  type ServerIdentity,
} from "../utils/comfy-manager-api";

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
 *   2. POST the Manager's reboot route. The connection drops mid-flight
 *      when it restarts (the `catch` swallows that); an error answer means
 *      the Manager refused, and the restart stops there.
 *   3. Wait 2s head start, then poll `/wp/api/database/config` once a
 *      second until a NEW process answers (its startup id changed).
 *   4. window.location.reload() — fresh JS bundle + new startup id.
 *
 * A refusal, or no new process within `RESTART_TIMEOUT_MS`, goes into
 * `restartError` and an error toast.
 */
export const useSystemStore = defineStore("system", () => {
  /** null = not yet probed; true/false = result. */
  const canRestart = ref<boolean | null>(null);
  const restarting = ref(false);
  const restartError = ref<string | null>(null);
  const toast = useToast();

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
  const RESTART_TIMEOUT_MS = 120_000;

  async function waitForNewProcess(before: ServerIdentity | null): Promise<boolean> {
    await new Promise<void>((r) => setTimeout(r, RESTART_HEAD_START_MS));
    const deadline = Date.now() + RESTART_TIMEOUT_MS;
    while (Date.now() < deadline) {
      if (hasRestarted(before, await serverIdentity())) return true;
      await new Promise<void>((r) => setTimeout(r, RESTART_POLL_INTERVAL_MS));
    }
    return false;
  }

  function failRestart(message: string): void {
    restarting.value = false;
    restartError.value = message;
    toast.push({ severity: "error", summary: "ComfyUI didn't restart", detail: message, life: 12_000 });
  }

  async function restart(): Promise<void> {
    restarting.value = true;
    restartError.value = null;
    const before = await serverIdentity();
    try {
      const refusal = await restartRefusal(await managerPost(MANAGER_ROUTES[flavor].reboot));
      if (refusal) {
        failRestart(refusal);
        return;
      }
    } catch {
      /* expected — connection drops as server shuts down */
    }
    if (!(await waitForNewProcess(before))) {
      failRestart("It didn't come back within 2 minutes. Check its console, then reload this page.");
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

/**
 * ComfyUI ships two incompatible Managers, and an install can have either:
 *
 *   - "v3": the legacy ComfyUI-Manager custom node (`custom_nodes/comfyui-manager`).
 *     Routes live under `/manager/*`; installs go to `/manager/queue/install`.
 *   - "v4": the Manager built into ComfyUI (`comfyui_manager` pip package,
 *     `--enable-manager`). Every route moved under `/v2/manager/*` and installs
 *     are queued as tasks on `/v2/manager/queue/task`.
 *   - "v4-legacy": the built-in Manager started with `--enable-manager-legacy-ui`.
 *     Same `/v2` prefix, but installs go through `/v2/manager/queue/batch`.
 *
 * When v4 is active it disables the v3 custom node, so at most one answers.
 */

export type ManagerFlavor = "v3" | "v4" | "v4-legacy";

export interface ManagerRoutes {
  status: string;
  start: string;
  reboot: string;
  version: string;
}

export const MANAGER_ROUTES: Record<ManagerFlavor, ManagerRoutes> = {
  v3: {
    status: "/manager/queue/status",
    start: "/manager/queue/start",
    reboot: "/manager/reboot",
    version: "/manager/version",
  },
  v4: {
    status: "/v2/manager/queue/status",
    start: "/v2/manager/queue/start",
    reboot: "/v2/manager/reboot",
    version: "/v2/manager/version",
  },
  "v4-legacy": {
    status: "/v2/manager/queue/status",
    start: "/v2/manager/queue/start",
    reboot: "/v2/manager/reboot",
    version: "/v2/manager/version",
  },
};

async function isOk(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

/** Which Managers have routes on this server, as our own server reads them
 *  off its router (`GET /wp/api/system/manager`); null when it can't say.
 *  Asking our server first keeps a 404 per missing Manager out of the
 *  browser console on every page. */
async function managersOnServer(): Promise<{ v3: boolean; v4: boolean } | null> {
  try {
    const res = await fetch("/wp/api/system/manager", { method: "GET" });
    if (!res.ok) return null;
    const body = (await res.json()) as { v3?: unknown; v4?: unknown };
    if (typeof body.v3 !== "boolean" || typeof body.v4 !== "boolean") return null;
    return { v3: body.v3, v4: body.v4 };
  } catch {
    return null;
  }
}

/** Which Manager answers on this server, or null when none does. */
export async function detectManager(): Promise<ManagerFlavor | null> {
  const known = await managersOnServer();
  if (known) {
    if (known.v3) return "v3";
    if (!known.v4) return null;
  } else {
    if (await isOk(MANAGER_ROUTES.v3.status)) return "v3";
    if (!(await isOk(MANAGER_ROUTES.v4.status))) return null;
  }
  try {
    const res = await fetch("/v2/manager/is_legacy_manager_ui", { method: "GET" });
    if (res.ok) {
      const body = (await res.json()) as { is_legacy_manager_ui?: boolean };
      if (body.is_legacy_manager_ui === true) return "v4-legacy";
    }
  } catch {
    /* fall through to the default v4 UI */
  }
  return "v4";
}

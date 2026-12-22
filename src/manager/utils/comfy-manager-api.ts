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

/** POST to a Manager route that takes no body. Manager 4.5 / 3.44 and newer
 *  answer 400 unless the request says it is JSON, also when it is empty. */
export function managerPost(url: string): Promise<Response> {
  return fetch(url, { method: "POST", headers: { "Content-Type": "application/json" } });
}

export interface ServerIdentity {
  /** Changes on every ComfyUI start (`X-WP-Startup-Id`). */
  startupId: string;
  /** The pack version the process loaded (`X-WP-Version`). */
  version: string;
}

/** Who is answering `/wp` right now, or null while the server is down. */
export async function serverIdentity(): Promise<ServerIdentity | null> {
  try {
    const res = await fetch("/wp/api/database/config", { method: "GET", cache: "no-store" });
    if (!res.ok) return null;
    return {
      startupId: res.headers.get("X-WP-Startup-Id") ?? "",
      version: res.headers.get("X-WP-Version") ?? "",
    };
  } catch {
    return null;
  }
}

/** Whether `now` is a new ComfyUI process: the old one keeps answering until
 *  it goes down, so an answer alone doesn't mean it restarted. */
export function hasRestarted(before: ServerIdentity | null, now: ServerIdentity | null): boolean {
  return now !== null && (!before?.startupId || now.startupId !== before.startupId);
}

/** What a proxy in front of ComfyUI (the EZi launcher, nginx) answers when the
 *  restart drops the connection. */
const DROPPED_BEHIND_PROXY = [502, 503, 504];

/** Why the Manager refused a restart, or null when it didn't (a restart
 *  drops the connection, so an error answer from the Manager itself means it
 *  never started). */
export async function restartRefusal(res: Response): Promise<string | null> {
  if (res.ok || DROPPED_BEHIND_PROXY.includes(res.status)) return null;
  if (res.status === 403) {
    return "ComfyUI Manager doesn't allow a restart at its current security level.";
  }
  const why = (await res.text().catch(() => "")).trim();
  return `ComfyUI Manager refused the restart (${res.status})${why ? `: ${why}` : "."}`;
}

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

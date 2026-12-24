/**
 * Whether the mascots are on. Apart from the rest so the app shell can ask
 * without loading the player (about 110 KB gzip): that comes once they're on.
 * ComfyUI keeps the switch with the library; the browser's copy is there so
 * nobody has to wait for it.
 */
import { ref } from "vue";
import { api } from "../api/client";
import { isUnsent, markSent, markUnsent } from "./unsent";

const KEY = "wp-mascots.on";

function read(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}
function here(on: boolean): void {
  mascotsOn.value = on;
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* full or blocked: ComfyUI still has it */ }
}

export const mascotsOn = ref(read());

async function send(): Promise<void> {
  const on = mascotsOn.value;
  await api.mascots.put("on", on);
  if (on === mascotsOn.value) markSent("on");
}

export function setMascotsOn(on: boolean): void {
  here(on);
  markUnsent("on");
  // Without ComfyUI it goes out the next time the manager opens.
  send().catch(() => undefined);
}

/** Once per page load: take over what ComfyUI has, or hand it what only this browser knows. */
export async function askMascotsOn(): Promise<void> {
  try {
    const kept = (await api.mascots.get("on")).on;
    if (isUnsent("on") || (!kept && mascotsOn.value)) await send();
    else if (kept) here(kept.value === true);
  } catch { /* ComfyUI is away: this browser's copy counts */ }
}

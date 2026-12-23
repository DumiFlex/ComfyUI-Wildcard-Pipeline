/**
 * Whether the mascots are on. Apart from the rest so the app shell can ask
 * without loading the player (about 110 KB gzip): that comes once they're on.
 */
import { ref } from "vue";

const KEY = "wp-mascots.on";

function read(): boolean {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
}

export const mascotsOn = ref(read());

export function setMascotsOn(on: boolean): void {
  mascotsOn.value = on;
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* full or blocked: on until the page closes */ }
}

/**
 * Keeps the mascots' settings and progress with the library, through
 * `/wp/api/mascots`. The browser's copy is only the quick start, and what
 * counts while ComfyUI is away (`unsent.ts`).
 *
 * Settings: the last change wins. Progress and the pages' easter eggs: every
 * write names the one it was built on; when another tab or browser was faster,
 * the two are put together and it goes out again. The player's `mergeSaves`
 * knows the rules, also that what was started over stays gone. The player
 * decides when progress goes out: 45 s after a change, when the page is hidden
 * or closed, and right away for something bought.
 */
import { ref, watch } from "vue";
import { api } from "../api/client";
import type { MascotStore } from "./player/pixel-mascots.mjs";
import { pageEggs, receivePageEggs } from "./page-eggs";
import { isUnsent, markSent, markUnsent, type MascotKind } from "./unsent";

type Kind = Exclude<MascotKind, "on">;
const KINDS: Kind[] = ["settings", "save", "pages"];
/** Two tabs that keep overtaking each other: the next change tries again. */
const TRIES = 4;

/** Whether ComfyUI has answered. Until then nobody is asked to choose a first mascot they may already have. */
export const asked = ref(false);

function copy(kind: Kind): unknown {
  try { return JSON.parse(localStorage.getItem(`wp-mascots.${kind}`) ?? "null"); } catch { return null; }
}
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Starts right away. Returns what stops it. */
export function keepSaved(store: MascotStore): () => void {
  const revs: Partial<Record<Kind, number>> = {};
  /** Kinds being sent, and whether there is something newer by now. */
  const busy = new Map<Kind, boolean>();
  let taking = false;
  let looking = false;
  let over = false;

  /** What the player handed over last; the browser's copy is newer when another tab changed it. */
  let settings: unknown = null;
  const mine = (kind: Kind): unknown => (kind === "pages" ? pageEggs.value : kind === "save" ? store.save : copy(kind) ?? settings);
  function take(kind: Kind, value: unknown, ours: boolean): void {
    if (value === null || value === undefined) return;
    taking = true;
    if (kind === "pages") receivePageEggs(value, ours);
    else store.receive(kind, value);
    taking = false;
    // The player writes it down with the next change; other tabs hear of it now.
    if (kind === "save") {
      try { localStorage.setItem("wp-mascots.save", JSON.stringify(store.save)); } catch { /* full or blocked */ }
    }
  }

  async function send(kind: Kind): Promise<void> {
    markUnsent(kind);
    if (busy.has(kind)) { busy.set(kind, true); return; }
    busy.set(kind, false);
    try {
      for (let i = 0; i < TRIES && !over; i += 1) {
        busy.set(kind, false);
        const got = await api.mascots.put(kind, mine(kind), kind === "settings" ? undefined : revs[kind] ?? 0);
        revs[kind] = got.rev;
        if (!got.saved) take(kind, got.value, true);
        else if (!busy.get(kind)) {
          markSent(kind);
          return;
        }
      }
    } catch { /* ComfyUI is away: marked, so the next look sends it */ } finally {
      busy.delete(kind);
    }
  }

  /** Fetch what is there, take it over, and send what only this browser has. */
  async function look(): Promise<void> {
    if (looking) return;
    looking = true;
    try {
      const kept = await api.mascots.get();
      if (over) return;
      for (const kind of KINDS) {
        const item = kept[kind];
        // Being sent right now, or sent since we asked: this answer is the older one.
        if (busy.has(kind) || (item && item.rev < (revs[kind] ?? 0))) continue;
        if (item) {
          revs[kind] = item.rev;
          if (kind !== "settings" || !isUnsent(kind)) take(kind, item.value, isUnsent(kind));
        } else delete revs[kind];
        const more = kind === "settings" ? isUnsent(kind) || !item : !same(item?.value, mine(kind));
        if (more && mine(kind)) void send(kind);
      }
    } catch { /* ComfyUI is away: this browser's copy counts */ }
    looking = false;
    asked.value = true;
  }

  store.link({ write: (kind, value) => {
    if (kind === "settings") settings = value;
    void send(kind);
  } });
  const unwatch = watch(pageEggs, () => { if (!taking) void send("pages"); }, { flush: "sync" });
  const back = (): void => { if (document.visibilityState === "visible") void look(); };
  document.addEventListener("visibilitychange", back);
  window.addEventListener("focus", back);
  void look();
  return () => {
    over = true;
    unwatch();
    store.link(null);
    document.removeEventListener("visibilitychange", back);
    window.removeEventListener("focus", back);
  };
}

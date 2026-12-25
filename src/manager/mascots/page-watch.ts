/**
 * Decides when a page's easter egg (`page-eggs.ts`) happens: which page you
 * are on and for how long, and three things you can do on purpose. It only
 * runs while the mascots are on. A new one waits until the last big thing is a
 * while ago; one that was found only comes back when the mascots' own clock
 * says it is time for an easter egg (`player/odds.js`), so the pages never make
 * them livelier. Secrets happen on Never leaves only the ones you set off yourself.
 */
import { watch } from "vue";
import type { RouteLocationNormalizedLoaded } from "vue-router";
import { useHealthStore } from "../stores/healthStore";
import type { MascotStore, Pet } from "./player/pixel-mascots.mjs";
import { foundPageEgg, PAGE_EGGS, pageEggs, type PageEggId } from "./page-eggs";
import { testRuns } from "./signals";

const TICK_MS = 500;
const FASHION = { times: 4, within: 30_000 };

/** `itself`: nobody asked for it, so the next easter egg by itself is a whole pause away. */
export function playPageEgg(store: MascotStore, id: PageEggId, lead?: Pet, itself = false): boolean {
  const egg = PAGE_EGGS.find((e) => e.id === id);
  if (!egg || !store.world) return false;
  const fresh = !pageEggs.value.found.includes(id);
  const plays = store.world.scene(async (stage) => {
    await egg.play(stage);
    foundPageEgg(id);
  }, { ...(lead ? { lead } : {}), ...(fresh ? { name: egg.name } : {}) });
  if (plays) store.world.odds.took("egg", "", !itself);
  return plays;
}

/** Whether enough of it is on the screen to have been read. */
function inView(selector: string): boolean {
  const r = document.querySelector(selector)?.getBoundingClientRect();
  return !!r && r.height > 0 && r.top > 40 && r.top < window.innerHeight - 80;
}

export function watchPages(store: () => MascotStore, route: RouteLocationNormalizedLoaded): () => void {
  const health = useHealthStore();
  const page = (): string => String(route.name ?? "").replace(/^(documentation|community)-.*/, "$1");
  /** The pages with one: how long it takes, and what else has to be true. */
  const PAGES: { id: PageEggId; ms: number; here: () => boolean; always?: boolean }[] = [
    { id: "coffee", ms: 2500, here: () => page() === "settings" && inView("#support") },
    { id: "manual", ms: 45_000, here: () => page() === "documentation" },
    { id: "lost", ms: 2500, here: () => page() === "not-found", always: true },
    { id: "release", ms: 2500, here: () => page() === "whats-new" },
    { id: "spotless", ms: 2500, here: () => page() === "health" && !!health.scan && !health.findings.length },
    { id: "post", ms: 6000, here: () => page() === "community" },
  ];
  const since = new Map<PageEggId, number>();
  const done = new Set<PageEggId>();
  const muted = (id: PageEggId): boolean => pageEggs.value.muted.includes(id);
  const found = (id: PageEggId): boolean => pageEggs.value.found.includes(id);
  const free = (): boolean => !document.hidden && !document.querySelector("[role=dialog][aria-modal=true]");

  const clock = setInterval(() => {
    const t = performance.now();
    for (const p of PAGES) {
      if (!p.here()) {
        since.delete(p.id);
        done.delete(p.id);
        continue;
      }
      if (!since.has(p.id)) since.set(p.id, t);
      if (done.has(p.id) || t - (since.get(p.id) ?? t) < p.ms || !free()) continue;
      const odds = store().world?.odds;
      if (!odds) continue;
      const fresh = !found(p.id);
      if (muted(p.id) || store().settings.surprises === "never" || (!p.always && !fresh && !odds.due("egg"))) {
        done.add(p.id);
      } else if ((p.always || !fresh || odds.t >= odds.quiet) && playPageEgg(store(), p.id, undefined, true)) done.add(p.id);
    }
  }, TICK_MS);

  /** Something done on purpose is answered every time. */
  const ask = (id: PageEggId, lead?: Pet): void => { if (!muted(id)) playPageEgg(store(), id, lead); };

  let runs = 0;
  let changes: number[] = [];
  const offs = [
    watch(() => route.path, () => { runs = 0; }),
    watch(testRuns, () => {
      if (page() !== "test") return;
      runs += 1;
      // Testing is work: once it is found it waits its turn like the others.
      if (runs % 2 === 0 && (!found("again") || store().world?.odds.due("egg"))) ask("again");
    }),
  ];
  const html = document.documentElement;
  const dress = (): string => [html.dataset.wpPalette, html.dataset.wpLook, html.classList.contains("wp-theme-light")].join();
  let wearing = dress();
  const mirror = new MutationObserver(() => {
    if (dress() === wearing) return;
    wearing = dress();
    const t = performance.now();
    changes = [...changes.filter((x) => t - x < FASHION.within), t];
    if (changes.length < FASHION.times) return;
    changes = [];
    ask("fashion");
  });
  mirror.observe(html, { attributes: true, attributeFilter: ["data-wp-palette", "data-wp-look", "class"] });
  const typed = (e: Event): void => {
    const box = e.target;
    if (!(box instanceof HTMLInputElement) || !box.closest(".wp-sidebar__search")) return;
    const text = box.value.trim().toLowerCase();
    const pet = text && store().world?.pets.find((p) => store().nameOf(p.id).toLowerCase() === text || p.id === text);
    if (pet) ask("called", pet);
  };
  document.addEventListener("input", typed);
  /** Off to support the project: fireworks. */
  const thanked = (e: MouseEvent): void => {
    if (e.target instanceof Element && e.target.closest("#support a") && !muted("coffee")) {
      const pet = store().world?.pets[0];
      if (pet) store().world?.together.play("party", pet, true);
    }
  };
  document.addEventListener("click", thanked);
  return () => {
    clearInterval(clock);
    mirror.disconnect();
    document.removeEventListener("input", typed);
    document.removeEventListener("click", thanked);
    for (const off of offs) off();
  };
}

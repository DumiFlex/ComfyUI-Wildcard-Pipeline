/**
 * The manager's mascots: one store for the whole tab, so a page change never
 * restarts them and the panel, the settings and the page always agree. Loads
 * the player, so only import it from a lazy piece (`MascotLayer`,
 * `MascotSettings`, `MascotPanel`).
 *
 * Settings and progress stay in this browser (`wp-mascots.settings`,
 * `wp-mascots.save`).
 */
import { computed, shallowRef, triggerRef, type ComputedRef, type ShallowRef } from "vue";
import {
  createMascots, levelOf, packs, reached,
  type Look, type MascotSettings, type MascotStore, type Pack, type Progress,
} from "./player/pixel-mascots.mjs";
import { chatOpen } from "../composables/aiChatShell";
import { useUiStore } from "../stores/uiStore";
import { say } from "./words";

/** Where they may go, best first. `floor` and `ceiling` are the player's own. */
export const PLACES = [
  { id: "cards", label: "Cards on the page" },
  { id: "floor", label: "Bottom of the window" },
  { id: "chat", label: "The assistant's message box" },
  { id: "ceiling", label: "Under the top bar (only those who can hang)" },
] as const;

/** The drawer's width; the layer ends beside it, so nobody walks behind it. */
export const PANEL_WIDTH = "400px";

const HOLD_MS = 500;
/** Look the page's elements up twice a second, not on every frame. */
function found(selector: string): () => Element[] {
  let at = -HOLD_MS;
  let list: Element[] = [];
  return () => {
    const t = performance.now();
    if (t - at >= HOLD_MS) {
      at = t;
      // A card inside a card is no ledge of its own.
      list = [...document.querySelectorAll(selector)].filter((el) => !el.parentElement?.closest(selector));
    }
    return list;
  };
}

/** The project's own mascot first; the others as their build lists them. */
const line = [...packs].sort((a, b) => Number(b.id === "rollo") - Number(a.id === "rollo"));

function create(): MascotStore {
  const ui = useUiStore();
  return createMascots({
    packs: line,
    key: "wp-mascots",
    places: [
      { id: "cards", elements: found(".wp-content :is(.wp-card, .wp-set-group__panel)") },
      { id: "floor" },
      { id: "chat", elements: found(".wp-ai-chat__foot") },
      { id: "ceiling", hang: true },
    ],
    defaults: {
      pets: line.slice(0, 1).map((p) => p.id),
      places: PLACES.map((p) => p.id),
      // Colours and outfits are a choice here, not a reward; levels stay for those who like them.
      unlocked: true,
    },
    t: say,
    onOpen: () => { chatOpen.value = true; },
    still: () => ui.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches,
    quakes: () => document.querySelector(".wp-content"),
  });
}

let shared: ShallowRef<MascotStore> | null = null;

export interface Mascots {
  /** The player's store. Read it inside a computed or template: it changes in place. */
  store: ShallowRef<MascotStore>;
  settings: ComputedRef<MascotSettings>;
  /** What a mascot has done so far. */
  own: (pack: Pack) => Progress;
  level: (pack: Pack) => number;
  /** Whether a level (or "Everything from the start") opens this look or snack. */
  opened: (thing: Look, pack: Pack) => boolean;
  /** The colour it wears now. */
  coloured: (pack: Pack) => string;
}

export function useMascots(): Mascots {
  if (!shared) {
    const made = shallowRef(create());
    made.value.subscribe(() => triggerRef(made));
    shared = made;
  }
  const store = shared;
  const own = (pack: Pack): Progress => store.value.save.pets[pack.id];
  const level = (pack: Pack): number => levelOf(own(pack).xp);
  const opened = (thing: Look, pack: Pack): boolean => reached(thing, own(pack), store.value.settings);
  return {
    store,
    settings: computed(() => store.value.settings),
    own,
    level,
    opened,
    coloured: (pack) => pack.colours.find((c) => c.id === own(pack).colour && opened(c, pack))?.id ?? pack.colours[0]?.id ?? "",
  };
}

/** Forget the shared store (tests). */
export function resetMascots(): void {
  shared = null;
}

/**
 * The manager's mascots: one store for the whole tab, so a page change never
 * restarts them and the panel, the settings and the page always agree. Loads
 * the player, so only import it from a lazy piece (`MascotLayer`,
 * `MascotSettings`, `MascotPanel`).
 *
 * Settings and progress are kept with the library (`saving.ts`), with a copy
 * in the browser (`wp-mascots.*`) to start from.
 */
import { computed, shallowRef, triggerRef, type ComputedRef, type ShallowRef } from "vue";
import {
  bought, createMascots, createShelf, levelOf, onShow, packs,
  type Look, type MascotSettings, type MascotStore, type Pack, type Progress,
} from "./player/pixel-mascots.mjs";
import { chatOpen } from "../composables/aiChatShell";
import { useUiStore } from "../stores/uiStore";
import type { Kind } from "./shop";
import { keepSaved } from "./saving";
import { say } from "./words";

/** Where they may go, best first. `floor` and `ceiling` are the player's own. */
export const PLACES = [
  { id: "cards", label: "Cards, tables and panels on the page" },
  { id: "floor", label: "Bottom of the window" },
  { id: "chat", label: "The assistant's message box" },
  { id: "messages", label: "Your messages in the chat (Gus flies there)" },
  { id: "ceiling", label: "Under the top bar (only those who can hang)" },
] as const;

/** The drawer's width; the layer ends beside it, so nobody walks behind it. */
export const PANEL_WIDTH = "400px";

/** Everything on a page with an edge to stand on: cards, tables, panels, bars. */
const LEDGES = [
  ".wp-card", ".wp-set-group__panel", ".wp-stat", ".wp-table-wrap", ".wp-page-pager", ".wp-footer-bar",
  ".dashboard__quick", ".wp-health__card", ".wp-disclosure", ".wp-picker-section", ".wp-picker-footer",
  ".wp-export-presets", ".wp-trs", ".wp-doc-starter-cta", ".wp-doc-figure__frame", ".wp-community-ledge",
].join(", ");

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

/** What you wrote to the assistant, as far as it is in view: one scrolled under the box is no ledge. */
const bubbles = found(".wp-ai-chat__user-text");
function messages(): Element[] {
  const view = document.querySelector("#wp-ai-chat-body")?.getBoundingClientRect();
  if (!view) return [];
  return bubbles().filter((el) => {
    const y = el.getBoundingClientRect().top;
    return y > view.top + 24 && y < view.bottom - 24;
  });
}

/** ComfyUI's side of the mascots people add as files (`wp_api/mascot_files.py`). */
const FILES = "/wp/api/mascots/files";

/** The project's own mascot first; the others as their build lists them. */
const line = [...packs].sort((a, b) => Number(b.id === "rollo") - Number(a.id === "rollo"));

function create(): MascotStore {
  const ui = useUiStore();
  return createMascots({
    packs: line,
    key: "wp-mascots",
    places: [
      { id: "cards", elements: found(`.wp-content :is(${LEDGES}), .wp-not-found__card`) },
      { id: "floor" },
      { id: "chat", elements: found(".wp-ai-chat__foot") },
      { id: "messages", high: true, fresh: true, elements: messages },
      { id: "ceiling", hang: true },
    ],
    defaults: {
      pets: line.slice(0, 1).map((p) => p.id),
      places: PLACES.map((p) => p.id),
      sound: true,
    },
    starter: true,
    t: say,
    onOpen: () => { chatOpen.value = true; },
    still: () => ui.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches,
    quakes: () => document.querySelector(".wp-content"),
  });
}

let shared: ShallowRef<MascotStore> | null = null;
let stops: (() => void)[] = [];

export interface Mascots {
  /** The player's store. Read it inside a computed or template: it changes in place. */
  store: ShallowRef<MascotStore>;
  settings: ComputedRef<MascotSettings>;
  /** What a mascot has done so far. */
  own: (pack: Pack) => Progress;
  level: (pack: Pack) => number;
  /** Whether it is theirs: free, bought, a present of the season, or "Everything from the start". */
  opened: (thing: Look, pack: Pack, kind: Kind) => boolean;
  /** What to list: everything but the rewards it hasn't got. */
  shown: <T extends Look>(things: T[], pack: Pack, kind: Kind) => T[];
  /** The colour it wears now. */
  coloured: (pack: Pack) => string;
}

export function useMascots(): Mascots {
  if (!shared) {
    const made = shallowRef(create());
    made.value.subscribe(() => triggerRef(made));
    shared = made;
    stops = [keepSaved(made.value), createShelf({ store: made.value, name: "wp-mascots", url: FILES }).start()];
  }
  const store = shared;
  const own = (pack: Pack): Progress => store.value.save.pets[pack.id];
  const level = (pack: Pack): number => levelOf(own(pack).xp);
  const opened = (thing: Look, pack: Pack, kind: Kind): boolean => bought(kind, thing, own(pack), store.value.settings);
  return {
    store,
    settings: computed(() => store.value.settings),
    own,
    level,
    opened,
    shown: (things, pack, kind) => things.filter((x) => onShow(kind, x, own(pack))),
    coloured: (pack) => pack.colours.find((c) => c.id === own(pack).colour && opened(c, pack, "colours"))?.id ?? pack.colours[0]?.id ?? "",
  };
}

/** Forget the shared store (tests). */
export function resetMascots(): void {
  for (const stop of stops) stop();
  stops = [];
  shared = null;
}

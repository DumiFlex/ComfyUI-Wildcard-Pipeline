/** The parts of the built mascot player (`pixel-mascots.mjs`) the manager uses. */
export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
export interface Look {
  id: string;
  name: string;
  rarity?: Rarity;
  season?: string;
  /** Given for the award with this id (`award`), never for sale. */
  reward?: string;
}
export interface Colour extends Look { swatch: string }
/** `after`: what it does instead of plain eating. `skip`: it is in the mouth already. */
export interface Food extends Look { eat: string; after?: string; skip?: boolean }
export interface Secret { id: string; name: string; hint: string; level?: number; wear?: string[]; on?: string }
export interface SecretState extends Secret { found: boolean; locked: boolean }
export type Metal = "bronze" | "silver" | "gold";
/** `n` of `of`: how far the next step is, or the last one once it is `done`. `metal`: "" until the first. `at`: the day of it, `2026-12-24`, or "". */
export interface AchievementState { id: string; name: string; how: string; got: boolean; done: boolean; metal: Metal | ""; at: string; n: number; of: number }
export type Pixels = (string | null)[];
export interface Picture { w: number; h: number; px: Pixels }

/** Something you can ask it for. */
export interface Act { id: string; name: string; play?: unknown }
/** What goes together: one thing of each kind, or a full costume alone. The first outfit can be in one too. */
export interface Slots { head?: string[]; neck?: string[]; hand?: string[]; full?: string[] }

export interface Pack {
  id: string;
  name: string;
  about: string;
  /** Whose character it is drawn after. */
  basedOn?: { what: string; owner: string };
  /** What some of its tricks come from. */
  inspiredBy?: string;
  W: number;
  H: number;
  feet: { x: number; y: number };
  body: { w: number; h: number; over?: number };
  hang?: { states: Record<string, string[]> };
  anims: Record<string, { name: string; group: string }>;
  states: Record<string, string[]>;
  foods: Food[];
  wear: Look[];
  slots?: Slots;
  /** Its own name for a kind, like the whale's "Face and tail". */
  slotNames?: { [K in keyof Slots]?: string };
  acts?: Act[];
  colours: Colour[];
  secrets: Secret[];
  /** Added as a file. */
  custom?: boolean;
  /** Who made it. */
  by?: string;
  /** The animations its file brings; the rest is played with those. */
  drawn?: string[];
  draw(id: string, frame: number, options: object): Pixels;
  dress(wear: string, colour: string): object;
  total(id: string): number;
  fps(id: string): number;
  /** The frames at the start that take a prop out. */
  intro(id: string): number;
  thing(id: string, frame: number): Picture;
  /** An achievement's medal; the grey one until it is reached. */
  badge(id: string, got: Metal | ""): Picture;
}

export type Size = "small" | "compact" | "medium" | "large" | "huge";
export type Wander = "none" | "little" | "some" | "lots";
export type Side = "auto" | "left" | "middle" | "right";
export type Surprises = "never" | "rarely" | "sometimes" | "often";
export type Quiet = "off" | "calm" | "peek" | "hidden";
export type Ears = "stereo" | "single";
export interface MascotSettings {
  pets: string[];
  places: string[];
  size: Size;
  wander: Wander;
  side: Side;
  things: number;
  tidy: number;
  helpers: number;
  surprises: Surprises;
  sleep: number;
  quiet: Quiet;
  quietTyping: boolean;
  /** They sit down and look at where you write. */
  company: boolean;
  quietFrom: string;
  quietTo: string;
  bubbles: boolean;
  eyes: boolean;
  through: boolean;
  /** The player is silent in quiet mode, while you type and in a background window. */
  sound: boolean;
  /** 0 to MAX_VOLUME. */
  volume: number;
  /** From the side each is on, or the same in both ears. */
  ears: Ears;
  /** The page jumps when something heavy lands. */
  shake: boolean;
  snacks: boolean;
  hunger: boolean;
  season: boolean;
  /** Every outfit, colour and snack from the start, without coins. */
  unlocked: boolean;
  /** Found secrets that no longer play by themselves, as `bruno:flood`. */
  muted: string[];
}

/** What one mascot has done so far. */
export interface Progress {
  name: string;
  xp: number;
  wear: string;
  colour: string;
  snacks: Record<string, number>;
  empty: number;
  n: Record<string, number>;
  days: number;
}

export interface Pet {
  id: string;
  feed(food: string): void;
  fetch(): void;
  trick(): void;
  special(act: string): void;
  secret(id: string): void;
  readonly pack: Pack;
  readonly ground: Ledge;
  /** Its feet, in the layer. */
  readonly x: number;
  readonly y: number;
  /** Half its width, and its height, on screen. */
  readonly half: number;
  readonly high: number;
  dir: number;
  colour: string;
  wears: string;
  /** Something for a guest to do in a scene. */
  play(anim: string, look?: object): Promise<void>;
  loop(anim: string, look?: object): void;
  walk(x: number, kind?: string): Promise<void>;
}

export interface Ledge { key: string; x0: number; x1: number; y: number }
export interface Prop { el: HTMLElement; at(x: number, y: number): void; h: number; away(ms?: number): void }
export interface Guest { pet: Pet; do(fn: (pet: Pet) => Promise<void>, most?: number): Promise<void> }

/** Where a scene plays. Whatever it waits for never comes once it is interrupted, and what it put up goes away by itself. */
export interface Stage {
  readonly pet: Pet;
  readonly open: boolean;
  /** Reduced motion. */
  readonly still: boolean;
  /** The size of one drawn pixel. */
  readonly u: number;
  readonly w: number;
  readonly h: number;
  readonly ground: Ledge;
  _<T>(p: Promise<T>): Promise<T>;
  wait(ms: number): Promise<void>;
  play(anim: string, look?: object): Promise<void>;
  set(anim: string, look?: object): void;
  walk(x: number, kind?: string): Promise<void>;
  say(text: string, ms?: number): void;
  invite(): Guest[];
  /** Everybody side by side, with `free` px kept at the right of the one on stage. */
  gather(guests: Guest[], free?: number): Promise<void>;
  prop(picture: Picture, x: number, y: number, cls?: string): Prop;
  box(x: number, y: number, w: number, h: number, css: string): Prop;
  bit(x: number, y: number, look: {
    color?: string; size?: number; to?: number[][]; ms?: number; delay?: number; text?: string; easing?: string;
  }): void;
  burst(x: number, y: number, colours: string[], n?: number, far?: number, size?: number): void;
  shade(k?: number): void;
  /** Runs on every frame until it says false. */
  tick(fn: (t: number) => boolean): void;
  inside(x: number, room?: number): number;
}

export type State = "idle" | "thinking" | "writing" | "tool" | "subagents" | "compacting" | "waiting";
/** `here`: what waits is open in front of you, so saying it once is enough. */
export interface HostState { state: State; helpers: string[]; waiting: string | null; here?: boolean }

/** What they do with each other. */
export interface Together {
  /** The scenes that fit right now. */
  choices: string[];
  /** All that these mascots can do together, whatever they are doing now. */
  scenes(ids: string[]): string[];
  /** `asked`: somebody wants it now, so whatever they are doing can wait. No `lead`: whoever it suits starts it. */
  play(id: string, lead: Pet | null, asked?: boolean): void;
  /** Whether these mascots have it in them, whatever they are doing now. */
  possible(id: string, ids: string[]): boolean;
  /** Whether it can start this moment, from `lead` or from anybody. */
  ready(id: string, lead?: Pet | null, asked?: boolean): boolean;
  /** What two of them are to each other by now. */
  tie(a: string, b: string): "friends" | "rivals" | "";
  /** Who stands near enough to join in. */
  others(lead: Pet, asked?: boolean): Pet[];
}

export interface MascotWorld {
  together: Together;
  toy: object | null;
  onState(state: HostState): void;
  onMoment(kind: "done" | "failed" | "tool"): void;
  ball(pet?: Pet): void;
  mode(): Quiet;
  pets: Pet[];
  /** The clocks of the big things, in seconds on screen (`player/odds.js`). */
  odds: {
    t: number;
    /** No big thing by itself before this. */
    quiet: number;
    due(id: "egg" | "scene" | "steal"): boolean;
    /** One happens now. `asked`: by hand, so the clock doesn't start again. */
    took(id: "egg" | "scene" | "steal", what: string, asked?: boolean): void;
  };
  /** A scene of the page's own, played by whoever is free. With a `name` it counts as found. False when nobody can. */
  scene(play: (stage: Stage) => Promise<void>, options?: { lead?: Pet; name?: string }): boolean;
}

/** `high`: only those who fly get there alone. `fresh`: added later, so it starts on for everybody. */
export interface Place { id: string; elements?: () => Element[]; hang?: boolean; high?: boolean; fresh?: boolean }

/** `at`: where in the file, like `animations.walk.row`. Anything that is no error only could be better. */
export interface MascotProblem { at: string; text: string; level: string }
/** What a dropped file turned out to be. */
export interface FoundMascot {
  /** Null when an error is among the problems. */
  pack: Pack | null;
  /** What its file says, cleaned. */
  mascot: Record<string, unknown> | null;
  /** The tidy .mascot to keep. */
  file: Uint8Array | null;
  from: "mascot" | "codex" | "aseprite" | "";
  problems: MascotProblem[];
  /** The one it would take the place of. */
  old: Pack | null;
}
/** Where the mascots people add are kept. */
export interface MascotShelf {
  /** Kept, but can't be used. */
  broken: { file: string; problems: MascotProblem[] }[];
  /** The kept ones have been read. */
  ready: boolean;
  /** ComfyUI has them; otherwise only this browser. */
  readonly shared: boolean;
  bytes(id: string): Uint8Array | undefined;
  /** Only looks: a .mascot, its files one by one, a Codex pet, or Aseprite's sheet and JSON. */
  look(files: File[]): Promise<FoundMascot>;
  /** It moves in and stays. Throws when it can't be kept. */
  keep(found: FoundMascot): Promise<void>;
  remove(id: string): Promise<void>;
  /** Take out a broken one. */
  drop(file: string): Promise<void>;
  /** Read what is kept; gives the way to stop. */
  start(): () => void;
}

export interface MascotStore {
  shelf?: MascotShelf;
  /** One from a file, in the place of an older one with its id. `out`: onto the page as well. The shelf does this. */
  add(pack: Pack, out?: boolean): boolean;
  remove(id: string): void;
  packs: Pack[];
  places: Place[];
  open: string | null;
  tab: string;
  /** Something changed that the store can't see: look again. */
  tell(): void;
  world: MascotWorld | null;
  settings: MascotSettings;
  save: { pets: Record<string, Progress> };
  /** Who has moved in. Everybody, with `unlocked`. */
  met: string[];
  /** Somebody (more) may move in now. */
  room: boolean;
  /** The levels there are together, and how many bring the next one. Null when all are here. */
  next: { n: number; of: number } | null;
  /** What somebody new costs right now: 0 when there is room for one, null when all are here. */
  roomPrice: number | null;
  /** One purse for all mascots. */
  coins: number;
  priceOf(thing: Look): number;
  owns(id: string, kind: "wear" | "colours" | "foods", thing: string): boolean;
  /** False when it is theirs already, or there are not enough coins. */
  buy(id: string, kind: "wear" | "colours" | "foods", thing: string): boolean;
  /** Gives every mascot what its pack has as a reward for this, for good. True when that was new. */
  award(id: string): boolean;
  /** Its hello in its own voice, when sound is on. Silent in quiet mode. */
  hello(id: string): void;
  /** Pays by itself when there is no room yet, and says hello. */
  choose(id: string): void;
  mount(layer: HTMLElement): () => void;
  subscribe(fn: () => void): () => void;
  set(change: Partial<MascotSettings>): void;
  reset(): void;
  /** Progress starts over, for one mascot or for all, with nothing on. Settings stay. */
  restart(id?: string): void;
  edit(fn: (save: { pets: Record<string, Progress> }) => void): void;
  pet(id: string): Pet | undefined;
  pack(id: string): Pack | undefined;
  /** What goes together comes joined: `bow+tophat+cane`. */
  wears(pack: Pack): string;
  nameOf(id: string): string;
  show(id: string | null, tab?: string): void;
  wear(id: string, wear: string): void;
  /** One piece on, or off when it has it on; keeps what goes with it. */
  putOn(id: string, piece: string): void;
  isOn(id: string, piece: string): boolean;
  colour(id: string, colour: string): void;
  /** Keep a found secret from playing by itself, or let it again. */
  mute(id: string, secret: string, off?: boolean): void;
  goHome(): void;
  /** A second place to keep things; hand what comes from there to `receive`, which merges it. */
  link(remote: { write(kind: "settings" | "save", value: unknown): void } | null): void;
  receive(kind: "settings" | "save", value: unknown): void;
  /** Write the progress soon, or everything not written yet right now. */
  keep(): void;
  push(): void;
}

export const CHOICES: { size: Size[]; wander: Wander[]; side: Side[]; tidy: number[]; surprises: Surprises[]; sleep: number[]; quiet: Quiet[] };
export const DEFAULTS: MascotSettings;
export const MAX_HELPERS: number;
export const MAX_LEVEL: number;
export const MAX_THINGS: number;
export const MAX_VOLUME: number;
export const css: string;
export const packs: Pack[];
export function createMascots(options: {
  packs: Pack[];
  places: Place[];
  key: string;
  defaults?: Partial<MascotSettings>;
  t: (key: string, vars?: Record<string, string | number>) => string;
  homeSide?: (place: string) => "left" | "middle" | "right";
  /** Begin with one mascot of your choice; the others follow with the levels. */
  starter?: boolean;
  onOpen?: (what: string) => void;
  /** Hold still (the manager's own Reduce motion setting). */
  still?: () => boolean;
  /** What shakes with the `shake` setting. */
  quakes?: () => Element | null;
}): MascotStore;
/** `name`: this browser's own drawer. `url`: where the host keeps the files; the browser does when nothing answers there. */
export function createShelf(options: { store: MascotStore; name: string; url?: string }): MascotShelf;
export function achievementsOf(pack: Pack, own: Progress): AchievementState[];
/** The day of a medal in words. */
export function medalDay(at: string): string;
export function secretsOf(pack: Pack, own: Progress): SecretState[];
/** Whether a look, colour or snack is theirs: free, bought, given by its season, or `unlocked`. */
export function bought(kind: "wear" | "colours" | "foods", thing: Look, own: Progress, settings: MascotSettings): boolean;
/** Whether to list it at all: a reward stays out of sight until they have it. */
export function onShow(kind: "wear" | "colours" | "foods", thing: Look, own: Progress): boolean;
/** "common" as well for what is there from the start; `priceOf` is 0 then. */
export function rarityOf(thing: Look): Rarity;
/** What it wears with one more piece on. */
export function putOn(pack: Pack, now: string, id: string): string;
export function priceOf(thing: Look): number;
/** What is there from the start first, then from common to legendary. */
export function byRarity<T extends Look>(list: T[]): T[];
export const RARITY: Record<Rarity, { price: number; colour: string; ink: string }>;
/** The coin as an image address. */
export const coinIcon: string;
export function levelOf(xp: number): number;
export function progress(xp: number): number;
export function paint(canvas: HTMLCanvasElement, w: number, h: number, px: Pixels): void;
/** After `paint`: keeps the drawn pixels even at a size that doesn't fall on whole screen pixels. `cell` is one of them in CSS px. */
export function sharp(canvas: HTMLCanvasElement, cell: number): void;
/** A drawn frame without what floats loose beside or above it (smoke, a spark), for small pictures. */
export function tidy(pack: Pack, px: Pixels): Pixels;

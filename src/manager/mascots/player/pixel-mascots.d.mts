/** The parts of the built mascot player (`pixel-mascots.mjs`) the manager uses. */
export interface Look { id: string; name: string; level?: number; season?: string }
export interface Colour extends Look { swatch: string }
export interface Food extends Look { eat: string }
export interface Secret { id: string; name: string; hint: string; level?: number; wear?: string[]; on?: string }
export interface SecretState extends Secret { found: boolean; locked: boolean }
export interface AchievementState { id: string; name: string; how: string; got: boolean; n: number; of: number }
export type Pixels = (string | null)[];
export interface Picture { w: number; h: number; px: Pixels }

export interface Pack {
  id: string;
  name: string;
  about: string;
  W: number;
  H: number;
  feet: { x: number; y: number };
  body: { w: number; h: number; over?: number };
  hang?: object;
  anims: Record<string, { name: string; group: string }>;
  states: Record<string, string[]>;
  foods: Food[];
  wear: Look[];
  colours: Colour[];
  secrets: Secret[];
  draw(id: string, frame: number, options: object): Pixels;
  dress(wear: string, colour: string): object;
  total(id: string): number;
  thing(id: string, frame: number): Picture;
}

export type Size = "small" | "medium" | "large" | "huge";
export type Wander = "none" | "little" | "some" | "lots";
export type Side = "auto" | "left" | "middle" | "right";
export type Surprises = "never" | "rarely" | "sometimes" | "often";
export type Quiet = "off" | "calm" | "peek" | "hidden";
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
  quietFrom: string;
  quietTo: string;
  bubbles: boolean;
  eyes: boolean;
  through: boolean;
  snacks: boolean;
  hunger: boolean;
  season: boolean;
  /** Every outfit, colour and snack from the start, without levels. */
  unlocked: boolean;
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
  secret(id: string): void;
}

export type State = "idle" | "thinking" | "writing" | "tool" | "subagents" | "compacting" | "waiting";
export interface HostState { state: State; helpers: string[]; waiting: string | null }

export interface MascotWorld {
  toy: object | null;
  onState(state: HostState): void;
  onMoment(kind: "done" | "failed" | "tool"): void;
  ball(pet?: Pet): void;
  mode(): Quiet;
}

export interface Place { id: string; elements?: () => Element[]; hang?: boolean }

export interface MascotStore {
  packs: Pack[];
  places: Place[];
  open: string | null;
  tab: string;
  world: MascotWorld | null;
  settings: MascotSettings;
  save: { pets: Record<string, Progress> };
  mount(layer: HTMLElement): () => void;
  subscribe(fn: () => void): () => void;
  set(change: Partial<MascotSettings>): void;
  reset(): void;
  edit(fn: (save: { pets: Record<string, Progress> }) => void): void;
  pet(id: string): Pet | undefined;
  pack(id: string): Pack | undefined;
  wears(pack: Pack): string;
  nameOf(id: string): string;
  show(id: string | null, tab?: string): void;
  wear(id: string, wear: string): void;
  colour(id: string, colour: string): void;
  goHome(): void;
}

export const CHOICES: { size: Size[]; wander: Wander[]; side: Side[]; tidy: number[]; surprises: Surprises[]; sleep: number[]; quiet: Quiet[] };
export const DEFAULTS: MascotSettings;
export const MAX_HELPERS: number;
export const MAX_LEVEL: number;
export const MAX_THINGS: number;
export const css: string;
export const packs: Pack[];
export function createMascots(options: {
  packs: Pack[];
  places: Place[];
  key: string;
  defaults?: Partial<MascotSettings>;
  t: (key: string, vars?: Record<string, string | number>) => string;
  homeSide?: (place: string) => "left" | "middle" | "right";
  onOpen?: (what: string) => void;
  /** Hold still (the manager's own Reduce motion setting). */
  still?: () => boolean;
}): MascotStore;
export function achievementsOf(pack: Pack, own: Progress): AchievementState[];
export function secretsOf(pack: Pack, own: Progress): SecretState[];
/** Whether its level, or the `unlocked` setting, opens a look or a snack. */
export function reached(thing: { level?: number }, own: Progress, settings: MascotSettings): boolean;
export function inSeason(thing: Look, settings: MascotSettings, now: Date): boolean;
export function levelOf(xp: number): number;
export function progress(xp: number): number;
export function paint(canvas: HTMLCanvasElement, w: number, h: number, px: Pixels): void;

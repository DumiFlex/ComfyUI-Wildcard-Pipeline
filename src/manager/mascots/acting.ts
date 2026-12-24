/** What the mascot on the panel's stage does and tries on. The panel's pages say so; `MascotStage` plays it. */
import { shallowRef } from "vue";
import type { Pack } from "./player/pixel-mascots.mjs";

export interface Cue { pet: string; anim: string; opts: { item?: string; skip?: boolean; wear?: string } }
/** A new object each time, so the same trick twice in a row plays twice. */
export const cue = shallowRef<Cue | null>(null);

/** `what`: an animation, or a state its pack has some for (tap, party). Nothing happens when it knows neither. */
export function act(pack: Pack, what: string, opts: Cue["opts"] = {}): void {
  const list = pack.states[what] ?? (pack.anims[what] ? [what] : []);
  const anim = list[Math.floor(Math.random() * list.length)];
  if (anim) cue.value = { pet: pack.id, anim, opts };
}

/** Something it doesn't have yet, shown on the stage before you buy it. */
export interface Trying { pet: string; kind: "wear" | "colours"; id: string }
export const trying = shallowRef<Trying | null>(null);

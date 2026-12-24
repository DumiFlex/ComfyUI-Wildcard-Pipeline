/** What the panel says about a thing the mascots can own: its rarity, and when its season gives it away. */
import { RARITY, priceOf, rarityOf, type Look, type Rarity } from "./player/pixel-mascots.mjs";

export type Kind = "wear" | "colours" | "foods";
export interface Tier { id: Rarity; label: string; color: string }

const LABELS: Record<Rarity, string> = {
  common: "Common", uncommon: "Uncommon", rare: "Rare", epic: "Epic", legendary: "Legendary",
};
/** Null for what is there from the start. */
export function tierOf(thing: Look): Tier | null {
  if (!priceOf(thing)) return null;
  const id = rarityOf(thing);
  return { id, label: LABELS[id], color: RARITY[id].colour };
}

const FREE_FROM: Record<string, string> = {
  newyear: "31 December",
  valentine: "7 February",
  spring: "March",
  easter: "two weeks before Easter",
  summer: "June",
  autumn: "September",
  halloween: "15 October",
  christmas: "1 December",
  winter: "December",
};
/** A season's things are a present on the first day you are there in it. */
export function freeFrom(thing: Look): string {
  const when = thing.season && FREE_FROM[thing.season];
  return when ? `Free from ${when}` : "";
}

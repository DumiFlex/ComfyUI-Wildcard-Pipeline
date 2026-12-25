/** Every word the mascots say or show, except the names their packs bring. */
const WORDS = {
  found: "You found a secret: {name}",
  badge: "Achievement: {name}",
  snack: "I got a snack: {name}",
  level: "Level {n}!",
  levelCoins: "Level {n}! Coins for you: {coins}",
  coin: "A coin",
  coinToday: "Your coin for today",
  coinFound: "Look what I found!",
  rewardNew: "A present for you: {what}",
  seasonNew: "New for the season: {what}",
  room: "There is room for one more!",
  needsYou: "The assistant needs you",
  ball: "Ball",
  /** Under the name of a thing, a coin or the ball while the pointer rests on it. */
  ballTip: "Drag it to throw it",
  coinTip: "Click to pick it up",
  thingTip: "Brought by {name}\nClick to use, right-click to remove",
  open: "Open {name}'s panel",
} as const;

/** The player's `t`. A key it asks for that isn't here shows as itself. */
export function say(key: string, vars: Record<string, string | number> = {}): string {
  const text = key in WORDS ? WORDS[key as keyof typeof WORDS] : key;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? ""));
}

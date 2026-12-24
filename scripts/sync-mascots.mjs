#!/usr/bin/env node
/**
 * Bring in a new build of the mascot player.
 *
 *   node scripts/sync-mascots.mjs <path to pixel-mascots/dist/pixel-mascots.mjs>
 *
 * The player and the mascots' drawings live in DumiFlex/pixel-mascots, where
 * the DeepSeek Harness plugin uses them too. The manager carries one built
 * file; never edit it here. A new mascot shows up in Settings › Mascots by
 * itself once it is in that build.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";

const OUT = fileURLToPath(new URL("../src/manager/mascots/player/pixel-mascots.mjs", import.meta.url));
const NEEDED = ["CHOICES", "DEFAULTS", "MAX_HELPERS", "MAX_LEVEL", "MAX_THINGS", "MAX_VOLUME", "RARITY", "achievementsOf", "bought",
  "byRarity", "coinIcon", "createMascots", "createShelf", "css", "levelOf", "onShow", "packs", "paint", "priceOf", "progress", "putOn", "rarityOf", "secretsOf", "sharp"];

const from = process.argv[2];
if (!from) {
  console.error("usage: node scripts/sync-mascots.mjs <path to pixel-mascots.mjs>");
  process.exit(1);
}
const built = await import(pathToFileURL(resolve(from)).href);
const missing = NEEDED.filter((name) => !(name in built));
if (missing.length) {
  console.error(`that build has no ${missing.join(", ")}`);
  process.exit(1);
}
const note = "/* From github.com/DumiFlex/pixel-mascots (scripts/sync-mascots.mjs). Change it there, not here. */\n";
writeFileSync(OUT, note + readFileSync(from, "utf8"));
console.info(`wrote ${built.packs.length} mascots: ${built.packs.map((p) => p.name).join(", ")}`);

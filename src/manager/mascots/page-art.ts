/** The small pixel drawings the page easter eggs bring along (`page-eggs.ts`). One letter is one pixel, a dot is nothing. */
import type { Picture } from "./player/pixel-mascots.mjs";

const COLOURS: Record<string, string> = {
  k: "#2b2536", w: "#ffffff", g: "#c9ccdb", s: "#8b8fa8",
  r: "#ef4a5f", R: "#b92c48", p: "#ffa6b4",
  b: "#8a5a3b", B: "#5e3a28", y: "#ffd45e", Y: "#e0a52e",
  u: "#5b8cff", U: "#355fd0", v: "#a78bfa", V: "#7657d6", e: "#5fd08a", E: "#36a564",
  c: "#34314a", C: "#6f6b96", o: "#f6e7c8", O: "#dcc496",
};

function drawing(rows: string[], swap: Record<string, string> = {}): Picture {
  const w = Math.max(...rows.map((r) => r.length));
  const px = rows.flatMap((r) => [...r.padEnd(w, ".")].map((ch) => (ch === "." ? null : COLOURS[swap[ch] ?? ch])));
  return { w, h: rows.length, px };
}

/** A mug of coffee under a heart-shaped balloon. */
export const COFFEE = drawing([
  "......kkkk...kkkk......",
  "....kkrrrrk.krrrrkk....",
  "...krrpprrrkrrrrrrrk...",
  "..krrpwprrrrrrrrrrrrk..",
  "..krrpprrrrrrrrrrrrrk..",
  "..krrrrrrrrrrrrrrrrRk..",
  "..krrrrrrrrrrrrrrrRRk..",
  "...krrrrrrrrrrrrrRRk...",
  "....krrrrrrrrrrrRRk....",
  ".....krrrrrrrrrRRk.....",
  "......krrrrrrrRRk......",
  ".......krrrrrRRk.......",
  "........krrrRRk........",
  ".........krRRk.........",
  "..........kRk..........",
  "..........kRk..........",
  "...........g...........",
  "...........g...........",
  "...........g...........",
  "..........g.g..........",
  ".........g...g.........",
  "........g.....g........",
  ".......g.......g.......",
  "......kkkkkkkkkkk......",
  ".....kwBbbbbbbbBwk.....",
  ".....kwwwwwwwwwwgkkk...",
  ".....kwwwrrwrrwwgkwwk..",
  ".....kwwrrrrrrrwgk.gk..",
  ".....kwwrrrrrrrwgk.gk..",
  ".....kwwwrrrrrwwgkwgk..",
  ".....kwwwwrrrwwwgkkk...",
  ".....kwwwwwrwwwggk.....",
  "......kggggggggggk.....",
  ".......kkkkkkkkkk......",
]);

const BOOK = [
  ".kkkkkkkkkkkkkkkkkkkk.",
  "kuuuuuuuuuuuuuuuuuuuUk",
  "kuuyyyyuuuuuuuuuuuuuUk",
  "kUUUUUUUUUUUUUUUUUUUUk",
  "kUoooooooooooooooooook",
  "kUOOOOOOOOOOOOOOOOOOk.",
  "kUoooooooooooooooooook",
  ".kkkkkkkkkkkkkkkkkkkk.",
];
export const BOOKS = [
  drawing(BOOK),
  drawing(BOOK, { u: "r", U: "R" }),
  drawing(BOOK, { u: "e", U: "E" }),
  drawing(BOOK, { u: "v", U: "V" }),
];

const WINGS_UP = [
  ".kkk..............kkk.",
  "koookk..........kkoook",
  "kooooookk....kkooooook",
  ".kOooooookkkkooooooOk.",
  "..kkOoooookkoooooOkk..",
  "...uukkOoookkoooOkkuu.",
  ".....uukkOokkoOkkuu...",
  ".......uukkkkkkuu.....",
  ".........uuuuuu.......",
];
const WINGS_DOWN = [
  "........kkkkkk........",
  ".....kkkookkookkk.....",
  "...kkoooookkoooookk...",
  "..koooooookkoooooook..",
  ".koooooOkkuukkOoooook.",
  ".kooOkkuu....uukkOook.",
  "kOkkuu..........uukkOk",
  "kkuu..............uukk",
  ".u..................u.",
];
/** The same books on the wing, two drawings each. */
export const FLYING = ["u", "r", "e", "v"].map((c) => [drawing(WINGS_UP, { u: c }), drawing(WINGS_DOWN, { u: c })]);

export const GIFT = drawing([
  "kkkkkkkkkkkkkkkkkkkkkk",
  "kvvvvvvvvkyyyykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kvvvvvvvvkyyYykvvvvvVk",
  "kVVVVVVVVkYYYYkVVVVVVk",
  ".kkkkkkkkkkkkkkkkkkkk.",
]);
export const LID = drawing([
  "......kkkk....kkkk......",
  ".....kyyyyk..kyyyyk.....",
  ".....kykkyykkyykkyk.....",
  "......kyyyyyyyyyyk......",
  ".kkkkkkkkkyyyykkkkkkkkk.",
  "kvvvvvvvvvkyyyykvvvvvvVk",
  "kvvvvvvvvvkyyYykvvvvvvVk",
  "kVVVVVVVVVkYYYYkVVVVVVVk",
  ".kkkkkkkkkkkkkkkkkkkkkk.",
]);

export const SPONGE = drawing([
  "..kkkkkkkkkkkk..",
  ".kyyyyYyyyyyyYk.",
  "kyYyyyyyyYyyyyYk",
  "kyyyyYyyyyyyyyYk",
  "keeeeeeeeeeeeeEk",
  "kEEEEEEEEEEEEEEk",
  ".kkkkkkkkkkkkkk.",
]);

const CAT = [
  "....................C.C.",
  "C...................CcCc",
  "CC.................Ccccc",
  ".CC................ccycy",
  "..CC...............ccccc",
  "...CCCCCCCCCCCCCCCCcccc.",
  "....cccccccccccccccccc..",
  "....cccccccccccccccccc..",
  "....ccccccccccccccccc...",
  "....cccccccccccccccc....",
];
/** A black cat on its way, four steps. */
export const CATS = [
  [".....cc..cc....cc..cc...", "....cc....cc..cc....cc..", "...cc......cccc......cc.", "...c........cc........c."],
  [".....cc.cc......cc.cc...", ".....cc..cc.....cc..cc..", ".....c....c.....c....c..", "....cc...cc....cc...cc.."],
  ["......ccc.......ccc.....", "......ccc.......ccc.....", "......c.c.......c.c.....", ".....cc.cc.....cc.cc...."],
  [".....cc.cc......cc.cc...", "....cc...cc....cc...cc..", "....c.....c....c.....c..", "....cc....cc...cc....cc."],
].map((legs) => drawing([...CAT, ...legs]));

export const PLANE = drawing([
  "kkkk......................",
  "kwwwkkkk..................",
  ".kwwwwwwkkkk..............",
  "..kwwwwwwwwwkkkk..........",
  "..kgwwwwwwwwwwwwkkkk......",
  "...kgggwwwwwwwwwwwwwkkkk..",
  "...ksssgggggwwwwwwwwwwwwkk",
  "....kssskkkkgggggwwwkkkk..",
  "....ksk....kkkkkkkkk......",
  ".....k....................",
]);
export const LETTER = drawing([
  "kkkkkkkkkkkkkkkkkkkk",
  "kwwwwwwwwwwwwwwwwwgk",
  "kwsssssssssswwwwwwgk",
  "kwwwwwwwwwwwwwwwwwgk",
  "kwsssssssssssssswwgk",
  "kwwwwwwwwwwwwwwwwwgk",
  "kwwwwwrrrwrrrwwwwwgk",
  "kwwwwrrprrrrrrwwwwgk",
  "kwwwwrrrrrrrrrwwwwgk",
  "kwwwwwrrrrrrrwwwwwgk",
  "kwwwwwwrrrrrwwwwwwgk",
  "kwwwwwwwrrrwwwwwwwgk",
  "kwwwwwwwwrwwwwwwwwgk",
  "kggggggggggggggggggk",
  "kkkkkkkkkkkkkkkkkkkk",
]);

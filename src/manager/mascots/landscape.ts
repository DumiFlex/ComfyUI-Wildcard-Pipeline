/**
 * The scenery of the mascots' stage: hills, trees and ground in the season's
 * colours, by day or by night. The same drawing as in the DSH plugin
 * (pixel-mascots, `plugin/src/stage.js`).
 */
type Season = "winter" | "spring" | "summer" | "autumn";
interface Colours { far: string; near: string; tree: string; cap: string; top: string; low: string; dots: string }

/** One drawn pixel of the landscape, in px. */
const DOT = 3;
/** How high the ground is, in those. */
const GROUND = 12;
/** Where the feet stand, in px from the bottom. */
export const GROUND_PX = 24;

const LAND: Record<Season, Colours> = {
  winter: { far: "#a5d0e4", near: "#7fb8a4", tree: "#3f7f63", cap: "#ffffff", top: "#ffffff", low: "#dcebf5", dots: "#c5dcec" },
  spring: { far: "#a9d6cf", near: "#86c48a", tree: "#4d9a5c", cap: "#f6b9cf", top: "#a4d67a", low: "#8cc466", dots: "#fdf0f5" },
  summer: { far: "#9fd0c9", near: "#6fb36f", tree: "#3c8a4c", cap: "#5aa85c", top: "#93cb62", low: "#7bb851", dots: "#ffe27a" },
  autumn: { far: "#d9c3a8", near: "#c99a5e", tree: "#b4602f", cap: "#e08a3a", top: "#d8b36a", low: "#c79c54", dots: "#b4602f" },
};
const NIGHT: Record<Season, Colours> = {
  winter: { far: "#2e2856", near: "#251f47", tree: "#173336", cap: "#e4e8ff", top: "#c9d0f2", low: "#aab3df", dots: "#e4e8ff" },
  spring: { far: "#2e2856", near: "#24303f", tree: "#1d4038", cap: "#8d6a94", top: "#3f6a4c", low: "#345a42", dots: "#b9a3cc" },
  summer: { far: "#2e2856", near: "#213245", tree: "#173a34", cap: "#255244", top: "#386447", low: "#2e553d", dots: "#d9cf7a" },
  autumn: { far: "#35284f", near: "#3b2a3f", tree: "#58301f", cap: "#8a5230", top: "#6b5237", low: "#5a442f", dots: "#a5683a" },
};

const SEASONS: Season[] = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
const seasonOf = (d: Date): Season => SEASONS[d.getMonth()] ?? "summer";

export function landscape(canvas: HTMLCanvasElement, dark: boolean, now = new Date()): void {
  const w = (canvas.width = Math.ceil(canvas.clientWidth / DOT) || 1),
    hi = (canvas.height = Math.ceil(canvas.clientHeight / DOT) || 1),
    c = (dark ? NIGHT : LAND)[seasonOf(now)],
    base = hi - GROUND,
    x = canvas.getContext("2d");
  if (!x) return;
  const box = (colour: string, a: number, b: number, wide: number, tall: number): void => {
    x.fillStyle = colour;
    x.fillRect(Math.round(a), Math.round(b), wide, tall);
  };
  const sky = dark ? ["#1d1a3a", "#251f49", "#2f2858", "#3b3263"] : ["#8ec5ec", "#a3d0ef", "#b9dcf3", "#cfe8f7"];
  sky.forEach((s, i) => box(s, 0, (base * i) / sky.length, w, hi));
  if (dark) {
    for (let i = 0; i < w / 4; i++) box(i % 5 ? "#8d86c9" : "#ffffff", (i * 37) % w, (i * 23) % (base * 0.66), 1, 1);
    const mx = Math.round(w * 0.7);
    for (let j = -5; j <= 5; j++)
      for (let i = -5; i <= 5; i++)
        if (i * i + j * j < 30 && (i - 3) ** 2 + (j + 2) ** 2 > 20) box("#ffe9b0", mx + i, 19 + j, 1, 1);
  } else
    for (const [a, b] of [
      [0.39, 12],
      [0.1, 27],
      [0.8, 24],
    ]) {
      box("#ffffff", w * a, b, 16, 4);
      box("#ffffff", w * a + 4, b - 3, 8, 3);
    }
  const hill = (colour: string, up: number, high: number, long: number, off: number): void => {
    for (let i = 0; i < w; i++) {
      const y = Math.round(base - up - high * (0.5 + 0.5 * Math.sin((i + off) / long)) - 2 * Math.sin((i + off) / 5));
      box(colour, i, y, 1, hi - y);
    }
  };
  hill(c.far, 9, 8, 17, 4);
  hill(c.near, 2, 7, 11, 60);
  for (const [a, b] of [
    [14, 8],
    [24, 11],
    [w - 16, 9],
  ]) {
    for (let i = 0; i < 9; i++) box(c.tree, a - (i >> 1), base - b + i, 1 + 2 * (i >> 1), 1);
    box(c.cap, a - 1, base - b + 2, 3, 1);
    box(c.cap, a - 3, base - b + 6, 7, 1);
  }
  box(c.top, 0, base, w, GROUND);
  box(c.low, 0, base + 5, w, GROUND);
  for (let i = 0; i < w / 5; i++) box(c.dots, (i * 29) % w, base + 2 + (i % 9), seasonOf(now) === "winter" ? 2 : 1, 1);
}

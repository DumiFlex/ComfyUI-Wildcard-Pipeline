/**
 * Easter eggs that belong to a page of the manager, not to one mascot:
 * whoever is free plays them, and one found is found for all of them. So no
 * mascot has more secrets than another, and other apps with the same player
 * don't see them.
 *
 * `page-watch.ts` decides when one happens; this file is what they are.
 * Distances are screen pixels, `s.u` is the size of one drawn pixel. Nothing
 * pops up or vanishes: a prop flies, walks or falls in, and leaves the same way.
 */
import { shallowRef } from "vue";
import { paint, type Look, type Pet, type Picture, type Prop, type Stage } from "./player/pixel-mascots.mjs";
import { BOOKS, CATS, COFFEE, FLYING, GIFT, LETTER, LID, PLANE, SPONGE } from "./page-art";

export type PageEggId = "coffee" | "manual" | "lost" | "release" | "spotless" | "again" | "post" | "fashion" | "called";
export interface PageEgg {
  id: PageEggId;
  name: string;
  hint: string;
  /** What to know once it is found. */
  about: string;
  play(s: Stage): Promise<void>;
}

const PARTY = ["#ff5d73", "#ffd45e", "#5fd08a", "#5b8cff", "#a78bfa"];
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const soft = (t: number): number => t * t * (3 - 2 * t);
const hill = (t: number): number => 4 * t * (1 - t);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** One of a mascot's own ways to do something; every pack has these states. */
function way(pet: Pet, state: string): string {
  return pick(pet.pack.states[state] ?? pet.pack.states.idle);
}
/** fn gets 0 to 1. With less motion it goes straight to the end. */
function over(s: Stage, ms: number, fn: (t: number) => void): Promise<void> {
  if (s.still) { fn(1); return s.wait(0); }
  return s._(new Promise((ok) => {
    const from = performance.now();
    s.tick((now) => {
      const t = Math.min(1, Math.max(0, (now - from) / ms));
      fn(t);
      if (t < 1) return true;
      ok();
      return false;
    });
  }));
}
interface Sprite {
  /** x, y is its middle at the bottom. */
  to(x: number, y: number, look?: { turn?: number; flip?: boolean; tall?: number }): void;
  draw(picture: Picture): void;
  h: number;
  w: number;
  away(): void;
}
function sprite(s: Stage, picture: Picture, x: number, y: number, cls = ""): Sprite {
  const prop: Prop = s.prop(picture, x, y, cls);
  const w = picture.w * s.u;
  const h = picture.h * s.u;
  let shown = picture;
  prop.el.style.transformOrigin = "50% 100%";
  return {
    w, h,
    to(a, b, { turn = 0, flip = false, tall = 1 } = {}) {
      prop.el.style.transform = `translate(${Math.round(a - w / 2)}px,${Math.round(b - shown.h * s.u)}px) rotate(${turn}rad) scale(${flip ? -1 : 1},${tall})`;
    },
    draw(next) {
      if (next === shown) return;
      shown = next;
      prop.el.style.width = `${next.w * s.u}px`;
      paint(prop.el as HTMLCanvasElement, next.w, next.h, next.px);
    },
    away: () => prop.away(0),
  };
}
/** Runs once when the scene is over, however it ended. */
function atEnd(s: Stage, fn: () => void): void {
  const look = setInterval(() => {
    if (s.open) return;
    clearInterval(look);
    fn();
  }, 120);
}
function face(pet: Pet, x: number): void {
  if (Math.abs(x - pet.x) > 6) pet.dir = x < pet.x ? -1 : 1;
}
/** Look that way and wait for what comes. */
function watch(s: Stage, x: number, state = "idle"): void {
  face(s.pet, x);
  s.set(way(s.pet, state));
}
function dust(s: Stage, x: number, y: number): void {
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      s.bit(x + d * 6 * s.u, y - s.u, { color: "#c9ccdb", size: 2 * s.u, to: [[d * (10 + i * 7) * s.u, -(2 + i * 2) * s.u, 0]], ms: 420 + i * 80, easing: "ease-out" });
    }
  }
}
function confetti(s: Stage, x: number, y: number, n = 34): void {
  s.burst(x, y, PARTY, n, 110 * s.u, Math.max(3, Math.round(2.4 * s.u)));
}

/** Somebody looked at the donate page: coffee for everybody, on the house. */
async function coffee(s: Stage): Promise<void> {
  const { u, pet } = s;
  const guests = s.still ? [] : s.invite();
  await s.gather(guests, 34 * u);
  const y = s.ground.y;
  const x = s.inside(pet.x + pet.half + 20 * u, 14 * u);
  watch(s, x);
  const cup = sprite(s, COFFEE, x, -10);
  const top = -10;
  await over(s, 3200, (t) => {
    const k = 1 - (1 - t) ** 2;
    cup.to(x + Math.sin(t * 9) * 10 * u * (1 - t), mix(top, y, k), { turn: Math.sin(t * 9 + 1) * 0.12 * (1 - t) });
  });
  for (let i = 0; i < 6; i += 1) {
    s.bit(x - 4 * u, y - 13 * u, { color: "#ffffffaa", size: 2 * u, to: [[(i % 2 ? 3 : -3) * u, -10 * u, 0.7], [(i % 2 ? -2 : 4) * u, -22 * u, 0]], ms: 1500, delay: i * 420 });
  }
  s.say("Coffee! That is what we run on.");
  const thanks = guests.map((g, i) => g.do(async (q) => {
    face(q, x);
    await new Promise((ok) => setTimeout(ok, i * 180));
    await q.play(way(q, "thanks"));
    q.loop(way(q, "idle"));
  }));
  await s.play(way(pet, "thanks"));
  await s._(Promise.all(thanks));
  for (let i = 0; i < 5; i += 1) {
    s.bit(x + (i - 2) * 6 * u, y - 24 * u, { text: "♥", color: "#ef4a5f", size: 9 * u, to: [[(i - 2) * 7 * u, -30 * u, 0]], ms: 1300, delay: i * 90, easing: "ease-out" });
  }
  watch(s, x);
  await over(s, 2600, (t) => {
    cup.to(x + Math.sin(t * 7) * 8 * u * t, mix(y, top, t * t), { turn: Math.sin(t * 7) * 0.1 });
  });
  cup.away();
}

/** Long enough in the documentation: the books come to you, and leave on their own wings. */
async function manual(s: Stage): Promise<void> {
  const { u, pet } = s;
  const y = s.ground.y;
  const side = pet.x + pet.half + 34 * u > s.ground.x1 ? -1 : 1;
  const x = pet.x + side * (pet.half + 14 * u);
  watch(s, x, "thinking");
  const pile = BOOKS.map((b) => ({ book: sprite(s, b, x, -20), x, y }));
  const step = pile[0].book.h - u;
  const fall = (i: number, tx: number, ty: number, ms: number): Promise<void> => {
    pile[i].x = tx;
    pile[i].y = ty;
    return over(s, ms, (t) => pile[i].book.to(tx, mix(-20, ty, t * t), { turn: (1 - t) * 0.5 }));
  };
  for (let i = 0; i < 3; i += 1) {
    await fall(i, x + (i - 1) * 1.5 * u, y - i * step, 620);
    dust(s, x, y - i * step);
    await s.wait(260);
  }
  s.say("Is that all of it?", 1600);
  await s.wait(900);
  // The last one misses the pile.
  await fall(3, pet.x, y - pet.high, 480);
  const down = s.play(way(pet, "faint"));
  dust(s, pet.x, y - pet.high);
  const last = pile[3];
  const x1 = x + 1.5 * u;
  const y1 = y - 3 * step;
  const from = { x: last.x, y: last.y };
  await over(s, 620, (t) => last.book.to(mix(from.x, x1, t), mix(from.y, y1, t) - hill(t) * 26 * u, { turn: side * t * Math.PI * 2 }));
  last.x = x1;
  last.y = y1;
  dust(s, x1, y1);
  await s._(down);
  await s.play(way(pet, "revive"));
  watch(s, x);
  s.say("So that is heavy reading.");
  // Open, two beats to rise, and off to the side one after another.
  const off = [...pile].reverse().map((p, n) => {
    const wings = FLYING[pile.length - 1 - n];
    return s.wait(500 + n * 420).then(() => over(s, 2300, (t) => {
      p.book.draw(wings[Math.floor(t * 18) % 2]);
      const far = side > 0 ? s.w + 40 - p.x : -40 - p.x;
      p.book.to(p.x + far * t * t, p.y - Math.sin(t * Math.PI * 0.6) * (70 + n * 16) * u + Math.sin(t * 36) * 2 * u, { turn: -side * 0.15 * t });
    }));
  });
  await s._(Promise.all(off));
}

/** The 0 of a 404 rolls away, and somebody has to get it back. */
async function lost(s: Stage): Promise<void> {
  const { u, pet } = s;
  if (s.still) { await s.play(way(pet, "failed")); return; }
  const zero = document.querySelector<HTMLElement>("[data-mascot-zero]");
  const base = document.querySelector(".wp-mascots")?.getBoundingClientRect();
  const look = zero && getComputedStyle(zero);
  const box = zero?.getBoundingClientRect();
  // Seen again on another page it has no home there: it comes from above and goes back up.
  const r = { width: box?.width ?? 38, height: box?.height ?? 64 };
  const home = box && base ? { x: box.x - base.x, y: box.y - base.y } : { x: s.inside(pet.x + (pet.x > s.w / 2 ? -80 : 80) * u, 20 * u), y: -90 };
  const ball = s.box(home.x, home.y, r.width, r.height, `font:${look?.font ?? "700 64px/1 ui-monospace,monospace"};color:${look?.color ?? "var(--pxm-accent)"};line-height:${r.height}px;text-align:center;`);
  ball.el.textContent = "0";
  if (zero) {
    zero.style.visibility = "hidden";
    atEnd(s, () => { zero.style.visibility = ""; });
  }
  let turn = 0;
  // The digit's own ink is about seven tenths of its line.
  const low = r.height * 0.87;
  const put = (x: number, y: number): void => {
    ball.el.style.transformOrigin = "50% 52%";
    ball.el.style.transform = `translate(${x - r.width / 2}px,${y - low}px) rotate(${turn}rad)`;
  };
  const g = s.ground;
  const start = { x: home.x + r.width / 2, y: home.y + low };
  const away = pet.x > start.x ? 1 : -1;
  const near = s.inside(start.x + away * 20 * u, 20 * u);
  const end = away > 0 ? g.x1 - r.width / 2 : g.x0 + r.width / 2;
  watch(s, start.x);
  await over(s, 700, (t) => { turn = Math.sin(t * 18) * 0.12; put(start.x, start.y); });
  await over(s, 780, (t) => { turn = away * t * 2.4; put(mix(start.x, near, t), mix(start.y, g.y, t * t) - hill(t) * 60 * u); });
  dust(s, near, g.y);
  s.say("Hey! We need that!", 1800);
  const roll = over(s, 1500, (t) => { const k = 1 - (1 - t) ** 2; turn = away * (2.4 + k * 9); put(mix(near, end, k), g.y); });
  const back = -away;
  await s.walk(end + back * (pet.half + r.width / 2), "run");
  await roll;
  face(pet, end);
  await s.play(way(pet, "kick"));
  const spin = turn;
  const full = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
  const flight = over(s, 1100, (t) => { turn = mix(spin, full, t); put(mix(end, start.x, t), mix(g.y, start.y, t) - hill(t) * 90 * u); });
  watch(s, start.x);
  await flight;
  if (zero) {
    zero.style.visibility = "";
    dust(s, start.x, start.y);
  }
  ball.away(0);
  await s.play(way(pet, "done"));
  s.say(zero ? "Got the 0 back. The page is still missing." : "Got it!");
}

/** What's new gets a proper opening. */
async function release(s: Stage): Promise<void> {
  const { u, pet } = s;
  const guests = s.still ? [] : s.invite();
  await s.gather(guests, 40 * u);
  const y = s.ground.y;
  const x = s.inside(pet.x + pet.half + 22 * u, 14 * u);
  watch(s, x);
  const box = sprite(s, GIFT, x, -10);
  const lid = sprite(s, LID, x, -10);
  const seat = box.h - 2 * u;
  await over(s, 700, (t) => { const b = mix(-10, y, t * t); box.to(x, b); lid.to(x, b - seat); });
  dust(s, x, y);
  for (let i = 0; i < 3; i += 1) {
    await over(s, 420, (t) => {
      const turn = Math.sin(t * Math.PI * 4) * (0.05 + i * 0.03);
      box.to(x, y, { turn });
      lid.to(x + turn * seat, y - seat - hill(t) * (1 + i) * u, { turn });
    });
    await s.wait(200);
  }
  const version = document.querySelector("[data-mascot-version]")?.textContent?.trim() || "New!";
  confetti(s, x, y - box.h, 46);
  s.bit(x, y - box.h, { text: version, color: "#ffd45e", size: 15 * u, to: [[0, -46 * u, 1], [0, -52 * u, 1], [0, -62 * u, 0]], ms: 3200, easing: "ease-out" });
  const land = x + 19 * u;
  const up = over(s, 1000, (t) => lid.to(mix(x, land, t), mix(y - seat, y, t) - hill(t) * 74 * u, { turn: t * Math.PI * 2 }));
  const fun = guests.map((g) => g.do(async (q) => { await q.play(way(q, "party")); q.loop(way(q, "idle")); }));
  await s.play(way(pet, "party"));
  await s._(Promise.all([up, ...fun]));
  // The lid hops back on, and the present hops off to the side.
  await over(s, 520, (t) => lid.to(mix(land, x, t), mix(y, y - seat, t) - hill(t) * 24 * u));
  watch(s, s.w);
  const hops = Math.max(3, Math.round((s.w + 40 - x) / (60 * u)));
  await over(s, hops * 330, (t) => {
    const h = t * hops;
    const b = y - hill(h % 1) * 14 * u;
    const at = mix(x, s.w + 40, t);
    const turn = Math.sin(h * Math.PI * 2) * 0.06;
    box.to(at, b, { turn });
    lid.to(at + turn * seat, b - seat, { turn });
  });
  box.away();
  lid.away();
}

/** Nothing left to fix in Library health: one last wipe. */
async function spotless(s: Stage): Promise<void> {
  const { u, pet } = s;
  const g = s.ground;
  const right = g.x1 - pet.x > pet.x - g.x0;
  const d = right ? 1 : -1;
  const end = s.inside(pet.x + d * 170 * u, pet.half + 20 * u);
  const front = pet.half + 5 * u;
  face(pet, end);
  // Out from behind its back, and always in front of it from then on.
  const sponge = sprite(s, SPONGE, pet.x, g.y, "pxm-back");
  await over(s, 500, (t) => sponge.to(pet.x + d * front * soft(t), g.y));
  let last = performance.now();
  let going = true;
  s.tick((now) => {
    sponge.to(pet.x + d * front + Math.sin(now / 70) * 1.5 * u, g.y);
    if (now - last > 90 && going) {
      last = now;
      const x = pet.x + d * front;
      s.bit(x - d * 8 * u, g.y - 2 * u, { color: "#e9f6ff", size: (2 + Math.random() * 2) * u, to: [[-d * 6 * u, -3 * u, 0.9], [-d * 9 * u, -u, 0]], ms: 900 });
      if (Math.random() < 0.55) bubble(s, x + (Math.random() - 0.5) * 20 * u, g.y - 6 * u);
    }
    return going;
  });
  await s.walk(end);
  going = false;
  const x0 = pet.x + d * front;
  await over(s, 450, (t) => sponge.to(mix(x0, pet.x, soft(t)), g.y));
  sponge.away();
  for (let i = 0; i < 9; i += 1) {
    s.bit(mix(g.x0, g.x1, (i + 0.5) / 9), g.y - (6 + (i % 3) * 9) * u, { text: "✦", color: "#fff3b0", size: (8 + (i % 3) * 3) * u, to: [[0, -3 * u, 1], [0, -6 * u, 0]], ms: 900, delay: i * 110 });
  }
  s.say("Not one crumb. I checked twice.");
  await s.play(way(pet, "done"));
}
function bubble(s: Stage, x: number, y: number): void {
  if (s.still) return;
  const size = Math.round((4 + Math.random() * 8) * s.u);
  const b = s.box(x, y, size, size, "border:1.5px solid #bfe6ffcc;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff 0 12%,#bfe6ff33 14% 100%)");
  const high = (60 + Math.random() * 110) * s.u;
  const wave = Math.random() * 6;
  void over(s, 2200 + Math.random() * 1200, (t) => b.at(x + Math.sin(t * 7 + wave) * 6 * s.u, y - high * t)).then(() => {
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.bit(x + Math.sin(7 + wave) * 6 * s.u + size / 2, y - high + size / 2, { color: "#bfe6ff", size: 2 * s.u, to: [[a * 6 * s.u, c * 6 * s.u, 0]], ms: 260 });
    b.away(0);
  });
}

/** The same test twice: a black cat went past us, and then another that looked just like it. */
async function again(s: Stage): Promise<void> {
  const { u, pet } = s;
  const floor = s.h;
  const cat = sprite(s, CATS[0], -40, floor);
  const cross = (): Promise<void> => over(s, 3600, (t) => {
    const x = mix(-40, s.w + 40, t);
    const step = Math.floor((x / u) / 5);
    cat.draw(CATS[((step % CATS.length) + CATS.length) % CATS.length]);
    cat.to(x, floor);
    if (Math.abs(x - pet.x) > 12) {
      const d = x < pet.x ? -1 : 1;
      if (d !== pet.dir) { pet.dir = d; s.set(way(pet, "idle")); }
    }
  });
  watch(s, 0);
  await cross();
  await s.wait(700);
  await cross();
  cat.away();
  s.shade(0.45);
  const signs = "01$@{}|=アカサタナハ";
  const columns = Math.min(46, Math.floor(s.w / (16 * u)));
  for (let i = 0; i < columns; i += 1) {
    const x = ((i + 0.5) / columns) * s.w;
    const at = Math.random() * 900;
    for (let k = 0; k < 6; k += 1) {
      s.bit(x, -20 - k * 12 * u, { text: pick([...signs]), color: k ? "#38c172" : "#d9ffe6", size: 10 * u, to: [[0, s.h * 0.6, 1 - k * 0.13], [0, s.h + 90 * u, 0]], ms: 1900, delay: at });
    }
  }
  s.say("Same test, same cat. Déjà vu.");
  await s.play(way(pet, "scared"));
  watch(s, pet.x);
  await s.wait(1500);
  s.shade(0);
  await s.wait(600);
}

/** Post from the community, by paper plane. */
async function post(s: Stage): Promise<void> {
  const { u, pet } = s;
  const y = s.ground.y;
  const d = pet.x > s.w / 2 ? 1 : -1; // the way it flies
  const x = s.inside(pet.x - d * (pet.half + 16 * u), 12 * u);
  const from = d > 0 ? -40 : s.w + 40;
  const plane = sprite(s, PLANE, from, 60);
  watch(s, from);
  const high = Math.max(60, y * 0.3);
  const middle = (from + x) / 2;
  const ring = 34 * u;
  await over(s, 1300, (t) => plane.to(mix(from, middle, t), high + Math.sin(t * 5) * 6 * u, { flip: d < 0, turn: d * Math.sin(t * 5) * 0.1 }));
  const at = high + Math.sin(5) * 6 * u;
  await over(s, 1000, (t) => {
    const a = t * Math.PI * 2;
    plane.to(middle + d * Math.sin(a) * ring, at - (1 - Math.cos(a)) * ring, { flip: d < 0, turn: -d * a });
  });
  await over(s, 1300, (t) => {
    plane.to(mix(middle, x, soft(t)), mix(at, y, t * t), { flip: d < 0, turn: d * 0.35 * hill(t) });
  });
  dust(s, x, y);
  watch(s, x);
  await s.wait(350);
  await over(s, 220, (t) => plane.to(x, y, { flip: d < 0, tall: 1 - 0.85 * t }));
  plane.draw(LETTER);
  await over(s, 320, (t) => plane.to(x, y, { tall: 0.15 + 0.85 * soft(t) }));
  s.say("Post! Somebody shares something nice.");
  for (let i = 0; i < 4; i += 1) {
    s.bit(x, y - 12 * u, { text: "♥", color: "#ef4a5f", size: 8 * u, to: [[(i - 1.5) * 12 * u, -30 * u, 0]], ms: 1200, delay: i * 120, easing: "ease-out" });
  }
  await s.play(way(pet, "thanks"));
  watch(s, x);
  await over(s, 240, (t) => plane.to(x, y, { tall: 1 - 0.85 * t }));
  plane.draw(PLANE);
  await over(s, 220, (t) => plane.to(x, y, { flip: d > 0, tall: 0.15 + 0.85 * t }));
  await over(s, 1700, (t) => plane.to(mix(x, from, t * t), y - Math.sin(t * Math.PI * 0.5) * y * 0.7, { flip: d > 0, turn: d * 0.3 * (1 - t) }));
  plane.away();
}

/** Theme after theme: it tries to keep up. */
async function fashion(s: Stage): Promise<void> {
  const { u, pet } = s;
  const { pack } = pet;
  const now = pet.colour;
  const others = pack.colours.map((c: Look) => c.id).filter((id) => id !== now);
  const idle = way(pet, "idle");
  s.say("Wait, I can match that!", 1500);
  await s.wait(900);
  for (const id of [...others.slice(0, 5), now]) {
    s.burst(pet.x, pet.y - pet.high / 2, [pack.colours.find((c) => c.id === id)?.swatch ?? "#fff", "#fff"], 12, 46 * u, 2 * u);
    s.set(idle, pack.dress(pet.wears, id));
    await s.wait(520);
  }
  await s.play(way(pet, "failed"));
  s.say("Pick one. Please.");
}

/** Typed its name: here it comes. */
async function called(s: Stage): Promise<void> {
  const { pet } = s;
  await s.play(way(pet, "leap"));
  s.say("You called?");
  await s.play(way(pet, "hello"));
}

export const PAGE_EGGS: PageEgg[] = [
  { id: "coffee", name: "On the house", hint: "Where the project says how to support it", about: "Coffee for everybody who looks at the support page", play: coffee },
  { id: "manual", name: "Heavy reading", hint: "Take your time with the documentation", about: "The documentation, all of it", play: manual },
  { id: "lost", name: "Lost and found", hint: "Get lost", about: "Every 404 needs its 0", play: lost },
  { id: "release", name: "Unboxing", hint: "See what is new", about: "A new version deserves a present", play: release },
  { id: "spotless", name: "Not one crumb", hint: "Leave nothing to tidy up in your library", about: "A library without a single finding", play: spotless },
  { id: "again", name: "Déjà vu", hint: "Run the same thing again", about: "Two test runs in a row", play: again },
  { id: "post", name: "Air mail", hint: "Visit the neighbours", about: "Greetings from the community", play: post },
  { id: "fashion", name: "Make up your mind", hint: "Try on everything the manager can wear", about: "Four themes in half a minute", play: fashion },
  { id: "called", name: "You called?", hint: "Look for somebody by name, on the left", about: "A mascot's name in the sidebar's filter", play: called },
];

/* ---- what has been found, and what is switched off ---- */
const KEY = "wp-mascots.pages";
/** `again` counts the times all of it started over, so an older copy can't bring back what is gone. */
export interface PageEggs { found: PageEggId[]; muted: PageEggId[]; again: number }
const known = (list: unknown): PageEggId[] => PAGE_EGGS.map((e) => e.id).filter((id) => Array.isArray(list) && list.includes(id));
function clean(value: unknown): PageEggs {
  const raw = (value ?? {}) as Partial<PageEggs>;
  return { found: known(raw.found), muted: known(raw.muted), again: Number.isInteger(raw.again) ? Number(raw.again) : 0 };
}
function read(): PageEggs {
  try { return clean(JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { return clean(null); }
}
export const pageEggs = shallowRef<PageEggs>(read());
function keep(next: PageEggs): void {
  pageEggs.value = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* full or blocked: ComfyUI still has it */ }
}
/** Put another copy together with this one. `ours`: what is switched off here is newer. */
export function receivePageEggs(value: unknown, ours: boolean): void {
  const now = pageEggs.value;
  const other = clean(value);
  const next = other.again > now.again ? other
    : other.again < now.again ? now
      : { ...now, found: known([...now.found, ...other.found]), muted: ours ? now.muted : other.muted };
  if (JSON.stringify(next) !== JSON.stringify(now)) keep(next);
}
export function mutePageEgg(id: PageEggId, off: boolean): void {
  const muted = pageEggs.value.muted.filter((x) => x !== id);
  keep({ ...pageEggs.value, muted: off ? [...muted, id] : muted });
}
export function foundPageEgg(id: PageEggId): void {
  const { found } = pageEggs.value;
  if (!found.includes(id)) keep({ ...pageEggs.value, found: [...found, id] });
}
export function forgetPageEggs(): void {
  keep({ found: [], muted: [], again: pageEggs.value.again + 1 });
}

/** The mascots' settings and progress: this browser's copy and ComfyUI's, and how they come together. */
import { flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../../api/client";
import { applySettingsFile, collectBrowserSettings, SETTINGS_FILE_KIND } from "../../utils/settings-transfer";
import { forgetPageEggs, foundPageEgg, mutePageEgg, pageEggs, receivePageEggs } from "../page-eggs";
import type { MascotStore } from "../player/pixel-mascots.mjs";
import { resetMascots, useMascots } from "../store";
import { askMascotsOn, mascotsOn, setMascotsOn } from "../switch";
import { isUnsent, type MascotKind } from "../unsent";

/** ComfyUI, as far as `wp_api/mascots.py` goes. */
const kept = new Map<string, { value: unknown; rev: number }>();
let away = false;
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
interface Save { met: string[]; pets: Record<string, { xp: number }> }
const saved = (): Save => kept.get("save")?.value as Save;

/** Another browser: nothing in localStorage but what `had` says. */
async function browser(had: Record<string, unknown> = {}): Promise<MascotStore> {
  resetMascots();
  localStorage.clear();
  for (const [k, v] of Object.entries(had)) localStorage.setItem(`wp-mascots.${k}`, JSON.stringify(v));
  pageEggs.value = { found: [], muted: [], again: 0 };
  const { store } = useMascots();
  await flushPromises();
  return store.value;
}
const mine = (): Record<string, unknown> => ({
  save: JSON.parse(localStorage.getItem("wp-mascots.save") ?? "null"),
  settings: JSON.parse(localStorage.getItem("wp-mascots.settings") ?? "null"),
});
async function comeBack(): Promise<void> {
  window.dispatchEvent(new Event("focus"));
  await flushPromises();
}
function gain(store: MascotStore, pet: string, xp: number): void {
  store.edit((v) => { v.pets[pet].xp += xp; });
  store.push();
}

beforeEach(() => {
  setActivePinia(createPinia());
  kept.clear();
  away = false;
  vi.spyOn(api.mascots, "get").mockImplementation(async (kind?: MascotKind) => {
    if (away) throw new Error("away");
    return plain(Object.fromEntries([...kept].filter(([k]) => !kind || k === kind)));
  });
  vi.spyOn(api.mascots, "put").mockImplementation(async (kind, value, rev) => {
    if (away) throw new Error("away");
    const now = kept.get(kind) ?? { value: null, rev: 0 };
    if (rev !== undefined && rev !== now.rev) return plain({ saved: false, ...now });
    kept.set(kind, plain({ value, rev: now.rev + 1 }));
    return { saved: true, rev: now.rev + 1 };
  });
});
afterEach(() => {
  resetMascots();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("saving the mascots", () => {
  it("moves what a browser has over by itself, and another browser finds it", async () => {
    const a = await browser();
    a.choose("gus");
    a.set({ size: "huge" });
    gain(a, "gus", 500);
    const had = mine();
    kept.clear(); // from before ComfyUI kept anything
    await browser(had);
    expect(saved().met).toEqual(["gus"]);
    const b = await browser();
    expect(b.met).toEqual(["gus"]);
    expect(b.save.pets.gus.xp).toBe(a.save.pets.gus.xp);
    expect(b.settings).toMatchObject({ size: "huge", pets: ["gus"] });
  });

  it("puts two open tabs together instead of letting the later one win", async () => {
    const a = await browser();
    a.choose("gus");
    await flushPromises();
    // Another browser went on with somebody else meanwhile.
    const other = plain(saved());
    other.pets.rollo.xp = 900;
    other.met.push("rollo");
    kept.set("save", { value: other, rev: (kept.get("save")?.rev ?? 0) + 1 });
    gain(a, "gus", 40);
    await flushPromises();
    expect(saved().met.sort()).toEqual(["gus", "rollo"]);
    expect(saved().pets.rollo.xp).toBe(900);
    expect(saved().pets.gus.xp).toBeGreaterThanOrEqual(40);
    expect(a.save.pets.rollo.xp).toBe(900);
  });

  it("starts over on both sides, and an old browser copy brings nothing back", async () => {
    const a = await browser();
    a.choose("gus");
    gain(a, "gus", 700);
    foundPageEgg("coffee");
    await flushPromises();
    const old = { ...mine(), pages: plain(pageEggs.value) };
    a.restart();
    forgetPageEggs();
    await flushPromises();
    expect(saved().met).toEqual([]);
    const b = await browser(old);
    receivePageEggs(old.pages, true);
    await comeBack();
    expect(b.met).toEqual([]);
    expect(b.save.pets.gus.xp).toBe(0);
    expect(saved().pets.gus.xp).toBe(0);
    expect(pageEggs.value.found).toEqual([]);
  });

  it("keeps what changed while ComfyUI was away, and sends it when it is back", async () => {
    const a = await browser();
    a.choose("gus");
    await flushPromises();
    away = true;
    a.set({ size: "large" });
    gain(a, "gus", 60);
    await flushPromises();
    expect(isUnsent("settings")).toBe(true);
    away = false;
    await comeBack();
    expect(kept.get("settings")?.value).toMatchObject({ size: "large" });
    expect(saved().pets.gus.xp).toBeGreaterThanOrEqual(60);
    expect(isUnsent("settings")).toBe(false);
  });

  it("takes over what another browser changed, and then leaves ComfyUI alone", async () => {
    const a = await browser();
    a.choose("gus");
    await flushPromises();
    const now = kept.get("settings");
    kept.set("settings", { value: { ...(now?.value as object), size: "small" }, rev: (now?.rev ?? 0) + 1 });
    await comeBack();
    expect(a.settings.size).toBe("small");
    const put = vi.mocked(api.mascots.put);
    put.mockClear();
    await comeBack();
    expect(put).not.toHaveBeenCalled();
  });

  it("keeps the pages' easter eggs: found ones add up, switched off is the last word", async () => {
    await browser();
    foundPageEgg("coffee");
    mutePageEgg("coffee", true);
    await flushPromises();
    kept.set("pages", { value: { found: ["lost"], muted: [], again: 0 }, rev: 9 });
    await comeBack();
    expect(pageEggs.value).toEqual({ found: ["coffee", "lost"], muted: [], again: 0 });
    expect(kept.get("pages")?.value).toEqual(pageEggs.value);
  });
});

describe("the switch and the settings file", () => {
  it("is on in every browser once it was turned on in one", async () => {
    setMascotsOn(true);
    await flushPromises();
    localStorage.clear();
    mascotsOn.value = false;
    await askMascotsOn();
    expect(mascotsOn.value).toBe(true);
    away = true;
    setMascotsOn(false);
    await flushPromises();
    away = false;
    await askMascotsOn();
    expect(kept.get("on")?.value).toBe(false);
  });

  it("hands an imported file on to ComfyUI, together with what is there", async () => {
    const a = await browser();
    a.choose("gus");
    gain(a, "gus", 300);
    a.set({ size: "huge" });
    await flushPromises();
    const file = collectBrowserSettings();
    expect(Object.keys(file).sort()).toEqual(["wp-mascots.save", "wp-mascots.settings"]);
    kept.clear();
    const b = await browser();
    b.choose("rollo");
    await flushPromises();
    await applySettingsFile({ kind: SETTINGS_FILE_KIND, version: 1, exported_at: "", app_version: "", browser: file });
    resetMascots(); // the page reloads
    expect(useMascots().store.value.settings.size).toBe("huge");
    await flushPromises();
    expect(kept.get("settings")?.value).toMatchObject({ size: "huge" });
    expect(saved().met.sort()).toEqual(["gus", "rollo"]);
  });
});

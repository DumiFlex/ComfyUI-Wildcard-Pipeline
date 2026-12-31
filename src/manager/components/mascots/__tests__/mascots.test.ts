import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { useToast } from "@/kit/useToast";
import { achievementsOf, packs, secretsOf, tidy } from "../../../mascots/player/pixel-mascots.mjs";
import { trying } from "../../../mascots/acting";
import { chatWaits, tellMascots, testRuns } from "../../../mascots/signals";
import { resetMascots, useMascots } from "../../../mascots/store";
import { mascotsOn, setMascotsOn } from "../../../mascots/switch";
import { mascotPanel } from "../../../mascots/panel";
import { asked } from "../../../mascots/saving";
import { forgetPageEggs, foundPageEgg, mutePageEgg, PAGE_EGGS, pageEggs } from "../../../mascots/page-eggs";
import NotFound from "../../../views/NotFound.vue";
import MascotLayer from "../MascotLayer.vue";
import MascotPanel from "../MascotPanel.vue";
import MascotPicture from "../MascotPicture.vue";
import MascotSettings, { GROUP_OF } from "../MascotSettings.vue";
import { SETTING_ENTRIES } from "../../settings/settings-index";

const Empty = { template: "<div />" };
const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: "/", component: Empty }, { path: "/settings/:section?", name: "settings", component: Empty },
    { path: "/whats-new", name: "whats-new", component: Empty }, { path: "/test", name: "test", component: Empty }],
});
let open: VueWrapper[] = [];
/** The settings are in tabs, and stay on the one you left. */
async function group(w: VueWrapper, id: string): Promise<void> {
  await w.find(`[data-test="mascots-group-${id}"]`).trigger("click");
}
function show(component: typeof MascotLayer | typeof MascotPanel | typeof MascotSettings | typeof NotFound): VueWrapper {
  const w = mount(component, { global: { plugins: [router], directives: { tooltip: {} } }, attachTo: document.body });
  open.push(w);
  // The shell shows both; the panel can also open alone.
  if (component === MascotLayer) show(MascotPanel);
  return w;
}
const inPage = (test: string): HTMLElement | null => document.querySelector(`[data-test="${test}"]`);

beforeEach(async () => {
  setActivePinia(createPinia());
  localStorage.clear();
  setMascotsOn(true);
  resetMascots();
  mascotPanel.value = false;
  useMascots().store.value.set({ unlocked: true, pets: ["rollo"] }); // everybody lives here, unless a test starts from nothing
  // jsdom draws nothing: enough of a canvas for the player to paint on.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => undefined,
    clearRect: () => undefined,
    fillRect: () => undefined,
  } as unknown as CanvasRenderingContext2D);
  await router.push("/");
});
afterEach(async () => {
  mascotPanel.value = false;
  await flushPromises();
  for (const w of open) w.unmount();
  open = [];
  useToast().toasts.value = [];
  chatWaits.value = false;
  vi.restoreAllMocks();
});

describe("the mascots on the page", () => {
  it("start with Rollo alone, and leave nothing behind when switched off", () => {
    const w = show(MascotLayer);
    const { store } = useMascots();
    expect(store.value.settings.pets).toEqual(["rollo"]);
    expect(store.value.world).not.toBeNull();
    expect(document.querySelector("style[data-wp-mascots]")).not.toBeNull();
    w.unmount();
    open = open.filter((x) => x !== w);
    expect(store.value.world).toBeNull();
    expect(document.querySelector("style[data-wp-mascots]")).toBeNull();
  });

  it("hear saves once in a while, every new error, and a question that waits", async () => {
    show(MascotLayer);
    const world = useMascots().store.value.world;
    if (!world) throw new Error("no world");
    const moment = vi.spyOn(world, "onMoment");
    const state = vi.spyOn(world, "onState");
    tellMascots("done");
    tellMascots("done");
    expect(moment.mock.calls).toEqual([["done"]]);
    useToast().push({ severity: "error", summary: "No", life: 0 });
    await nextTick();
    expect(moment).toHaveBeenLastCalledWith("failed");
    chatWaits.value = true;
    await nextTick();
    expect(state).toHaveBeenLastCalledWith({ state: "waiting", helpers: [], waiting: "chat", here: false });
  });

  it("open a drawer to feed them, see their finds and dress them", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    const rollo = store.value.pack("rollo");
    if (!rollo) throw new Error("no Rollo");
    store.value.show("rollo", "care");
    await flushPromises();
    const feed = vi.spyOn(store.value.pet("rollo") ?? { feed: () => undefined }, "feed").mockImplementation(() => undefined);
    inPage(`mascot-feed-${rollo.foods[0].id}`)?.click();
    expect(feed).toHaveBeenCalledWith(rollo.foods[0].id);

    (inPage("mascot-name")?.querySelector("button") ?? inPage("mascot-name"))?.click();
    await flushPromises();
    const field = document.querySelector<HTMLInputElement>(".wp-mascot-stage input");
    if (!field) throw new Error("no name field");
    field.value = "Bob";
    field.dispatchEvent(new Event("input"));
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await flushPromises();
    expect(store.value.nameOf("rollo")).toBe("Bob");

    inPage("mascot-tab-finds")?.click();
    await flushPromises();
    expect(inPage("mascot-finds-secrets")?.textContent).toContain(`Secrets 0/${secretsOf(rollo, useMascots().own(rollo)).length}`);

    inPage("mascot-tab-looks")?.click();
    await flushPromises();
    inPage(`mascot-wear-rollo-${rollo.wear[1].id}`)?.click();
    expect(store.value.save.pets.rollo.wear).toBe(rollo.wear[1].id);

    inPage("mascot-tab-settings")?.click();
    await flushPromises();
    inPage("mascots-group-where")?.click();
    await flushPromises();
    inPage("mascots-wander-lots")?.click();
    expect(store.value.settings.wander).toBe("lots");
  });

  it("start a scene for everybody, or say that nobody is near", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    store.value.show("rollo", "care");
    await flushPromises();
    expect(inPage("mascot-group-party")).toBeNull();
    store.value.set({ pets: ["rollo", "gus"] });
    await flushPromises();
    inPage("mascot-together-cosy")?.click();
    await flushPromises();
    const together = store.value.world?.together;
    const gus = store.value.pet("gus");
    if (!together || !gus) throw new Error("no Gus");
    const play = vi.spyOn(together, "play").mockImplementation(() => undefined);
    const near = vi.spyOn(together, "others").mockReturnValue([]);
    inPage("mascot-group-party")?.click();
    expect(play).not.toHaveBeenCalled();
    expect(useToast().toasts.value.at(-1)?.summary).toBe("The others are busy");
    near.mockReturnValue([gus]);
    inPage("mascot-group-party")?.click();
    expect(play).not.toHaveBeenCalled(); // not before the panel is out of the way
    await vi.waitFor(() => expect(play).toHaveBeenCalled());
    expect(play).toHaveBeenCalledWith("party", store.value.pet("rollo"), true);
  });

  it("offer only what the ones who are out have in them, and let the right one start it", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    store.value.set({ pets: ["rollo", "gus"] });
    store.value.show("rollo", "care");
    await flushPromises();
    inPage("mascot-together-games")?.click(); // it opens on the kind you looked at last
    await flushPromises();
    expect(inPage("mascot-group-chase")).not.toBeNull();
    inPage("mascot-together-cosy")?.click();
    await flushPromises();
    expect(inPage("mascot-group-party")).not.toBeNull();
    expect(inPage("mascot-group-campfire")).toBeNull();
    inPage("mascot-together-games")?.click();
    await flushPromises();
    const together = store.value.world?.together;
    if (!together) throw new Error("no world");
    const play = vi.spyOn(together, "play").mockImplementation(() => undefined);
    const ready = vi.spyOn(together, "ready").mockReturnValue(false);
    inPage("mascot-group-chase")?.click();
    expect(play).not.toHaveBeenCalled();
    ready.mockReturnValue(true);
    inPage("mascot-group-chase")?.click();
    expect(play).not.toHaveBeenCalled(); // not before the panel is out of the way
    await vi.waitFor(() => expect(play).toHaveBeenCalled());
    expect(play).toHaveBeenCalledWith("chase", null, true);
  });
});

describe("moving in", () => {
  it("begins with one of your choice, and the next follows with the levels", async () => {
    const { store } = useMascots();
    store.value.set({ unlocked: false });
    show(MascotLayer);
    const w = show(MascotSettings);
    await group(w, "who");
    expect(store.value.settings.pets).toEqual([]);
    expect(w.find('[data-test="mascot-pick-gus"]').exists()).toBe(false);
    const hello = vi.spyOn(store.value, "hello");
    await w.find('[data-test="mascot-choose-gus"]').trigger("click");
    expect(hello).toHaveBeenCalledWith("gus");
    expect(w.find('[data-test="mascot-take"]').text()).toBe("Take Gus");
    await w.find('[data-test="mascot-take"]').trigger("click");
    expect(store.value.settings.pets).toEqual(["gus"]);
    expect(w.find('[data-test="mascots-next"]').text()).toContain("3 levels together. Now: 1.");
    expect(w.find('[data-test="mascots-early"]').attributes("aria-expanded")).toBe("false");

    store.value.edit((save) => { save.pets.gus.xp = 60; }); // level 3
    await nextTick();
    await w.find('[data-test="mascot-choose-moby"]').trigger("click");
    await w.find('[data-test="mascot-take"]').trigger("click");
    expect([...store.value.settings.pets].sort()).toEqual(["gus", "moby"]);
  });

  it("brings somebody out when everything is opened before anybody was picked", async () => {
    const { store } = useMascots();
    store.value.set({ unlocked: false });
    const w = show(MascotSettings);
    await group(w, "progress");
    await w.find('[data-test="mascots-unlocked"]').trigger("click");
    expect(store.value.settings.pets).toEqual(["rollo"]);
    expect(w.find('[data-test="mascot-choose"]').exists()).toBe(false);
  });
});

describe("coins", () => {
  const purse = (w: VueWrapper): string => w.find('[data-test="mascot-purse"]').text();
  function poor(): ReturnType<typeof useMascots>["store"] {
    const { store } = useMascots();
    store.value.set({ unlocked: false });
    store.value.choose("cobble");
    return store;
  }

  async function tryOn(w: VueWrapper): Promise<void> {
    await w.find('[data-test="mascot-tab-looks"]').trigger("click");
    await w.find('[data-test="mascot-kind-full"]').trigger("click");
    await w.find('[data-test="mascot-wear-cobble-clay"]').trigger("click");
  }

  it("tries a costume on first, with its rarity and price, and wears it once it is bought", async () => {
    const store = poor();
    store.value.edit((save) => { save.pets.cobble.xp = 1200; }); // every level: enough for a costume
    const { coins } = store.value;
    const wore = store.value.save.pets.cobble.wear;
    const w = show(MascotSettings);
    expect(purse(w)).toBe(String(coins));
    await tryOn(w);
    expect(trying.value).toEqual({ pet: "cobble", kind: "wear", id: "clay" });
    expect(w.find('[data-test="mascot-offer"]').text()).toContain("cobbering time");
    expect(w.find('[data-test="mascot-offer"]').text()).toContain("Legendary");
    expect(store.value.save.pets.cobble.wear).toBe(wore);
    expect(store.value.coins).toBe(coins);

    await w.find('[data-test="mascot-offer-cancel"]').trigger("click");
    expect(trying.value).toBeNull();
    await w.find('[data-test="mascot-wear-cobble-clay"]').trigger("click");
    await w.find('[data-test="mascot-buy-cobble-clay"]').trigger("click");
    expect(purse(w)).toBe(String(coins - 8));
    expect(store.value.save.pets.cobble.wear).toBe("clay");
    expect(w.find('[data-test="mascot-offer"]').exists()).toBe(false);
  });

  it("takes off what was only tried on when you look at something else", async () => {
    poor();
    const w = show(MascotSettings);
    await tryOn(w);
    await w.find('[data-test="mascot-tab-care"]').trigger("click");
    expect(trying.value).toBeNull();
  });

  it("lets nobody buy what they can't pay for", async () => {
    const store = poor();
    const w = show(MascotSettings);
    await tryOn(w);
    expect(w.find('[data-test="mascot-buy-cobble-clay"]').attributes("disabled")).toBeDefined();
    expect(w.find('[data-test="mascot-offer"]').text()).toContain("coins short.");
    expect(store.value.owns("cobble", "wear", "clay")).toBe(false);
  });

  it("lets the next mascot in early for coins", async () => {
    const store = poor();
    const w = show(MascotSettings);
    await group(w, "who");
    await w.find('[data-test="mascots-early"]').trigger("click");
    await w.find('[data-test="mascot-choose-gus"]').trigger("click");
    expect(w.find('[data-test="mascot-take"]').attributes("disabled")).toBeDefined();
    store.value.edit((save) => { (save as unknown as { purse: { found: number } }).purse.found += 5; });
    await nextTick();
    await w.find('[data-test="mascot-choose-moby"]').trigger("click");
    await w.find('[data-test="mascot-take"]').trigger("click");
    expect(store.value.met).toEqual(["cobble", "moby"]);
  });

  it("counts them on the stage, also at zero, and has no prices when everything is open", () => {
    const w = show(MascotSettings);
    expect(w.findAll('[data-test="mascot-purse"]').map((p) => p.text())).toEqual([String(useMascots().store.value.coins)]);
    expect(w.find('[data-test^="mascot-buy-"]').exists()).toBe(false);
  });
});

describe("the button in the top bar", () => {
  it("lets you choose the first one, and shows its panel right after", async () => {
    const { store } = useMascots();
    store.value.set({ unlocked: false });
    setMascotsOn(false);
    asked.value = true;
    show(MascotPanel);
    mascotPanel.value = true;
    await flushPromises();
    expect(store.value.open).toBeNull();
    inPage("mascot-choose-gus")?.click();
    await flushPromises();
    inPage("mascot-take")?.click();
    await flushPromises();
    expect(mascotsOn.value).toBe(true);
    expect(store.value.open).toBe("gus");
    expect(inPage("mascot-name")).not.toBeNull();
    expect(inPage("mascot-come-out")).toBeNull();
  });

  it("comes back to whom you looked at last, and closes on a second press", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    store.value.set({ pets: ["rollo", "gus"] });
    store.value.show("gus", "finds");
    await flushPromises();
    expect(mascotPanel.value).toBe(true);
    mascotPanel.value = false;
    await flushPromises();
    expect(store.value.open).toBeNull();
    mascotPanel.value = true;
    await flushPromises();
    expect(store.value.open).toBe("gus");
    expect(store.value.tab).toBe("finds");
  });

  it("opens while they are off, and offers to turn them on", async () => {
    setMascotsOn(false);
    show(MascotPanel);
    mascotPanel.value = true;
    await flushPromises();
    expect(useMascots().store.value.open).toBe("rollo");
    inPage("mascot-come-out")?.click();
    await flushPromises();
    expect(mascotsOn.value).toBe(true);
    expect(inPage("mascot-come-out")).toBeNull();
    expect(mascotPanel.value).toBe(true);
  });

  it("stays open when the one it shows goes in", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    mascotPanel.value = true;
    await flushPromises();
    store.value.set({ pets: [] });
    await flushPromises();
    expect(mascotPanel.value).toBe(true);
    expect(store.value.open).toBe("rollo");
  });
});

describe("sound and rewards", () => {
  it("has the sound switch at the top of the panel, on every tab", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    store.value.show("rollo", "finds");
    await flushPromises();
    const button = inPage("mascot-sound");
    expect(button?.getAttribute("aria-pressed")).toBe("true");
    button?.click();
    await nextTick();
    expect(store.value.settings.sound).toBe(false);
    expect(inPage("mascot-sound")?.getAttribute("aria-pressed")).toBe("false");
  });

  it("shows a sun while they are up and a moon while it is quiet", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    store.value.show("rollo", "settings");
    await flushPromises();
    expect(inPage("mascot-quiet")?.querySelector(".pi-sun")).toBeTruthy();
    inPage("mascot-quiet")?.click();
    await nextTick();
    expect(store.value.settings.quiet).toBe("peek");
    expect(inPage("mascot-quiet")?.querySelector(".pi-moon")).toBeTruthy();
    expect(inPage("mascot-quiet")?.querySelector(".pi-sun")).toBeNull();
    inPage("mascot-quiet")?.click();
    await nextTick();
    expect(inPage("mascot-quiet")?.querySelector(".pi-sun")).toBeTruthy();
  });

  it("lets clicks go through them from the top of the panel, and not from its settings", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    store.value.show("rollo", "settings");
    await flushPromises();
    inPage("mascot-through")?.click();
    await nextTick();
    expect(store.value.settings.through).toBe(true);
    expect(inPage("mascot-through")?.getAttribute("aria-pressed")).toBe("true");
    inPage("mascots-group-does")?.click();
    await nextTick();
    expect(document.querySelector('[aria-label="Speech bubbles"]')).toBeTruthy();
    expect(document.querySelectorAll('[aria-label="Clicks go through them"]')).toHaveLength(1);
  });

  it("lists a reward only once it was given", async () => {
    const { store, shown } = useMascots();
    const pack = store.value.pack("rollo");
    if (!pack) throw new Error("no Rollo");
    const medal = { id: "medal", name: "Medal", reward: "shared" };
    pack.wear.push(medal);
    try {
      expect(shown(pack.wear, pack, "wear")).not.toContain(medal);
      expect(store.value.award("shared")).toBe(true);
      expect(shown(pack.wear, pack, "wear")).toContain(medal);
    } finally {
      pack.wear.pop();
    }
  });
});

describe("finds", () => {
  it("lets a found secret be kept from happening by itself, and only a found one", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    const secret = store.value.pack("rollo")?.secrets[0].id ?? "";
    store.value.show("rollo", "finds");
    await flushPromises();
    expect(inPage(`mascot-alone-${secret}`)).toBeNull();
    store.value.edit((save) => { (save.pets.rollo as unknown as { secrets: string[] }).secrets.push(secret); });
    await flushPromises();
    inPage(`mascot-alone-${secret}`)?.click();
    expect(store.value.settings.muted).toEqual([`rollo:${secret}`]);
    await flushPromises();
    inPage(`mascot-alone-${secret}`)?.click();
    expect(store.value.settings.muted).toEqual([]);
  });

  it("says what a medal is made of, and what the next one takes", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    store.value.edit((save) => { 
      save.pets.rollo.n.feed = 60;
      Object.assign(save.pets.rollo, { medals: { "fed-50": { step: 2, at: "2026-12-24" } } });
    });
    store.value.show("rollo", "finds");
    await flushPromises();
    inPage("mascot-finds-achievements")?.click();
    await flushPromises();
    expect(document.body.textContent).toMatch(/Silver\. Next: Give 250 snacks\s*60 of 250/);
  });

  it("shows an icon for every achievement, and how far you are", async () => {
    show(MascotLayer);
    const { store } = useMascots();
    const rollo = store.value.pack("rollo");
    if (!rollo) throw new Error("no Rollo");
    const badge = vi.spyOn(rollo, "badge");
    store.value.show("rollo", "finds");
    await flushPromises();
    inPage("mascot-finds-achievements")?.click();
    await flushPromises();
    const all = achievementsOf(rollo, useMascots().own(rollo));
    expect(new Set(badge.mock.calls.map((c) => c[0]))).toEqual(new Set(all.map((a) => a.id)));
    expect(inPage("mascot-finds-achievements")?.textContent).toContain(`Achievements 0/${all.length}`);
    expect(inPage("mascot-tally")?.textContent).toContain(`${all.length} to go`);
  });
});

describe("easter eggs on the pages", () => {
  function scenes() {
    const { world } = useMascots().store.value;
    if (!world) throw new Error("no world");
    return vi.spyOn(world, "scene").mockReturnValue(true);
  }
  beforeEach(() => { forgetPageEggs(); });
  afterEach(() => { vi.useRealTimers(); });

  it("happens once you have been on its page for a while, and once per visit", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
    vi.advanceTimersByTime(1000); // the player remembers the page for a moment, counted from 0
    show(MascotLayer);
    const scene = scenes();
    vi.advanceTimersByTime(5000);
    expect(scene).not.toHaveBeenCalled();
    await router.push("/whats-new");
    vi.advanceTimersByTime(2000);
    expect(scene).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    expect(scene).toHaveBeenCalledTimes(1);
    expect(scene.mock.calls[0][1]).toEqual({ name: "Unboxing" });
  });

  it("comes back only when the mascots' own clock says so, and holds that clock up", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
    vi.advanceTimersByTime(1000);
    show(MascotLayer);
    const scene = scenes();
    const odds = useMascots().store.value.world?.odds;
    if (!odds) throw new Error("no world");
    const due = vi.spyOn(odds, "due").mockReturnValue(false);
    const visit = async (): Promise<void> => {
      await router.push("/");
      vi.advanceTimersByTime(1000);
      await router.push("/whats-new");
      vi.advanceTimersByTime(5000);
    };
    odds.quiet = odds.t + 60; // something big has just been
    await visit();
    expect(scene).not.toHaveBeenCalled();
    odds.quiet = 0;
    vi.advanceTimersByTime(1000); // still on the page: now it is quiet enough
    expect(scene).toHaveBeenCalledTimes(1);
    expect(odds.quiet).toBeGreaterThan(odds.t);
    foundPageEgg("release");
    await visit();
    expect(scene).toHaveBeenCalledTimes(1);
    due.mockReturnValue(true);
    await visit();
    expect(scene).toHaveBeenCalledTimes(2);
  });

  it("stays away when it is switched off, or surprises are", async () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
    vi.advanceTimersByTime(1000); // the player remembers the page for a moment, counted from 0
    show(MascotLayer);
    const scene = scenes();
    mutePageEgg("release", true);
    await router.push("/whats-new");
    vi.advanceTimersByTime(5000);
    mutePageEgg("release", false);
    useMascots().store.value.set({ surprises: "never" });
    await router.push("/");
    vi.advanceTimersByTime(1000);
    await router.push("/whats-new");
    vi.advanceTimersByTime(5000);
    expect(scene).not.toHaveBeenCalled();
  });

  it("answers a second test run, many new looks in a row, and a name typed on the left", async () => {
    show(MascotLayer);
    const scene = scenes();
    const names = (): unknown[] => scene.mock.calls.map((c) => c[1]?.name);
    await router.push("/test");
    testRuns.value += 1;
    await nextTick();
    expect(names()).toEqual([]);
    testRuns.value += 1;
    await nextTick();
    expect(names()).toEqual(["Déjà vu"]);

    for (const palette of ["a", "b", "c", "d"]) {
      document.documentElement.dataset.wpPalette = palette;
      await flushPromises();
    }
    delete document.documentElement.dataset.wpPalette;
    await flushPromises();
    expect(names()).toEqual(["Déjà vu", "Make up your mind"]);

    const side = document.createElement("div");
    side.className = "wp-sidebar__search";
    const box = document.createElement("input");
    side.append(box);
    document.body.append(side);
    for (const text of ["Roll", "Rollo"]) {
      box.value = text;
      box.dispatchEvent(new Event("input", { bubbles: true }));
    }
    side.remove();
    expect(names()).toEqual(["Déjà vu", "Make up your mind", "You called?"]);
  });

  it("are listed with a hint until found, then can be played and switched off", async () => {
    show(MascotLayer);
    const scene = scenes();
    foundPageEgg("coffee");
    useMascots().store.value.show("rollo", "finds");
    await flushPromises();
    inPage("mascot-finds-pages")?.click();
    await flushPromises();
    expect(inPage("mascot-finds-pages")?.textContent).toContain(`Pages 1/${PAGE_EGGS.length}`);
    expect(inPage("mascot-page-lost")?.textContent).toContain("???");
    expect(inPage("mascot-page-coffee")?.textContent).toContain("On the house");
    inPage("mascot-page-coffee")?.querySelector("button")?.click();
    expect(scene.mock.calls[0][1]).toEqual({ lead: useMascots().store.value.pet("rollo") });
    inPage("mascot-page-alone-coffee")?.click();
    expect(pageEggs.value.muted).toEqual(["coffee"]);
  });

  it("have a mascot on the page that doesn't exist too", async () => {
    show(NotFound);
    await vi.waitFor(() => expect(useMascots().store.value.world).not.toBeNull());
    expect(document.querySelector("[data-mascot-zero]")).not.toBeNull();
  });
});

describe("Settings › Mascots", () => {
  it("lists every mascot the build brings, and picking one switches them on", async () => {
    setMascotsOn(false);
    const w = show(MascotSettings);
    await group(w, "who");
    for (const p of packs) expect(w.find(`[data-test="mascot-pick-${p.id}"]`).exists()).toBe(true);
    await w.find('[data-test="mascot-pick-cobble"]').trigger("click");
    expect(useMascots().settings.value.pets).toEqual(["rollo", "cobble"]);
    expect(mascotsOn.value).toBe(true);
  });

  it("opens the tab of the setting a search or a link leads to", async () => {
    const keys = SETTING_ENTRIES.filter((e) => e.section === "mascots" && e.key !== "mascots-on").map((e) => e.key);
    expect(Object.keys(GROUP_OF).sort()).toEqual([...keys].sort());
    const w = show(MascotSettings);
    for (const key of keys) {
      await router.push(`/settings/mascots#${key}`);
      await nextTick();
      // The purse only shows while there is something to buy.
      if (key !== "mascots-coins") expect(w.find(`#${key}`).exists(), key).toBe(true);
    }
  });

  it("keeps one place to stand", async () => {
    const w = show(MascotSettings);
    const { settings } = useMascots();
    await group(w, "where");
    for (const p of ["cards", "chat", "messages", "ceiling"]) await w.find(`[data-test="mascots-place-${p}"] [role=checkbox], [data-test="mascots-place-${p}"][role=checkbox]`).trigger("click");
    expect(settings.value.places).toEqual(["floor"]);
    const last = w.find('[data-test="mascots-place-floor"] [role=checkbox], [data-test="mascots-place-floor"][role=checkbox]');
    await last.trigger("click");
    expect(settings.value.places).toEqual(["floor"]);
  });

  async function dress(w: VueWrapper, pet: string, kind: string, id: string): Promise<void> {
    await w.find(`[data-test="mascot-face-${pet}"]`).trigger("click");
    await w.find('[data-test="mascot-tab-looks"]').trigger("click");
    await w.find(`[data-test="mascot-kind-${kind}"]`).trigger("click");
    await w.find(`[data-test="mascot-wear-${pet}-${id}"]`).trigger("click");
  }

  it("lets Salty hold a staff and wear a scarf with his own hat, or no hat at all", async () => {
    const w = show(MascotSettings);
    const { store } = useMascots();
    store.value.set({ season: false }); // no Santa hat in December
    await dress(w, "cobble", "hand", "cane");
    await dress(w, "cobble", "neck", "scarf");
    expect(store.value.save.pets.cobble.wear).toBe("scarf+cane");
    expect(store.value.isOn("cobble", "plain")).toBe(true);
    await dress(w, "cobble", "head", "none");
    expect(store.value.save.pets.cobble.wear).toBe("scarf+none+cane");
    await dress(w, "cobble", "head", "plain");
    expect(store.value.save.pets.cobble.wear).toBe("scarf+cane");
  });

  it("lets Gus wear a hat and a bow tie together, and takes one off at a time", async () => {
    const w = show(MascotSettings);
    const { store } = useMascots();
    await dress(w, "gus", "head", "tophat");
    await dress(w, "gus", "neck", "bow");
    expect(store.value.save.pets.gus.wear).toBe("bow+tophat");
    await dress(w, "gus", "head", "-");
    expect(store.value.save.pets.gus.wear).toBe("bow");
    await dress(w, "gus", "full", "bat");
    expect(store.value.save.pets.gus.wear).toBe("bat");
  });

  it("calls an empty hand the hat's own only where the hat brings a staff", async () => {
    const w = show(MascotSettings);
    await dress(w, "cobble", "hand", "cane");
    expect(w.find(".wp-mascot-looks").text()).toContain("The hat's own");
    await w.find('[data-test="mascot-face-rollo"]').trigger("click");
    await w.find('[data-test="mascot-tab-looks"]').trigger("click");
    expect(w.find(".wp-mascot-looks").text()).not.toContain("The hat's own");
  });

  it("brings somebody out who is not on the page", async () => {
    const w = show(MascotSettings);
    await w.find('[data-test="mascot-face-moby"]').trigger("click");
    await w.find('[data-test="mascot-come-out"]').trigger("click");
    expect(useMascots().settings.value.pets).toEqual(["rollo", "moby"]);
    expect(w.find('[data-test="mascot-come-out"]').exists()).toBe(false);
  });

  it("says whose characters they are drawn after", async () => {
    const w = show(MascotSettings);
    await group(w, "app");
    const text = w.find('[data-test="mascots-credits"]').text();
    expect(text).toContain("Salty is a fan-made mascot based on the mascot of Basalt. Not affiliated with the Basalt project.");
    expect(text).toContain("Some of Gus's tricks are inspired by Desktop Goose and Untitled Goose Game. Not affiliated with them.");
  });

  it("has sounds from the start, with a volume, and all the way down is off", async () => {
    const w = show(MascotSettings);
    const { store } = useMascots();
    expect(store.value.settings.sound).toBe(true);
    await group(w, "sound");
    const volume = () => w.find('[role="slider"][aria-label="Volume"]');
    expect(Number(volume().attributes("aria-valuenow"))).toBeGreaterThan(0);
    await volume().trigger("keydown", { key: "Home" });
    expect(store.value.settings.sound).toBe(false);
    expect(volume().attributes("aria-valuenow")).toBe("0");
    await volume().trigger("keydown", { key: "ArrowRight" });
    expect(store.value.settings).toMatchObject({ sound: true, volume: 1 });
  });

  it("sounds from the side they are on, or the same in both ears", async () => {
    const w = show(MascotSettings);
    const { store } = useMascots();
    expect(store.value.settings.ears).toBe("single");
    await group(w, "sound");
    await w.find('[data-test="mascots-ears-stereo"]').trigger("click");
    expect(store.value.settings.ears).toBe("stereo");
  });

  it("starts one mascot's progress over, after asking", async () => {
    const w = show(MascotSettings);
    const { store } = useMascots();
    store.value.edit((save) => { save.pets.rollo.xp = 500; save.pets.gus.xp = 500; });
    const bare = store.value.pack("rollo")?.wear[0].id;
    store.value.wear("rollo", store.value.pack("rollo")?.wear[1].id ?? "");
    await group(w, "progress");
    await w.find('[data-test="mascots-restart-rollo"]').trigger("click");
    await flushPromises();
    expect(store.value.save.pets.rollo.xp).toBe(500);
    [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Start over")?.click();
    await flushPromises();
    expect(store.value.save.pets.rollo.xp).toBe(0);
    const rollo = store.value.pack("rollo");
    expect(rollo && store.value.wears(rollo)).toBe(bare); // nor what the season would put on
    expect(store.value.save.pets.gus.xp).toBe(500);
  });

  it("changes a setting and puts it back, but not who is out", async () => {
    const w = show(MascotSettings);
    const { settings } = useMascots();
    await group(w, "who");
    await w.find('[data-test="mascot-pick-cobble"]').trigger("click");
    await group(w, "where");
    await w.find('[data-test="mascots-wander-none"]').trigger("click");
    expect(settings.value.wander).toBe("none");
    await group(w, "app");
    await w.find('[data-test="mascots-reset"]').trigger("click");
    expect(settings.value.wander).toBe("some");
    expect(settings.value.unlocked).toBe(true);
    expect(settings.value.pets).toEqual(["rollo", "cobble"]);
  });
});

describe("a mascot's picture", () => {
  // Draws every mascot in everything it can wear, a few seconds of work.
  it("shows all of it but loose smoke, whatever it wears", { timeout: 30_000 }, async () => {
    const paper = document.createElement("canvas").getContext("2d");
    const sizes = vi.spyOn(paper as unknown as { createImageData: (w: number, h: number) => object }, "createImageData");
    for (const pack of packs) {
      for (const { id } of pack.wear) {
        const anim = pack.states.idle[0];
        const px = tidy(pack, pack.draw(anim, Math.floor(pack.total(anim) * 0.55), pack.dress(id, "")));
        const xs = px.flatMap((c, i) => (c ? [i % pack.W] : []));
        const ys = px.flatMap((c, i) => (c ? [Math.floor(i / pack.W)] : []));
        sizes.mockClear();
        const w = mount(MascotPicture, { props: { pack, wear: id } });
        // The first one: at a size like 1.5 it is painted again, larger.
        expect(sizes, `${pack.id} ${id}`).toHaveBeenNthCalledWith(1, Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1);
        w.unmount();
      }
    }
  });
});

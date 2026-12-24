import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DropZone from "@/kit/DropZone.vue";
import type { FoundMascot, MascotProblem, MascotShelf, Pack } from "../../../mascots/player/pixel-mascots.mjs";
import { resetMascots, useMascots } from "../../../mascots/store";
import MascotOwn from "../MascotOwn.vue";
import MascotStage from "../MascotStage.vue";

const file = new File(["x"], "morel.mascot");
let w: VueWrapper;
let shelf: MascotShelf;
let next: FoundMascot;

/** jsdom opens no pictures, so what the player's own tests cover is played here: Morel looks like Rollo. */
function morel(name = "Morel"): Pack {
  const rollo = useMascots().store.value.pack("rollo");
  if (!rollo) throw new Error("no Rollo");
  return { ...rollo, id: "morel", name, about: "A mushroom", by: "Ada", custom: true, drawn: ["idle", "walk"] };
}
function finds(pack: Pack | null, problems: MascotProblem[] = []): void {
  next = {
    pack, problems, from: "mascot", file: pack && new Uint8Array([80, 75]), mascot: pack && { secrets: [{}], tricks: [] },
    old: (pack && useMascots().store.value.pack(pack.id)) ?? null,
  };
}
const drop = async (): Promise<void> => {
  w.findComponent(DropZone).vm.$emit("files", [file]);
  await flushPromises();
};
const press = async (test: string): Promise<void> => {
  await w.find(`[data-test="${test}"]`).trigger("click");
  await flushPromises();
};

beforeEach(() => {
  setActivePinia(createPinia());
  localStorage.clear();
  resetMascots();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    createImageData: (x: number, y: number) => ({ data: new Uint8ClampedArray(x * y * 4) }),
    putImageData: () => undefined, clearRect: () => undefined, fillRect: () => undefined,
  } as unknown as CanvasRenderingContext2D);
  const { store } = useMascots();
  shelf = {
    broken: [], ready: true, shared: true,
    bytes: () => new Uint8Array([80, 75]),
    look: vi.fn(async () => next),
    keep: vi.fn(async (r: FoundMascot) => { if (r.pack) store.value.add(r.pack, true); }),
    remove: vi.fn(async (id: string) => { store.value.remove(id); }),
    drop: vi.fn(async () => { shelf.broken = []; store.value.tell(); }),
    start: () => () => undefined,
  };
  store.value.shelf = shelf;
  w = mount(MascotOwn, { global: { directives: { tooltip: {} } }, attachTo: document.body });
});
afterEach(() => {
  w.unmount();
  resetMascots();
  vi.restoreAllMocks();
});

describe("adding a mascot of your own", () => {
  it("shows it moving before it moves in, and keeps nothing until then", async () => {
    finds(morel(), [{ at: "name", text: "is long", level: "tip" }]);
    await drop();
    const { store } = useMascots();
    const text = w.find('[data-test="mascot-found"]').text();
    for (const part of ["Morel", "by Ada", "A mushroom", "Drawn: 2 animations", "Brings secrets.", "name is long"]) expect(text).toContain(part);
    expect(document.activeElement).toBe(w.find('[data-test="mascot-found"]').element);
    await press("mascot-show-party");
    expect(w.findComponent(MascotStage).props("doing")).toBe("party");
    expect(shelf.keep).not.toHaveBeenCalled();
    await press("mascot-move-in");
    expect(store.value.settings.pets).toContain("morel");
    expect(w.find('[data-test="mascot-own-morel"]').text()).toContain("by Ada");
    expect(w.find('[data-test="mascot-found"]').exists()).toBe(false);
  });

  it("says what is wrong with one that can't, and takes the next try", async () => {
    finds(null, [{ at: "animations.walk.row", text: "is 7", level: "error" }]);
    await drop();
    expect(w.find('[data-test="mascot-problems"]').text()).toBe("animations.walk.row is 7");
    expect(w.find('[data-test="mascot-move-in"]').exists()).toBe(false);
    finds(morel());
    await drop();
    expect(w.find('[data-test="mascot-move-in"]').text()).toBe("Let Morel move in");
    await press("mascot-not-now");
    expect(w.findComponent(DropZone).exists()).toBe(true);
  });

  it("replaces the one that is here, and asks before it removes one", async () => {
    for (const name of ["Morel", "Morel the second"]) {
      finds(morel(name));
      await drop();
      await press("mascot-move-in");
    }
    const { store } = useMascots();
    expect(store.value.packs.filter((p) => p.custom).map((p) => p.name)).toEqual(["Morel the second"]);
    await press("mascot-own-remove-morel");
    expect(shelf.remove).not.toHaveBeenCalled();
    const sure = [...document.querySelectorAll<HTMLElement>('[role="dialog"] button, [role="alertdialog"] button')].find((b) => b.textContent?.trim() === "Remove");
    sure?.click();
    await flushPromises();
    expect(store.value.pack("morel")).toBeUndefined();
  });

  it("says why one couldn't be kept, and leaves it there to try again", async () => {
    finds(morel());
    await drop();
    vi.mocked(shelf.keep).mockRejectedValueOnce(new Error("there are 60 already"));
    await press("mascot-move-in");
    expect(w.find('[data-test="mascot-own-why"]').text()).toContain("there are 60 already");
    expect(w.find('[data-test="mascot-move-in"]').attributes("disabled")).toBeUndefined();
  });

  it("lists a kept file it can't use, to take out", async () => {
    shelf.broken = [{ file: "bee.mascot", problems: [{ at: "", text: "is damaged", level: "error" }] }];
    useMascots().store.value.tell();
    await flushPromises();
    expect(w.text()).toContain("bee.mascot is kept, but can't be used");
    await w.findAll("button").find((b) => b.text() === "Remove")?.trigger("click");
    await flushPromises();
    expect(shelf.drop).toHaveBeenCalledWith("bee.mascot");
    expect(w.text()).not.toContain("bee.mascot");
  });
});

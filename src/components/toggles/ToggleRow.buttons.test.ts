import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import ToggleLockButton from "./ToggleLockButton.vue";
import ToggleRowView from "./ToggleRow.vue";
import type { ToggleRow } from "../../extension/toggles";

const row = (on: boolean): ToggleRow => ({
  id: "00000001", kind: "toggle", name: "Detailer", var: "detailer", on, pin: false, out: 0, style: "buttons",
});

const base = {
  pickOne: false, parentName: "", blocked: false, needsOptions: [], groupOptions: [],
  groupId: "", outputsFull: false, indent: 0, editing: false, editable: false,
};

describe("ToggleRow buttons", () => {
  it.each([true, false])("a click on the lit side flips it (on: %s)", async (on) => {
    const w = mount(ToggleRowView, { props: { ...base, t: row(on), shownOn: on, effOn: on } });
    await w.find(`[data-test="tg-ctl-00000001-${on ? "on" : "off"}"]`).trigger("click");
    expect(w.emitted("set-on")).toEqual([[!on]]);
    w.unmount();
  });

  it("a click on the other side switches once", async () => {
    const w = mount(ToggleRowView, { props: { ...base, t: row(false), shownOn: false, effOn: false } });
    await w.find('[data-test="tg-ctl-00000001-on"]').trigger("click");
    expect(w.emitted("set-on")).toEqual([[true]]);
    w.unmount();
  });

  it("switches once even when the row re-renders before the click bubbles up", async () => {
    // On the canvas the row's new state is drawn while the click is still on its way
    // up, so a handler that ran after the kit's saw the side it had just lit.
    let w: ReturnType<typeof mount> | null = null;
    const relight = (): void => {
      w?.find('[data-test="tg-ctl-00000001-on"]').element.setAttribute("data-active", "true");
      w?.find('[data-test="tg-ctl-00000001-off"]').element.setAttribute("data-active", "false");
    };
    w = mount(ToggleRowView, { props: { ...base, t: row(false), shownOn: false, effOn: false, "onSet-on": relight } });
    await w.find('[data-test="tg-ctl-00000001-on"]').trigger("click");
    expect(w.emitted("set-on")).toEqual([[true]]);
    w.unmount();
  });

  it("does nothing while blocked", async () => {
    const w = mount(ToggleRowView, { props: { ...base, t: row(true), shownOn: true, effOn: true, blocked: true } });
    await w.find('[data-test="tg-ctl-00000001-on"]').trigger("click");
    expect(w.emitted("set-on")).toBeUndefined();
    w.unmount();
  });

  it("shows the Upstream icon next to the name, chip style too", () => {
    for (const style of ["switch", "chip"] as const) {
      const w = mount(ToggleRowView, { props: { ...base, t: { ...row(true), style, upstream: true }, shownOn: true, effOn: true } });
      expect(w.find('[data-test="tg-upstream-icon-00000001"]').exists(), style).toBe(true);
      w.unmount();
    }
  });

  it("the lock icon shows its one row on the canvas", async () => {
    const t: ToggleRow = { ...row(true), lock: "seed", lock_targets: [{ node: "slate-marten", uid: "w" }] };
    const lockSpots = [{ key: "slate-marten|w", label: "Mood", where: "slate-marten · Ctx", kind: "wildcard", missing: false }];
    const w = mount(ToggleRowView, { props: { ...base, t, shownOn: true, effOn: true, lockSpots } });
    await w.find('[data-test="tg-lock-icon-00000001"]').trigger("click");
    expect(w.emitted("show-lock")).toEqual([["slate-marten|w"]]);
    w.unmount();
  });

  it("says which frame a lock locks on while a frame is shown", () => {
    const t: ToggleRow = { ...row(true), lock: "seed", lock_targets: [{ node: "slate-marten", uid: "w" }] };
    const lockSpots = [{ key: "slate-marten|w", label: "Mood", where: "slate-marten · Ctx", kind: "wildcard", missing: false }];
    const w = mount(ToggleRowView, { props: { ...base, t, shownOn: true, effOn: true, lockSpots, frame: 2 } });
    expect(w.findComponent(ToggleLockButton).props("hint")).toContain("on frame #3");
    w.unmount();
  });
});

describe("ToggleRow frame cell", () => {
  const cell = (extra: Record<string, unknown>) => {
    const w = mount(ToggleRowView, { props: { ...base, t: row(true), shownOn: true, effOn: true, ...extra } });
    const has = w.findComponent({ name: "FrameMark" }).exists();
    w.unmount();
    return has;
  };

  it("leaves no empty cell on Base when no row needs one", () => {
    expect(cell({ frame: null })).toBe(false);
    expect(cell({ frame: null, frameReserve: true, tile: true })).toBe(false);
  });

  it("keeps the cell on Base to line rows up, and always on a frame", () => {
    expect(cell({ frame: null, frameReserve: true })).toBe(true);
    expect(cell({ frame: null, frameMarks: [1] })).toBe(true);
    expect(cell({ frame: 1 })).toBe(true);
    expect(cell({})).toBe(false);
  });
});

import { mount } from "@vue/test-utils";
import { describe, it, expect } from "vitest";
import BulkAddPanel from "../components/BulkAddPanel.vue";

describe("BulkAddPanel — pending work", () => {
  it("reports pending as soon as the box has text", async () => {
    // The host greys its own Save and warns before navigation on the strength
    // of this: users reach for the PAGE's Save and Cancel instead of the
    // panel's, and the typed batch was thrown away silently.
    const w = mount(BulkAddPanel, { props: { mode: "options", existingValues: [] } });
    expect(w.emitted("update:pending")?.[0]).toEqual([false]);
    await w.get("textarea").setValue("alpha\nbeta");
    const ev = w.emitted("update:pending") ?? [];
    expect(ev[ev.length - 1]).toEqual([true]);
    w.unmount();
  });

  it("clears pending when the box is emptied again", async () => {
    const w = mount(BulkAddPanel, { props: { mode: "options", existingValues: [] } });
    const ta = w.get("textarea");
    await ta.setValue("alpha");
    await ta.setValue("   ");
    const ev = w.emitted("update:pending") ?? [];
    expect(ev[ev.length - 1]).toEqual([false]);
    w.unmount();
  });

  it("clears pending on unmount, so a closed panel never blocks the page", async () => {
    // test-utils 2.6 stops recording emits once unmount starts, so listen
    // the way the host does.
    const seen: boolean[] = [];
    const w = mount(BulkAddPanel, {
      props: { mode: "options", existingValues: [], "onUpdate:pending": (v: boolean) => seen.push(v) },
    });
    await w.get("textarea").setValue("alpha");
    w.unmount();
    expect(seen[seen.length - 1]).toBe(false);
  });
});

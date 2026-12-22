import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import ContextWidget from "./ContextWidget.vue";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ items: [], total: 0 }), { status: 200 })));
});
afterEach(() => vi.unstubAllGlobals());

const ctx = (ids: string[]): string => JSON.stringify({
  version: 1,
  bundles: [],
  modules: [{
    id: "a884395e", _uid: "u1", type: "wildcard", enabled: true, entries: [], meta: { name: "Clothing state" },
    payload: { var_binding: "state", sub_categories: [], options: ids.map((id) => ({ id, value: "strap slip", weight: 1, sub_categories: [] })) },
  }],
});
const ids = (json: string | undefined): string[] =>
  (JSON.parse(json ?? "{}").modules?.[0]?.payload.options ?? []).map((o: { id: string }) => o.id);

describe("ContextWidget twin option ids", () => {
  it("writes the repaired ids back on load and on every reload of the same workflow", async () => {
    const changes: string[] = [];
    const twins = ctx(["b69dd9cb", "b69dd9cb"]);
    const w = mount(ContextWidget, {
      props: { nodeId: 1, initialJson: twins, upstreamVars: [], onChange: (j: string) => { changes.push(j); } },
    });
    const first = ids(changes.at(-1));
    expect(first[0]).toBe("b69dd9cb");
    expect(new Set(first).size).toBe(2);

    await w.setProps({ initialJson: changes.at(-1) });
    const settled = changes.length;
    await flushPromises();
    expect(changes.length).toBe(settled);

    await w.setProps({ initialJson: twins });
    await flushPromises();
    expect(changes.length).toBeGreaterThan(settled);
    expect(ids(changes.at(-1))).toEqual(first);
    w.unmount();
  });

  it("leaves a clean workflow alone", async () => {
    const changes: string[] = [];
    const w = mount(ContextWidget, {
      props: { nodeId: 1, initialJson: ctx(["b69dd9cb", "aaaa0001"]), upstreamVars: [], onChange: (j: string) => { changes.push(j); } },
    });
    await flushPromises();
    expect(changes).toEqual([]);
    w.unmount();
  });
});

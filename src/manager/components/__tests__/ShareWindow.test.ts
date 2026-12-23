import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import type { ModuleRow } from "../../api/types";

const push = vi.hoisted(() => vi.fn());
vi.mock("vue-router", () => ({ useRouter: () => ({ push }) }));

import ShareWindow from "../ShareWindow.vue";
import { useShareStore } from "../../import-export/share-store";
import { buildModulePublishable } from "../../import-export/single-row-publish";
import { useCategoryStore } from "../../stores/categoryStore";

const hat = {
  id: "aaaa0001", type: "wildcard", name: "Hat", description: "", category_id: null, tags: [], is_favorite: false,
  payload: { var_binding: "hat", options: [{ id: "o1", value: "beret", weight: 1 }] },
} as unknown as ModuleRow;

const CommunityFrame = { name: "CommunityFrame", props: ["target", "bare", "draft"], emits: ["navigate", "close"], template: "<i />" };
let wrap: VueWrapper;

describe("ShareWindow", () => {
  beforeEach(async () => {
    setActivePinia(createPinia());
    useCategoryStore().listed = true;
    push.mockReset();
    wrap = mount(ShareWindow, { global: { stubs: { CommunityFrame, teleport: true } } });
    await useShareStore().share(buildModulePublishable(hat, [hat]), [hat], []);
    await flushPromises();
  });
  afterEach(() => wrap.unmount());

  it("shows the Share form for the item, without the page's header", () => {
    expect(wrap.text()).toContain("Share Hat");
    const frame = wrap.getComponent(CommunityFrame);
    expect(frame.props()).toMatchObject({ target: { view: "publish" }, draft: { title: "Hat" } });
    expect(frame.props("bare")).not.toBe(false);
  });

  it("closes when the form is done, and opens the post in the Community tab", async () => {
    wrap.getComponent(CommunityFrame).vm.$emit("navigate", { view: "detail", slug: "me/hat" });
    await flushPromises();
    expect(push).toHaveBeenCalledWith("/community/p/me/hat");
    expect(useShareStore().open).toBe(false);
    expect(wrap.findComponent(CommunityFrame).exists()).toBe(false);
  });
});

import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { nextTick } from "vue";
import { beforeEach, describe, expect, it } from "vitest";
import IdentityCard from "../IdentityCard.vue";
import { useUiStore } from "../../stores/uiStore";

const make = (props: Record<string, unknown> = {}) => mount(IdentityCard, {
  props: { name: "Outfit", description: "What they wear", categoryId: null, tags: ["cloth"], varBinding: "outfit", saved: true, ...props },
  attachTo: document.body,
});
const line = (w: ReturnType<typeof make>) => w.find('[data-test="identity-summary"]');

describe("IdentityCard folding", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    document.body.innerHTML = "";
  });

  it("starts a saved item on one line and opens with Edit details", async () => {
    const w = make({ contentRating: "nsfw" });
    for (const t of ["Outfit", "$outfit", "cloth", "What they wear", "NSFW"]) expect(w.text()).toContain(t);
    expect(line(w).exists()).toBe(true);
    const btn = w.get('[data-test="identity-fold"]');
    expect(btn.text()).toBe("Edit details");
    await btn.trigger("click");
    await nextTick();
    expect(line(w).exists()).toBe(false);
    expect(document.activeElement?.getAttribute("data-test")).toBe("identity-fold");
    await w.get('[data-test="identity-fold"]').trigger("click");
    expect(line(w).exists()).toBe(true);
  });

  it("starts open for a new item, and for every item when the setting says so", () => {
    expect(line(make({ saved: false, name: "" })).exists()).toBe(false);
    useUiStore().setEditorDetails("open");
    expect(line(make()).exists()).toBe(false);
    setActivePinia(createPinia());
    expect(useUiStore().editorDetails).toBe("open");
  });

  it("stays folded while the editor loads, and opens when something needs fixing", async () => {
    const w = make({ name: "" });
    expect(line(w).exists()).toBe(true);
    await w.setProps({ name: "Outfit" });
    expect(line(w).exists()).toBe(true);
    await w.setProps({ varBindingError: "Used by another wildcard" });
    expect(line(w).exists()).toBe(false);
    await w.setProps({ varBindingError: "", name: "" });
    expect(line(w).exists()).toBe(false);
  });
});

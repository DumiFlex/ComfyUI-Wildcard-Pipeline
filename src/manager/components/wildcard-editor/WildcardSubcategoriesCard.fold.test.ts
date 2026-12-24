import { mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { expect, it } from "vitest";
import WildcardSubcategoriesCard from "./WildcardSubcategoriesCard.vue";

const make = (subCategories: string[], tagGroups: Record<string, string[]>) => mount(WildcardSubcategoriesCard, {
  props: { open: false, subCategories, tagGroups, tagGroupKinds: {}, varBinding: "x", options: [{ sub_categories: ["casual"] }, { sub_categories: ["casual", "formal"] }] },
  global: { plugins: [createPinia()] },
});

it("names the groups and how many options carry each tag while folded", () => {
  const text = make(["casual", "formal", "loose"], { formality: ["casual", "formal"] }).get('[data-test="subcat-collapsed"]').text().replace(/\s+/g, " ");
  expect(text).toMatch(/Sub-Categories ?formality ?casual ?2 ?formal ?1 ?ungrouped ?loose ?0/);
});

it("counts the tags that don't fit, and says when there are none", () => {
  const many = Array.from({ length: 20 }, (_, i) => `t${i}`);
  expect(make(many, {}).get('[data-test="subcat-collapsed"]').text()).toContain("+6 more");
  expect(make([], {}).get('[data-test="subcat-collapsed"]').text()).toContain("No sub-categories yet.");
});

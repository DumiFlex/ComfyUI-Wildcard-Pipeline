import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { defaultFileNameConfig, type FileNameConfig } from "../../extension/file-name";
import FileNameWidget from "./FileNameWidget.vue";

const last = (w: ReturnType<typeof mount>) => w.emitted("update:modelValue")?.at(-1)?.[0] as FileNameConfig;

describe("FileNameWidget", () => {
  it("shows the folders apart from the file name", () => {
    const w = mount(FileNameWidget, { props: { modelValue: defaultFileNameConfig(), preview: "Mira/day/red-coat" } });
    expect(w.findAll(".wp-fname__folder").map((f) => f.text())).toEqual(["Mira", "day"]);
    expect(w.get(".wp-fname__file").text()).toBe("red-coat");
  });

  it("names what nothing sets", () => {
    const w = mount(FileNameWidget, { props: { modelValue: defaultFileNameConfig(), missing: ["hat", "coat"] } });
    expect(w.get("[data-test=file-name-missing]").text()).toContain("$hat, $coat");
  });

  it("changes one setting and keeps the rest", async () => {
    const w = mount(FileNameWidget, { props: { modelValue: { template: "$a", separator: "-", max_length: 30 } } });
    await w.get("[data-test=file-name-sep-underscore]").trigger("click");
    expect(last(w)).toEqual({ template: "$a", separator: "_", max_length: 30 });
  });

  it("offers a variable only when there is one", async () => {
    const w = mount(FileNameWidget, { props: { modelValue: defaultFileNameConfig() } });
    expect(w.find("[data-test=file-name-add-var]").exists()).toBe(false);
    await w.setProps({ vars: ["hat"] });
    expect(w.find("[data-test=file-name-add-var]").exists()).toBe(true);
  });

  it("lists the last run's names, a long loop cut short", () => {
    const names = Array.from({ length: 9 }, (_, i) => `f/${i + 1}`);
    const w = mount(FileNameWidget, { props: { modelValue: defaultFileNameConfig(), lastNames: names, frame: { frame: 2, count: 9 } } });
    expect(w.findAll(".wp-fname__name")).toHaveLength(6);
    expect(w.text()).toContain("and 3 more");
    expect(w.get("[data-test=file-name-frame]").text()).toBe("frame 3 of 9");
  });
});

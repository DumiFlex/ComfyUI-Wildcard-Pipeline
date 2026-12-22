import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import DebugTrace from "./DebugTrace.vue";
import { buildModel } from "./debug-model";

const PREFS = readFileSync(resolve(__dirname, "../shared/display-prefs.css"), "utf8");

function mountTrace() {
  const model = buildModel({
    __wp_trace__: [{
      id: "a0000001", type: "wildcard", status: "ok", name: "World · Location",
      writes: [{ variable: "realm", value: "snow-covered cedar forest" }],
    }],
  });
  return mount(DebugTrace, {
    attachTo: document.body,
    props: {
      groups: [{ nodeId: "1", steps: model.steps, seed: "", seedSource: "" }],
      showGroupHeads: false,
      expanded: new Set<string>(),
      pinned: new Set<string>(),
      flashKey: null,
      warningsByStep: new Map(),
      uuidToName: new Map(),
      uuidToKind: new Map(),
      nodeInfo: () => ({ title: "", codename: "" }),
      canFocus: false,
      ctxActiveKey: null,
    },
  });
}

describe("DebugTrace with Type style set to Icon", () => {
  it("keeps the type cell and hides only its label", () => {
    const style = document.createElement("style");
    // jsdom doesn't apply rules inside @layer: use the kind-style ones alone.
    style.textContent = (PREFS.match(/^\.wp-kind-style-icon [^{]+\{[^}]*\}/gm) ?? []).join("\n");
    document.head.append(style);
    document.body.classList.add("wp-kind-style-icon");
    const w = mountTrace();
    try {
      const chip = w.get(".wp-dbg-step__kind");
      expect(getComputedStyle(chip.element).display).not.toBe("none");
      expect(getComputedStyle(chip.get(".wp-dbg-step__kind-label").element).display).toBe("none");
      expect(chip.find("i.pi").exists()).toBe(true);
      expect(chip.attributes("title")).toBe("wildcard");
    } finally {
      w.unmount();
      style.remove();
      document.body.classList.remove("wp-kind-style-icon");
    }
  });
});

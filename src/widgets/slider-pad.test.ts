import { describe, expect, it } from "vitest";
import { fitZoneInputs, type SliderPadHostNode } from "./slider-pad";
import { withZones } from "../extension/pad-zones";
import { padConfig } from "../extension/sliders";

function host(): SliderPadHostNode & { inputs: { name: string; label?: string }[] } {
  const node = {
    inputs: [{ name: "value" }, { name: "ctl_old00000" }] as { name: string; label?: string }[],
    addInput(name: string) { node.inputs.push({ name }); },
    removeInput(slot: number) { node.inputs.splice(slot, 1); },
  };
  return node as unknown as SliderPadHostNode & { inputs: { name: string; label?: string }[] };
}

describe("fitZoneInputs", () => {
  it("keeps one dot per zone with a dot, named after the zone", () => {
    const node = host();
    const names: string[] = [];
    const cfg = withZones(padConfig("", 2), [
      { id: "0000000a", name: "Portrait", mode: "bypass" },
      { id: "0000000b", name: "Groups only", mode: "mute", groups: ["G"], hide_dot: true },
    ]);
    fitZoneInputs(node, cfg, names);
    expect(node.inputs.map((i) => i.name)).toEqual(["value", "ctl_0000000a"]);
    expect(node.inputs[1]?.label).toBe("Portrait");
    expect(names).toEqual(["ctl_0000000a"]);
    fitZoneInputs(node, withZones(cfg, []), names);
    expect(node.inputs.map((i) => i.name)).toEqual(["value"]);
    expect(names).toEqual([]);
  });
});

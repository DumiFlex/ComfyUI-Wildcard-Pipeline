import { describe, expect, it } from "vitest";
import { PI_ICONS } from "@/kit/pi-icons";
import agentIcons from "../../../wp_agent/icons.json";

/**
 * `wp_agent/icons.json` is what the agent tools list and check icon names
 * against. It is the kit's own list, written out so Python can read it: after
 * a kit bump that adds icons, copy `PI_ICONS` over it.
 */
describe("the agent tools' icon list", () => {
  it("is the kit's", () => {
    expect([...agentIcons].sort()).toEqual([...PI_ICONS].sort());
  });
});

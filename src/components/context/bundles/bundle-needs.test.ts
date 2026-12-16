import { describe, expect, it } from "vitest";
import { cleanNeeds, missingNeeds, needsLabel, needsTitle } from "./bundle-needs";
import { buildBundleInsertion } from "./insert";

describe("bundle run-time needs", () => {
  const rain = { var: "rain", source: "toggle" as const, about: "rain on or off" };
  const shot = { var: "shot", source: "slider" as const };

  it("lists only the needs nothing upstream sets", () => {
    expect(missingNeeds([rain, shot], ["$rain", "hair"])).toEqual([shot]);
    expect(missingNeeds([rain], ["rain"])).toEqual([]);
    expect(missingNeeds(undefined, [])).toEqual([]);
  });

  it("says which node to add, one line each", () => {
    expect(needsLabel([rain, shot])).toBe("$rain $shot");
    expect(needsTitle([rain, shot])).toBe(
      "Add a WP Toggles switch that sets $rain above this Context (rain on or off).\n"
      + "Add a WP Slider that sets $shot above this Context.",
    );
  });

  it("keeps only well-formed rows", () => {
    expect(cleanNeeds([rain, { var: "x", source: "nope" }, null, { source: "loop" }, "y"]))
      .toEqual([rain]);
    expect(cleanNeeds("nope")).toEqual([]);
  });

  it("insert copies the library's needs onto the instance", () => {
    const entry = { id: "b1", name: "B", children: [], payload_hash: "h" };
    expect(buildBundleInsertion({ ...entry, requires: [rain] }, 0).bundleInstance.requires)
      .toEqual([rain]);
    expect(buildBundleInsertion(entry, 0).bundleInstance.requires).toBeUndefined();
  });
});

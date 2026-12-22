import { describe, expect, it } from "vitest";
import {
  defaultFileNameConfig, namesFromRun, parseFileNameConfig, underscoreNotes, underscoreRead,
} from "./file-name";

describe("WP File Name's value", () => {
  it("falls back to the defaults for anything it can't read", () => {
    expect(parseFileNameConfig("")).toEqual(defaultFileNameConfig());
    expect(parseFileNameConfig("null")).toEqual(defaultFileNameConfig());
    expect(parseFileNameConfig('{"separator":"/","max_length":"x"}')).toEqual(defaultFileNameConfig());
  });

  it("keeps an empty name and holds the length in range", () => {
    expect(parseFileNameConfig('{"template":"","separator":" ","max_length":9999}'))
      .toEqual({ template: "", separator: " ", max_length: 200 });
    expect(parseFileNameConfig('{"max_length":1}').max_length).toBe(5);
  });
});

describe("an underscore after a variable", () => {
  const known = new Set(["outfit", "outfit_top", "hat"]);

  it("reads the longest set name before it", () => {
    expect(underscoreRead("outfit_", known)).toBe("outfit");
    expect(underscoreRead("outfit_top_red", known)).toBe("outfit_top");
    expect(underscoreRead("outfit_top", known)).toBeNull();
    expect(underscoreRead("shoes_", known)).toBeNull();
  });

  it("tells the editor what each such read is", () => {
    expect(underscoreNotes("$outfit_$hat_%seed%/$shoes_x", known)).toEqual({
      outfit_: "Reads $outfit, then types “_”.",
      hat_: "Reads $hat, then types “_”.",
    });
  });
});

it("takes only text from a run's names", () => {
  expect(namesFromRun({ wp_file_name: ["a", 1, "b"] })).toEqual(["a", "b"]);
  expect(namesFromRun(null)).toEqual([]);
});

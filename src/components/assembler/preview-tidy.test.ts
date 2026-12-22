import { describe, expect, it } from "vitest";
import { tidyPreviewPieces } from "./preview-tidy";

const lit = (text: string) => ({ kind: "literal", text });
const v = (text: string, varName = "x") => ({ kind: "var", text, varName });
const join = (ps: Array<{ text: string }>) => ps.map((p) => p.text).join("");

describe("tidyPreviewPieces", () => {
  it("closes the gap an empty variable leaves, keeping chips", () => {
    const out = tidyPreviewPieces([v("average build", "build"), lit(", "), v("", "bust"), lit(", "), v("shoulder-length", "hair")]);
    expect(join(out)).toBe("average build, shoulder-length");
    expect(out.filter((p) => p.kind === "var" && p.text).map((p) => p.text)).toEqual(["average build", "shoulder-length"]);
  });

  it("tidies commas inside a value too (a combine that read an empty var)", () => {
    expect(join(tidyPreviewPieces([v("standing, , crossed arms, , navel"), lit(", "), v("smile")])))
      .toBe("standing, crossed arms, navel, smile");
  });

  it("drops edge commas and folds spaces, as the engine does", () => {
    expect(join(tidyPreviewPieces([v(""), lit(", "), v("dawn"), lit(",  "), v("")]))).toBe("dawn");
    expect(join(tidyPreviewPieces([lit("a  "), v("b"), lit(" , c")]))).toBe("a b, c");
  });

  it("drops a comma with only a full stop after it", () => {
    expect(join(tidyPreviewPieces([lit("a coat, "), v(""), lit(". Rain, ...")]))).toBe("a coat. Rain, ...");
  });

  it("leaves clean text alone", () => {
    const ps = [v("a"), lit(", "), v("b")];
    expect(tidyPreviewPieces(ps)).toEqual(ps);
    expect(tidyPreviewPieces([])).toEqual([]);
  });
});

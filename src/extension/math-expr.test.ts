import { describe, expect, it } from "vitest";
import corpus from "../../tests/fixtures/math-corpus.json";
import {
  MathError,
  evaluateMath,
  evaluateMathText,
  formatNumber,
  hasMathBlock,
  roundHalfUp,
} from "./math-expr";

function codeOf(src: string): string | null {
  try {
    evaluateMathText(src);
    return null;
  } catch (e) {
    return e instanceof MathError ? e.code : "not-a-math-error";
  }
}

describe("math corpus (shared with engine/syntax/math_expr.py)", () => {
  for (const c of corpus.cases as Array<{ expr: string; out?: string; error?: string }>) {
    it(c.expr || "<empty>", () => {
      if (c.error !== undefined) expect(codeOf(c.expr)).toBe(c.error);
      else expect(evaluateMathText(c.expr)).toBe(c.out);
    });
  }
});

describe("formatNumber / roundHalfUp", () => {
  it("never prints -0", () => {
    expect(formatNumber(-0)).toBe("0");
    expect(formatNumber(-1e-9)).toBe("0");
  });
  it("rounds from the shortest spelling, halves away from zero", () => {
    expect(roundHalfUp(2.675, 2)).toBe(2.68);
    expect(roundHalfUp(-2.5, 0)).toBe(-3);
    expect(roundHalfUp(5e-7, 6)).toBe(0.000001);
    expect(roundHalfUp(0, 3)).toBe(0);
    expect(formatNumber(123456.0000004)).toBe("123456");
  });
});

describe("limits", () => {
  it("refuses long and deep expressions", () => {
    expect(codeOf("1+".repeat(600) + "1")).toBe("too_long");
    expect(() => evaluateMath("(".repeat(100) + "1" + ")".repeat(100))).toThrow(MathError);
  });
});

describe("hasMathBlock", () => {
  it("finds closed blocks, also inside picks", () => {
    expect(hasMathBlock("a {= 1 + 2 } b")).toBe(true);
    expect(hasMathBlock("{red|{= $n * 2}}")).toBe(true);
    expect(hasMathBlock("{= 1 + 2")).toBe(false);
    expect(hasMathBlock("{word} { = 1}")).toBe(false);
  });
});

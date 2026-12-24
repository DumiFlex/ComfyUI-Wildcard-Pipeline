import { describe, expect, it } from "vitest";
import corpus from "../../tests/fixtures/secrets-corpus.json";
import { secretIn } from "./secrets-scan";

describe("secretIn", () => {
  it.each(corpus.cases.map((c) => [c.found, c.parts.join("")] as const))("%s", (found, text) => {
    expect(secretIn(text)).toBe(found);
  });
});

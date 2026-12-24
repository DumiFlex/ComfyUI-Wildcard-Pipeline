import { describe, it, expect } from "vitest";
import {
  CURRENT_SCHEMA_VERSION,
  MAX_KNOWN_SCHEMA_VERSION,
  COMBINE_REFS_SCHEMA_VERSION,
  PACK_SCHEMA_VERSION,
} from "@/manager/import-export/migrations";
import { MAX_KNOWN_SCHEMA_VERSION as MAX_KNOWN_VIA_INSTALL } from "@/manager/import-export/install";
import { schemaVersionForPayload } from "@/manager/import-export/single-row-publish";

/**
 * Pins the deliberate fork between the two schema constants (see
 * `docs/superpowers/specs/2026-06-14-schema-gate-max-known-version-design.md`):
 *
 *   - CURRENT_SCHEMA_VERSION = 2  — head of the migration chain (v2→v3
 *     through v17→v18 are no-ops, so the chain genuinely stops at 2).
 *   - MAX_KNOWN_SCHEMA_VERSION = 18 — highest version this runtime can READ +
 *     WRITE; the value advertised to the community publish-gate / boot
 *     catalog-probe.
 *
 * The community gate predicate is `hostSchema < minCompatible` where
 * `minCompatible = max(breaking versions) = 3`. Advertising CURRENT (2)
 * fails the gate (`2 < 3`); advertising MAX_KNOWN (18) clears it.
 */
describe("schema-version fork: MAX_KNOWN vs CURRENT", () => {
  it("CURRENT_SCHEMA_VERSION is the migration-chain head (2)", () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(2);
  });

  it("MAX_KNOWN_SCHEMA_VERSION is the support ceiling (18)", () => {
    expect(MAX_KNOWN_SCHEMA_VERSION).toBe(18);
  });

  it("the ceiling is strictly above the chain head (the whole point of the fork)", () => {
    expect(MAX_KNOWN_SCHEMA_VERSION).toBeGreaterThan(CURRENT_SCHEMA_VERSION);
  });

  it("MAX_KNOWN reaches the bridge via the install.ts re-export (same path as CURRENT)", () => {
    // main.ts imports the advertised constant from `./import-export/install`,
    // not migrations.ts directly — so the value the host bridge advertises is
    // whatever install.ts re-exports. Pin that it is MAX_KNOWN, identical to
    // the source-of-truth constant.
    expect(MAX_KNOWN_VIA_INSTALL).toBe(MAX_KNOWN_SCHEMA_VERSION);
    expect(MAX_KNOWN_VIA_INSTALL).toBe(18);
  });

  it("a plain v2-content payload still stamps at the chain head (unchanged)", () => {
    // No SP2b grammar, no target_select reach → content version is the
    // baseline. The fork must not perturb content stamping.
    expect(schemaVersionForPayload({ template: "a {red|blue} c" })).toBe(
      CURRENT_SCHEMA_VERSION,
    );
  });

  it("drift-guard: MAX_KNOWN covers the highest version schemaVersionForPayload can stamp", () => {
    // Build a payload exercising the highest feature the runtime knows how to
    // content-stamp today: a bundle holding a wildcard with a fallback option
    // next to a derivation with an AND / OR group holding a NOT-toggled
    // "does not contain" test and an "Add to negative" action, plus a
    // wildcard use whose pool filter reads `$model_variant` and a test on
    // `rain.bool`, a slider number read `shot.num`, a math block in the
    // action, a `.prev` read kept across frames, a run-time need and a
    // combine picking from a wildcard with `@{…}` → stamps
    // COMBINE_REFS_SCHEMA_VERSION (17).
    const highestFeaturePayload = { children: [{
      id: "wc-001abc",
      type: "wildcard",
      payload: { var_binding: "w", options: [{ id: "o1", value: "x", fallback: true }] },
      instance: { category_filter: "$model_variant and not nsfw" },
    }, {
      id: "dv-001abc",
      type: "derivation",
      payload: {
        rules: [{
          id: "r1",
          branches: [{
            condition: {
              match: "all",
              conditions: [
                { var: "a", op: "equals", value: "1" },
                { var: "b", op: "not_contains", value: "2" },
                { var: "rain.bool", op: "equals", value: "true" },
                { var: "shot.num", op: "equals", value: "0.5" },
              ],
            },
            action: { target_var: "c", mode: "negative", value: "{= $shot.num * 3}" },
            extra_actions: [{ target_var: "n", mode: "replace", value: "{= $n.prev + 1}", keep: true }],
          }],
        }],
      },
    }, {
      id: "cb-001abc",
      type: "combine",
      payload: { template: "a @{a1b2c3d4} hat", output_var: "line", input_vars: [] },
    }], requires: [{ var: "rain", source: "toggle", about: "rain on or off" }] };
    const stamped = schemaVersionForPayload(highestFeaturePayload);
    expect(stamped).toBe(COMBINE_REFS_SCHEMA_VERSION);

    // The mechanical maintenance contract from the spec: if someone teaches
    // schemaVersionForPayload a higher stamp without bumping MAX_KNOWN, update
    // `highestFeaturePayload` above to exercise it — this assertion then fails
    // until MAX_KNOWN_SCHEMA_VERSION is bumped to match.
    expect(MAX_KNOWN_SCHEMA_VERSION).toBeGreaterThanOrEqual(stamped);
    // Packs are stamped by `buildShareDraft`, not by content.
    expect(MAX_KNOWN_SCHEMA_VERSION).toBeGreaterThanOrEqual(PACK_SCHEMA_VERSION);
  });
});

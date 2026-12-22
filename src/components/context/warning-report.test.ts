import { describe, expect, it } from "vitest";
import type { ModuleEntry } from "../../widgets/_shared";
import { warningReport } from "./warning-report";

const row = (id: string, name: string, extra: Partial<ModuleEntry> = {}): ModuleEntry => ({
  id, _uid: `${id}u`, type: "wildcard", enabled: true, meta: { name },
  entries: [], payload: { var_binding: name.toLowerCase(), options: [] }, ...extra,
} as unknown as ModuleEntry);

describe("warningReport", () => {
  it("names the row, its warnings, the rows around it and what reaches the node", () => {
    const rows = [row("aaaa0001", "Mood"), row("aaaa0002", "Hat", { enabled: false })];
    const text = warningReport(rows[1], "writes $hat twice\nmissing $sky", rows, ["style", "$light"]);
    expect(text).toContain("Row 2 of a WP Context node");
    expect(text).toContain("- writes $hat twice\n- missing $sky");
    expect(text).toContain('The row\'s settings: {"var_binding":"hat"');
    expect(text).toContain("1. wildcard [[aaaa0001#Mood]]");
    expect(text).toContain("2. wildcard [[aaaa0002#Hat]] (switched off)");
    expect(text).toContain("Set by nodes before it: $style, $light");
  });

  it("keeps the rows around the one asked about on a long node", () => {
    const rows = Array.from({ length: 120 }, (_, i) => row(i.toString(16).padStart(8, "0"), `R${i}`));
    const text = warningReport(rows[100], "w", rows, []);
    expect(text).toContain("40 of 120");
    expect(text).toContain("101. wildcard");
    expect(text).not.toContain("\n1. wildcard");
    expect(text.length).toBeLessThanOrEqual(4800);
  });
});

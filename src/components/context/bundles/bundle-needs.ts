/**
 * A bundle's run-time needs (schema v16): the canvas nodes it reads, such as
 * a WP Toggles switch that sets `$rain`. The library bundle lists them in
 * `requires`; insert copies them onto the BundleInstance so the header can
 * say which ones nothing above this Context sets yet.
 */
import type { BundleNeed } from "../../../widgets/_shared";

export const NEED_NODE: Record<BundleNeed["source"], string> = {
  toggle: "WP Toggles switch",
  slider: "WP Slider",
  injector: "WP Context Injector row",
  loop: "WP Context Loop",
  model: "WP Model Info node",
};

/** The needs nothing upstream of this Context sets. */
export function missingNeeds(
  requires: readonly BundleNeed[] | undefined,
  upstreamVars: readonly string[],
): BundleNeed[] {
  if (!requires || requires.length === 0) return [];
  const have = new Set(upstreamVars.map((v) => v.replace(/^\$/, "")));
  return requires.filter((n) => !have.has(n.var));
}

/** One line per missing need, for the badge's tooltip. */
export function needsTitle(missing: readonly BundleNeed[]): string {
  return missing
    .map((n) => `Add a ${NEED_NODE[n.source]} that sets $${n.var} above this Context`
      + (n.about ? ` (${n.about})` : "") + ".")
    .join("\n");
}

/** The library's list as stored on an instance: only well-formed rows. */
export function cleanNeeds(raw: unknown): BundleNeed[] {
  if (!Array.isArray(raw)) return [];
  const out: BundleNeed[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const { var: v, source, about } = r as Record<string, unknown>;
    if (typeof v !== "string" || !v || typeof source !== "string" || !(source in NEED_NODE)) continue;
    out.push({ var: v, source: source as BundleNeed["source"],
      ...(typeof about === "string" && about ? { about } : {}) });
  }
  return out;
}

/** The badge text: the variables, e.g. "$rain $shot". */
export function needsLabel(missing: readonly BundleNeed[]): string {
  return missing.map((n) => "$" + n.var).join(" ");
}

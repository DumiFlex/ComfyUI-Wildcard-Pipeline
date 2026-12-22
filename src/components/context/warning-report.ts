/**
 * What a Context row's warning is about, as short text for the assistant:
 * the warning, the row, the node's rows in run order and what reaches the
 * node from before it. Pure.
 */
import type { ModuleEntry } from "../../widgets/_shared";
import type { ChainModule } from "../../extension/constraint-pairs";
import { summaryFor } from "./module-summary";

const MAX_ROWS = 40;
const MAX_VARS = 60;
const MAX_SETTINGS = 900;
/** What fits beside a question in one chat message. */
const MAX_REPORT = 4800;

function rowLine(m: ModuleEntry, i: number, modules: ModuleEntry[], chain?: ChainModule[]): string {
  const name = (m.meta?.name || m.type).replace(/[[\]#]/g, " ");
  const sum = String(summaryFor(modules, m, chain)).replace(/\s+/g, " ").slice(0, 140);
  const off = m.enabled ? "" : " (switched off)";
  return `${i + 1}. ${m.type.replace("_", " ")} [[${m.id}#${name}]]${off}${sum ? `: ${sum}` : ""}`;
}

/** What the row itself holds: ids and colours say nothing to the assistant. */
function settings(m: ModuleEntry): string {
  const skip = new Set(["id", "color", "icon"]);
  const strip = (k: string, v: unknown): unknown => (skip.has(k) && typeof v === "string" ? undefined : v);
  const text = JSON.stringify({ ...m.payload, ...(Object.keys(m.instance ?? {}).length ? { on_this_node: m.instance } : {}) }, strip);
  return text.length > MAX_SETTINGS ? `${text.slice(0, MAX_SETTINGS)}…` : text;
}

export function warningReport(
  m: ModuleEntry, warning: string, modules: ModuleEntry[], upstream: readonly string[], chain?: ChainModule[],
): string {
  const at = modules.indexOf(m);
  const rows = modules.map((r, i) => rowLine(r, i, modules, chain));
  // A long node: keep the rows around the one asked about.
  const from = Math.max(0, Math.min(at - MAX_ROWS / 2, rows.length - MAX_ROWS));
  const shown = rows.slice(from, from + MAX_ROWS);
  const vars = upstream.slice(0, MAX_VARS).map((v) => `$${v.replace(/^\$/, "")}`).join(", ");
  const more = upstream.length > MAX_VARS ? `, and ${upstream.length - MAX_VARS} more` : "";
  return [
    `Row ${at + 1} of a WP Context node, before a run. Its warnings:`,
    ...warning.split("\n").map((l) => `- ${l}`),
    `The row's settings: ${settings(m)}`,
    `The node's rows in run order${shown.length < rows.length ? ` (${shown.length} of ${rows.length})` : ""}:`,
    ...shown,
    vars ? `Set by nodes before it: ${vars}${more}` : "No node before it sets a variable.",
  ].join("\n").slice(0, MAX_REPORT);
}

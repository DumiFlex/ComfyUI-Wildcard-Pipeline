/**
 * A run as short plain text for the assistant: what warned, what every
 * variable ended up as, and each step with why it came out so (odds,
 * filters, the branch that fired, constraints). Leads with one warning and
 * its step when the question is about that. Pure.
 */
import {
  ruleActions, VALUELESS_OPS, type DebugModel, type RawCondition, type RawDetail, type TraceStep, type WarningRow,
} from "./debug-model";

/** What fits beside a question in one chat message. */
export const MAX_REPORT = 4800;

const cut = (s: string, n = 140): string => {
  const one = s.replace(/\s+/g, " ").trim();
  return one.length > n ? `${one.slice(0, n - 1)}…` : one;
};
const quote = (s: string, n?: number): string => (s.trim() ? `"${cut(s, n)}"` : "empty");
const show = (v: unknown): string => (typeof v === "string" ? v : JSON.stringify(v) ?? "");

function stepName(s: TraceStep): string {
  const name = s.name || (s.bindings[0] ? `$${s.bindings[0]}` : "");
  const id = /^[0-9a-f]{8}$/.test(s.id) ? ` [[${s.id}#${(name || s.kindLabel).replace(/[[\]#]/g, " ")}]]` : name ? ` ${name}` : "";
  return `${s.kindLabel}${id}`;
}

function condition(c: RawCondition): string {
  if (c.conditions?.length) return `(${c.conditions.map(condition).join(c.match === "any" ? " or " : " and ")})`;
  const value = VALUELESS_OPS.has(c.op ?? "") ? "" : ` ${quote(show(c.value), 50)}`;
  return `$${c.var ?? "?"} ${c.op ?? "?"}${value} (was ${quote(show(c.actual ?? ""), 50)}: ${c.result ? "yes" : "no"})`;
}

const CUTS: Record<string, string> = {
  filter: "filtered out", toggle: "switched off on the node", constraint: "excluded by a constraint",
  backward: "ruled out by a later wildcard", weight: "weight 0",
};

function facts(d: RawDetail, full: boolean): string[] {
  const out: string[] = [];
  if (typeof d.live === "number" && typeof d.pool === "number") out.push(`${d.live} of ${d.pool} options could roll`);
  if (typeof d.chance === "number") out.push(`this pick had ${Math.round(d.chance * (d.chance <= 1 ? 100 : 1))}%`);
  if (d.filter) out.push(`filter ${quote(d.filter, 60)}`);
  if (d.match_variable) out.push(`matches $${d.match_variable.replace(/^\$/, "")}`);
  if (d.fallback) out.push("took the fallback, nothing else was left");
  if (d.held) out.push("held from the first frame");
  if (d.locked_seed) out.push("seed locked on the row");
  if (d.locked_value) out.push("value locked on the row");
  if (d.source === "override") out.push("values changed on the node");
  if (d.toggled_off?.length) out.push(`switched off: ${cut(d.toggled_off.join(", "), 80)}`);
  for (const [k, v] of Object.entries(d.reads ?? {})) if (v === null) out.push(`nothing set $${k}`);
  if (full && d.options?.length) {
    const lost = d.options.filter((o) => o.cut);
    const rows = lost.slice(0, 12).map((o) => `${quote(o.value ?? "", 50)} ${CUTS[o.cut ?? ""] ?? o.cut}`);
    if (rows.length) out.push(`could not roll: ${rows.join("; ")}${lost.length > 12 ? `; and ${lost.length - 12} more` : ""}`);
  }
  return out;
}

/** What the constraints that reached a wildcard did to its odds: reaching it
 *  changes nothing when no rule names the source's pick, and a model that
 *  isn't told so makes a boost up. "" when the run kept no weights. */
function reweighted(d: RawDetail | null): string {
  if (!d?.options?.length) return "";
  const moved = d.options.flatMap((o) => {
    const was = o.override ?? o.base;
    if (o.cut === "constraint") return [`${quote(o.value ?? "", 40)} ruled out`];
    if (o.cut || o.weight == null || was == null || o.weight === was) return [];
    return [`${quote(o.value ?? "", 40)} weight ${was} to ${+o.weight.toFixed(3)}`];
  });
  if (moved.length) return `that changed ${moved.slice(0, 8).join(", ")}${moved.length > 8 ? ` and ${moved.length - 8} more` : ""}`;
  return d.options_more ? "" : "that changed no option's odds, so no rule fits this pick";
}

function rules(d: RawDetail, full: boolean): string[] {
  return (d.rules ?? []).flatMap((r, i) => {
    if (r.disabled) return full ? [`rule ${i + 1} is off`] : [];
    const fired = r.fired === "else" ? "otherwise" : typeof r.fired === "number" ? `branch ${r.fired + 1}` : "";
    const did = ruleActions(r).map((a) => `${a.mode ?? "replace"} $${(a.target ?? "?").replace(/^\$/, "")} ${quote(a.value ?? "", 60)}`);
    const tests = full ? (r.branches ?? []).flatMap((b) => (b.condition ? [condition(b.condition)] : [])) : [];
    return [`rule ${i + 1}: ${fired ? `${fired} fired${did.length ? `, ${did.join(", ")}` : ""}` : "nothing fired"}${tests.length ? `; tests ${tests.join(" / ")}` : ""}`];
  });
}

function stepLine(s: TraceStep, full = false): string {
  const wrote = s.writes.map((w) => `$${w.variable} = ${quote(w.value, full ? 300 : 90)}${w.negative ? ` (negative ${quote(w.negative, 80)})` : ""}`);
  const why = [
    ...(s.status === "ok" ? [] : [s.statusLabel || s.status]),
    ...(s.error ? [`error: ${cut(s.error, 200)}`] : []),
    ...(s.detail ? [...facts(s.detail, full), ...rules(s.detail, full)] : []),
    ...(s.constraint ? [`${s.constraint.source} to ${s.constraint.target}, reached ${s.constraint.hits ?? 0} (${s.constraint.reach})`] : []),
    ...s.appliedBy.map((a) => `reached by ${a.name || "a constraint"} while ${a.source} was ${quote(a.sourceValue, 50)}`),
    ...(s.appliedBy.length ? [reweighted(s.detail)].filter(Boolean) : []),
  ];
  return `${s.order}. ${stepName(s)}${wrote.length ? ` → ${wrote.join(", ")}` : ""}${why.length ? `. ${why.join("; ")}` : ""}`;
}

function warningLine(w: WarningRow, model: DebugModel): string {
  const s = w.stepKey ? model.steps.find((x) => x.key === w.stepKey) : undefined;
  return `- ${w.severity}: ${w.label}${w.detailText ? ` (${w.detailText})` : ""}. ${cut(w.message, 260)}${s ? ` At step ${s.order}, ${stepName(s)}.` : ""}`;
}

export interface ReportOptions {
  /** The warning the question is about. */
  focus?: WarningRow | undefined;
  /** "frame 3 / 8", when Debug holds several. */
  frame?: string | undefined;
}

/** The report, at most `MAX_REPORT` characters: what doesn't fit is counted. */
export function runReport(model: DebugModel, opts: ReportOptions = {}): string {
  const lines: string[] = [];
  let left = MAX_REPORT;
  const add = (line: string): boolean => {
    if (line.length + 1 > left - 60) return false;
    lines.push(line);
    left -= line.length + 1;
    return true;
  };
  const list = (title: string, rows: string[], what: string): void => {
    if (!rows.length || !add(title)) return;
    const n = rows.findIndex((r) => !add(r));
    if (n >= 0) {
      const more = `- and ${rows.length - n} more ${what}`;
      lines.push(more);
      left -= more.length + 1;
    }
  };
  const { focus } = opts;
  add([opts.frame, model.runSeed.value ? `${model.runSeed.label} ${model.runSeed.value}` : "", `${model.steps.length} steps`].filter(Boolean).join(", "));
  if (focus) {
    const step = focus.stepKey ? model.steps.find((s) => s.key === focus.stepKey) : undefined;
    add(`The warning asked about:\n${warningLine(focus, model)}`);
    if (step) add(`Its step in full:\n${stepLine(step, true)}`);
  }
  const rank = { error: 0, warning: 1, info: 2 };
  list(focus ? "Other warnings:" : "Warnings:", model.warnings.filter((w) => w !== focus)
    .sort((a, b) => rank[a.severity] - rank[b.severity]).map((w) => warningLine(w, model)), "warnings");
  if (!model.warnings.length) add("No warnings.");
  list("Variables at the end:", model.variables.filter((v) => !v.internal).map((v) =>
    `- $${v.name} = ${quote(v.value)}${v.writeCount > 1 ? ` (written ${v.writeCount} times)` : ""}`), "variables");
  list("Steps in run order:", model.steps.map((s) => stepLine(s)), "steps");
  return lines.join("\n");
}

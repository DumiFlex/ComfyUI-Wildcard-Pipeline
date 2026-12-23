/**
 * **Check with AI** on the Wildcard packs review: the requests a converted
 * pack is cut into, what comes back, and how the ticked suggestions become
 * options of the next conversion (`engine/ai/import_check.py`).
 */
import type { AiImportFix, AiImportLines, AiImportPlan, AiImportRow } from "../api/types";
import type { RawPayload } from "./migrations";
import {
  describeNote, noteNeedsAttention, renameAxis,
  type PlanItem, type WildcardFilesReport, type WildcardFixLine, type WildcardImportOptions,
} from "./wildcard-files";

export const LINES_PER_CALL = 12;
export const ROWS_PER_CALL = 30;
/** Wildcards looked at in one check; the rest keep what they have. */
export const MAX_ROWS = 300;

export type SuggestionKind = "fix" | "name" | "group" | "join" | "apart";

export interface Suggestion {
  key: string;
  kind: SuggestionKind;
  /** The wildcard it is in, or what it is about. */
  where: string;
  before: string;
  after: string;
  why: string;
  on: boolean;
  /** This suggestion, added to the options. */
  add: (o: WildcardImportOptions) => WildcardImportOptions;
}

interface Row {
  id: string;
  name: string;
  payload?: {
    options?: Array<{ value?: string }>;
    sub_categories?: string[];
    tag_groups?: Record<string, string[]>;
  };
}

const rowsOf = (payload: RawPayload): Row[] =>
  (Array.isArray(payload.wildcards) ? payload.wildcards : []) as unknown as Row[];

function chunk<T>(list: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));
}

export function packWildcards(payload: RawPayload): Array<{ id: string; name: string; tags: string[] }> {
  return rowsOf(payload).map((r) => ({ id: r.id, name: r.name, tags: r.payload?.sub_categories ?? [] }));
}

/** The wildcards worth a look, as the model sees them: the ones a user meets
 *  first and the merged ones, then plain lists by name, so the parts of one
 *  list (`hair_red`, `hair_blonde`) sit in one request. */
export function planRows(report: WildcardFilesReport, payload: RawPayload): AiImportRow[] {
  const byId = new Map(rowsOf(payload).map((r) => [r.id, r]));
  const first = (p: PlanItem): number => (p.role === "entry" || p.merged_from ? 0 : p.role === "composition" ? 1 : 2);
  return report.plan
    .filter((p) => byId.has(p.id) && !p.children && ["entry", "composition", "vocabulary"].includes(p.role))
    .sort((a, b) => first(a) - first(b) || a.name.localeCompare(b.name))
    .map((p) => {
      const row = byId.get(p.id)?.payload ?? {};
      return {
        id: p.id, name: p.name, options: p.options,
        samples: (row.options ?? []).slice(0, 4).map((o) => o.value ?? ""),
        single: !p.merged_from && p.role !== "entry",
        ...(p.merged_from ? { lists: p.merged_from.slice(0, 12).map((m) => m.name) } : {}),
        ...(p.merged_from ? { groups: Object.entries(row.tag_groups ?? {}).map(([name, tags]) => ({ name, tags: tags.slice(0, 8) })) } : {}),
      };
    });
}

export const lineCalls = (report: WildcardFilesReport): WildcardFixLine[][] => chunk(report.fix_lines ?? [], LINES_PER_CALL);
export const planCalls = (rows: AiImportRow[]): AiImportRow[][] => chunk(rows.slice(0, MAX_ROWS), ROWS_PER_CALL);

export function summaryBody(report: WildcardFilesReport, payload: RawPayload, pack: string) {
  const byId = new Map(rowsOf(payload).map((r) => [r.id, r]));
  const order = (p: PlanItem): number => (p.role === "entry" || p.role === "stack" ? 0 : 1);
  return {
    pack,
    counts: `${report.wildcards} wildcards with ${report.options} options, ${report.plan.filter((p) => order(p) === 0).length} of them build a whole prompt.`,
    rows: [...report.plan].sort((a, b) => order(a) - order(b) || b.referenced_by - a.referenced_by).slice(0, 25).map((p) => ({
      id: p.id, name: p.name, role: p.role as string,
      samples: p.samples?.length ? p.samples.slice(0, 2) : (byId.get(p.id)?.payload?.options ?? []).slice(0, 2).map((o) => o.value ?? ""),
    })),
    lost: report.notes.filter((n) => noteNeedsAttention(n.kind)).map((n) => `${describeNote(n.kind)} (${n.count})`),
  };
}

export function fixSuggestions(got: AiImportLines): Suggestion[] {
  return got.fixes.map((f: AiImportFix) => ({
    key: `fix:${f.option}`, kind: "fix", where: f.name, before: f.before, after: f.after,
    why: f.text === null ? "Only a command, nothing to print" : "", on: true,
    add: (o) => ({ ...o, repairs: { ...o.repairs, [f.option]: f.text } }),
  }));
}

/** Names and tag groups start ticked. Joining or splitting lists changes the
 *  pack's shape, so those wait for the user's own tick. */
export function planSuggestions(got: AiImportPlan, plan: PlanItem[]): Suggestion[] {
  const item = (id: string): PlanItem | undefined => plan.find((p) => p.id === id);
  return [
    ...got.names.map((n): Suggestion => ({
      key: `name:${n.id}`, kind: "name", where: "", before: n.before, after: n.after, why: "", on: true,
      add: (o) => ({ ...o, names: { ...o.names, [n.id]: n.after } }),
    })),
    ...got.groups.map((g): Suggestion => ({
      key: `group:${g.id}:${g.before}`, kind: "group", where: g.wildcard, before: g.before, after: g.after,
      why: g.tags.join(", "), on: true,
      add: (o) => ({ ...o, axisNames: renameAxis(o.axisNames ?? {}, item(g.id)?.axis_key ?? g.wildcard, g.before, g.after) }),
    })),
    ...got.joins.map((j): Suggestion => ({
      key: `join:${Object.keys(j.members).join()}`, kind: "join", where: "", before: j.lists.join(", "), after: j.name,
      why: j.why, on: false,
      add: (o) => ({ ...o, joins: [...(o.joins ?? []), { name: j.name, group: j.group, members: j.members }] }),
    })),
    ...got.apart.map((a): Suggestion => ({
      key: `apart:${a.id}`, kind: "apart", where: "", before: a.name, after: `${a.lists.length} separate wildcards`,
      why: a.why, on: false,
      add: (o) => {
        const p = item(a.id);
        const key = p?.separate_key ?? p?.merge_root;
        return key ? { ...o, keepSeparate: [...new Set([...(o.keepSeparate ?? []), key])] } : o;
      },
    })),
  ];
}

/** Add what one request brought; two requests may think of the same name. */
export function addSuggestions(have: Suggestion[], more: Suggestion[]): Suggestion[] {
  const out = [...have];
  const named = (s: Suggestion): boolean => s.kind === "name" || s.kind === "join";
  for (const s of more) {
    if (out.some((x) => x.key === s.key || (named(s) && named(x) && x.after.toLowerCase() === s.after.toLowerCase()))) continue;
    out.push(s);
  }
  return out;
}

export const withSuggestions = (o: WildcardImportOptions, list: Suggestion[]): WildcardImportOptions =>
  list.filter((s) => s.on).reduce((acc, s) => s.add(acc), o);

/** The parts of the options a check can change, for Undo. */
export function checkParts(o: WildcardImportOptions): WildcardImportOptions {
  return { names: o.names, repairs: o.repairs, joins: o.joins, axisNames: o.axisNames, keepSeparate: o.keepSeparate };
}

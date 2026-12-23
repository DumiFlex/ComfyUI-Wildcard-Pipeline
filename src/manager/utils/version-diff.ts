/**
 * What an item changed since one of its saved versions (Version history):
 * the same old → new views the assistant's change cards draw, a short count
 * of them, and one option put back the way it was.
 *
 * Pure; `components/HistoryPanel.vue` draws it.
 */
import type { AiChatProposal, ModuleHistoryEntry, ModuleType } from "../api/types";
import { cardViews } from "../composables/card-views";
import { infoView } from "../composables/card-views/info";
import type { CardView, CardViewContext } from "../composables/card-views/types";
import { objects, strings, type Obj } from "../composables/card-views/util";
import { optionsView } from "../composables/card-views/wildcard";
import { changesOnly } from "./review";

/** An item as the editor has it now. */
export interface VersionNow {
  type: ModuleType;
  name: string;
  description: string;
  category_id: string | null;
  tags: string[];
  payload: Record<string, unknown>;
}

type Details = Pick<ModuleHistoryEntry, "name" | "description" | "category_id" | "tags">;

const detailsOf = (v: Details) => ({
  name: v.name, description: v.description ?? "", category_id: v.category_id ?? null, tags: v.tags ?? [],
});

/** What changed from a saved version to now, only the parts that differ. */
export function versionViews(entry: ModuleHistoryEntry, now: VersionNow, ctx: CardViewContext = {}): CardView[] {
  const op: AiChatProposal["op"] = {
    op: "update", kind: "module", type: now.type, id: "", name: now.name,
    body: { ...detailsOf(now), payload: now.payload },
    before: { ...detailsOf(entry), payload: entry.payload },
  };
  const views = now.type === "wildcard"
    ? [infoView(op, ctx), optionsView(entry.payload, now.payload)]
    : cardViews({ pid: "", tool: "", title: "", summary: "", preview: [], warnings: [], after: null, op }, ctx);
  return views.filter((v): v is CardView => v !== null).map(changesOnly);
}

const NOUN: Partial<Record<CardView["kind"], string>> = {
  options: "option", values: "value", constraint: "rule", derivation: "rule",
};
const FIELD: Record<string, string> = { Name: "name", Description: "description", Tags: "tags", Category: "category" };

function counts(changes: Array<string | undefined>, noun: string): string[] {
  return (["added", "removed", "changed"] as const).flatMap((c) => {
    const n = changes.filter((x) => x === c).length;
    return n ? [`${n} ${noun}${n === 1 ? "" : "s"} ${c}`] : [];
  });
}

/** "2 options added, 1 option changed, tags changed"; "" for no change. */
export function versionSummary(views: readonly CardView[]): string {
  const parts = views.flatMap((v): string[] => {
    if (v.kind === "info") return [`${v.rows.map((r) => FIELD[r.label] ?? r.label.toLowerCase()).join(", ")} changed`];
    const noun = NOUN[v.kind];
    if (v.kind === "derivation") return counts(v.ruleChanges ?? [], noun ?? "rule");
    if (v.kind === "text-diff") return [`${v.rows.map((r) => r.label.toLowerCase()).join(", ")} changed`];
    if (v.kind === "options" || v.kind === "values" || v.kind === "constraint") {
      const fields = "fields" in v ? v.fields ?? [] : [];
      return [...counts(v.rows.map((r) => r.change), noun ?? "row"),
        ...(fields.length ? [`${fields.map((f) => f.label.toLowerCase()).join(", ")} changed`] : [])];
    }
    return [];
  });
  return parts.join(", ");
}

/** The version with only its details, or only its content, put back. */
export function onlyPart(entry: ModuleHistoryEntry, now: VersionNow, part: "details" | "content"): ModuleHistoryEntry {
  return part === "details"
    ? { ...entry, payload: now.payload }
    : { saved_at: entry.saved_at, ...detailsOf(now), payload: entry.payload };
}

/** What the editor has now with one wildcard option as it was in `entry`:
 *  a new one goes, a removed one comes back where it stood, a changed one
 *  gets its old text, weight and tags. */
export function takeBackOption(entry: ModuleHistoryEntry, now: VersionNow, id: string): ModuleHistoryEntry {
  const was = objects(entry.payload.options);
  const cur = objects(now.payload.options);
  const old = was.find((o) => String(o.id) === id);
  const has = cur.some((o) => String(o.id) === id);
  let options: Obj[];
  if (!old) options = cur.filter((o) => String(o.id) !== id);
  else if (has) options = cur.map((o) => (String(o.id) === id ? old : o));
  else {
    // After the nearest earlier neighbour that is still there.
    const before = was.slice(0, was.indexOf(old)).map((o) => String(o.id)).reverse();
    const after = before.find((x) => cur.some((o) => String(o.id) === x));
    const at = after === undefined ? 0 : cur.findIndex((o) => String(o.id) === after) + 1;
    options = [...cur.slice(0, at), old, ...cur.slice(at)];
  }
  // One fallback at most: an option put back as the fallback takes it over.
  if (old?.fallback === true) {
    options = options.map((o) => {
      if (o === old || o.fallback !== true) return o;
      const { fallback: _gone, ...rest } = o;
      void _gone;
      return rest;
    });
  }
  const tags = strings(now.payload.sub_categories);
  const back = strings(old?.sub_categories).filter((t) => !tags.includes(t));
  return {
    saved_at: entry.saved_at, ...detailsOf(now),
    payload: { ...now.payload, options, sub_categories: [...tags, ...back] },
  };
}

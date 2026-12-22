/**
 * A wildcard card's changes, one by one, against the open editor's draft:
 * which options it adds, changes or removes, which other fields it sets,
 * and each of them put into (or taken back out of) the draft.
 *
 * The draft is never touched by a change nobody kept, and keeping one only
 * writes what that change is about: an edit the user made to another part
 * of the same option stays.
 *
 * Pure; `composables/usePageReview.ts` holds the state.
 */
import type { AiChatOp, WildcardOption } from "../api/types";
import type { OptionDiffRow } from "../composables/card-views/types";
import { isObj, strings } from "../composables/card-views/util";
import { optionRows, optionsIn } from "../composables/card-views/wildcard";

/** The editor's fields a card can set, as they are now. */
export interface WildcardDraft {
  name: string;
  description: string;
  tags: string[];
  categoryId: string | null;
  contentRating: "safe" | "nsfw";
  varBinding: string;
  options: WildcardOption[];
  subCategories: string[];
  tagGroups: Record<string, string[]>;
  tagGroupKinds: Record<string, "accepts">;
}

export type FieldKey = "name" | "description" | "tags" | "category" | "rating" | "variable" | "groups" | "order";

export interface PageRow {
  /** The change's name in `PageAnswers`: `opt:<option id>`. */
  key: string;
  diff: OptionDiffRow;
  /** The option as the card has it (none for a removal). */
  option?: WildcardOption;
  /** The user changed the same part of this option since the card was
   *  made, so keeping it replaces that. */
  edited: boolean;
}

export interface PageField {
  key: FieldKey;
  label: string;
  /** What it becomes, in words. */
  text: string;
}

type UpdateOp = Extract<AiChatOp, { op: "update" }>;

const PARTS = ["value", "weight", "negative", "sub_categories", "fallback", "is_null"] as const;
type Part = (typeof PARTS)[number];

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function partOf(o: Partial<WildcardOption> | undefined, part: Part): unknown {
  const v = o?.[part];
  if (part === "sub_categories") return [...strings(v)].sort();
  // Absent, "" and false all mean "none" here.
  return v === "" || v === false ? undefined : v;
}

function changedParts(was: Partial<WildcardOption>, now: Partial<WildcardOption>): Part[] {
  return PARTS.filter((k) => !same(partOf(was, k), partOf(now, k)));
}

function payloadOf(body: unknown): Record<string, unknown> | null {
  return isObj(body) && isObj(body.payload) ? body.payload : null;
}

function options(body: unknown): WildcardOption[] {
  return optionsIn(body) as unknown as WildcardOption[];
}

/** The option changes of a card the draft doesn't hold yet. */
export function pageRows(op: UpdateOp, draft: WildcardDraft): PageRow[] {
  if (!payloadOf(op.body) || !Array.isArray(payloadOf(op.body)?.options)) return [];
  const before = new Map(options(op.before).map((o) => [o.id, o]));
  const after = new Map(options(op.body).map((o) => [o.id, o]));
  const now = new Map(draft.options.map((o) => [o.id, o]));
  const out: PageRow[] = [];
  for (const diff of optionRows(optionsIn(op.before), optionsIn(op.body))) {
    const was = before.get(diff.id);
    const option = after.get(diff.id);
    const mine = now.get(diff.id);
    const row = { key: `opt:${diff.id}`, diff, ...(option ? { option } : {}), edited: false };
    if (diff.change === "added" && option) {
      if (!mine && !(option.is_null && draft.options.some((o) => o.is_null))) out.push(row);
    } else if (diff.change === "removed" && was) {
      if (mine) out.push({ ...row, edited: changedParts(was, mine).length > 0 });
    } else if (diff.change === "changed" && was && option && mine) {
      const parts = changedParts(was, option);
      if (parts.some((k) => !same(partOf(mine, k), partOf(option, k)))) {
        out.push({ ...row, edited: parts.some((k) => !same(partOf(mine, k), partOf(was, k))) });
      }
    }
  }
  return out;
}

const groupsOf = (v: unknown): Record<string, string[]> =>
  (isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, m]) => [k, strings(m)])) : {});

const kindsOf = (v: unknown): Record<string, "accepts"> =>
  (isObj(v) ? Object.fromEntries(Object.entries(v).filter(([, k]) => k === "accepts")) as Record<string, "accepts"> : {});

function only(groups: Record<string, string[]>, tags: ReadonlySet<string>): string[] {
  return Object.entries(groups).flatMap(([axis, ms]) => ms.filter((t) => tags.has(t)).map((t) => `${axis}:${t}`)).sort();
}

/** Whether the card changes the tag list beyond the tags its own options
 *  bring along (those come with the option). */
function tagListChanges(op: UpdateOp, draft: WildcardDraft): boolean {
  const was = payloadOf(op.before) ?? {};
  const now = payloadOf(op.body) ?? {};
  if (!("sub_categories" in now) && !("tag_groups" in now)) return false;
  const old = new Set(strings(was.sub_categories));
  const next = new Set("sub_categories" in now ? strings(now.sub_categories) : old);
  const used = new Set(options(op.body).flatMap((o) => strings(o.sub_categories)));
  const mine = new Set(draft.subCategories);
  if ([...old].some((t) => !next.has(t) && mine.has(t))) return true;
  if ([...next].some((t) => !old.has(t) && !used.has(t) && !mine.has(t))) return true;
  const kept = new Set([...old].filter((t) => next.has(t) && mine.has(t)));
  const want = only(groupsOf(now.tag_groups), kept);
  if (!same(only(groupsOf(was.tag_groups), kept), want) && !same(only(draft.tagGroups, kept), want)) return true;
  const kinds = kindsOf(now.tag_group_kinds);
  const wasKinds = kindsOf(was.tag_group_kinds);
  return Object.keys({ ...kinds, ...wasKinds }).some((k) =>
    k in groupsOf(was.tag_groups) && kinds[k] !== wasKinds[k] && draft.tagGroupKinds[k] !== kinds[k]);
}

function orderOf(ids: readonly string[], among: ReadonlySet<string>): string {
  return ids.filter((id) => among.has(id)).join(" ");
}

function orderChanges(op: UpdateOp, draft: WildcardDraft): boolean {
  const was = options(op.before).map((o) => o.id);
  const now = options(op.body).map((o) => o.id);
  const mine = draft.options.map((o) => o.id);
  const both = new Set(was.filter((id) => now.includes(id) && mine.includes(id)));
  return both.size > 1 && orderOf(was, both) !== orderOf(now, both) && orderOf(mine, both) !== orderOf(now, both);
}

/** What else the card sets that the draft doesn't hold yet. */
export function pageFields(op: UpdateOp, draft: WildcardDraft, categoryName: (id: string | null) => string): PageField[] {
  const b = op.body;
  const out: PageField[] = [];
  if (b.name !== undefined && b.name !== draft.name) out.push({ key: "name", label: "Name", text: b.name });
  if (b.description !== undefined && b.description !== draft.description) {
    out.push({ key: "description", label: "Description", text: b.description || "none" });
  }
  if (b.tags !== undefined && !same([...b.tags].sort(), [...draft.tags].sort())) {
    out.push({ key: "tags", label: "Tags", text: b.tags.join(", ") || "none" });
  }
  if (op.new_category) {
    if (categoryName(draft.categoryId).toLowerCase() !== op.new_category.toLowerCase()) {
      out.push({ key: "category", label: "Category", text: `${op.new_category} (new)` });
    }
  } else if (b.category_id !== undefined && (b.category_id ?? null) !== draft.categoryId) {
    out.push({ key: "category", label: "Category", text: categoryName(b.category_id ?? null) || "none" });
  }
  if (b.content_rating !== undefined && b.content_rating !== draft.contentRating) {
    out.push({ key: "rating", label: "Rating", text: b.content_rating === "nsfw" ? "NSFW" : "SFW" });
  }
  const p = payloadOf(b);
  const variable = p?.var_binding;
  if (typeof variable === "string" && variable && variable !== payloadOf(op.before)?.var_binding && variable !== draft.varBinding) {
    out.push({ key: "variable", label: "Variable", text: `$${variable}` });
  }
  if (p && tagListChanges(op, draft)) {
    const axes = Object.keys(groupsOf(p.tag_groups));
    out.push({ key: "groups", label: "Option tags", text: axes.length ? `grouped as ${axes.join(", ")}` : strings(p.sub_categories).join(", ") || "none" });
  }
  if (p && Array.isArray(p.options) && orderChanges(op, draft)) {
    out.push({ key: "order", label: "Order", text: "the options are put in a new order" });
  }
  return out;
}

/** The draft with the tags an option uses in its tag list, in the group the
 *  card puts them in. */
function withTags(op: UpdateOp, draft: WildcardDraft, tags: readonly string[]): Partial<WildcardDraft> {
  const fresh = tags.filter((t) => !draft.subCategories.includes(t));
  if (!fresh.length) return {};
  const p = payloadOf(op.body) ?? {};
  const kinds = kindsOf(p.tag_group_kinds);
  const groups = { ...draft.tagGroups };
  const nextKinds = { ...draft.tagGroupKinds };
  for (const [axis, members] of Object.entries(groupsOf(p.tag_groups))) {
    const mine = members.filter((t) => fresh.includes(t));
    if (!mine.length) continue;
    if (!(axis in groups) && kinds[axis]) nextKinds[axis] = kinds[axis];
    groups[axis] = [...(groups[axis] ?? []), ...mine];
  }
  return { subCategories: [...draft.subCategories, ...fresh], tagGroups: groups, tagGroupKinds: nextKinds };
}

/** Tags in the draft's order, so chips keep one order in every row. */
const ordered = (registry: readonly string[], tags: readonly string[]): string[] =>
  registry.filter((t) => tags.includes(t));

/** Where an added option goes: after the nearest option before it in the
 *  card that the draft has. */
function placeOf(op: UpdateOp, draft: WildcardDraft, id: string): number {
  const ids = options(op.body).map((o) => o.id);
  for (let i = ids.indexOf(id) - 1; i >= 0; i -= 1) {
    const at = draft.options.findIndex((o) => o.id === ids[i]);
    if (at >= 0) return at + 1;
  }
  return ids.indexOf(id) === 0 && options(op.before).length ? 0 : draft.options.length;
}

/** What keeping an option change writes. `option` is the row as the user
 *  may have edited it on the page. */
export function keepRow(op: UpdateOp, draft: WildcardDraft, row: PageRow, option = row.option): Partial<WildcardDraft> {
  const id = row.diff.id;
  if (row.diff.change === "removed") return { options: draft.options.filter((o) => o.id !== id) };
  if (!option) return {};
  const tagged = withTags(op, draft, strings(option.sub_categories));
  const registry = tagged.subCategories ?? draft.subCategories;
  const next = { ...option, sub_categories: ordered(registry, strings(option.sub_categories)) };
  let list = draft.options;
  if (next.fallback) list = list.map((o) => (o.fallback && o.id !== id ? without(o, "fallback") : o));
  if (row.diff.change === "added") {
    const at = placeOf(op, draft, id);
    return { ...tagged, options: [...list.slice(0, at), next, ...list.slice(at)] };
  }
  const was = options(op.before).find((o) => o.id === id);
  if (!was) return {};
  const parts = changedParts(was, option);
  return {
    ...tagged,
    options: list.map((o) => {
      if (o.id !== id) return o;
      let mine: WildcardOption = { ...o };
      for (const k of parts) mine = next[k] === undefined ? without(mine, k) : { ...mine, [k]: next[k] };
      return mine;
    }),
  };
}

function without(o: WildcardOption, part: Part): WildcardOption {
  const copy: Record<string, unknown> = { ...o };
  delete copy[part];
  return copy as unknown as WildcardOption;
}

/** What keeping a field writes (`category` is looked up by the caller). */
export function keepField(op: UpdateOp, draft: WildcardDraft, key: FieldKey, categoryId: string | null): Partial<WildcardDraft> {
  const b = op.body;
  const p = payloadOf(b) ?? {};
  switch (key) {
    case "name": return { name: b.name ?? draft.name };
    case "description": return { description: b.description ?? draft.description };
    case "tags": return { tags: [...(b.tags ?? draft.tags)] };
    case "category": return { categoryId };
    case "rating": return { contentRating: b.content_rating ?? draft.contentRating };
    case "variable": return { varBinding: String(p.var_binding ?? draft.varBinding) };
    case "order": {
      const at = new Map(options(b).map((o, i) => [o.id, i]));
      // Options the card doesn't know keep their place; the others fill the
      // remaining places in the card's order.
      const known = draft.options.filter((o) => at.has(o.id)).sort((x, y) => (at.get(x.id) ?? 0) - (at.get(y.id) ?? 0));
      return { options: draft.options.map((o) => (at.has(o.id) ? known.shift() ?? o : o)) };
    }
    case "groups": {
      const old = strings(payloadOf(op.before)?.sub_categories);
      const next = "sub_categories" in p ? strings(p.sub_categories) : old;
      const gone = new Set(old.filter((t) => !next.includes(t)));
      const own = draft.subCategories.filter((t) => !old.includes(t) && !next.includes(t));
      const groups = groupsOf(p.tag_groups);
      const kinds = kindsOf(p.tag_group_kinds);
      // Tags the user made since stay in the group they put them in.
      for (const [axis, members] of Object.entries(draft.tagGroups)) {
        const mine = members.filter((t) => own.includes(t));
        if (!mine.length) continue;
        if (!(axis in groups) && draft.tagGroupKinds[axis]) kinds[axis] = "accepts";
        groups[axis] = [...(groups[axis] ?? []), ...mine];
      }
      return {
        subCategories: [...next, ...own], tagGroups: groups, tagGroupKinds: kinds,
        ...(gone.size ? {
          options: draft.options.map((o) => ({ ...o, sub_categories: strings(o.sub_categories).filter((t) => !gone.has(t)) })),
        } : {}),
      };
    }
  }
}

/** Takes kept changes back out: `was` and `kept` are the draft just before
 *  and just after they went in, `now` the draft as it is. Whatever the user
 *  changed since stays. */
export function takeBack(was: WildcardDraft, kept: WildcardDraft, now: WildcardDraft): Partial<WildcardDraft> {
  const out: Partial<WildcardDraft> = {};
  const back = <K extends keyof WildcardDraft>(k: K): void => {
    if (!same(was[k], kept[k]) && same(kept[k], now[k])) out[k] = was[k];
  };
  back("name"); back("description"); back("tags"); back("categoryId"); back("contentRating"); back("varBinding");
  const wasOf = new Map(was.options.map((o) => [o.id, o]));
  const keptOf = new Map(kept.options.map((o) => [o.id, o]));
  let list = now.options.filter((o) => !keptOf.has(o.id) || wasOf.has(o.id)).map((o) => {
    const a = wasOf.get(o.id);
    const b = keptOf.get(o.id);
    if (!a || !b) return o;
    let mine = o;
    for (const k of changedParts(a, b)) {
      if (!same(partOf(o, k), partOf(b, k))) continue;
      mine = a[k] === undefined ? without(mine, k) : { ...mine, [k]: a[k] };
    }
    return mine;
  });
  was.options.forEach((o, i) => {
    if (keptOf.has(o.id) || list.some((x) => x.id === o.id)) return;
    list = [...list.slice(0, i), o, ...list.slice(i)];
  });
  const order = (xs: readonly WildcardOption[]): string => xs.map((o) => o.id).join(" ");
  const stay = new Set(list.map((o) => o.id));
  const wasIds = was.options.map((o) => o.id).filter((id) => stay.has(id)).join(" ");
  const keptIds = kept.options.map((o) => o.id).filter((id) => stay.has(id) && wasOf.has(id)).join(" ");
  if (wasIds !== keptIds && order(list.filter((o) => wasOf.has(o.id))) === keptIds) {
    const seq = was.options.filter((o) => stay.has(o.id)).map((o) => list.find((x) => x.id === o.id) ?? o);
    list = list.map((o) => (wasOf.has(o.id) ? seq.shift() ?? o : o));
  }
  if (!same(list, now.options)) out.options = list;
  const used = new Set(list.flatMap((o) => strings(o.sub_categories)));
  if (same(kept.subCategories, now.subCategories) && same(kept.tagGroups, now.tagGroups)
    && same(kept.tagGroupKinds, now.tagGroupKinds)
    && kept.subCategories.every((t) => was.subCategories.includes(t) || !used.has(t))) {
    back("subCategories"); back("tagGroups"); back("tagGroupKinds");
  }
  return out;
}

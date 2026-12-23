/**
 * What the hover card of a chat chip shows: the item's facts and its content,
 * laid out the way the change cards lay out a new item. Pure; the card is
 * `components/ai/AiChipCard.vue`.
 */
import type { InjectionKey } from "vue";
import type { AiChatProposal, BundleRow, ModuleRow, TemplateRow } from "../api/types";
import { createView } from "../composables/card-views/create";
import { chipFor, newChip } from "../composables/card-views/info";
import type { CardView, CardViewContext, CatChipView, OptionDiffRow } from "../composables/card-views/types";
import { isObj, objects, str, strings, type Obj } from "../composables/card-views/util";
import { optionRows } from "../composables/card-views/wildcard";

/** The change card behind a chip whose item isn't in the library yet, and the
 *  id it got once applied. */
export interface ChipProposal { proposal: AiChatProposal; created?: string | undefined }

/** pid → its card, from the chat drawer to every message in it. */
export const CHIP_PROPOSALS: InjectionKey<(pid: string) => ChipProposal | null> = Symbol("wp-chip-proposals");

/** Rows a card shows before "+N more". */
export const CHIP_ROWS = 5;

const KIND_LABEL: Record<string, string> = {
  wildcard: "Wildcard", fixed_values: "Fixed values", combine: "Combine", derivation: "Derivation",
  constraint: "Constraint", bundle: "Bundle", template: "Template",
};
export const kindLabel = (type: string): string => KIND_LABEL[type] ?? "Item";

/** A library row or a card's body, whichever the chip points at. */
export interface ChipItem { type: string; name: string; body: Obj; newCategory?: CatChipView | null }

export interface ChipCard {
  kind: string;
  name: string;
  /** Short facts under the name: "12 options", "sets $hair". */
  facts: string[];
  description: string;
  category: CatChipView | null;
  tags: string[];
  nsfw: boolean;
  /** A wildcard's first options; the other kinds use `view`. */
  options: OptionDiffRow[];
  view: CardView | null;
  children: Array<{ name: string; type: string }>;
  /** Options or children past the shown ones. */
  more: number;
}

const counted = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
const variable = (v: unknown): string => {
  const name = str(v).replace(/^\$+/, "").trim();
  return name ? `sets $${name}` : "";
};

function factsOf(type: string, payload: Obj, body: Obj): string[] {
  switch (type) {
    case "wildcard": return [counted(objects(payload.options).length, "option"), variable(payload.var_binding)];
    case "fixed_values": return [counted(objects(payload.values).length, "value")];
    case "combine": return [variable(payload.output_var)];
    case "derivation": return [counted(objects(payload.rules).length, "rule")];
    case "bundle": return [counted(objects(body.children).length, "item")];
    default: return [];
  }
}

/** `names`: item id → name, for the two sides of a constraint. */
export function chipCard(item: ChipItem, ctx: CardViewContext = {}, names: Record<string, string> = {}): ChipCard {
  const { type, body } = item;
  const payload = isObj(body.payload) ? body.payload : {};
  const options = type === "wildcard" ? optionRows([], objects(payload.options)) : [];
  const children = type === "bundle"
    ? objects(body.children).map((c) => ({ name: str(c.name) || str(c.id), type: str(c.type) || str(c.kind) }))
    : [];
  const all = Math.max(options.length, children.length);
  const kind = type === "bundle" || type === "template" ? type : "module";
  return {
    kind: kindLabel(type),
    name: item.name,
    facts: factsOf(type, payload, body).filter(Boolean),
    description: str(body.description).trim(),
    category: item.newCategory ?? chipFor(body.category_id, ctx),
    tags: strings(body.tags),
    nsfw: str(body.content_rating) === "nsfw",
    options: options.slice(0, CHIP_ROWS),
    view: createView({
      pid: "", tool: "", title: "", summary: "", preview: [], warnings: [], after: null, names,
      op: { op: "create", kind, new_category: "", body: { ...body, type } } as unknown as AiChatProposal["op"],
    }),
    children: children.slice(0, CHIP_ROWS),
    more: Math.max(0, all - CHIP_ROWS),
  };
}

/** The item a create card makes; null for any other card. */
export function proposedItem(p: AiChatProposal): ChipItem | null {
  if (p.op.op !== "create") return null;
  const body = p.op.body as unknown as Obj;
  return {
    type: p.op.kind === "module" ? str(body.type) : p.op.kind, name: str(body.name), body,
    newCategory: p.op.new_category ? newChip(p.op.new_category, p.op.new_category_style) : null,
  };
}

export interface ChipLibrary {
  modules: readonly ModuleRow[]; bundles: readonly BundleRow[]; templates: readonly TemplateRow[];
}

const asItem = (row: ModuleRow | BundleRow | TemplateRow, type: string): ChipItem & { id: string } =>
  ({ id: row.id, type, name: row.name, body: row as unknown as Obj });

export function libraryItem(lib: ChipLibrary, id: string, type: string): ChipItem | null {
  if (type === "bundle") { const b = lib.bundles.find((x) => x.id === id); return b ? asItem(b, "bundle") : null; }
  if (type === "template") { const t = lib.templates.find((x) => x.id === id); return t ? asItem(t, "template") : null; }
  const m = lib.modules.find((x) => x.id === id);
  return m ? asItem(m, m.type) : null;
}

/** Every item of one name, for a chip that could mean any of them. */
export function sameNamed(lib: ChipLibrary, name: string): Array<ChipItem & { id: string }> {
  const want = name.trim().toLowerCase();
  const hit = (r: { name: string }): boolean => r.name.trim().toLowerCase() === want;
  return [
    ...lib.modules.filter(hit).map((m) => asItem(m, m.type)),
    ...lib.bundles.filter(hit).map((b) => asItem(b, "bundle")),
    ...lib.templates.filter(hit).map((t) => asItem(t, "template")),
  ];
}

/** Names of the bundles an item is in. */
export function bundlesWith(bundles: readonly BundleRow[], id: string): string[] {
  return bundles.filter((b) => b.children.some((c) => c.id === id)).map((b) => b.name);
}

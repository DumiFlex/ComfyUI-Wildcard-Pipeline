/**
 * The pack plan as a map: its items as boxes and the rules between them as
 * lines (`@/kit/FlowMap`), plus an outline of one prompt that follows those
 * rules. A graph plan's lines come from its relations; any other plan's
 * from its constraints and the variables its derivations and combines name.
 */
import type { FlowEdge, FlowNode } from "@/kit/flow-map";
import { kindColour, kindIcon } from "@/kit/kind-colour";
import type { AiPackGraph, AiPackItem, AiPackPlan, AiPackRelation, AiPackSlot } from "../api/types";

/** Values a box lists under its name. */
const VALUES_SHOWN = 3;
const LABEL_MAX = 30;

export interface PackMapEdge extends FlowEdge {
  /** The plan item that makes the line: its editor changes it. */
  item: string;
}
export interface PackMap {
  nodes: FlowNode[];
  edges: PackMapEdge[];
  /** Items no rule touches: listed under the map. */
  loose: AiPackItem[];
}

function clip(text: string, max = LABEL_MAX): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function some(values: readonly string[]): string {
  const more = values.length - VALUES_SHOWN;
  return values.slice(0, VALUES_SHOWN).join(", ") + (more > 0 ? ` +${more}` : "");
}

/** What a relation does, in a few words. */
export function relationWords(r: AiPackRelation): string {
  const plain = (name: string): string => name.replace(/_/g, " ");
  const from = plain(r.from.value || r.from.axis);
  const to = plain(r.to?.value || r.to?.axis || "");
  switch (r.kind) {
    case "exclude": return `${from} never ${to}`;
    case "only": return `${from} only ${to}`;
    case "boost": return `${from} favours ${to}`;
    case "reduce": return `${from} rarely ${to}`;
    case "agree": case "accepts": return `same ${plain(r.to?.axis || r.from.axis)}`;
    case "draw": return "drawn from";
    case "derive": return r.text ? `${from}: ${r.text}` : `set by ${from}`;
    case "append": return `${from} adds ${r.text || "text"}`;
  }
}

function describe(i: AiPackItem, slot: AiPackSlot | undefined): string {
  const values = slot?.axes[0]?.values ?? i.tags;
  if (values.length) return some(values);
  return i.kind === "wildcard" ? `${i.count} options` : i.about;
}

function box(i: AiPackItem, slot: AiPackSlot | undefined): FlowNode {
  const kind = i.kind === "library" ? (i.library_type === "fixed_values" ? "fixed_values" : "wildcard")
    : i.kind === "template" || i.kind === "constraint" ? "wildcard" : i.kind;
  return {
    id: i.key, label: i.var ? `$${i.var}` : i.name, description: describe(i, slot),
    icon: kindIcon(kind), color: kindColour(kind), muted: !!i.existing,
  };
}

interface Line { from: string; to: string; words: string; color: string; item: string }

/** Lines between the same two boxes become one, saying how many. */
function merge(lines: readonly Line[]): PackMapEdge[] {
  const by = new Map<string, Line[]>();
  for (const l of lines) by.set(`${l.from}>${l.to}`, [...(by.get(`${l.from}>${l.to}`) ?? []), l]);
  return [...by].map(([id, same]) => {
    const words = [...new Set(same.map((l) => l.words))];
    return {
      id, from: same[0].from, to: same[0].to, item: same[0].item, color: same[0].color,
      label: words.length > 1 ? `${words.length} rules` : clip(words[0]),
      title: words.join("; "),
    };
  });
}

export function packMap(plan: AiPackPlan, removed: ReadonlySet<string> = new Set()): PackMap {
  const items = plan.items.filter((i) => !removed.has(i.key));
  const boxes = items.filter((i) => i.kind !== "constraint" && i.kind !== "template");
  const byVar = new Map(boxes.filter((i) => i.var).map((i) => [i.var, i]));
  const rules = new Map(items.filter((i) => i.kind === "constraint").map((i) => [`${i.source}>${i.target}`, i]));
  const slots = new Map((plan.graph?.slots ?? []).map((s) => [s.name, s]));
  const slotOfVar = new Map((plan.graph?.slots ?? []).map((s) => [s.var, s]));
  const lines: Line[] = [];
  const line = (a: string | undefined, b: string | undefined, words: string, by: "constraint" | "derivation", item?: string): void => {
    const from = byVar.get(a ?? "");
    const to = byVar.get(b ?? "");
    if (from && to && from !== to) {
      lines.push({ from: from.key, to: to.key, words, color: kindColour(by), item: item ?? to.key });
    }
  };
  const rule = (c: AiPackItem): void => {
    const parts = c.about.split(";").map((t) => t.trim()).filter(Boolean);
    for (const words of parts.length ? parts : ["limits"]) line(c.source, c.target, words, "constraint", c.key);
  };
  if (plan.graph) {
    const drawn = new Set<string>();
    for (const r of plan.graph.relations) {
      const a = slots.get(r.from.slot)?.var;
      const b = r.to ? slots.get(r.to.slot)?.var : r.var;
      const writes = !r.to || r.kind === "draw";
      line(a, b, relationWords(r), writes ? "derivation" : "constraint", rules.get(`${a}>${b}`)?.key);
      drawn.add(`${a}>${b}`);
    }
    // Rules the code added itself have an item and no relation.
    for (const [pair, c] of rules) if (!drawn.has(pair)) rule(c);
  } else {
    for (const c of rules.values()) rule(c);
    for (const i of boxes) {
      if (i.kind !== "derivation" && i.kind !== "combine") continue;
      for (const v of new Set([...i.about.matchAll(/\$([a-z_]\w*)/gi)].map((m) => m[1]))) {
        line(v, i.var, i.kind === "combine" ? "part of" : "decides", "derivation");
      }
    }
  }
  const edges = merge(lines);
  const linked = new Set(edges.flatMap((e) => [e.from, e.to]));
  return {
    nodes: boxes.filter((i) => linked.has(i.key)).map((i) => box(i, slotOfVar.get(i.var))),
    edges,
    loose: boxes.filter((i) => !linked.has(i.key)),
  };
}

export interface OutlinePart {
  text: string;
  /** The variable it stands for; "" for text the template writes itself. */
  var: string;
}

type Picks = Map<string, Map<string, string>>;

/** The rule in `rels` says something about this axis of the target slot. */
function allowed(slot: AiPackSlot, axis: string, values: string[], rels: readonly AiPackRelation[], picks: Picks): string[] {
  let out = values;
  const only: string[] = [];
  let agreed = "";
  for (const r of rels) {
    if (r.to?.slot !== slot.name || (r.to.axis || r.from.axis) !== axis) continue;
    const got = picks.get(r.from.slot)?.get(r.from.axis);
    if (!got) continue;
    if (r.kind === "agree" || r.kind === "accepts") agreed = got;
    else if (got !== r.from.value) continue;
    else if (r.kind === "exclude") out = out.filter((v) => v !== r.to?.value);
    else if (r.kind === "only") only.push(r.to.value);
  }
  if (agreed && out.includes(agreed)) out = [agreed];
  if (only.length) out = out.filter((v) => only.includes(v));
  return out.length ? out : values;
}

/** The slots with the ones a rule reads from first. */
function sourcesFirst(graph: AiPackGraph): AiPackSlot[] {
  const by = new Map(graph.slots.map((s) => [s.name, s]));
  const seen = new Set<string>();
  const out: AiPackSlot[] = [];
  const visit = (s: AiPackSlot): void => {
    if (seen.has(s.name)) return;
    seen.add(s.name);
    for (const r of graph.relations) {
      const from = r.to?.slot === s.name ? by.get(r.from.slot) : undefined;
      if (from) visit(from);
    }
    out.push(s);
  };
  graph.slots.forEach(visit);
  return out;
}

/** The graph with the rules the code added itself ("#mage gets only #mage"),
 *  which have a constraint item and no relation. */
function withAddedRules(plan: AiPackPlan, graph: AiPackGraph): AiPackGraph {
  const side = (name: string, value: string): AiPackRelation["from"] | null => {
    const s = graph.slots.find((x) => x.var === name);
    const axis = s?.axes.find((a) => a.values.includes(value))?.name;
    return s && axis ? { slot: s.name, axis, value } : null;
  };
  const added = plan.items.flatMap((c) => (c.kind !== "constraint" ? []
    : [...c.about.matchAll(/#(\S+) gets only #([^\s;]+)/g)].flatMap((m): AiPackRelation[] => {
      const from = side(c.source, m[1]);
      const to = side(c.target, m[2]);
      const known = from && to && graph.relations.some((r) => r.from.slot === from.slot && r.to?.slot === to.slot);
      return from && to && !known ? [{ kind: "only", from, to }] : [];
    })));
  return added.length ? { ...graph, relations: [...graph.relations, ...added] } : graph;
}

/** One prompt the plan could give, in outline: which kind each item picks,
 *  with the rules between them kept. The wording comes when it is built.
 *  `turn` steps through other picks. */
export function promptOutline(plan: AiPackPlan, turn = 0): OutlinePart[] {
  if (!plan.graph) return [];
  const graph = withAddedRules(plan, plan.graph);
  const picks: Picks = new Map();
  sourcesFirst(graph).forEach((s, n) => {
    const mine = new Map<string, string>();
    for (const [k, a] of s.axes.entries()) {
      const can = allowed(s, a.name, a.values, graph.relations, picks);
      const pick = can[(turn * (n + k + 1) + turn) % can.length];
      if (pick) mine.set(a.name, pick);
    }
    picks.set(s.name, mine);
  });
  const words = new Map<string, string>();
  for (const f of graph.fixed) words.set(f.var, f.text);
  for (const s of graph.slots) {
    const kind = [...(picks.get(s.name)?.values() ?? [])].join(" ").replace(/_/g, " ");
    const name = s.name.toLowerCase();
    words.set(s.var, s.self_axis ? kind || name : kind && !kind.includes(name) ? `${kind} ${name}` : kind || name);
  }
  for (const r of graph.relations) {
    if (r.to || !r.var) continue;
    const hit = !r.from.value || picks.get(r.from.slot)?.get(r.from.axis) === r.from.value;
    const now = words.get(r.var) ?? "";
    if (r.kind === "append") { if (hit && r.text) words.set(r.var, [now, r.text].filter(Boolean).join(", ")); }
    else if (hit) words.set(r.var, r.text ?? "");
    else if (!now && r.otherwise) words.set(r.var, r.otherwise);
  }
  const read = (text: string): OutlinePart[] => text.split(/(\$[a-z_]\w*)/i).flatMap((bit) => {
    const v = /^\$([a-z_]\w*)$/i.exec(bit)?.[1];
    if (v) return [{ text: words.get(v) ?? bit, var: v }];
    const plain = bit.replace(/^[\s,]+|[\s,]+$/g, "");
    return plain ? [{ text: plain, var: "" }] : [];
  });
  const t = graph.template;
  const lead = read(t.lead);
  const said = new Set(lead.map((p) => p.var).filter(Boolean));
  return [
    ...lead,
    ...t.order.filter((v) => !said.has(v)).map((v) => ({ text: words.get(v) ?? "", var: v })),
    ...read(t.tail),
  ].filter((p) => p.text);
}

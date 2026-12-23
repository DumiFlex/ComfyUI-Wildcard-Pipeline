/**
 * What tells items of one kind and one name apart, shown small beside the
 * name: how much each holds, the variable it writes, or the bundle it is in,
 * whichever is the first that differs for all of them. When none does, the
 * start of the id. Items with a name of their own get no note.
 */
import type { ComputedRef, InjectionKey } from "vue";

export interface TwinModule { id: string; name: string; type: string; payload?: unknown }
export interface TwinBundle { id: string; name: string; children?: readonly unknown[] }

/** Item id → its note, from the chat drawer to every message in it. */
export const TWIN_NOTES: InjectionKey<ComputedRef<ReadonlyMap<string, string>>> = Symbol("wp-twin-notes");

interface Twin { id: string; count: string; variable: string }

const norm = (name: string): string => name.trim().toLowerCase();
const counted = (list: unknown, one: string): string =>
  Array.isArray(list) ? `${list.length} ${one}${list.length === 1 ? "" : "s"}` : "";

function moduleTwin(m: TwinModule): Twin {
  const p = (m.payload ?? {}) as { options?: unknown; values?: unknown; var_binding?: string; output_var?: string };
  const variable = (p.var_binding || p.output_var || "").replace(/^\$+/, "").trim();
  return { id: m.id, count: counted(p.options, "option") || counted(p.values, "value"), variable: variable && `$${variable}` };
}

/** The shortest start of the ids (4 or more) that is different for each. */
function shortIds(ids: readonly string[]): string[] {
  let n = 4;
  while (n < 8 && new Set(ids.map((id) => id.slice(0, n))).size < ids.length) n++;
  return ids.map((id) => `#${id.slice(0, n)}`);
}

export function twinNotes(modules: readonly TwinModule[], bundles: readonly TwinBundle[]): Map<string, string> {
  const groups = new Map<string, Twin[]>();
  const add = (kind: string, name: string, twin: () => Twin): void => {
    if (!norm(name)) return;
    const key = `${kind}\n${norm(name)}`;
    const group = groups.get(key);
    if (group) group.push(twin());
    else groups.set(key, [twin()]);
  };
  for (const m of modules) add(m.type, m.name, () => moduleTwin(m));
  for (const b of bundles) add("bundle", b.name, () => ({ id: b.id, count: counted(b.children, "item"), variable: "" }));

  const out = new Map<string, string>();
  const twins = [...groups.values()].filter((g) => g.length > 1);
  if (!twins.length) return out;
  const home = new Map<string, string>();
  for (const b of bundles) {
    for (const c of b.children ?? []) {
      const id = (c as { id?: unknown } | null)?.id;
      if (typeof id === "string" && !home.has(id)) home.set(id, b.name);
    }
  }
  for (const group of twins) {
    const candidates = [
      group.map((t) => t.count),
      group.map((t) => t.variable),
      group.map((t) => (home.has(t.id) ? `in ${home.get(t.id)}` : "")),
    ];
    const notes = candidates.find((c) => c.every(Boolean) && new Set(c).size === c.length)
      ?? shortIds(group.map((t) => t.id));
    group.forEach((t, i) => out.set(t.id, notes[i] ?? ""));
  }
  return out;
}

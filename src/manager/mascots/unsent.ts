/**
 * What the mascots changed in this browser that ComfyUI hasn't got yet: it was
 * closed, or the change came from an imported file. Until it has it, this
 * browser's copy counts. Light on purpose: the app shell loads it.
 */
export const MASCOT_KINDS = ["on", "settings", "save", "pages"] as const;
export type MascotKind = typeof MASCOT_KINDS[number];

const KEY = "wp-mascots.unsent";

function read(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.map(String) : [];
  } catch { return []; }
}
function write(list: string[]): void {
  try {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list));
    else localStorage.removeItem(KEY);
  } catch { /* full or blocked: it is sent right away anyway */ }
}

export const isUnsent = (kind: MascotKind): boolean => read().includes(kind);
export function markUnsent(kind: MascotKind): void {
  if (!isUnsent(kind)) write([...read(), kind]);
}
export function markSent(kind: MascotKind): void {
  if (isUnsent(kind)) write(read().filter((k) => k !== kind));
}

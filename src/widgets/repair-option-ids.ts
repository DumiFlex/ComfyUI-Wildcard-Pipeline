/**
 * Give a wildcard option that shares its id with an earlier option of the
 * same wildcard an id of its own.
 *
 * Two options with one id break save, import and publish (the engine's
 * `validate_payload` refuses them) and make a pick, lock or constraint on
 * that id ambiguous. The example-pack builder minted ids from the option
 * text, so two options with the same text and different tags came out
 * twins (WP Parts' "Clothing state" and "Solo act", 21/12/2026). The first
 * keeps the id, so anything that already points at it keeps pointing there.
 */

/** A new 8-hex id for the twin of `id` at `at`, the same on every read of the
 *  same JSON (it is parsed more than once before the node is saved). */
function twinId(id: string, at: number, taken: Set<string>): string {
  for (let salt = 0; ; salt++) {
    let h = 0x811c9dc5;
    for (const c of `${id}:${at}:${salt}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
    const next = (h >>> 0).toString(16).padStart(8, "0");
    if (!taken.has(next)) return next;
  }
}

/** Repairs `modules` in place; returns how many option ids it changed. */
export function repairDuplicateOptionIds(modules: unknown): number {
  if (!Array.isArray(modules)) return 0;
  let fixed = 0;
  for (const m of modules) {
    if (!m || typeof m !== "object") continue;
    const payload = (m as { payload?: unknown }).payload;
    const options = payload && typeof payload === "object" ? (payload as { options?: unknown }).options : null;
    if (!Array.isArray(options)) continue;
    const taken = new Set<string>();
    for (const o of options) {
      const id = o && typeof o === "object" ? (o as { id?: unknown }).id : undefined;
      if (typeof id === "string") taken.add(id);
    }
    const seen = new Set<string>();
    for (const [at, o] of options.entries()) {
      if (!o || typeof o !== "object") continue;
      const opt = o as { id?: unknown };
      if (typeof opt.id !== "string") continue;
      let id = opt.id;
      if (seen.has(id)) {
        id = twinId(id, at, taken);
        taken.add(id);
        opt.id = id;
        fixed += 1;
      }
      seen.add(id);
    }
  }
  return fixed;
}

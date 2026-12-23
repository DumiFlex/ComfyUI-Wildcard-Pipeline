/**
 * Reading a pack: a community post whose payload is an export file with
 * `pack.main`, the id of the item the post is about. Writing one is
 * `pack.ts`, which brings the validators; this stays small for the install
 * path, which also runs on the canvas.
 */
export const ITEM_BUCKETS = ["bundles", "wildcards", "fixed_values", "combines", "derivations", "constraints"] as const;

type Row = Record<string, unknown>;

/** The shared item's id in a pack, or null for any other payload. */
export function packMain(payload: unknown): string | null {
  const pack = (payload as { pack?: { main?: unknown } } | null | undefined)?.pack;
  return typeof pack?.main === "string" ? pack.main : null;
}

/** The item a downloaded payload is about: a pack's main item, else itself. */
export function mainItem(payload: Row): Row {
  const id = packMain(payload);
  if (!id) return payload;
  return ITEM_BUCKETS.flatMap((b) => (payload[b] as Row[] | undefined) ?? []).find((r) => r.id === id) ?? payload;
}

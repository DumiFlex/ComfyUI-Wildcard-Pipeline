/**
 * Upload dependency detection (Feature B2a).
 *
 * `listReferencedUuids(module)` — given ONE library module, returns the
 * de-duplicated set of wildcard uuids it references, so sharing it
 * (`pack.ts`) can take them along.
 *
 * Pure function. No I/O, no store access — it reads only the module's
 * `id` / `type` / `payload`, the structural intersection of `ModuleRow`
 * (library row, the publish path) and `ModuleEntry` (in-graph instance).
 *
 * Two reference shapes exist in a payload:
 *   - constraint source/target: WHOLE-id fields (`source_wildcard_id` /
 *     `target_wildcard_id`), each an 8-hex `ModuleRow.id`. Taken verbatim
 *     (skipping null/empty/whitespace) — same as `dep-graph.ts`.
 *   - nested `@{uuid}` tokens inside resolvable string values (wildcard
 *     option values AND option negatives, derivation action values —
 *     including "Add to negative" actions — constraint exception
 *     strings, combine templates and negatives since schema v17). Scanned
 *     with the SAME `REF_TOKEN_RE` the conflict scanner uses
 *     (`@\{[0-9a-f]{8}…\}`) — one shared 8-hex token regex, never a
 *     forked copy.
 *
 * The module's OWN id is excluded — a self-reference is not a dependency.
 */

import { REF_TOKEN_RE } from "../../extension/conflicts";
import { clauseActions } from "../../extension/derivation-conditions";
import type {
  BundleRow,
  ConstraintException,
  ConstraintPayload,
  DerivationPayload,
  ModuleType,
  WildcardPayload,
} from "../api/types";

/** Module kinds that can appear in a publish. `ModuleType` covers the five
 *  module subtypes; bundles arrive as a `"bundle"` row with `children`
 *  instead of a typed payload, so the detector accepts the wider union and
 *  returns `[]` for it (children are frozen self-contained snapshots —
 *  out of scope per the B2 spec). */
export type ReferencingModuleType = ModuleType | "bundle";

/** Minimal structural shape `listReferencedUuids` reads — satisfied by both
 *  `ModuleRow` (library row) and `ModuleEntry` (in-graph instance). */
export interface ReferencingModule {
  id: string;
  type: ReferencingModuleType;
  payload?: Record<string, unknown>;
}

/** Push every `@{8hex}` ref found in `text` into `out`. `matchAll` (never
 *  `.exec`) so the shared global `REF_TOKEN_RE` stays stateless across
 *  calls and the security pre-tool hook stays quiet. */
function collectNestedRefs(text: unknown, out: string[]): void {
  if (typeof text !== "string") return;
  for (const match of text.matchAll(REF_TOKEN_RE)) out.push(match[1]);
}

/** Whole-id field (constraint source/target): keep iff a non-blank string. */
function pushWholeId(id: unknown, out: string[]): void {
  if (typeof id === "string" && id.trim() !== "") out.push(id);
}

/**
 * The de-duplicated set of wildcard uuids `module` references, excluding
 * its own id. Returns a fresh array (insertion order preserved, first
 * occurrence wins). Unknown / ref-free types return `[]`.
 */
export function listReferencedUuids(module: ReferencingModule): string[] {
  const payload = (module.payload ?? {}) as Record<string, unknown>;
  const refs: string[] = [];

  switch (module.type) {
    case "constraint": {
      const cp = payload as Partial<ConstraintPayload>;
      pushWholeId(cp.source_wildcard_id, refs);
      pushWholeId(cp.target_wildcard_id, refs);
      // Exception strings may embed `@{}` refs (migration 010 mirrors
      // runtime keys onto `*_value`; scan whichever forms are present).
      const exceptions = (cp.exceptions ?? []) as Array<Partial<ConstraintException> & {
        source_value?: unknown;
        target_value?: unknown;
      }>;
      for (const ex of exceptions) {
        collectNestedRefs(ex?.source, refs);
        collectNestedRefs(ex?.target, refs);
        collectNestedRefs(ex?.source_value, refs);
        collectNestedRefs(ex?.target_value, refs);
      }
      break;
    }
    case "wildcard": {
      const wp = payload as Partial<WildcardPayload>;
      for (const opt of wp.options ?? []) {
        collectNestedRefs(opt?.value, refs);
        // Send-to-negative (v8): an option's negative shares the value's
        // grammar, so its `@{}` refs are dependencies too — the engine
        // resolves them (quietly) and a download without them breaks.
        collectNestedRefs(opt?.negative, refs);
      }
      break;
    }
    case "derivation": {
      const dp = payload as Partial<DerivationPayload>;
      for (const rule of dp.rules ?? []) {
        // Every action of every branch + else (THEN ... AND ...).
        for (const clause of [...(rule?.branches ?? []), rule?.else]) {
          for (const a of clauseActions(clause)) collectNestedRefs(a.value, refs);
        }
      }
      break;
    }
    case "combine": {
      // Schema v17: a combine's template picks from the wildcards it refs,
      // and its negative resolves them quietly, so both are dependencies.
      collectNestedRefs(payload.template, refs);
      collectNestedRefs(payload.negative, refs);
      break;
    }
    // fixed_values / bundle: no wildcard refs the downloader would need to
    // reattach (fixed values never resolve `@{}`; bundle children are
    // self-contained snapshots).
    default:
      break;
  }

  // De-duplicate (first occurrence wins) and drop the module's own id —
  // a self-reference isn't a dependency.
  const seen = new Set<string>();
  const out: string[] = [];
  for (const uuid of refs) {
    if (uuid === module.id || seen.has(uuid)) continue;
    seen.add(uuid);
    out.push(uuid);
  }
  return out;
}

/**
 * The deduped `id`s of a bundle's INNER-BUNDLE children — every child whose
 * `type === "bundle"` (a `{id, type:"bundle", name?, color?}` reference, see
 * `validators/bundle/v1.ts`). Leaf module children (wildcard/constraint/…) and
 * blank / non-string ids are skipped. First occurrence wins; a fresh array.
 *
 * A pack takes them along (`pack.ts`), and an install points them at the
 * local bundles.
 */
export function bundleChildBundleRefs(
  children: Array<{ id?: unknown; type?: unknown }>,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const child of children) {
    if (child?.type !== "bundle") continue;
    const id = child.id;
    if (typeof id !== "string" || id.trim() === "" || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/** Tier-2 inner-bundle nesting cap (matches the bundle insert cap). */
const BUNDLE_CLOSURE_DEPTH = 2;

/** Every id the bundle SHIPS or COVERS: its direct children + every inner
 *  bundle's children, recursively (bounded). A child ref whose target is in
 *  this set is satisfied — it arrives with the bundle (direct child snapshot)
 *  or via an inner-bundle dependency. Inner bundles are looked up in
 *  `bundleCatalog` (rows carry `children`). */
export function bundleSatisfiedIds(
  children: Array<{ id?: unknown; type?: unknown }>,
  bundleCatalog: BundleRow[],
): Set<string> {
  const byId = new Map(bundleCatalog.map((b) => [b.id, b]));
  const out = new Set<string>();
  const walk = (kids: Array<{ id?: unknown; type?: unknown }>, depth: number): void => {
    for (const child of kids) {
      const id = child?.id;
      if (typeof id !== "string" || id === "") continue;
      out.add(id);
      if (child.type === "bundle" && depth < BUNDLE_CLOSURE_DEPTH) {
        const inner = byId.get(id);
        if (inner && Array.isArray(inner.children)) {
          walk(inner.children as Array<{ id?: unknown; type?: unknown }>, depth + 1);
        }
      }
    }
  };
  walk(children, 0);
  return out;
}

/** Module uuids the bundle's CHILDREN reference (constraint source/target +
 *  nested @{} in their values and in the bundle's changes to them) that are NOT satisfied
 *  within the bundle's closure — external module dependencies. Inner-bundle
 *  refs are handled separately (`bundleChildBundleRefs`); skip `type:"bundle"`
 *  children here. Deduped, first-occurrence order. */
export function bundleChildExternalRefs(
  children: Array<Record<string, unknown>>,
  bundleCatalog: BundleRow[],
): string[] {
  const satisfied = bundleSatisfiedIds(children, bundleCatalog);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const child of children) {
    const type = child?.type;
    if (typeof type !== "string" || type === "bundle") continue;
    const refs = listReferencedUuids({
      id: typeof child.id === "string" ? child.id : "",
      type: type as ReferencingModule["type"],
      payload: (child.payload ?? {}) as Record<string, unknown>,
    });
    // The bundle's own changes to the child can name more wildcards.
    const changes = JSON.stringify(child.instance ?? {}).matchAll(REF_TOKEN_RE);
    for (const uuid of [...refs, ...[...changes].map((m) => m[1])]) {
      if (!uuid || satisfied.has(uuid) || seen.has(uuid)) continue;
      seen.add(uuid);
      out.push(uuid);
    }
  }
  return out;
}

import { describe, expect, it, vi } from "vitest";
import {
  applyCollisionDecisions,
  detectInstallCollisions,
  enforceClashSafety,
  installEnvelope,
  librarySnapshot,
  MAX_KNOWN_SCHEMA_VERSION,
  normalizeInvalidIds,
  type CollisionDecision,
  type InstallCollision,
  type InstallOptions,
  type InstallResult,
  type LibrarySnapshot,
} from "../install";
import type { CommitOk, CommitPayload, ResolvedSelection } from "../commit";

function emptySelection(): ResolvedSelection {
  return {
    bundles: [],
    wildcards: [],
    fixed_values: [],
    combines: [],
    derivations: [],
    constraints: [],
    categories: [],
    templates: [],
  } as unknown as ResolvedSelection;
}

describe("normalizeInvalidIds", () => {
  it("mints a valid 8-hex id for a non-hex module id, rewrites it in place", () => {
    const selection = emptySelection();
    selection.wildcards = [
      { entity: { id: "coloruni", name: "color" }, decision: { kind: "add" } },
      { entity: { id: "ed1bccf8", name: "decor" }, decision: { kind: "add" } },
    ] as unknown as ResolvedSelection["wildcards"];
    const map = normalizeInvalidIds(selection);
    expect(Object.keys(map)).toEqual(["coloruni"]); // valid id untouched
    expect(map.coloruni).toMatch(/^[0-9a-f]{8}$/);
    expect((selection.wildcards[0].entity as { id: string }).id).toBe(map.coloruni);
    expect((selection.wildcards[1].entity as { id: string }).id).toBe("ed1bccf8");
  });

  it("returns an empty map when every id is already valid", () => {
    const selection = emptySelection();
    selection.wildcards = [
      { entity: { id: "ed1bccf8", name: "decor" }, decision: { kind: "add" } },
    ] as unknown as ResolvedSelection["wildcards"];
    expect(normalizeInvalidIds(selection)).toEqual({});
  });

  it("normalizes bundle ids too", () => {
    const selection = emptySelection();
    selection.bundles = [
      { entity: { id: "mybundle", name: "b" }, decision: { kind: "add" } },
    ] as unknown as ResolvedSelection["bundles"];
    expect(normalizeInvalidIds(selection).mybundle).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("detectInstallCollisions — type-conflict flag", () => {
  it("flags a same-id DIFFERENT-kind collision as typeConflict", () => {
    const selection = emptySelection();
    selection.fixed_values = [
      { entity: { id: "aabbccdd", name: "fv" }, decision: { kind: "add" } },
    ];
    const library: LibrarySnapshot = {
      modules: new Map([["aabbccdd", { id: "aabbccdd", name: "wc", type: "wildcard" }]]),
      bundles: new Map(),
    };
    const collisions = detectInstallCollisions(selection, library);
    expect(collisions).toHaveLength(1);
    expect(collisions[0]).toMatchObject({ id: "aabbccdd", kind: "fixed_values", typeConflict: true });
  });

  it("does NOT flag a same-id SAME-kind collision", () => {
    const selection = emptySelection();
    selection.fixed_values = [
      { entity: { id: "aabbccdd", name: "fv" }, decision: { kind: "add" } },
    ];
    const library: LibrarySnapshot = {
      modules: new Map([["aabbccdd", { id: "aabbccdd", name: "old fv", type: "fixed_values" }]]),
      bundles: new Map(),
    };
    const collisions = detectInstallCollisions(selection, library);
    expect(collisions[0]).toMatchObject({ id: "aabbccdd", typeConflict: false });
  });

  it("legacy library row without a type does not raise a clash", () => {
    const selection = emptySelection();
    selection.fixed_values = [
      { entity: { id: "aabbccdd", name: "fv" }, decision: { kind: "add" } },
    ];
    const library: LibrarySnapshot = {
      modules: new Map([["aabbccdd", { id: "aabbccdd", name: "legacy" }]]), // no type
      bundles: new Map(),
    };
    expect(detectInstallCollisions(selection, library)[0].typeConflict).toBe(false);
  });
});

describe("enforceClashSafety — replace can never clobber a different kind", () => {
  const collisions: InstallCollision[] = [
    { kind: "fixed_values", id: "clash", incomingName: "fv", existingName: "wc", typeConflict: true },
    { kind: "wildcard", id: "same", incomingName: "a", existingName: "a-old", typeConflict: false },
  ];

  it("coerces a replace on a clash into install-as-new (rename)", () => {
    const decisions: Record<string, CollisionDecision> = {
      clash: { kind: "replace" },
      same: { kind: "replace" },
    };
    const out = enforceClashSafety(collisions, decisions);
    expect(out.clash).toEqual({ kind: "rename", new_name: "fv" });
    expect(out.same).toEqual({ kind: "replace" }); // non-clash untouched
  });

  it("leaves skip / rename decisions on a clash untouched", () => {
    const decisions: Record<string, CollisionDecision> = {
      clash: { kind: "skip" },
    };
    expect(enforceClashSafety(collisions, decisions).clash).toEqual({ kind: "skip" });
  });
});

function fakeCommit(): {
  importExport: InstallOptions["importExport"];
  seen: CommitPayload[];
} {
  const seen: CommitPayload[] = [];
  const commit = vi.fn(async (payload: CommitPayload): Promise<CommitOk> => {
    seen.push(payload);
    return { ok: true, undo_entry_id: "deadbeefdeadbeef" };
  });
  return { importExport: { commit } as unknown as InstallOptions["importExport"], seen };
}

describe("installEnvelope — natively-supported future versions install as-is", () => {
  it("installs a v4 constraint payload (target_select reach) without rejecting or migrating", async () => {
    const v4Envelope = {
      schema_version: 4,
      bundles: [], wildcards: [], fixed_values: [], combines: [], derivations: [], categories: [], templates: [],
      constraints: [
        {
          id: "cn001abc",
          type: "constraint",
          name: "narrowed reach",
          payload: {
            source_wildcard_id: "wcaaaaaa",
            target_wildcard_id: "wcbbbbbb",
            matrix: {},
            exceptions: [],
            target_select: { mode: "next", count: 2 },
          },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v4Envelope }, { importExport });

    expect(result.ok).toBe(true);
    expect(result.error).toBeUndefined();
    expect(result.installed.constraint).toBe(1);
    // No migration ran for a natively-supported future version.
    expect(result.migratedEntityCount).toBe(0);
    // The constraint reached the commit payload with target_select intact.
    expect(seen).toHaveLength(1);
    const added = seen[0].adds.find((a) => a.kind === "constraint");
    if (!added) throw new Error("constraint add not found in commit payload");
    expect((added.entity.payload as Record<string, unknown>).target_select).toEqual({
      mode: "next",
      count: 2,
    });
  });

  it("installs a v5 wildcard (accepts tag axis) without rejecting or migrating", async () => {
    const v5Envelope = {
      schema_version: 5,
      bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
      wildcards: [
        {
          id: "wcaxis01",
          type: "wildcard",
          name: "outfit",
          payload: {
            sub_categories: ["boots"],
            tag_groups: { SHOES: ["boots"] },
            tag_group_kinds: { SHOES: "accepts" },
            options: [{ id: "o1", value: "hiker", weight: 1, sub_categories: ["boots"] }],
          },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v5Envelope }, { importExport });

    expect(result.ok).toBe(true);
    expect(result.installed.wildcard).toBe(1);
    expect(result.migratedEntityCount).toBe(0);
    const added = seen[0].adds.find((a) => a.kind === "wildcard");
    if (!added) throw new Error("wildcard add not found in commit payload");
    expect((added.entity.payload as Record<string, unknown>).tag_group_kinds).toEqual({
      SHOES: "accepts",
    });
  });

  it("installs a v6 constraint (`only` rule) without rejecting or migrating", async () => {
    const onlyExc = { source_value: "maid", target_value: "apron", mode: "only", factor: 1 };
    const v6Envelope = {
      schema_version: 6,
      bundles: [], wildcards: [], fixed_values: [], combines: [], derivations: [], categories: [], templates: [],
      constraints: [
        {
          id: "cnonly01",
          type: "constraint",
          name: "role-outfit",
          payload: {
            source_wildcard_id: "wcrole01",
            target_wildcard_id: "wcoutf01",
            matrix: { summer: { open: { mode: "only", factor: 1 } } },
            exceptions: [onlyExc],
          },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v6Envelope }, { importExport });

    expect(result.ok).toBe(true);
    expect(result.installed.constraint).toBe(1);
    expect(result.migratedEntityCount).toBe(0);
    const added = seen[0].adds.find((a) => a.kind === "constraint");
    if (!added) throw new Error("constraint add not found in commit payload");
    const payload = added.entity.payload as Record<string, unknown>;
    expect(payload.exceptions).toEqual([onlyExc]);
    expect(payload.matrix).toEqual({ summer: { open: { mode: "only", factor: 1 } } });
  });

  it("installs a v7 derivation (AND / OR condition group) without rejecting or migrating", async () => {
    const condition = {
      match: "any",
      conditions: [
        { var: "mood", op: "equals", value: "calm" },
        { var: "time", op: "is_empty", value: "" },
      ],
    };
    const v7Envelope = {
      schema_version: 7,
      bundles: [], wildcards: [], fixed_values: [], combines: [], constraints: [], categories: [], templates: [],
      derivations: [
        {
          id: "dvgroup1",
          type: "derivation",
          name: "light",
          payload: {
            rules: [{
              id: "r1",
              branches: [{ condition, action: { target_var: "light", mode: "replace", value: "soft" } }],
            }],
          },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v7Envelope }, { importExport });

    expect(result.ok).toBe(true);
    expect(result.installed.derivation).toBe(1);
    expect(result.migratedEntityCount).toBe(0);
    const added = seen[0].adds.find((a) => a.kind === "derivation");
    if (!added) throw new Error("derivation add not found in commit payload");
    const rules = (added.entity.payload as { rules: Array<{ branches: Array<{ condition: unknown }> }> }).rules;
    expect(rules[0].branches[0].condition).toEqual(condition);
  });

  it("installs a v8 wildcard with option negatives without rejecting or migrating", async () => {
    const v8Envelope = {
      schema_version: 8,
      bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
      wildcards: [
        {
          id: "wcneg001",
          type: "wildcard",
          name: "hair",
          payload: {
            var_binding: "hair",
            options: [{ id: "o1", value: "red hair", weight: 1, negative: "blonde" }],
          },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v8Envelope }, { importExport });

    expect(result.ok).toBe(true);
    expect(result.installed.wildcard).toBe(1);
    expect(result.migratedEntityCount).toBe(0);
    const added = seen[0].adds.find((a) => a.kind === "wildcard");
    if (!added) throw new Error("wildcard add not found in commit payload");
    const opts = (added.entity.payload as { options: Array<{ negative?: string }> }).options;
    expect(opts[0].negative).toBe("blonde");
  });

  it("installs a v9 envelope as-is and keeps the option's fallback flag", async () => {
    const v9Envelope = {
      schema_version: 9,
      bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
      wildcards: [
        {
          id: "wcfb0001",
          type: "wildcard",
          name: "hair",
          payload: {
            var_binding: "hair",
            options: [
              { id: "o1", value: "red hair", weight: 1 },
              { id: "o2", value: "hair", weight: 1, fallback: true },
            ],
          },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v9Envelope }, { importExport });

    expect(result.ok).toBe(true);
    expect(result.migratedEntityCount).toBe(0);
    const added = seen[0].adds.find((a) => a.kind === "wildcard");
    if (!added) throw new Error("wildcard add not found in commit payload");
    const opts = (added.entity.payload as { options: Array<{ fallback?: boolean }> }).options;
    expect(opts[1].fallback).toBe(true);
  });

  it("installs a v11 envelope as-is and keeps a ref filter that reads a variable", async () => {
    const v11Envelope = {
      schema_version: 11,
      bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
      wildcards: [
        {
          id: "wcpf0002",
          type: "wildcard",
          name: "scene",
          payload: {
            var_binding: "scene",
            options: [{ id: "o1", value: "at @{0de11002#Setting:$model_variant}", weight: 1 }],
          },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v11Envelope }, { importExport });

    expect(result.ok).toBe(true);
    const added = seen[0].adds.find((a) => a.kind === "wildcard");
    if (!added) throw new Error("wildcard add not found in commit payload");
    const opts = (added.entity.payload as { options: Array<{ value: string }> }).options;
    expect(opts[0].value).toBe("at @{0de11002#Setting:$model_variant}");
  });

  it("installs a v13 envelope as-is and keeps a $name.num read", async () => {
    const v13Envelope = {
      schema_version: 13,
      bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
      wildcards: [
        {
          id: "wcnum001",
          type: "wildcard",
          name: "detail",
          payload: { var_binding: "detail_text", options: [{ id: "o1", value: "(details:$detail.num)", weight: 1 }] },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v13Envelope }, { importExport });

    expect(result.ok).toBe(true);
    const added = seen[0].adds.find((a) => a.kind === "wildcard");
    if (!added) throw new Error("wildcard add not found in commit payload");
    expect((added.entity.payload as { options: Array<{ value: string }> }).options[0].value).toBe("(details:$detail.num)");
  });

  it("installs a v14 envelope as-is and keeps a math block", async () => {
    const v14Envelope = {
      schema_version: 14,
      bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
      wildcards: [
        {
          id: "wcmath01",
          type: "wildcard",
          name: "detail",
          payload: { var_binding: "detail_text", options: [{ id: "o1", value: "(details:{= 1 + 0.2})", weight: 1 }] },
        },
      ],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: v14Envelope }, { importExport });

    expect(result.ok).toBe(true);
    const added = seen[0].adds.find((a) => a.kind === "wildcard");
    if (!added) throw new Error("wildcard add not found in commit payload");
    expect((added.entity.payload as { options: Array<{ value: string }> }).options[0].value).toBe("(details:{= 1 + 0.2})");
  });

  it("rejects an envelope from the future (> MAX_KNOWN) at parse with the future-version error", async () => {
    const futureEnvelope = {
      schema_version: MAX_KNOWN_SCHEMA_VERSION + 1,
      bundles: [], wildcards: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
    };
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: futureEnvelope }, { importExport });

    expect(result.ok).toBe(false);
    expect(result.error?.code).toBe("parse_failed");
    expect(result.error?.message).toMatch(/future schema version/i);
    // Nothing was committed.
    expect(seen).toHaveLength(0);
  });

});

describe("applyCollisionDecisions rename map", () => {
  it("returns oldId→newId for every rename decision", () => {
    const selection = {
      bundles: [], wildcards: [
        { entity: { id: "aaaa1111", name: "Sub", type: "wildcard" }, decision: { kind: "add" } },
      ],
      fixed_values: [], combines: [], derivations: [], constraints: [],
      categories: [], templates: [],
    } as unknown as Parameters<typeof applyCollisionDecisions>[0];
    const renameMap = applyCollisionDecisions(selection, {
      aaaa1111: { kind: "rename", new_name: "Sub copy" },
    });
    const newId = Object.keys(renameMap).length === 1 ? renameMap.aaaa1111 : "";
    expect(newId).toMatch(/^[0-9a-f]{8,}$/);
    expect((selection.wildcards[0].entity as { id: string }).id).toBe(newId);
  });

  it("returns an empty map when there are no renames", () => {
    const selection = {
      bundles: [], wildcards: [
        { entity: { id: "aaaa1111", name: "Sub", type: "wildcard" }, decision: { kind: "add" } },
      ],
      fixed_values: [], combines: [], derivations: [], constraints: [],
      categories: [], templates: [],
    } as unknown as Parameters<typeof applyCollisionDecisions>[0];
    expect(applyCollisionDecisions(selection, { aaaa1111: { kind: "replace" } })).toEqual({});
  });

  it("link drops the incoming entity and remaps its id onto the existing row", () => {
    // D3b: content already exists under a DIFFERENT uuid — don't install a
    // duplicate; point every ref at the row that's already there.
    const selection = {
      bundles: [], wildcards: [
        { entity: { id: "aaaa1111", name: "Sub", type: "wildcard" }, decision: { kind: "add" } },
        { entity: { id: "bbbb2222", name: "Keep", type: "wildcard" }, decision: { kind: "add" } },
      ],
      fixed_values: [], combines: [], derivations: [], constraints: [],
      categories: [], templates: [],
    } as unknown as Parameters<typeof applyCollisionDecisions>[0];
    const renameMap = applyCollisionDecisions(selection, {
      aaaa1111: { kind: "link", target_id: "lib0001" },
    });
    // Remapped onto the existing library row...
    expect(renameMap).toEqual({ aaaa1111: "lib0001" });
    // ...and dropped from the commit (no duplicate row created).
    const ids = selection.wildcards.map((r) => (r.entity as { id: string }).id);
    expect(ids).toEqual(["bbbb2222"]);
  });
});

describe("reattach type surface", () => {
  it("LibrarySnapshot module entries accept community_post_slug", () => {
    const snap: LibrarySnapshot = {
      modules: new Map([["aaaa1111", { id: "aaaa1111", name: "Sub", type: "wildcard", community_post_slug: "author/sub" }]]),
      bundles: new Map(),
    };
    expect(snap.modules.get("aaaa1111")?.community_post_slug).toBe("author/sub");
  });
  it("InstallOptions accepts dependencies, InstallResult carries reattachedRefCount", () => {
    const opts = { importExport: {} as InstallOptions["importExport"], dependencies: [{ module_id: "aaaa1111", slug: "author/sub" }] };
    const res: InstallResult = { ok: true, installed: {} as InstallResult["installed"], warnings: [], migratedEntityCount: 0, reattachedRefCount: 3 };
    expect(opts.dependencies[0].slug).toBe("author/sub");
    expect(res.reattachedRefCount).toBe(3);
  });
});

describe("installEnvelope reattach pass", () => {

  // Publisher uuids must be valid 8-hex: both the nested-`@{}` detector
  // (`REF_TOKEN_RE`) and the rewrite (`uuid-remap`'s `REF_RE`) are hex-gated,
  // so a `@{pubsub01}` (non-hex) ref would be invisible to the machinery. The
  // sketch's mnemonic ids are mapped to hex here (pubsub01→aabb0001 etc.); the
  // slug-bridge + local target ids keep the sketch's intent verbatim.
  const PUB_SUBJECT = "aabb0001";
  const PUB_MOOD = "ccdd0002";

  /** Envelope carrying a constraint (source/target ids) + a wildcard whose
   *  first option embeds an `@{}` ref — both pointing at publisher uuids. */
  function reattachEnvelope() {
    return {
      schema_version: 4,
      bundles: [], fixed_values: [], combines: [], derivations: [], categories: [], templates: [],
      wildcards: [
        {
          id: "wc0001aa",
          type: "wildcard",
          name: "Scene",
          payload: { options: [{ id: "opt00001", value: `a @{${PUB_SUBJECT}} b` }] },
        },
      ],
      constraints: [
        {
          id: "cn0001aa",
          type: "constraint",
          name: "pairing",
          payload: {
            source_wildcard_id: PUB_SUBJECT,
            target_wildcard_id: PUB_MOOD,
            matrix: {},
            exceptions: [],
          },
        },
      ],
    };
  }

  it("remaps a constraint axis + a nested @{} ref to slug-matched local modules", async () => {
    const { importExport, seen } = fakeCommit();
    const library: LibrarySnapshot = {
      modules: new Map([
        ["localsub1", { id: "localsub1", name: "Subject", type: "wildcard", community_post_slug: "author/subject" }],
        ["localmod1", { id: "localmod1", name: "Mood", type: "wildcard", community_post_slug: "author/mood" }],
      ]),
      bundles: new Map(),
    };
    const result = await installEnvelope(
      { envelope: reattachEnvelope() },
      {
        importExport,
        library,
        dependencies: [
          { module_id: PUB_SUBJECT, slug: "author/subject" },
          { module_id: PUB_MOOD, slug: "author/mood" },
        ],
      },
    );

    expect(result.ok).toBe(true);
    expect(result.reattachedRefCount).toBe(3);

    expect(seen).toHaveLength(1);
    const constraint = seen[0].adds.find((a) => a.kind === "constraint");
    if (!constraint) throw new Error("constraint add not found in commit payload");
    const cp = constraint.entity.payload as Record<string, unknown>;
    expect(cp.source_wildcard_id).toBe("localsub1");
    expect(cp.target_wildcard_id).toBe("localmod1");

    const wildcard = seen[0].adds.find((a) => a.kind === "wildcard");
    if (!wildcard) throw new Error("wildcard add not found in commit payload");
    const wp = wildcard.entity.payload as { options: Array<{ value: string }> };
    expect(wp.options[0].value).toBe("a @{localsub1} b");
  });

  it("no-ops when no dependencies are provided", async () => {
    const { importExport, seen } = fakeCommit();
    const result = await installEnvelope({ envelope: reattachEnvelope() }, { importExport });

    expect(result.ok).toBe(true);
    expect(result.reattachedRefCount ?? 0).toBe(0);

    const constraint = seen[0].adds.find((a) => a.kind === "constraint");
    if (!constraint) throw new Error("constraint add not found in commit payload");
    expect((constraint.entity.payload as Record<string, unknown>).source_wildcard_id).toBe(PUB_SUBJECT);
  });

  // BR-B1: a bundle's inner-bundle child ref ({id, type:"bundle"}) reattaches
  // to a local bundle matched by community_post_slug, exactly like a
  // constraint's wildcard axis reattaches to a slug-matched local module.
  const PUB_INNER = "eeff0003";

  /** Envelope carrying a BUNDLE whose children include an inner-bundle ref
   *  (pointing at a publisher bundle uuid) + a leaf wildcard child. */
  function bundleReattachEnvelope() {
    return {
      schema_version: 4,
      wildcards: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
      bundles: [
        {
          id: "bn0001aa",
          name: "Outer",
          children: [
            { id: PUB_INNER, type: "bundle", name: "Inner" },
            { id: "wcleaf01", type: "wildcard", name: "Leaf" },
          ],
        },
      ],
    };
  }

  it("remaps an inner-bundle child ref to a slug-matched local bundle", async () => {
    const { importExport, seen } = fakeCommit();
    const library: LibrarySnapshot = {
      modules: new Map(),
      bundles: new Map([
        ["localinner", { id: "localinner", name: "Inner", community_post_slug: "author/inner" }],
      ]),
    };
    const result = await installEnvelope(
      { envelope: bundleReattachEnvelope() },
      {
        importExport,
        library,
        dependencies: [{ module_id: PUB_INNER, slug: "author/inner" }],
      },
    );

    expect(result.ok).toBe(true);
    expect(result.reattachedRefCount).toBe(1);

    expect(seen).toHaveLength(1);
    const bundle = seen[0].adds.find((a) => a.kind === "bundle");
    if (!bundle) throw new Error("bundle add not found in commit payload");
    const children = bundle.entity.children as Array<{ id: string; type: string }>;
    const inner = children.find((c) => c.type === "bundle");
    if (!inner) throw new Error("inner-bundle child not found");
    expect(inner.id).toBe("localinner");
    // The leaf wildcard child is untouched.
    expect(children.find((c) => c.type === "wildcard")?.id).toBe("wcleaf01");
  });
});

describe("installEnvelope: a pack", () => {
  const row = (id: string, name: string, value: string, more: Record<string, unknown> = {}) => ({
    id, type: "wildcard", name, payload: { var_binding: name, options: [{ id: "o1", value, weight: 1 }] }, ...more,
  });
  const pack = (...helpers: Array<Record<string, unknown>>) => ({
    schema_version: 4, pack: { main: "aaaa0001" },
    wildcards: [row("aaaa0001", "hat", "@{aaaa0002} beret"), ...helpers],
    bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [], templates: [],
  });
  const origin = { post_slug: "mira/hat", version_number: 4, content_rating: "nsfw" as const };

  it("links only the shared item to the post; helpers keep a real post of their own", async () => {
    const { importExport, seen } = fakeCommit();
    await installEnvelope({ envelope: pack(
      row("aaaa0002", "colour", "red"),
      row("aaaa0003", "coat", "coat", { community_post_slug: "ana/coat", community_version_number: 2 }),
      row("aaaa0004", "shoe", "boot", { community_post_slug: "javascript:x", community_version_number: 2 }),
    ) }, { importExport, origin });
    expect(seen[0].adds.map((a) => [a.entity.id, a.entity.community_post_slug, a.entity.community_version_number])).toEqual([
      ["aaaa0001", "mira/hat", 4], ["aaaa0002", undefined, undefined], ["aaaa0003", "ana/coat", 2], ["aaaa0004", undefined, undefined],
    ]);
    expect(seen[0].adds.map((a) => a.entity.content_rating)).toEqual(["nsfw", undefined, undefined, undefined]);
  });

  it("leaves out helpers the library already holds, and asks only about real differences", async () => {
    const { importExport, seen } = fakeCommit();
    const same = row("aaaa0002", "colour", "red");
    const mine = { ...same, payload: { ...same.payload, history: [{ name: "old" }] } };
    const changed = row("aaaa0003", "coat", "my own coat");
    const asked: string[] = [];
    await installEnvelope({ envelope: pack(same, row("aaaa0003", "coat", "coat")) }, {
      importExport, origin,
      library: librarySnapshot([mine, changed] as never, []),
      resolveCollisions: async (rows) => {
        asked.push(...rows.map((r) => r.id));
        return { aaaa0003: { kind: "skip" } };
      },
    });
    expect(asked).toEqual(["aaaa0003"]);
    expect(seen[0].adds.map((a) => a.entity.id)).toEqual(["aaaa0001"]);
  });

  it("points a bundle's children at a helper installed under a new id", async () => {
    const { importExport, seen } = fakeCommit();
    const envelope = {
      ...pack(row("aaaa0002", "colour", "red")),
      pack: { main: "bbbb0001" },
      bundles: [{ id: "bbbb0001", name: "Looks", children: [row("cccc0001", "hat", "@{aaaa0002#colour} beret")] }],
    };
    await installEnvelope({ envelope }, {
      importExport, origin,
      library: librarySnapshot([row("aaaa0002", "colour", "blue")] as never, []),
      resolveCollisions: async () => ({ aaaa0002: { kind: "rename", new_name: "colour 2" } }),
    });
    const newId = seen[0].renames[0].new_id;
    const kids = seen[0].adds.find((a) => a.kind === "bundle")?.entity.children;
    expect(JSON.stringify(kids)).toContain(`@{${newId}#colour}`);
  });
});

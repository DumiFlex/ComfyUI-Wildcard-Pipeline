/**
 * Module-private metadata stashes for extension state we attach to
 * shared LiteGraph objects (nodes, slots). Using WeakMap instead of
 * string-keyed properties (`node._wpSomething = ...`) means:
 *
 *   1. No collision risk — another extension can't accidentally
 *      overwrite our state by using the same string key. The WeakMap
 *      instance is module-private; only this codebase can read or
 *      write through it.
 *   2. Zero serialization footprint — WeakMap entries never appear in
 *      JSON.stringify, for...in, or Object.keys, so transient session
 *      state can't accidentally bleed into the saved workflow.
 *   3. Automatic cleanup — when a node/slot is garbage-collected, the
 *      WeakMap entry vanishes with it. No manual `delete` rituals to
 *      avoid memory leaks.
 *
 * Persistent state (i.e. anything that must survive workflow save +
 * reload) still belongs on `node.properties` (a plain object that
 * litegraph serializes). The collapse_connections flag is the canonical
 * example — it lives on properties, not in here.
 *
 * The keys exported below are typed unknown-by-default; each consumer
 * module narrows them at the call site (or wraps with helper getters).
 * Keep the types loose here so the file stays a single source of
 * truth for "what state we attach where" without becoming a
 * monorepo-of-types.
 */

/** Original `slot.label` snapshot taken when entering the collapse
 *  state. Used by collapse-connections to restore the user-visible
 *  label on expand. Cleared after restore so the next collapse
 *  cycle re-snapshots fresh (preserves any user edits made while
 *  expanded). */
export const slotOrigLabel: WeakMap<object, string | undefined> = new WeakMap();

/** "Has this slot been stashed?" marker — distinct from slotOrigLabel
 *  because the snapshot value can legitimately be `undefined` (slot
 *  had no explicit label, relied on litegraph's name-fallback). The
 *  WeakMap's `has()` answers the question without confusing
 *  "stashed undefined" with "never stashed". */
export const slotLabelStashed: WeakSet<object> = new WeakSet();

/** Marker placed on a node the first time collapse machinery is
 *  attached, so re-attach calls no-op. Replaces the previous string
 *  property `__wpCollapseAttached`. */
export const nodeCollapseAttached: WeakSet<object> = new WeakSet();

/** Per-node config object passed to attachCollapsableConnections.
 *  setCollapsed reads this back so callers don't need to re-supply
 *  the config every toggle. Replaces the previous string property
 *  `__wpCollapseConfig`. */
export const nodeCollapseConfig: WeakMap<object, unknown> = new WeakMap();

/** Subgraph-badge instance attached to a SubgraphNode by the badge
 *  syncer. Replaces the previous string property `_wpBadge`. */
export const nodeBadge: WeakMap<object, unknown> = new WeakMap();

/** The badge getter `badge-slot.ts` puts in a SubgraphNode's `badges`
 *  once, so Nodes 2.0 sees badges that appear later. */
export const nodeBadgeSlot: WeakMap<object, () => unknown> = new WeakMap();

/** Last computed severity for the subgraph badge — used to skip
 *  unnecessary repaints when the inner-graph conflict scan returns
 *  the same severity twice in a row. Replaces `_wpBadgeSeverity`. */
export const nodeBadgeSeverity: WeakMap<object, "info" | "warning" | "error" | null> = new WeakMap();

/** Cleanup function returned by the badge syncer's onConnectionsChange
 *  override + interval, called on node removal to detach handlers.
 *  Replaces `_wpBadgeCleanup`. */
export const nodeBadgeCleanup: WeakMap<object, () => void> = new WeakMap();

/** Active collapse-animation token (a monotonic number per node).
 *  setCollapsed bumps the token and reads it on each rAF tick;
 *  when a fresh toggle bumps again, the old tween's check fails and
 *  it bails. Prevents "double animation" jitter when the user
 *  toggles rapidly. */
export const nodeCollapseAnimToken: WeakMap<object, number> = new WeakMap();

/** Active subgraph-badge pulse token. Same pattern as the collapse
 *  token — bumped each time a fresh pulse starts so a previous in-flight
 *  rAF loop bails on its next tick. Prevents two pulses fighting over
 *  the same badge's geometry when severity changes back-to-back. */
export const nodeBadgePulseToken: WeakMap<object, number> = new WeakMap();
/** Set membership during an active collapse animation. Added when
 *  `animateResize` schedules its first rAF, deleted when the final
 *  rAF tick falls through to `snapToSize`. Read by the widget
 *  autosize machinery (`pushSize`, `requestRelayout` in
 *  `widgets/_shared.ts`) to suppress observer-driven setSize while
 *  the node height is being tweened — otherwise pushSize would
 *  instantly snap the node to its collapsed target the moment Vue
 *  removes the rows from the DOM, and the animation would visibly
 *  start from the collapsed state instead of tweening down from the
 *  expanded one. The token map alone can't carry this signal: tokens
 *  persist across animations (last value retained), so `.has(node)`
 *  is true forever after the first collapse. */
export const nodeCollapseAnimating: WeakSet<object> = new WeakSet();

/** Caret-aware insert hook for a node's template editor, published by
 *  `widgets/templateEditor.ts` when it mounts and read by the assembler
 *  helper's chip strip.
 *
 *  Needed because the helper and the editor are two SEPARATE widgets on
 *  the same node — the helper can reach the editor's VALUE through
 *  `widget.value`, but a value write replaces the whole string and loses
 *  the caret. Before Vue Nodes the helper spliced into `widget.inputEl`
 *  (a real textarea); that element is now detached and unrendered, so the
 *  only way to insert AT THE CARET is to ask the editor to do it. Absent
 *  entry ⇒ the editor hasn't mounted yet, and callers fall back to a
 *  value-level append. */
export const templateInsertAtCaret: WeakMap<object, (token: string) => void> = new WeakMap();

/** Seed capture from a WP_Context run's `executed` UI payload
 *  (`widgets/context.ts`), read back by the seed-lock toggles. Session
 *  state, so WeakMaps rather than string keys on the node. Replaces the
 *  previous string properties `__wp_last_used_seed__` (chain seed),
 *  `__wp_last_used_per_module__` (moduleId → effective seed) and
 *  `__wp_loop_seeds__` (the Loop's per-iteration series). */
export const nodeLastUsedSeed: WeakMap<object, number> = new WeakMap();
export const nodeLastUsedPerModule: WeakMap<object, Record<string, number>> = new WeakMap();
export const nodeLoopSeeds: WeakMap<object, number[]> = new WeakMap();
/** WP_Context: the seed each frame ran with last run (frame index → seed),
 *  from its `frame_seeds` UI output, whatever its Seed from source. */
export const nodeFrameSeeds: WeakMap<object, Map<number, number>> = new WeakMap();
/** WP_Context: per frame, the rows that rolled on a seed of their own (`_uid`
 *  → seed): No repeats rolled them again. */
export const nodeFrameRowSeeds: WeakMap<object, Map<number, Record<string, number>>> = new WeakMap();
/** WP_Context: the option each wildcard use picked last run, by `_uid`
 *  (`module_picks`), and per frame (`frame_picks`), for the row's lock value. */
export const nodeLastPicks: WeakMap<object, { all: Record<string, LastPick>; frames: Map<number, Record<string, LastPick>> }> = new WeakMap();
/** WP_Context: the picks inside each use's picked option(s) last run (nested
 *  `@{}` refs by spot + the seed the text rolled on), by `_uid`
 *  (`module_refs`) and per frame (`frame_refs`), held by a value lock. */
export const nodeLastRefs: WeakMap<object, { all: Record<string, LastRefs>; frames: Map<number, Record<string, LastRefs>> }> = new WeakMap();
/** One use's nested picks last run (`locked_refs`' shape). */
export interface LastRefs { seed: number; picks: Record<string, string | string[]> }
/** One use's last-run pick: an option id, or a multi-pick row's ids. */
export type LastPick = string | string[];
/** WP_Context: the source its last run's seed came from (`seed_source`). */
export const nodeSeedSource: WeakMap<object, string> = new WeakMap();

/** Previous run's `loop_seeds` series for a Context Loop / Seed List node
 *  (`widgets/_seed-capture.ts`), driving the seed modal's "lock previous".
 *  Replaces the string property `__wp_prev_seeds__`. */
export const nodePrevSeeds: WeakMap<object, number[]> = new WeakMap();

/** A bookmark's live config cell and writer (`widgets/bookmark.ts`), so
 *  the dock, the key listener and the hidden-node filter read the same
 *  state the node's widget edits. A WP Note that is also a bookmark has a
 *  cell of kind "note", whose `get` is null while its switch is off. */
export const bookmarkCells: WeakMap<object, { get(): unknown; set(next: unknown): void; kind?: "note" }> = new WeakMap();

/** Opens a node's edit view (`extension/node-toolbar.ts`): the pencil in
 *  ComfyUI's selection toolbar calls it. Registered by the widget glue of
 *  each node with an edit view (WP Toggles, WP Bookmark, WP Note). */
export const nodeEditors: WeakMap<object, () => void> = new WeakMap();

/** Every WP DOM widget host a node owns. WP Debug's "Show node" looks up the
 *  row it should flash inside them (works in both renderers: the legacy
 *  renderer keeps DOM widgets in an overlay, not inside a node card). */
export const nodeWidgetHosts: WeakMap<object, Set<HTMLElement>> = new WeakMap();

import { createApp, defineAsyncComponent, defineComponent, effectScope, h, type App, type Component, type EffectScope } from "vue";

import { repairDuplicateOptionIds } from "./repair-option-ids";
import { nodeCollapseAnimating, nodeWidgetHosts } from "../extension/_stashes";
import { isVueNodes } from "../extension/renderer";
import { installClipboardShield } from "./clipboard-shield";
import { registerOverlapClip } from "./dom-clip";
import { installWheelShield } from "./wheel-shield";
import { clearRunError, runErrorOf } from "../extension/run-errors";
import { flagsOf, heightOwnedAtLoad, resolveSizing, widthBand, widthFloor, type SizingPolicy } from "./node-sizing";

const Banner = defineAsyncComponent(() => import("@/kit/Banner.vue"));

/**
 * Wrap a widget's component so it shows the node's run error above itself
 * (see `extension/run-errors.ts`). Only the node's first widget host shows
 * it, so a node with two WP widgets gets one strip. A filling widget gets
 * it laid over its top edge, since its content already fills the box.
 */
function withRunError<P>(node: MountTargetNode, host: HTMLElement, inner: Component<P>, overlay: boolean): Component<P> {
  return defineComponent({
    inheritAttrs: false,
    setup(_, { attrs }) {
      return () => {
        const err = runErrorOf(node);
        const first = err ? nodeWidgetHosts.get(node)?.values().next().value === host : false;
        const strip = err && first
          ? h(
              "div",
              {
                class: "wp-run-error",
                style: overlay
                  ? { position: "absolute", top: "0", left: "0", right: "0", zIndex: "5" }
                  : { marginBottom: "6px" },
                "data-test": "wp-run-error", "data-wp-part": "run-error", "data-wp-part-label": "Run error" },
              [
                h(
                  Banner,
                  {
                    tone: "danger",
                    size: "sm",
                    title: "Stopped the run",
                    dismissible: true,
                    dismissLabel: "Hide this error",
                    onDismiss: () => clearRunError(node),
                  },
                  { default: () => err.message },
                ),
              ],
            )
          : null;
        return [strip, h(inner as Component, attrs)];
      };
    },
  }) as unknown as Component<P>;
}

export interface DomWidget {
  element: HTMLElement;
  options?: Record<string, unknown>;
}

export interface DomWidgetHost {
  widget: DomWidget;
  element: HTMLElement;
  app: App;
  /** Tear the widget down: stop its effect scope, run registered cleanups,
   *  unmount the Vue app. Idempotent. Called automatically when the node is
   *  removed from its graph (chained onto `node.onRemoved`). */
  unmount: () => void;
  /** Effect scope owned by this host and stopped on unmount. Glue code that
   *  creates `reactiveFromGraph` refs or `watch`es outside a component's
   *  `setup()` must create them inside it (pass `scope` in the options, or
   *  `host.scope.run(...)`) so their intervals are cleared on removal. */
  scope: EffectScope;
  /** Register extra teardown (listeners, observers) to run on unmount. */
  onCleanup: (fn: () => void) => void;
  getValue: () => string;
  setValue: (v: string) => void;
  /** Trigger a node relayout — runs the canonical 3-step
   *  (`computeSize → setSize → setDirtyCanvas`) once. Callers invoke
   *  this when their state has changed in a way that affects the
   *  width returned by their `minWidth` getter. Re-entrant calls
   *  collapse via an internal flag, so a burst of state changes
   *  yields exactly one setSize. */
  requestRelayout: () => void;
  /** Change the `minHeight` floor (e.g. a bar that comes and goes on top
   *  of a `fillHost` editor), then relayout. */
  setMinHeight: (px: number) => void;
}

export interface MountTargetNode {
  addDOMWidget(name: string, type: string, el: HTMLElement, opts?: Record<string, unknown>): DomWidget & {
    computeLayoutSize?: (n: unknown) => { minWidth: number; minHeight: number };
  };
}

export interface CreateDomWidgetHostOptions<P extends Record<string, unknown>> {
  initialValue?: string;
  /** Notified whenever ComfyUI's value setter is invoked — e.g. workflow load. */
  onValueRestored?: (v: string) => void;
  componentProps?: P;
  /** Minimum widget height in pixels. Skips per-frame DOM measurement. */
  minHeight?: number;
  /** Force the parent node to be at least this wide (px). LoRA Manager
   *  docs §4.3. Accepts either a static number OR a getter function
   *  — the function is called every time litegraph queries
   *  computeLayoutSize during relayout, so callers can return a value
   *  that depends on current widget state (e.g. wider when a conflict
   *  badge is rendered, narrower when it isn't). */
  minWidth?: number | (() => number);
  /**
   * Fill the host's allocated height instead of growing the node to fit
   * content. Use for read-only viewers (debug snapshot) where the node size
   * should drive the viewer, not the other way around. Disables autosize
   * observation; component CSS should set `height: 100%` on its root.
   */
  fillHost?: boolean;
  /**
   * When true, ignore user height-drag and ALWAYS follow content min
   * height. Width still preserves user drag (per-axis policy). Use for
   * widgets where the content has a well-defined natural height that
   * the user shouldn't override — collapse/expand animations break when
   * the node is stuck at a manually-set tall height. Defaults to
   * `false` (current behavior: preserve user height drag).
   */
  autoHeight?: boolean;
  /**
   * Keep the widget's input socket.
   *
   * Every other WP widget is a self-contained editor with no meaningful
   * upstream value, so the default hides the socket. The assembler's
   * template editor is the exception: it stands in for a native multiline
   * STRING widget, and that widget could always be driven by a link from
   * another node's STRING output. The frontend decides by reading
   * `options.socketless` off the widget the custom-widget factory returns
   * — falsy is what makes it call `addInput(name, spec.type, {widget})`.
   */
  socketed?: boolean;
  /**
   * Cap the widget's height at its content height (report `maxHeight` equal
   * to the measured minimum). For a fixed-size box sharing a node with a
   * `fillHost` editor: the node's spare height then goes to the editor
   * instead of leaving a dead band under this box.
   */
  fitContent?: boolean;
  /**
   * The glue sizes the node itself: the host still reports its measured
   * height as the widget's minimum, but never resizes the node (no grid
   * snap, no computeSize margins). For a node that must be exactly its
   * content, like WP Note.
   */
  ownSize?: boolean;
  /** The DOM widget's inset inside the node, in px. ComfyUI's default is 10. */
  margin?: number;
  /**
   * Under Nodes 2.0 a content-height host fits the node to its content
   * (see `vueContentHeight`) only when it is the node's one widget. Set
   * this when the other widgets sit above the host in plain rows that
   * never stretch (WP Seeds' `base_seed`), so the host takes all the slack.
   */
  vueFitWithWidgets?: boolean;
  /**
   * The node's sizing policy (`node-sizing.ts`): width floor (and whether
   * the content's own width raises it), height mode, narrow / wide
   * breakpoints and whether the host is a `wp-node` size container. Folds
   * in `minWidth` / `autoHeight` / `fillHost` / `fitContent` / `ownSize`,
   * winning where both speak.
   */
  sizing?: SizingPolicy;
  /**
   * Effect scope the glue already ran its reactive setup in (see
   * {@link buildInScope}). The host adopts it and stops it on unmount.
   * Omitted → the host creates its own (`host.scope`).
   */
  scope?: EffectScope;
  /**
   * The node shows its own run error (Var → Choice paints its last-execute
   * row). Otherwise the node's first widget host draws a danger strip above
   * its content while `runErrorOf(node)` holds a message.
   */
  ownRunError?: boolean;
}

/**
 * Run widget glue inside a fresh effect scope, so every `reactiveFromGraph`
 * / `watch` it creates outside a component `setup()` is disposed with the
 * widget. `build` receives the scope to hand to `createDomWidgetHost`.
 */
export function buildInScope<T>(build: (scope: EffectScope) => T): T {
  // Detached: the widget's lifetime is the node's, never an ambient scope's.
  const scope = effectScope(true);
  const result = scope.run(() => ({ v: build(scope) }));
  if (!result) throw new Error("wp: widget scope inactive");
  return result.v;
}

/** LiteGraph snaps node size to this grid by default. Mirror it when
 *  we set sizes programmatically so auto-grow lands on the same grid
 *  the user gets when they drag, rather than off-by-a-pixel drift. */
/** Whether an element cuts its text with an ellipsis, per element: that
 *  comes from its classes, and reading every descendant's computed style
 *  on each content resize was a style recalc per element per widget. */
const ellipsisCache = new WeakMap<Element, boolean>();
function cutsWithEllipsis(el: HTMLElement): boolean {
  let hit = ellipsisCache.get(el);
  if (hit === undefined) {
    hit = getComputedStyle(el).textOverflow === "ellipsis";
    ellipsisCache.set(el, hit);
  }
  return hit;
}

const NODE_SIZE_GRID = 10;

function snapToGrid(n: number): number {
  return Math.round(n / NODE_SIZE_GRID) * NODE_SIZE_GRID;
}

/* ── fillHost upkeep registry ──────────────────────────────────────────
 *
 * One document-level observer drives every `fillHost` widget's `syncFill`.
 * Per-widget observation does not work: the widget is built before its node
 * element exists, and the renderer is togglable at runtime, so the element can
 * appear arbitrarily later. `childList` only — the syncs write class and style
 * attributes, which this never sees, so there is no feedback loop.
 */
const fillSyncs = new Set<() => void>();
let fillSyncObserver: MutationObserver | null = null;
let fillSyncQueued = false;

function flushFillSyncs(): void {
  fillSyncQueued = false;
  for (const sync of [...fillSyncs]) sync();
}

function queueFillSync(): void {
  if (fillSyncQueued) return;
  fillSyncQueued = true;
  requestAnimationFrame(flushFillSyncs);
}

function registerFillSync(sync: () => void): void {
  fillSyncs.add(sync);
  if (
    !fillSyncObserver
    && typeof MutationObserver !== "undefined"
    && typeof document !== "undefined"
    && document.body
  ) {
    fillSyncObserver = new MutationObserver(queueFillSync);
    fillSyncObserver.observe(document.body, { childList: true, subtree: true });
  }
  queueFillSync();
}

function unregisterFillSync(sync: () => void): void {
  fillSyncs.delete(sync);
}

/* ── Nodes 2.0 slot adoption ────────────────────────────────────────────
 *
 * Nodes 2.0 draws each DOM widget into a slot (`WidgetDOM.vue`) that attaches
 * `widget.element` once, when the slot mounts. A graph reload that keeps node
 * ids (undo / redo, reloading the same workflow) builds new nodes and new
 * widgets but keeps the slots, so they go on showing the OLD element, whose
 * Vue app was unmounted with its node: every WP node turned blank on Ctrl+Z.
 * A new host that is still off the page a few frames after it was made finds
 * the slot holding a stale host for the same node id and widget name and
 * takes its place. Live hosts are tracked so a slot that belongs to a working
 * widget is never taken.
 */
const liveHosts = new WeakSet<HTMLElement>();

function adoptStaleSlot(node: unknown, widgetName: string, host: HTMLElement): void {
  if (typeof document === "undefined" || typeof requestAnimationFrame === "undefined") return;
  if (!isVueNodes()) return;
  let frames = 0;
  const tick = (): void => {
    if (host.isConnected || !liveHosts.has(host) || !isVueNodes()) return;
    const id = (node as { id?: unknown }).id;
    if (id == null) return;
    const card = [...document.querySelectorAll<HTMLElement>("[data-node-id]")]
      .find((el) => el.getAttribute("data-node-id") === String(id));
    const stale = card
      ? [...card.querySelectorAll<HTMLElement>(".wp-widget")]
        .find((el) => el.dataset.wpWidget === widgetName && !liveHosts.has(el))
      : undefined;
    if (stale?.parentElement) {
      stale.parentElement.replaceChildren(host);
      return;
    }
    if (++frames < 30) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ── No resizing under a held pointer ─────────────────────────────────
 *
 * While the user drags a node's corner, both canvases set the node's size
 * from the pointer on every move. A setSize of ours in between (the content
 * got taller as it reflowed narrower) fights that drag: the node flicks
 * between our height and the pointer's on each move. So while any pointer
 * button is down, a widget only notes that it wants a resize and does it once
 * the button comes up. */
let pointerHeld = false;
const afterRelease = new Map<HTMLElement, () => void>();
function flushAfterRelease(): void {
  pointerHeld = false;
  const pending = [...afterRelease.values()];
  afterRelease.clear();
  for (const run of pending) {
    try { run(); } catch (err) { console.error("[wp] deferred resize failed", err); }
  }
}
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => { pointerHeld = true; }, true);
  window.addEventListener("pointerup", flushAfterRelease, true);
  window.addEventListener("pointercancel", flushAfterRelease, true);
  window.addEventListener("blur", flushAfterRelease);
}

/** Each node element's width floor per widget host: a node with two WP
 *  widgets (the Assembler) takes the larger. */
const nodeFloors = new WeakMap<HTMLElement, Map<HTMLElement, number>>();

function publishFloor(nodeEl: HTMLElement, host: HTMLElement, px: number): void {
  let floors = nodeFloors.get(nodeEl);
  if (!floors) nodeFloors.set(nodeEl, (floors = new Map()));
  if (px > 0) floors.set(host, px);
  else floors.delete(host);
  for (const h of floors.keys()) if (!h.isConnected && h !== host) floors.delete(h);
  const max = Math.max(0, ...floors.values());
  const want = max > 0 ? `${max}px` : "";
  if (nodeEl.style.minWidth !== want) nodeEl.style.minWidth = want;
}

interface ResizableNode {
  size?: number[];
  computeSize?: () => [number, number] | number[];
  setSize?: (size: [number, number] | number[]) => void;
  setDirtyCanvas?: (foreground: boolean, background: boolean) => void;
}

/* ── Mirrors: one node's panel shown on another node ─────────────────────
 *
 * "Show on subgraph node" (extension/show-on-subgraph.ts) draws a panel of a
 * node inside a subgraph on the subgraph node too. It calls the panel's own
 * `create(node, inputName)` inside {@link buildMirror}: every
 * `createDomWidgetHost` for that node then mounts on the subgraph node
 * (`hostNode`) under its own widget name, framed with the inner node's title
 * and a Hide button, while the panel's own code keeps reading and changing
 * the inner node. The two hosts of one widget share its value: a change in
 * either reaches the other through its `onValueRestored`, the same path a
 * workflow load takes. Only the inner widget is saved and run.
 */
export interface MirrorMount {
  /** The node whose panel is shown (inside the subgraph). */
  dataNode: object;
  /** The node it is shown on (the subgraph node). */
  hostNode: MountTargetNode;
  /** The widget name on the host node; unique per shown panel. */
  widgetName: string;
  /** Header text: the inner node's title, read on every render. */
  title: () => string;
  /** The Hide button. */
  onHide: () => void;
  /** The node's own panel went away (node deleted, graph cleared): drop the
   *  copy without forgetting that it was shown. */
  onOrphan: () => void;
  /** Parts of the panel this copy leaves out (`data-wp-part` ids). */
  hidden?: () => string[];
  /** The "Choose what shows" menu changed them. */
  onHiddenChange?: (ids: string[]) => void;
  /** Whether the copy can move up (-1) / down (1) among the node's copies. */
  canMove?: (dir: -1 | 1) => boolean;
  /** Move the copy up (-1) or down (1). */
  onMove?: (dir: -1 | 1) => void;
}

let mirrorMount: MirrorMount | null = null;

/** Build `create`'s widget(s) for `mount.dataNode` on `mount.hostNode`. */
export function buildMirror<T>(mount: MirrorMount, build: () => T): T {
  const previous = mirrorMount;
  mirrorMount = mount;
  try {
    return build();
  } finally {
    mirrorMount = previous;
  }
}

/** True while a panel for `node` is being built as a mirror. Panels skip
 *  what belongs to the node itself (its dots, its toolbar pencil). */
export function isMirrorBuild(node: unknown): boolean {
  return mirrorMount !== null && mirrorMount.dataNode === node;
}

interface Peer {
  primary: boolean;
  /** Take a value another host of the same widget set. */
  receive: (v: string) => void;
  /** The current value. */
  value: () => string;
  /** A mirror whose primary went away. */
  orphan?: () => void;
}

/** Hosts of one widget (the node's own, plus mirrors), by node and name. */
const peers = new WeakMap<object, Map<string, Set<Peer>>>();

function peersOf(node: object, name: string): Set<Peer> {
  let byName = peers.get(node);
  if (!byName) peers.set(node, (byName = new Map()));
  let set = byName.get(name);
  if (!set) byName.set(name, (set = new Set()));
  return set;
}

/** The node's own host of a widget, if it has one. */
export function primaryValue(node: object, name: string): string | undefined {
  for (const p of peers.get(node)?.get(name) ?? []) if (p.primary) return p.value();
  return undefined;
}

// The frame (title, Choose what shows, Hide) loads only once a panel is shown.
const MirrorFrame = defineAsyncComponent(() => import("./mirror-frame"));

export function createDomWidgetHost<P extends Record<string, unknown>>(
  node: MountTargetNode,
  widgetName: string,
  component: Component<P>,
  options: CreateDomWidgetHostOptions<P> = {},
): DomWidgetHost {
  // Built as a mirror: the widget goes on the mirror's host node under its
  // own name; `node` stays the node the panel reads and changes.
  const mirror = isMirrorBuild(node) ? mirrorMount : null;
  const mount: MountTargetNode = mirror ? mirror.hostNode : node;
  const mountName = mirror ? mirror.widgetName : widgetName;
  // A copy shares the subgraph node with other widgets, so a panel that
  // fills its own node (Debug) sizes to its content there instead.
  // One policy from `sizing` and the older flags; the internals below still
  // branch on the flags, now derived from it.
  let sizing = resolveSizing(options.sizing, options);
  if (mirror && sizing.height === "fill") {
    sizing = { ...sizing, height: "grow" };
    options = { ...options, minHeight: Math.max(options.minHeight ?? 0, 240) };
  }
  options = { ...options, ...flagsOf(sizing) };
  if (mirror) {
    const inner = component;
    const frame = mirror;
    component = defineComponent({
      setup: () => () =>
        h(MirrorFrame, {
          scope: frame.widgetName,
          title: frame.title,
          hidden: frame.hidden?.() ?? [],
          inner,
          innerProps: (options.componentProps ?? {}) as Record<string, unknown>,
          onHide: frame.onHide,
          "onUpdate:hidden": (ids: string[]) => frame.onHiddenChange?.(ids),
          canMove: (dir: -1 | 1) => frame.canMove?.(dir) ?? false,
          onMove: (dir: -1 | 1) => frame.onMove?.(dir),
        }),
    }) as unknown as Component<P>;
  }
  const host = document.createElement("div");
  host.classList.add("wp-widget");
  host.dataset.wpWidget = mountName;
  liveHosts.add(host);
  {
    let hosts = nodeWidgetHosts.get(mount);
    if (!hosts) nodeWidgetHosts.set(mount, (hosts = new Set()));
    hosts.add(host);
  }
  host.style.width = "100%";
  host.style.boxSizing = "border-box";
  if (sizing.container) {
    // The content reflows with `@container wp-node (max-width: …)`.
    host.style.containerType = "inline-size";
    host.style.containerName = "wp-node";
    host.dataset.wpContainer = "";
  }

  // Inner element receives Vue's mount. Its natural (content) height is what
  // we feed back as the node's required height. Observing the outer host
  // would only ever report ComfyUI's own assigned height (== getMinHeight),
  // which gives a tautology — height never grows because we measure the
  // value we just set.
  const inner = document.createElement("div");
  inner.classList.add("wp-widget__inner");
  inner.style.width = "100%";
  inner.style.boxSizing = "border-box";
  if (options.fillHost) {
    // Stretch to whatever ComfyUI gives us so the component can flex into the
    // available space.
    inner.style.height = "100%";
    host.style.height = "100%";
    // Take the content out of flow immediately, and in BOTH renderers.
    //
    // Under Nodes 2.0 in-flow content pushes the node to fit the payload (see
    // the block comment on syncFill). Doing it here rather than from the
    // observer matters because the push needs only one frame, and gating it on
    // `isVueNodes()` does not work either: the renderer is togglable at
    // runtime from the menu, so a widget built under legacy would never have
    // run the branch. Measured — toggling live with content on screen jumped
    // the node from 380 to 1200.
    //
    // Legacy is unaffected by construction: it gives the host a definite box
    // and the content filled it already; filling it absolutely is the same
    // picture, and its numbers are unchanged (host 354u, scroller engaged,
    // 500x240 floor).
    host.style.position = "relative";
    host.style.minHeight = `${snapToGrid(options.minHeight ?? 80)}px`;
    inner.style.position = "absolute";
    inner.style.top = "0";
    inner.style.left = "0";
    inner.style.right = "0";
    inner.style.bottom = "0";
  }
  host.appendChild(inner);
  if (!mirror && !options.ownRunError) component = withRunError(node, host, component, options.fillHost === true);

  // Clipboard-shortcut shield (on-node inputs). Stops Ctrl+A/C/X/V/Z/Y +
  // copy/cut/paste from bubbling out of the widget to ComfyUI's canvas
  // handlers when the focused target is editable, so the input gets the native
  // text op (not node select/copy/paste). Bubble-phase + no preventDefault, so
  // the input's own handlers still run. The same util backs the global
  // body-level shield (main.ts) that covers Teleported modals (Injector
  // binding field, instance-edit modals, etc.). See widgets/clipboard-shield.ts.
  installClipboardShield(inner);
  // Keep the wheel scrolling our content rather than zooming the canvas — see
  // wheel-shield.ts. Installed on the host so it covers every widget, not just
  // the fillHost ones.
  const removeWheelShield = installWheelShield(host);

  let state = options.initialValue ?? "";

  // Shared value between this host and the widget's other hosts.
  const siblings = peersOf(node, widgetName);
  /** A mirror passes its changes on only once it holds the real value, so
   *  defaults a panel writes while it starts never reach the node. */
  let seeded = !mirror;
  const self: Peer = {
    primary: !mirror,
    receive: (v) => {
      if (v === state && seeded) return;
      state = v;
      seeded = true;
      options.onValueRestored?.(v);
    },
    value: () => state,
    ...(mirror ? { orphan: () => mirror.onOrphan() } : {}),
  };
  function broadcast(v: string): void {
    if (!seeded) return;
    for (const p of siblings) if (p !== self) p.receive(v);
  }
  siblings.add(self);
  if (mirror) {
    // After the glue's own start-up code (which may still be using its
    // `host` binding), take the node's value.
    queueMicrotask(() => {
      const current = primaryValue(node, widgetName);
      if (current !== undefined) self.receive(current);
      else seeded = true;
    });
  }
  // baseMin pre-snapped so the initial `getMinHeight` answer + every
  // subsequent floor enforcement land on the LiteGraph grid. Without
  // this, the first paint reports a raw min, ComfyUI sizes the node
  // to it, then our autosize snaps a moment later — visible as a
  // two-step resize.
  let baseMin = snapToGrid(options.minHeight ?? 80);
  let minHeight = baseMin;

  const widgetOpts: Record<string, unknown> = {
    socketless: !options.socketed,
    getValue: () => state,
    setValue: (v: string) => {
      state = v;
      options.onValueRestored?.(v);
      broadcast(v);
    },
    // Cached number so ComfyUI skips per-frame getComputedStyle (perf hint
    // from LoRA Manager's DOM widget guide).
    getMinHeight: () => minHeight,
    ...(options.margin !== undefined ? { margin: options.margin } : {}),
    ...(options.fitContent ? { getMaxHeight: () => minHeight } : {}),
  };

  // A mirror's value lives in the node it shows; never save it twice.
  if (mirror) widgetOpts.serialize = false;
  const widget = mount.addDOMWidget(mountName, "wp-dom", host, widgetOpts);
  // Legacy renderer: hide the parts of this widget that a node drawn above
  // it covers (ComfyUI's own clipping only cuts out the selected node).
  const removeOverlapClip = registerOverlapClip(mount as unknown as Parameters<typeof registerOverlapClip>[0], host);
  // Force a minimum node width if requested. LoRA Manager docs §4.3 —
  // only way to widen the node from a DOM widget is overriding
  // computeLayoutSize. `minWidth` accepts either a static number or
  // a getter; the getter is called each layout pass, so callers can
  // recompute from their own state (e.g. width depends on whether a
  // conflict badge is rendered). This is the "pull-based" pattern
  // documented in the Comfy-Org frontend source — layout asks us,
  // we don't push back via setSize. No observer cascade is possible
  // because nothing observes the DOM.
  // The floor is the declared minimum, raised to the content's min-content
  // width when the policy asks (`contentMinW`, measured with the height).
  let contentMinW: number | null = null;
  const inset = options.margin ?? 10;
  const declaredMin = sizing.minWidth;
  const minWidthGetter: (() => number) | null = declaredMin || sizing.contentWidth
    ? () => widthFloor(declaredMin ? declaredMin() : 0, contentMinW, inset)
    : null;
  /** The content's narrowest width without overflow: its widest word,
   *  fixed box or control. Read in layout px, so the canvas zoom never
   *  changes it. */
  function measureContentMin(): void {
    if (!sizing.contentWidth) return;
    // Text cut with an ellipsis is meant to shrink: it counts as empty here
    // (`contain: inline-size`), or a long name would widen the floor.
    const cut: Array<[HTMLElement, string]> = [];
    if (typeof getComputedStyle === "function") {
      for (const el of inner.querySelectorAll<HTMLElement>("*")) {
        if (!cutsWithEllipsis(el)) continue;
        cut.push([el, el.style.contain]);
        el.style.contain = "inline-size";
      }
    }
    // A container widget is measured in its NARROWEST layout (the host
    // squeezed to nothing, so every `@container wp-node (max-width: …)` rule
    // applies). Measured in the layout it happens to be in, the floor jumped
    // as the node crossed a breakpoint: the wide layout's floor sat above the
    // narrow one's, so a drag into the narrow layout let the floor drop, and a
    // drag back out raised it under the pointer.
    const hostWas = host.style.width;
    if (sizing.container) host.style.width = "0px";
    const was = inner.style.width;
    inner.style.width = "min-content";
    const w = inner.offsetWidth;
    inner.style.width = was;
    if (sizing.container) host.style.width = hostWas;
    for (const [el, c] of cut) el.style.contain = c;
    if (w > 0) contentMinW = w;
  }
  if (minWidthGetter) {
    const getter = minWidthGetter;
    // Snap the reported minWidth so ComfyUI's first layout pass already
    // sees a grid-aligned value. If we returned the raw getter result,
    // litegraph would size to that, then our setSize call below would
    // round to the next grid step — perceived as a two-step resize.
    widget.computeLayoutSize = () => ({
      minWidth: snapToGrid(getter()),
      minHeight,
      ...(options.fitContent ? { maxHeight: minHeight } : {}),
    });
  }
  // createApp's prop overload requires the second arg's keys to extend the
  // component's prop keys. With componentProps?: P (defaulting to {}), TS
  // won't narrow back to P at this call site. Cast through `unknown` once
  // here — the public API on createDomWidgetHost is still strict in P.
  const app = createApp(component, (options.componentProps ?? {}) as unknown as P);
  app.mount(inner);
  adoptStaleSlot(mount, mountName, host);

  const scope = options.scope ?? effectScope(true);
  const cleanups: Array<() => void> = [];

  // Observe inner content height. When Vue grows the DOM, bump minHeight (so
  // ComfyUI's getMinHeight callback returns the right value) and grow the node
  // ONLY when its current height is below what the content needs.
  //
  // Important: never call setSize unconditionally. computeSize() returns the
  // *minimum* layout size; calling setSize(computeSize()) on every observer
  // fire would (a) override the user's manual drag-larger, and (b) override
  // the saved-workflow size when ComfyUI restores it on page load.
  const resizable = mount as unknown as ResizableNode;
  let scheduled = false;
  function pushSize(measured: number) {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      // While a collapse animation is tweening node.size[1], skip
      // observer-driven setSize. The tween captured startH before
      // Vue's v-if removed the rows; a setSize here would snap the
      // node to the collapsed target instantly, the tween's next rAF
      // would override back to start, and the user would see a
      // snap-then-animate two-step. Resuming after the tween (the
      // animation clears the flag in its final rAF) is safe because
      // snapToSize at the tween's end already lands the node at the
      // correct target.
      if (nodeCollapseAnimating.has(mount as object)) return;
      // Snap before storing: minHeight feeds both ComfyUI's
      // getMinHeight callback AND our own min[1] read below. Keeping
      // it grid-aligned at the source means setSize never has to
      // correct an off-grid value after the fact.
      // An own-size node is exactly its content: LiteGraph grows the node
      // to this minimum, so a grid-snapped value would leave a gap under it.
      measureContentMin();
      const next = options.ownSize ? Math.max(baseMin, measured) : snapToGrid(Math.max(baseMin, measured));
      if (next !== minHeight) minHeight = next;
      if (options.ownSize) return;
      // Mid-drag: resize once the pointer comes up (see `pointerHeld`).
      if (pointerHeld) {
        afterRelease.set(host, () => pushSize(inner.offsetHeight || measured));
        return;
      }

      const min = resizable.computeSize?.();
      const cur = resizable.size;
      if (!min || !cur || !resizable.setSize) return;
      // Height axis policy:
      //  - `autoHeight` option set → always follow content min. User
      //    drag is ignored (use case: Context / Injector / Assembler
      //    where the natural height matters more than a user-stuck
      //    tall size that breaks collapse autosizing).
      //  - default → delta-check user's drag and preserve it. Only
      //    grow when content demands more room.
      // The first measurement after a load: a node a saved workflow made
      // taller than its content was sized by hand and keeps its height.
      const userControlsHeight = lastAutoSetHeight === 0
        ? heightOwnedAtLoad(sizing.height, cur[1], min[1])
        : !options.autoHeight && Math.abs(cur[1] - lastAutoSetHeight) > 1;
      const minH = vueContentHeight(cur[1]) ?? min[1];
      const rawTargetH = userControlsHeight
        ? Math.max(cur[1], minH)
        : minH;
      // Width axis: always preserve user drag (current behavior).
      // Before our first resize, a node wider than its floor was sized by
      // hand (a saved workflow restores sizes before we measure).
      const userControlsWidth = lastAutoSetWidth === 0
        ? cur[0] > min[0] + 1
        : Math.abs(cur[0] - lastAutoSetWidth) > 1;
      const rawTargetW = userControlsWidth ? Math.max(cur[0], min[0]) : Math.max(cur[0], min[0]);
      // Snap both axes to LiteGraph's 10px node-size grid so auto-grow
      // lands on the same grid the user gets when they drag the corner.
      const targetW = snapToGrid(rawTargetW);
      const targetH = snapToGrid(rawTargetH);
      if (Math.abs(cur[0] - targetW) < 1 && Math.abs(cur[1] - targetH) < 1) return;
      resizable.setSize([targetW, targetH]);
      lastAutoSetWidth = targetW;
      lastAutoSetHeight = targetH;
      resizable.setDirtyCanvas?.(true, true);
    });
  }
  // Skip the autosize observer in fill mode — node size is user-controlled,
  // content fills whatever space is given.
  const resizeObserver = options.fillHost
    ? null
    : new ResizeObserver((entries) => {
        for (const e of entries) {
          // The host entry only says "the node moved in or resized"; the
          // content's height is still the inner box's.
          const h = e.target === host
            ? inner.offsetHeight
            : Math.ceil(e.borderBoxSize?.[0]?.blockSize ?? e.contentRect.height);
          if (h > 0) pushSize(h);
        }
      });
  if (resizeObserver) {
    queueMicrotask(() => {
      resizeObserver.observe(inner);
      // Nodes 2.0 mounts the node's DOM after the content first measures
      // (a lazy pad loads before it), so the one early pass saw no drawn
      // node and stored a size far under what is drawn. Watching the host
      // runs the pass again once the node is on the page.
      if (sizing.height === "content" && isVueNodes()) resizeObserver.observe(host);
    });
  }

  // The node's width into the content: `--wp-node-w` (layout px, never the
  // zoomed screen size) and `data-wp-width` narrow / normal / wide.
  const bandObserver = (sizing.narrow !== null || sizing.wide !== null || sizing.container) && typeof ResizeObserver !== "undefined"
    ? new ResizeObserver((entries) => {
        for (const e of entries) {
          const w = Math.round(e.contentRect.width);
          if (!(w > 0)) continue;
          host.style.setProperty("--wp-node-w", `${w}px`);
          const band = widthBand(w, sizing);
          if (host.dataset.wpWidth !== band) host.dataset.wpWidth = band;
        }
      })
    : null;
  if (bandObserver) queueMicrotask(() => bandObserver.observe(host));

  // Nodes 2.0 reads a node's width floor only off its element's inline
  // `min-width` (see the fillHost notes below): publish it for every widget,
  // or a node could be dragged narrower than its content needs.
  let floorDispose: (() => void) | null = null;
  if (!options.fillHost && !options.ownSize && minWidthGetter) {
    const getter = minWidthGetter;
    const sized = mount as unknown as { id?: string | number };
    const syncFloor = (): void => {
      if (!isVueNodes() || typeof document === "undefined" || sized.id == null) return;
      const nodeEl = document.querySelector<HTMLElement>(`[data-node-id="${String(sized.id)}"]`);
      if (nodeEl) publishFloor(nodeEl, host, snapToGrid(getter()));
    };
    registerFillSync(syncFloor);
    floorDispose = () => unregisterFillSync(syncFloor);
  }

  /* ── fillHost under the Vue renderer ──────────────────────────────────
   *
   * `fillHost` means the user owns the node's height and the widget fills it,
   * scrolling any overflow. Under Nodes 2.0 it did the opposite: the node
   * inflated to fit its whole payload, the scroller never engaged, and the
   * node could not be dragged shorter. Measured with `node.size[1]` pinned at
   * 400:
   *
   *     payload    legacy host / pre           Nodes 2.0 host / pre
   *      3 vars    354u  305/305               338u  289/289
   *     20 vars    354u  305/429  scrolls      477u  429/429  never scrolls
   *     60 vars    354u  305/1089 scrolls     1138u 1089/1089 never scrolls
   *
   * The cause is not the percentage height — every ancestor between us and the
   * node does have a definite height that tracks `node.size` (measured 238 /
   * 638 / 838 as the node went 330 / 730 / 930). It is that we are a flex item
   * defaulting to `min-height: auto`, which refuses to shrink below content.
   * Our box grew to the payload, pushed the chain, and the layout store wrote
   * the result back into `node.size`.
   *
   * See `syncFill` for the three parts of the fix and why each is needed.
   */
  let fillDispose: (() => void) | null = null;
  if (options.fillHost) {
    const sized = mount as unknown as { id?: string | number; size?: [number, number] | number[] };
    const syncFill = (): void => {
      if (!isVueNodes()) {
        // Legacy sizes us itself. The out-of-flow layout set at construction
        // STAYS: stripping it here would leave a window on a live renderer
        // toggle where content is briefly in flow and can push the node, and
        // legacy is indifferent to it — it gives the host a definite box
        // either way (verified: host 354u, scroller engaged, 500x240 floor).
        if (host.style.height !== "100%") host.style.height = "100%";
        return;
      }
      const nodeEl = typeof document === "undefined" || sized.id == null
        ? null
        : document.querySelector<HTMLElement>(`[data-node-id="${String(sized.id)}"]`);
      if (!nodeEl) return;

      // Let the host shrink below its content.
      //
      // Every ancestor between us and the node already has a definite height
      // that tracks `node.size` — measured 238 / 638 / 838 as the node went
      // 330 / 730 / 930 — so `height: 100%` resolves fine and we do NOT need
      // to pin pixels. What broke is subtler: the parent is
      // `.flex.flex-col.*:flex-1`, so we are a flex item, and a flex item
      // defaults to `min-height: auto`, which REFUSES to shrink below its
      // content. The debug payload therefore pushed our box, which pushed the
      // whole chain, which the layout store then wrote back into
      // `node.size` — the node inflating to fit its payload, the scroller
      // never engaging, and no way to drag the node shorter.
      //
      // `min-height: 0` restores the intent: fill the height the node gives
      // us, and let `.wp-dbg-pre` (`flex: 1 1 0%; min-height: 0`) compress and
      // scroll the overflow, exactly as it does under the legacy renderer.
      // A fixed floor, not a content-derived one.
      //
      // The host clamps a resize with `measureMinContentHeight()` — it
      // MEASURES the node's content. Out-of-flow content (below) measures
      // zero, which would take the floor with it: the node dragged down to
      // 62u where legacy stops at 240. Declaring our own minimum restores a
      // floor without reintroducing a payload-sized one.
      const minPxH = `${minHeight}px`;
      if (host.style.minHeight !== minPxH) host.style.minHeight = minPxH;
      if (host.style.height !== "100%") host.style.height = "100%";

      // ...and take our content out of flow so it cannot push anything.
      //
      // Our own `min-height` alone is not sufficient: EVERY ancestor up to
      // the node is also a flex item defaulting to `min-height: auto`, so the
      // push simply propagates past us (measured: node still inflated from 300
      // to 870). Rather than reach up and restyle the host's own chain, make
      // our subtree contribute nothing to content height — absolutely
      // positioned content fills the host without participating in its
      // parent's intrinsic sizing, so the node's height is decided purely by
      // `node.size`, which is what the legacy renderer effectively does.
      if (host.style.position !== "relative") host.style.position = "relative";
      if (inner.style.position !== "absolute") {
        inner.style.position = "absolute";
        inner.style.top = "0";
        inner.style.left = "0";
        inner.style.right = "0";
        inner.style.bottom = "0";
      }

      // Width floor. Legacy gets this free: litegraph asks `computeSize`, which
      // folds in the widget's `computeLayoutSize().minWidth`, and refuses to
      // drag narrower. Nodes 2.0 never calls `computeSize`, so the node could
      // be squeezed to its global floor — `MIN_NODE_WIDTH = 225` — against a
      // widget declaring it needs 494, turning the content into an unreadable
      // column.
      //
      // Its resize interaction reads the floor off the NODE element's inline
      // style and only falls back to the global default:
      //
      //     const minWidth = parseFloat(
      //       nodeElement.style.getPropertyValue('min-width') || '0'
      //     ) || MIN_NODE_WIDTH
      //
      // so publishing our minimum there is the sanctioned hook, and it gets
      // the west-corner position compensation for free. Writing `node.size[0]`
      // instead does NOT work: the layout store owns the rendered size and
      // syncs one-way into litegraph, so the model and the view disagree.
      publishFloor(nodeEl, host, minWidthGetter ? snapToGrid(minWidthGetter()) : 0);
    };
    // Keep it applied. A bounded retry is not enough: the renderer is
    // togglable at runtime, so the node element can appear minutes after the
    // widget was built, long after any frame budget would have expired — which
    // is exactly how the live-toggle jump got through. Register instead, and
    // let one document-level observer re-run every registered widget whenever
    // the node layer changes.
    registerFillSync(syncFill);
    fillDispose = () => unregisterFillSync(syncFill);
    syncFill();
  }

  // Pull-based relayout. Reentrancy flag short-circuits if litegraph's
  // response to our setSize triggers (via some plugin or observer) a
  // synchronous re-entry. 32ms release matches rgthree's _tempWidth
  // debouncer — long enough to outlive a single paint cycle, short
  // enough that real successive state changes still apply promptly.
  //
  // Size preservation: track BOTH axes independently via the KJNodes-
  // style "delta-check" pattern. We record `lastAutoSetWidth` /
  // `lastAutoSetHeight` whenever WE call setSize; on the next
  // requestRelayout we compare cur to those values. Match → the
  // change came from us, safe to follow min up OR down. Mismatch →
  // the user (or another extension) resized that axis manually; we
  // preserve their value and only grow if min demands more room.
  //
  // Why each axis individually: the user might drag the node wider
  // (preserve width on tab-change) while autosize legitimately wants
  // to shrink the height (snapshot cleared, viewport collapsed). The
  // two states are independent.
  let relayouting = false;
  let lastAutoSetWidth = 0;
  let lastAutoSetHeight = 0;
  /** Under Nodes 2.0, LiteGraph's computeSize() still counts a row per
   *  input / output slot above the widget, but row-outputs and field
   *  sockets take those rows out of the flow, so a content-height node came
   *  out one slot block too tall (the empty space under WP Slider, WP Seeds,
   *  WP Toggles). For a node whose one widget is this host (or whose other
   *  widgets are plain rows, `vueFitWithWidgets`), read the height it needs
   *  from the DOM instead: its size now, less what the host is stretched
   *  past its content (or plus what the content overflows). The widget's
   *  `minHeight` is a floor for the canvas renderer, not here: one WP
   *  Toggles row is shorter. Null: use computeSize. */
  let vueRetries = 0;
  function vueContentHeight(cur: number): number | null {
    if (sizing.height !== "content" || !isVueNodes() || !host.isConnected) return null;
    const widgets = (mount as { widgets?: unknown[] }).widgets;
    if (!Array.isArray(widgets) || (widgets.length !== 1 && !options.vueFitWithWidgets)) return null;
    const hostH = host.offsetHeight;
    const innerH = inner.offsetHeight;
    if (!(hostH > 0) || !(innerH > 0)) return null;
    const cs = getComputedStyle(host);
    const px = (v: string): number => Number.parseFloat(v) || 0;
    const chrome = px(cs.paddingTop) + px(cs.paddingBottom) + px(cs.borderTopWidth) + px(cs.borderBottomWidth);
    // Nodes 2.0 never lets the box drop under the widget's `minHeight`, so
    // only stretch past that (and past the content) is ours to take back.
    const need = Math.max(innerH + chrome, minHeight);
    // Measure from the body as DRAWN, not `cur`: Nodes 2.0 treats the node's
    // size as a floor and grows past it for its content, so a node built
    // small (WP Slider 2D: 140 stored, 498 drawn) kept the small size, and
    // a saved workflow or a group fit read the wrong height.
    const nodeEl = host.closest<HTMLElement>("[data-node-id]");
    if (!nodeEl) {
      // Not inside its node's DOM yet (Nodes 2.0 moves it in a moment
      // later): keep the size and look again shortly.
      if (vueRetries++ < 40) setTimeout(() => { if (!unmounted) pushSize(inner.offsetHeight); }, 50);
      return cur;
    }
    const titleH = (globalThis as { LiteGraph?: { NODE_TITLE_HEIGHT?: number } }).LiteGraph?.NODE_TITLE_HEIGHT ?? 30;
    // Nodes 2.0 grows the node to its content a frame later; until then the
    // content overflows the node's body. Look again once it has grown.
    const body = nodeEl.lastElementChild instanceof HTMLElement ? nodeEl.lastElementChild : null;
    if (body && body.scrollHeight > body.clientHeight + 1 && vueRetries++ < 40) {
      setTimeout(() => { if (!unmounted) pushSize(inner.offsetHeight); }, 50);
    } else if (body && body.scrollHeight <= body.clientHeight + 1) {
      vueRetries = 0;
    }
    const drawn = nodeEl.offsetHeight > 0 ? Math.max(cur, nodeEl.offsetHeight - titleH) : cur;
    return Math.ceil((drawn - Math.max(0, hostH - need)) / NODE_SIZE_GRID) * NODE_SIZE_GRID;
  }
  function requestRelayout(): void {
    if (relayouting || options.ownSize) return;
    relayouting = true;
    try {
      // See pushSize comment — same reason: skip while the collapse
      // tween owns node.size[1].
      if (nodeCollapseAnimating.has(mount as object)) return;
      const min = resizable.computeSize?.();
      const cur = resizable.size;
      if (!min || !cur || !resizable.setSize) return;
      // Before our first resize, a node wider than its floor was sized by
      // hand (a saved workflow restores sizes before we measure).
      const userControlsWidth = lastAutoSetWidth === 0
        ? cur[0] > min[0] + 1
        : Math.abs(cur[0] - lastAutoSetWidth) > 1;
      const rawTargetW = userControlsWidth
        ? Math.max(cur[0], min[0])  // preserve drag; grow only if needed
        : min[0];                    // we own width; follow min up OR down
      // Height policy:
      //   - autoHeight option (Context / Injector / Assembler) →
      //     always follow content min. Never preserve drag.
      //   - fillHost (Debug): height is 100% user-controlled. No
      //     ResizeObserver fires to seed `lastAutoSetHeight`, so the
      //     delta-check would always read "we own height" on first
      //     call and snap the node back to min. Preserve cur[1] but
      //     respect the floor.
      //   - default: delta-check user drag, preserve when matched.
      let userControlsHeight: boolean;
      if (options.autoHeight) {
        userControlsHeight = false;
      } else if (options.fillHost) {
        userControlsHeight = true;
      } else {
        userControlsHeight = lastAutoSetHeight === 0
          ? heightOwnedAtLoad(sizing.height, cur[1], min[1])
          : Math.abs(cur[1] - lastAutoSetHeight) > 1;
      }
      const minH = vueContentHeight(cur[1]) ?? min[1];
      const rawTargetH = userControlsHeight
        ? Math.max(cur[1], minH)
        : minH;
      const targetW = snapToGrid(rawTargetW);
      const targetH = snapToGrid(rawTargetH);
      if (Math.abs(cur[0] - targetW) < 1 && Math.abs(cur[1] - targetH) < 1) return;
      resizable.setSize([targetW, targetH]);
      // Record what WE asked for on both axes. Even if litegraph
      // clamps slightly (subpixel rounding, snap-to-grid), the
      // reverse delta check tolerates ±1px so a small clamp doesn't
      // get misread as a user drag.
      lastAutoSetWidth = targetW;
      lastAutoSetHeight = targetH;
      resizable.setDirtyCanvas?.(true, true);
    } finally {
      setTimeout(() => { relayouting = false; }, 32);
    }
  }

  let unmounted = false;
  function unmount(): void {
    if (unmounted) return;
    unmounted = true;
    liveHosts.delete(host);
    nodeWidgetHosts.get(mount)?.delete(host);
    siblings.delete(self);
    // A mirror cannot outlive the panel it shows.
    if (!mirror) for (const p of [...siblings]) p.orphan?.();
    // Each step guarded so one failing teardown can't strand the rest.
    const steps: Array<() => void> = [
      () => scope.stop(),
      ...cleanups.splice(0).reverse(),
      () => resizeObserver?.disconnect(),
      () => { afterRelease.delete(host); },
      () => bandObserver?.disconnect(),
      () => floorDispose?.(),
      () => fillDispose?.(),
      removeWheelShield,
      removeOverlapClip,
      () => app.unmount(),
      restoreOnRemoved,
    ];
    for (const step of steps) {
      try { step(); } catch (err) { console.error("[wp] widget teardown failed", err); }
    }
  }

  // Node removal (delete, graph.clear on workflow load / undo) tears the
  // widget down. Wrap-and-call-original with `this` preserved, so ComfyUI's
  // own removal (and any other extension's) runs first and unchanged. We
  // never touch `widget.onRemove` — ComfyUI relies on its `this` binding.
  const removable = mount as unknown as { onRemoved?: (...a: unknown[]) => unknown };
  const hadOwnOnRemoved = Object.prototype.hasOwnProperty.call(removable, "onRemoved");
  const origOnRemoved = removable.onRemoved;
  const onRemovedWrapper = function (this: unknown, ...args: unknown[]): unknown {
    try {
      return origOnRemoved?.apply(this, args);
    } finally {
      unmount();
    }
  };
  removable.onRemoved = onRemovedWrapper;
  function restoreOnRemoved(): void {
    // Only when still ours — someone may have wrapped on top since; their
    // wrapper keeps calling ours, which is a no-op once unmounted.
    if (removable.onRemoved !== onRemovedWrapper) return;
    if (hadOwnOnRemoved) removable.onRemoved = origOnRemoved;
    else delete removable.onRemoved;
  }

  return {
    widget,
    element: inner,
    app,
    unmount,
    scope,
    onCleanup: (fn) => {
      if (unmounted) fn();
      else cleanups.push(fn);
    },
    getValue: () => state,
    setValue: (v) => {
      state = v;
      broadcast(v);
    },
    requestRelayout,
    setMinHeight: (px) => {
      const next = snapToGrid(px);
      if (next === baseMin) return;
      baseMin = next;
      minHeight = options.fitContent || options.ownSize ? Math.max(minHeight, next) : next;
      requestRelayout();
    },
  };
}

export interface ContextWidgetValue {
  version: 1;
  /**
   * Every picked / inline-created module renders as one entry here —
   * regardless of kind. The picker appends entries from the
   * `/api/modules/embed-bundle` response; the inline "New fixed
   * values" path appends a fresh `fixed_values` entry the same way.
   * The widget renders these uniformly as cards in a single list,
   * the WP_Context node executes them in order at run time, and the
   * subset typed `wildcard` doubles as the `__wp_catalog__` for
   * `@{uuid}` ref resolution.
   */
  modules: ModuleEntry[];
  /**
   * Library-tracked groupings wrapping a contiguous range of
   * `modules[]`. The engine ignores this field entirely — bundle
   * metadata is presentation-only. ContextWidget renders a colored
   * frame around `[start_idx..end_idx]` for each entry.
   *
   * Bundles are intentionally **snapshot packages**: when a bundle
   * is inserted, the library entry's child snapshots get spliced
   * into `modules[]` as ordinary modules (with `bundle_origin`
   * stamped) and one entry is added here. Library updates to the
   * snapshotted children do NOT propagate into existing
   * `BundleInstance`s — drift detection is per-child via the
   * existing per-kind logic.
   *
   * Optional in workflow JSON for backward compat — when missing,
   * `parseWidgetJsonWithRecovery` defaults this to `[]` so old
   * workflows load unchanged. Marked optional at the TS level too
   * so inline literal fallbacks (`{version:1, modules:[]}` scattered
   * across the codebase) don't have to be updated en masse — consumers
   * read with `value.bundles ?? []`.
   */
  bundles?: BundleInstance[];
  /**
   * Where the node's chain seed comes from: `auto` (absent; the Loop's
   * per-frame seed when it overrides, else the node's own `seed`), `loop`,
   * `own` (the `seed` widget or its wire, even under a Loop override) or
   * `row:<name>` (that WP Seeds row upstream, per frame). Read by
   * `wp_nodes/context_node.py`; a missing source runs as Auto with a
   * `seed_source_missing` warning.
   */
  seed_from?: string;
}

/** A bundle instance pinned to one Context node. Stable across
 *  workflow save/load. Range integrity is the ContextWidget's
 *  responsibility — drag-in/drag-out of children adjusts
 *  start_idx/end_idx; dropping the last child dissolves the
 *  bundle (frame disappears, library entry preserved). */
/** One run-time need of a bundle (schema v16): a variable a canvas node
 *  must set, e.g. a WP Toggles switch for `$rain`. */
export interface BundleNeed {
  var: string;
  source: "toggle" | "slider" | "injector" | "loop" | "model";
  about?: string;
}

export interface BundleInstance {
  /** Per-Context stable UID, used as Vue `:key` + cross-reference
   *  target for child `bundle_origin` fields. Separate from
   *  `library_id` since the same library entry can be inserted
   *  multiple times into one Context. 12-char hex (matches
   *  `newRowUid()` pattern used by module `_uid`). */
  _uid: string;
  /** Pointer to the bundle library entry. May fail to resolve if
   *  the entry was deleted from the library — surfaces as a
   *  missing-state on the bundle header. */
  library_id: string;
  /** Indices over `ContextWidgetValue.modules[]`, both inclusive.
   *  `end_idx < start_idx` is invalid — drop the BundleInstance
   *  entirely when the last child leaves the range. */
  start_idx: number;
  end_idx: number;
  /** Bundle-level enable gate. NOT cascaded onto children — child
   *  `instance.enabled` state is preserved independently so toggling
   *  the bundle off and back on restores each child to its previous
   *  individual on/off. Effective enabled = bundle.enabled AND
   *  child.enabled. Applied at the engine boundary
   *  (`wp_nodes/types.py:deserialize_node_input`) for execution, and
   *  via `isModuleEffectivelyEnabled` for every frontend reader
   *  (conflict scanner, graph walkers, assembler preview). */
  enabled: boolean;
  /** When true, ContextWidget renders only the bundle header row
   *  and hides children. */
  collapsed: boolean;
  /** Library payload_hash at insert time. Used to detect when the
   *  bundle library entry has been updated since this instance was
   *  inserted — informational only, not a conflict. */
  inserted_at_hash: string;
  /** The library bundle's run-time needs at insert time (schema v16).
   *  Absent when it needs nothing. */
  requires?: BundleNeed[];
  /** Bundle name denormalized from the library entry at insert time.
   *  Carried on the instance so the bundle header can render
   *  immediately without waiting for a library fetch — and so saved
   *  workflows still show the right name even if the library entry
   *  got renamed or deleted later (bundles are frozen snapshots). */
  name: string;
  /** Bundle frame color (hex) at insert time. Same denormalization
   *  rationale as `name`. Optional / nullable — when missing, the
   *  frame uses the `--wp-bundle-default` token. */
  color?: string | null;
  /** Tier-2 nesting: when this BundleInstance is itself a child of
   *  another bundle (a bundle reference expanded at insert time),
   *  `parent_uid` points at the outer instance's `_uid`. Top-level
   *  bundles have `parent_uid === null` (or omitted, treated as null).
   *
   *  The tier-2 API cap (wp_api/bundles.py:_validate_bundle_refs)
   *  guarantees this chain is at most one hop deep — an inner bundle
   *  cannot itself contain bundle children. The frame renderer
   *  groups bundles by `parent_uid` to render the nested frame
   *  recursively (one level), and the engine/frontend enabled gate
   *  ANDs up the chain so disabling the outer disables every leaf in
   *  every inner. */
  parent_uid?: string | null;
  /** Content-fingerprint of the bundle's children at the last
   *  insert/save/reset moment. Compared against the live fingerprint
   *  via `bundleSnapshotModified` to power the bundle-level "modified"
   *  indicator (this instance has unsaved local edits since insert).
   *
   *  Optional / missing on workflows saved before MOD detection
   *  landed — `bundleSnapshotModified` treats absent as "clean
   *  baseline" so existing bundles never spuriously light up after
   *  upgrade. A backfill pass on initial parse stamps a fingerprint
   *  from current state so subsequent edits flip the bundle modified
   *  correctly. */
  snapshot_fingerprint?: string;
  /** UID of an ancestor bundle whose master-internal ON cascade
   *  flipped THIS bundle's master internal state from not-all to
   *  on. Set when an outer master ON propagates inward; cleared
   *  when that outer's master OFF fires or when this bundle's own
   *  master button is clicked directly (user takes ownership).
   *
   *  Purpose: distinguishes "outer chained me on" from "I was
   *  already on (user manually set me)". Outer's OFF only
   *  propagates to inner when this tag matches outer's `_uid`,
   *  preserving inner master toggles the user set independently.
   *  Optional / missing on legacy workflows + on bundles never
   *  reached by a chain. */
  master_internal_chained_by?: string | null;
  /** Mirror of `master_internal_chained_by` for the seed-lock
   *  master chain. Same lifecycle rules. */
  master_lock_chained_by?: string | null;
  /** Set on bundles shipped in an example workflow (`example_workflows/`).
   *  Only changes the badge: while the bundle has no library entry it shows
   *  a neutral EXAMPLE chip instead of MISSING. Cleared when it is saved to
   *  the library. Stored only as `true`. */
  example?: true;
}

/** Module kind discriminator — the five kinds the SPA library carries. */
export type ModuleEntryKind =
  | "wildcard"
  | "fixed_values"
  | "combine"
  | "derivation"
  | "constraint";

/** SP3 reach selector — decides which downstream instances of a
 *  constraint's `target_wildcard_id` it covers. Mirrors the engine's
 *  `target_select` (`engine/modules/_constraints.py`):
 *   - `all`   — every downstream target occurrence (default when absent).
 *   - `first` — only the 1st encounter (per-constraint hit counter == 1).
 *   - `next`  — the first `count` encounters (hit counter <= count).
 *   - `pick`  — the explicitly-listed occurrences. A `direct` pick names
 *     a top-level instance by its per-instance `uid`; a `nested` pick
 *     names a one-hop carrier occurrence by `(carrier_uid, option_id)`.
 *
 *  Lives at instance level on the constraint (`payload.target_select` /
 *  the `instance.target_select` override). Shape is engine-validated;
 *  the type-only schema treats it as an opaque `dict`. */
export interface TargetSelect {
  mode: "first" | "next" | "all" | "pick";
  count?: number;
  picks?: Array<
    | { kind: "direct"; uid: string }
    | { kind: "nested"; carrier_uid: string; option_id: string }
  >;
}

export interface ModuleEntry {
  /**
   * For library-picked modules: the canonical 8-hex uuid (matches the
   * source library row's `id`). For inline-created `fixed_values`
   * entries: a fresh local id from `newModuleId()` — they don't have
   * a library row to point at yet.
   */
  id: string;
  /**
   * Per-instance stable UI key, used as Vue `:key` for the row. Phase B
   * (2026-05-10): siblings share `m.id` (same library uuid, multiple
   * instances), so id alone can't disambiguate v-for entries. The
   * composite `${id}|${idx}` would change on every reorder/insert and
   * break TransitionGroup move animations. `_uid` is stamped at module-
   * creation time and survives across reorders. Optional in the type so
   * legacy workflows without it still parse; ContextWidget backfills on
   * load via `ensureRowUids()`.
   */
  _uid?: string;
  type: ModuleEntryKind;
  enabled: boolean;
  /** UI-only: persists collapsed state so cards stay collapsed across reload. */
  collapsed?: boolean;
  /** Display metadata. `name` doubles as the card title.
   *  `library_name` is the original name set when the module was first
   *  picked from the library — denormalized onto the snapshot so
   *  "reset overrides" can restore the user-edited `name` to its
   *  library default without having to re-fetch from the server.
   *  Inline-created modules (no library link) leave it undefined. */
  meta: { name: string; library_name?: string; description?: string; tags?: string[] };
  /**
   * Inline-edited `fixed_values` entries. Always present (default
   * `[]` for non-fixed_values kinds) so existing scan logic
   * (`scanConflicts`, upstream-vars walkers, conflict store) doesn't
   * have to null-check it. Library-picked non-fixed kinds keep this
   * empty and round-trip their data through `payload` instead.
   */
  entries: { variable_name: string; value: string }[];
  /**
   * Full library payload (for picked, non-fixed_values kinds). Holds
   * the snapshot the WP_Context node executes at run time + the
   * resolver consults via `__wp_catalog__`. Inline `fixed_values`
   * entries don't set this; they round-trip through the `entries`
   * field so the existing inline editor keeps working.
   */
  payload?: Record<string, unknown>;
  /**
   * Drift-detection hash for picked entries. Matches the
   * `payload_hash` the server returned at pick time — diffs against
   * a live re-fetch surface as the drift badge in 5.5.5.
   */
  payload_hash?: string;
  /**
   * Per-instance overrides applied on top of the library snapshot at
   * run time. Engine merges these onto the canonical `_fresh_instance`
   * defaults (engine/modules/snapshot.py). Currently used for
   * `wildcard` kind — option enable/disable + per-option weight
   * replacement. Other kinds may grow their own override fields.
   *
   * Optional + nullable members so the modal only persists the
   * fields the user actually touched.
   */
  instance?: {
    /**
     * Override for the wildcard's emit-to-variable name. When set, the
     * wildcard binds its picked value to this var name instead of the
     * library default `payload.var_binding`. Empty/null = use library
     * default. Engine reads this in `wildcard_handler.py:216`.
     */
    variable_binding?: string | null;
    /**
     * Subset of `payload.options[].id` allowed to be picked. `null` /
     * absent = all options enabled (engine default). Empty list = all
     * options disabled (engine returns empty binding).
     */
    enabled_options?: string[] | null;
    /**
     * Per-option-id weight overrides. Replaces (not multiplies) the
     * library weight for matching ids. Missing ids fall through to
     * the library weight.
     */
    option_weights?: Record<string, number> | null;
    /**
     * Boolean sub-category filter expression (SP1; `and`/`or`/`not`/
     * parens, comma = or). `null` / empty = no filter (every option
     * eligible). An option survives when its `sub_categories` tag set
     * satisfies the expression. Combines with `enabled_options`
     * (intersection).
     */
    category_filter?: string | null;
    /**
     * Exclude the null option from the pool (SP1). Separate flag — the
     * `category_filter` expression never applies to the null option.
     */
    exclude_null?: boolean;
    /**
     * SP2a multi-select: pick N options (without replacement) per resolution
     * into a list-valued variable. `pick_min`..`pick_max` is the count range
     * (anything other than 1..1 activates multi-pick; min may be 0 for "maybe
     * nothing"); `pick_separator` joins the list for a bare `$var`.
     */
    pick_min?: number;
    pick_max?: number;
    pick_separator?: string;
    /** SP2c: multi-pick draws WITH replacement (repeats allowed) when true,
     *  unique (without replacement) when false/absent. Mirrors inline `~`. */
    pick_independent?: boolean;
    /** No repeats: in a Context Loop run, a frame skips the options earlier
     *  frames took until every allowed one has been used
     *  (engine/modules/_no_repeat.py). Stored only as `true`. */
    no_repeat?: boolean;
    /** Roll in order: take the option at the seed's position in the list
     *  instead of rolling, so each run takes the next one
     *  (engine/modules/_in_order.py). Stored only as `true`. */
    in_order?: boolean;
    /**
     * Pick mode for this instance:
     *   - `random` / unset — weighted RNG (library default).
     *   - `subcategory`    — same as random engine-side; surfaces
     *     `enabled_options` as the user-facing "pick subset" UI.
     *   - `pinned`         — short-circuits the RNG and always
     *     returns the option whose id matches `pinned_option_id`.
     *     Falls through to random if the pinned id is missing.
     */
    mode?: "random" | "subcategory" | "pinned" | null;
    /**
     * Target option id for `mode === "pinned"`. Ignored otherwise.
     */
    pinned_option_id?: string | null;
    /**
     * Model-aware pipelines: pick the option whose text equals this
     * variable's value (bare name, e.g. `model_variant`), else the fallback
     * option, else roll. Lets a wildcard act as a constraint source driven
     * by WP Model Info. Absent when unset.
     */
    match_variable?: string | null;
    /**
     * Lock — derives a stable per-instance RNG seed from
     * `(locked_seed, var_binding)` so the wildcard's pick stays the
     * same across runs even when the Context node's seed rotates.
     * `null` / missing = roll with the chain seed (default).
     * Reproduces the "lock this slot" affordance from the original
     * project, adapted to our `_fresh_instance` shape.
     */
    locked_seed?: number | null;
    /** Value lock (the row lock's second state): always take this option,
     *  the one the last run picked. A sweep pin wins on its frame. `null`
     *  in a frame override unlocks that frame. Wildcards only. */
    locked_option_id?: string | null;
    /** The same for a multi-pick row: the options it picked, in order.
     *  `null` in a frame override unlocks that frame. */
    locked_option_ids?: string[] | null;
    /** What a value lock holds inside its option(s): the seed the text rolled
     *  on and each nested `@{}` pick by its spot, any depth, so nested refs
     *  stay put too. `null` in a frame override drops the base's. */
    locked_refs?: { seed: number; picks: Record<string, string | string[]> } | null;
    /** Iteration seed scope: "hold" pins this module's RNG to the run base
     *  seed (identical across loop iterations, re-rolls per run); "vary"
     *  (default/absent) rides the per-iteration seed. `locked_seed` wins. */
    seed_scope?: "vary" | "hold";
    /**
     * Internal — when true, every binding this module produces is
     * marked engine-only. Downstream modules in the same chain can
     * still read the value; the public PIPELINE_CONTEXT socket
     * payload omits it. Useful for "scratch" vars that drive a
     * derivation/combine but shouldn't surface in prompts.
     */
    internal?: boolean;
    /**
     * Fixed-values per-instance overrides. Library-tracked
     * fixed_values keep `payload.values` immutable as the library
     * snapshot; user edits land here as a full-replacement list.
     * Engine reads overrides when the array is non-empty, falls back
     * to `payload.values` otherwise. Modified-state + the modal's
     * "reset to library" button both pivot on this field.
     *
     * Inline-created fixed_values (no `payload_hash`) never write to
     * this field — their edits go straight into `payload.values`
     * because there's no library state to preserve.
     */
    values_overrides?: Array<{ id: string; name: string; value: string; negative?: string }> | null;
    /**
     * Combine per-instance template override. When set, the engine
     * reads this string in place of `payload.template`. Empty/null =
     * use library default. Modal collapses to null when input matches
     * library template. Engine reads in `combine_handler.py:64-65`.
     */
    template_override?: string | null;
    /**
     * Combine per-instance negative override (schema v8 send-to-negative).
     * A string replaces `payload.negative` ("" clears it); null/absent =
     * library default. Engine reads in `combine_handler.py`.
     */
    negative_override?: string | null;
    /**
     * Per-instance disable list for derivation rules. Engine skips rules
     * whose `id` matches any entry. Null/absent = all rules active.
     */
    disabled_rule_ids?: string[] | null;
    /**
     * Per-instance disable list for derivation BRANCHES inside a rule.
     * Each entry is `"{rule_id}:{branch_idx}"` for ELIF or
     * `"{rule_id}:else"` for ELSE. IF (branch_idx=0) is never listed —
     * disabling IF would be redundant with `disabled_rule_ids`.
     * Engine reads in `derivation_handler.py` per the 2026-05-10 cycle.
     */
    disabled_branch_keys?: string[] | null;
    /**
     * Per-instance action.value overrides for derivation branches.
     * Shape: `{ [rule_id]: { [branch_idx_or_"else"]: value } }`.
     * Engine reads override before payload value at resolve time.
     * Null/absent = all action values come from library payload.
     */
    action_value_overrides?: Record<string, Record<string, string>> | null;
    /**
     * Per-instance condition.value overrides for derivation branches.
     * Shape: `{ [rule_id]: { [key]: value } }` where key is the branch
     * index for a branch's first test and `"{branch}.{k}"` for its k-th
     * test (depth-first) in an AND / OR group. Only IF + ELIF branches
     * (ELSE has no condition). Engine reads override before payload
     * value at compare time.
     */
    condition_value_overrides?: Record<string, Record<string, string>> | null;
    /**
     * Per-instance rule reorder list for derivation. Engine evaluates
     * rules in this order; missing rule_ids fall through at the end in
     * library order. Library `payload.rules` order untouched. Drag-to-
     * reorder UI emits a fresh list on every drop.
     */
    rule_order_override?: string[] | null;
    /**
     * Per-instance disable list for constraint exceptions. Composite key
     * via `encodeKey([source, target])` — JSON 2-string-array, stable
     * across reorder. Null/absent = all exceptions active.
     */
    disabled_exception_keys?: string[] | null;
    /**
     * Per-instance disable list for constraint matrix cells. Composite
     * key via `encodeKey([src_subcat, tgt_subcat])`. Null/absent = all cells active.
     */
    disabled_matrix_cells?: string[] | null;
    /**
     * Per-instance per-cell mode override. Keys via
     * `encodeKey([src_subcat, tgt_subcat])`. Sparse — only keys
     * with overrides present. Engine reads override before payload
     * value at resolve time.
     */
    cell_mode_overrides?: Record<string, "allow" | "exclude" | "boost" | "reduce" | "only"> | null;
    /**
     * Per-instance per-cell factor override. Same keying as
     * `cell_mode_overrides`. Numbers >= 0; engine rejects negatives
     * with the same message shape as payload validation.
     */
    cell_factor_overrides?: Record<string, number> | null;
    /**
     * Per-instance per-exception mode override. Keys via
     * `encodeKey([source_value, target_value])`. Sparse — same
     * semantics as cell overrides but for the exceptions list.
     */
    exception_mode_overrides?: Record<string, "allow" | "exclude" | "boost" | "reduce" | "only"> | null;
    /**
     * Per-instance per-exception factor override. Same keying as
     * `exception_mode_overrides`.
     */
    exception_factor_overrides?: Record<string, number> | null;
    /**
     * Instance-only additional exceptions. Appended to the library
     * exceptions at resolve. Never written back to library — these
     * live entirely in the instance.
     */
    extra_exceptions?: Array<{
      source_value: string;
      target_value: string;
      mode: "allow" | "exclude" | "boost" | "reduce" | "only";
      factor: number;
    }> | null;
    /**
     * SP3 per-instance constraint reach override. Decides which downstream
     * instances of the constraint's `target_wildcard_id` this instance
     * covers (`first` / `next N` / `all` / explicit `pick`). `null` /
     * absent = inherit `payload.target_select`, which itself defaults to
     * `{mode:"all"}`. Engine reads this in
     * `engine/modules/_constraints.py`; the pairings layer mirrors it
     * statically via `computePairingsFull`. Shape is engine-validated.
     */
    target_select?: TargetSelect | null;
    /**
     * UI-scratch namespace. Single-underscore prefix signals "not engine
     * input"; engine handlers ignore the entire `_ui` subtree. Persisted
     * across workflow save/load but excluded from drift hash and engine
     * reads. See spec §2 for the lifecycle invariant.
     */
    _ui?: {
      /** Restore-on-toggle-on memory for the lock seed input. */
      last_locked_seed?: number;
      /** True when the bundle master internal toggle was the thing
       *  that turned `instance.internal` on for this child. Lets the
       *  master OFF action revert ONLY the children it turned on —
       *  rows the user had marked internal individually keep their
       *  state. Cleared by any per-card internal toggle (the user is
       *  now hand-managing this row) and by the master OFF op itself.
       *  Belongs in `_ui` because it's a session/UX marker, not
       *  semantic engine state. */
      master_internal?: boolean;
      /** UID of the BundleInstance that claimed this row via its master
       *  internal toggle. Lets nested bundles avoid stomping on each
       *  other's markers — an outer bundle's master OFF (in
       *  preserve-manual mode) only clears rows whose
       *  `master_internal_by` matches its own `_uid`. Rows claimed by
       *  an inner bundle keep their internal state through an outer
       *  OFF; the inner clears them via its own master toggle. Legacy
       *  data carries only `master_internal: true` without this tag —
       *  treated as "owned by unknown" so an outer OFF doesn't sweep
       *  pre-tag-era markers either. */
      master_internal_by?: string;
      /** Mirror of `master_internal` for the seed-lock master toggle.
       *  Same lifecycle: set by master ON for rows it locked, cleared
       *  by individual lock toggles or master OFF. */
      master_lock?: boolean;
      /** Mirror of `master_internal_by` for the seed-lock master
       *  toggle — owner-tag so nested bundles don't unlock each
       *  other's rows. */
      master_lock_by?: string;
      /** The WP Toggles toggle that locked this row (`toggle-lock.ts`:
       *  `lockOwner`). Switching it off unlocks only rows it marked; a
       *  hand click on the lock drops the mark. */
      locked_by?: string;
      /** The loop frames `locked_by` locked on their own (the toggle is off
       *  at Base and on for these frames); absent: the whole row. */
      locked_frames?: number[];
      /** Older one-frame form of `locked_frames`; read, never written. */
      locked_frame?: number;
    };
  };
  /** Per-frame override patches: stringified 0-based iteration index ->
   *  partial instance merged onto this module's instance for that frame. */
  iteration_overrides?: Record<string, Partial<NonNullable<ModuleEntry["instance"]>>>;
  /** Legacy per-frame blocklist (0-based loop indices on which the
   *  module was suppressed). Superseded by `frame_enabled`; still read for
   *  back-compat and folded into `frame_enabled` on the first frame toggle. */
  disabled_frames?: number[];
  /** Per-frame enable override: stringified 0-based frame index -> enabled.
   *  Overrides the base `enabled` flag for that frame in EITHER direction — a
   *  base-off module can be turned ON for select frames, a base-on module OFF
   *  for others. effective = frame_enabled[k] ?? base enabled. Only frames that
   *  differ from base are stored. */
  frame_enabled?: Record<string, boolean>;
  /** Set on rows shipped in an example workflow (`example_workflows/`). Only
   *  changes the badge: while the row has no library entry it shows a
   *  neutral EXAMPLE chip (or nothing inside an example bundle, whose header
   *  carries the chip) instead of MISSING. Stored only as `true`. */
  example?: true;
}

export function parseWidgetJson<T>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as T;
  } catch {
    // fall through to default
  }
  return fallback;
}

export interface ParseRecovery<T> {
  /** Parsed value, or the fallback if parsing failed / shape was wrong. */
  value: T;
  /** Human-readable error message, or null on success. */
  error: string | null;
  /** Original raw input — preserved so a "View raw" UI can show the bad data. */
  raw: string;
  /** Set when twin option ids were repaired: the caller writes the value back,
   *  so the saved workflow and the run hold the same ids as the editors. */
  repaired?: true;
}

/**
 * Parse with recovery info attached. Use when the widget needs to surface a
 * "corrupt workflow" panel: callers branch on `error` and render a
 * View raw / Reset UI without throwing away the original payload.
 *
 * Empty input is NOT an error — fresh nodes have no value yet and should
 * just receive the fallback silently.
 */
function migrateLegacyLastLockedSeed(modules: unknown): void {
  if (!Array.isArray(modules)) return;
  for (const m of modules) {
    if (!m || typeof m !== "object") continue;
    const inst = (m as Record<string, unknown>).instance;
    if (!inst || typeof inst !== "object") continue;
    const instRec = inst as Record<string, unknown>;
    if (typeof instRec.last_locked_seed === "number") {
      const ui = (instRec._ui as Record<string, unknown> | undefined) ?? {};
      if (ui.last_locked_seed === undefined) {
        ui.last_locked_seed = instRec.last_locked_seed;
      }
      instRec._ui = ui;
      delete instRec.last_locked_seed;
    }
  }
}

export function parseWidgetJsonWithRecovery<T>(raw: string, fallback: T): ParseRecovery<T> {
  if (!raw) return { value: fallback, error: null, raw };
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      // Migrate legacy instance.last_locked_seed to instance._ui.last_locked_seed
      const parsedRecord = parsed as Record<string, unknown>;
      migrateLegacyLastLockedSeed(parsedRecord.modules);
      // Twin option ids (an old example-pack build) fail save and publish.
      const repaired = repairDuplicateOptionIds(parsedRecord.modules) > 0;
      // Backfill `bundles: []` so older workflows (saved before the
      // bundle system shipped) match the new ContextWidgetValue
      // shape. ContextWidget code consumes `value.bundles` directly;
      // without this default it would crash on `value.bundles.map`.
      if (parsedRecord.bundles === undefined) {
        parsedRecord.bundles = [];
      }
      return { value: parsed as T, error: null, raw, ...(repaired ? { repaired: true as const } : {}) };
    }
    return { value: fallback, error: `Expected an object, got ${typeof parsed}.`, raw };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { value: fallback, error: msg, raw };
  }
}

export function serializeWidgetJson(value: unknown): string {
  return JSON.stringify(value);
}

export function emptyContextValue(): ContextWidgetValue {
  return { version: 1, modules: [], bundles: [] };
}

/** Generates a per-Context bundle instance with a fresh 12-char hex
 *  `_uid` + sane defaults. Caller fills in `start_idx` / `end_idx`
 *  after splicing children into `modules[]` + sets
 *  `inserted_at_hash` from the library entry's `payload_hash`. */
export function emptyBundleInstance(library_id: string): BundleInstance {
  return {
    _uid: newRowUid(),
    library_id,
    start_idx: 0,
    end_idx: 0,
    enabled: true,
    collapsed: false,
    inserted_at_hash: "",
    name: "",
    color: null,
  };
}

/** Per-row state for the WP_ContextInjector widget. Mirrors
 *  ContextWidgetValue's shape (version + flat array) so the same
 *  parseWidgetJsonWithRecovery + serializeWidgetJson helpers work
 *  unchanged. */
export interface InjectorRowsValue {
  version: 1;
  rows: InjectorRow[];
}

/** Row kind discriminator for the two-tier injector model.
 *   - `"socket"` (default / absent): auto-created per connected
 *     `input_N` socket. Binds one socket to a `$variable`; its optional
 *     template substitutes ONLY its OWN `$input_N`. Reconciled to live
 *     connections — removed when its socket is severed.
 *   - `"general"`: user-added, durable. NOT tied to a socket; survives
 *     socket disconnect/reconnect. Has a free template resolved AFTER
 *     all socket rows, referencing both raw sockets (`$input_N`) and the
 *     variables produced by socket rows (`$test`). */
export type InjectorRowKind = "socket" | "general";

export interface InjectorRow {
  /** Stable per-row UID for v-for keying. Independent of slot reorder. */
  _uid: string;
  /** Row kind. Absent = `"socket"` (backward compat with workflows saved
   *  before the two-tier model). */
  kind?: InjectorRowKind;
  /** ComfyUI input slot name this row binds to (e.g. "input_0").
   *  Engine reads slot by NAME, not index, so reordering rows in the
   *  widget doesn't break value lookup at execute time. General rows
   *  carry an empty string here — they aren't tied to a socket. */
  slot_name: string;
  /** Variable name written to ctx. Empty = unset; row renders with
   *  warn-color placeholder until user types a name. */
  binding: string;
  /** Toggle off skips the ctx write that run. */
  enabled: boolean;
  /** True = mark binding for assembler chip strip skip (still writes
   *  to ctx, just hidden from the chip strip UI). */
  internal: boolean;
  /** When true, the row's summary line is hidden (default = expanded
   *  = false). Mirrors ModuleRow's per-row collapse pattern so users
   *  can hide the preview chrome on rows whose configuration is
   *  stable. Persists in the widget JSON via the same `change` emit
   *  the other field updates use. */
  _collapsed?: boolean;
  /** Optional binding template. Scope depends on `kind`:
   *   - SOCKET row: when set + non-empty, the engine writes the
   *     substituted template into ctx[binding] instead of the raw
   *     socket value. Substitutes ONLY this row's OWN `$<slot_name>`
   *     (e.g. `"i love $input_0"` on the input_0 row). Other sockets are
   *     out of scope — rows resolve top-to-bottom. Empty / null =
   *     pass-through (ctx[binding] = raw socket value).
   *   - GENERAL row: REQUIRED. Resolved after all socket rows against
   *     both the raw sockets (`$input_N`) AND the variables produced by
   *     socket rows (e.g. `$test`). Empty = the row produces nothing.
   *  The InjectorBindingModal manages this field for socket rows; the
   *  inline row template input manages it for general rows. Engine
   *  plumbing lives in wp_nodes/injector_node.py. */
  template?: string | null;
  /** Send-to-negative: the row's Negative, same `$slot` grammar and scope
   *  as `template`. The injected value replaces the variable, so this
   *  replaces the variable's negatives (absent = the variable carries none
   *  from here on). Stored ABSENT when empty. Engine: injector_node.py. */
  negative?: string;
  /** Durable copy of the litegraph input pin's custom display label
   *  (the user renamed the socket via its right-click menu). Persisted
   *  here because collapse overwrites `slot.label` with a placeholder
   *  and serializes THAT — so the in-memory label stash dies on reload
   *  and the rename would be lost. Captured on collapse, restored on
   *  expand (injector.ts), and preferred by the row tag. Absent / empty
   *  = the pin shows its default `input_N` name. Socket rows only. */
  slot_label?: string;
}

export function emptyInjectorRowsValue(): InjectorRowsValue {
  return { version: 1, rows: [] };
}

/** Build a fresh general-template row: no slot, empty binding + template,
 *  enabled, collapsed by default. Durable — not reconciled against
 *  connected sockets. */
export function newGeneralInjectorRow(): InjectorRow {
  return {
    _uid: newRowUid(),
    kind: "general",
    slot_name: "",
    binding: "",
    template: "",
    enabled: true,
    internal: false,
    _collapsed: true,
  };
}

export function newModuleId(): string {
  // spec §3.2 — 8-char hex
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Generate a fresh `_uid` for a new module instance — stable per-row
 *  Vue v-for key when siblings share `m.id`. 12-char hex; collision
 *  probability across a single workflow is negligible. */
export function newRowUid(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Pre-built bundle lookup tables used by isModuleEffectivelyEnabled.
 *  enabled: per-bundle enabled flag.
 *  parent:  per-bundle parent_uid (or null/undefined for top-level).
 *  Both keyed by BundleInstance._uid. */
export interface BundleEnabledIndex {
  enabled: Map<string, boolean>;
  parent: Map<string, string | null>;
}

/** Build a per-Context lookup from bundles[]. Used by every reader
 *  that walks the same modules list multiple times — building the
 *  map once per walk avoids the inner O(N) scan over bundles[] per
 *  lookup. Returns both `enabled` and `parent` maps because the
 *  tier-2 gate walks the parent chain to AND through. */
export function buildBundleEnabledMap(
  bundles: readonly BundleInstance[] | undefined,
): BundleEnabledIndex {
  const enabled = new Map<string, boolean>();
  const parent = new Map<string, string | null>();
  if (!bundles) return { enabled, parent };
  for (const b of bundles) {
    if (!b || typeof b._uid !== "string") continue;
    enabled.set(b._uid, b.enabled !== false);
    parent.set(b._uid, typeof b.parent_uid === "string" ? b.parent_uid : null);
  }
  return { enabled, parent };
}

/** Resolves the effective enabled state of a module, taking the bundle
 *  gate into account. `bundle.enabled` is a non-destructive gate that
 *  ANDs over the child's own `enabled` — toggling a bundle off NEVER
 *  mutates child state; the gate is just applied at every read site
 *  (engine, conflict scanner, graph walkers, assembler preview).
 *
 *  Effective enabled = child.enabled AND immediate-bundle.enabled AND
 *  every ancestor bundle's enabled along the parent_uid chain.
 *
 *  When `module.enabled` is falsy → not enabled regardless of bundles.
 *  When `module.bundle_origin` resolves to a bundle whose chain
 *  contains any disabled ancestor → not enabled.
 *  Orphan bundle_origin (uid not in the index) passes through with the
 *  child's own enabled, matching the engine-side fallback.
 *
 *  Pass either the raw `bundles[]` array (one-shot calls) or a
 *  pre-built BundleEnabledIndex from `buildBundleEnabledMap`
 *  (hot-path walks).
 */
export function isModuleEffectivelyEnabled(
  module: { enabled?: boolean; bundle_origin?: string | null } | undefined | null,
  bundlesOrIndex: readonly BundleInstance[] | BundleEnabledIndex | undefined,
): boolean {
  if (!module) return false;
  if (module.enabled === false) return false;
  const origin = module.bundle_origin;
  if (typeof origin !== "string" || !origin) return true;
  const index = isBundleIndex(bundlesOrIndex)
    ? bundlesOrIndex
    : buildBundleEnabledMap(bundlesOrIndex);
  if (!index.enabled.has(origin)) return true; // orphan
  // Walk the parent chain. Tier-2 API cap → at most 2 hops; defensive
  // depth limit absorbs corrupt cycles.
  const seen = new Set<string>();
  let cur: string | null | undefined = origin;
  let depth = 0;
  while (cur != null && !seen.has(cur) && depth < 8) {
    seen.add(cur);
    if (index.enabled.get(cur) === false) return false;
    cur = index.parent.get(cur) ?? null;
    depth++;
  }
  return true;
}

function isBundleIndex(x: unknown): x is BundleEnabledIndex {
  return !!x
    && typeof x === "object"
    && "enabled" in (x as Record<string, unknown>)
    && (x as { enabled: unknown }).enabled instanceof Map;
}

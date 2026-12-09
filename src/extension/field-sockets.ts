/**
 * Wire dots that sit in front of the field they feed.
 *
 * A node like Label Grid takes optional text inputs (`title`,
 * `row_headers`, …) that replace a field in its panel once wired. ComfyUI
 * gives a plain input its own labelled row at the top of the node; built-in
 * widgets instead put the input's dot at the left edge, level with the
 * widget, hidden until you hover the widget or wire it. This module gives
 * our inputs the second look: the panel marks each field with
 * `data-wp-socket="<input name>"` and the input's dot follows that field.
 *
 * Nodes 2.0 (Vue) draws each input as a DOM row and measures the row's dot
 * (`[data-slot-key]`) to place wire ends (`syncSlotOffsets`). We take the
 * row out of the flow, hide its label and move it level with the field.
 * The host re-measures dots when the node or its widget grid resizes; a
 * field can also move without either resizing (a node made taller than its
 * content), so after a move we resize the grid by a pixel for a frame to
 * make it measure again.
 *
 * The legacy canvas places a widget's input at `widget.y` and hides its
 * label (`NodeInputSlot.isWidgetInputSlot`). We bind each input to a
 * stand-in widget (`slot._widget`, a weak ref the host reads first) whose
 * `y` is the field's, and `slot.widget = { name }` so the host treats it as
 * a widget input. `name` is the input's own name: no real widget has it, so
 * nothing gets disabled when it is linked, and the Primitive node still
 * finds the input's config by it. The binding is dropped from the saved
 * workflow (`onSerialize`) and under Nodes 2.0, which skips widget inputs
 * that have no matching widget.
 */
import { layoutCentre } from "./row-outputs";
import { place } from "./slot-place";
import { isVueNodes } from "./renderer";

interface SocketSlot {
  name: string;
  link?: number | null;
  widget?: { name: string };
  _widget?: unknown;
  pos?: unknown;
  alwaysVisible?: boolean;
}

interface SocketWidget {
  name: string;
  y?: number;
  margin?: number;
}

export interface FieldSocketNode {
  id?: string | number;
  graph?: unknown;
  inputs?: SocketSlot[];
  widgets?: SocketWidget[];
  onSerialize?: (o: { inputs?: { name: string; widget?: unknown; alwaysVisible?: unknown }[] }) => unknown;
  setDirtyCanvas?: (fg: boolean, bg?: boolean) => void;
}

interface Entry {
  node: FieldSocketNode;
  root: HTMLElement;
  widgetName: string;
  names: readonly string[];
  /** Field centre below the top of the DOM widget, in graph units; null
   *  while the field is not on screen. */
  offsets: Map<string, number | null>;
  /** Legacy stand-in widgets, held here because `slot._widget` is weak. */
  stand: Map<string, { name: string; readonly y: number }>;
  hot: Set<string>;
}

/* Attributes, not classes, on the host's rows: Vue rewrites a row's whole
 * `class` whenever its own classes change (a link drag dims rows), which
 * wiped ours and dropped every dot back into a labelled row at the top.
 * Vue leaves attributes it doesn't bind alone. */
const ROW_ATTR = "data-wp-field-socket";
const HOT_ATTR = "data-wp-field-socket-hot";
/** The host's own wrapper around a widget's dot, which hides it until the
 *  widget row is hovered; we take that over. */
const HOST_ATTR = "data-wp-field-socket-host";
/** On the panel, under the legacy canvas: a left gutter for the dots. */
const LEGACY_CLASS = "wp-field-sockets--legacy";
/** Gap between dots stacked at the panel top for fields not on screen. */
const STACK = 20;

const registry = new Set<Entry>();
let bodyObserver: MutationObserver | null = null;
let queued = false;

function slotHalf(): number {
  const h = (globalThis as { LiteGraph?: { NODE_SLOT_HEIGHT?: number } }).LiteGraph?.NODE_SLOT_HEIGHT;
  return (typeof h === "number" ? h : 20) / 2;
}

function canvasScale(): number {
  const s = (globalThis as { app?: { canvas?: { ds?: { scale?: number } } } }).app?.canvas?.ds?.scale;
  return typeof s === "number" && s > 0 ? s : 1;
}

/** The input is a real widget's own (the Assembler's `template`): ComfyUI
 *  binds it already, and gets it back whenever its field is not on screen
 *  (the widget gives way to the wire once linked). */
function isNative(node: FieldSocketNode, name: string): boolean {
  return node.widgets?.some((w) => w.name === name) ?? false;
}

/** The marked field for `name`, when it is on screen. */
function fieldFor(root: HTMLElement, name: string): HTMLElement | null {
  for (const el of [root, ...root.querySelectorAll<HTMLElement>("[data-wp-socket]")]) {
    if (!(el.dataset.wpSocket ?? "").split(/\s+/).includes(name)) continue;
    if (el.getClientRects().length) return el;
  }
  return null;
}

/** Each input's field centre below `top`, in units of `scale`. A socket-only
 *  input whose field is not on screen stacks from the panel top; a widget's
 *  own input gets null (ComfyUI places it). */
function measure(entry: Entry, names: readonly string[], top: number, scale: number): Map<string, number | null> {
  const out = new Map<string, number | null>();
  let stacked = 0;
  const rootTop = entry.root.getBoundingClientRect().top;
  for (const name of names) {
    const field = fieldFor(entry.root, name);
    if (field) {
      out.set(name, layoutCentre(field, entry.root, top, scale));
    } else if (isNative(entry.node, name)) {
      out.set(name, null);
    } else {
      out.set(name, (rootTop - top) / scale + slotHalf() + STACK * stacked++);
    }
  }
  return out;
}

function bindLegacy(entry: Entry): void {
  const { node } = entry;
  const widget = node.widgets?.find((w) => w.name === entry.widgetName);
  if (!widget) return;
  // Only re-measure while the panel is laid out; a hidden panel keeps the
  // last place.
  if (entry.root.getClientRects().length) {
    let changed = false;
    const hostTop = entry.root.getBoundingClientRect().top;
    for (const [name, y] of measure(entry, entry.names, hostTop, canvasScale())) {
      if (entry.offsets.get(name) !== y) changed = true;
      entry.offsets.set(name, y);
    }
    if (changed) node.setDirtyCanvas?.(true, false);
  }
  for (const slot of node.inputs ?? []) {
    if (!entry.names.includes(slot.name)) continue;
    const native = isNative(node, slot.name);
    let stand = entry.stand.get(slot.name);
    if (!stand) {
      const name = slot.name;
      stand = {
        name,
        get y(): number {
          // The host puts the slot centre half a slot below `y`
          // (`_arrangeWidgetInputSlots`) and the DOM element `margin`
          // below the widget's own `y` (`DomWidgets.vue`).
          return (widget.y ?? 0) + (widget.margin ?? 10) + (entry.offsets.get(name) ?? 0) - slotHalf();
        },
      };
      entry.stand.set(name, stand);
    }
    const placed = entry.offsets.get(slot.name) != null;
    if (!native && slot.widget?.name !== slot.name) slot.widget = { name: slot.name };
    const want = placed || !native ? stand : undefined;
    if (slot._widget !== want) slot._widget = want;
    if (entry.hot.has(slot.name)) slot.alwaysVisible = true;
    else delete slot.alwaysVisible;
  }
}

function unbindLegacy(entry: Entry): void {
  const { node } = entry;
  for (const slot of node.inputs ?? []) {
    if (!entry.names.includes(slot.name)) continue;
    if (isNative(node, slot.name)) {
      if (slot._widget && entry.stand.get(slot.name) === slot._widget) slot._widget = undefined;
    } else if (slot.widget?.name === slot.name) {
      delete slot.widget;
      slot._widget = undefined;
      slot.pos = undefined;
    }
    delete slot.alwaysVisible;
  }
}

/** Make the host measure the node's dots again: resize its widget grid by a
 *  pixel for a frame (the grid's resize alone re-syncs slots, it reports no
 *  node size). */
function remeasure(nodeEl: HTMLElement): void {
  const grid = nodeEl.querySelector<HTMLElement>('[data-testid="node-widgets"]');
  if (!grid || grid.style.marginBottom) return;
  grid.style.marginBottom = "-1px";
  requestAnimationFrame(() => requestAnimationFrame(() => {
    grid.style.marginBottom = "";
  }));
}

function release(row: HTMLElement): boolean {
  if (!row.hasAttribute(ROW_ATTR)) return false;
  row.removeAttribute(ROW_ATTR);
  row.removeAttribute(HOT_ATTR);
  row.style.removeProperty("top");
  row.style.removeProperty("left");
  row.parentElement?.removeAttribute(HOST_ATTR);
  return true;
}

/** One dot row's move, read before any of the frame's writes. */
type RowOp =
  | { kind: "release"; row: HTMLElement }
  | { kind: "attach"; row: HTMLElement; host: HTMLElement | null }
  | { kind: "place"; row: HTMLElement; hot: boolean; top: number; left: number };

interface VuePlan {
  nodeEl: HTMLElement;
  ops: RowOp[];
}

/** Read where each dot row of `entry` goes (Nodes 2.0). Reads only: every
 *  entry is read before any is written, so a frame lays the page out once
 *  instead of once per node (40 nodes on a load were half a second of
 *  forced layouts). A row not yet out of the flow is only attached here and
 *  placed on the next frame, once the panel has settled without it. */
function readVue(entry: Entry): VuePlan | null {
  const { node } = entry;
  const nodeEl = entry.root.closest<HTMLElement>("[data-node-id]");
  if (!nodeEl || !nodeEl.offsetWidth) return null;
  const nodeRect = nodeEl.getBoundingClientRect();
  const scale = nodeRect.width / nodeEl.offsetWidth;
  if (!(scale > 0)) return null;
  const id = nodeEl.dataset.nodeId ?? String(node.id);
  const ops: RowOp[] = [];
  (node.inputs ?? []).forEach((slot, i) => {
    if (!entry.names.includes(slot.name)) return;
    const dot = nodeEl.querySelector<HTMLElement>(`[data-slot-key="${id}-in-${i}"]`);
    const row = dot?.closest<HTMLElement>(".lg-slot--input");
    if (!row) return;
    const y0 = measure(entry, [slot.name], 0, scale).get(slot.name);
    if (y0 == null) {
      if (row.hasAttribute(ROW_ATTR)) ops.push({ kind: "release", row });
      return;
    }
    // A widget's own dot sits in a wrapper of the widget row that hides it
    // until the row is hovered.
    const host = row.closest("[data-widget-name]") ? row.parentElement : null;
    // Out of the flow first, so `offsetParent` is the one `top` lands in.
    if (!row.hasAttribute(ROW_ATTR) || (host && !host.hasAttribute(HOST_ATTR))) {
      ops.push({ kind: "attach", row, host });
      return;
    }
    const parent = row.offsetParent as HTMLElement | null;
    if (!parent) return;
    const pRect = parent.getBoundingClientRect();
    const y = y0 - pRect.top / scale;
    ops.push({
      kind: "place",
      row,
      hot: entry.hot.has(slot.name),
      top: y - row.offsetHeight / 2,
      left: (nodeRect.left - pRect.left) / scale,
    });
  });
  return { nodeEl, ops };
}

/** Apply a plan. Attributes only when they change: each write is a mutation
 *  that other observers on the page (ours and other extensions') wake up
 *  for. Returns whether a row still has to be placed next frame. */
function writeVue(plan: VuePlan): boolean {
  let moved = false;
  let again = false;
  for (const op of plan.ops) {
    if (op.kind === "release") {
      if (release(op.row)) moved = true;
    } else if (op.kind === "attach") {
      if (!op.row.hasAttribute(ROW_ATTR)) op.row.setAttribute(ROW_ATTR, "");
      if (op.host && !op.host.hasAttribute(HOST_ATTR)) op.host.setAttribute(HOST_ATTR, "");
      again = true;
    } else {
      if (op.row.hasAttribute(HOT_ATTR) !== op.hot) op.row.toggleAttribute(HOT_ATTR, op.hot);
      if (place(op.row, op.top, op.left)) moved = true;
    }
  }
  if (moved) remeasure(plan.nodeEl);
  return again;
}

function syncVue(entry: Entry): void {
  const plan = readVue(entry);
  if (plan && writeVue(plan)) queue();
}

function sync(entry: Entry): void {
  const vue = isVueNodes();
  // The legacy canvas draws the dot inside the node, over the panel's left
  // edge; give the panel a gutter there. Nodes 2.0 puts it on the border.
  entry.root.classList.toggle(LEGACY_CLASS, !vue);
  if (vue) {
    unbindLegacy(entry);
    syncVue(entry);
  } else {
    bindLegacy(entry);
  }
}

function flush(): void {
  queued = false;
  const vue = isVueNodes();
  const plans: VuePlan[] = [];
  for (const entry of [...registry]) {
    // litegraph nulls `graph` when a node is removed.
    if (entry.node.graph === null) {
      registry.delete(entry);
      continue;
    }
    entry.hot = hoveredNames(entry);
    if (!vue) {
      sync(entry);
      continue;
    }
    // Nodes 2.0: read every entry first, then write them all.
    const plan = readVue(entry);
    if (plan) plans.push(plan);
  }
  if (!vue) return;
  let again = false;
  for (const entry of registry) {
    entry.root.classList.toggle(LEGACY_CLASS, false);
    unbindLegacy(entry);
  }
  for (const plan of plans) if (writeVue(plan)) again = true;
  if (again) queue();
}

function queue(): void {
  if (queued) return;
  queued = true;
  requestAnimationFrame(flush);
}

/** Which inputs' fields are under the mouse, read from the page itself
 *  (`:hover`) so a missed pointerout (the field re-rendered under the mouse)
 *  can't leave a dot showing. */
function hoveredNames(entry: Entry): Set<string> {
  const out = new Set<string>();
  for (const el of entry.root.querySelectorAll<HTMLElement>("[data-wp-socket]:hover")) {
    for (const n of (el.dataset.wpSocket ?? "").split(/\s+/)) if (entry.names.includes(n)) out.add(n);
  }
  if (entry.root.matches("[data-wp-socket]:hover")) {
    for (const n of (entry.root.dataset.wpSocket ?? "").split(/\s+/)) if (entry.names.includes(n)) out.add(n);
  }
  return out;
}

/** Re-read the hovered fields; repaint when that changed. */
function rehover(entry: Entry): void {
  const next = hoveredNames(entry);
  if (next.size === entry.hot.size && [...next].every((n) => entry.hot.has(n))) return;
  entry.hot = next;
  sync(entry);
  entry.node.setDirtyCanvas?.(true, false);
}

/**
 * Put the dots of `names` (inputs of `node`) in front of the fields marked
 * `data-wp-socket="<name>"` inside `root`, the DOM element of the node's
 * widget `widgetName`. Works for socket-only inputs and for a widget's own
 * input (`names` may hold `widgetName`). Returns the teardown.
 */
export function attachFieldSockets(
  node: FieldSocketNode,
  root: HTMLElement,
  widgetName: string,
  names: readonly string[],
): () => void {
  const entry: Entry = {
    node,
    root,
    widgetName,
    names,
    offsets: new Map(),
    stand: new Map(),
    hot: new Set(),
  };
  registry.add(entry);

  const origSerialize = node.onSerialize;
  node.onSerialize = function (this: FieldSocketNode, o) {
    for (const input of o.inputs ?? []) {
      if (!names.includes(input.name)) continue;
      if (!isNative(node, input.name)) delete input.widget;
      delete input.alwaysVisible;
    }
    return origSerialize?.call(this, o);
  };

  const onPointer = (): void => rehover(entry);
  root.addEventListener("pointerover", onPointer);
  root.addEventListener("pointerout", onPointer);
  root.addEventListener("pointerleave", onPointer);

  const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(queue) : null;
  resize?.observe(root);
  if (!bodyObserver && typeof MutationObserver !== "undefined" && typeof document !== "undefined" && document.body) {
    bodyObserver = new MutationObserver(queue);
    bodyObserver.observe(document.body, { childList: true, subtree: true });
  }
  queue();

  return () => {
    registry.delete(entry);
    resize?.disconnect();
    root.classList.remove(LEGACY_CLASS);
    root.removeEventListener("pointerover", onPointer);
    root.removeEventListener("pointerout", onPointer);
    root.removeEventListener("pointerleave", onPointer);
    if (node.onSerialize !== origSerialize) node.onSerialize = origSerialize;
    unbindLegacy(entry);
  };
}

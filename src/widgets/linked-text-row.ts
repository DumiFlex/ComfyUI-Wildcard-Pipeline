/**
 * A stock text box whose input is wired, drawn as one labelled row.
 *
 * When a link drives a widget input, ComfyUI hides the widget's DOM element
 * and, for its built-in widgets, draws the input's name in the row. For a
 * multiline text box (a DOM widget) the legacy renderer draws nothing and
 * still gives the row the box's full height, so a WP Prompt Cleaner with both
 * inputs wired showed two unlabelled dots floating in a ~60 px empty band.
 * Nodes 2.0 already draws a labelled socket row, so this only acts in legacy.
 *
 * While the input is linked (legacy only) the row reports a fixed small
 * height and the node paints the input's name in it, like the host does for a
 * wired number. Unlinked, or under Nodes 2.0, the widget's own sizing runs.
 */
import { isVueNodes } from "../extension/renderer";
import { inputLinkId, type SlotLinkLike } from "../extension/slot-links";

/** Height of a wired row, the same as a host widget row. */
export const LINKED_ROW_H = 24;

interface LayoutSize {
  minHeight: number;
  maxHeight?: number;
  minWidth: number;
}

export interface LinkedRowWidget {
  name: string;
  label?: string;
  y?: number;
  computeLayoutSize?: (node: unknown) => LayoutSize;
}

export interface LinkedRowNode {
  widgets?: LinkedRowWidget[];
  inputs?: Array<SlotLinkLike & { name: string; widget?: { name?: string } }>;
  flags?: { collapsed?: boolean };
  onDrawForeground?: (...args: unknown[]) => unknown;
}

interface Ctx2D {
  save(): void;
  restore(): void;
  fillText(text: string, x: number, y: number): void;
  fillStyle: unknown;
  font: string;
  textAlign: string;
  textBaseline: string;
}

/** Whether the input that drives `widgetName` has a link. */
export function isWidgetLinked(node: LinkedRowNode, widgetName: string): boolean {
  const input = node.inputs?.find((i) => (i.widget?.name ?? i.name) === widgetName);
  return inputLinkId(input) != null;
}

/** Whether `widgetName` is drawn as a compact wired row right now. */
export function compactNow(node: LinkedRowNode, widgetName: string): boolean {
  return !isVueNodes() && isWidgetLinked(node, widgetName);
}

export function compactLinkedTextRows(node: LinkedRowNode, names: string[]): void {
  const rows: LinkedRowWidget[] = [];
  for (const name of names) {
    const w = node.widgets?.find((x) => x.name === name);
    const orig = w?.computeLayoutSize;
    if (!w || typeof orig !== "function") continue;
    w.computeLayoutSize = function (this: LinkedRowWidget, n: unknown): LayoutSize {
      if (compactNow(node, name)) return { minHeight: LINKED_ROW_H, maxHeight: LINKED_ROW_H, minWidth: 0 };
      return orig.call(this, n);
    };
    rows.push(w);
  }
  if (!rows.length) return;
  const prevDraw = node.onDrawForeground;
  node.onDrawForeground = function (this: LinkedRowNode, ...args: unknown[]) {
    const r = prevDraw?.apply(this, args);
    const ctx = args[0] as Ctx2D | undefined;
    if (!ctx || node.flags?.collapsed) return r;
    const lg = (globalThis as { LiteGraph?: { WIDGET_SECONDARY_TEXT_COLOR?: string } }).LiteGraph;
    for (const w of rows) {
      if (!compactNow(node, w.name) || typeof w.y !== "number") continue;
      ctx.save();
      ctx.fillStyle = lg?.WIDGET_SECONDARY_TEXT_COLOR ?? "#999";
      ctx.font = "12px Arial";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(w.label ?? w.name, 20, w.y + LINKED_ROW_H / 2);
      ctx.restore();
    }
    return r;
  };
}

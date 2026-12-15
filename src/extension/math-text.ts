/**
 * Work out a `{= … }` block's inside for a preview, the way the engine's
 * `_resolve_math` does: each variable is one bracketed operand, an empty
 * one fails the block, and a failed block prints nothing (`""`). A pick
 * inside can't be rolled without a seed, so such a block gives `null`
 * (keep it as written).
 */
import { evaluateMathText } from "./math-expr";
import { templatePieces, type TemplatePiece } from "./template-pieces";

export type MathReader = (piece: Exclude<TemplatePiece, { kind: "text" | "pick" | "math" }>) => string;

export function workOutMath(expr: string, read: MathReader): string | null {
  let unrolled = false;
  let empty = false;
  const filled = templatePieces(expr).map((p) => {
    if (p.kind === "text") return p.text;
    if (p.kind === "pick") {
      unrolled = true;
      return p.raw;
    }
    if (p.kind === "math") {
      const inner = workOutMath(p.expr, read);
      if (inner === null) unrolled = true;
      return inner ?? p.raw;
    }
    const value = read(p).trim();
    if (p.kind === "var") {
      if (!value) empty = true;
      return `(${value})`;
    }
    return value;
  }).join("");
  if (unrolled) return null;
  if (empty) return "";
  try {
    return evaluateMathText(filled);
  } catch {
    return "";
  }
}

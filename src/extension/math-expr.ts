/**
 * Math blocks `{= expression }` (schema v14). Mirror of
 * `engine/syntax/math_expr.py`; both run `tests/fixtures/math-corpus.json`.
 *
 * The resolver fills the block's variables, refs and picks in first, then
 * `evaluateMath` reads the result as arithmetic: numbers, `+ - * / % ^`,
 * brackets, comparisons (1 or 0), `cond ? a : b`, the functions in
 * `MATH_FUNCTIONS` and the constants `pi` / `e`. No `eval`, no other
 * names, bounded length, depth and size. Results print as plain decimals:
 * whole numbers bare, others rounded half away from zero to
 * `DEFAULT_PLACES` places, trailing zeros dropped, never `-0`.
 */

export const MAX_LENGTH = 1000;
export const MAX_DEPTH = 64;
export const MAX_MAGNITUDE = 1e15;
export const DEFAULT_PLACES = 6;
export const MAX_PLACES = 10;

/** Function name → [min args, max args or null for any]. */
export const MATH_FUNCTIONS: Readonly<Record<string, readonly [number, number | null]>> = {
  round: [1, 2],
  floor: [1, 1],
  ceil: [1, 1],
  abs: [1, 1],
  min: [1, null],
  max: [1, null],
  clamp: [3, 3],
  sqrt: [1, 1],
  pow: [2, 2],
};
export const MATH_CONSTANTS: Readonly<Record<string, number>> = { pi: Math.PI, e: Math.E };

export type MathErrorCode =
  | "bad_character" | "too_big" | "bad_arguments" | "divide_by_zero" | "syntax"
  | "too_deep" | "not_a_number" | "unknown_function" | "too_long" | "empty"
  | "empty_variable";

export class MathError extends Error {
  readonly code: MathErrorCode;
  constructor(code: MathErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

type Tok = { kind: "num" | "name" | "op"; text: string };

const NUMBER_AT = /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?/y;
const NAME_AT = /[A-Za-z_][A-Za-z0-9_]*/y;
const OPS = ["<=", ">=", "==", "!=", "<", ">", "+", "-", "*", "/", "%", "^", "(", ")", ",", "?", ":"];

function tokens(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    NUMBER_AT.lastIndex = i;
    let m = NUMBER_AT.exec(src);
    if (m) {
      out.push({ kind: "num", text: m[0] });
      i += m[0].length;
      continue;
    }
    NAME_AT.lastIndex = i;
    m = NAME_AT.exec(src);
    if (m) {
      out.push({ kind: "name", text: m[0] });
      i += m[0].length;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (op === undefined) throw new MathError("bad_character", `can't read ${JSON.stringify(c)}`);
    out.push({ kind: "op", text: op });
    i += op.length;
  }
  return out;
}

function check(x: number): number {
  if (!Number.isFinite(x) || Math.abs(x) > MAX_MAGNITUDE) {
    throw new MathError("too_big", "the result is too big or not a number");
  }
  return x;
}

/**
 * `x` as a fixed-point string with `places` decimals, rounded half away
 * from zero from its shortest decimal spelling (Python
 * `Decimal(repr(x)).quantize(…, ROUND_HALF_UP)`), so `2.675` → `2.68`.
 */
function fixedHalfUp(x: number, places: number): string {
  const neg = x < 0;
  const spelled = String(Math.abs(x));
  const [mant, expPart] = spelled.split(/e/i);
  const exp = expPart === undefined ? 0 : Number(expPart);
  const [intPart, fracPart = ""] = mant.split(".");
  let digits = (intPart + fracPart).replace(/^0+(?=\d)/, "");
  // Integer digits of `digits` once the exponent is applied.
  let point = intPart.replace(/^0+(?=\d)/, "").length + exp;
  if (intPart.replace(/^0+/, "") === "") {
    // 0.00123: leading zeros of the fraction are not significant.
    const lead = fracPart.match(/^0*/)?.[0].length ?? 0;
    digits = fracPart.slice(lead) || "0";
    point = -lead + exp;
  }
  const keep = point + places;
  let kept: string;
  let roundUp: boolean;
  if (keep <= 0) {
    kept = "0";
    roundUp = keep === 0 && (digits[0] ?? "0") >= "5";
  } else {
    const padded = digits.padEnd(keep, "0");
    kept = padded.slice(0, keep);
    roundUp = (digits[keep] ?? "0") >= "5";
  }
  const n = BigInt(kept) + (roundUp ? 1n : 0n);
  const s = n.toString().padStart(places + 1, "0");
  const whole = s.slice(0, s.length - places);
  const frac = s.slice(s.length - places);
  const body = places > 0 ? `${whole}.${frac}` : whole;
  const isZero = /^[0.]*$/.test(body);
  return neg && !isZero ? `-${body}` : body;
}

/** `x` rounded to `places` decimals, halves away from zero. */
export function roundHalfUp(x: number, places: number): number {
  return Number(fixedHalfUp(x, places));
}

/** Print a result: whole numbers bare, others to `DEFAULT_PLACES` places
 *  without trailing zeros, never `-0`. */
export function formatNumber(x: number): string {
  let text = fixedHalfUp(x, DEFAULT_PLACES);
  if (text.includes(".")) text = text.replace(/0+$/, "").replace(/\.$/, "");
  return text === "-0" ? "0" : text;
}

function power(a: number, b: number): number {
  if (a === 0 && b < 0) throw new MathError("divide_by_zero", "0 to a negative power");
  if (a < 0 && b !== Math.trunc(b)) {
    throw new MathError("bad_arguments", "a negative number to a fractional power");
  }
  if (Math.abs(b) > 1024) throw new MathError("too_big", "the power is too big");
  return check(Math.pow(a, b));
}

function call(name: string, args: number[]): number {
  const [lo, hi] = MATH_FUNCTIONS[name];
  if (args.length < lo || (hi !== null && args.length > hi)) {
    const want = lo === hi ? `${lo}` : hi !== null ? `${lo} or ${hi}` : `at least ${lo}`;
    throw new MathError("bad_arguments", `${name}() takes ${want} number(s)`);
  }
  const [a, b, c] = args;
  switch (name) {
    case "round": {
      let places = 0;
      if (args.length === 2) {
        if (b !== Math.trunc(b) || b < 0 || b > MAX_PLACES) {
          throw new MathError("bad_arguments", `round() places must be 0 to ${MAX_PLACES}`);
        }
        places = b;
      }
      return roundHalfUp(a, places);
    }
    case "floor": return Math.floor(a);
    case "ceil": return Math.ceil(a);
    case "abs": return Math.abs(a);
    case "min": return Math.min(...args);
    case "max": return Math.max(...args);
    case "clamp": {
      const [low, high] = b <= c ? [b, c] : [c, b];
      return Math.min(Math.max(a, low), high);
    }
    case "sqrt":
      if (a < 0) throw new MathError("bad_arguments", "sqrt() of a negative number");
      return Math.sqrt(a);
    default:
      return power(a, b);
  }
}

class Parser {
  private i = 0;
  private depth = 0;
  constructor(private readonly toks: Tok[]) {}

  get pos(): number {
    return this.i;
  }

  private peek(): Tok | undefined {
    return this.toks[this.i];
  }

  private takeOp(...ops: string[]): string | null {
    const t = this.peek();
    if (t && t.kind === "op" && ops.includes(t.text)) {
      this.i++;
      return t.text;
    }
    return null;
  }

  private expect(op: string): void {
    if (this.takeOp(op) === null) {
      const t = this.peek();
      const seen = t ? `'${t.text}'` : "the end";
      throw new MathError("syntax", `expected '${op}' but found ${seen}`);
    }
  }

  private nested(fn: () => number): number {
    this.depth++;
    if (this.depth > MAX_DEPTH) throw new MathError("too_deep", "the expression is nested too deeply");
    try {
      return fn();
    } finally {
      this.depth--;
    }
  }

  expr(): number {
    return this.nested(() => {
      const cond = this.compare();
      if (this.takeOp("?") === null) return cond;
      const yes = this.expr();
      this.expect(":");
      const no = this.expr();
      return cond !== 0 ? yes : no;
    });
  }

  private compare(): number {
    const left = this.sum();
    const op = this.takeOp("<=", ">=", "==", "!=", "<", ">");
    if (op === null) return left;
    const right = this.sum();
    const result =
      op === "<" ? left < right
        : op === "<=" ? left <= right
          : op === ">" ? left > right
            : op === ">=" ? left >= right
              : op === "==" ? left === right
                : left !== right;
    return result ? 1 : 0;
  }

  private sum(): number {
    let value = this.product();
    for (let op = this.takeOp("+", "-"); op !== null; op = this.takeOp("+", "-")) {
      const rhs = this.product();
      value = check(op === "+" ? value + rhs : value - rhs);
    }
    return value;
  }

  private product(): number {
    let value = this.unary();
    for (let op = this.takeOp("*", "/", "%"); op !== null; op = this.takeOp("*", "/", "%")) {
      const rhs = this.unary();
      if (op === "*") value = check(value * rhs);
      else if (rhs === 0) throw new MathError("divide_by_zero", "division by zero");
      else if (op === "/") value = check(value / rhs);
      else value = value % rhs;
    }
    return value;
  }

  private unary(): number {
    const op = this.takeOp("-", "+");
    if (op === null) return this.power();
    const value = this.nested(() => this.unary());
    return op === "-" ? -value : value;
  }

  private power(): number {
    const base = this.atom();
    if (this.takeOp("^") === null) return base;
    return power(base, this.nested(() => this.unary()));
  }

  private atom(): number {
    const t = this.peek();
    if (!t) throw new MathError("syntax", "the expression ends too early");
    if (t.kind === "num") {
      this.i++;
      return check(Number(t.text));
    }
    if (t.kind === "name") {
      this.i++;
      const low = t.text.toLowerCase();
      const isFn = Object.prototype.hasOwnProperty.call(MATH_FUNCTIONS, low);
      if (isFn && this.takeOp("(") !== null) {
        const args: number[] = [];
        if (this.takeOp(")") === null) {
          args.push(this.expr());
          while (this.takeOp(",") !== null) args.push(this.expr());
          this.expect(")");
        }
        return check(call(low, args));
      }
      if (Object.prototype.hasOwnProperty.call(MATH_CONSTANTS, low)) return MATH_CONSTANTS[low];
      if (isFn) throw new MathError("syntax", `${t.text}() needs brackets`);
      const nxt = this.peek();
      if (nxt && nxt.kind === "op" && nxt.text === "(") {
        throw new MathError("unknown_function", `there is no function ${t.text}()`);
      }
      throw new MathError("not_a_number", `'${t.text}' is not a number`);
    }
    if (this.takeOp("(") !== null) {
      const value = this.expr();
      this.expect(")");
      return value;
    }
    throw new MathError("syntax", `unexpected '${t.text}'`);
  }
}

/** Work out `src` (variables already filled in). Throws `MathError`. */
export function evaluateMath(src: string): number {
  if (src.length > MAX_LENGTH) {
    throw new MathError("too_long", `the expression is longer than ${MAX_LENGTH} characters`);
  }
  const toks = tokens(src);
  if (toks.length === 0) throw new MathError("empty", "the expression is empty");
  const p = new Parser(toks);
  const value = p.expr();
  if (p.pos < toks.length) throw new MathError("syntax", `unexpected '${toks[p.pos].text}'`);
  return value;
}

/** `evaluateMath`, printed with `formatNumber`. */
export function evaluateMathText(src: string): string {
  return formatNumber(evaluateMath(src));
}

/** Index of the `}` closing the `{` at `start` (nesting counted), else -1. */
export function matchingBrace(text: string, start: number): number {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Whether `text` holds a closed `{= … }` block anywhere (inside picks
 *  too). Mirror of `math_expr.has_math_block`; stamps schema v14. */
export function hasMathBlock(text: string): boolean {
  for (let i = text.indexOf("{="); i !== -1; i = text.indexOf("{=", i + 1)) {
    if (matchingBrace(text, i) !== -1) return true;
  }
  return false;
}

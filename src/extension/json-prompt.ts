/**
 * JSON prompts, the preview's half: the TS mirror of `engine/json_prompt.py`
 * (both run `tests/fixtures/json-prompt-corpus.json`).
 *
 * WP Prompt Assembler's Format: JSON reads the template as JSON first and
 * fills the `$variables` in each text afterwards, so no rolled value can
 * break it. Values left empty go with their name, and a list item goes when
 * every variable in it came out empty. A variable without quotes goes in as
 * the number, `true` or JSON object it is, else as text; a pick of several
 * as a list.
 *
 * `fillJson` works on pieces (`T`), so the preview keeps each variable's
 * colour through the escaping. Pure module: no DOM, no Vue.
 */
import { matchingBrace } from "./math-expr";
import { templatePieces } from "./template-pieces";

/** Deepest nesting of objects and lists. */
export const MAX_DEPTH = 64;

/** A template that isn't JSON. `line` is 1-based. */
export class JsonPromptError extends Error {
  readonly line: number;
  constructor(message: string, line: number) {
    super(message);
    this.line = line;
  }
}

export type JsonNode =
  | { kind: "text"; value: string }
  /** A number, true, false or null, as written. */
  | { kind: "raw"; value: string }
  /** A variable or math block outside quotes, as written. */
  | { kind: "slot"; value: string }
  | JsonBranch;
export type JsonBranch =
  | { kind: "obj"; items: Array<[string, JsonNode]> }
  | { kind: "arr"; items: JsonNode[] };

const NUMBER_AT = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][-+]?\d+)?(?![\w.])/y;
const WORD_AT = /true|false|null/y;
const WORD_CHARS_AT = /[^\s,:{}[\]"]+/y;
const VAR_AT =
  /\$[A-Za-z_][A-Za-z0-9_]*(?:\.(?:\d+(?:\.[A-Za-z_][A-Za-z0-9_]*)?|[A-Za-z_][A-Za-z0-9_]*(?:\.\d+)?))?/y;
const BARE_NAME = /^\$[A-Za-z_][A-Za-z0-9_]*$/;
const ESCAPES: Readonly<Record<string, string>> = {
  '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t",
};

function at(re: RegExp, text: string, index: number): string | null {
  re.lastIndex = index;
  return re.exec(text)?.[0] ?? null;
}

class Parser {
  i = 0;
  constructor(readonly s: string, readonly slots: boolean) {}

  fail(message: string, index = this.i): JsonPromptError {
    return new JsonPromptError(message, this.s.slice(0, index).split("\n").length);
  }

  /** Past any space; the character there ("" at the end). */
  skip(): string {
    while (this.i < this.s.length && " \t\r\n\ufeff".includes(this.s.charAt(this.i))) this.i++;
    return this.s.charAt(this.i);
  }

  text(): string {
    const start = this.i;
    this.i++;
    let out = "";
    while (this.i < this.s.length) {
      const c = this.s.charAt(this.i);
      if (c === '"') {
        this.i++;
        return out;
      }
      if (c === "\\" && this.i + 1 < this.s.length) {
        const e = this.s.charAt(this.i + 1);
        const code = this.s.slice(this.i + 2, this.i + 6);
        const plain = ESCAPES[e];
        if (plain !== undefined) {
          out += plain;
          this.i += 2;
        } else if (e === "u" && /^[0-9a-fA-F]{4}$/.test(code)) {
          out += String.fromCharCode(parseInt(code, 16));
          this.i += 6;
        } else {
          // `\(`, as prompts escape a bracket: both characters stay.
          out += "\\";
          this.i++;
        }
        continue;
      }
      out += c;
      this.i++;
    }
    throw this.fail("This text has no closing quote", start);
  }

  value(depth: number): JsonNode {
    if (depth > MAX_DEPTH) throw this.fail("Too many { and [ inside each other");
    const c = this.skip();
    if (c === "") throw this.fail("The JSON ends too early");
    if (c === '"') return { kind: "text", value: this.text() };
    if (this.slots && c === "$") {
      const read = at(VAR_AT, this.s, this.i);
      if (read) {
        this.i += read.length;
        return { kind: "slot", value: read };
      }
    }
    if (this.slots && this.s.startsWith("{=", this.i)) {
      const close = matchingBrace(this.s, this.i);
      if (close !== -1) {
        const value = this.s.slice(this.i, close + 1);
        this.i = close + 1;
        return { kind: "slot", value };
      }
    }
    if (c === "{") return this.obj(depth);
    if (c === "[") return this.arr(depth);
    const word = at(WORD_CHARS_AT, this.s, this.i);
    const raw = at(NUMBER_AT, this.s, this.i) ?? at(WORD_AT, this.s, this.i);
    if (word !== null && raw === word) {
      this.i += raw.length;
      return { kind: "raw", value: raw };
    }
    if (word) throw this.fail(`Put quotes around ${word.slice(0, 40)}`);
    throw this.fail(`A value is missing before ${c}`);
  }

  obj(depth: number): JsonNode {
    const items: Array<[string, JsonNode]> = [];
    this.i++;
    for (;;) {
      const c = this.skip();
      if (c === "}") {
        this.i++;
        return { kind: "obj", items };
      }
      if (c === "") throw this.fail("A closing } is missing");
      if (c !== '"') throw this.fail("A name in quotes should come here");
      const name = this.text();
      if (this.skip() !== ":") throw this.fail(`A : is missing after "${name.slice(0, 40)}"`);
      this.i++;
      items.push([name, this.value(depth + 1)]);
      this.separator("}");
    }
  }

  arr(depth: number): JsonNode {
    const items: JsonNode[] = [];
    this.i++;
    for (;;) {
      const c = this.skip();
      if (c === "]") {
        this.i++;
        return { kind: "arr", items };
      }
      if (c === "") throw this.fail("A closing ] is missing");
      items.push(this.value(depth + 1));
      this.separator("]");
    }
  }

  separator(close: string): void {
    const end = this.i;
    const c = this.skip();
    if (c === ",") this.i++;
    else if (c === "") throw this.fail(`A closing ${close} is missing`);
    else if (c !== close) throw this.fail(`A comma or ${close} is missing`, end);
  }
}

/** `text` as JSON; throws a `JsonPromptError` when it isn't. `slots` takes
 *  variables and math blocks without quotes (a template). */
export function parseJsonPrompt(text: string, slots = true): JsonBranch {
  const p = new Parser(text ?? "", slots);
  const c = p.skip();
  if ((c !== "{" && c !== "[") || (slots && p.s.startsWith("{=", p.i))) {
    throw p.fail("A JSON prompt starts with {");
  }
  const node = p.value(1);
  if (p.skip()) throw p.fail("There is text after the end of the JSON");
  return node as JsonBranch;
}

/** Whether `text` is a JSON template (a saved template then loads as JSON). */
export function isJsonTemplate(text: string): boolean {
  try {
    parseJsonPrompt(text);
    return true;
  } catch {
    return false;
  }
}

/** What a bare variable's text is as JSON, or null when it is plain text. */
function parseAny(text: string): JsonNode | null {
  const p = new Parser(text, false);
  try {
    const node = p.value(1);
    return p.skip() ? null : node;
  } catch {
    return null;
  }
}

/** Whether a text holds a variable or math block that gets filled in. */
function readsVariables(text: string): boolean {
  return templatePieces(text).some((p) => p.kind === "var" || p.kind === "math");
}

// ── filling a template ───────────────────────────────────────────────────

/** A finished JSON prompt laid out over several lines, for reading; any other
 *  text as it is. */
export function layoutJson(text: string): string {
  try {
    const pieces = (t: string): Array<{ text: string }> => [{ text: t }];
    // Nothing is filled in: an empty value is one the prompt has.
    return fillJson(text, {
      resolve: pieces,
      picks: () => null,
      plain: (t) => ({ text: t }),
      slot: (_raw, t) => ({ text: t }),
    }, 2).map((p) => p.text).join("");
  } catch {
    return text;
  }
}

/** How the caller renders the template's texts into pieces. */
export interface JsonFill<T extends { text: string }> {
  /** One text; `reads` says it holds a variable, so it may need tidying. */
  resolve: (text: string, reads: boolean) => T[];
  /** The picks of a variable that rolled several, else null. */
  picks: (name: string) => string[] | null;
  /** A piece of JSON's own text (brackets, names, commas). */
  plain: (text: string) => T;
  /** A piece holding `text` for the bare variable `raw`. */
  slot: (raw: string, text: string) => T;
}

type Filled<T> =
  | { kind: "text"; pieces: T[] }
  | { kind: "raw"; piece: T }
  | { kind: "obj"; items: Array<[string, Filled<T>]> }
  | { kind: "arr"; items: Filled<T>[] };

interface Count { reads: number; said: number }

const joined = (pieces: ReadonlyArray<{ text: string }>): string => pieces.map((p) => p.text).join("");
/** `text` as it stands between JSON quotes. */
const escaped = (text: string): string => JSON.stringify(text).slice(1, -1);

function filler<T extends { text: string }>(how: JsonFill<T>) {
  const several = (node: JsonNode): string[] | null =>
    node.kind === "slot" && BARE_NAME.test(node.value) ? how.picks(node.value.slice(1)) : null;

  /** A bare variable's own JSON, drawn in its colour. */
  function data(raw: string, node: JsonNode): Filled<T> {
    if (node.kind === "text") return { kind: "text", pieces: [how.slot(raw, node.value)] };
    if (node.kind === "obj") return { kind: "obj", items: node.items.map(([k, v]) => [k, data(raw, v)]) };
    if (node.kind === "arr") return { kind: "arr", items: node.items.map((v) => data(raw, v)) };
    return { kind: "raw", piece: how.slot(raw, node.value) };
  }

  function slot(raw: string, node: JsonNode): Filled<T> | null {
    const pieces = how.resolve(raw, true);
    const text = joined(pieces).trim();
    const picks = several(node);
    if (picks) {
      const said = picks.map((p) => p.trim()).filter(Boolean);
      return said.length
        ? { kind: "arr", items: said.map((p) => ({ kind: "text", pieces: [how.slot(raw, p)] })) }
        : null;
    }
    if (!text) return null;
    const own = parseAny(text);
    return own ? data(raw, own) : { kind: "text", pieces };
  }

  function fill(node: JsonNode, count: Count): Filled<T> | null {
    if (node.kind === "text") {
      const reads = readsVariables(node.value);
      const pieces = how.resolve(node.value, reads);
      if (!reads) return { kind: "text", pieces };
      count.reads++;
      if (!joined(pieces).trim()) return null;
      count.said++;
      return { kind: "text", pieces };
    }
    if (node.kind === "slot") {
      count.reads++;
      const got = slot(node.value, node);
      if (got) count.said++;
      return got;
    }
    if (node.kind === "obj") {
      const items: Array<[string, Filled<T>]> = [];
      for (const [name, child] of node.items) {
        const got = fill(child, count);
        if (got) items.push([name, got]);
      }
      return items.length || !node.items.length ? { kind: "obj", items } : null;
    }
    if (node.kind === "arr") {
      const items: Filled<T>[] = [];
      for (const child of node.items) {
        const own: Count = { reads: 0, said: 0 };
        const got = fill(child, own);
        count.reads += own.reads;
        count.said += own.said;
        // With every variable in an item empty, what's left ("type": "obj")
        // describes nothing.
        if (!got || (own.reads && !own.said)) continue;
        if (got.kind === "arr" && several(child)) items.push(...got.items);
        else items.push(got);
      }
      // A list of objects may be one the model always expects ("elements").
      const keep = items.length || !node.items.length || node.items.some((c) => c.kind === "obj");
      return keep ? { kind: "arr", items } : null;
    }
    return { kind: "raw", piece: how.plain(node.value) };
  }
  return fill;
}

/** The template filled in, as pieces of JSON text: on one line as the node
 *  prints it, or `indent` spaces a level. Throws a `JsonPromptError`. */
export function fillJson<T extends { text: string }>(template: string, how: JsonFill<T>, indent = 0): T[] {
  if (!template.trim()) return [];
  const root = filler(how)(parseJsonPrompt(template), { reads: 0, said: 0 });
  const out: T[] = [];
  const put = (text: string): void => { out.push(how.plain(text)); };
  const print = (node: Filled<T>, level: number): void => {
    if (node.kind === "text") {
      put('"');
      for (const p of node.pieces) out.push({ ...p, text: escaped(p.text) });
      put('"');
      return;
    }
    if (node.kind === "raw") {
      out.push(node.piece);
      return;
    }
    const [open, close] = node.kind === "obj" ? ["{", "}"] : ["[", "]"];
    if (!node.items.length) {
      put(open + close);
      return;
    }
    const pad = indent ? `\n${" ".repeat(indent * (level + 1))}` : "";
    put(open);
    node.items.forEach((item, i) => {
      put((i ? "," : "") + pad);
      if (Array.isArray(item)) {
        put(JSON.stringify(item[0]) + (indent ? ": " : ":"));
        print(item[1], level + 1);
      } else print(item, level + 1);
    });
    put((indent ? `\n${" ".repeat(indent * level)}` : "") + close);
  };
  if (root) print(root, 0);
  return out;
}

import { describe, expect, it } from "vitest";
import corpus from "../../tests/fixtures/json-prompt-corpus.json";
import { fillJson, isJsonTemplate, JsonPromptError, parseJsonPrompt } from "./json-prompt";
import { templatePieces } from "./template-pieces";
import { workOutMath } from "./math-text";
import { applyVarAccessor, isListVarValue, varAccessorParts, type ResolvedValue } from "../widgets/richTokenize";
import { tidyPreviewPieces } from "../components/assembler/preview-tidy";

type Vars = Record<string, ResolvedValue>;
interface Piece { kind: "literal" | "var"; text: string }

/** The preview's own reading, without its frames and rolled tags. */
function fill(template: string, vars: Vars, indent = 0): Piece[] {
  return fillJson<Piece>(template, {
    resolve: (text, reads) => {
      const said = (raw: string): string => {
        const { base, index } = varAccessorParts(raw);
        return base in vars ? applyVarAccessor(vars[base], index) : "";
      };
      const out = templatePieces(text).map((p): Piece => {
        if (p.kind === "var") return { kind: "var", text: said(p.raw) };
        if (p.kind === "math") {
          return { kind: "var", text: workOutMath(p.expr, (q) => (q.kind === "var" ? said(q.raw) : q.raw)) ?? p.raw };
        }
        return { kind: "literal", text: p.kind === "text" ? p.text : p.raw };
      });
      return reads ? tidyPreviewPieces(out) : out;
    },
    picks: (name) => { const v = vars[name]; return isListVarValue(v) ? v.items : null; },
    plain: (text) => ({ kind: "literal", text }),
    slot: (_raw, text) => ({ kind: "var", text }),
  }, indent);
}

const text = (pieces: Piece[]): string => pieces.map((p) => p.text).join("");

interface Case { name: string; template: string; vars: Vars; output?: string; error?: { message: string; line: number } }

describe("json-prompt (shared corpus with engine/json_prompt.py)", () => {
  for (const c of corpus as Case[]) {
    it(c.name, () => {
      if (c.error) {
        let got: unknown;
        try { fill(c.template, c.vars); } catch (e) { got = e; }
        expect(got).toBeInstanceOf(JsonPromptError);
        const e = got as JsonPromptError;
        expect({ message: e.message, line: e.line }).toEqual(c.error);
        return;
      }
      expect(text(fill(c.template, c.vars))).toBe(c.output);
      // Laid out for reading, it is the same JSON.
      if (c.output) expect(JSON.parse(text(fill(c.template, c.vars, 2)))).toEqual(JSON.parse(c.output));
    });
  }

  it("keeps a variable's piece apart from the JSON around it", () => {
    const pieces = fill('{"a": "a $x"}', { x: 'red "fox"' });
    expect(pieces.find((p) => p.kind === "var")?.text).toBe('red \\"fox\\"');
  });

  it("tells a JSON template from a text one", () => {
    expect(isJsonTemplate('{"a": $n}')).toBe(true);
    expect(isJsonTemplate("a $x in {red|blue}")).toBe(false);
    expect(isJsonTemplate("{= $n + 1 }")).toBe(false);
    expect(isJsonTemplate("")).toBe(false);
    expect(() => parseJsonPrompt('{"a": 1')).toThrow(JsonPromptError);
  });
});

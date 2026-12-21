/**
 * Surface-aware frontend tokenizer for WP module values + templates.
 *
 * Mirrors the engine grammar in `engine/syntax/tokenize.py`. The two
 * regex sets are kept in lockstep — see `preview-tokens.test.ts`'s
 * parity assertions against engine fixtures.
 *
 * Surface gating per the support matrix:
 *
 *   surface       VAR  REF
 *   wildcard       no   yes
 *   combine        yes  yes  (schema v17)
 *   fixed_values   no   no
 *   derivation     yes  no
 *   assembler      yes  no
 */

export type Surface =
  | "wildcard"
  | "combine"
  | "fixed_values"
  | "derivation"
  | "assembler";

export interface PreviewToken {
  kind: "text" | "var" | "ref" | "alt" | "repeat" | "escape";
  raw: string;
  invalid?: boolean;
  varName?: string;
  /** SP2a `.K` list accessor on a var token (`$mood.0` -> index 0). */
  index?: number;
  /** Tag-axis accessor (`$outfit.SHOES` -> "SHOES"). Carried for the same
   *  reason `index` is: without it the axis segment is not part of the var
   *  token, so every consumer renders the variable and then the bare text
   *  ".SHOES" beside it. */
  axis?: string;
  refUuid?: string;
  branches?: string[];
  count?: number;
  separator?: string;
  literal?: "$" | "@";
}

const VAR_VALID_SURFACES = new Set<Surface>(["combine", "derivation", "assembler"]);
const REF_VALID_SURFACES = new Set<Surface>(["wildcard", "combine"]);

// Group 2 = optional `.K` list accessor (SP2a) so `$mood.0` is ONE var token
// (base name in m[1], index in m[2]) — mirrors engine tokenize.py +
// richTokenize.ts, so the `.K` never strands as a separate text token.
// Groups: 1=name · 2=index-first · 3=axis-after-index · 4=axis-first ·
// 5=index-after-axis. Two mirrored alternatives because the accessor order is
// free (`$v.0.AXIS` and `$v.AXIS.0` both parse) — same shape as richTokenize.
const VAR_RE =
  /\$([A-Za-z_][A-Za-z0-9_]*)(?:\.(\d+))?(?:\.([A-Za-z_][A-Za-z0-9_]*))?|\$([A-Za-z_][A-Za-z0-9_]*)(?:\.([A-Za-z_][A-Za-z0-9_]*))?(?:\.(\d+))?/y;
// Optional `:subcat[,subcat]` per-call sub-category filter — empty
// filter is equivalent to no filter, sub-categories are stripped of
// whitespace + comma-separated.
// Groups: 1=uuid, 2=optional cached display name, 3=optional subcat
// filter. Consumers below only use m[1] (uuid) — name + subcat are
// preserved verbatim in m[0] for display.
const REF_RE = /@\{([0-9a-f]{8})(?:#([^#:}@{]*))?(?::([^}]*))?\}/y;
// SP2b: accept a range count `N-M` and the `~` independent flag in the
// multi-pick prefix so the canvas preview colours `{2-4~$$sep$$…}` too.
// `count` parses the leading integer (the min) — enough for preview colouring
// + the deterministic combine resolve.
const DP_MULTI_RE = /\{(\d+(?:-\d+)?~?)\$\$([^$]*)\$\$([^}]*)\}/y;
const DP_BRACE_RE = /\{([^{}]*\|[^{}]*)\}/y;

function pushText(out: PreviewToken[], buf: string): void {
  if (buf.length > 0) {
    out.push({ kind: "text", raw: buf });
  }
}

export function tokenize(text: string, surface: Surface): PreviewToken[] {
  const out: PreviewToken[] = [];
  let i = 0;
  let textBuf = "";

  while (i < text.length) {
    const c = text[i];

    if ((c === "$" || c === "@") && text[i + 1] === c) {
      pushText(out, textBuf);
      textBuf = "";
      out.push({ kind: "escape", raw: c + c, literal: c as "$" | "@" });
      i += 2;
      continue;
    }

    if (c === "$") {
      VAR_RE.lastIndex = i;
      const m = VAR_RE.exec(text);
      if (m && m.index === i) {
        pushText(out, textBuf);
        textBuf = "";
        out.push({
          kind: "var",
          raw: m[0],
          varName: m[1],
          index: m[2] !== undefined ? Number.parseInt(m[2], 10) : undefined,
          axis: m[3],
          invalid: !VAR_VALID_SURFACES.has(surface),
        });
        i += m[0].length;
        continue;
      }
    }

    if (c === "@") {
      REF_RE.lastIndex = i;
      const m = REF_RE.exec(text);
      if (m && m.index === i) {
        pushText(out, textBuf);
        textBuf = "";
        out.push({
          kind: "ref",
          raw: m[0],
          refUuid: m[1],
          invalid: !REF_VALID_SURFACES.has(surface),
        });
        i += m[0].length;
        continue;
      }
    }

    if (c === "{") {
      DP_MULTI_RE.lastIndex = i;
      const m = DP_MULTI_RE.exec(text);
      if (m && m.index === i) {
        pushText(out, textBuf);
        textBuf = "";
        out.push({
          kind: "repeat",
          raw: m[0],
          count: Number.parseInt(m[1], 10),
          separator: m[2],
          branches: m[3].split("|"),
        });
        i += m[0].length;
        continue;
      }

      DP_BRACE_RE.lastIndex = i;
      const mb = DP_BRACE_RE.exec(text);
      if (mb && mb.index === i) {
        pushText(out, textBuf);
        textBuf = "";
        out.push({
          kind: "alt",
          raw: mb[0],
          branches: mb[1].split("|"),
        });
        i += mb[0].length;
        continue;
      }
    }

    textBuf += c;
    i += 1;
  }

  pushText(out, textBuf);
  return out;
}

/** Words for a field that writes text as it is, with no seed to roll on
 *  (Context Injector templates, a WP Toggles Pick one Value): inline
 *  `{a|b}` picks and `{N$$…}` repeats print as written there. */
export const INLINE_PICKS_NOTE = "{a|b} picks need a seed, so they print as written here. Roll them in a wildcard or WP Context instead.";

/** Whether `text` holds an inline pick or repeat (`{a|b}`, `{2$$, $$a|b}`). */
export function hasInlinePicks(text: string): boolean {
  if (!text.includes("{")) return false;
  return tokenize(text, "assembler").some((t) => t.kind === "alt" || t.kind === "repeat");
}

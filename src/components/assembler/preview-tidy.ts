/**
 * The Assembler preview's copy of the engine's comma cleanup
 * (`engine/template.py:tidy_prompt`), done across the preview's pieces so
 * each variable keeps its own colour: runs of spaces fold to one, `, ,`
 * becomes `,`, the space before a comma goes, and so do a comma with only a
 * full stop after it and commas and spaces at either end.
 *
 * A combine that read an empty variable keeps its comma in its value, so the
 * preview showed "average build, , shoulder-length" for a prompt that comes
 * out as "average build, shoulder-length".
 */
export function tidyPreviewPieces<T extends { text: string }>(pieces: T[]): T[] {
  // The characters still in, each with the piece it belongs to.
  let text = pieces.map((p) => p.text).join("");
  let owner = pieces.flatMap((p, i) => new Array<number>(p.text.length).fill(i));

  /** Cut `[from, to)` of each match, last one first so indexes hold. */
  const cut = (re: RegExp, span: (at: number, len: number) => [number, number]): boolean => {
    const hits = [...text.matchAll(re)].reverse();
    for (const m of hits) {
      const [from, to] = span(m.index, m[0].length);
      text = text.slice(0, from) + text.slice(to);
      owner = [...owner.slice(0, from), ...owner.slice(to)];
    }
    return hits.length > 0;
  };

  cut(/[ \t]{2,}/g, (at, len) => [at + 1, at + len]);
  while (cut(/,\s*,/g, (at, len) => [at + 1, at + len])) { /* until no gap is left */ }
  cut(/\s+,/g, (at, len) => [at, at + len - 1]);
  cut(/\s*,\s*(?=\.(?:\s|$))/g, (at, len) => [at, at + len]);
  cut(/^[\s,]+|[\s,]+$/g, (at, len) => [at, at + len]);

  const out = pieces.map(() => "");
  owner.forEach((p, i) => { out[p] += text.charAt(i); });
  return pieces.map((p, i) => ({ ...p, text: out[i] ?? "" }));
}

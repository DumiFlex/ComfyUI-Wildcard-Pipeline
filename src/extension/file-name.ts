/**
 * WP File Name's widget value and the bits of its grammar the editor needs.
 * The naming itself runs on the server (`engine/file_name.py`), for the run
 * and for the preview alike.
 */
import { parseWidgetJsonWithRecovery } from "../widgets/_shared";
import { templatePieces } from "./template-pieces";
import { varAccessorParts } from "../widgets/richTokenize";

export const FILE_NAME_NODE = "WP_FileName";
export const FILE_NAME_WIDGET = "wp_file_name";

export type NameSeparator = "-" | "_" | " ";

export interface FileNameConfig {
  template: string;
  /** What joins the words of one value. */
  separator: NameSeparator;
  /** The most characters one value may add. */
  max_length: number;
}

export const MIN_VALUE_LENGTH = 5;
export const MAX_VALUE_LENGTH = 200;

/** What a new node starts with (≡ `engine/file_name.py` defaults). */
export function defaultFileNameConfig(): FileNameConfig {
  return { template: "%date%/image", separator: "-", max_length: 40 };
}

export function parseFileNameConfig(raw: string): FileNameConfig {
  const base = defaultFileNameConfig();
  const got = parseWidgetJsonWithRecovery<Partial<FileNameConfig>>(raw, {}).value as Partial<FileNameConfig> | null;
  const max = got?.max_length;
  return {
    template: typeof got?.template === "string" ? got.template : base.template,
    separator: got?.separator === "_" || got?.separator === " " ? got.separator : base.separator,
    max_length: typeof max === "number" && Number.isFinite(max)
      ? Math.min(MAX_VALUE_LENGTH, Math.max(MIN_VALUE_LENGTH, Math.trunc(max)))
      : base.max_length,
  };
}

export interface NameWord {
  token: string;
  label: string;
  hint: string;
}

/** The words the node (or Save Image) fills in, for the Add menu. */
export const NAME_WORDS: readonly NameWord[] = [
  { token: "%date%", label: "Date", hint: "2026-12-22. Own order: %date:dd.MM.yyyy%" },
  { token: "%time%", label: "Time", hint: "14-03-59, when the name was made" },
  { token: "%seed%", label: "Seed", hint: "The seed the last WP Context rolled on" },
  { token: "%frame%", label: "Loop frame", hint: "1, 2, 3 … in a WP Context Loop, nothing outside one" },
  { token: "%width%x%height%", label: "Picture size", hint: "Filled in by Save Image" },
];

/** A name nothing sets gives up its tail at an underscore: `$outfit_` reads
 *  `outfit` (≡ `_split_read`). Null when the name is set, or stays unknown. */
export function underscoreRead(name: string, known: ReadonlySet<string>): string | null {
  if (known.has(name)) return null;
  for (let cut = name.lastIndexOf("_"); cut > 0; cut = name.lastIndexOf("_", cut - 1)) {
    if (known.has(name.slice(0, cut))) return name.slice(0, cut);
  }
  return null;
}

/** For the editor, which would mark `$outfit_` as unknown: what each such
 *  read really is. */
export function underscoreNotes(template: string, known: ReadonlySet<string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of templatePieces(template)) {
    if (p.kind !== "var") continue;
    const name = varAccessorParts(p.raw).base;
    const read = underscoreRead(name, known);
    if (read) out[name] = `Reads $${read}, then types “${name.slice(read.length)}”.`;
  }
  return out;
}

/** The names a run reported, one per loop frame. */
export function namesFromRun(output: unknown): string[] {
  const raw = (output as Record<string, unknown> | null | undefined)?.[FILE_NAME_WIDGET];
  return Array.isArray(raw) ? raw.filter((n): n is string => typeof n === "string") : [];
}

/**
 * The start page's four subjects and the requests each offers. Picking a
 * request fills the box, so it can be changed before it is sent.
 */
import type { HealthFinding, HealthItem } from "../api/types";
import { rememberMention } from "./chat-completions";
import type { StarterLibrary } from "./chat-starters";

export type StartId = "new" | "pack" | "why" | "tidy";

export interface StartSubject {
  value: StartId;
  label: string;
  hint: string;
  icon: string;
  asks: string[];
}

export function startSubjects(lib: StarterLibrary): StartSubject[] {
  const wildcards = lib.modules.wildcard ?? 0;
  const topic = lib.topCategory?.toLowerCase();
  return [
    {
      value: "new", label: "Write something new", hint: "Wildcards, rules or a template", icon: "pi-sparkles",
      asks: [
        "Make a wildcard of weather with tags for warm and cold",
        wildcards >= 2 ? "Which of my wildcards should rule each other out? Make the constraint" : "Make fixed values for my quality tags",
        wildcards ? "Write a template that uses my wildcards" : "Write a template for a portrait",
      ],
    },
    {
      value: "pack", label: "Build a pack", hint: "From one description", icon: "pi-box",
      asks: [
        "Build a pack for fantasy characters with outfits that match their class",
        "Build a pack for city photos at different times of day",
        ...(topic ? [`Build a pack that goes with my ${topic} items`] : []),
      ],
    },
    {
      value: "why", label: "Find out why", hint: "An option never comes up", icon: "pi-wrench",
      asks: [
        "Which of my options can never come up, and why?",
        "Why does a variable come out empty in my prompt?",
        "Two of my rules seem to clash. Which ones?",
      ],
    },
    {
      value: "tidy", label: "Tidy up", hint: "Tags, categories, duplicates", icon: "pi-sort-alt",
      asks: [
        "Sort my items into categories",
        "Which tags mean the same thing?",
        "Which of my items repeat each other?",
      ],
    },
  ];
}

const RANK = { problem: 0, warning: 1, tidy: 2 } as const;

/** The finding worth a line: the worst one the user hasn't ignored. Tidying
 *  tips stay on the Library health page. */
export function topFinding(findings: readonly HealthFinding[], ignored: ReadonlySet<string>): HealthFinding | null {
  return findings.filter((f) => f.severity !== "tidy" && !ignored.has(f.key))
    .sort((a, b) => RANK[a.severity] - RANK[b.severity])[0] ?? null;
}

/** Checks whose fix takes judgement, so the page offers the assistant. The
 *  rest have one right answer and their own button (delete, update). */
export const AI_FIXABLE = new Set([
  "missing_ref", "constraint_missing_wildcard", "constraint_stale_rule", "bundle_missing_bundle",
  "empty_bundle", "wildcard_dead", "unset_read", "unnamed", "duplicate_name", "same_options",
  "duplicate_options", "zero_weight", "shared_variable", "unread_variable", "tag_once",
]);
/** Findings one request names; more than that is a second round. */
const FIX_AT_ONCE = 12;

/** Items one finding names before the rest are counted. */
const NAME_AT_ONCE = 5;

const inLibrary = (i: HealthItem): boolean => i.kind === "module" || i.kind === "bundle";

/** The item a finding is about, with the ones it shares the finding with:
 *  for two items of one name, the model otherwise has to guess the second. */
function subject(f: HealthFinding): string {
  if (!inLibrary(f.item)) return `"${f.item.name}"`;
  const all = [f.item, ...(f.others ?? []).filter(inLibrary)];
  const named = all.slice(0, NAME_AT_ONCE).map(rememberMention);
  const rest = all.length - named.length;
  if (rest) named.push(`${rest} more`);
  const last = named.pop() ?? "";
  return named.length ? `${named.join(", ")} and ${last}` : last;
}

/** What a fix has to be, for a finding small models fix the wrong way. */
const FIX_HOW: Readonly<Record<string, string>> = {
  missing_ref: " Change the text that points at it: take the reference out, or point it at a wildcard that exists."
    + " A new wildcard with the same name would not fix it.",
  duplicate_name: " Read them first, then rename so each name says how it differs.",
};

/** The request behind Fix with AI, for one finding or a whole group. */
export function fixAsk(findings: readonly HealthFinding[], title: string): string {
  const [first] = findings;
  if (!first) return "";
  const how = FIX_HOW[first.check] ?? "";
  if (findings.length === 1) return `Fix this from Library health. ${title}: ${subject(first)}. ${first.detail}${how}`;
  const named = findings.slice(0, FIX_AT_ONCE);
  const rest = findings.length - named.length;
  return [
    `Fix these from Library health. ${title}:`,
    ...named.map((f) => `- ${subject(f)}: ${f.detail}`),
    ...(rest ? [`There are ${rest} more; start with these.`] : []),
    ...(how ? [how.trim()] : []),
  ].join("\n");
}

/** The question a finding's Ask sends; library items go in as mentions. It
 *  asks for the fix too: a plain question gets no change tools, so a small
 *  model said "I'll rename one" with nothing to rename it with. */
export function findingAsk(f: HealthFinding, title: string): string {
  return `Library health says about ${subject(f)}: ${title}. ${f.detail} What should I do about it? If the fix is clear, propose it.`;
}

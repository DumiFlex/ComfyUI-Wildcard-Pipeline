/**
 * The start page's four subjects and the requests each offers. Picking a
 * request fills the box, so it can be changed before it is sent.
 */
import type { HealthFinding } from "../api/types";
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

/** The question a finding's Ask sends; library items go in as mentions. */
export function findingAsk(f: HealthFinding, title: string): string {
  const name = f.item.kind === "module" || f.item.kind === "bundle" ? rememberMention(f.item) : `"${f.item.name}"`;
  return `Library health says about ${name}: ${title}. ${f.detail} What should I do about it?`;
}

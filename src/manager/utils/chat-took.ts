/** How long an answer took, short: "0.8 s", "12 s", "2 min 5 s". */
export function tookLabel(ms: number | undefined): string {
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return "";
  if (ms < 10_000) return `${Math.max(0.1, Math.round(ms / 100) / 10)} s`;
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  return s % 60 ? `${m} min ${s % 60} s` : `${m} min`;
}

/** Tokens, short: "980", "12.4k", "1.2M". */
export function tokensShort(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 100_000 ? 1 : 0).replace(/\.0$/, "")}k`;
  return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
}

interface Spent { prompt?: number; cached?: number; output?: number; calls?: number }

/** What an answer used, short, under the reply: "12.4k" (the icon and
 *  the tooltip say tokens, so the row fits a narrow chat on one line). */
export function spentLabel(s: Spent | undefined): string {
  const total = (s?.prompt ?? 0) + (s?.output ?? 0);
  return total > 0 ? tokensShort(total) : "";
}

/** The same, in full, for its tooltip. */
export function spentTitle(s: Spent | undefined): string {
  if (!s) return "";
  const fmt = (n: number): string => n.toLocaleString();
  const lines = [`${fmt((s.prompt ?? 0) + (s.output ?? 0))} tokens used`, `Read ${fmt(s.prompt ?? 0)} tokens`];
  if (s.cached) {
    const share = s.prompt ? Math.round((s.cached / s.prompt) * 100) : 0;
    lines.push(`  ${fmt(s.cached)} of them from the cache (${share}%)`);
  }
  lines.push(`Wrote ${fmt(s.output ?? 0)} tokens`);
  if (s.calls) lines.push(`${s.calls} model call${s.calls === 1 ? "" : "s"}`);
  return lines.join("\n");
}

/** When an answer finished: the time today, else the date too. */
export function shortTime(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === now.toDateString()
    ? time : `${d.toLocaleDateString([], { day: "2-digit", month: "2-digit" })} ${time}`;
}

export function fullTime(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString();
}

interface Timed extends Spent { thought?: number; ms?: number; gen_ms?: number; first_ms?: number }
interface Ctx {
  used: number; window: number; estimated?: boolean; about?: boolean;
  parts?: { instructions?: number; tools?: number; library?: number; messages?: number } | undefined;
}
type Tone = "accent" | "teal" | "amber" | "info";
const PARTS: Array<[keyof NonNullable<Ctx["parts"]>, string, Tone]> = [
  ["instructions", "Instructions", "accent"], ["tools", "Tools", "teal"],
  ["library", "Library summary", "amber"], ["messages", "Messages", "info"],
];

/** The kit UsageCard's numbers for an answer (or, with only `context`,
 *  the chat's context): tokens, time split into model and tools, first
 *  token, speed, and what fills the context. */
export function usageCard(spent: Timed | undefined, elapsedMs: number | undefined, context: Ctx | null | undefined) {
  const ctx = context && context.window > 0 ? {
    used: context.used, window: context.window, estimated: context.estimated, about: context.about,
    parts: PARTS.flatMap(([k, label, tone]) => {
      const n = context.parts?.[k];
      return typeof n === "number" && n > 0 ? [{ label, tokens: n, tone }] : [];
    }),
  } : null;
  const tokens = spent && (spent.prompt || spent.output) ? {
    read: spent.prompt, cached: spent.cached, written: spent.output, thinking: spent.thought, calls: spent.calls,
  } : null;
  const ms = spent?.ms;
  const total = typeof elapsedMs === "number" ? elapsedMs : undefined;
  const speed = spent?.gen_ms && spent.output ? (spent.output / spent.gen_ms) * 1000 : undefined;
  const time = total !== undefined || ms !== undefined ? {
    totalMs: total,
    modelMs: ms,
    toolsMs: total !== undefined && ms !== undefined ? Math.max(0, total - ms) : undefined,
    firstTokenMs: spent?.first_ms,
    tokensPerSecond: speed,
  } : null;
  return { context: ctx, tokens, time };
}

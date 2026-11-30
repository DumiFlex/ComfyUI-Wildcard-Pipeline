import type { AiThinking, AiThinkingInfo } from "../api/types";

/** The Thinking choices, for Settings › AI and the chat header. Each model
 * takes only some of them (`AiThinkingInfo.shown`). */
export const THINKING_OPTIONS: Array<{ value: AiThinking; label: string; short: string }> = [
  { value: "auto", label: "As the model does", short: "Auto" },
  { value: "off", label: "Off: answer straight away", short: "Off" },
  { value: "on", label: "On", short: "On" },
  { value: "minimal", label: "Minimal: barely think", short: "Minimal" },
  { value: "low", label: "Low: think a little", short: "Low" },
  { value: "medium", label: "Medium", short: "Medium" },
  { value: "high", label: "High", short: "High" },
  { value: "xhigh", label: "Extra high", short: "Extra high" },
  { value: "max", label: "Max: think the most", short: "Max" },
];

/** Without word from the server: the five every provider understands. */
const DEFAULT_SHOWN: AiThinking[] = ["auto", "off", "low", "medium", "high"];

export function isThinking(v: unknown): v is AiThinking {
  return THINKING_OPTIONS.some((o) => o.value === v);
}

function labelOf(v: string, short: boolean): string {
  const o = THINKING_OPTIONS.find((x) => x.value === v);
  return o ? (short ? o.short : o.label) : v;
}

/** The choices to offer for this model. The saved setting stays listed when
 * the model doesn't take it (another model's choice), saying what it sends. */
export function thinkingChoices(
  info: AiThinkingInfo | null, current: AiThinking, short = false,
): Array<{ value: AiThinking; label: string }> {
  const shown = info?.shown?.length ? info.shown : DEFAULT_SHOWN;
  const list = THINKING_OPTIONS.filter((o) => shown.includes(o.value))
    .map((o) => ({ value: o.value, label: short ? o.short : o.label }));
  if (!shown.includes(current)) {
    list.push({ value: current, label: `${labelOf(current, short)} (${sendsLabel(info, current)})` });
  }
  return list;
}

/** What a choice turns into for this model, in words. */
export function sendsLabel(info: AiThinkingInfo | null, choice: AiThinking): string {
  const sent = info?.sends?.[choice];
  if (!sent || sent === choice) return "as picked";
  if (sent === "auto") return "model's default";
  return `means ${labelOf(sent, true)}`;
}

/** What each choice means, under the chat picker's level strip. */
const THINKING_SAY: Record<AiThinking, { short: string; hint: string }> = {
  auto: { short: "Auto", hint: "The model decides. Quick panel answers on a local model skip thinking." },
  off: { short: "Off", hint: "Answers straight away. Fastest, and best for small edits." },
  on: { short: "On", hint: "Thinks before it answers. This model has no levels, only on or off." },
  minimal: { short: "Min", hint: "A glance before it answers." },
  low: { short: "Low", hint: "A quick think before it answers." },
  medium: { short: "Med", hint: "Thinks it through. A good default for packs." },
  high: { short: "High", hint: "Takes its time on hard asks. Slower, and uses more of the reply." },
  xhigh: { short: "XHigh", hint: "Thinks at length. For the hardest plans." },
  max: { short: "Max", hint: "Everything it has. Slowest, and a long think can cut the reply short." },
};

export interface ThinkingLevel {
  value: AiThinking;
  label: string;
  short: string;
  hint: string;
  kind: "auto" | "off" | "level";
  strength: number;
  glow: boolean;
}

/** The chat picker's level strip for this model: the same choices as
 *  `thinkingChoices`, each graded 0..1 among the levels that think, with a
 *  glow on Extra high and Max and a line on what it means. */
export function thinkingLevels(info: AiThinkingInfo | null, current: AiThinking): ThinkingLevel[] {
  const list = thinkingChoices(info, current);
  const graded = list.filter((o) => o.value !== "auto" && o.value !== "off");
  return list.map((o) => {
    const say = THINKING_SAY[o.value];
    const kind = o.value === "auto" ? "auto" : o.value === "off" ? "off" : "level";
    const i = graded.findIndex((g) => g.value === o.value);
    const strength = kind !== "level" ? 0 : graded.length > 1 ? i / (graded.length - 1) : 0.5;
    const shown = info?.shown?.length ? info.shown.includes(o.value) : true;
    return {
      value: o.value,
      label: shown ? labelOf(o.value, true) : o.label,
      short: say.short,
      hint: shown ? say.hint : `Not one of this model's levels: ${sendsLabel(info, o.value)}.`,
      kind, strength, glow: o.value === "xhigh" || o.value === "max",
    };
  });
}

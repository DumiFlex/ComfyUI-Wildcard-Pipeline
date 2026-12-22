/**
 * Ready-made derivation rules, behind the editor's Examples menu.
 *
 * Each one shows a single thing a derivation is good at, filled in with
 * plausible variables and words the user swaps for their own. They are
 * ordinary rules, so there is no schema change and nothing to migrate.
 */
import type {
  DerivationAction,
  DerivationBranch,
  DerivationCondition,
  DerivationMode,
  DerivationOp,
  DerivationRule,
} from "../api/types";

export interface DerivationExample {
  id: string;
  label: string;
  /** What the rule does, in one short line under the label. */
  about: string;
  icon: string;
  group: string;
  rule: Omit<DerivationRule, "id">;
}

function test(name: string, op: DerivationOp, value = ""): DerivationCondition {
  return { var: name, op, value };
}
function act(target: string, value: string, mode: DerivationMode = "replace"): DerivationAction {
  return { target_var: target, mode, value };
}
function when(condition: DerivationBranch["condition"], action: DerivationAction): DerivationBranch {
  return { condition, action };
}

export const DERIVATION_EXAMPLES: readonly DerivationExample[] = [
  {
    id: "follow-pick",
    label: "Add a detail that fits a pick",
    about: "Winter adds a scarf to $outfit, summer adds sunglasses",
    icon: "pi-plus-circle",
    group: "Follow a pick",
    rule: {
      branches: [
        when(test("season", "equals", "winter"), act("outfit", ", with a warm scarf", "append")),
        when(test("season", "equals", "summer"), act("outfit", ", with sunglasses", "append")),
      ],
    },
  },
  {
    id: "two-conditions",
    label: "Only when two things match",
    about: "Night and rain together add neon reflections to $lighting",
    icon: "pi-link",
    group: "Follow a pick",
    rule: {
      branches: [
        when(
          {
            match: "all",
            conditions: [test("time", "equals", "night"), test("weather", "equals", "rain")],
          },
          act("lighting", ", neon reflections on wet ground", "append"),
        ),
      ],
    },
  },
  {
    id: "fill-empty",
    label: "Fill in when nothing was picked",
    about: "A missing or empty $background becomes a plain one",
    icon: "pi-pencil",
    group: "Follow a pick",
    rule: {
      branches: [
        when(test("background", "is_unset"), act("background", "simple background")),
      ],
    },
  },
  {
    id: "negative",
    label: "Keep things out of the picture",
    about: "Indoors adds sky and trees to the negative of $place",
    icon: "pi-ban",
    group: "Follow a pick",
    rule: {
      branches: [
        when(test("place", "contains", "indoors"), act("place", "sky, trees, sun", "negative")),
      ],
    },
  },
  // `$lora_<slot>` is the switch ("true" / "false"), from a WP Toggles toggle
  // or a Boolean wired into a WP Context Injector; `$lora_<slot>_words` are the
  // LoRA's trigger words, from the Injector. Switched off, the pick stays.
  {
    id: "lora-character",
    label: "Character LoRA replaces the subject",
    about: "With $lora_character on, its trigger words become $subject",
    icon: "pi-user",
    group: "With a LoRA",
    rule: {
      branches: [when(test("lora_character", "equals", "true"), act("subject", "$lora_character_words"))],
    },
  },
  {
    id: "lora-outfit",
    label: "Outfit LoRA replaces the outfit",
    about: "With $lora_outfit on, its trigger words become $outfit",
    icon: "pi-shopping-bag",
    group: "With a LoRA",
    rule: {
      branches: [when(test("lora_outfit", "equals", "true"), act("outfit", "$lora_outfit_words"))],
    },
  },
  {
    id: "lora-style",
    label: "Style LoRA adds to the style",
    about: "With $lora_style on, its trigger words go after $style",
    icon: "pi-palette",
    group: "With a LoRA",
    rule: {
      branches: [when(test("lora_style", "equals", "true"), act("style", ", $lora_style_words", "append"))],
    },
  },
  {
    id: "lora-by-model",
    label: "LoRA by model",
    about: "Sets $loras for the loaded checkpoint",
    icon: "pi-microchip",
    group: "With WP Model Info",
    rule: {
      branches: ["pony", "illustrious"].map((variant) =>
        when(
          test("model_variant", "equals", variant),
          act("loras", `<lora:my_${variant}_lora:0.8>`),
        )),
      else: { action: act("loras", "") },
    },
  },
  {
    id: "quality-by-model",
    label: "Quality words by model",
    about: "Sets $quality to the words each checkpoint knows",
    icon: "pi-star",
    group: "With WP Model Info",
    rule: {
      branches: [
        when(test("model_variant", "equals", "pony"), act("quality", "score_9, score_8_up, score_7_up")),
        when(test("model_variant", "equals", "illustrious"), act("quality", "masterpiece, best quality, absurdres")),
      ],
      else: { action: act("quality", "highly detailed, sharp focus") },
    },
  },
  {
    id: "count-frames",
    label: "Count the frames",
    about: "$count is 1 on the first frame, then 2, 3, 4",
    icon: "pi-replay",
    group: "With WP Context Loop",
    rule: {
      branches: [
        when(test("count", "exists"), { ...act("count", "{= $count + 1}"), keep: true }),
      ],
      else: { action: { ...act("count", "1"), keep: true } },
    },
  },
];

/** A fresh copy of an example's rule under `ruleId`, safe to edit. */
export function exampleRule(example: DerivationExample, ruleId: string): DerivationRule {
  return { id: ruleId, ...structuredClone(example.rule) };
}

<script setup lang="ts">
/**
 * Cleaner widget — pick intensity, toggle individual rules, edit the
 * blocklist. No preset persistence: the 3 built-in intensities live
 * in code; per-node manual toggles + blocklist entries are persisted
 * via the widget JSON.
 *
 * Send-to-negative: the rule list has a second "neg" column (the node's
 * optional `negative` input is cleaned by it), plus a neg-only "drop
 * negative tags also in prompt" row.
 *
 * Tokens: uses canonical `--wp-*` theme variables from
 * src/components/shared/theme.css (and SPA's tokens.css which
 * overrides the same names with the SPA palette).
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import Checkbox from "@/kit/Checkbox.vue";
import WpSegmented, { type SegmentedOption } from "@/kit/WpSegmented.vue";
import {
  INTENSITY_TO_NEG_RULES,
  INTENSITY_TO_RULES,
  computeEffectiveNegativeRules,
  computeEffectiveRules,
  isPristine,
} from "./intensity";
import type {
  CleanerNodeConfig,
  CleanerTrace,
  Intensity,
  Mode,
  NegativeRunReport,
  RuleId,
  RunReport,
} from "./types";
import { vToggleRow } from "@/kit/toggle-row";

const props = withDefaults(defineProps<{
  modelValue: CleanerNodeConfig;
  lastRunReport: RunReport | null;
  wordCount: number;
  charCount: number;
  /** Litegraph mode — 0=ALWAYS, 2=NEVER (mute), 4=BYPASS. Drives the
   *  dim overlay so muted/bypassed state matches litegraph's native
   *  title/border dim. */
  nodeMode?: number;
  /** Last run's negative report; null when the run had no negative. */
  negativeReport?: NegativeRunReport | null;
  /** Word count of the cleaned negative; null when there was none. */
  negativeWordCount?: number | null;
  /** The node's `blocklist` text input is wired: its entries join the list. */
  blocklistWired?: boolean;
  /** The last run's trace: how many rules changed the prompt. */
  lastRunTrace?: CleanerTrace | null;
}>(), { nodeMode: 0, negativeReport: null, negativeWordCount: null, blocklistWired: false, lastRunTrace: null });

/** The blocklist turns itself on when it has entries; a wired input counts. */
const blocklistFilled = computed(() =>
  props.modelValue.blocklist.entries.length > 0 || props.blocklistWired);

const isSkipped = computed(() => props.nodeMode === 2 || props.nodeMode === 4);

const emit = defineEmits<{
  "update:modelValue": [next: CleanerNodeConfig];
  "open-blocklist": [];
  "open-last-run": [];
}>();

const ALL_RULES: {
  id: RuleId;
  label: string;
  statKey: string;
  tooltip: string;
  /** Rules that only operate on comma-split tags. When the widget is
   *  in text mode these are visually disabled — clicking is a no-op
   *  and the row dims. */
  tagsOnly?: boolean;
}[] = [
  {
    id: "whitespace",
    label: "whitespace",
    statKey: "fixed",
    tooltip: "Collapse runs of spaces, trim outer whitespace, collapse double commas and empty slots ('a, , b'), drop the space before a comma, drop leading/trailing commas, normalize comma-space.",
  },
  {
    id: "punctuation",
    label: "punctuation",
    statKey: "stripped",
    tooltip: "Drop tags that are only punctuation (e.g. lone '.'). Strip leading/trailing punctuation from each tag (tags mode) or from the whole string (text mode, keeping a closing . ! ?). Emoticon tags like :3 and -_- stay.",
  },
  {
    id: "empty_groups",
    label: "empty groups",
    statKey: "removed",
    tooltip: "Remove brackets with nothing inside: (), [], ( , ) and (:1.2), e.g. a weighted ref that resolved to nothing. Escaped \\( \\) and unbalanced brackets are left alone.",
  },
  {
    id: "merge_weights",
    label: "merge weights",
    statKey: "merged",
    tooltip: "Fold nested weights into one group the way ComfyUI multiplies them: ((a:1.1):1.2) → (a:1.32), ((a)) → (a:1.21). A weight of 1 is unwrapped: (a:1.0) → a. Rounded to 2 decimals.",
  },
  {
    id: "lora_spacing",
    label: "LoRA spacing",
    statKey: "tidied",
    tooltip: "Tidy <lora:…> tags: < lora : x : 0.8 > → <lora:x:0.8>, and give a tag touching a word a space (girl<lora:x:1> → girl <lora:x:1>). Spaces inside a file name stay.",
  },
  {
    id: "dedupe_exact",
    label: "tag dedupe",
    statKey: "dropped",
    tooltip: "Drop later occurrences of an identical tag (case-insensitive, leftmost wins). BREAK and AND are kept. Tags mode only.",
    tagsOnly: true,
  },
  {
    id: "fuzzy_dedupe",
    label: "fuzzy dedupe",
    statKey: "dropped",
    tooltip: "Drop near-duplicate tags: the same words up to plurals and a leading a/an/the ('a knight' / 'knight' / 'knights'), or ≥90% alike letter by letter ('detailed backround'). Weight variants count too. Tags mode only.",
    tagsOnly: true,
  },
  {
    id: "blocklist",
    label: "blocklist",
    statKey: "dropped",
    tooltip: "Drop tags containing any blocklist entry (word-boundary, case-insensitive). Click the Blocklist… button below to edit entries + switch list/regex mode.",
  },
];

const MODE_TOOLTIPS = {
  tags: "Tags mode: split input on commas. Most rules operate on each tag.",
  text: "Text mode: treat the whole prompt as prose. Tag-only rules (dedupe, fuzzy) no-op.",
};

const INTENSITY_TOOLTIPS = {
  gentle: "Gentle: whitespace cleanup only.",
  balanced: "Balanced: empty groups + LoRA spacing + whitespace + punctuation + exact tag dedupe.",
  aggressive: "Aggressive: balanced plus merge weights and fuzzy dedupe.",
};

const INTENSITY_OPTIONS: SegmentedOption<Intensity>[] = (["gentle", "balanced", "aggressive"] as const)
  .map((lvl) => ({ value: lvl, label: lvl, hint: INTENSITY_TOOLTIPS[lvl] }));
const MODE_OPTIONS: SegmentedOption<Mode>[] = (["tags", "text"] as const)
  .map((m) => ({ value: m, label: m, hint: MODE_TOOLTIPS[m] }));

const effective = computed(() => new Set(computeEffectiveRules(props.modelValue, props.blocklistWired)));
const effectiveNeg = computed(() => new Set(computeEffectiveNegativeRules(props.modelValue)));
const pristine = computed(() => isPristine(props.modelValue));

/** Drop any override entry whose value matches the new intensity's
 *  default. Without this pruning, switching balanced → aggressive
 *  leaves stale overrides that contradict the user's intent
 *  (fuzzy_dedupe: true is meaningful under balanced, redundant under
 *  aggressive — and pristine + isOverridden read it as "modified"). */
function pruneStaleOverrides(
  overrides: Partial<Record<RuleId, boolean>>,
  intensity: Intensity,
): Partial<Record<RuleId, boolean>> {
  const defaults = new Set(INTENSITY_TO_RULES[intensity]);
  const hasEntries = blocklistFilled.value;
  const next: Partial<Record<RuleId, boolean>> = {};
  for (const [rid, on] of Object.entries(overrides) as [RuleId, boolean][]) {
    const baseline = defaults.has(rid) || (rid === "blocklist" && hasEntries);
    if (on !== baseline) next[rid] = on;
  }
  return next;
}

function patch(next: Partial<CleanerNodeConfig>): void {
  emit("update:modelValue", { ...props.modelValue, ...next });
}

/** The config with `negative_rules_override` set to `overrides`, or the key
 *  dropped when nothing diverges (so an untouched column stays absent). */
function withNegOverrides(
  base: CleanerNodeConfig,
  overrides: Partial<Record<RuleId, boolean>>,
): CleanerNodeConfig {
  const next = { ...base };
  if (Object.keys(overrides).length > 0) next.negative_rules_override = overrides;
  else delete next.negative_rules_override;
  return next;
}

/** Neg-column twin of {@link pruneStaleOverrides} (no blocklist baseline). */
function pruneStaleNegOverrides(
  overrides: Partial<Record<RuleId, boolean>>,
  intensity: Intensity,
): Partial<Record<RuleId, boolean>> {
  const defaults = new Set(INTENSITY_TO_NEG_RULES[intensity]);
  const next: Partial<Record<RuleId, boolean>> = {};
  for (const [rid, on] of Object.entries(overrides) as [RuleId, boolean][]) {
    if (on !== defaults.has(rid)) next[rid] = on;
  }
  return next;
}

function setIntensity(intensity: Intensity): void {
  // A preset sets both columns: overrides that now match its default drop.
  const base: CleanerNodeConfig = {
    ...props.modelValue,
    intensity,
    rules_override: pruneStaleOverrides(props.modelValue.rules_override, intensity),
  };
  emit("update:modelValue", withNegOverrides(
    base,
    pruneStaleNegOverrides(props.modelValue.negative_rules_override ?? {}, intensity),
  ));
}
function setMode(mode: Mode): void { patch({ mode }); }

/** Baseline = what the effective state would be if the override entry
 *  for this rule didn't exist. Includes blocklist auto-enable (entries
 *  non-empty). Used by toggleRule + isOverridden so the pip + click
 *  semantics stay honest for rules with multiple "default" sources. */
function ruleBaseline(rid: RuleId): boolean {
  if (INTENSITY_TO_RULES[props.modelValue.intensity].includes(rid)) return true;
  if (rid === "blocklist" && blocklistFilled.value) {
    return true;
  }
  return false;
}

function isRuleDisabled(rid: RuleId): boolean {
  const meta = ALL_RULES.find((r) => r.id === rid);
  return !!meta?.tagsOnly && props.modelValue.mode === "text";
}

function toggleRule(rid: RuleId): void {
  if (isRuleDisabled(rid)) return;
  const currentlyOn = effective.value.has(rid);
  const overrides = { ...props.modelValue.rules_override };
  const baseline = ruleBaseline(rid);
  const nextOn = !currentlyOn;
  // If the desired state matches baseline, drop the override (no-op
  // entry would pollute pristine). Otherwise persist explicit override.
  if (nextOn === baseline) {
    delete overrides[rid];
  } else {
    overrides[rid] = nextOn;
  }
  patch({ rules_override: overrides });
}

function negBaseline(rid: RuleId): boolean {
  return INTENSITY_TO_NEG_RULES[props.modelValue.intensity].includes(rid);
}

function toggleNegRule(rid: RuleId): void {
  if (isRuleDisabled(rid)) return;
  const nextOn = !effectiveNeg.value.has(rid);
  const overrides = { ...(props.modelValue.negative_rules_override ?? {}) };
  if (nextOn === negBaseline(rid)) delete overrides[rid];
  else overrides[rid] = nextOn;
  emit("update:modelValue", withNegOverrides(props.modelValue, overrides));
}

function isNegOverridden(rid: RuleId): boolean {
  const v = props.modelValue.negative_rules_override?.[rid];
  return v !== undefined && v !== negBaseline(rid);
}

function toggleDropOverlap(): void {
  const next = { ...props.modelValue };
  if (props.modelValue.drop_prompt_overlap) delete next.drop_prompt_overlap;
  else next.drop_prompt_overlap = true;
  emit("update:modelValue", next);
}

function droppedCount(report: RunReport | null | undefined, rids: RuleId[]): number {
  let n = 0;
  for (const rid of rids) {
    const v = (report?.[rid] as Record<string, unknown> | undefined)?.dropped;
    if (Array.isArray(v)) n += v.length;
    else if (typeof v === "number") n += v;
  }
  return n;
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** "last run" lines, shown after every run; the strip opens the Last run
 *  window. */
const promptRunLine = computed(() => {
  const parts = [plural(droppedCount(props.lastRunReport, ["dedupe_exact", "fuzzy_dedupe"]), "duplicate")];
  const blocked = droppedCount(props.lastRunReport, ["blocklist"]);
  if (blocked > 0) parts.push(`${blocked} blocklisted`);
  const steps = props.lastRunTrace?.steps;
  const head = steps
    ? `${plural(steps.filter((s) => s.text !== undefined).length, "rule")} changed it · `
    : "";
  return `prompt: ${head}${parts.join(", ")}`;
});
const negativeRunLine = computed(() => {
  const r = props.negativeReport;
  if (!r) return "";
  const parts = [plural(droppedCount(r, ["dedupe_exact", "fuzzy_dedupe"]), "duplicate")];
  const blocked = droppedCount(r, ["blocklist"]);
  if (blocked > 0) parts[0] += `, ${blocked} blocklisted`;
  return `negative: ${parts.join(" · ")}`;
});
/** Tags the negative shares with the prompt: shown apart from the red
 *  negative line, in amber while they are still in both (the model is told
 *  to draw them and not draw them), plain once the toggle dropped them. */
const negativeOverlap = computed(() => {
  const overlap = props.negativeReport?.prompt_overlap;
  if (!overlap || overlap.tags.length === 0) return null;
  const quoted = overlap.tags.map((t) => `"${t}"`).join(", ");
  return {
    text: `${plural(overlap.tags.length, "tag")} also in prompt${overlap.dropped ? " (dropped)" : ""}: ${quoted}`,
    dropped: overlap.dropped,
  };
});

function ruleStat(rid: RuleId): string {
  const stats = props.lastRunReport?.[rid];
  if (!stats) return "—";
  const meta = ALL_RULES.find((r) => r.id === rid);
  const key = meta?.statKey ?? "";
  const value = (stats as Record<string, unknown>)[key];
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return String(value.length);
  return "—";
}

function isOverridden(rid: RuleId): boolean {
  const overrides = props.modelValue.rules_override;
  if (!(rid in overrides)) return false;
  const overrideValue = overrides[rid];
  if (overrideValue === undefined) return false;
  return overrideValue !== ruleBaseline(rid);
}
</script>

<template>
  <div :class="['wp-cleaner', { 'wp-cleaner--skipped': isSkipped }]">
    <header data-wp-part="mode" data-wp-part-label="Mode and counts" class="wp-cleaner__head">
      <WpSegmented
        :model-value="modelValue.mode"
        :options="MODE_OPTIONS"
        size="sm"
        aria-label="Cleaning mode"
        test-prefix="cleaner-mode"
        @update:model-value="setMode"
      />
      <span
        class="wp-cleaner__counter"
        :title="`${wordCount} words · ${charCount} characters in the cleaned output`"
      >{{ wordCount }}w · {{ charCount }}c<template v-if="negativeWordCount != null"> · <span
        class="wp-cleaner__counter-neg"
        data-test="cleaner-neg-count"
        :title="`${negativeWordCount} words in the cleaned negative`"
      >negative {{ negativeWordCount }}</span></template></span>
    </header>

    <section data-wp-part="intensity" data-wp-part-label="Intensity" class="wp-cleaner__section">
      <div class="wp-cleaner__section-head">
        <span class="wp-cleaner__section-label">INTENSITY</span>
        <span
          :class="['wp-cleaner__badge', { 'is-hidden': pristine }]"
          data-test="cleaner-custom-badge"
          title="One or more rules differ from the selected intensity's defaults. Pick an intensity to drop the changes that match it."
        >CUSTOM</span>
      </div>
      <WpSegmented
        block
        :model-value="modelValue.intensity"
        :options="INTENSITY_OPTIONS"
        size="sm"
        aria-label="Intensity"
        test-prefix="cleaner-intensity"
        @update:model-value="setIntensity"
      />
    </section>

    <section data-wp-part="rules" data-wp-part-label="All rules" data-wp-part-section="Rules" class="wp-cleaner__section">
      <div class="wp-cleaner__rules-head">
        <span class="wp-cleaner__section-label">RULES</span>
        <span class="wp-cleaner__col-label">prompt</span>
        <span class="wp-cleaner__col-label wp-cleaner__col-label--neg">neg</span>
      </div>
      <div class="wp-cleaner__rules">
        <div :data-wp-part="`rule:${rule.id}`" :data-wp-part-label="rule.label" data-wp-part-section="Rules" v-for="rule in ALL_RULES" :key="rule.id" class="wp-cleaner__rule-row">
          <div
            :class="['wp-cleaner__rule', {
              'is-on': effective.has(rule.id) && !isRuleDisabled(rule.id),
              'is-disabled': isRuleDisabled(rule.id),
            }]"
            :title="isRuleDisabled(rule.id) ? `${rule.tooltip} (disabled in text mode)` : rule.tooltip"
          >
            <Checkbox
              size="sm"
              :data-test="`cleaner-rule-${rule.id}`"
              :class="{
                'is-on': effective.has(rule.id) && !isRuleDisabled(rule.id),
                'is-overridden': isOverridden(rule.id) && !isRuleDisabled(rule.id),
              }"
              :aria-label="rule.label"
              :model-value="effective.has(rule.id)"
              :disabled="isRuleDisabled(rule.id)"
              @update:model-value="toggleRule(rule.id)"
            />
            <!-- The label toggles too; the checkbox is the keyboard stop. -->
            <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
            <span class="wp-cleaner__rule-label" @click="!isRuleDisabled(rule.id) && toggleRule(rule.id)">
              {{ rule.label }}
              <span
                v-if="isOverridden(rule.id)"
                class="wp-cleaner__rule-pip"
                aria-label="modified"
              />
            </span>
            <span
              v-if="effective.has(rule.id)"
              :data-test="`cleaner-rule-${rule.id}-stat`"
              class="wp-cleaner__rule-stat"
            >{{ ruleStat(rule.id) }}</span>
          </div>
          <Checkbox
            size="sm"
            :data-test="`cleaner-neg-rule-${rule.id}`"
            :class="['wp-cleaner__neg-toggle', {
              'is-on': effectiveNeg.has(rule.id) && !isRuleDisabled(rule.id),
              'is-overridden': isNegOverridden(rule.id) && !isRuleDisabled(rule.id),
            }]"
            :title="`${rule.label} on the negative${isRuleDisabled(rule.id) ? ' (disabled in text mode)' : ''}`"
            :aria-label="`${rule.label} on the negative`"
            :model-value="effectiveNeg.has(rule.id)"
            :disabled="isRuleDisabled(rule.id)"
            @update:model-value="toggleNegRule(rule.id)"
          />
        </div>
        <div v-toggle-row class="wp-cleaner__rule-row wp-cleaner__rule-row--overlap">
          <span
            class="wp-cleaner__rule wp-cleaner__rule--static"
            title="Drop negative tags the cleaned prompt also contains (it would be told to draw them and not draw them). Negative only."
          >
            <span class="wp-cleaner__rule-dash" aria-hidden="true">–</span>
            <span class="wp-cleaner__rule-label">drop negative tags also in prompt</span>
          </span>
          <Checkbox
            size="sm"
            data-test="cleaner-drop-overlap"
            :class="['wp-cleaner__neg-toggle', { 'is-on': !!modelValue.drop_prompt_overlap }]"
            title="Drop negative tags also in the prompt"
            aria-label="drop negative tags also in the prompt"
            :model-value="!!modelValue.drop_prompt_overlap"
            @update:model-value="toggleDropOverlap"
          />
        </div>
      </div>
    </section>

    <div v-if="lastRunReport" data-wp-part="last-run" data-wp-part-label="Last run" class="wp-cleaner__lastrun-wrap">
      <Button
        size="sm"
        block
        class="wp-cleaner__lastrun"
        data-test="cleaner-last-run"
        hint="Open the last run: before and after, what each rule changed and why"
        @click="emit('open-last-run')"
      >
        <span class="wp-cleaner__lastrun-body">
          <span class="wp-cleaner__section-label">LAST RUN</span>
          <span class="wp-cleaner__lastrun-line">{{ promptRunLine }}</span>
          <span v-if="negativeReport" class="wp-cleaner__lastrun-line wp-cleaner__lastrun-line--neg" data-test="cleaner-last-run-neg">{{ negativeRunLine }}</span>
          <span
            v-if="negativeOverlap"
            class="wp-cleaner__lastrun-line"
            :class="negativeOverlap.dropped ? 'wp-cleaner__lastrun-line--dropped' : 'wp-cleaner__lastrun-line--overlap'"
            data-test="cleaner-last-run-overlap"
          >{{ negativeOverlap.dropped ? "" : "⚠ " }}{{ negativeOverlap.text }}</span>
        </span>
        <i class="pi pi-chevron-right wp-cleaner__blocklist-chev" aria-hidden="true" />
      </Button>
    </div>

    <div data-wp-part="blocklist" data-wp-part-label="Blocklist button" class="wp-cleaner__blocklist" data-wp-socket="blocklist">
      <Button
        size="sm"
        block
        icon="pi-ban"
        data-test="cleaner-blocklist-btn"
        hint="Edit the blocklist (drops tags containing these entries). Supports plain list mode (comma- or newline-separated) or regex mode (one regex per line)."
        @click="emit('open-blocklist')"
      >
        Blocklist…
        <span class="wp-cleaner__blocklist-fill" />
        <span class="wp-cleaner__blocklist-meta" :class="{ 'has-entries': blocklistFilled }">
          {{ modelValue.blocklist.entries.length }} entries<template v-if="blocklistWired"> + input</template> · {{ modelValue.blocklist.kind }}
        </span>
        <i class="pi pi-chevron-right wp-cleaner__blocklist-chev" aria-hidden="true" />
      </Button>
    </div>
  </div>
</template>

<style scoped>
/* Tokens (`--wp-*`) resolve from the globally-loaded theme.css `:root`
   (plus the SPA's tokens.css); SFCs never @import it (see its header).
   Every var below
   carries a fallback chain for the cleaner-loaded-first edge case. */

/* Flat layout — sits directly against the litegraph node body like
   WP_ContextLoop, no outer card. Vertical rhythm comes from a flex
   column + gap (matching .wp-loop) instead of per-section padding +
   a bordered header bar. */
.wp-cleaner {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--wp-text);
  font: 12px var(--wp-font-sans, sans-serif);
  padding: 4px 0;
}
/* Match litegraph's native dim on muted (mode=2) + bypassed (mode=4) —
   parity with WP_Context / WP_Debug / WP_Injector widgets. */
.wp-cleaner--skipped { opacity: 0.45; }

.wp-cleaner__head {
  display: flex; justify-content: space-between; align-items: center;
}
.wp-cleaner__counter {
  font: 10px var(--wp-font-sans, sans-serif);
  color: var(--wp-text-dim, var(--wp-text3));
  font-variant-numeric: tabular-nums;
}

.wp-cleaner__section { display: flex; flex-direction: column; gap: 4px; }
.wp-cleaner__section-head {
  display: flex; justify-content: space-between; align-items: center;
}
.wp-cleaner__section-label {
  font: 600 9px var(--wp-font-sans, sans-serif);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wp-text-dim, var(--wp-text-muted, var(--wp-text2)));
}

.wp-cleaner__badge {
  font: 600 9px var(--wp-font-sans, sans-serif);
  letter-spacing: 0.08em;
  padding: 1px 6px;
  background: var(--wp-amber-bg, var(--wp-warn-bg, rgba(251, 191, 36, 0.16)));
  color: var(--wp-amber, var(--wp-warn));
  border: 1px solid color-mix(in srgb, var(--wp-amber, var(--wp-warn)) 40%, transparent);
  border-radius: var(--wp-radius-sm, 4px);
}
/* Reserve vertical space whether the badge is visible or not so the
 * widget host doesn't trigger an autosize bounce on intensity edits. */
.wp-cleaner__badge.is-hidden {
  visibility: hidden;
}

/* Segmented control rendered as a flat chip row (matching
   .wp-loop__chips) — no wrapping bordered box. Each chip carries its
   own border so the group reads as three buttons against the node
   body rather than a nested panel. */

.wp-cleaner__rules { display: grid; gap: 2px; }
/* Two columns: the prompt rule button, then the neg-column toggle. */
.wp-cleaner__rules-head,
.wp-cleaner__rule-row {
  display: grid;
  grid-template-columns: 1fr 30px;
  align-items: center;
  gap: 4px;
}
.wp-cleaner__rules-head { grid-template-columns: 1fr auto 30px; }
.wp-cleaner__col-label {
  font: 600 9px var(--wp-font-sans, sans-serif);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wp-text-dim, var(--wp-text3));
  text-align: center;
}
.wp-cleaner__col-label--neg { color: var(--wp-danger); }
/* The on/off boxes are Checkbox (`sm`, the canvas rows' box); the negative
 * column wears the danger colour, and an amber ring marks a rule changed
 * from the intensity preset. */
.wp-check.wp-cleaner__neg-toggle { justify-self: center; --check-on: var(--wp-danger); }
.wp-check.is-overridden {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--wp-amber, var(--wp-warn)) 70%, transparent);
}
.wp-cleaner__rule-row--overlap {
  border-top: 1px solid var(--wp-border-soft, var(--wp-border));
  padding-top: 2px;
  margin-top: 2px;
}
.wp-cleaner__rule-dash {
  width: 12px;
  text-align: center;
  color: var(--wp-text-dim, var(--wp-text3));
}
.wp-cleaner__counter-neg { color: var(--wp-danger); }
.wp-cleaner__lastrun-wrap { display: flex; }
/* The strip is a kit Button that grows to its lines. */
.wp-btn.wp-cleaner__lastrun {
  height: auto;
  min-height: var(--wp-control-h-sm, 24px);
  padding: 6px 8px;
  justify-content: space-between;
  text-align: left;
}
.wp-btn.wp-cleaner__lastrun :deep(.wp-btn__label) {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}
.wp-cleaner__lastrun-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  font: 10px/1.5 var(--wp-font-mono, monospace);
  color: var(--wp-text-muted, var(--wp-text2));
  white-space: normal;
}
.wp-cleaner__lastrun-line { word-break: break-word; }
.wp-cleaner__lastrun-line--neg { color: var(--wp-danger); }
.wp-cleaner__lastrun-line--overlap { color: var(--wp-amber); }
.wp-cleaner__lastrun-line--dropped { color: var(--wp-text-muted); }
.wp-cleaner__rule {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 8px;
  min-height: 20px;
  padding: 0 4px;
  font: 10px var(--wp-font-sans, sans-serif);
  color: var(--wp-text-muted, var(--wp-text2));
  border-radius: min(3px, var(--wp-radius-cap, 999px));
}
.wp-cleaner__rule:not(.wp-cleaner__rule--static):hover:not(.is-disabled) { background: var(--wp-row-hover, var(--wp-bg2)); color: var(--wp-text); }
.wp-cleaner__rule.is-disabled { opacity: 0.4; }
.wp-cleaner__rule.is-on { color: var(--wp-text); }
.wp-cleaner__rule:not(.wp-cleaner__rule--static) .wp-cleaner__rule-label { cursor: pointer; }
.wp-cleaner__rule.is-disabled .wp-cleaner__rule-label { cursor: not-allowed; }
.wp-cleaner__rule-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.wp-cleaner__rule-pip {
  display: inline-block;
  width: 5px;
  height: 5px;
  background: var(--wp-amber, var(--wp-warn));
  border-radius: 50%;
  flex: 0 0 auto;
}
.wp-cleaner__rule-stat {
  font-size: 10px;
  color: var(--wp-text-dim, var(--wp-text3));
  font-variant-numeric: tabular-nums;
}

/* Full-width dashed affordance — mirrors the Injector "add row"
   button's family (dashed border, accent-tinted hover). No section
   padding wrapper now that the root is a flat flex column. */
.wp-cleaner__blocklist { display: flex; }
.wp-cleaner__blocklist-fill { flex: 1; }
/* The kit label is trimmed to cap height, so a baseline icon rides ~3 px
   high; middle puts it on the button's centre line. */
.wp-cleaner__blocklist-chev { color: var(--wp-text-dim, var(--wp-text3)); vertical-align: middle; }
.wp-cleaner__blocklist-meta {
  font-size: 10px;
  color: var(--wp-text-dim, var(--wp-text3));
}
.wp-cleaner__blocklist-meta.has-entries { color: var(--wp-accent-text, var(--wp-accent)); }
</style>

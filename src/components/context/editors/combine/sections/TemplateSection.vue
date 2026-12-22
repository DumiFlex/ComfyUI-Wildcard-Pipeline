<script setup lang="ts">
/**
 * Combine TemplateSection — textarea bound to instance.template_override
 * (falling back to payload.template), detected $vars pills, multi-token
 * preview using shared preview-tokens, "stored as $name" line, and
 * per-section reset button when override active.
 *
 * Token rendering is surface-aware ("combine"): VAR + REF + alt + repeat +
 * escape resolve as valid. A `@{uuid}` ref picks from that wildcard at run
 * time like a wildcard option's ref (schema v17), so the template and the
 * negative both get the `@` autocomplete, chips and sub-category picker.
 */
import { computed, defineAsyncComponent } from "vue";
import type { ModuleEntry } from "../../../../../widgets/_shared";
import { patchInstance } from "../../instance/patch";
import { varColorClass } from "../../../../shared/var-color";
import { tokenize, type PreviewToken } from "../../_shared/preview-tokens";
import { applyVarAccessor, type ResolvedValue } from "../../../../../widgets/richTokenize";

// Async-import the rich-text editor so the chunk is split into its own
// asset and only pulled in when the combine instance modal opens. Bundle
// budget is tight — eager import pushes total over.
import type { VarProducerLike } from "../../../../../manager/components/RefChip.vue";
import type { RefPickerData } from "../../../../../extension/context-pools";
import Button from "@/kit/Button.vue";
/** `@Name` for a ref in the static preview (no rng here: the run picks). */
function refLabel(uuid: string | undefined, raw: string): string {
  const name = uuid ? props.refData?.uuidToName?.get(uuid) : undefined;
  return name ? `@${name}` : raw;
}

const RichTextInput = defineAsyncComponent(
  () => import("../../../../../manager/components/RichTextInput.vue"),
);
const NegativeField = defineAsyncComponent(
  () => import("../../../../../manager/components/NegativeField.vue"),
);

const props = withDefaults(
  defineProps<{
    module: ModuleEntry;
    /** Vars produced upstream of this Context node — surfaced in the
     *  insert-var dropdown so users don't have to remember names. */
    upstreamVars?: string[];
    /** `$var` → its producing module + node, so the `$` autocomplete can
     *  attribute each name instead of listing it bare. */
    upstreamProducers?: Record<string, VarProducerLike>;
    /** Resolved upstream `$name → value` map. Drives the live-preview
     *  pane below the syntax preview: when set, the template renders
     *  with `$var` substitutions visible at edit time so users see the
     *  same string the assembler will read. Empty map = preview pane
     *  hidden (nothing to substitute). */
    upstreamResolved?: Record<string, ResolvedValue>;
    /** Vars produced by other modules in the SAME Context node. */
    siblingVars?: string[];
    /** Library wildcard uuids for the `@` autocomplete. */
    refSuggestions?: string[];
    /** Per-wildcard maps for the ref chips + step-2 sub-category picker. */
    refData?: RefPickerData | undefined;
  }>(),
  {
    upstreamVars: () => [], upstreamResolved: () => ({}), siblingVars: () => [],
    refSuggestions: () => [], refData: undefined,
  },
);
const emit = defineEmits<{ "update": [patch: Partial<ModuleEntry>] }>();

/** Combined upstream + sibling vars, deduped, alpha-sorted. Drives
 *  both the validity-coloring on detected pills and the
 *  RichTextInput's `$`-trigger autocomplete suggestion list. */
/** A Map because the row builder does one `get` per suggestion. */
const varProducerMap = computed<Map<string, VarProducerLike>>(
  () => new Map(Object.entries(props.upstreamProducers ?? {})),
);

const availableVars = computed<string[]>(() => {
  const set = new Set<string>();
  for (const n of props.upstreamVars) if (n) set.add(n);
  for (const n of props.siblingVars) if (n) set.add(n);
  return [...set].sort();
});

const payload = computed(() => (props.module.payload ?? {}) as {
  template?: string;
  output_var?: string;
  negative?: string;
});
const instance = computed(() => props.module.instance ?? {});
const libraryTemplate = computed(() => payload.value.template ?? "");
const outputVar = computed(() =>
  (payload.value.output_var ?? "").replace(/^\$+/, ""),
);

// Source of truth: instance override wins, falls back to library default.
const templateValue = computed(() =>
  instance.value.template_override ?? libraryTemplate.value,
);

// `--mod` highlight + per-section reset visibility — "diverges from
// library default" is the only signal. Empty override field is treated
// as "no override" (collapsed); only a non-null string that differs
// from library counts.
const templateOverridden = computed(() => {
  const ov = instance.value.template_override;
  return ov !== undefined && ov !== null && ov !== libraryTemplate.value;
});

// The combine's negative follows its template: the instance can override it
// (`negative_override`, "" clears it), else the library's `negative` applies.
const libraryNegative = computed(() => payload.value.negative ?? "");
const negativeValue = computed(() => {
  const ov = instance.value.negative_override;
  return typeof ov === "string" ? ov : libraryNegative.value;
});
const negativeOverridden = computed(() => {
  const ov = instance.value.negative_override;
  return typeof ov === "string" && ov.trim() !== libraryNegative.value.trim();
});

// Tokenize once with surface="combine". Frontend tokenizer mirrors
// engine grammar — invalid REF tokens get `invalid: true` flag, which
// renders with the error class.
const previewTokens = computed<PreviewToken[]>(() =>
  tokenize(templateValue.value, "combine"),
);

// Live-preview tokens — same token stream, but valid VAR tokens get
// substituted with their resolved value from the upstream map. Drives
// a second preview pane shown below the syntax preview when at least
// one VAR resolves. Mirrors engine semantics: unknown $var renders as
// literal `$name`, escapes resolve to literal `$` / `@`, alternations
// stay raw (would need RNG to resolve — out of scope for static
// preview). The result is the closest static approximation of what
// the assembler will read at runtime, so users can spot upstream-name
// typos before queue time.
/** Deterministic inline-block resolution for the seedless combine preview:
 *  an alternation `{a|b}` resolves to its FIRST branch; a multi-pick
 *  `{N$$sep$$a|b|c}` to its first `N` branches joined by the separator
 *  (clamped to what's available). Nested `$vars` in the chosen branch(es)
 *  resolve via the upstream map so the preview shows a concrete example
 *  string instead of the literal `{a|b}`. Deterministic (not random) because
 *  the preview has no seed; runtime resolution still rolls the real RNG. Refs
 *  stay literal — combine never recurses into nested wildcards. */
function resolveInlineText(s: string, map: Record<string, ResolvedValue>): string {
  let out = "";
  for (const tok of tokenize(s, "combine")) out += resolveInlineTok(tok, map);
  return out;
}
function resolveInlineTok(tok: PreviewToken, map: Record<string, ResolvedValue>): string {
  switch (tok.kind) {
    case "var":
      return !tok.invalid && tok.varName
        && Object.prototype.hasOwnProperty.call(map, tok.varName)
        ? applyVarAccessor(map[tok.varName], tok.index)
        : tok.raw;
    case "escape":
      return tok.literal ?? "";
    case "alt": {
      const b = tok.branches ?? [];
      return b.length > 0 ? resolveInlineText(b[0], map) : "";
    }
    case "repeat": {
      const b = tok.branches ?? [];
      const n = Math.max(0, Math.min(tok.count ?? 0, b.length));
      return b.slice(0, n).map((br) => resolveInlineText(br, map)).join(tok.separator ?? "");
    }
    case "ref":
      return refLabel(tok.refUuid, tok.raw);
    default:
      return tok.raw; // text
  }
}

interface ResolvedToken {
  text: string;
  /** Source kind so the renderer can color-code: `var-resolved` paints
   *  with the upstream var's color hash, `var-unresolved` flags red,
   *  literal stays default. */
  kind: "literal" | "var-resolved" | "var-unresolved";
  varName?: string;
}
/** First tag of `axis` on whichever producer writes `name`, or undefined when
 *  that producer declares no such `accepts` axis — in which case the read
 *  stays unresolved rather than silently losing the accessor. */
function producerAxisTag(name: string, axis: string): string | undefined {
  const axes = varProducerMap.value.get(name)?.axes ?? [];
  const hit = axes.find((a: { axis: string; tags: string[] }) => a.axis === axis);
  return hit && hit.tags.length > 0 ? hit.tags[0] : undefined;
}

const resolvedTokens = computed<ResolvedToken[]>(() => {
  const tokens: ResolvedToken[] = [];
  const map = props.upstreamResolved;
  for (const tok of previewTokens.value) {
    switch (tok.kind) {
      case "var": {
        if (tok.invalid || !tok.varName) {
          tokens.push({ text: tok.raw, kind: "var-unresolved", varName: tok.varName });
          break;
        }
        // SP2a: resolve via the shared accessor so `$mood.0` indexes (and a
        // bare `$mood` joins a list) — the `.K` never strands as literal text.
        // Presence is keyed on the base name, not the value's type.
        if (tok.axis) {
          // An axis read resolves to a TAG, never to the variable's text.
          // Resolving it as a plain `$var` and letting the tokenizer's axis
          // segment fall through as literal is what produced
          // "a white t-shirt and denim skirt.SHOES" in both preview lines.
          // Runtime rolls one member per pick; with no rng here, show the
          // first — same convention the rest of the static preview uses.
          const tag = producerAxisTag(tok.varName, tok.axis);
          tokens.push(
            tag != null
              ? { text: tag, kind: "var-resolved", varName: tok.varName }
              : { text: tok.raw, kind: "var-unresolved", varName: tok.varName },
          );
          break;
        }
        if (Object.prototype.hasOwnProperty.call(map, tok.varName)) {
          tokens.push({
            text: applyVarAccessor(map[tok.varName], tok.index),
            kind: "var-resolved",
            varName: tok.varName,
          });
        } else {
          tokens.push({ text: tok.raw, kind: "var-unresolved", varName: tok.varName });
        }
        break;
      }
      case "escape":
        tokens.push({ text: tok.literal ?? "", kind: "literal" });
        break;
      case "ref":
        // The run picks an option; the static preview names the wildcard.
        tokens.push({ text: refLabel(tok.refUuid, tok.raw), kind: "literal" });
        break;
      case "alt":
      case "repeat":
        // Resolve inline blocks deterministically so the preview shows a
        // concrete example string instead of the literal `{a|b}`.
        tokens.push({ text: resolveInlineTok(tok, map), kind: "literal" });
        break;
      case "text":
      default:
        tokens.push({ text: tok.raw, kind: "literal" });
        break;
    }
  }
  return tokens;
});

/** Show the live-preview pane when there's something to resolve: an
 *  upstream-resolvable var, OR an inline block (`{a|b}` / `{N$$…}`) that the
 *  preview now expands deterministically. Otherwise stay hidden so the
 *  section doesn't grow for a plain static template. */
const hasResolvableVar = computed(() =>
  resolvedTokens.value.some((t) => t.kind === "var-resolved")
  || previewTokens.value.some((t) => t.kind === "alt" || t.kind === "repeat"),
);

// Detected variables = VAR tokens (deduped, library order preserved).
const detectedVars = computed<string[]>(() => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tok of previewTokens.value) {
    if (tok.kind === "var" && tok.varName && !seen.has(tok.varName)) {
      seen.add(tok.varName);
      out.push(tok.varName);
    }
  }
  return out;
});

const altCount = computed(
  () => previewTokens.value.filter((t) => t.kind === "alt").length,
);
const repeatCount = computed(
  () => previewTokens.value.filter((t) => t.kind === "repeat").length,
);
const invalidCount = computed(
  () => previewTokens.value.filter((t) => t.invalid === true).length,
);

const detectedSummary = computed(() => {
  const parts: string[] = [`${detectedVars.value.length} vars`];
  if (altCount.value > 0) parts.push(`${altCount.value} alternations`);
  if (repeatCount.value > 0) parts.push(`${repeatCount.value} repeats`);
  if (invalidCount.value > 0) parts.push(`${invalidCount.value} invalid`);
  return parts.join(" · ");
});

function onTemplateInput(next: string): void {
  // Collapse: if user types back to library default, drop the override
  // (null) so engine reads payload.template directly. Same precedence
  // pattern wildcard's variable_binding empty-collapse uses.
  const collapsed = next === libraryTemplate.value ? null : next;
  emit("update", patchInstance(props.module, "template_override", collapsed));
}

function onResetTemplate(): void {
  emit("update", patchInstance(props.module, "template_override", null));
}

function onNegativeInput(next: string | undefined): void {
  const v = next ?? "";
  const collapsed = v.trim() === libraryNegative.value.trim() ? null : v;
  emit("update", patchInstance(props.module, "negative_override", collapsed));
}

function onResetNegative(): void {
  emit("update", patchInstance(props.module, "negative_override", null));
}
</script>

<template>
  <section class="tpl">
    <div class="wp-tpl__head">
      <span class="wp-tpl__label">Template</span>
      <span class="wp-tpl__hint">$name variables · @ picks from a wildcard · $$ for literal $ · {a|b|c} inline choice</span>
      <div class="wp-tpl__head-actions">
        <Button
          v-if="templateOverridden"
          size="sm"
          variant="outline"
          icon="pi-replay"
          data-test="tpl-reset"
          hint="Restore template to library default"
          aria-label="Reset template to library default"
          @click="onResetTemplate"
        />
      </div>
    </div>

    <RichTextInput
      :model-value="templateValue"
      :var-suggestions="availableVars"
      :var-producers="varProducerMap"
      graph-aware
      :multiline="true"
      :rows="3"
      surface="combine"
      allow-nested-refs
      :ref-suggestions="refSuggestions"
      :uuid-to-name="refData?.uuidToName"
      :uuid-to-sub-categories="refData?.uuidToSubCategories"
      :uuid-to-has-null="refData?.uuidToHasNull"
      :uuid-to-options-count="refData?.uuidToOptionsCount"
      :uuid-to-option-tag-sets="refData?.uuidToOptionTagSets"
      :uuid-to-tag-groups="refData?.uuidToTagGroups"
      :placeholder="libraryTemplate || '$first_name, a $age-year-old with $hair_color hair'"
      aria-label="Template"
      data-test="tpl-textarea"
      :class="{ 'wp-tpl__input--mod': templateOverridden }"
      @update:model-value="onTemplateInput"
    />

    <div class="wp-tpl__detected">
      <span class="wp-tpl__detected-label">Detected</span>
      <span class="wp-tpl__detected-summary" data-test="tpl-detected-summary">
        {{ detectedSummary }}
      </span>
      <div v-if="detectedVars.length" class="wp-tpl__detected-pills">
        <span
          v-for="v in detectedVars"
          :key="v"
          class="wp-tpl__pill"
          :class="varColorClass(v)"
          data-test="tpl-detected-pill"
        >${{ v }}</span>
      </div>
    </div>

    <div class="wp-tpl__preview-label">PREVIEW</div>
    <div class="wp-tpl__preview" data-test="tpl-preview">
      <template v-for="(tok, i) in previewTokens" :key="i">
        <span v-if="tok.kind === 'text'" class="tpl-tok--text">{{ tok.raw }}</span>
        <span
          v-else-if="tok.kind === 'var' && !tok.invalid"
          class="tpl-tok--var"
          :class="varColorClass(tok.varName ?? '')"
        >{{ tok.raw }}</span>
        <span
          v-else-if="tok.kind === 'var' && tok.invalid"
          class="tpl-tok--var-error"
          :title="`$var refs not supported in combine surface`"
        >{{ tok.raw }}</span>
        <span
          v-else-if="tok.kind === 'ref' && !tok.invalid"
          class="tpl-tok--ref"
          :title="tok.raw"
        >{{ refLabel(tok.refUuid, tok.raw) }}</span>
        <span
          v-else-if="tok.kind === 'ref' && tok.invalid"
          class="tpl-tok--ref-error"
          :title="`@{uuid} refs not supported in combine surface`"
        >{{ tok.raw }}</span>
        <span v-else-if="tok.kind === 'alt'" class="tpl-tok--alt">{{ tok.raw }}</span>
        <span v-else-if="tok.kind === 'repeat'" class="tpl-tok--repeat">{{ tok.raw }}</span>
        <span v-else-if="tok.kind === 'escape'" class="tpl-tok--escape">{{ tok.raw }}</span>
      </template>
    </div>

    <template v-if="hasResolvableVar">
      <div class="wp-tpl__preview-label wp-tpl__preview-label--resolved">RESOLVED</div>
      <div class="wp-tpl__preview wp-tpl__preview--resolved" data-test="tpl-preview-resolved">
        <template v-for="(tok, i) in resolvedTokens" :key="i">
          <span v-if="tok.kind === 'literal'" class="tpl-tok--text">{{ tok.text }}</span>
          <span
            v-else-if="tok.kind === 'var-resolved'"
            class="tpl-tok--var-resolved"
            :class="varColorClass(tok.varName ?? '')"
            :title="`$${tok.varName}`"
          >{{ tok.text }}</span>
          <span
            v-else
            class="tpl-tok--var-unresolved"
            :title="`$${tok.varName} not found upstream`"
          >{{ tok.text }}</span>
        </template>
      </div>
    </template>

    <div class="wp-tpl__head wp-tpl__head--neg">
      <span class="wp-tpl__label">Negative</span>
      <span class="wp-tpl__hint">goes to the Assembler's negative when its template uses ${{ outputVar || "output" }}</span>
      <div class="wp-tpl__head-actions">
        <Button
          v-if="negativeOverridden"
          size="sm"
          variant="outline"
          icon="pi-replay"
          data-test="tpl-neg-reset"
          hint="Restore negative to library default"
          aria-label="Reset negative to library default"
          @click="onResetNegative"
        />
      </div>
    </div>
    <NegativeField
      :model-value="negativeValue"
      :var-suggestions="availableVars"
      :var-producers="varProducerMap"
      graph-aware
      surface="combine"
      allow-nested-refs
      :ref-suggestions="refSuggestions"
      :uuid-to-name="refData?.uuidToName"
      :uuid-to-sub-categories="refData?.uuidToSubCategories"
      :uuid-to-has-null="refData?.uuidToHasNull"
      :uuid-to-options-count="refData?.uuidToOptionsCount"
      :uuid-to-option-tag-sets="refData?.uuidToOptionTagSets"
      :uuid-to-tag-groups="refData?.uuidToTagGroups"
      label="combine"
      always-open
      test-id="tpl-negative"
      :placeholder="libraryNegative || 'words to keep out of the image'"
      :class="{ 'wp-tpl__input--mod': negativeOverridden }"
      @update:model-value="onNegativeInput"
    />

    <div class="wp-tpl__stored" data-test="tpl-stored-as">
      <span class="wp-tpl__stored-arrow">→ stored as</span>
      <span
        class="wp-tpl__stored-var"
        :class="varColorClass(outputVar)"
      >${{ outputVar || "output" }}</span>
    </div>
  </section>
</template>

<style scoped>
.tpl {
  padding: 12px 16px;
  background: var(--wp-bg);
  border-bottom: 1px solid var(--wp-border-soft, var(--wp-border));
}
.wp-tpl__head--neg {
  margin-top: 10px;
}
.wp-tpl__head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}
.wp-tpl__label {
  font: 600 9px var(--wp-font-sans);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--wp-text-dim, var(--wp-text3));
}
.wp-tpl__hint {
  font: 400 10px var(--wp-font-sans);
  color: var(--wp-text-dim, var(--wp-text3));
  letter-spacing: 0;
}
.wp-tpl__head-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
}
/* Insert-var menu button + reset button + dropdown panel + items —
 * shared with the InjectorBindingModal via
 * src/components/context/editors/_modal-template-ctrls.css. Single
 * source of truth keeps both modals at the same 22px button height. */

.wp-tpl__input {
  width: 100%;
  box-sizing: border-box;
  background: var(--wp-bg-deep, var(--wp-bg));
  border: 1px solid var(--wp-border);
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  padding: 6px 8px;
  font: 11px/1.5 var(--wp-font-mono);
  color: var(--wp-text);
  min-height: 56px;
  resize: vertical; overscroll-behavior: contain;
}
.wp-tpl__input:focus { outline: none; border-color: var(--wp-accent); }
.wp-tpl__input--mod {
  border-color: var(--wp-accent);
  color: var(--wp-accent-text, var(--wp-text));
}
.wp-tpl__input::placeholder { color: var(--wp-text-dim, var(--wp-text3)); }

.wp-tpl__detected {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
  font: 11px var(--wp-font-sans);
  color: var(--wp-text-muted, var(--wp-text2));
}
.wp-tpl__detected-label {
  font: 600 9px var(--wp-font-sans);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--wp-text-dim, var(--wp-text3));
}
.wp-tpl__detected-summary {
  font: 11px var(--wp-font-mono);
  color: var(--wp-text-dim, var(--wp-text3));
}
.wp-tpl__detected-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 10px;
}
/* Coloured names, not chips: variables read as text everywhere. */
.wp-tpl__pill {
  font: 600 10px var(--wp-font-mono);
}

.wp-tpl__preview-label {
  margin-top: 10px;
  font: 600 9px var(--wp-font-sans);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--wp-text-dim, var(--wp-text3));
  margin-bottom: 4px;
}
.wp-tpl__preview {
  background: var(--wp-bg-deep, var(--wp-bg));
  border: 1px dashed var(--wp-border);
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  padding: 8px 10px;
  font: 11px/1.5 var(--wp-font-mono);
  color: var(--wp-text-muted, var(--wp-text2));
  white-space: pre-wrap;
  word-break: break-word;
  min-height: 28px;
}
.tpl-tok--text { color: var(--wp-text); }
.tpl-tok--var { font-weight: 600; }
.tpl-tok--var-error {
  color: var(--wp-danger);
  text-decoration: underline dashed;
  text-underline-offset: 2px;
}
.tpl-tok--ref {
  color: var(--wp-accent);
  font-weight: 600;
}
.tpl-tok--ref-error {
  color: var(--wp-danger);
  text-decoration: underline dashed;
  text-underline-offset: 2px;
}
.tpl-tok--alt {
  color: var(--wp-amber);
  font-weight: 600;
}
.tpl-tok--repeat {
  color: var(--wp-teal);
  font-weight: 600;
}
.tpl-tok--escape {
  color: var(--wp-text-dim, var(--wp-text3));
}
/* Live-preview pane variants. `--var-resolved` paints with the var's
 * hash color (same as detected pills) so users trace each substituted
 * chunk back to its source. `--var-unresolved` warns: the template
 * references a var the chain doesn't produce → assembler will see
 * literal `$name`. */
.tpl-tok--var-resolved {
  font-weight: 600;
  background: color-mix(in srgb, currentColor 14%, transparent);
  padding: 0 3px;
  border-radius: min(2px, var(--wp-radius-cap, 999px));
}
.tpl-tok--var-unresolved {
  color: var(--wp-status-modified);
  text-decoration: underline dashed;
  text-underline-offset: 2px;
  font-weight: 600;
}
.wp-tpl__preview-label--resolved {
  margin-top: 8px;
  color: var(--wp-accent);
}
.wp-tpl__preview--resolved {
  border-style: solid;
  border-color: color-mix(in srgb, var(--wp-accent) 35%, var(--wp-border));
  background: color-mix(in srgb, var(--wp-accent) 6%, var(--wp-bg-deep, var(--wp-bg)));
}

.wp-tpl__stored {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed var(--wp-border-soft, var(--wp-border));
  font: 11px var(--wp-font-mono);
  display: flex;
  align-items: center;
  gap: 4px;
}
.wp-tpl__stored-arrow { color: var(--wp-text-dim, var(--wp-text3)); }
.wp-tpl__stored-var { font-weight: 600; }
</style>

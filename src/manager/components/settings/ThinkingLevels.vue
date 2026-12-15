<script setup lang="ts">
/**
 * Settings › AI › Thinking levels: the levels the chosen model takes and
 * what each adds to the request, set by hand for a model whose levels the
 * server doesn't report right (like DeepSeek Harness's `reasoningEfforts`).
 * Saved per model (`engine/ai/config.py` `thinking_levels`); empty means
 * the detected levels. OpenAI-style servers only.
 */
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import Button from "@/kit/Button.vue";
import Disclosure from "@/kit/Disclosure.vue";
import DropdownMenu from "@/kit/DropdownMenu.vue";
import Input from "@/kit/Input.vue";
import Select from "@/kit/Select.vue";
import type { ContextMenuEntry } from "@/kit/ContextMenu.vue";
import type { SelectOption } from "@/kit/select-types";
import type { AiThinkingHandLevel, AiThinkingInfo, AiThinkingTemplate } from "../../api/types";

type Level = AiThinkingHandLevel["level"];

const props = defineProps<{
  /** What is saved for this model. */
  levels: AiThinkingHandLevel[];
  /** What the model takes now, with what each choice sends (`fields`). */
  info: AiThinkingInfo | null;
  /** The Fill from preset the saved levels came from ("" = none). */
  template?: AiThinkingTemplate | undefined;
  disabled?: boolean | undefined;
}>();
const emit = defineEmits<{ (e: "save", levels: AiThinkingHandLevel[], template: AiThinkingTemplate): void }>();

const LEVELS: Level[] = ["off", "on", "minimal", "low", "medium", "high", "xhigh", "max"];
const LABEL: Record<Level, string> = {
  off: "Off", on: "On", minimal: "Minimal", low: "Low", medium: "Medium", high: "High",
  xhigh: "Extra high", max: "Max",
};
const MAX_ROWS = 8;
/** Where Settings scrolls to when a link asks for these rows. */
const LEVELS_ANCHOR = "ai-thinking-levels";
const MAX_CHARS = 600;
/** Request fields a level may not set (`config._SEND_RESERVED`). */
const RESERVED = new Set([
  "model", "messages", "input", "prompt", "tools", "tool_choice", "functions", "stream",
  "stream_options", "max_tokens", "max_completion_tokens", "max_output_tokens",
  "response_format", "text", "n", "store", "system", "instructions", "metadata",
]);

/** A row; `fresh` until its text was first left (an empty new row isn't
 *  flagged before it was filled in). */
interface Row { level: Level; text: string; fresh?: boolean }
type Send = Record<string, unknown>;

const rows = ref<Row[]>([]);
function fromSaved(levels: AiThinkingHandLevel[]): Row[] {
  return levels.map((l) => ({ level: l.level, text: JSON.stringify(l.send) }));
}
watch(() => props.levels, (v) => { rows.value = fromSaved(v ?? []); }, { immediate: true, deep: true });

/** JSON with its keys sorted, so `{"a":1,"b":2}` and `{"b":2,"a":1}` match. */
function canon(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canon).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.entries(v).sort(([a], [b]) => a.localeCompare(b))
      .map(([k, x]) => `${JSON.stringify(k)}:${canon(x)}`).join(",")}}`;
  }
  return JSON.stringify(v);
}
function readRow(text: string): unknown {
  try { return JSON.parse(text.trim() || "{}"); } catch { return undefined; }
}

/** What is wrong with row `n`, in words ("" when it can be saved). */
function problem(n: number): string {
  const r = rows.value[n];
  if (!r) return "";
  if (rows.value.findIndex((x) => x.level === r.level) !== n) return `${LABEL[r.level]} is listed twice.`;
  const text = r.text.trim() || "{}";
  if (text.length > MAX_CHARS) return `Keep it under ${MAX_CHARS} characters.`;
  let send: unknown;
  try {
    send = JSON.parse(text);
  } catch {
    return "Not JSON: write an object such as {\"reasoning_effort\": \"low\"}.";
  }
  if (!send || typeof send !== "object" || Array.isArray(send)) return "Write a JSON object, in { }.";
  const clash = Object.keys(send).filter((k) => RESERVED.has(k));
  if (clash.length) return `${clash.join(", ")} belongs to the request itself.`;
  if (!Object.keys(send).length && r.level !== "off") return r.fresh ? "" : "Only Off may send nothing.";
  return "";
}

const valid = computed(() => rows.value.every((r, n) => !problem(n) && !(r.fresh && !r.text.trim() && r.level !== "off")));

function parsed(): AiThinkingHandLevel[] {
  return rows.value.map((r) => ({ level: r.level, send: JSON.parse(r.text.trim() || "{}") as Record<string, unknown> }));
}

/** Save when every row reads right; a row with a problem waits. */
function commit(): void {
  if (!valid.value) return;
  const next = parsed();
  const tpl = active.value;
  if (JSON.stringify(next) === JSON.stringify(props.levels ?? []) && tpl === (props.template ?? "")) return;
  emit("save", next, next.length ? tpl : "");
}

function leave(r: Row): void {
  r.fresh = false;
  commit();
}

function levelOptions(n: number): SelectOption[] {
  const taken = new Set(rows.value.filter((_r, i) => i !== n).map((r) => r.level));
  return LEVELS.filter((l) => !taken.has(l)).map((l) => ({ value: l, label: LABEL[l] }));
}

function setLevel(n: number, v: string | number | null): void {
  const level = LEVELS.find((l) => l === v);
  const r = rows.value[n];
  if (!level || !r) return;
  // A row still as the preset wrote it (or empty) follows the preset to
  // its new level (High → Extra high sends xhigh); one edited by hand stays.
  const was = templateSend(active.value, r.level);
  const now = templateSend(active.value, level);
  const row = readRow(r.text);
  if (now && (!r.text.trim() || (was && row !== undefined && canon(row) === canon(was)))) {
    r.text = JSON.stringify(now);
    r.fresh = false;
  }
  r.level = level;
  commit();
}

function remove(n: number): void {
  rows.value = rows.value.filter((_r, i) => i !== n);
  commit();
}

function add(): void {
  const free = LEVELS.find((l) => !rows.value.some((r) => r.level === l));
  if (!free || rows.value.length >= MAX_ROWS) return;
  const send = templateSend(active.value, free);
  rows.value = [...rows.value, send
    ? { level: free, text: JSON.stringify(send) }
    : { level: free, text: free === "off" ? "{}" : "", fresh: true }];
  commit();
}

/** The preset picked under Fill from, kept until another is picked. */
const picked = ref<AiThinkingTemplate | null>(null);
watch(() => props.template, () => { picked.value = null; });

function setAll(levels: Array<[Level, Send]>, template: AiThinkingTemplate): void {
  picked.value = template;
  rows.value = levels.map(([level, send]) => ({ level, text: JSON.stringify(send) }));
  commit();
}

const tmpl = (effort: string): Send =>
  ({ chat_template_kwargs: { enable_thinking: true, reasoning_effort: effort } });

/** What each preset sends for a level; null when it has nothing for it. */
const TEMPLATES: Record<Exclude<AiThinkingTemplate, "">, { label: string; send: (l: Level) => Send | null }> = {
  detected: {
    label: "What the model takes now",
    send: (l) => {
      const f = props.info?.fields?.[l];
      return f && (Object.keys(f).length || l === "off") ? f : null;
    },
  },
  effort: {
    label: "Effort field (OpenAI style)",
    send: (l) => ({ reasoning_effort: l === "off" ? "none" : l === "on" ? "medium" : l }),
  },
  "template-effort": {
    label: "Template effort (Qwen 3.8, llama.cpp)",
    send: (l) => l === "off" ? { chat_template_kwargs: { enable_thinking: false } }
      : l === "on" ? { chat_template_kwargs: { enable_thinking: true } } : tmpl(l),
  },
  "template-switch": {
    label: "Template switch (Qwen3, DeepSeek)",
    send: (l) => ({ chat_template_kwargs: { enable_thinking: l !== "off" } }),
  },
  openrouter: {
    label: "OpenRouter",
    send: (l) => ({ reasoning: l === "off" ? { effort: "none" } : l === "on" ? { enabled: true } : { effort: l } }),
  },
};
/** Asked in this order when the saved levels don't name their preset. */
const GUESS_ORDER: Array<Exclude<AiThinkingTemplate, "">> =
  ["template-effort", "effort", "openrouter", "template-switch"];

function templateSend(t: AiThinkingTemplate, level: Level): Send | null {
  return t ? TEMPLATES[t].send(level) : null;
}

/** Which preset the rows follow: the one picked under Fill from, else the
 *  saved one, else (levels saved before the preset was kept) the first
 *  preset that writes every row as it is. */
const active = computed<AiThinkingTemplate>(() => {
  if (picked.value !== null) return picked.value;
  if (props.template) return props.template;
  const filled = rows.value.filter((r) => r.text.trim());
  if (!filled.length) return "";
  return GUESS_ORDER.find((t) => filled.every((r) => {
    const want = templateSend(t, r.level);
    const row = readRow(r.text);
    return want !== null && row !== undefined && canon(row) === canon(want);
  })) ?? "";
});

/** What the model takes now, as rows (what detection sends today). */
const detected = computed<Array<[Level, Send]>>(() => {
  const f = props.info?.fields ?? {};
  const shown = (props.info?.shown ?? []).filter((c): c is Level => c !== "auto" && LEVELS.some((l) => l === c));
  return shown.flatMap((c): Array<[Level, Send]> => {
    const send = f[c];
    return send && (Object.keys(send).length || c === "off") ? [[c, send]] : [];
  });
});

const presets = computed<ContextMenuEntry[]>(() => [
  {
    label: "What the model takes now",
    subtitle: detected.value.length ? "The detected levels, to change from there" : "Nothing detected for this model",
    disabled: !detected.value.length || props.info?.source === "hand",
    onSelect: () => setAll(detected.value, "detected"),
  },
  { section: "Presets" },
  {
    label: "Effort field (OpenAI style)",
    subtitle: "reasoning_effort: none, low, medium, high",
    onSelect: () => setAll([
      ["off", { reasoning_effort: "none" }], ["low", { reasoning_effort: "low" }],
      ["medium", { reasoning_effort: "medium" }], ["high", { reasoning_effort: "high" }],
    ], "effort"),
  },
  {
    label: "Template effort (Qwen 3.8, llama.cpp)",
    subtitle: "chat_template_kwargs with enable_thinking and reasoning_effort",
    onSelect: () => setAll([
      ["off", { chat_template_kwargs: { enable_thinking: false } }],
      ["low", tmpl("low")], ["medium", tmpl("medium")], ["high", tmpl("high")],
    ], "template-effort"),
  },
  {
    label: "Template switch (Qwen3, DeepSeek)",
    subtitle: "chat_template_kwargs.enable_thinking: off or on",
    onSelect: () => setAll([
      ["off", { chat_template_kwargs: { enable_thinking: false } }],
      ["on", { chat_template_kwargs: { enable_thinking: true } }],
    ], "template-switch"),
  },
  {
    label: "OpenRouter",
    subtitle: "reasoning.effort: none, low, medium, high",
    onSelect: () => setAll([
      ["off", { reasoning: { effort: "none" } }], ["low", { reasoning: { effort: "low" } }],
      ["medium", { reasoning: { effort: "medium" } }], ["high", { reasoning: { effort: "high" } }],
    ], "openrouter"),
  },
]);

const summary = computed(() => {
  if (props.levels?.length) return `${props.levels.length} set by hand`;
  return props.info?.kind === "switch" ? "detected: on / off only" : "detected";
});

/** The chat's model chip links here (`#ai-thinking-levels`): open then. */
const route = useRoute();
const linked = (): boolean => route?.hash === `#${LEVELS_ANCHOR}`;
const open = ref(props.levels.length > 0 || linked());
watch(() => route?.hash, () => { if (linked()) open.value = true; });
</script>

<template>
  <Disclosure
    :id="LEVELS_ANCHOR"
    v-model:open="open"
    class="wp-think-levels"
    label="Thinking levels"
    :count="summary"
    size="sm"
    :trigger-attrs="{ 'data-test': 'ai-think-levels-open' }"
  >
    <p class="wp-think-levels__lead">
      Set the levels this model takes and what each adds to the request, when the list above is wrong.
      Each level sends a JSON object of request fields; only Off may send nothing. Saved for this model.
      <template v-if="info?.kind === 'switch' && !levels.length">
        Only On and Off were found for this model; if it takes levels (Qwen 3.8 does), pick a preset under Fill from.
      </template>
    </p>
    <div v-for="(r, n) in rows" :key="n" class="wp-think-levels__row" data-test="ai-think-level">
      <Select
        size="sm"
        class="wp-think-levels__level"
        :model-value="r.level"
        :options="levelOptions(n)"
        :filterable="false"
        :disabled="disabled"
        aria-label="Level"
        data-test="ai-think-level-name"
        @update:model-value="(v) => setLevel(n, v)"
      />
      <Input
        v-model="r.text"
        size="sm"
        mono
        class="wp-think-levels__send"
        :tone="problem(n) ? 'warn' : undefined"
        :disabled="disabled"
        placeholder="{&quot;reasoning_effort&quot;: &quot;low&quot;}"
        :aria-label="`What ${LABEL[r.level]} sends`"
        data-test="ai-think-level-send"
        @blur="leave(r)"
        @keydown.enter="leave(r)"
      />
      <Button variant="ghost" size="sm" icon="times" :disabled="disabled" :aria-label="`Remove ${LABEL[r.level]}`" data-test="ai-think-level-remove" @click="remove(n)" />
      <p v-if="problem(n)" class="wp-think-levels__problem" data-test="ai-think-level-problem">{{ problem(n) }}</p>
    </div>
    <p v-if="active && rows.length" class="wp-think-levels__tpl" data-test="ai-think-level-template">
      Written as <b>{{ TEMPLATES[active].label }}</b>: a level you change or add is filled in the same way;
      a row you edit by hand keeps what you wrote.
    </p>
    <div class="wp-think-levels__actions">
      <Button variant="add" size="sm" :disabled="disabled || rows.length >= MAX_ROWS" data-test="ai-think-level-add" @click="add">Add a level</Button>
      <DropdownMenu :items="presets" label="Fill from">
        <template #trigger="{ props: trigger }">
          <Button v-bind="trigger" variant="ghost" size="sm" icon="pi-chevron-down" :disabled="disabled" data-test="ai-think-level-fill">Fill from…</Button>
        </template>
      </DropdownMenu>
      <Button v-if="levels.length" variant="ghost" size="sm" icon="pi-undo" :disabled="disabled" data-test="ai-think-level-clear" @click="setAll([], '')">Use the detected levels</Button>
    </div>
  </Disclosure>
</template>

<style scoped>
.wp-think-levels__lead { margin: 0 0 8px; font-size: 12px; color: var(--wp-text-muted); }
.wp-think-levels__row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 6px; }
.wp-think-levels__level { flex: 0 0 120px; }
.wp-think-levels__send { flex: 1; min-width: 0; }
.wp-think-levels__problem { flex-basis: 100%; margin: 0; font-size: 12px; color: var(--wp-warn); }
.wp-think-levels__tpl { margin: 2px 0 8px; font-size: 12px; color: var(--wp-text-muted); }
.wp-think-levels__actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
</style>

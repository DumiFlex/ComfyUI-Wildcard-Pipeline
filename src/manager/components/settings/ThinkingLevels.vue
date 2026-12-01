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
import type { AiThinkingHandLevel, AiThinkingInfo } from "../../api/types";

type Level = AiThinkingHandLevel["level"];

const props = defineProps<{
  /** What is saved for this model. */
  levels: AiThinkingHandLevel[];
  /** What the model takes now, with what each choice sends (`fields`). */
  info: AiThinkingInfo | null;
  disabled?: boolean | undefined;
}>();
const emit = defineEmits<{ (e: "save", levels: AiThinkingHandLevel[]): void }>();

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

interface Row { level: Level; text: string }

const rows = ref<Row[]>([]);
function fromSaved(levels: AiThinkingHandLevel[]): Row[] {
  return levels.map((l) => ({ level: l.level, text: JSON.stringify(l.send) }));
}
watch(() => props.levels, (v) => { rows.value = fromSaved(v ?? []); }, { immediate: true, deep: true });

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
  if (!Object.keys(send).length && r.level !== "off") return "Only Off may send nothing.";
  return "";
}

const valid = computed(() => rows.value.every((_r, n) => !problem(n)));

function parsed(): AiThinkingHandLevel[] {
  return rows.value.map((r) => ({ level: r.level, send: JSON.parse(r.text.trim() || "{}") as Record<string, unknown> }));
}

/** Save when every row reads right; a row with a problem waits. */
function commit(): void {
  if (!valid.value) return;
  const next = parsed();
  if (JSON.stringify(next) === JSON.stringify(props.levels ?? [])) return;
  emit("save", next);
}

function levelOptions(n: number): SelectOption[] {
  const taken = new Set(rows.value.filter((_r, i) => i !== n).map((r) => r.level));
  return LEVELS.filter((l) => !taken.has(l)).map((l) => ({ value: l, label: LABEL[l] }));
}

function setLevel(n: number, v: string | number | null): void {
  const level = LEVELS.find((l) => l === v);
  const r = rows.value[n];
  if (!level || !r) return;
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
  rows.value = [...rows.value, { level: free, text: free === "off" ? "{}" : "" }];
}

function setAll(levels: Array<[Level, Record<string, unknown>]>): void {
  rows.value = levels.map(([level, send]) => ({ level, text: JSON.stringify(send) }));
  commit();
}

const tmpl = (effort: string): Record<string, unknown> =>
  ({ chat_template_kwargs: { enable_thinking: true, reasoning_effort: effort } });

/** What the model takes now, as rows (what detection sends today). */
const detected = computed<Array<[Level, Record<string, unknown>]>>(() => {
  const f = props.info?.fields ?? {};
  const shown = (props.info?.shown ?? []).filter((c): c is Level => c !== "auto" && LEVELS.some((l) => l === c));
  return shown.flatMap((c): Array<[Level, Record<string, unknown>]> => {
    const send = f[c];
    return send && (Object.keys(send).length || c === "off") ? [[c, send]] : [];
  });
});

const presets = computed<ContextMenuEntry[]>(() => [
  {
    label: "What the model takes now",
    subtitle: detected.value.length ? "The detected levels, to change from there" : "Nothing detected for this model",
    disabled: !detected.value.length || props.info?.source === "hand",
    onSelect: () => setAll(detected.value),
  },
  { section: "Presets" },
  {
    label: "Effort field (OpenAI style)",
    subtitle: "reasoning_effort: none, low, medium, high",
    onSelect: () => setAll([
      ["off", { reasoning_effort: "none" }], ["low", { reasoning_effort: "low" }],
      ["medium", { reasoning_effort: "medium" }], ["high", { reasoning_effort: "high" }],
    ]),
  },
  {
    label: "Template effort (Qwen 3.8, llama.cpp)",
    subtitle: "chat_template_kwargs with enable_thinking and reasoning_effort",
    onSelect: () => setAll([
      ["off", { chat_template_kwargs: { enable_thinking: false } }],
      ["low", tmpl("low")], ["medium", tmpl("medium")], ["high", tmpl("high")],
    ]),
  },
  {
    label: "Template switch (Qwen3, DeepSeek)",
    subtitle: "chat_template_kwargs.enable_thinking: off or on",
    onSelect: () => setAll([
      ["off", { chat_template_kwargs: { enable_thinking: false } }],
      ["on", { chat_template_kwargs: { enable_thinking: true } }],
    ]),
  },
  {
    label: "OpenRouter",
    subtitle: "reasoning.effort: none, low, medium, high",
    onSelect: () => setAll([
      ["off", { reasoning: { effort: "none" } }], ["low", { reasoning: { effort: "low" } }],
      ["medium", { reasoning: { effort: "medium" } }], ["high", { reasoning: { effort: "high" } }],
    ]),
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
        @blur="commit"
        @keydown.enter="commit"
      />
      <Button variant="ghost" size="sm" icon="times" :disabled="disabled" :aria-label="`Remove ${LABEL[r.level]}`" data-test="ai-think-level-remove" @click="remove(n)" />
      <p v-if="problem(n)" class="wp-think-levels__problem" data-test="ai-think-level-problem">{{ problem(n) }}</p>
    </div>
    <div class="wp-think-levels__actions">
      <Button variant="add" size="sm" :disabled="disabled || rows.length >= MAX_ROWS" data-test="ai-think-level-add" @click="add">Add a level</Button>
      <DropdownMenu :items="presets" label="Fill from">
        <template #trigger="{ props: trigger }">
          <Button v-bind="trigger" variant="ghost" size="sm" icon="pi-chevron-down" :disabled="disabled" data-test="ai-think-level-fill">Fill from…</Button>
        </template>
      </DropdownMenu>
      <Button v-if="levels.length" variant="ghost" size="sm" icon="pi-undo" :disabled="disabled" data-test="ai-think-level-clear" @click="setAll([])">Use the detected levels</Button>
    </div>
  </Disclosure>
</template>

<style scoped>
.wp-think-levels__lead { margin: 0 0 8px; font-size: 12px; color: var(--wp-text-muted); }
.wp-think-levels__row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 6px; }
.wp-think-levels__level { flex: 0 0 120px; }
.wp-think-levels__send { flex: 1; min-width: 0; }
.wp-think-levels__problem { flex-basis: 100%; margin: 0; font-size: 12px; color: var(--wp-warn); }
.wp-think-levels__actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
</style>

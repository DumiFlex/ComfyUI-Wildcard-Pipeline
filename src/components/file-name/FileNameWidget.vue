<script setup lang="ts">
/**
 * WP File Name's body: the template with an Add menu, how a value is written
 * into the name, the name it gives and the names the last run gave.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import DropdownMenu from "@/kit/DropdownMenu.vue";
import WpNumber from "@/kit/WpNumber.vue";
import WpSegmented, { type SegmentedOption } from "@/kit/WpSegmented.vue";
import { vTooltip } from "@/kit/tooltip";
import RichTextInput from "../../manager/components/RichTextInput.vue";
import type { VarProducer } from "../../extension/graph";
import {
  MAX_VALUE_LENGTH,
  MIN_VALUE_LENGTH,
  NAME_WORDS,
  type FileNameConfig,
  type NameSeparator,
} from "../../extension/file-name";

const props = withDefaults(defineProps<{
  modelValue: FileNameConfig;
  /** Variables the name can use. */
  vars?: string[];
  producers?: Map<string, VarProducer>;
  /** What the editor says about a name it doesn't know. */
  notes?: Record<string, string>;
  /** The name the node will give, "" until it is worked out. */
  preview?: string;
  /** Variables the template reads that nothing sets. */
  missing?: string[];
  textWired?: boolean;
  /** The loop frame the preview shows. */
  frame?: { frame: number; count: number } | null;
  /** The last run's names, one per loop frame. */
  lastNames?: string[];
  nodeMode?: number;
}>(), {
  vars: () => [], producers: undefined, notes: undefined, preview: "", missing: () => [],
  textWired: false, frame: null, lastNames: () => [], nodeMode: 0,
});
const emit = defineEmits<{ "update:modelValue": [next: FileNameConfig] }>();

const editor = ref<{ insertTextAtCaret?: (t: string) => void } | null>(null);
const skipped = computed(() => props.nodeMode === 2 || props.nodeMode === 4);

const SEPARATORS: SegmentedOption<NameSeparator>[] = [
  { value: "-", label: "red-coat", testId: "file-name-sep-dash" },
  { value: "_", label: "red_coat", testId: "file-name-sep-underscore" },
  { value: " ", label: "red coat", testId: "file-name-sep-space" },
];

function set(patch: Partial<FileNameConfig>): void {
  emit("update:modelValue", { ...props.modelValue, ...patch });
}
function add(token: string): void {
  if (editor.value?.insertTextAtCaret) editor.value.insertTextAtCaret(token);
  else set({ template: props.modelValue.template + token });
}

const varItems = computed(() => props.vars.map((v) => ({
  label: `$${v}`,
  subtitle: v === "text" && props.textWired ? "The text input" : undefined,
  onSelect: () => add(`$${v}`),
})));
const wordItems = NAME_WORDS.map((w) => ({ label: w.label, subtitle: w.hint, onSelect: () => add(w.token) }));

interface PathView { folders: string[]; file: string }
function pathOf(name: string): PathView {
  const parts = name.split("/");
  return { file: parts[parts.length - 1] ?? "", folders: parts.slice(0, -1) };
}
const shown = computed(() => pathOf(props.preview));
const LIST_MAX = 6;
const listed = computed(() => props.lastNames.slice(0, LIST_MAX));
</script>

<template>
  <div class="wp-fname" :class="{ 'wp-fname--skipped': skipped }">
    <div class="wp-fname__section" data-wp-part="template" data-wp-part-label="Name">
      <div class="wp-fname__head">
        <span class="wp-fname__label">name</span>
        <DropdownMenu v-if="vars.length" :items="varItems" label="Add a variable">
          <template #trigger="{ props: trigger }">
            <Button v-bind="trigger" size="sm" variant="outline" icon="pi-plus" data-test="file-name-add-var">
              Variable
            </Button>
          </template>
        </DropdownMenu>
        <DropdownMenu :items="wordItems" label="Add a date, seed or size">
          <template #trigger="{ props: trigger }">
            <Button v-bind="trigger" size="sm" variant="outline" icon="pi-plus" data-test="file-name-add-word">
              Date, seed
            </Button>
          </template>
        </DropdownMenu>
      </div>
      <RichTextInput
        ref="editor"
        :model-value="modelValue.template"
        surface="assembler"
        file-name
        wrap
        placeholder="$character/$outfit_%date%"
        :var-suggestions="vars"
        :var-producers="producers"
        :frame-notes="notes"
        graph-aware
        aria-label="File name template"
        data-test="file-name-template"
        @update:model-value="(v: string) => set({ template: v })"
      />
    </div>

    <div class="wp-fname__row" data-wp-part="separator" data-wp-part-label="Words">
      <span v-tooltip="'How the words of one value are joined.'" class="wp-fname__row-label">Words</span>
      <WpSegmented
        :model-value="modelValue.separator"
        :options="SEPARATORS"
        size="sm"
        aria-label="How words are joined"
        data-test="file-name-separator"
        @update:model-value="(v: NameSeparator) => set({ separator: v })"
      />
    </div>
    <div class="wp-fname__row" data-wp-part="length" data-wp-part-label="Longest value">
      <span v-tooltip="'A longer value is cut at a word, so a whole prompt can\'t become the name.'" class="wp-fname__row-label">Longest value</span>
      <WpNumber
        class="wp-fname__number"
        :model-value="modelValue.max_length"
        :min="MIN_VALUE_LENGTH"
        :max="MAX_VALUE_LENGTH"
        :step="5"
        suffix="letters"
        aria-label="Longest value, in letters"
        data-test="file-name-max"
        @update:model-value="(v: number | null) => v != null && set({ max_length: v })"
      />
    </div>

    <div class="wp-fname__section" data-wp-part="preview" data-wp-part-label="Preview">
      <div class="wp-fname__head">
        <span class="wp-fname__label">preview</span>
        <span v-if="frame && frame.count > 1" class="wp-fname__stat" data-test="file-name-frame">
          frame {{ frame.frame + 1 }} of {{ frame.count }}
        </span>
      </div>
      <div class="wp-fname__path" data-test="file-name-preview">
        <template v-for="(f, i) in shown.folders" :key="i">
          <span class="wp-fname__folder"><i class="pi pi-folder" aria-hidden="true" />{{ f }}</span><span class="wp-fname__slash">/</span><wbr>
        </template><span class="wp-fname__file">{{ shown.file }}</span><span
          v-if="shown.file"
          v-tooltip="'Save Image adds the number and the ending.'"
          class="wp-fname__tail"
        >_00001_.png</span>
      </div>
      <div v-if="missing.length" class="wp-fname__warn" data-test="file-name-missing">
        <i class="pi pi-exclamation-triangle" aria-hidden="true" />
        Nothing sets {{ missing.map((m) => `$${m}`).join(", ") }}, so it is left out.
      </div>
    </div>

    <div v-if="lastNames.length" class="wp-fname__section" data-wp-part="last-run" data-wp-part-label="Last run">
      <div class="wp-fname__head">
        <span class="wp-fname__label">last run</span>
        <span v-if="lastNames.length > 1" class="wp-fname__stat">{{ lastNames.length }} names</span>
      </div>
      <ol class="wp-fname__names" data-test="file-name-last">
        <li v-for="(n, i) in listed" :key="i" v-tooltip="n" class="wp-fname__name">{{ n }}</li>
      </ol>
      <span v-if="lastNames.length > listed.length" class="wp-fname__stat">and {{ lastNames.length - listed.length }} more</span>
    </div>
  </div>
</template>

<style scoped>
.wp-fname {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 0;
  font: 11px var(--wp-font-sans, sans-serif);
  color: var(--wp-text);
}
.wp-fname--skipped { opacity: 0.45; }
.wp-fname__section { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.wp-fname__head { display: flex; align-items: center; gap: 6px; min-height: 16px; }
.wp-fname__label {
  flex: 1;
  font: 600 9px var(--wp-font-sans, sans-serif);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--wp-text-dim, var(--wp-text-muted));
}
.wp-fname__stat { font-size: 10px; color: var(--wp-text-muted); }
.wp-fname__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.wp-fname__row-label { font-size: 11px; color: var(--wp-text-muted); }
.wp-fname__number { width: 112px; }
.wp-fname__path {
  padding: 7px 8px;
  border: 1px solid var(--wp-border);
  border-radius: min(5px, var(--wp-radius-cap, 999px));
  background: var(--wp-bg2);
  font: 11px/1.7 var(--wp-font-mono, monospace);
  overflow-wrap: anywhere;
}
.wp-fname__folder { color: var(--wp-text-muted); }
.wp-fname__folder .pi { margin-right: 4px; font-size: 10px; color: var(--wp-accent-text, var(--wp-accent)); }
.wp-fname__slash { margin: 0 4px; color: var(--wp-text-dim, var(--wp-text-muted)); }
.wp-fname__file { color: var(--wp-text); font-weight: 600; }
.wp-fname__tail { color: var(--wp-text-dim, var(--wp-text-muted)); }
.wp-fname__warn { display: flex; align-items: baseline; gap: 6px; font-size: 11px; color: var(--wp-amber); }
.wp-fname__warn .pi { font-size: 10px; }
.wp-fname__names { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.wp-fname__name {
  font: 10px/1.5 var(--wp-font-mono, monospace);
  color: var(--wp-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

<script setup lang="ts">
/**
 * AiModelPicker: the chat composer's one chip for the model and how hard it
 * thinks (design A+). The chip shows the model (with its loaded dot), the
 * level's LevelMark and its short name; it pops when either changes. Its
 * panel lists the models (a search box once there are more than six) and,
 * under them, a LevelStrip with one cell per level this model takes
 * (`thinkingLevels`: 3 for an on/off model, up to 8 for Inkling's Minimal
 * to Max), with a line on what the chosen level means.
 *
 * Both are the same settings as Settings › AI assistant: it saves them
 * through `useAiConfig`, reads the model list from the server and the
 * levels from `useAiThinking`. It says what happened (a switched model
 * reads the chat again) through `note`.
 */
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import Button from "@/kit/Button.vue";
import LevelMark from "@/kit/LevelMark.vue";
import LevelStrip from "@/kit/LevelStrip.vue";
import Popover from "@/kit/Popover.vue";
import SearchInput from "@/kit/SearchInput.vue";
import { api } from "../../api/client";
import type { AiThinking } from "../../api/types";
import { useAiConfig } from "../../composables/useAiConfig";
import { useAiThinking } from "../../composables/useAiThinking";
import { modelState } from "../../utils/ai-models";
import { isThinking, thinkingLevels } from "../../utils/ai-thinking";

const props = withDefaults(defineProps<{
  /** An answer is running: nothing can change. */
  busy?: boolean;
  /** The chat has messages, so a new model reads it all again. */
  started?: boolean;
}>(), { busy: false, started: false });

const emit = defineEmits<{
  /** A line for under the header ("" clears it). */
  (e: "note", text: string): void;
  (e: "model", name: string): void;
}>();

const { config, save: saveConfig } = useAiConfig();
const { info: thinkingInfo, refresh: refreshThinking } = useAiThinking();

const open = ref(false);
const find = ref("");
const model = computed(() => config.value?.model ?? "");
const isLocal = computed(() => {
  const c = config.value;
  return c ? c.local ?? c.presets[c.provider].local : true;
});

/** Names that look like embedding models: they can't chat. */
const EMBED_NAME = /embed|bge|minilm|e5-|gte-|nomic|arctic/i;
const models = ref<string[]>([]);
/** The models the server has in memory now (null: it doesn't say). */
const loaded = ref<string[] | null>(null);

const rows = computed(() => {
  const names = models.value.filter((m) => !EMBED_NAME.test(m));
  const cur = model.value;
  if (cur && !names.includes(cur)) names.unshift(cur);
  const q = find.value.trim().toLowerCase();
  return names
    .filter((m) => !q || m.toLowerCase().includes(q))
    .map((m) => ({ name: m, ...modelState(m, isLocal.value, loaded.value) }));
});
const many = computed(() => models.value.length > 6);
const dot = computed(() => modelState(model.value, isLocal.value, loaded.value).dot);

let seq = 0;
async function loadModels(): Promise<void> {
  const mine = ++seq;
  try {
    const got = await api.ai.models();
    if (mine === seq) {
      models.value = got.models;
      loaded.value = got.loaded ?? null;
    }
  } catch {
    if (mine === seq) {
      models.value = []; // the chip still shows the current model
      loaded.value = null;
    }
  }
}
onMounted(() => { void loadModels(); });
// Another provider or server: its own models, not the last one's.
watch(() => [config.value?.provider, config.value?.base_url], (now, old) => {
  if (old[0] === undefined || (now[0] === old[0] && now[1] === old[1])) return;
  models.value = [];
  loaded.value = null;
  void loadModels();
});
// After each answer: what is in memory (the dots), and what the server
// learnt about the model's thinking (a refused level).
watch(() => props.busy, (busy, was) => {
  if (!was || busy) return;
  if (isLocal.value) void loadModels();
  void refreshThinking();
});
watch(open, (now) => { if (!now) find.value = ""; });

/** Settings › AI › Thinking levels, opened, for a model whose levels came
 *  out wrong (OpenAI-style servers, where they can be set by hand). */
const router = useRouter();
function editLevels(): void {
  open.value = false;
  void router?.push({ name: "settings", params: { section: "ai" }, hash: "#ai-thinking-levels" });
}

const thinking = computed<AiThinking>(() => config.value?.thinking ?? "auto");
const levels = computed(() => thinkingLevels(thinkingInfo.value, thinking.value));
const level = computed(() => levels.value.find((l) => l.value === thinking.value) ?? levels.value[0]);
const title = computed(() => [
  `${model.value} · ${isLocal.value ? "runs on your machine" : "sent to a cloud provider"}`,
  `Thinking: ${level.value?.label ?? ""}`,
  thinkingInfo.value?.note ?? "",
].filter(Boolean).join("\n"));

async function pickModel(name: string): Promise<void> {
  if (!name || name === model.value || props.busy) return;
  try {
    await saveConfig({ model: name });
    emit("model", name);
    // The provider's cache holds this chat for the old model only.
    emit("note", props.started
      ? `Now using ${name}. Its next answer reads this chat again from the start, so it may take longer. Start a new chat if it struggles.`
      : "");
  } catch (err) {
    emit("note", `Couldn't switch the model: ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function pickThinking(v: string): Promise<void> {
  if (!isThinking(v) || v === thinking.value || props.busy) return;
  try {
    await saveConfig({ thinking: v });
    emit("note", "");
  } catch (err) {
    emit("note", `Couldn't change thinking: ${err instanceof Error ? err.message : String(err)}`);
  }
}
</script>

<template>
  <span class="wp-ai-picker">
    <Popover v-model:open="open" label="Model and thinking" placement="top-start" class="wp-ai-picker__panel" data-test="ai-picker-panel">
      <template #trigger="{ props: t }">
        <Button
          v-bind="t"
          size="sm"
          variant="secondary"
          class="wp-ai-picker__chip"
          :disabled="busy"
          :data-local="isLocal ? 'true' : 'false'"
          :title="title"
          :aria-label="`Model ${model}, thinking ${level?.label ?? ''}`"
          data-test="ai-chat-model"
        >
          <span v-if="dot" class="wp-ai-picker__dot" :style="{ background: dot }" aria-hidden="true" />
          <span :key="model" class="wp-ai-picker__name wp-enter-pop">{{ model || "No model" }}</span>
          <span class="wp-ai-picker__sep" aria-hidden="true">·</span>
          <span :key="thinking" class="wp-ai-picker__level wp-enter-pop" :data-kind="level?.kind" data-test="ai-chat-thinking">
            <LevelMark :kind="level?.kind" :strength="level?.strength" :active="!busy" :size="16" />
            {{ level?.short }}
          </span>
          <i class="pi pi-chevron-down wp-ai-picker__caret" aria-hidden="true" />
        </Button>
      </template>

      <div class="wp-ai-picker__body">
        <SearchInput v-if="many" v-model="find" size="sm" placeholder="Find a model" aria-label="Find a model" />
        <p class="wp-ai-picker__label">Model</p>
        <div class="wp-ai-picker__models" role="listbox" aria-label="Models" data-test="ai-picker-models">
          <Button
            v-for="m in rows"
            :key="m.name"
            variant="ghost"
            size="sm"
            block
            role="option"
            class="wp-ai-picker__model"
            :aria-selected="m.name === model"
            :data-on="m.name === model || undefined"
            :title="m.title"
            :disabled="busy"
            data-test="ai-picker-model"
            @click="pickModel(m.name)"
          >
            <span class="wp-ai-picker__dot" :style="{ background: m.dot ?? 'transparent' }" aria-hidden="true" />
            <span class="wp-ai-picker__model-name">{{ m.name }}</span>
            <span v-if="m.meta" class="wp-ai-picker__meta">{{ m.meta }}</span>
            <i v-if="m.name === model" class="pi pi-check wp-ai-picker__tick" aria-hidden="true" />
          </Button>
          <p v-if="!rows.length" class="wp-ai-picker__empty">No model matches.</p>
        </div>
        <div class="wp-ai-picker__head">
          <p class="wp-ai-picker__label">Thinking</p>
          <Button
            v-if="thinkingInfo?.hand"
            variant="link"
            size="sm"
            class="wp-ai-picker__edit"
            data-test="ai-think-edit"
            hint="Set the levels this model takes by hand, in Settings"
            @click="editLevels"
          >Edit levels</Button>
        </div>
        <LevelStrip
          size="sm"
          :model-value="thinking"
          :levels="levels"
          :disabled="busy"
          aria-label="Thinking"
          test-prefix="ai-think"
          @update:model-value="pickThinking"
        />
        <p v-if="thinkingInfo?.note" class="wp-ai-picker__note">{{ thinkingInfo.note }}</p>
      </div>
    </Popover>
  </span>
</template>

<style scoped>
.wp-ai-picker { display: inline-flex; min-width: 0; max-width: 100%; }
.wp-ai-picker :deep(.wp-popover-anchor) { display: inline-flex; min-width: 0; max-width: 100%; }
.wp-ai-picker__chip { min-width: 0; max-width: 100%; }
/* Button wraps its slot in one label span: lay the chip's parts out in it. */
.wp-ai-picker__chip :deep(.wp-btn__label),
.wp-ai-picker__model :deep(.wp-btn__label) { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.wp-ai-picker__model :deep(.wp-btn__label) { flex: 1; gap: 8px; }
.wp-ai-picker__dot { display: inline-block; flex: none; width: 7px; height: 7px; border-radius: var(--wp-radius-cap, 999px); }
.wp-ai-picker__name { min-width: 0; max-width: 22ch; font-family: var(--wp-font-mono, monospace); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-ai-picker__sep { color: var(--wp-text-dim); }
.wp-ai-picker__level { display: inline-flex; align-items: center; gap: 4px; flex: none; color: var(--wp-accent-text); }
.wp-ai-picker__level[data-kind="auto"], .wp-ai-picker__level[data-kind="off"] { color: var(--wp-text-muted); }
.wp-ai-picker__caret { font-size: 10px; color: var(--wp-text-dim); }
/* Compact and padded: it opens from the composer, over the chat. */
.wp-ai-picker__body { display: flex; flex-direction: column; gap: 6px; width: min(280px, 86vw); padding: 10px; box-sizing: border-box; }
.wp-ai-picker__head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.wp-ai-picker__edit { font-size: 11px; }
.wp-ai-picker__label { margin: 4px 2px 0; font-size: 11px; font-weight: 600; color: var(--wp-text-muted); }
.wp-ai-picker__models { display: flex; flex-direction: column; gap: 1px; max-height: 200px; overflow-y: auto; }
.wp-ai-picker__model { justify-content: flex-start; gap: 8px; text-align: left; font-size: 12px; }
.wp-ai-picker__model[data-on] { background: color-mix(in srgb, var(--wp-accent) 14%, transparent); }
.wp-ai-picker__model-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-ai-picker__meta { font-size: 11px; color: var(--wp-text-dim); }
.wp-ai-picker__tick { font-size: 11px; color: var(--wp-accent-text); }
.wp-ai-picker__empty { margin: 4px 8px; font-size: 12px; color: var(--wp-text-dim); }
.wp-ai-picker__note { margin: 0 2px; font-size: 11px; line-height: 1.4; color: var(--wp-text-dim); }
</style>

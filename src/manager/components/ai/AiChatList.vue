<script setup lang="ts">
/**
 * AiChatList — the stored chats, inside the assistant drawer.
 *
 * Search looks at titles and what was said (server-side). Pinned chats come
 * first and are never pruned; the rest are grouped by when they were last
 * used. Rename and pin don't move a chat; delete asks inline first.
 */
import { inputEl } from "../../utils/kit-field-el";
import Banner from "@/kit/Banner.vue";
import Input from "@/kit/Input.vue";
import SearchInput from "@/kit/SearchInput.vue";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Button from "@/kit/Button.vue";
import ListRow from "@/kit/ListRow.vue";
import Skeleton from "@/kit/Skeleton.vue";
import { api } from "../../api/client";
import type { AiChatSummary } from "../../api/types";
import { chatDay, chatNote } from "../../utils/chat-changes";
import { plainMentions } from "../../utils/chat-completions";

const props = defineProps<{
  current: string | null;
  /** The open chat's change counts as they are now. */
  live?: { waiting: number; applied: number } | undefined;
  /** Changes when the open chat got an answer: the list is read again. */
  stamp?: number | string | undefined;
}>();
const emit = defineEmits<{
  (e: "pick", id: string): void;
  (e: "deleted", id: string): void;
}>();

const q = ref("");
const chats = ref<AiChatSummary[]>([]);
const loaded = ref(false);
const error = ref("");
const renaming = ref<string | null>(null);
const draft = ref("");
const confirming = ref<string | null>(null);
const renameBox = ref<HTMLInputElement | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
let asked = 0;

async function load(): Promise<void> {
  const mine = ++asked;
  try {
    const got = (await api.ai.chats(q.value.trim())).chats;
    if (mine !== asked) return;
    chats.value = got;
    error.value = "";
  } catch (err) {
    if (mine === asked) error.value = err instanceof Error ? err.message : String(err);
  } finally {
    if (mine === asked) loaded.value = true;
  }
}

watch(q, () => {
  clearTimeout(timer);
  timer = setTimeout(() => void load(), 200);
});
watch(() => props.stamp, () => void load());
onMounted(() => void load());
onBeforeUnmount(() => clearTimeout(timer));

const groups = computed(() => {
  const now = new Date();
  const out: Array<{ label: string; chats: AiChatSummary[] }> = [];
  const add = (label: string, c: AiChatSummary): void => {
    const g = out.find((x) => x.label === label);
    if (g) g.chats.push(c);
    else out.push({ label, chats: [c] });
  };
  for (const c of chats.value) add(c.pinned ? "Pinned" : chatDay(c.updated_at, now), c);
  return out;
});

async function pin(c: AiChatSummary): Promise<void> {
  try {
    await api.ai.patchChat(c.id, { pinned: !c.pinned });
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  }
}

function startRename(c: AiChatSummary): void {
  confirming.value = null;
  renaming.value = c.id;
  draft.value = plainMentions(c.title);
  void nextTick(() => renameBox.value?.select());
}

async function saveRename(c: AiChatSummary): Promise<void> {
  const title = draft.value.trim();
  renaming.value = null;
  if (!title || title === c.title) return;
  try {
    await api.ai.patchChat(c.id, { title });
    c.title = title;
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  }
}

function onRenameKey(ev: KeyboardEvent, c: AiChatSummary): void {
  if (ev.key === "Enter") {
    ev.preventDefault();
    void saveRename(c);
  } else if (ev.key === "Escape") {
    ev.stopPropagation();
    renaming.value = null;
  }
}

async function remove(c: AiChatSummary): Promise<void> {
  confirming.value = null;
  try {
    await api.ai.deleteChat(c.id);
    chats.value = chats.value.filter((x) => x.id !== c.id);
    emit("deleted", c.id);
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err);
  }
}

/** The open chat's cards change here first; its own count is the live one. */
function note(c: AiChatSummary): string {
  return chatNote(c.id === props.current && props.live ? { ...c, ...props.live } : c);
}
</script>

<template>
  <div class="wp-ai-chats" data-test="ai-chats">
    <SearchInput
      v-model="q"
      size="sm"
      placeholder="Search chats"
      aria-label="Search chats"
      data-test="ai-chats-search"
    />
    <Banner v-if="error" tone="danger" size="sm">{{ error }}</Banner>
    <Skeleton v-if="!loaded" :lines="5" label="Loading chats" class="wp-ai-chats__skel" data-test="ai-chats-skeleton" />
    <p v-else-if="!chats.length" class="wp-ai-chats__empty" data-test="ai-chats-empty">
      {{ q.trim() ? "No chat mentions that." : "No saved chats yet. Chats are kept once they have an answer." }}
    </p>
    <section v-for="g in groups" :key="g.label" class="wp-ai-chats__group">
      <h3 class="wp-ai-chats__label">{{ g.label }}</h3>
      <ul class="wp-ai-chats__list">
        <li
          v-for="c in g.chats"
          :key="c.id"
          class="wp-ai-chats__row"
          :data-current="c.id === props.current || undefined"
          data-test="ai-chats-row"
        >
          <template v-if="confirming === c.id">
            <span class="wp-ai-chats__ask">Delete "{{ plainMentions(c.title) }}"? This can't be undone.</span>
            <Button size="sm" data-test="ai-chats-keep" @click="confirming = null">Keep</Button>
            <Button variant="danger" size="sm" data-test="ai-chats-confirm" @click="remove(c)">Delete</Button>
          </template>
          <template v-else-if="renaming === c.id">
            <Input
              :ref="(c) => (renameBox = inputEl(c))"
              v-model="draft"
              size="sm"
              class="wp-ai-chats__rename"
              maxlength="120"
              aria-label="Chat title"
              data-test="ai-chats-rename-input"
              @keydown="onRenameKey($event, c)"
              @blur="saveRename(c)"
            />
          </template>
          <template v-else>
            <ListRow class="wp-ai-chats__open" :description="note(c)" :title="plainMentions(c.title)" data-test="ai-chats-open" @click="emit('pick', c.id)">{{ plainMentions(c.title) }}</ListRow>
            <span class="wp-ai-chats__tools">
              <Button
                variant="ghost"
                size="sm"
                :icon="c.pinned ? 'pi-bookmark-fill' : 'pi-bookmark'"
                :aria-label="c.pinned ? `Unpin ${c.title}` : `Pin ${c.title}`"
                :title="c.pinned ? 'Unpin' : 'Pin: kept at the top and never cleaned up'"
                :data-on="c.pinned || undefined"
                data-test="ai-chats-pin"
                @click="pin(c)"
              />
              <Button variant="ghost" size="sm" icon="pi-pencil" :aria-label="`Rename ${c.title}`" title="Rename" data-test="ai-chats-rename" @click="startRename(c)" />
              <Button variant="ghost" size="sm" icon="pi-trash" :aria-label="`Delete ${c.title}`" title="Delete" data-test="ai-chats-delete" @click="confirming = c.id" />
            </span>
          </template>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.wp-ai-chats__skel { padding: var(--wp-space-3) 0; }
.wp-ai-chats { display: flex; flex-direction: column; gap: 10px; }
.wp-ai-chats__empty { margin: 0; font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-chats__group { display: flex; flex-direction: column; gap: 2px; }
.wp-ai-chats__label {
  margin: 4px 0 2px; font-size: 11px; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.04em; color: var(--wp-text-dim);
}
.wp-ai-chats__list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.wp-ai-chats__row {
  display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 2px 4px 2px 0;
  border-radius: min(6px, var(--wp-radius-cap, 999px));
}
.wp-ai-chats__row:hover, .wp-ai-chats__row:focus-within { background: var(--wp-bg-2); }
.wp-ai-chats__row[data-current] { background: color-mix(in oklab, var(--wp-accent-500) 14%, var(--wp-bg-2)); }
.wp-ai-chats__open { flex: 1; min-width: 0; width: auto; }
.wp-ai-chats__tools { display: inline-flex; gap: 2px; opacity: 0; }
.wp-ai-chats__row:hover .wp-ai-chats__tools, .wp-ai-chats__row:focus-within .wp-ai-chats__tools { opacity: 1; }
.wp-ai-chats__tools:has([data-on]) { opacity: 1; }
/* Hidden tools take no room, so the title gets the whole row. */
@media (hover: hover) {
  .wp-ai-chats__row:not(:hover, :focus-within) .wp-ai-chats__tools:not(:has([data-on])) { width: 0; overflow: hidden; }
}
@media (hover: none) { .wp-ai-chats__tools { opacity: 1; } }
.wp-ai-chats__tools [data-on] { color: var(--wp-accent-text); }
.wp-ai-chats__rename { flex: 1; margin: 4px 0 4px 8px; }
.wp-ai-chats__ask { flex: 1; min-width: 0; padding-left: 8px; font-size: 12px; overflow-wrap: anywhere; }
</style>

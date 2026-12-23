<script setup lang="ts">
/**
 * IdentityCard
 *
 * Shared identity sub-form used by all six module editors. Mirrors the
 * `IdentityCard` helper in the prototype `screens/editors.jsx`. Wraps the
 * common name / category / description / tags fields, plus an optional
 * `$varBinding` input that auto-tracks the (slugified) name until the user
 * edits it.
 *
 * The parent owns the values; this component is dumb and emits patches.
 */
import { computed, nextTick, ref, watch } from "vue";
import FoldCard from "./FoldCard.vue";
import Field from "@/kit/Field.vue";
import Input from "@/kit/Input.vue";
import Textarea from "@/kit/Textarea.vue";
import Select, { type SelectOption } from "@/kit/Select.vue";
import Chip from "@/kit/Chip.vue";
import Button from "@/kit/Button.vue";
import WpSwitch from "@/kit/WpSwitch.vue";
import { useCategoryStore } from "../stores/categoryStore";
import { useUiStore } from "../stores/uiStore";
import { categorySelectOptions } from "../utils/category-options";
import { toIdentifier } from "../utils/slug";
import AiDescribePanel from "./ai/AiDescribePanel.vue";
import { useAiConfig } from "../composables/useAiConfig";
import type { AiDescribeKind } from "../api/types";

interface Props {
  /** The item is in the library already. Only then may the card start folded
   *  (Settings › Editing › Details in editors): a new item needs its name. */
  saved?: boolean;
  name: string;
  description: string;
  categoryId: string | null;
  tags: string[];
  /** Optional `$var` binding (Wildcard editor uses this slot). */
  varBinding?: string | null;
  varBindingError?: string;
  varBindingHint?: string;
  /** When true, render the description Textarea. */
  showDescription?: boolean;
  /**
   * NSFW flag stamped onto the row (engine migration 015). The
   * IdentityCard exposes a Toggle so the author of any module/bundle
   * can mark their own row as adult content; the same field is also
   * auto-stamped at install time when a community post carries
   * `content_rating='nsfw'`. Default 'safe'.
   */
  contentRating?: "safe" | "nsfw";
  /**
   * Whether to render the NSFW toggle. Default true. Editors whose
   * underlying table lacks a `content_rating` column (templates --
   * migration 015 only covers modules + bundles) pass false to hide
   * the toggle entirely.
   */
  showContentRating?: boolean;
  /**
   * What the item is, for the AI "Describe" button. With both set and the
   * assistant on, the card offers a description and tags written from
   * `aiPayload()` (read on demand, so unsaved edits count).
   */
  aiKind?: AiDescribeKind;
  aiPayload?: () => unknown;
}

const props = withDefaults(defineProps<Props>(), {
  varBinding: null,
  varBindingError: "",
  varBindingHint: "Reference this in templates as $name. Auto-derived from the name unless you customize it.",
  showDescription: true,
  contentRating: "safe",
  showContentRating: true,
});

const emit = defineEmits<{
  "update:name": [value: string];
  "update:description": [value: string];
  "update:categoryId": [value: string | null];
  "update:tags": [value: string[]];
  "update:varBinding": [value: string];
  "update:contentRating": [value: "safe" | "nsfw"];
}>();

const isNsfw = computed(() => props.contentRating === "nsfw");

const ai = useAiConfig();
const aiOpen = ref(false);
const aiAvailable = computed(() => !!props.aiKind && !!props.aiPayload && !!ai.config.value?.enabled);
function onAiApply(patch: { description?: string; addTags: string[] }): void {
  if (patch.description !== undefined) emit("update:description", patch.description);
  const next = [...props.tags, ...patch.addTags.filter((t) => !props.tags.includes(t))];
  if (next.length !== props.tags.length) emit("update:tags", next);
  aiOpen.value = false;
}
function onNsfwToggle(next: boolean) {
  emit("update:contentRating", next ? "nsfw" : "safe");
}

const categoryStore = useCategoryStore();
const category = computed(() => categoryStore.items.find((c) => c.id === props.categoryId) ?? null);

const unfolded = ref(!props.saved || useUiStore().editorDetails === "open");
/** Something in here has to be fixed before Save works: a folded card would
 *  hide it. An editor that is still loading has no name yet, which is fine. */
const named = ref(!!props.name.trim());
watch(() => props.name, (n) => { if (n.trim()) named.value = true; });
const broken = computed(() => !!props.varBindingError || (named.value && !props.name.trim()));
const open = computed({
  get: () => unfolded.value || broken.value,
  set: (v) => { unfolded.value = v; },
});

const categoryOptions = computed<SelectOption[]>(() => categorySelectOptions(categoryStore.items, "None"));

// `varBinding` auto-tracks slugified name until the user touches it.
const varTouched = ref(false);
watch(
  () => props.varBinding,
  (v) => {
    // If parent supplied a non-default value at mount, treat it as touched.
    if (v && v !== toIdentifier(props.name)) varTouched.value = true;
  },
  { immediate: true },
);

function onName(v: string | number) {
  const next = String(v ?? "");
  emit("update:name", next);
  if (props.varBinding != null && !varTouched.value) {
    emit("update:varBinding", toIdentifier(next));
  }
}

function onVarBinding(v: string | number) {
  varTouched.value = true;
  const cleaned = String(v ?? "").toLowerCase().replace(/[^a-z0-9_]/g, "");
  emit("update:varBinding", cleaned);
}

// Tag chip-input — Enter adds, X removes. No autocomplete (prototype's
// `TagInput` is plain). Wave-5 may add a suggestion popover.
const tagDraft = ref("");
function addTag() {
  const t = tagDraft.value.trim();
  if (!t) return;
  if (props.tags.includes(t)) {
    tagDraft.value = "";
    return;
  }
  emit("update:tags", [...props.tags, t]);
  tagDraft.value = "";
}
function removeTag(t: string) {
  emit("update:tags", props.tags.filter((x) => x !== t));
}

const describer = ref<InstanceType<typeof AiDescribePanel> | null>(null);

/** Describe opens inside the card, so it unfolds it. */
function toggleDescribe(): void {
  aiOpen.value = !(aiOpen.value && open.value);
  if (aiOpen.value) unfolded.value = true;
}

/** The chat's `use_panel` "describe": open Describe and ask there. */
async function describe(text: string): Promise<string> {
  if (!aiAvailable.value) return "couldn't: the assistant is off for this item";
  unfolded.value = true;
  aiOpen.value = true;
  await nextTick();
  return describer.value ? describer.value.run(text) : "couldn't: Describe didn't open";
}

defineExpose({ describe });
</script>

<template>
  <FoldCard v-model:open="open" title="Identity" edit-label="Edit details" toggle-test="identity-fold">
    <template #summary>
      <strong class="identity-sum__name" data-test="identity-summary" data-ai-anchor="details" data-ai-label="Name, category, tags and description (folded: Edit details opens them)">{{ name || "Untitled" }}</strong>
      <span v-if="varBinding" class="identity-sum__var wp-mono">${{ varBinding }}</span>
      <Chip v-if="category" :color="category.color ?? undefined" :icon="category.icon ?? undefined" size="sm">{{ category.name }}</Chip>
      <Chip v-if="showContentRating && isNsfw" tone="danger" size="sm">NSFW</Chip>
      <Chip v-for="t in tags" :key="t" size="sm">{{ t }}</Chip>
      <span v-if="showDescription && description" class="identity-sum__desc" :title="description">{{ description }}</span>
    </template>
    <template v-if="aiAvailable" #actions>
      <Button
        size="sm"
        :variant="aiOpen && open ? 'secondary' : 'ghost'"
        icon="pi-microchip-ai"
        data-test="identity-ai" data-ai-anchor="describe-ai" data-ai-label="AI: suggest a name, description and tags"
        title="Write a description and tags with AI"
        @click="toggleDescribe"
      >Describe</Button>
    </template>
    <AiDescribePanel
      v-if="aiOpen && aiAvailable && aiKind && aiPayload"
      ref="describer"
      :kind="aiKind"
      :name="name"
      :description="description"
      :tags="tags"
      :payload="aiPayload"
      @apply="onAiApply"
      @close="aiOpen = false"
    />
    <div class="identity-grid">
      <div v-if="$slots.nameLeading" class="identity-name-row">
        <slot name="nameLeading" />
        <Field label="Name" class="identity-name-row__field">
          <Input
            :model-value="name"
            placeholder="e.g. Hair Color"
            data-test="identity-name"
            @update:model-value="onName"
          />
        </Field>
      </div>
      <Field v-else label="Name">
        <Input
          :model-value="name"
          placeholder="e.g. Hair Color"
          data-test="identity-name"
          @update:model-value="onName"
        />
      </Field>

      <Field label="Category">
        <Select
          :model-value="categoryId"
          :options="categoryOptions"
          placeholder="None"
          clearable
          aria-label="Category"
          data-test="identity-category" data-ai-anchor="category" data-ai-label="Category"
          @update:model-value="(v) => emit('update:categoryId', (v as string | null) ?? null)"
        />
      </Field>

      <Field
        v-if="varBinding != null"
        label="Variable name"
        :hint="varBindingError ? undefined : varBindingHint"
        :error="varBindingError"
        class="identity-grid__full"
      >
        <div class="wp-input-group">
          <span class="wp-input-group__affix wp-input-group__affix--prefix" aria-hidden="true">$</span>
          <Input
            class="wp-mono"
            :model-value="varBinding ?? ''"
            placeholder="hair_color"
            data-test="identity-var-binding"
            @update:model-value="onVarBinding"
          />
        </div>
      </Field>

      <Field
        v-if="showDescription"
        label="Description"
        class="identity-grid__full"
      >
        <Textarea
          :model-value="description"
          :rows="3"
          placeholder="What does this module do?"
          aria-label="Description"
          data-test="identity-description" data-ai-anchor="description" data-ai-label="Description"
          @update:model-value="(v) => emit('update:description', v)"
        />
      </Field>

      <Field label="Tags" class="identity-grid__full">
        <div class="identity-tags">
          <Input
            v-model="tagDraft"
            placeholder="Type a tag and press Enter…"
            data-test="identity-tag-input" data-ai-anchor="tags" data-ai-label="Library tags"
            @keydown.enter.prevent="addTag"
          />
          <Button
            variant="secondary"
            icon="pi-plus"
            data-test="identity-tag-add"
            @click="addTag"
          >Add</Button>
        </div>
        <div v-if="tags.length" class="identity-tag-list" data-test="identity-tag-list">
          <Chip
            v-for="t in tags"
            :key="t"
            tone="accent"
            removable
            @remove="removeTag(t)"
          >{{ t }}</Chip>
        </div>
      </Field>

      <Field
        v-if="showContentRating"
        label="Content rating"
        hint="Marks this entry as adult content. Community posts you install carry this automatically."
        class="identity-grid__full"
      >
        <WpSwitch
          size="md"
          :model-value="isNsfw"
          label="Mark as NSFW (18+)"
          aria-label="Mark as NSFW"
          data-test="identity-nsfw-toggle"
          @update:model-value="onNsfwToggle"
        />
      </Field>
    </div>
  </FoldCard>
</template>

<style scoped>
.identity-sum__name { font-size: var(--wp-text-md); font-weight: 600; overflow-wrap: anywhere; }
.identity-sum__var { color: var(--wp-info); font-size: var(--wp-text-sm); }
.identity-sum__desc {
  flex: 1 1 200px;
  min-width: 0;
  overflow: hidden;
  color: var(--wp-text-muted);
  font-size: var(--wp-text-sm);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.identity-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--wp-space-5);
}
.identity-grid__full {
  grid-column: 1 / -1;
}
.identity-tags {
  display: flex;
  gap: var(--wp-space-3);
  align-items: stretch;
}
.identity-tags > :first-child { flex: 1; }
/* Name + leading slot — swatch aligns to the bottom (= input bottom)
 * so the "Name" label above the input is not stretched over the
 * swatch as well. */
.identity-name-row {
  display: flex;
  align-items: flex-end;
  gap: var(--wp-space-4);
}
.identity-name-row__field { flex: 1; min-width: 0; }
.identity-tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--wp-space-3);
  margin-top: var(--wp-space-3);
}
</style>

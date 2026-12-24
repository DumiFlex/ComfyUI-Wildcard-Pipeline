<script setup lang="ts">
/**
 * CombineEditor — Wave 4 port of `CombineEditor` in `screens/editors.jsx`.
 *
 * Sections:
 *  1. Identity
 *  2. Template + output ($output_var input + RichTextInput multiline)
 *  3. Detected inputs chip list
 *  4. Live preview
 *
 * Send-to-negative (schema v8): an optional Negative field ($vars + {a|b})
 * plus a read-only "Carries" line listing the negatives the phrase inherits
 * from the $vars its template reads, looked up in the library.
 */
import { computed, onMounted, ref, watch } from "vue";
import type { BreadcrumbItem } from "../components/Breadcrumb.types";
import type { SaveState } from "../components/EditorFrame.types";
import { useRouter } from "vue-router";
import EditorFrame from "../components/EditorFrame.vue";
import SendToTestRunner from "../components/SendToTestRunner.vue";
import IdentityCard from "../components/IdentityCard.vue";
import { usePanelAction, viaPanel } from "../composables/usePanelAction";
import Card from "@/kit/Card.vue";
import Input from "@/kit/Input.vue";
import Button from "@/kit/Button.vue";
import CommunityRowActions from "../components/CommunityRowActions.vue";
import DraftBanner from "../components/DraftBanner.vue";
import Field from "@/kit/Field.vue";
import Chip from "@/kit/Chip.vue";
import RichTextInput from "../components/RichTextInput.vue";
import RichTextPreview from "../components/RichTextPreview.vue";
import NegativeField from "../components/NegativeField.vue";
import AiTextPanel from "../components/ai/AiTextPanel.vue";
import { useAiConfig } from "../composables/useAiConfig";
import { isBlankNegative, libraryVarNegatives, type VarNegativeSource } from "../utils/negatives";
import { tokenizeRich } from "../../widgets/richTokenize";
import ConfirmModal from "@/kit/ConfirmModal.vue";
import { useToast } from "@/kit/useToast";
import { useUnsavedGuard } from "../composables/useUnsavedGuard";
import { useEditorShortcuts } from "../composables/useEditorShortcuts";
import { useEditorDraft } from "../composables/useEditorDraft";
import {
  registerOpenEditor, draftCreateId, draftSaved, type StagedDraft,
} from "../composables/useOpenEditor";
import { useReturnTo } from "../composables/useReturnTo";
import { useModuleStore } from "../stores/moduleStore";
import { useCategoryStore } from "../stores/categoryStore";
import { useRecentStore } from "../stores/recentStore";
import { toIdentifier } from "../utils/slug";
import { validateVariableName } from "../validation/names";
import {
  buildLibraryVarProducers,
  buildWildcardRefData,
  collectLibraryVarHints,
  collectLibraryWildcardRefs,
  type VarHint,
} from "../utils/library-suggestions";
import type { VarProducerLike } from "../components/RefChip.vue";
import { appendSnapshot, readHistory } from "../utils/history";
import type { VersionNow } from "../utils/version-diff";
import { useCascadeStore } from "../cascade/cascade-store";
import { useCascadeApply } from "../cascade/useCascadeApply";
import { registerCascadeUndo } from "../cascade/undo-stack-integration";
import CascadeConfirmDialog from "../cascade/CascadeConfirmDialog.vue";
import CascadeRenameDialog from "../cascade/CascadeRenameDialog.vue";
import { useResolveWarnings } from "../composables/useResolveWarnings";
import type { ResolveWarning } from "../utils/resolveTokens";
import type {
  CombinePayload,
  ModuleHistoryEntry,
} from "../api/types";

const props = defineProps<{ id?: string }>();
const router = useRouter();
const moduleStore = useModuleStore();
const currentRow = computed(() =>
  props.id ? moduleStore.catalog.find((m) => m.id === props.id) ?? null : null,
);
const categoryStore = useCategoryStore();
const toast = useToast();
const recent = useRecentStore();
const { resolveReturnTo } = useReturnTo();
const cascade = useCascadeStore();
const cascadeApply = useCascadeApply();
const resolveWarnings = useResolveWarnings();

const cascadeDialogOpen = ref(false);

// Rename dialog: opened when save detects outputVar changed on existing combine.
const outputVarRenameOpen = ref(false);
// The outputVar as it was last saved to the server (for rename detection).
const savedOutputVar = ref<string>("");
// Pending save args accumulated before the rename intercept.
const pendingSavePayload = ref<{ payload: CombinePayload; historyNext: ModuleHistoryEntry[] } | null>(null);

const cascadeRefs = computed(() => {
  if (!props.id) return [];
  return cascade.refsTo("combine", props.id);
});

async function onEntityDeleteClick(): Promise<void> {
  if (!props.id) return;
  // Always confirm — see WildcardEditor for the rationale.
  cascadeDialogOpen.value = true;
}

function onCascadeDialogConfirmed(result: { undo_entry_id: string; affected_count: number }): void {
  cascadeDialogOpen.value = false;
  moduleStore.removeLocal(props.id!);
  const undoId = result.undo_entry_id;
  const count = result.affected_count;
  toast.push({
    severity: "success",
    summary: `"${name.value}" deleted`,
    detail: count > 0 ? `Updated ${count} reference${count === 1 ? "" : "s"}` : undefined,
    life: 5000,
    action: {
      label: "Undo",
      run: async () => {
        const undoResult = await cascadeApply.undo(undoId);
        if (!undoResult.ok) {
          toast.push({ severity: "error", summary: "Undo failed", detail: undoResult.error, life: 4000 });
        } else {
          toast.push({ severity: "info", summary: `"${name.value}" restored`, life: 3000 });
        }
      },
    },
  });
  router.push(resolveReturnTo("/combines"));
}

async function onOutputVarRenameConfirmed(result: {
  undo_entry_id: string;
  new_name: string;
  broken_refs?: Array<{ kind: string; id: string; name: string }>;
}): Promise<void> {
  outputVarRenameOpen.value = false;

  // Register undo handle + show toast.
  const oldName = savedOutputVar.value;
  // Sync the local baseline so subsequent edits compare against the renamed
  // value, not the pre-rename one (otherwise the editor thinks the user
  // re-renamed on the next save).
  savedOutputVar.value = result.new_name;
  const undoHandle = registerCascadeUndo(result.undo_entry_id, `Renamed $${oldName}`);
  toast.push({
    severity: "success",
    summary: `Output variable renamed`,
    life: 5000,
    action: {
      label: "Undo",
      run: async () => {
        const undoResult = await undoHandle.undo();
        if (!undoResult.ok) {
          toast.push({ severity: "error", summary: "Undo failed", detail: undoResult.error, life: 4000 });
        } else {
          toast.push({ severity: "info", summary: `Rename reversed`, life: 3000 });
        }
      },
    },
  });

  // Push broken_refs if the user opted out of cascade.
  if (result.broken_refs?.length) {
    const warnings: ResolveWarning[] = result.broken_refs.map((ref) => ({
      type: "cascade_broken_ref",
      severity: "warn" as const,
      module_id: ref.id,
      source_field: "rename-opt-out",
      position: 0,
      token_index: null,
      detail: { rename_target_id: result.undo_entry_id, broken_ref_kind: ref.kind, broken_ref_name: ref.name },
      message: `Ref to renamed combine output_var may be broken (rename without cascade was selected)`,
    }));
    resolveWarnings.push(warnings);
  }

  // Proceed with the pending save now that the rename is committed server-side.
  if (pendingSavePayload.value && props.id) {
    const { payload, historyNext } = pendingSavePayload.value;
    pendingSavePayload.value = null;
    savedOutputVar.value = payload.output_var;
    setSaveState("saving");
    saving.value = true;
    try {
      await moduleStore.update(props.id, {
        name: name.value,
        description: description.value,
        category_id: categoryId.value,
        tags: tags.value,
        content_rating: contentRating.value,
        payload: { ...(payload as unknown as Record<string, unknown>), history: historyNext },
      });
      historyEntries.value = historyNext;
      recent.push({ id: props.id, kind: "combine", name: name.value });
      draft.discard();
      setSaveState("saved", 1500);
      baseline.value = snapshot();
      router.push(resolveReturnTo("/combines"));
    } catch (e) {
      saveError.value = e instanceof Error ? e.message : String(e);
      setSaveState("error", 3000);
      toast.push({ severity: "error", summary: "Save failed", detail: saveError.value, life: 4000 });
    } finally {
      saving.value = false;
    }
  }
}

function onOutputVarRenameCancelled(): void {
  outputVarRenameOpen.value = false;
  pendingSavePayload.value = null;
  // User cancelled the rename dialog — restore saving state to idle.
  saving.value = false;
  setSaveState("idle");
}

const name = ref("");
const description = ref("");
const categoryId = ref<string | null>(null);
const tags = ref<string[]>([]);
const contentRating = ref<"safe" | "nsfw">("safe");
const template = ref("");
/** The phrase's own negative; "" = none (stored as an absent key). */
const negative = ref("");
const outputVar = ref("");
const outputVarTouched = ref(false);
const outputVarError = ref("");
const saving = ref(false);
const saveState = ref<SaveState>("idle");
const saveError = ref<string>("");
let saveStateTimer: ReturnType<typeof setTimeout> | null = null;

function setSaveState(next: SaveState, ttl?: number): void {
  if (saveStateTimer) { clearTimeout(saveStateTimer); saveStateTimer = null; }
  saveState.value = next;
  if (ttl && (next === "saved" || next === "error")) {
    saveStateTimer = setTimeout(() => {
      if (saveState.value === next) saveState.value = "idle";
    }, ttl);
  }
}
const isEdit = computed(() => !!props.id);
/** False until an existing item has loaded: the frame draws its skeleton
 *  instead of an empty form (and holds Save) meanwhile. */
const loaded = ref(!props.id);
const historyEntries = ref<ModuleHistoryEntry[]>([]);

// Unsaved-changes guard
const baseline = ref<string>("");

/** Built once per change, shared by the dirty check and the draft autosave. */
const currentSnapshot = computed(buildSnapshot);
function snapshot(): string {
  return currentSnapshot.value;
}

function buildSnapshot(): string {
  return JSON.stringify({
    name: name.value,
    description: description.value,
    categoryId: categoryId.value,
    tags: tags.value,
    template: template.value,
    negative: negative.value,
    outputVar: outputVar.value,
  });
}

const ai = useAiConfig();
const aiOpen = ref(false);
/** The AI panel holds an answer the user hasn't used yet. */
const aiPending = ref(false);
function useAiTemplate(p: Record<string, unknown>): void {
  if (typeof p.template === "string") template.value = p.template;
  negative.value = typeof p.negative === "string" ? p.negative : "";
}

const { showConfirm, dirty, onConfirmLeave, onCancelLeave } = useUnsavedGuard(
  () => aiPending.value || snapshot() !== baseline.value,
  () => draft.discard()
);

/** Load a stored payload into the editor (saved row or chat draft). An empty
 *  output var falls back to the item's name, as a new combine's does. */
function loadPayload(p: Partial<CombinePayload>, itemName: string): void {
  template.value = p.template ?? "";
  negative.value = p.negative ?? "";
  const o = (p.output_var ?? "").replace(/^\$+/, "");
  if (o.trim()) {
    outputVar.value = o;
    outputVarTouched.value = true;
  } else {
    outputVar.value = toIdentifier(itemName);
  }
}

// The chat reads and edits this item's info here; an existing item's payload
// stays on Save. A new item takes the payload of a draft the chat staged.
const fillFromChat = registerOpenEditor({
  id: props.id, type: "combine", dirty: () => dirty.value,
  rebase: () => { baseline.value = snapshot(); },
  name, description, tags, categoryId, contentRating,
  ...(props.id ? {} : {
    setPayload: (p: Record<string, unknown>) => loadPayload(p as Partial<CombinePayload>, name.value),
  }),
});
// The chat's `use_panel`: Describe, or ask the Draft with AI panel.
const identityCard = ref<InstanceType<typeof IdentityCard> | null>(null);
const aiPanelRef = ref<InstanceType<typeof AiTextPanel> | null>(null);
usePanelAction({ id: () => props.id, identity: identityCard, panels: { draft: viaPanel(aiOpen, aiPanelRef) } });
/** The chat's draft this new combine was opened with (Save creates it at the
 *  id the card reserved and marks the card applied). */
let chatDraft: StagedDraft | null = null;

const draft = useEditorDraft({
  kind: "combine",
  id: props.id ?? "new",
  dirty,
  snapshot,
});

function applyDraft(): void {
  const snap = draft.restore();
  if (!snap) return;
  try {
    const parsed = JSON.parse(snap) as {
      name: string;
      description: string;
      categoryId: string | null;
      tags: string[];
      template: string;
      negative?: string;
      outputVar: string;
    };
    name.value = parsed.name;
    description.value = parsed.description;
    categoryId.value = parsed.categoryId;
    tags.value = parsed.tags;
    template.value = parsed.template;
    negative.value = parsed.negative ?? "";
    outputVar.value = parsed.outputVar;
    outputVarTouched.value = true;
  } catch {
    toast.push({ severity: "error", summary: "Draft restore failed", life: 3000 });
  }
}

const PLACEHOLDER = "$first_name, a $age-year-old with $hair_color hair";

watch(name, (next) => {
  if (!outputVarTouched.value) {
    outputVar.value = toIdentifier(next);
  }
});

function onOutputVarInput(value: string) {
  outputVarTouched.value = true;
  outputVar.value = (value ?? "").replace(/^\$+/, "").replace(/[^a-zA-Z0-9_]/g, "");
  if (outputVarError.value) outputVarError.value = "";
}

// Library var hints for the `$var` autocomplete dropdown — extracted
// to `utils/library-suggestions.ts` (2026-05-09 cycle) so combine,
// derivation, and wildcard editors share one walker. The kind tag on
// each hint feeds the autocomplete row's color hash.
const varHints = computed<VarHint[]>(
  () => collectLibraryVarHints(moduleStore, props.id),
);

const varSuggestions = computed<string[]>(() => varHints.value.map((h) => h.label));

/** `$var` → the library modules that bind it, for the template's chip hover
 *  cards. Names the first and reports how many others share the name; the
 *  library has no execution order, so it can't say which one would win. */
const varProducers = computed<Map<string, VarProducerLike>>(() => {
  const out = new Map<string, VarProducerLike>();
  for (const [name, refs] of buildLibraryVarProducers(moduleStore, props.id)) {
    const first = refs[0];
    out.set(name, {
      kind: first.kind,
      moduleName: first.name,
      moduleId: first.id,
      // Axes come off the FIRST binder. With several modules binding one name
      // the library has no execution order to pick a winner, so completing
      // against the first is a guess — but a guess that names a real axis on a
      // real module beats offering nothing.
      axes: first.axes,
      shadowed: refs.length - 1,
      siblingLabel: "library module",
    });
  }
  return out;
});
// `@{}` nested refs (schema v17): the template and the negative pick from
// wildcards like a wildcard option's refs, so both get the same `@`
// autocomplete, chips and step-2 sub-category picker, built ONCE from the
// catalog by the shared walker the wildcard + derivation editors use.
const refData = computed(() => buildWildcardRefData(moduleStore.catalog));
const uuidToName = computed(() => refData.value.uuidToName);
const refSuggestions = computed(() =>
  collectLibraryWildcardRefs(moduleStore, props.id, refData.value.uuidToName),
);
const hintByLabel = computed<Map<string, VarHint>>(() => {
  const m = new Map<string, VarHint>();
  for (const h of varHints.value) m.set(h.label, h);
  return m;
});

const detected = computed<string[]>(() => {
  const tokens = tokenizeRich(template.value);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tokens) {
    if (t.kind === "var" && t.meta?.name) {
      if (!seen.has(t.meta.name)) { seen.add(t.meta.name); out.push(t.meta.name); }
    }
  }
  return out;
});

/**
 * What the phrase brings into the negative prompt: for each `$var` the
 * TEMPLATE reads (in template order), the negatives library modules file under
 * that name, plus the combine's own. `$vars` inside the negative field add
 * their text but not their negatives, so only template vars are walked.
 *
 * The editor has no roll to read, so this is the library's view — "could ride
 * along" — and a wildcard whose options differ is summarised by count.
 */
interface CarriedNegative {
  key: string;
  varName: string;
  text: string;
  /** Hover text: which module files it, and every text when summarised. */
  title: string;
}
const carries = computed<CarriedNegative[]>(() => {
  const out: CarriedNegative[] = [];
  for (const v of detected.value) {
    const sources: VarNegativeSource[] = libraryVarNegatives(moduleStore.catalog, v, props.id);
    for (const src of sources) {
      const summarised = src.kind === "wildcard" && src.texts.length > 1;
      out.push({
        key: `${v}:${src.moduleId}`,
        varName: v,
        text: summarised
          ? `${src.optionsWithNegative ?? src.texts.length} of ${src.optionCount ?? "?"} options`
          : src.texts[0],
        title: `${src.moduleName} (${src.kind.replace("_", " ")})${summarised ? ": " + src.texts.join(" · ") : ""}`,
      });
    }
  }
  return out;
});

onMounted(async () => {
  await Promise.all([categoryStore.fetchAll(), moduleStore.ensureCatalog()]);
  if (props.id) {
    try {
      const row = await moduleStore.get(props.id);
      name.value = row.name;
      description.value = row.description;
      categoryId.value = row.category_id;
      tags.value = row.tags;
      contentRating.value = row.content_rating ?? "safe";
      loadPayload(row.payload as Partial<CombinePayload>, row.name);
      savedOutputVar.value = outputVar.value;
      historyEntries.value = readHistory(row.payload);
      recent.push({ id: props.id, kind: "combine", name: name.value });
    } catch {
      toast.push({ severity: "error", summary: "Combine not found" });
      router.replace("/combines");
    }
  }
  loaded.value = true;
  baseline.value = snapshot();
  // "Open in editor" on a chat card: the proposed combine, unsaved.
  if (!props.id) {
    chatDraft = fillFromChat();
    chatDraftNote(chatDraft);
  }
});

function chatDraftNote(d: StagedDraft | null): void {
  if (!d) return;
  toast.push({
    severity: "info",
    summary: "From the assistant",
    detail: d.newCategory
      ? `Check it and Save to keep it. It suggested a new category, "${d.newCategory}": create it from the Category picker if you want it.`
      : "Check it and Save to keep it.",
  });
}

function applyRestore(entry: ModuleHistoryEntry): void {
  name.value = entry.name;
  description.value = entry.description ?? "";
  categoryId.value = entry.category_id ?? null;
  tags.value = entry.tags ? [...entry.tags] : [];
  const p = (entry.payload ?? {}) as Partial<CombinePayload>;
  template.value = p.template ?? "";
  negative.value = p.negative ?? "";
  const o = (p.output_var ?? "").replace(/^\$+/, "");
  if (o.trim()) {
    outputVar.value = o;
    outputVarTouched.value = true;
  } else {
    outputVar.value = toIdentifier(entry.name);
    outputVarTouched.value = false;
  }
  toast.push({
    severity: "info",
    summary: "Version restored",
    detail: `Restored from ${new Date(entry.saved_at).toLocaleString()}; click Save to commit.`,
    life: 4000,
  });
}

/** The payload as Save stores it. */
function currentPayload(output = outputVar.value.trim() || toIdentifier(name.value)): CombinePayload {
  return {
    template: template.value,
    output_var: output,
    input_vars: [...detected.value],
    // Empty negative → absent key, so v8 is stamped only when it is used.
    ...(isBlankNegative(negative.value) ? {} : { negative: negative.value }),
  };
}

/** The item as it is in the editor now, for Version history. */
function versionNow(): VersionNow {
  return {
    type: "combine", name: name.value, description: description.value, category_id: categoryId.value,
    tags: tags.value, payload: currentPayload() as unknown as Record<string, unknown>,
  };
}

async function save() {
  if (!name.value.trim()) {
    toast.push({ severity: "warn", summary: "Name required" });
    return;
  }
  const finalOutput = outputVar.value.trim() || toIdentifier(name.value);
  const outputVarErr = validateVariableName(finalOutput);
  if (outputVarErr) {
    outputVarError.value = outputVarErr;
    toast.push({ severity: "warn", summary: "Invalid output variable" });
    return;
  }
  outputVarError.value = "";
  setSaveState("saving");
  saving.value = true;
  try {
    const payload = currentPayload(finalOutput);
    const newPayload = payload as unknown as Record<string, unknown>;
    if (isEdit.value && props.id) {
      // Rename intercept: if the output_var changed, open CascadeRenameDialog
      // so the user can cascade-update all downstream references before saving.
      // The rename dialog calls cascade-apply on the server; after confirmed we
      // proceed with the regular moduleStore.update below.
      if (finalOutput !== savedOutputVar.value && savedOutputVar.value) {
        const prev = await moduleStore.get(props.id);
        const nextHistory = appendSnapshot(
          {
            name: prev.name,
            description: prev.description,
            category_id: prev.category_id,
            tags: prev.tags,
            payload: prev.payload as Record<string, unknown>,
          },
          prev.payload as Record<string, unknown>,
        );
        pendingSavePayload.value = { payload, historyNext: nextHistory };
        setSaveState("idle");
        saving.value = false;
        outputVarRenameOpen.value = true;
        return;
      }
      const prev = await moduleStore.get(props.id);
      const nextHistory = appendSnapshot(
        {
          name: prev.name,
          description: prev.description,
          category_id: prev.category_id,
          tags: prev.tags,
          payload: prev.payload as Record<string, unknown>,
        },
        prev.payload as Record<string, unknown>,
      );
      await moduleStore.update(props.id, {
        name: name.value,
        description: description.value,
        category_id: categoryId.value,
        tags: tags.value,
        content_rating: contentRating.value,
        payload: { ...newPayload, history: nextHistory },
      });
      historyEntries.value = nextHistory;
      recent.push({ id: props.id, kind: "combine", name: name.value });
    } else {
      // New mode: a chat draft is created at the id its card reserved.
      const created = await moduleStore.create({
        ...draftCreateId(chatDraft),
        type: "combine",
        name: name.value,
        description: description.value,
        category_id: categoryId.value,
        tags: tags.value,
        content_rating: contentRating.value,
        payload: newPayload,
      });
      draftSaved(chatDraft, created?.id);
      chatDraft = null;
    }
    draft.discard();
    setSaveState("saved", 1500);
    baseline.value = snapshot();
    toast.push({
      severity: "success",
      summary: isEdit.value ? "Saved" : "Created",
      detail: name.value,
    });
    router.push(resolveReturnTo("/combines"));
  } catch (e) {
    saveError.value = e instanceof Error ? e.message : String(e);
    setSaveState("error", 3000);
    toast.push({ severity: "error", summary: "Save failed", detail: saveError.value, life: 4000 });
  } finally {
    saving.value = false;
  }
}

function cancel() { router.push(resolveReturnTo("/combines")); }

useEditorShortcuts({
  onSave: () => save(),
  onCancel: () => cancel(),
  enabled: () => !saving.value,
});

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { to: "/dashboard", label: "Library" },
  { to: "/combines", label: "Combines" },
  { label: isEdit.value ? (name.value || "Editing") : "New combine" },
]);
</script>

<template>
  <EditorFrame
    :loading="!loaded"
    loading-label="Loading combine"
    :title="isEdit ? 'Edit combine' : 'New combine'"
    back-route="/combines"
    back-label="Combines"
    :breadcrumb="breadcrumb"
    :saving="saving"
    :save-state="saveState"
    :save-error="saveError"
    :dirty="dirty"
    :history-entries="historyEntries"
    :history-now="versionNow"
    @save="save"
    @cancel="cancel"
    @restore="applyRestore"
  >
    <template #draft-banner>
      <DraftBanner
        :has-draft="draft.hasDraft.value"
        :age-ms="draft.draftAge.value"
        @restore="applyDraft"
        @discard="draft.discard"
      />
    </template>
    <template v-if="isEdit" #header-extra>
      <SendToTestRunner v-if="props.id" :id="props.id" :kind="'combine'" />
      <span v-if="cascadeRefs.length > 0" class="wp-editor-used-by">
        used by <Chip tone="warn" size="xs">{{ cascadeRefs.length }}</Chip>
      </span>
      <CommunityRowActions
        v-if="currentRow"
        :row="currentRow"
        kind="module"
        labeled
      />
    </template>
    <template v-if="isEdit" #footer-left>
      <Button
        variant="ghost"
        icon="pi-trash"
        class="wp-btn--danger"
        data-test="cb-delete-btn"
        @click="onEntityDeleteClick"
      >Delete</Button>
    </template>
    <IdentityCard
      :saved="isEdit"
      ref="identityCard"
      ai-kind="combine"
      :ai-payload="() => ({ template, output_var: outputVar, negative })"
      :name="name"
      :description="description"
      :category-id="categoryId"
      :tags="tags"
      :content-rating="contentRating"
      @update:name="(v) => (name = v)"
      @update:description="(v) => (description = v)"
      @update:category-id="(v) => (categoryId = v)"
      @update:tags="(v) => (tags = v)"
      @update:content-rating="(v) => (contentRating = v)"
    />

    <Card title="Template & Output">
      <template v-if="ai.config.value?.enabled" #actions>
        <Button
          size="sm"
          :variant="aiOpen ? 'secondary' : 'ghost'"
          icon="pi-microchip-ai"
          data-test="cb-ai"
          @click="aiOpen = !aiOpen"
        >AI</Button>
      </template>
      <AiTextPanel
        v-if="aiOpen && ai.config.value?.enabled"
        ref="aiPanelRef"
        kind="combine"
        :item="{ id: props.id, name, description, tags, payload: { template, negative, output_var: outputVar || toIdentifier(name) } }"
        @use="useAiTemplate"
        @close="aiOpen = false"
        @update:pending="(v: boolean) => (aiPending = v)"
      />
      <!-- Output variable BEFORE the template, each full-width. It used to sit
           in a 220px column beside the template, which squeezed the template
           (the field that actually needs room to grow) and read as a footnote
           to it rather than as the thing this combine produces. -->
      <div class="cb-grid">
        <Field
          label="Output variable"
          hint="Downstream modules read this name."
          :error="outputVarError"
        >
          <div class="wp-input-group cb-output-var">
            <span class="wp-input-group__affix wp-input-group__affix--prefix" aria-hidden="true">$</span>
            <Input
              :model-value="outputVar"
              placeholder="subject_phrase"
              data-test="cb-output-var"
              @update:model-value="onOutputVarInput"
            />
          </div>
        </Field>
        <Field
          label="Template"
          hint="Reference variables with $name. Type @ to pick from a wildcard. Use $$ for a literal $. Use {a|b|c} for inline choices."
        >
          <RichTextInput
            v-model="template"
            :module-id="props.id"
            :var-suggestions="varSuggestions"
            :var-producers="varProducers"
            :uuid-to-name="uuidToName"
            allow-nested-refs
            :ref-suggestions="refSuggestions"
            :uuid-to-sub-categories="refData.uuidToSubCategories"
            :uuid-to-has-null="refData.uuidToHasNull"
            :uuid-to-options-count="refData.uuidToOptionsCount"
            :uuid-to-option-tag-sets="refData.uuidToOptionTagSets"
            :uuid-to-tag-groups="refData.uuidToTagGroups"
            :multiline="true"
            :rows="3"
            :placeholder="PLACEHOLDER"
            data-test="cb-template"
            aria-label="Combine template"
          />
        </Field>
        <Field
          label="Negative"
          hint="Words this phrase puts in the Assembler's negative output, on top of what its $vars carry. $name, @wildcards and {a|b} work here."
        >
          <NegativeField
            :model-value="negative || undefined"
            label="combine"
            test-id="cb-negative"
            always-open
            placeholder="cropped, out of frame"
            :module-id="props.id"
            :var-suggestions="varSuggestions"
            :var-producers="varProducers"
            :uuid-to-name="uuidToName"
            allow-nested-refs
            :ref-suggestions="refSuggestions"
            :uuid-to-sub-categories="refData.uuidToSubCategories"
            :uuid-to-has-null="refData.uuidToHasNull"
            :uuid-to-options-count="refData.uuidToOptionsCount"
            :uuid-to-option-tag-sets="refData.uuidToOptionTagSets"
            :uuid-to-tag-groups="refData.uuidToTagGroups"
            @update:model-value="(v: string | undefined) => (negative = v ?? '')"
          />
        </Field>
      </div>
      <div
        v-if="carries.length || negative.trim()"
        class="cb-carries"
        data-test="cb-carries"
      >
        <div class="wp-field__label cb-detected__label">Carries</div>
        <div class="cb-carries__list">
          <span v-for="c in carries" :key="c.key" class="cb-carries__item" :title="c.title">
            <span class="cb-carries__text">{{ c.text }}</span>
            <span class="cb-carries__from">from ${{ c.varName }}</span>
          </span>
          <span v-if="negative.trim()" class="cb-carries__item">
            <span class="cb-carries__text">{{ negative.trim() }}</span>
            <span class="cb-carries__from">own</span>
          </span>
        </div>
        <p class="cb-carries__hint">From the library — which words ride along depends on what each $var rolls.</p>
      </div>
      <div class="cb-detected">
        <div class="wp-field__label cb-detected__label">Detected inputs ({{ detected.length }})</div>
        <span v-if="!detected.length" class="wp-dim cb-detected__hint">
          None — type a template above.
        </span>
        <div v-else class="cb-detected__chips" data-test="cb-detected">
          <Chip
            v-for="d in detected"
            :key="d"
            tone="accent"
            icon="tag"
          >${{ d }}<span v-if="!hintByLabel.get(d)" class="cb-detected__warn"> ?</span></Chip>
        </div>
      </div>
    </Card>

    <Card title="Preview">
      <div class="wp-snippet" data-test="cb-preview">
        <div><span class="wp-token-com">// Highlighted template syntax:</span></div>
        <div class="cb-preview__row">
          <RichTextPreview
            v-if="template"
            :value="template"
            :uuid-to-name="uuidToName"
          />
          <span v-else class="wp-dim">(empty template)</span>
        </div>
        <div>
          <span class="wp-token-com">→ stored as </span>
          <span class="wp-token-var">${{ outputVar || "output" }}</span>
        </div>
      </div>
    </Card>
    <!-- CascadeConfirmDialog: shown when entity has downstream refs. -->
    <CascadeConfirmDialog
      v-if="isEdit && props.id"
      :id="props.id"
      :open="cascadeDialogOpen"
      kind="combine"
      action="delete"
      @confirmed="onCascadeDialogConfirmed"
      @cancelled="cascadeDialogOpen = false"
    />
    <!-- CascadeRenameDialog: intercepts save when output_var changes on
         an existing combine. Cascades the rename to all downstream refs. -->
    <CascadeRenameDialog
      v-if="isEdit && props.id && savedOutputVar"
      :id="props.id"
      :open="outputVarRenameOpen"
      kind="combine_output_var"
      :extra="{ old_name: savedOutputVar }"
      :initial-name="outputVar"
      @confirmed="onOutputVarRenameConfirmed"
      @cancelled="onOutputVarRenameCancelled"
    />
    <!-- ConfirmModal inside EditorFrame to keep template single-root;
         see WildcardEditor for the multi-root Transition explanation. -->
    <ConfirmModal
      :open="showConfirm"
      title="Discard unsaved changes?"
      body="You have unsaved edits. Leaving this page will discard them."
      confirm-label="Discard & leave"
      cancel-label="Stay"
      tone="danger"
      @confirm="onConfirmLeave"
      @cancel="onCancelLeave"
    />
  </EditorFrame>
</template>

<style scoped>
.wp-editor-used-by {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--wp-text-xs);
  color: var(--wp-text-muted);
}
/* Stacked, not side-by-side: the template grows with its content and needs
 * the full width; the output variable is a short identifier that never did. */
.cb-grid {
  display: flex;
  flex-direction: column;
  gap: var(--wp-space-5);
}
/* The name is an identifier, not prose — cap it so it doesn't stretch to the
 * card's full width now that it owns a whole row. */
.cb-output-var { max-width: 320px; }
.cb-detected {
  margin-top: var(--wp-space-5);
}
.cb-detected__label { margin-bottom: var(--wp-space-3); }
.cb-detected__hint { font-size: var(--wp-text-sm); }
.cb-detected__chips {
  display: flex;
  gap: var(--wp-space-3);
  flex-wrap: wrap;
}
.cb-detected__warn { color: var(--wp-warn); margin-left: var(--wp-space-2); }
.cb-carries {
  margin-top: var(--wp-space-5);
}
.cb-carries__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wp-space-2) var(--wp-space-4);
  padding: var(--wp-space-3);
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius);
  background: var(--wp-bg-2);
  font-family: var(--wp-font-mono, monospace);
  font-size: var(--wp-text-sm);
}
.cb-carries__item { display: inline-flex; align-items: baseline; gap: var(--wp-space-2); }
.cb-carries__text {
  padding: 1px 6px;
  border-radius: min(4px, var(--wp-radius-cap, 999px));
  color: var(--wp-danger);
  background: color-mix(in oklab, var(--wp-danger) 12%, transparent);
}
.cb-carries__from { color: var(--wp-text-muted); font-size: var(--wp-text-xs); }
.cb-carries__hint {
  margin: var(--wp-space-2) 0 0;
  font-size: var(--wp-text-xs);
  color: var(--wp-text-muted);
}
.cb-preview__row {
  margin-top: var(--wp-space-2);
  margin-bottom: var(--wp-space-4);
}
</style>

<script setup lang="ts">
/**
 * DerivationEditor — Wave 4 port of `DerivationEditor` in `screens/editors.jsx`.
 *
 * Sections:
 *  1. Identity
 *  2. Rules list (DerivationRuleCard, with add/remove)
 */
import { computed, onMounted, ref } from "vue";
import type { BreadcrumbItem } from "../components/Breadcrumb.types";
import type { SaveState } from "../components/EditorFrame.types";
import { useRouter } from "vue-router";
import EditorFrame from "../components/EditorFrame.vue";
import SendToTestRunner from "../components/SendToTestRunner.vue";
import IdentityCard from "../components/IdentityCard.vue";
import { usePanelAction, viaPanel } from "../composables/usePanelAction";
import Card from "@/kit/Card.vue";
import Button from "@/kit/Button.vue";
import CommunityRowActions from "../components/CommunityRowActions.vue";
import DraftBanner from "../components/DraftBanner.vue";
import DerivationRuleCard from "../components/DerivationRuleCard.vue";
import Checkbox from "@/kit/Checkbox.vue";
import ListFilter from "@/kit/ListFilter.vue";
import { derivationRuleHaystack } from "../utils/listFilter";
import { DERIVATION_EXAMPLES, exampleRule, type DerivationExample } from "../utils/derivation-presets";
import DropdownMenu from "@/kit/DropdownMenu.vue";
import type { ContextMenuEntry } from "@/kit/ContextMenu.vue";
import BulkDeleteToolbar from "../components/BulkDeleteToolbar.vue";
import AiDerivationPanel from "../components/ai/AiDerivationPanel.vue";
import { useAiConfig } from "../composables/useAiConfig";
import { useBulkSelection } from "../composables/useBulkSelection";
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
import { useRecentStore } from "../stores/recentStore";
import { useCategoryStore } from "../stores/categoryStore";
import { appendSnapshot, readHistory } from "../utils/history";
import type { VersionNow } from "../utils/version-diff";
import {
  buildLibraryVarProducers,
  buildWildcardRefData,
  collectLibraryVarHints,
  collectLibraryWildcardRefs,
} from "../utils/library-suggestions";
import type { VarProducerLike } from "../components/RefChip.vue";
import { useCascadeStore } from "../cascade/cascade-store";
import { DERIVATION_OPS } from "../../components/context/editors/_shared/derivation-ops";
import { isConditionGroup, isNegativeMode, simplifyCondition } from "../../extension/derivation-conditions";
import { useCascadeApply } from "../cascade/useCascadeApply";
import CascadeConfirmDialog from "../cascade/CascadeConfirmDialog.vue";
import Chip from "@/kit/Chip.vue";
import type {
  DerivationAction,
  DerivationBranch,
  DerivationConditionNode,
  DerivationElse,
  DerivationOp,
  DerivationPayload,
  DerivationRule,
  ModuleHistoryEntry,
} from "../api/types";

const props = defineProps<{ id?: string }>();
const router = useRouter();
const moduleStore = useModuleStore();
const currentRow = computed(() =>
  props.id ? moduleStore.catalog.find((m) => m.id === props.id) ?? null : null,
);
const { resolveReturnTo } = useReturnTo();
const categoryStore = useCategoryStore();
const toast = useToast();
const recent = useRecentStore();
const cascade = useCascadeStore();
const cascadeApply = useCascadeApply();

const cascadeDialogOpen = ref(false);

const cascadeRefs = computed(() => {
  if (!props.id) return [];
  return cascade.refsTo("derivation", props.id);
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
  router.push(resolveReturnTo("/derivations"));
}

const name = ref("");
const description = ref("");
const categoryId = ref<string | null>(null);
const tags = ref<string[]>([]);
const contentRating = ref<"safe" | "nsfw">("safe");
const rules = ref<DerivationRule[]>([]);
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
    rules: rules.value,
  });
}

const ai = useAiConfig();
const aiOpen = ref(false);
/** The AI panel holds rules the user hasn't added yet. */
const aiPending = ref(false);

const { showConfirm, dirty, onConfirmLeave, onCancelLeave } = useUnsavedGuard(
  () => aiPending.value || snapshot() !== baseline.value,
  () => draft.discard()
);

/** The chat's draft this new derivation was opened with (Save creates it at
 *  the id the card reserved and marks the card applied). */
let chatDraft: StagedDraft | null = null;
const fillFromChat = registerOpenEditor({
  id: props.id, type: "derivation", dirty: () => dirty.value,
  rebase: () => { baseline.value = snapshot(); },
  name, description, tags, categoryId, contentRating,
  payload: () => currentPayload() as unknown as Record<string, unknown>,
  setPayload: (p) => {
    const next = p as Partial<DerivationPayload>;
    if (Array.isArray(next.rules)) rules.value = next.rules.map(migrateRule);
  },
});
// The chat's `use_panel`: Describe, or ask the Draft with AI panel.
const identityCard = ref<InstanceType<typeof IdentityCard> | null>(null);
const aiPanelRef = ref<InstanceType<typeof AiDerivationPanel> | null>(null);
usePanelAction({ id: () => props.id, identity: identityCard, panels: { draft: viaPanel(aiOpen, aiPanelRef) } });

const draft = useEditorDraft({
  kind: "derivation",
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
      rules: DerivationRule[];
    };
    name.value = parsed.name;
    description.value = parsed.description;
    categoryId.value = parsed.categoryId;
    tags.value = parsed.tags;
    rules.value = Array.isArray(parsed.rules) ? parsed.rules.map(migrateRule) : [];
  } catch {
    toast.push({ severity: "error", summary: "Draft restore failed", life: 3000 });
  }
}

// Library var hints for the `$`-trigger autocomplete dropdown — pulls
// from every wildcard / fixed_values / combine in the catalog except
// the rule's own derivation. Extracted to `utils/library-suggestions.ts`
// (2026-05-09 cycle) so combine + derivation + wildcard editors share
// one walker. RichTextInput expects a string array, so we drop the
// kind-tag here.
const varSuggestions = computed<string[]>(
  () => collectLibraryVarHints(moduleStore, props.id).map((h) => h.label),
);

/** `$var` → the library modules that bind it, for the chip hover cards.
 *  The library has no execution order, so this NAMES the first producer and
 *  reports how many others share the name — it can't say which one wins. */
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

// Wildcard-ref data (display names + the sub-cat picker maps) built ONCE from
// the catalog by the shared `buildWildcardRefData` walker — the SAME source
// the wildcard editor uses. Forwarded to each DerivationRuleCard so ACTION
// values reuse the wildcard `@{}` nested-ref machinery (autocomplete + chips
// + step-2 picker). `@{}` resolves on the derivation surface as a carrier
// post-Layer-A (engine/syntax/resolve.py); condition values stay raw.
const refData = computed(() => buildWildcardRefData(moduleStore.catalog));
const uuidToName = computed(() => refData.value.uuidToName);
const refSuggestions = computed(() =>
  collectLibraryWildcardRefs(moduleStore, props.id, refData.value.uuidToName),
);

let ruleSeq = 0;
function newRuleId(): string {
  ruleSeq += 1;
  return `r_${Date.now().toString(36)}_${ruleSeq}`;
}

function blankAction(): DerivationAction {
  return { target_var: "", mode: "replace", value: "" };
}
function blankBranch(): DerivationBranch {
  return {
    condition: { var: "", op: "equals", value: "" },
    action: blankAction(),
  };
}
function blankRule(): DerivationRule {
  return { id: newRuleId(), branches: [blankBranch()] };
}

function migrateRule(raw: unknown): DerivationRule {
  const r = (raw ?? {}) as Partial<DerivationRule> & {
    else?: Partial<DerivationElse> | DerivationAction | null;
  };
  const id = typeof r.id === "string" && r.id ? r.id : newRuleId();
  const branchesIn = Array.isArray(r.branches) ? r.branches : [];
  const branches: DerivationBranch[] = branchesIn.length
    ? branchesIn.map((b) => migrateBranch(b))
    : [blankBranch()];
  const out: DerivationRule = { id, branches };
  if (r.else && typeof r.else === "object") {
    const wrapped = (r.else as Partial<DerivationElse>).action;
    const action = wrapped
      ? migrateAction(wrapped)
      : migrateAction(r.else as Partial<DerivationAction>);
    out.else = { action };
    const extra = migrateExtraActions((r.else as Partial<DerivationElse>).extra_actions);
    if (extra) out.else.extra_actions = extra;
  }
  return out;
}

/** THEN ... AND ...: keep a clause's extra actions, each normalised; absent
 *  when there are none so a one-action clause keeps its plain shape. */
function migrateExtraActions(raw: unknown): DerivationAction[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  return raw.map((a) => migrateAction(a));
}

function migrateBranch(raw: unknown): DerivationBranch {
  const b = (raw ?? {}) as Partial<DerivationBranch>;
  const aIn = (b.action ?? {}) as Record<string, unknown>;
  const out: DerivationBranch = {
    condition: migrateCondition(b.condition),
    action: migrateAction(aIn),
  };
  const extra = migrateExtraActions(b.extra_actions);
  if (extra) out.extra_actions = extra;
  return out;
}

const KNOWN_OPS: ReadonlySet<string> = new Set(DERIVATION_OPS);

/** Normalise a stored condition: a test keeps every op the engine knows (the
 *  presence and emptiness ops included), and an AND / OR group keeps its
 *  members, each normalised the same way. */
function migrateCondition(raw: unknown, depth = 0): DerivationConditionNode {
  if (isConditionGroup(raw) && depth < 8) {
    const kids = Array.isArray(raw.conditions) ? raw.conditions : [];
    return {
      match: raw.match === "any" ? "any" : "all",
      conditions: kids.length
        ? kids.map((c) => migrateCondition(c, depth + 1))
        : [migrateCondition(undefined)],
    };
  }
  const cIn = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const op = typeof cIn.op === "string" && KNOWN_OPS.has(cIn.op) ? cIn.op : "equals";
  return {
    var: typeof cIn.var === "string" ? cIn.var : "",
    op: op as DerivationOp,
    value: typeof cIn.value === "string" ? cIn.value : "",
  };
}

function migrateAction(raw: unknown): DerivationAction {
  const a = (raw ?? {}) as Record<string, unknown>;
  const target =
    typeof a.target_var === "string"
      ? a.target_var
      : typeof a.target === "string"
        ? a.target
        : "";
  const mode = typeof a.mode === "string" ? a.mode : "replace";
  return {
    target_var: target,
    mode: (mode === "replace" || mode === "append" || mode === "prepend" || isNegativeMode(mode)
      ? mode
      : "replace") as DerivationAction["mode"],
    value: typeof a.value === "string" ? a.value : "",
    // Keep across frames (schema v15): stored only as `true`.
    ...(a.keep === true ? { keep: true } : {}),
  };
}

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
      const p = row.payload as Partial<DerivationPayload>;
      const incoming = Array.isArray(p.rules) ? p.rules : [];
      rules.value = incoming.length ? incoming.map(migrateRule) : [];
      historyEntries.value = readHistory(row.payload);
      recent.push({ id: props.id, kind: "derivation", name: name.value });
    } catch {
      toast.push({ severity: "error", summary: "Derivation not found" });
      router.replace("/derivations");
    }
  }
  loaded.value = true;
  baseline.value = snapshot();
  // "Open in editor" on a chat card: the proposed derivation, unsaved.
  const fromChat = props.id ? null : fillFromChat();
  chatDraft = fromChat;
  if (fromChat) {
    toast.push({
      severity: "info", summary: "From the assistant",
      detail: fromChat.newCategory
        ? `Check it and Save to keep it. It suggested a new category, "${fromChat.newCategory}": create it from the Category picker if you want it.`
        : "Check it and Save to keep it.",
    });
  }
});

function addAiRules(incoming: DerivationRule[]): void {
  // A rule that keeps an existing rule's id changes that rule in place.
  const next = [...rules.value];
  let changed = 0;
  for (const raw of incoming) {
    const rule = migrateRule(raw);
    const at = next.findIndex((r) => r.id === rule.id);
    if (at >= 0) {
      next[at] = rule;
      changed += 1;
    } else {
      next.push(rule);
    }
  }
  rules.value = next;
  const added = incoming.length - changed;
  toast.push({
    severity: "success",
    summary: [
      added ? `Added ${added} rule${added === 1 ? "" : "s"}` : "",
      changed ? `changed ${changed}` : "",
    ].filter(Boolean).join(", ").replace(/^c/, "C"),
    detail: "Check them, then Save.",
    life: 3000,
  });
}

function addRule() {
  rules.value = [...rules.value, blankRule()];
}
/** The Examples menu: ready-made rules under a heading per group. An added
 *  one opens, so what it does shows straight away. */
const addedExamples = new Set<string>();
function addExample(example: DerivationExample): void {
  const rule = exampleRule(example, newRuleId());
  addedExamples.add(rule.id);
  rules.value = [...rules.value, rule];
}
const exampleItems: ContextMenuEntry[] = DERIVATION_EXAMPLES.flatMap((ex, i) => {
  const item: ContextMenuEntry = {
    label: ex.label,
    subtitle: ex.about,
    icon: ex.icon,
    onSelect: () => addExample(ex),
  };
  return ex.group === DERIVATION_EXAMPLES[i - 1]?.group ? [item] : [{ section: ex.group }, item];
});
function removeRule(idx: number) {
  rules.value = rules.value.filter((_, i) => i !== idx);
}
function updateRule(idx: number, value: DerivationRule) {
  rules.value = rules.value.map((r, i) => (i === idx ? value : r));
}

// Collapse-all / Expand-all broadcast to every rule card. Bumping the nonce
// makes each card adopt `collapsed`; cards can still be toggled individually
// afterwards (#9).
const collapseCommand = ref({ nonce: 0, collapsed: false });
function collapseAllRules(collapsed: boolean): void {
  collapseCommand.value = { nonce: collapseCommand.value.nonce + 1, collapsed };
}

/* ── Bulk select + delete ────────────────────────────────────────────────
 * Rules are a card list (not a table), so the checkbox rides alongside each
 * card. Rules carry a stable `id`, so selection keys off that directly. */
/* ── Filter ──────────────────────────────────────────────────────────────
 * A rule is a stack of IF/ELIF branches plus an optional ELSE, and each card
 * is tall — a dozen rules is already a lot of scrolling to answer "which rule
 * touches $outfit?".
 *
 * So the haystack is every variable name and literal the rule mentions:
 * each branch's condition (`var`, `value`) and action (`target_var`, `value`),
 * plus the else action. Searching a rule by its `id` would be useless — the id
 * is generated and never shown. */
const ruleQuery = ref("");
const ruleFilterActive = computed(() => ruleQuery.value.trim().length > 0);

/** Rules to render, each keeping its ORIGINAL index — `removeRule(idx)` and
 *  `updateRule(idx, …)` address by position, and the cards show `index` as the
 *  rule's human number. Renumbering under a filter would be a lie. */
const visibleRules = computed<{ rule: DerivationRule; idx: number }[]>(() => {
  const rows = rules.value.map((rule, idx) => ({ rule, idx }));
  const q = ruleQuery.value.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter(({ rule }) => derivationRuleHaystack(rule).includes(q));
});

const ruleBulk = useBulkSelection(
  () => rules.value.map((r) => r.id),
  () => visibleRules.value.map(({ rule }) => rule.id),
);
const {
  active: ruleBulkActive,
  count: ruleBulkCount,
  allSelected: ruleBulkAllSelected,
  someSelected: ruleBulkSomeSelected,
  isSelected: ruleBulkIsSelected,
  toggle: ruleBulkToggle,
  toggleAll: ruleBulkToggleAll,
  toggleMode: ruleBulkToggleMode,
  clear: ruleBulkClear,
} = ruleBulk;
function deleteSelectedRules(): void {
  const ids = new Set(ruleBulk.selectedIds());
  if (ids.size === 0) return;
  const removed = ids.size;
  rules.value = rules.value.filter((r) => !ids.has(r.id));
  ruleBulkClear();
  toast.push({
    severity: "success",
    summary: `${removed} rule${removed === 1 ? "" : "s"} deleted`,
    life: 2500,
  });
}

function applyRestore(entry: ModuleHistoryEntry): void {
  name.value = entry.name;
  description.value = entry.description ?? "";
  categoryId.value = entry.category_id ?? null;
  tags.value = entry.tags ? [...entry.tags] : [];
  const p = (entry.payload ?? {}) as Partial<DerivationPayload>;
  const incoming = Array.isArray(p.rules) ? p.rules : [];
  rules.value = incoming.length ? incoming.map(migrateRule) : [];
  toast.push({
    severity: "info",
    summary: "Version restored",
    detail: `Restored from ${new Date(entry.saved_at).toLocaleString()}; click Save to commit.`,
    life: 4000,
  });
}

/** The payload as Save stores it. */
function currentPayload(): DerivationPayload {
  // Save the simplest equivalent condition: a group of one collapses to its
  // member, so a branch only needs schema v7 when it really combines tests.
  return {
    rules: rules.value.map((r) => ({
      ...r,
      branches: r.branches.map((b) => ({ ...b, condition: simplifyCondition(b.condition) })),
    })),
  };
}

/** The item as it is in the editor now, for Version history. */
function versionNow(): VersionNow {
  return {
    type: "derivation", name: name.value, description: description.value, category_id: categoryId.value,
    tags: tags.value, payload: currentPayload() as unknown as Record<string, unknown>,
  };
}

async function save() {
  if (!name.value.trim()) {
    toast.push({ severity: "warn", summary: "Name required" });
    return;
  }
  setSaveState("saving");
  saving.value = true;
  try {
    const newPayload = currentPayload() as unknown as Record<string, unknown>;
    if (isEdit.value && props.id) {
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
      recent.push({ id: props.id, kind: "derivation", name: name.value });
    } else {
      // New mode: a chat draft is created at the id its card reserved.
      const created = await moduleStore.create({
        ...draftCreateId(chatDraft),
        type: "derivation",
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
    router.push(resolveReturnTo("/derivations"));
  } catch (e) {
    saveError.value = e instanceof Error ? e.message : String(e);
    setSaveState("error", 3000);
    toast.push({ severity: "error", summary: "Save failed", detail: saveError.value, life: 4000 });
  } finally {
    saving.value = false;
  }
}

function cancel() { router.push(resolveReturnTo("/derivations")); }

useEditorShortcuts({
  onSave: () => save(),
  onCancel: () => cancel(),
  enabled: () => !saving.value,
});

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { to: "/dashboard", label: "Library" },
  { to: "/derivations", label: "Derivations" },
  { label: isEdit.value ? (name.value || "Editing") : "New derivation" },
]);

defineExpose({ rules, addRule, removeRule, applyRestore });
</script>

<template>
  <EditorFrame
    :loading="!loaded"
    loading-label="Loading derivation"
    :title="isEdit ? 'Edit derivation' : 'New derivation'"
    back-route="/derivations"
    back-label="Derivations"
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
      <SendToTestRunner v-if="props.id" :id="props.id" :kind="'derivation'" />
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
        data-test="dr-delete-btn"
        @click="onEntityDeleteClick"
      >Delete</Button>
    </template>
    <IdentityCard
      :saved="isEdit"
      ref="identityCard"
      ai-kind="derivation"
      :ai-payload="() => ({ rules })"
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

    <Card :title="`Rules (${rules.length})`" sticky-header>
      <template #actions>
        <ListFilter
          v-model="ruleQuery"
          :total="rules.length"
          :visible="visibleRules.length"
          noun="rules"
          test-prefix="drv-rules"
          :min-rows="2"
        />
        <Button
          v-if="rules.length > 1"
          size="sm"
          variant="ghost"
          icon="pi-angle-double-up"
          data-test="drv-collapse-all"
          @click="collapseAllRules(true)"
        >Collapse all</Button>
        <Button
          v-if="rules.length > 1"
          size="sm"
          variant="ghost"
          icon="pi-angle-double-down"
          data-test="drv-expand-all"
          @click="collapseAllRules(false)"
        >Expand all</Button>
        <Button
          v-if="rules.length || ruleBulkActive"
          size="sm"
          :variant="ruleBulkActive ? 'secondary' : 'ghost'"
          icon="pi-check-square"
          data-test="drv-bulk-toggle"
          @click="ruleBulkToggleMode"
        >{{ ruleBulkActive ? "Done" : "Bulk edit" }}</Button>
        <Button
          v-if="ai.config.value?.enabled"
          size="sm"
          :variant="aiOpen ? 'secondary' : 'ghost'"
          icon="pi-microchip-ai"
          data-test="drv-ai"
          @click="aiOpen = !aiOpen"
        >AI</Button>
        <DropdownMenu
          :items="exampleItems"
          :header="{ icon: 'pi-lightbulb', label: 'Add a ready-made rule, then swap in your own variables' }"
          placement="bottom-end"
        >
          <template #trigger="{ props: triggerProps }">
            <Button
              v-bind="triggerProps"
              size="sm"
              variant="ghost"
              icon="pi-lightbulb"
              data-test="drv-examples"
            >Examples</Button>
          </template>
        </DropdownMenu>
        <Button size="sm" variant="primary" icon="pi-plus" data-test="add-rule" @click="addRule">
          Add rule
        </Button>
      </template>
      <template #subheader>
        <div v-if="ruleBulkActive" class="drv-bulkbar">
          <label class="drv-bulkbar__all">
            <Checkbox
              :model-value="ruleBulkAllSelected"
              :indeterminate="ruleBulkSomeSelected"
              aria-label="Select all rules"
              data-test="drv-select-all"
              @update:model-value="ruleBulkToggleAll"
            />
            Select all
          </label>
          <BulkDeleteToolbar
            v-if="ruleBulkCount > 0"
            class="drv-bulkbar__toolbar"
            :count="ruleBulkCount"
            noun="rules"
            @delete-selected="deleteSelectedRules"
            @clear="ruleBulkClear"
          />
        </div>
      </template>
      <AiDerivationPanel
        v-if="aiOpen && ai.config.value?.enabled"
        ref="aiPanelRef"
        :name="name"
        :rules="rules"
        :description="description"
        :labels="tags"
        @add="addAiRules"
        @close="aiOpen = false"
        @update:pending="(v: boolean) => (aiPending = v)"
      />
      <p class="wp-card__hint">
        Each rule runs independently. Inside a rule, branches evaluate top-to-bottom — the first matching IF/ELIF wins; the optional ELSE only fires when no branch matched.
      </p>

      <div v-if="rules.length === 0" class="wp-empty-card" data-test="rules-empty">
        No rules yet. Click <strong>Add rule</strong> to start defining IF / ELIF / ELSE behaviour,
        or pick a ready-made rule from <strong>Examples</strong> and change it.
      </div>

      <div
        v-else-if="ruleFilterActive && visibleRules.length === 0"
        class="wp-empty-card"
        data-test="drv-rules-noresults"
      >
        <b>No rule matches this filter</b>
        All {{ rules.length }} are still here — only the view is filtered.
        <Button variant="link" size="sm" class="drv-clearlink" @click="ruleQuery = ''">Clear filter</Button>
      </div>

      <div v-else class="rules-stack" data-test="rules-stack">
        <div
          v-for="{ rule, idx } in visibleRules"
          :key="rule.id"
          class="rule-row"
          :class="{ 'rule-row--selected': ruleBulkActive && ruleBulkIsSelected(rule.id) }"
        >
          <Checkbox
            v-if="ruleBulkActive"
            :model-value="ruleBulkIsSelected(rule.id)"
            class="rule-row__check"
            :aria-label="`Select rule ${idx + 1}`"
            :data-test="`drv-check-${idx}`"
            @update:model-value="ruleBulkToggle(rule.id)"
          />
          <DerivationRuleCard
            class="rule-row__card"
            :model-value="rule"
            :index="idx"
            :var-suggestions="varSuggestions"
            :var-producers="varProducers"
            :uuid-to-name="uuidToName"
            :ref-suggestions="refSuggestions"
            :uuid-to-sub-categories="refData.uuidToSubCategories"
            :uuid-to-has-null="refData.uuidToHasNull"
            :uuid-to-options-count="refData.uuidToOptionsCount"
            :uuid-to-option-tag-sets="refData.uuidToOptionTagSets"
            :uuid-to-tag-groups="refData.uuidToTagGroups"
            :default-collapsed="true"
            :start-open="addedExamples.has(rule.id)"
            :collapse-command="collapseCommand"
            :data-test="`rule-${idx}`"
            @update:model-value="(v) => updateRule(idx, v)"
            @remove="removeRule(idx)"
          />
        </div>
      </div>
    </Card>
    <!-- CascadeConfirmDialog: shown when entity has downstream refs. -->
    <CascadeConfirmDialog
      v-if="isEdit && props.id"
      :id="props.id"
      :open="cascadeDialogOpen"
      kind="derivation"
      action="delete"
      @confirmed="onCascadeDialogConfirmed"
      @cancelled="cascadeDialogOpen = false"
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
.rules-stack {
  display: flex;
  flex-direction: column;
  gap: var(--wp-space-6);
}
/* Each rule row: an optional bulk checkbox rides to the left of the card. */
.rule-row { display: flex; align-items: flex-start; gap: 10px; }
.rule-row__card { flex: 1 1 auto; min-width: 0; }
.rule-row__check { margin-top: 14px; flex: 0 0 auto; }
.drv-clearlink { margin-left: var(--wp-space-3); }
.rule-row--selected .rule-row__card {
  outline: 2px solid color-mix(in oklab, var(--wp-accent) 45%, transparent);
  outline-offset: 2px;
  border-radius: var(--wp-radius, 8px);
}
/* Bulk bar in the sticky subheader: select-all + (delete/clear when any). */
.drv-bulkbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px 12px;
  flex-wrap: wrap;
}
.drv-bulkbar__all {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--wp-text);
  cursor: pointer;
}
.drv-bulkbar__toolbar { flex: 1 1 auto; }
</style>

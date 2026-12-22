<script setup lang="ts">
/**
 * WP Debug node body. Parses the snapshot `wp_nodes/debug_node.py` emits
 * (see `debug-model.ts`) and shows it four ways:
 *   Variables — the final context, who set each value
 *   Trace     — every step in run order, grouped by Context node, each
 *               expandable to the reasons (branch results, odds, reach…)
 *   Warnings  — what the engine flagged, linked to the step that raised it
 *   Raw       — the snapshot JSON
 */
import SearchInput from "@/kit/SearchInput.vue";
import { computed, nextTick, ref, watch } from "vue";
import { highlightJson } from "./highlight";
import ContextMenu, { type ContextMenuHeader, type ContextMenuItem } from "@/kit/ContextMenu.vue";
import WpTabs, { type TabItem } from "@/kit/WpTabs.vue";
import Button from "@/kit/Button.vue";
import CopyButton from "@/kit/CopyButton.vue";
import { copyText } from "@/kit/clipboard";
import { vTooltip } from "@/kit/tooltip";
import { askAssistant, useAssistantReady } from "../../extension/ask-assistant";
import { runReport } from "./debug-report";
import DebugVariables from "./DebugVariables.vue";
import DebugTrace from "./DebugTrace.vue";
import DebugWarnings from "./DebugWarnings.vue";
import {
  buildModel,
  KIND_ICONS,
  kindColor,
  NODE_KINDS,
  parseSnapshot,
  stepSearchText,
  unresolvedUuids,
  type NodeInfo,
  type TraceStep,
  type VarRow,
  type WarningRow,
} from "./debug-model";

const props = withDefaults(
  defineProps<{
    snapshot: string;
    /** Litegraph mode: 0 = always, 2 = muted, 4 = bypassed. Dims the body. */
    nodeMode?: number;
    /** Snapshots from the last run; >1 when a WP_ContextLoop fed N contexts. */
    iterationCount?: number;
    /** 0-based index of the displayed iteration. */
    iterationIndex?: number;
    /** Title + codename of the graph node with this id ("" when unknown). */
    nodeInfo?: (nodeId: string) => NodeInfo;
    /** Select + centre a graph node. Omitted in tests / off-canvas. */
    focusNode?: ((nodeId: string, target?: { uid?: string; vars?: string[] }) => void) | null;
  }>(),
  {
    nodeMode: 0,
    iterationCount: 1,
    iterationIndex: 0,
    nodeInfo: () => ({ title: "", codename: "" }),
    focusNode: null,
  },
);

const emit = defineEmits<{
  /** Minimum width the chrome needs; the mount glue feeds it to litegraph. */
  (e: "request-min-width", w: number): void;
  (e: "update:iterationIndex", idx: number): void;
}>();

type TabId = "vars" | "trace" | "warnings" | "raw";
const activeTab = ref<TabId>("vars");

const isSkipped = computed(() => props.nodeMode === 2 || props.nodeMode === 4);
const raw = computed(() => parseSnapshot(props.snapshot));
const model = computed(() => (raw.value ? buildModel(raw.value) : null));

/** The picker counts the items Debug received; a Loop that skipped frames
 *  (or an Image Filter that kept some) numbers them differently, so show
 *  the Loop's own frame number when it isn't the same. */
const frameLabel = computed(() => {
  const pos = `${props.iterationIndex + 1} / ${props.iterationCount}`;
  const li = model.value?.loopIndex;
  if (typeof li === "number" && li !== props.iterationIndex) return `frame ${li + 1} · ${pos}`;
  return `frame ${pos}`;
});
const frameTitle = computed(() => {
  const li = model.value?.loopIndex;
  return typeof li === "number" && li !== props.iterationIndex
    ? `Loop frame ${li + 1}; item ${props.iterationIndex + 1} of the ${props.iterationCount} this Debug received`
    : "";
});

/** Every Context's seed and where it came from, for the "+N seeds" hint. */
const nodeSeedsHint = computed(() => {
  const rs = model.value?.runSeed;
  if (!rs) return "";
  const lines = rs.nodes.map((n) => {
    const name = (n.nodeId && props.nodeInfo(n.nodeId).title) || (n.nodeId ? `Node ${n.nodeId}` : "Context");
    return n.source ? `${name}: ${n.seed} (${n.source})` : `${name}: ${n.seed}`;
  });
  return `${rs.others} Context${rs.others === 1 ? " runs" : "s run"} on another seed than the ${rs.label}. Each Context's seed: ${lines.join("; ")}. Click for the trace, where each node shows its seed.`;
});

function gotoIteration(next: number): void {
  if (next < 0 || next >= props.iterationCount || next === props.iterationIndex) return;
  emit("update:iterationIndex", next);
}

// ── Names for @{uuid} chips ─────────────────────────────────────────────
// The trace names every module that ran; anything else a value or warning
// mentions is looked up once in the library (`embed-bundle` returns each
// module's var_binding) so chips read `@style` rather than a short uuid.
const libraryNames = ref<Record<string, string>>({});
const requested = new Set<string>();
const knownNames = computed<Record<string, string>>(() => ({
  ...libraryNames.value,
  ...(model.value?.names ?? {}),
}));
watch(
  () => (model.value && raw.value ? unresolvedUuids(model.value, raw.value, knownNames.value) : []),
  (uuids) => {
    const want = uuids.filter((u) => !requested.has(u));
    if (want.length === 0 || typeof fetch !== "function") return;
    for (const u of want) requested.add(u);
    void fetch("/wp/api/modules/embed-bundle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uuids: want }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: unknown) => {
        const snaps = (data as { snapshots?: Record<string, { name?: string; payload?: { var_binding?: string } }> } | null)?.snapshots;
        if (!snaps || typeof snaps !== "object") return;
        const next = { ...libraryNames.value };
        for (const [uuid, e] of Object.entries(snaps)) {
          const name = e?.payload?.var_binding ?? e?.name;
          if (typeof name === "string" && name) next[uuid] = name;
        }
        libraryNames.value = next;
      })
      .catch(() => { /* best effort: chips fall back to short ids */ });
  },
  { immediate: true },
);
const uuidToName = computed(() => new Map(Object.entries(knownNames.value)));
const uuidToKind = computed(() => new Map(Object.entries(model.value?.kinds ?? {})));

// ── Filter + pins ───────────────────────────────────────────────────────
const filterQuery = ref("");
const pinned = ref<Set<string>>(new Set());
function togglePin(key: string): void {
  const next = new Set(pinned.value);
  if (next.has(key)) next.delete(key); else next.add(key);
  pinned.value = next;
}
const q = computed(() => filterQuery.value.trim().toLowerCase());

const visibleVars = computed<VarRow[]>(() => {
  const rows = model.value?.variables ?? [];
  if (!q.value) return rows;
  return rows.filter((v) =>
    pinned.value.has(`var:${v.name}`)
    || `$${v.name}`.toLowerCase().includes(q.value)
    || v.value.toLowerCase().includes(q.value)
    || v.writerName.toLowerCase().includes(q.value)
    || v.negatives.some((n) => n.text.toLowerCase().includes(q.value)),
  );
});

const visibleGroups = computed(() => {
  const groups = model.value?.groups ?? [];
  if (!q.value) return groups;
  return groups
    .map((g) => ({
      ...g,
      steps: g.steps.filter((s) => pinned.value.has(s.key) || stepSearchText(s).includes(q.value)),
    }))
    .filter((g) => g.steps.length > 0);
});

const visibleWarnings = computed<WarningRow[]>(() => {
  const rows = model.value?.warnings ?? [];
  if (!q.value) return rows;
  return rows.filter((w) => `${w.label}\n${w.message}\n${w.type}`.toLowerCase().includes(q.value));
});

const stepsByKey = computed(() => new Map((model.value?.steps ?? []).map((s) => [s.key, s])));
const warningsByStep = computed(() => {
  const m = new Map<string, WarningRow[]>();
  for (const w of model.value?.warnings ?? []) {
    if (!w.stepKey) continue;
    const list = m.get(w.stepKey) ?? [];
    list.push(w);
    m.set(w.stepKey, list);
  }
  return m;
});
const showGroupHeads = computed(() => {
  const groups = model.value?.groups ?? [];
  return groups.length > 1 || (groups.length === 1 && !!groups[0].nodeId);
});

// ── Expand / jump ───────────────────────────────────────────────────────
const expanded = ref<Set<string>>(new Set());
const flashKey = ref<string | null>(null);
const root = ref<HTMLElement | null>(null);
function toggleStep(key: string): void {
  const next = new Set(expanded.value);
  if (next.has(key)) next.delete(key); else next.add(key);
  expanded.value = next;
}
const allOpen = computed(() => {
  const steps = model.value?.steps ?? [];
  return steps.length > 0 && steps.every((s) => expanded.value.has(s.key));
});
function toggleAll(): void {
  expanded.value = allOpen.value ? new Set() : new Set((model.value?.steps ?? []).map((s) => s.key));
}
async function gotoStep(key: string): Promise<void> {
  activeTab.value = "trace";
  filterQuery.value = "";
  const next = new Set(expanded.value);
  next.add(key);
  expanded.value = next;
  flashKey.value = key;
  window.setTimeout(() => { if (flashKey.value === key) flashKey.value = null; }, 900);
  await nextTick();
  const el = root.value?.querySelector<HTMLElement>(`[data-step-key="${key}"]`);
  el?.scrollIntoView?.({ block: "nearest" });
}
const canFocus = computed(() => typeof props.focusNode === "function");
/** Select the node; with a step, also blink the row that step came from
 *  (a Context module by uid, any other node's field by the variable). */
function focusNode(id: string, s?: TraceStep): void {
  if (!s) { props.focusNode?.(id); return; }
  const uid = s.uid || s.detail?.uid;
  props.focusNode?.(id, {
    ...(typeof uid === "string" && uid ? { uid } : {}),
    vars: [...s.bindings],
  });
}
/** Select the node that wrote `$name` and blink the field that wrote it. */
function showVar(v: VarRow): void {
  if (!v.writerNodeId) return;
  const step = v.writerKey ? stepsByKey.value.get(v.writerKey) : undefined;
  const uid = step && !NODE_KINDS.has(step.kind) ? step.uid : "";
  props.focusNode?.(v.writerNodeId, { ...(uid ? { uid } : {}), vars: [v.name] });
}

// Keep expansions only while the steps they name still exist.
watch(model, (m) => {
  const keys = new Set((m?.steps ?? []).map((s) => s.key));
  const kept = [...expanded.value].filter((k) => keys.has(k));
  if (kept.length !== expanded.value.size) expanded.value = new Set(kept);
});

// Flash variables whose value changed since the previous run.
const flashedVars = ref<Set<string>>(new Set());
let prevValues = new Map<string, string>();
watch(model, (m) => {
  const next = new Map((m?.variables ?? []).map((v) => [v.name, v.value]));
  const changed = new Set<string>();
  for (const [k, v] of next) {
    const before = prevValues.get(k);
    if (before !== undefined && before !== v) changed.add(k);
  }
  prevValues = next;
  if (changed.size === 0) return;
  flashedVars.value = changed;
  window.setTimeout(() => { flashedVars.value = new Set(); }, 700);
});

// ── Ask the assistant ───────────────────────────────────────────────────
const canAsk = useAssistantReady();
function askRun(focus?: WarningRow): void {
  const m = model.value;
  if (!m) return;
  const frame = props.iterationCount > 1 ? frameLabel.value : undefined;
  askAssistant({
    name: focus ? `"${focus.label}" in this run` : `the last run${frame ? `, ${frame}` : ""}`,
    text: runReport(m, { focus, frame }),
    message: focus ? "Why does this warning show, and how do I fix it?" : "",
  });
}

// ── Toolbar ─────────────────────────────────────────────────────────────
const tabText = computed(() => {
  const r = raw.value;
  if (!r) return "";
  switch (activeTab.value) {
    case "vars": {
      const vars: Record<string, unknown> = Object.fromEntries(Object.entries(r).filter(([k]) => !k.startsWith("__")));
      // The negatives table belongs with the variables it describes.
      if (r.__wp_negatives__) vars.__wp_negatives__ = r.__wp_negatives__;
      return JSON.stringify(vars, null, 2);
    }
    case "trace": return JSON.stringify(r.__wp_trace__ ?? [], null, 2);
    case "warnings": return JSON.stringify(r.__wp_warnings__ ?? [], null, 2);
    default: return JSON.stringify(r, null, 2);
  }
});
const rawHtml = computed(() => (activeTab.value === "raw" && raw.value ? highlightJson(JSON.stringify(raw.value, null, 2)) : ""));
async function clipboardWrite(text: string): Promise<void> {
  if (text) await copyText(text);
}
function downloadJson(): void {
  if (!raw.value) return;
  // The node sends compact JSON (it crosses the websocket on every run);
  // the downloaded file stays readable.
  const blob = new Blob([JSON.stringify(raw.value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "wp-debug-snapshot.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const tabs = computed((): TabItem<TabId>[] => {
  const m = model.value;
  const shown = (n: number | undefined): number | undefined => (n ? n : undefined);
  const tone = warnTone.value === "error" ? "danger" : warnTone.value === "warning" ? "warn" : undefined;
  return [
    { id: "vars", label: "Variables", count: shown(m?.variables.length) },
    { id: "trace", label: "Trace", count: shown(m?.steps.length) },
    { id: "warnings", label: "Warnings", count: shown(m?.warnings.length), tone },
    { id: "raw", label: "Raw" },
  ];
});
const warnTone = computed(() => {
  const c = model.value?.counts;
  if (!c) return "";
  if (c.error) return "error";
  if (c.warning) return "warning";
  return c.info ? "info" : "";
});

// Chrome needs: 4 tabs (~300) + filter (150) + 2 buttons (56) + padding.
watch(activeTab, () => emit("request-min-width", 420), { immediate: true });

// ── Right-click menus ───────────────────────────────────────────────────
interface MenuState {
  visible: boolean;
  x: number;
  y: number;
  items: ContextMenuItem[];
  header?: ContextMenuHeader;
}
const menu = ref<MenuState>({ visible: false, x: 0, y: 0, items: [] });
const ctxActiveKey = ref<string | null>(null);
function closeMenu(): void {
  menu.value.visible = false;
  ctxActiveKey.value = null;
}
function openMenu(ev: MouseEvent, key: string, items: ContextMenuItem[], header: MenuState["header"]): void {
  ev.preventDefault();
  ev.stopPropagation();
  ctxActiveKey.value = key;
  menu.value = {
    visible: true,
    x: Math.max(8, Math.min(ev.clientX, window.innerWidth - 258)),
    y: Math.max(8, Math.min(ev.clientY, window.innerHeight - 228)),
    items,
    header,
  };
}
function pinItem(key: string): ContextMenuItem {
  const on = pinned.value.has(key);
  return {
    label: on ? "Unpin row" : "Pin row",
    icon: on ? "pi-star-fill" : "pi-star",
    subtitle: on ? "Let the filter hide it again" : "Keep it visible while filtering",
    onSelect: () => togglePin(key),
  };
}
/** Groups of menu items, a divider between non-empty groups (never under
 *  the header, which draws its own line). */
function grouped(...groups: ContextMenuItem[][]): ContextMenuItem[] {
  const out: ContextMenuItem[] = [];
  for (const g of groups) {
    if (!g.length) continue;
    g.forEach((item, i) => out.push(i === 0 && out.length ? { ...item, divider: true } : { ...item, divider: false }));
  }
  return out;
}
function openVarMenu(ev: MouseEvent, v: VarRow): void {
  const key = `var:${v.name}`;
  const go: ContextMenuItem[] = [];
  if (v.writerKey) {
    const k = v.writerKey;
    go.push({ label: "Show in trace", icon: "pi-bolt", onSelect: () => { void gotoStep(k); } });
  }
  if (canFocus.value && v.writerNodeId) {
    go.push({ label: "Show on node", icon: "pi-arrow-up-right", onSelect: () => showVar(v) });
  }
  const copy: ContextMenuItem[] = [
    { label: "Copy value", icon: "pi-clone", disabled: !v.value, onSelect: () => { void clipboardWrite(v.value); } },
    { label: `Copy $${v.name}`, icon: "pi-dollar", onSelect: () => { void clipboardWrite(`$${v.name}`); } },
  ];
  if (v.negatives.length) {
    const neg = v.negatives.map((n) => n.text).join(", ");
    copy.push({ label: "Copy negative", icon: "pi-minus-circle", onSelect: () => { void clipboardWrite(neg); } });
  }
  const kind = v.writerKind ?? "unknown";
  openMenu(ev, key, grouped(go, copy, [pinItem(key)]), {
    icon: v.writerKind ? KIND_ICONS[kind].replace(/^pi\s+/, "") : "pi-arrow-down",
    iconColor: v.writerKind ? kindColor(kind) : undefined,
    label: `$${v.name}`,
  });
}
function openStepMenu(ev: MouseEvent, s: TraceStep): void {
  const first = s.writes[0];
  const go: ContextMenuItem[] = [
    { label: expanded.value.has(s.key) ? "Collapse" : "Expand", icon: "pi-chevron-down", onSelect: () => toggleStep(s.key) },
  ];
  if (canFocus.value && s.nodeId) {
    const id = s.nodeId;
    go.push({ label: "Show node", icon: "pi-arrow-up-right", onSelect: () => focusNode(id, s) });
  }
  const copy: ContextMenuItem[] = [
    { label: "Copy value", icon: "pi-clone", disabled: !first?.value, onSelect: () => { void clipboardWrite(first?.value ?? ""); } },
  ];
  if (s.bindings[0]) {
    const b = s.bindings[0];
    copy.push({ label: `Copy $${b}`, icon: "pi-dollar", onSelect: () => { void clipboardWrite(`$${b}`); } });
  }
  if (s.seed) copy.push({ label: "Copy seed", icon: "pi-hashtag", onSelect: () => { void clipboardWrite(s.seed); } });
  if (s.id) copy.push({ label: "Copy module id", icon: "pi-id-card", onSelect: () => { void clipboardWrite(s.id); } });
  openMenu(ev, s.key, grouped(go, copy, [pinItem(s.key)]), {
    icon: KIND_ICONS[s.kind].replace(/^pi\s+/, ""),
    iconColor: kindColor(s.kind),
    label: `${s.order} · ${s.name || s.kindLabel}`,
  });
}
</script>

<template>
  <div ref="root" class="wp-debug" :class="{ 'wp-debug--skipped': isSkipped }">
    <template v-if="model">
      <header class="wp-dbg-head" data-wp-part="summary" data-wp-part-label="Summary" data-test="dbg-head">
        <CopyButton
          v-if="model.runSeed.value"
          v-tooltip="model.runSeed.hint"
          :text="model.runSeed.value"
          :label="`Copy the ${model.runSeed.label}`"
          class="wp-dbg-head__seed"
          :class="`is-${model.runSeed.kind}`"
          data-test="dbg-seed"
        ><span class="wp-dbg-head__seed-label">{{ model.runSeed.label }}</span>{{ model.runSeed.value }}</CopyButton>
        <Button
          v-if="model.runSeed.others > 0"
          size="sm"
          variant="ghost"
          class="wp-dbg-head__seeds"
          :hint="nodeSeedsHint"
          data-test="dbg-node-seeds"
          @click="activeTab = 'trace'"
        >+{{ model.runSeed.others }} seed{{ model.runSeed.others === 1 ? "" : "s" }}</Button>
        <div v-if="iterationCount > 1" class="wp-dbg-iter" role="navigation" aria-label="loop iteration picker">
          <Button
            size="sm"
            variant="ghost"
            icon="pi-chevron-left"
            :disabled="iterationIndex <= 0"
            data-test="dbg-iter-prev"
            hint="Previous iteration"
            @click="gotoIteration(iterationIndex - 1)"
          />
          <span class="wp-dbg-iter__label" data-test="dbg-iter-label" :title="frameTitle">{{ frameLabel }}</span>
          <Button size="sm" variant="ghost" :disabled="iterationIndex>= iterationCount - 1"
            data-test="dbg-iter-next"
            title="Next iteration"
            @click="gotoIteration(iterationIndex + 1)"
          ><i class="pi pi-chevron-right" aria-hidden="true" /></Button>
        </div>
        <span class="wp-dbg-head__stat">{{ model.steps.length }} step{{ model.steps.length === 1 ? "" : "s" }}</span>
        <span v-if="model.groups.length > 1" class="wp-dbg-head__stat">{{ model.groups.length }} nodes</span>
        <Button
          v-if="warnTone"
          variant="ghost"
          size="sm"
          class="wp-dbg-head__warn"
          :class="`is-${warnTone}`"
          icon="pi-exclamation-triangle"
          data-test="dbg-head-warn"
          @click="activeTab = 'warnings'"
        >
          <template v-if="model.counts.error">{{ model.counts.error }} error{{ model.counts.error === 1 ? "" : "s" }}</template>
          <template v-if="model.counts.error && model.counts.warning">, </template>
          <template v-if="model.counts.warning">{{ model.counts.warning }} warning{{ model.counts.warning === 1 ? "" : "s" }}</template>
          <template v-if="!model.counts.error && !model.counts.warning">{{ model.counts.info }} note{{ model.counts.info === 1 ? "" : "s" }}</template>
        </Button>
        <span v-else class="wp-dbg-head__ok" data-test="dbg-head-ok"><i class="pi pi-check-circle" aria-hidden="true" /> clean run</span>
        <div class="wp-dbg-head__actions">
          <Button
            v-if="canAsk"
            size="sm"
            variant="ghost"
            icon="pi-sparkles"
            hint="Ask the assistant about this run. It opens in the manager with the run attached; nothing is sent until you press Send."
            data-test="dbg-ask"
            @click="askRun()"
          >Ask</Button>
          <CopyButton :text="() => tabText" label="Copy this tab as JSON" size="sm" data-test="dbg-copy" />
          <Button
            size="sm"
            variant="ghost"
            icon="pi-download"
            data-test="dbg-download"
            aria-label="Download the full snapshot as JSON"
            @click="downloadJson"
          />
        </div>
      </header>

      <nav class="wp-dbg-tabs" data-wp-part="tabs" data-wp-part-label="Tabs">
        <WpTabs
          class="wp-dbg-tabs__list"
          :model-value="activeTab"
          :tabs="tabs"
          size="sm"
          aria-label="Debug views"
          test-prefix="dbg-tab"
          @update:model-value="activeTab = $event"
        />
        <span
          v-if="activeTab === 'vars' && model.negativeCount"
          class="wp-dbg-tabs__neg"
          data-test="dbg-neg-count"
          title="Variables that carry negative words"
        >{{ model.negativeCount }} negative{{ model.negativeCount === 1 ? "" : "s" }}</span>
        <SearchInput
          v-if="activeTab !== 'raw'"
          v-model="filterQuery"
          class="wp-dbg-filter"
          size="sm"
          data-test="dbg-filter"
          :placeholder="activeTab === 'vars' ? 'Filter variables…' : activeTab === 'trace' ? 'Filter steps…' : 'Filter warnings…'"
          aria-label="Filter"
          clear-label="Clear filter"
        />
        <Button
          v-if="activeTab === 'trace' && model.steps.length"
          size="sm"
          variant="ghost"
          :icon="allOpen ? 'pi-angle-double-up' : 'pi-angle-double-down'"
          data-test="dbg-expand-all"
          :aria-label="allOpen ? 'Collapse every step' : 'Expand every step'"
          @click="toggleAll"
        />
      </nav>

      <div class="wp-dbg-body">
        <template v-if="activeTab === 'vars'">
          <DebugVariables
            v-if="visibleVars.length"
            :rows="visibleVars"
            :pinned="pinned"
            :flashed="flashedVars"
            :uuid-to-name="uuidToName"
            :uuid-to-kind="uuidToKind"
            :ctx-active-key="ctxActiveKey"
            :node-info="nodeInfo"
            :steps-by-key="stepsByKey"
            :warnings-by-step="warningsByStep"
            :can-focus="canFocus"
            @goto-step="gotoStep"
            @row-menu="openVarMenu"
            @show-var="showVar"
          />
          <div v-else class="wp-dbg-empty">
            <i class="pi pi-dollar wp-dbg-empty__icon" aria-hidden="true" />
            <span class="wp-dbg-empty__line">{{ q ? "No variable matches." : "No variables in this context." }}</span>
          </div>
        </template>

        <template v-else-if="activeTab === 'trace'">
          <p v-if="model.version < 2" class="wp-dbg-note" data-test="dbg-old-note">
            This snapshot is from an older version. Run the graph again to see branch results, odds and nested picks.
          </p>
          <DebugTrace
            v-if="visibleGroups.length"
            :groups="visibleGroups"
            :show-group-heads="showGroupHeads"
            :expanded="expanded"
            :pinned="pinned"
            :flash-key="flashKey"
            :warnings-by-step="warningsByStep"
            :uuid-to-name="uuidToName"
            :uuid-to-kind="uuidToKind"
            :node-info="nodeInfo"
            :can-focus="canFocus"
            :ctx-active-key="ctxActiveKey"
            @toggle="toggleStep"
            @goto-step="gotoStep"
            @row-menu="openStepMenu"
            @focus-node="focusNode"
          />
          <div v-else class="wp-dbg-empty">
            <i class="pi pi-bolt wp-dbg-empty__icon" aria-hidden="true" />
            <span class="wp-dbg-empty__line">{{ q ? "No step matches." : "No modules ran." }}</span>
          </div>
        </template>

        <template v-else-if="activeTab === 'warnings'">
          <DebugWarnings
            v-if="visibleWarnings.length"
            :rows="visibleWarnings"
            :steps-by-key="stepsByKey"
            :uuid-to-name="uuidToName"
            :uuid-to-kind="uuidToKind"
            :can-ask="!!canAsk"
            @goto-step="gotoStep"
            @ask="askRun"
          />
          <div v-else class="wp-dbg-empty">
            <i class="pi pi-check-circle wp-dbg-empty__icon wp-dbg-empty__icon--ok" aria-hidden="true" />
            <span class="wp-dbg-empty__line">{{ q ? "No warning matches." : "No warnings." }}</span>
            <span v-if="!q" class="wp-dbg-empty__hint">Every reference and variable resolved.</span>
          </div>
        </template>

        <!-- eslint-disable-next-line vue/no-v-html -->
        <pre v-else class="wp-dbg-raw" v-html="rawHtml"></pre>
      </div>
    </template>

    <div v-else class="wp-dbg-empty wp-dbg-empty--prerun">
      <i class="pi pi-hourglass wp-dbg-empty__icon" aria-hidden="true" />
      <span class="wp-dbg-empty__line">No snapshot yet.</span>
      <span class="wp-dbg-empty__hint">Run the graph to see variables, the trace and warnings.</span>
    </div>

    <ContextMenu
      :visible="menu.visible"
      :x="menu.x"
      :y="menu.y"
      :items="menu.items"
      :header="menu.header"
      @close="closeMenu"
    />
  </div>
</template>

<style>
/* `wp-row-flash` keyframes, shared with the Context / Injector widgets. */
@import "../shared/row-primitives.css";
</style>

<style scoped>
.wp-debug {
  font-family: var(--wp-font-sans, sans-serif);
  font-size: 12px;
  padding: 6px;
  color: var(--wp-text);
  height: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  transition: opacity var(--wp-motion-quick) ease;
  min-height: 0;
}
.wp-debug--skipped { opacity: 0.45; }

.wp-dbg-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 2px 6px;
  font-size: 11px;
  color: var(--wp-text-dim);
}
.wp-copy-btn.wp-dbg-head__seed {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--wp-bg-deep, var(--wp-bg));
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius-sm, 3px);
  color: var(--wp-text);
  font: 500 11px/1.7 var(--wp-font-mono);
  padding: 0 7px;
  cursor: pointer;
}
.wp-dbg-head__seed .pi { font-size: 9px; color: var(--wp-text-dim); }
.wp-dbg-head__seed-label { font-family: var(--wp-font-sans); color: var(--wp-text-dim); }
.wp-dbg-head__seed:hover { border-color: var(--wp-border-strong, var(--wp-accent)); }
.wp-dbg-head__stat { white-space: nowrap; }
/* A kit ghost Button drawn as the old tinted pill. */
.wp-dbg-head__warn.wp-btn {
  gap: 5px; height: auto; min-height: 0; padding: 2px 8px; border: 0; border-radius: var(--wp-radius-cap, 999px);
  font: 600 10.5px/1.5 var(--wp-font-sans); color: var(--wp-warn); background: color-mix(in oklab, var(--wp-warn) 15%, transparent);
}
.wp-dbg-head__warn.wp-btn :deep(.pi) { font-size: 9px; }
.wp-dbg-head__warn.wp-btn:not(.wp-btn--link) :deep(.wp-btn__label) { line-height: inherit; text-box: normal; }
.wp-dbg-head__warn.wp-btn:hover:not(:disabled) { color: var(--wp-warn); background: color-mix(in oklab, var(--wp-warn) 25%, transparent); }
.wp-dbg-head__warn.is-error.wp-btn { color: var(--wp-red); background: color-mix(in oklab, var(--wp-red) 15%, transparent); }
.wp-dbg-head__warn.is-info.wp-btn { color: var(--wp-info, var(--wp-accent)); background: color-mix(in oklab, var(--wp-info, var(--wp-accent)) 15%, transparent); }
.wp-dbg-head__ok { display: inline-flex; align-items: center; gap: 4px; color: var(--wp-green); }
.wp-dbg-head__ok .pi { font-size: 10px; }
.wp-dbg-head__actions { margin-left: auto; display: flex; gap: 2px; }

.wp-dbg-iter { display: inline-flex; align-items: center; gap: 2px; }
.wp-dbg-iter__label { font: 500 10.5px/1 var(--wp-font-mono); color: var(--wp-text-muted); min-width: 64px; text-align: center; }

.wp-dbg-tabs {
  display: flex;
  align-items: center;
  gap: 2px;
  border-bottom: 1px solid var(--wp-border);
}
/* The tabs are the shared WpTabs; the nav draws the one underline under
 * them and the filter beside them. */
.wp-dbg-tabs__list { flex: 0 1 auto; min-width: 0; }
.wp-dbg-tabs__list :deep(.wp-tabset__list) { border-bottom: 0; }
.wp-dbg-tabs__neg {
  margin-left: auto;
  font: 600 9.5px/1 var(--wp-font-mono);
  padding: 3px 6px;
  border-radius: min(4px, var(--wp-radius-cap, 999px));
  white-space: nowrap;
  background: var(--wp-red-bg, color-mix(in oklab, var(--wp-red) 15%, transparent));
  color: var(--wp-red);
}
.wp-dbg-tabs__neg + .wp-dbg-filter { margin-left: 6px; }

.wp-dbg-filter {
  margin-left: auto;
  width: 150px;
  margin-bottom: 3px;
}


.wp-dbg-body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding-top: 4px;
  /* The trace rows shorten themselves by the body's width. */
  container: wp-dbg-body / inline-size;
}
.wp-dbg-note {
  margin: 2px 0 6px;
  padding: 5px 8px;
  border-radius: var(--wp-radius-sm, 3px);
  background: color-mix(in oklab, var(--wp-info, var(--wp-accent)) 12%, transparent);
  color: var(--wp-text-muted);
  font-size: 11px;
}
.wp-dbg-raw {
  margin: 0;
  font: 11px/1.5 var(--wp-font-mono);
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--wp-text);
}
.wp-dbg-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 28px 16px;
  text-align: center;
}
.wp-dbg-empty--prerun { margin: auto 0; }
.wp-dbg-empty__icon { font-size: 26px; color: color-mix(in srgb, var(--wp-accent) 65%, var(--wp-text3)); opacity: 0.65; }
.wp-dbg-empty__icon--ok { color: var(--wp-green); }
.wp-dbg-empty__line { font-weight: 600; color: var(--wp-text-muted); }
.wp-dbg-empty__hint { font-size: 11px; color: var(--wp-text-dim); }

/* JSON highlight tokens (see highlight.ts). */
.wp-dbg-raw :deep(.wp-jh-k) { color: var(--wp-accent); }
.wp-dbg-raw :deep(.wp-jh-s) { color: var(--wp-amber); }
.wp-dbg-raw :deep(.wp-jh-n) { color: var(--wp-green); }
.wp-dbg-raw :deep(.wp-jh-b) { color: var(--wp-violet); font-weight: 600; }
.wp-dbg-raw :deep(.wp-jh-p) { color: var(--wp-text-dim, var(--wp-text3)); }
</style>

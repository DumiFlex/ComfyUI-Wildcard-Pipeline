<script setup lang="ts">
/**
 * Trace tab: every module and injector row in run order, grouped by the
 * Context node that ran it. A row says what the step wrote; clicking it
 * opens DebugStepDetail with the reasons.
 */
import WpIconButton from "@/kit/WpIconButton.vue";
import { nextTick, ref, watch } from "vue";
import RichTextPreview from "../../manager/components/RichTextPreview.vue";
import DebugStepDetail from "./DebugStepDetail.vue";
import { TEMPLATE_TYPE, valueTypeLook, type ValueTypeLook } from "../injector/value-types";
import {
  KIND_ICONS,
  NODE_KINDS,
  NODE_KIND_TITLES,
  kindColor,
  type Kind,
  type NodeInfo,
  type TraceGroup,
  type TraceStep,
  type WarningRow,
} from "./debug-model";

const props = defineProps<{
  groups: TraceGroup[];
  showGroupHeads: boolean;
  expanded: Set<string>;
  pinned: Set<string>;
  flashKey: string | null;
  warningsByStep: Map<string, WarningRow[]>;
  uuidToName: Map<string, string>;
  uuidToKind: Map<string, string>;
  nodeInfo: (nodeId: string) => NodeInfo;
  canFocus: boolean;
  ctxActiveKey: string | null;
}>();
const emit = defineEmits<{
  (e: "toggle", key: string): void;
  (e: "goto-step", key: string): void;
  (e: "row-menu", ev: MouseEvent, step: TraceStep): void;
  (e: "focus-node", nodeId: string, step?: TraceStep): void;
}>();

// Open rows whose one-line value is cut off in the row. Their detail repeats
// the value in full; a value that already fits isn't repeated.
const root = ref<HTMLElement | null>(null);
const clipped = ref<Set<string>>(new Set());
watch(
  () => [props.expanded, props.groups],
  async () => {
    await nextTick();
    const next = new Set<string>();
    for (const key of props.expanded) {
      const val = root.value?.querySelector<HTMLElement>(`[data-step-key="${key}"] .wp-dbg-step__val`);
      if (val && val.scrollWidth > val.clientWidth + 1) next.add(key);
    }
    clipped.value = next;
  },
  { immediate: true },
);

/** Show a single value again in full under the row: always when it is long,
 *  and whenever the row had to cut it off (a narrow node clips short ones). */
function showFullValue(s: TraceStep): boolean {
  return s.writes.length === 1 && (s.writes[0].value.length > 60 || clipped.value.has(s.key));
}

function title(s: TraceStep): string {
  if (s.name) return s.name;
  if (s.kind === "constraint") return "constraint";
  if (s.bindings.length) return `$${s.bindings[0]}`;
  return s.id ? s.id.slice(0, 8) : "—";
}

function refName(uuid: string): string {
  return props.uuidToName.get(uuid) ?? uuid.slice(0, 8);
}

/** A Context node goes by its codename (the name on the node itself); other
 *  nodes by their title. The graph id is only a fallback for a node that is
 *  no longer on the canvas, and otherwise lives in the tooltip. */
function groupLabel(g: TraceGroup): string {
  if (!g.nodeId) return "Chain";
  const info = props.nodeInfo(g.nodeId);
  // The node's own title; a Context's codename sits beside it as a chip.
  return info.title || NODE_KIND_TITLES[groupKind(g) ?? "unknown"] || (info.codename ? "WP Context" : `Node ${g.nodeId}`);
}
/** The node kind a group came from (Loop, Toggles …), or null for a
 *  Context node, whose rows are modules. */
function groupKind(g: TraceGroup): Kind | null {
  const k = g.steps[0]?.kind;
  return k && NODE_KINDS.has(k) ? k : null;
}
/** A node group's rows as card entries (each row is one variable). */
/** An Injector step's wire type, in the Injector's own icon and colour. */
function typeLook(s: TraceStep): ValueTypeLook {
  return s.isTemplate ? TEMPLATE_TYPE : valueTypeLook(s.valueType);
}
function groupIcon(g: TraceGroup): string {
  const k = groupKind(g);
  return k ? KIND_ICONS[k] : "pi pi-sitemap";
}
function groupColor(g: TraceGroup): string {
  const k = groupKind(g);
  return k ? kindColor(k) : "var(--wp-accent-text, var(--wp-accent))";
}
function groupTooltip(g: TraceGroup): string {
  if (!g.nodeId) return "";
  return `node id ${g.nodeId}`;
}
</script>

<template>
  <div ref="root" class="wp-dbg-trace" data-test="dbg-trace">
    <section v-for="(g, gi) in groups" :key="`${g.nodeId}:${gi}`" class="wp-dbg-group">
      <header v-if="showGroupHeads" class="wp-dbg-group__head" data-test="dbg-group-head">
        <i :class="['wp-dbg-group__icon', groupIcon(g)]" :style="{ color: groupColor(g) }" aria-hidden="true" />
        <span class="wp-dbg-group__title" :title="groupTooltip(g)" data-test="dbg-group-title">{{ groupLabel(g) }}</span>
        <span
          v-if="g.nodeId && nodeInfo(g.nodeId).codename"
          class="wp-dbg-group__title wp-dbg-group__title--codename"
          title="The Context's codename"
          data-test="dbg-group-codename"
        >{{ nodeInfo(g.nodeId).codename }}</span>
        <span
          v-if="g.seed"
          class="wp-dbg-group__seed"
          :title="g.seedSource ? `Chain seed this node ran with, made from: ${g.seedSource}` : 'Chain seed this node ran with'"
          data-test="dbg-group-seed"
        >seed {{ g.seed }}<span v-if="g.seedSource" class="wp-dbg-group__seedsrc"> · {{ g.seedSource }}</span></span>
        <WpIconButton
          v-if="canFocus && g.nodeId"
          class="wp-dbg-group__focus"
          icon="pi-arrow-up-right"
          label="Select this node on the canvas"
          @click="emit('focus-node', g.nodeId)"
        />
      </header>
      <div
        v-for="s in g.steps"
        :key="s.key"
        class="wp-dbg-step"
        :class="[
          `is-${s.status}`,
          {
            'is-open': expanded.has(s.key),
            'wp-row-flash': flashKey === s.key,
            'is-ctx': ctxActiveKey === s.key,
          },
        ]"
        :style="{ '--wp-dbg-kind': kindColor(s.kind) }"
        :data-step-key="s.key"
        :data-kind="s.kind"
        data-test="dbg-step"
      >
        <div
          class="wp-dbg-step__row"
          role="button"
          tabindex="0"
          :aria-expanded="expanded.has(s.key)"
          :title="s.id ? `module ${s.id}` : ''"
          @click="emit('toggle', s.key)"
          @keydown.enter.prevent="emit('toggle', s.key)"
          @keydown.space.prevent="emit('toggle', s.key)"
          @contextmenu="(ev) => emit('row-menu', ev, s)"
        >
          <span class="wp-dbg-step__order">{{ s.order }}</span>
          <span class="wp-kind-chip wp-dbg-step__kind" :class="`wp-kind-chip--${s.kind === 'unknown' ? 'unknown' : s.kind}`" :title="s.kindLabel"><i :class="KIND_ICONS[s.kind]" aria-hidden="true" /><span class="wp-dbg-step__kind-label">{{ s.kindLabel }}</span></span>
          <span class="wp-dbg-step__title" :title="title(s)">
            <i v-if="pinned.has(s.key)" class="pi pi-star-fill wp-dbg-pin" aria-label="pinned" />
            <span class="wp-dbg-step__title-text">{{ title(s) }}</span>
            <i v-if="s.internal" class="pi pi-eye-slash wp-dbg-flag" title="Internal: kept out of the prompt" />
            <i v-if="s.seedLocked" class="pi pi-lock wp-dbg-flag" title="Rolled with a locked seed" />
          </span>
          <span class="wp-dbg-step__main">
            <span class="wp-dbg-step__sum">
              <template v-if="s.constraint">
                <code>${{ refName(s.constraint.source) }}</code>
                <span class="wp-dbg-step__arrow">→</span>
                <code>${{ refName(s.constraint.target) }}</code>
              </template>
              <template v-else-if="s.writes.length">
                <code class="wp-dbg-step__var" :title="`$${s.writes[0].variable}`">${{ s.writes[0].variable }}</code>
                <span class="wp-dbg-step__arrow">=</span>
                <span class="wp-dbg-step__val">
                  <RichTextPreview
                    v-if="s.writes[0].value"
                    :value="s.writes[0].value"
                    :uuid-to-name="uuidToName"
                    :uuid-to-kind="uuidToKind"
                    surface="wildcard"
                  />
                  <span v-else class="wp-dbg-step__empty">empty</span>
                </span>
                <span v-if="s.writes.length > 1" class="wp-dbg-step__more">+{{ s.writes.length - 1 }}</span>
              </template>
              <template v-else-if="s.bindings.length && s.status !== 'ok'">
                <code>${{ s.bindings.join(", $") }}</code>
              </template>
            </span>
            <span class="wp-dbg-step__badges">
              <span v-if="s.source" class="wp-dbg-badge wp-dbg-badge--kind" data-test="dbg-step-source" title="Where this value came from">{{ s.source }}</span>
              <span
                v-if="s.valueType"
                class="wp-dbg-badge wp-dbg-badge--type"
                :style="{ '--wp-dbg-type': typeLook(s).color }"
                :title="s.isTemplate ? 'Template rendered from $slot values' : 'Value type on the wire'"
              ><i :class="['pi', typeLook(s).icon]" aria-hidden="true" />{{ s.isTemplate ? "TPL" : s.valueType }}</span>
              <span
                v-if="typeof s.detail?.chance === 'number' && s.detail.chance < 0.995"
                class="wp-dbg-badge"
                title="Odds of the option that was picked"
              >{{ Math.round(s.detail.chance * 100) }}%</span>
              <span v-if="s.warningCount" class="wp-dbg-badge wp-dbg-badge--warn" :title="`${s.warningCount} warning${s.warningCount === 1 ? '' : 's'}`">
                <i class="pi pi-exclamation-triangle" aria-hidden="true" /> {{ s.warningCount }}
              </span>
              <span v-if="s.status !== 'ok'" class="wp-dbg-status" :class="`is-${s.status}`" data-test="dbg-status">{{ s.statusLabel }}</span>
            </span>
          </span>
          <i class="pi pi-chevron-right wp-dbg-step__chev" aria-hidden="true" />
        </div>
        <div v-if="expanded.has(s.key)" class="wp-dbg-step__detail">
          <div v-if="s.writes.length > 1" class="wp-dbg-step__writes">
            <div v-for="(w, wi) in s.writes" :key="wi" class="wp-dbg-step__write">
              <code>${{ w.variable }}</code>
              <span class="wp-dbg-step__arrow">=</span>
              <RichTextPreview
                v-if="w.value"
                :value="w.value"
                :uuid-to-name="uuidToName"
                :uuid-to-kind="uuidToKind"
                surface="wildcard"
              />
              <span v-else class="wp-dbg-step__empty">empty</span>
              <span v-if="w.overwrite" class="wp-dbg-step__more" title="Replaced an earlier value">↻</span>
            </div>
          </div>
          <div v-else-if="showFullValue(s)" class="wp-dbg-step__full" data-test="dbg-full-value">
            <RichTextPreview
              :value="s.writes[0].value"
              :uuid-to-name="uuidToName"
              :uuid-to-kind="uuidToKind"
              surface="wildcard"
            />
          </div>
          <div v-if="s.writes.some((w) => w.negative)" class="wp-dbg-step__negs">
            <div
              v-for="(w, wi) in s.writes.filter((x) => x.negative)"
              :key="wi"
              class="wp-dbg-step__neg"
              data-test="dbg-step-neg"
              title="The negative words this variable carries after this step"
            >
              <code>${{ w.variable }}</code>
              <span class="wp-dbg-step__neg-label">negative:</span>
              <span class="wp-dbg-step__neg-text">{{ w.negative }}</span>
            </div>
          </div>
          <DebugStepDetail
            :step="s"
            :warnings="warningsByStep.get(s.key) ?? []"
            :uuid-to-name="uuidToName"
            :uuid-to-kind="uuidToKind"
            :can-focus="canFocus"
            @goto-step="(k) => emit('goto-step', k)"
            @focus-node="(id) => emit('focus-node', id, s)"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.wp-dbg-badge.wp-dbg-badge--type {
  display: inline-flex; align-items: center; gap: 3px;
  color: var(--wp-dbg-type);
  background: color-mix(in oklab, var(--wp-dbg-type) 16%, transparent);
}
.wp-dbg-badge--type .pi { font-size: 8px; }
/* One grid for the whole trace: rows sit on its columns (subgrid), so the
   type and name columns are exactly as wide as their longest entry (a name
   is capped at a share of the node) and the value takes all that is left. */
.wp-dbg-trace {
  display: grid;
  grid-template-columns: 18px max-content fit-content(40%) minmax(0, 1fr) 12px;
  column-gap: 8px;
  row-gap: 8px;
}
.wp-dbg-group, .wp-dbg-step, .wp-dbg-step__row {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
}
.wp-dbg-group__head, .wp-dbg-step__detail { grid-column: 1 / -1; min-width: 0; }
.wp-dbg-group__head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 2px 4px 4px;
  font-size: 10px;
  color: var(--wp-text-dim);
}
.wp-dbg-group__icon { font-size: 10px; }
.wp-dbg-group__title { font: 600 11px/1.4 var(--wp-font-sans); color: var(--wp-text); }
.wp-dbg-group__seed { font-family: var(--wp-font-mono); }
.wp-dbg-group__seedsrc { font-family: var(--wp-font-sans); color: var(--wp-text-dim, var(--wp-text3)); }
.wp-dbg-group__title--codename {
  font: 600 10.5px/1.5 var(--wp-font-mono);
  padding: 0 7px;
  /* A finite radius, not 999px: Firefox draws a bordered full pill in pieces
     that seam at canvas zooms like 0.64 / 0.8 (docs/component-standard.md). */
  border-radius: min(7px, var(--wp-radius-cap, 999px)); /* ~18px tall */
  border: 1px solid var(--wp-border);
}
.wp-dbg-group__focus { margin-left: auto; }
.wp-dbg-step {
  border-top: 1px solid var(--wp-border-soft, var(--wp-border));
}
.wp-dbg-step:first-of-type { border-top-color: var(--wp-border); }
.wp-dbg-step.is-open { background: color-mix(in oklab, var(--wp-bg-deep, var(--wp-bg)) 70%, transparent); }
.wp-dbg-step.is-ctx .wp-dbg-step__row { outline: 1px solid var(--wp-accent); outline-offset: -1px; }
.wp-dbg-step__row {
  align-items: center;
  padding: 5px 6px;
  cursor: pointer;
  min-height: 26px;
}
/* A narrow node keeps only the type's icon, so the value still shows. */
@container wp-dbg-body (max-width: 440px) {
  .wp-dbg-trace { grid-template-columns: 18px max-content fit-content(32%) minmax(0, 1fr) 12px; }
  .wp-dbg-step__kind-label { display: none; }
}
/* Placed by number, so a hidden cell can't shift the ones after it. */
.wp-dbg-step__row > .wp-dbg-step__order { grid-column: 1; }
.wp-dbg-step__row > .wp-dbg-step__kind { grid-column: 2; }
.wp-dbg-step__row > .wp-dbg-step__title { grid-column: 3; }
.wp-dbg-step__row > .wp-dbg-step__main { grid-column: 4; }
.wp-dbg-step__row > .wp-dbg-step__chev { grid-column: 5; }
.wp-dbg-step__row > * { grid-row: 1; }
.wp-dbg-step__main { display: flex; align-items: center; gap: 8px; min-width: 0; }
.wp-dbg-step__row:hover { background: var(--wp-row-hover, var(--wp-bg2)); }
.wp-dbg-step__row:focus-visible { outline: 1px solid var(--wp-accent); outline-offset: -1px; }
.wp-dbg-step__order { font: 500 9px/1 var(--wp-font-mono); color: var(--wp-text-dim); text-align: right; }
.wp-dbg-step__kind { font-size: 9px; justify-self: start; display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; }
.wp-dbg-step__kind .pi { font-size: 8px; }
/* Each row wears its kind's colour on the left edge, so rows from a Loop,
   Toggles or Model Info node read apart from a Context's modules. */
.wp-dbg-step { box-shadow: inset 2px 0 0 color-mix(in oklab, var(--wp-dbg-kind, transparent) 70%, transparent); }
.wp-dbg-step__title {
  font: 600 11px/1.3 var(--wp-font-sans);
  color: var(--wp-text);
  white-space: nowrap;
  overflow: hidden;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.wp-dbg-step__title-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.wp-dbg-flag { font-size: 9px; color: var(--wp-text-dim); }
.wp-dbg-pin { font-size: 9px; color: var(--wp-amber, var(--wp-warn)); }
.wp-dbg-step__sum {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  font-size: 11px;
  color: var(--wp-text-muted);
}
.wp-dbg-step__sum code, .wp-dbg-step__write code {
  font-family: var(--wp-font-mono);
  color: var(--wp-accent-text, var(--wp-accent));
  flex: none;
}
.wp-dbg-step__arrow { color: var(--wp-text-dim); flex: none; }
/* A long name keeps at most half the summary, so the value still shows. */
.wp-dbg-step__sum code.wp-dbg-step__var { flex: none; max-width: 50%; overflow: hidden; text-overflow: ellipsis; }
.wp-dbg-step__val { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* The row is a one-line summary; the full value lives in the detail. */
.wp-dbg-step__val :deep(*) { white-space: nowrap; }
.wp-dbg-step__empty { font-style: italic; color: var(--wp-text-dim); }
.wp-dbg-step__more { font: 500 9px/1 var(--wp-font-mono); color: var(--wp-text-dim); flex: none; }
.wp-dbg-step__badges:empty { display: none; }
.wp-dbg-step__badges { flex: none; display: inline-flex; align-items: center; gap: 4px; }
.wp-dbg-badge {
  font: 600 9px/1 var(--wp-font-mono);
  padding: 3px 5px;
  border-radius: var(--wp-radius-cap, 999px);
  background: var(--wp-bg-2, var(--wp-bg2));
  color: var(--wp-text-dim);
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.wp-dbg-badge .pi { font-size: 8px; }
.wp-dbg-badge--kind { font-family: var(--wp-font-sans); color: var(--wp-dbg-kind); background: color-mix(in oklab, var(--wp-dbg-kind) 14%, transparent); }
.wp-dbg-badge--warn { background: color-mix(in oklab, var(--wp-warn) 18%, transparent); color: var(--wp-warn); }
.wp-dbg-status {
  font: 600 9px/1 var(--wp-font-sans);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 3px 6px;
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  color: var(--wp-text-dim);
  background: var(--wp-bg-2, var(--wp-bg2));
}
.wp-dbg-status.is-error { color: var(--wp-red); background: color-mix(in oklab, var(--wp-red) 16%, transparent); }
.wp-dbg-status.is-never { color: var(--wp-warn); background: color-mix(in oklab, var(--wp-warn) 16%, transparent); }
.wp-dbg-step.is-off .wp-dbg-step__row, .wp-dbg-step.is-frame .wp-dbg-step__row { opacity: 0.55; }
.wp-dbg-step.is-error { box-shadow: inset 2px 0 0 var(--wp-red); }
.wp-dbg-step__chev { font-size: 8px; color: var(--wp-text-dim); transition: transform var(--wp-motion-quick, 0.12s) ease; }
.wp-dbg-step.is-open .wp-dbg-step__chev { transform: rotate(90deg); }
.wp-dbg-step__negs { display: flex; flex-direction: column; gap: 1px; padding: 2px 8px 0 30px; font-size: 11px; }
.wp-dbg-step__neg { display: flex; flex-wrap: wrap; gap: 5px; align-items: baseline; }
.wp-dbg-step__neg code { font-family: var(--wp-font-mono); color: var(--wp-accent-text, var(--wp-accent)); }
.wp-dbg-step__neg-label { font: 600 10px/1.5 var(--wp-font-mono); color: var(--wp-red); }
.wp-dbg-step__neg-text { color: var(--wp-red); word-break: break-word; }
.wp-dbg-step__writes, .wp-dbg-step__full {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 8px 0 30px;
  font-size: 11px;
  color: var(--wp-text);
  word-break: break-word;
}
.wp-dbg-step__write { display: flex; gap: 5px; align-items: baseline; flex-wrap: wrap; }
</style>

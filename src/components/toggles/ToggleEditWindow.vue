<script setup lang="ts">
/**
 * One WP Toggles toggle's settings, in a kit `Modal`: the node
 * keeps its edit view (mode, order, globe, remove, labels) and the row's
 * pencil opens this. It edits a draft of the row; Done hands the draft and
 * its group back to `TogglesWidget.vue`, which stores it (a name change
 * carries a variable that followed the old name along). The strip on top is
 * the row as the node will draw it.
 */
import { computed, defineAsyncComponent, ref } from "vue";
import Input from "@/kit/Input.vue";
import WpSegmented from "@/kit/WpSegmented.vue";
import Checkbox from "@/kit/Checkbox.vue";
import WpSelect from "@/kit/WpSelect.vue";
import Combobox from "@/kit/Combobox.vue";
import ColorField from "@/kit/ColorField.vue";
import IconPicker from "@/kit/IconPicker.vue";
import { vTooltip } from "@/kit/tooltip";
import { vToggleRow } from "@/kit/toggle-row";
import Modal from "@/kit/Modal.vue";
import ConfirmModal from "@/kit/ConfirmModal.vue";
import Button from "@/kit/Button.vue";
import Kbd from "@/kit/Kbd.vue";
import Banner from "@/kit/Banner.vue";
import Disclosure from "@/kit/Disclosure.vue";
import ToggleRowView from "./ToggleRow.vue";
import { varColorClass } from "../shared/var-color";
import type { LockTarget, PickStyle, ToggleControl, ToggleLock, ToggleRow, ToggleStyle } from "../../extension/toggles";
import { canLock, missingTargets, targetKey, unfitTargets, type LockChoice } from "../../extension/toggle-lock";
import { drivesOff, withSavedGroups, type ControlState, type GroupChoice } from "../../extension/toggle-control";
import { kindColorVar, kindIcon } from "../shared/kind-icons";
import type { VarProducerLike } from "../../manager/components/RefChip.vue";
import { INLINE_PICKS_NOTE, hasInlinePicks, tokenize } from "../context/editors/_shared/preview-tokens";

const RichTextInput = defineAsyncComponent(() => import("../../manager/components/RichTextInput.vue"));
const NegativeField = defineAsyncComponent(() => import("../../manager/components/NegativeField.vue"));

interface Choice { value: string; label: string }

const props = defineProps<{
  t: ToggleRow;
  pickOne: boolean;
  pickStyle?: PickStyle | undefined;
  shownOn: boolean;
  effOn: boolean;
  parentName: string;
  blocked: boolean;
  problem?: string | undefined;
  needsOptions: Choice[];
  /** Label groups to move to; empty hides the field. */
  groupOptions: Choice[];
  groupId: string;
  /** All 16 outputs are taken (an unpinned toggle can't get one). */
  outputsFull: boolean;
  controlState?: ControlState | null | undefined;
  canvasGroups?: GroupChoice[] | undefined;
  varSuggestions?: string[] | undefined;
  varProducers?: Map<string, VarProducerLike> | undefined;
  nodeTitle?: string | undefined;
  /** Rows of the canvas's WP Contexts the lock setting can pick. */
  lockChoices?: LockChoice[] | undefined;
}>();
const emit = defineEmits<{ done: [next: ToggleRow, groupId: string]; cancel: [] }>();

// Plain copies: the props are reactive proxies.
const d = ref<ToggleRow>(JSON.parse(JSON.stringify(props.t)) as ToggleRow);
const draftGroup = ref(props.groupId);
const dirty = computed(() => JSON.stringify(d.value) !== JSON.stringify(props.t) || draftGroup.value !== props.groupId);

function patch(p: Partial<ToggleRow>): void {
  const next: Record<string, unknown> = { ...d.value, ...p };
  // An undefined field is stored as absent.
  for (const k of Object.keys(next)) if (next[k] === undefined) delete next[k];
  d.value = next as unknown as ToggleRow;
}
function value(ev: Event): string {
  return (ev.target as HTMLInputElement).value.trim();
}

const CONTROLS = [
  { value: "", label: "Nothing", hint: "Off only writes false and sends False" },
  { value: "mute", label: "Mute", hint: "Off also mutes the nodes wired into the dot in front of the row" },
  { value: "bypass", label: "Bypass", hint: "Off also bypasses the nodes wired into the dot in front of the row" },
];
function setControl(v: string): void {
  patch(v ? { control: v as ToggleControl } : { control: undefined, groups: undefined, hide_dot: undefined });
}
function setGroups(v: string[] | string | null): void {
  const list = Array.isArray(v) ? v : [];
  // The first group picked for a toggle with nothing wired into its dot
  // hides the dot: a group toggle needs no wire.
  const first = list.length && !d.value.groups?.length && !props.controlState;
  patch({ groups: list.length ? list : undefined, ...(first ? { hide_dot: true as const } : {}) });
}

const LOCKS = [
  { value: "", label: "Nothing", hint: "On doesn't lock anything" },
  { value: "seed", label: "Lock seed", hint: "On locks the seed each picked row rolled last run" },
  { value: "value", label: "Lock value", hint: "On locks the option each picked wildcard took last run, and the picks of a combine's or derivation's @ references" },
];
/** Rows dropped when the mode changed to Lock value (they can only lock a seed). */
const droppedForValue = ref(0);
function setLock(v: string): void {
  if (!v) {
    droppedForValue.value = 0;
    patch({ lock: undefined, lock_targets: undefined });
    return;
  }
  const mode = v as ToggleLock;
  const unfit = new Set(unfitTargets(d.value.lock_targets, props.lockChoices ?? [], mode).map(targetKey));
  droppedForValue.value = unfit.size;
  const kept = (d.value.lock_targets ?? []).filter((t) => !unfit.has(targetKey(t)));
  patch({ lock: mode, lock_targets: kept.length ? kept : undefined });
}
/** Picked targets the canvas no longer has (node or row gone). */
const goneTargets = computed(() => (props.lockChoices ? missingTargets(d.value.lock_targets, props.lockChoices) : []));
/** The rows the picked mode can lock (Lock value: wildcards, and combines
 *  or derivations with an @ reference), each
 *  with its module's icon, plus picked rows that are gone. */
const lockOptions = computed(() => {
  const mode = d.value.lock ?? "seed";
  return [
    ...(props.lockChoices ?? []).filter((c) => canLock(c, mode)).map((c) => ({
      value: targetKey(c),
      label: c.label,
      icon: kindIcon(c.kind),
      iconColor: kindColorVar(c.kind),
    })),
    ...goneTargets.value.map((t) => ({ value: targetKey(t), label: `${t.node} · missing row`, hint: "not on the canvas", icon: "pi pi-exclamation-triangle", iconColor: "var(--wp-danger)" })),
  ];
});
function setTargets(v: string[] | string | null): void {
  const keys = Array.isArray(v) ? v : [];
  const known = new Map<string, LockTarget>([
    ...(props.lockChoices ?? []).map((c): [string, LockTarget] => [targetKey(c), { node: c.node, uid: c.uid }]),
    ...goneTargets.value.map((t): [string, LockTarget] => [targetKey(t), t]),
  ]);
  const list = keys.map((k) => known.get(k)).filter((t): t is LockTarget => !!t);
  patch({ lock_targets: list.length ? list : undefined });
}
const droppedNote = computed(() => {
  const n = droppedForValue.value;
  return `Lock value takes wildcards, plus combines and derivations whose text holds an @{} reference, so ${n} picked row${n === 1 ? " that can only lock its seed was" : "s that can only lock their seed were"} taken off. Pick Lock seed to lock ${n === 1 ? "it" : "them"}.`;
});
const goneNote = computed(() => {
  const n = goneTargets.value.length;
  return `${n} picked row${n === 1 ? " is" : "s are"} no longer on the canvas (${[...new Set(goneTargets.value.map((t) => t.node))].join(", ")}). Untick ${n === 1 ? "it" : "them"} or put the node back.`;
});

const STYLES: { value: ToggleStyle; label: string; hint: string }[] = [
  { value: "switch", label: "Switch", hint: "A sliding switch" },
  { value: "checkbox", label: "Check", hint: "A checkbox" },
  { value: "buttons", label: "Buttons", hint: "Two buttons with your own words, e.g. Day / Night" },
  { value: "chip", label: "Chip", hint: "A small chip with the name, lit when on" },
];

/** `$names` the Value or Off value reads that nothing upstream (nor this
 *  node) sets. Only with a graph to look at (`varSuggestions` given). */
const missingVars = computed(() => {
  const known = props.varSuggestions;
  const text = `${d.value.value ?? ""} ${d.value.off_value ?? ""}`;
  if (!known || !text.includes("$")) return [];
  const names = tokenize(text, "assembler")
    .filter((tok) => tok.kind === "var" && tok.varName)
    .map((tok) => tok.varName ?? "");
  return [...new Set(names)].filter((n) => !known.includes(n));
});
const missingNote = computed(() => {
  const list = missingVars.value.map((v) => "$" + v).join(", ");
  return missingVars.value.length > 1
    ? `${list}: nothing upstream sets these, so they print nothing`
    : `${list}: nothing upstream sets this, so it prints nothing`;
});

/** A colour field's value: the colour, or `none`. */
function colorValue(v: string | undefined): string {
  return v ?? "none";
}
/** A colour field's pick as a stored colour (`none` clears it). */
function pickColor(v: string): string | undefined {
  const c = v.slice(0, 7).toLowerCase();
  return /^#[0-9a-f]{6}$/.test(c) ? c : undefined;
}

/** The preview's switch: Any on shows (and flips) the draft's own choice. */
const previewOn = computed(() => (props.pickOne ? props.shownOn : d.value.on));
/** The preview's mute / bypass icon, from the draft: it shows as soon as
 *  When off is set, and follows Invert and the switch. */
const previewControl = computed<ControlState | null>(() => {
  const c = d.value.control;
  if (!c) return null;
  const on = props.pickOne ? props.effOn : d.value.on && !props.blocked;
  const word = c === "mute" ? "Mutes" : "Bypasses";
  const hint = props.controlState && props.controlState.control === c
    ? props.controlState.hint
    : `${word} when ${d.value.invert ? "on" : "off"}: what is wired into the dot${d.value.groups?.length ? " and the picked groups" : ""}`;
  return { control: c, active: drivesOff(on, d.value.invert), hint };
});
/** The header wears the toggle's own looks: icon colour (else its control
 *  colour), control colour on the chip, name colour on the name line. */
const headStyle = computed(() => {
  const s: Record<string, string> = {};
  if (d.value.icon_color) s["--wp-tgw-icon"] = d.value.icon_color;
  if (d.value.tint) s["--wp-tgw-tint"] = d.value.tint;
  if (d.value.text_color) s["--wp-tgw-text"] = d.value.text_color;
  return s;
});
function previewSet(on: boolean): void {
  if (!props.pickOne) patch({ on });
}

/** One line on the Advanced header: what the toggle also does. */
const advSummary = computed(() => {
  const parts: string[] = [];
  const c = d.value.control;
  if (c) parts.push(`${c === "mute" ? "Mutes" : "Bypasses"} when ${d.value.invert ? "on" : "off"}`);
  const n = d.value.lock_targets?.length ?? 0;
  if (d.value.lock) parts.push(`Locks ${d.value.lock === "value" ? "the value of" : "the seed of"} ${n} row${n === 1 ? "" : "s"}`);
  if (d.value.upstream) parts.push("Upstream can set it");
  return parts.join(" · ");
});
/** Advanced starts open when anything in it is set. */
const advOpen = ref(!!(props.t.control || props.t.lock || props.t.upstream));
// Closing with changes (Escape, ×, Cancel) asks first.
const asking = ref(false);
function cancel(): void {
  if (dirty.value) asking.value = true;
  else emit("cancel");
}
function onKey(ev: KeyboardEvent): void {
  // Ctrl/Cmd+Enter is Done from anywhere in the window.
  if (!asking.value && ev.key === "Enter" && (ev.ctrlKey || ev.metaKey)) {
    ev.preventDefault();
    emit("done", d.value, draftGroup.value);
  }
}
</script>

<template>
  <Modal :open="true" size="md" @update:open="(v: boolean) => { if (!v) cancel(); }" @keydown="onKey">
    <template #header="{ titleId }">
      <i class="pi wp-tgw__icon" :class="d.icon ? `pi-${d.icon}` : 'pi-sliders-h'" :style="headStyle" aria-hidden="true" data-test="tg-window-icon" />
      <div class="wp-tgw__titles">
        <div class="wp-tgw__title-row">
          <h3 :id="titleId" class="wp-tgw__title">{{ nodeTitle || 'WP Toggles' }}</h3>
          <span class="wp-tgw__chip" :style="headStyle">Toggle</span>
        </div>
        <div class="wp-tgw__sub" :style="headStyle" data-test="tg-window-sub">
          <span class="wp-tgw__subname">{{ d.name }}</span>
          <template v-if="d.var">
            <span aria-hidden="true"> · </span>
            <span class="wp-tgw__subvar" :class="d.text_color ? 'has-text' : varColorClass(d.var)">${{ d.var }}</span>
          </template>
        </div>
      </div>
    </template>
    <div class="wp-tgw__preview" data-test="tg-window-preview">
      <span class="wp-tgw__cap">ON THE NODE</span>
      <ToggleRowView
        :t="d"
        :pick-one="pickOne"
        :pick-style="pickStyle"
        :shown-on="previewOn"
        :eff-on="pickOne ? effOn : d.on && !blocked"
        :parent-name="parentName"
        :blocked="blocked"
        :indent="0"
        :editing="false"
        :needs-options="[]"
        :group-options="[]"
        group-id=""
        :outputs-full="outputsFull"
        :editable="false"
        :control-state="previewControl"
        @set-on="previewSet"
      />
    </div>
    <div class="wp-tgw__body">
      <div class="wp-tgr__edit" :data-test="`tg-editor-${d.id}`">
        <label class="wp-tgr__field">
          <span>Name <em>on the row and its output</em></span>
          <Input size="sm" :model-value="d.name" spellcheck="false" data-test="tg-name" @keydown.stop @change="patch({ name: value($event) })" />
        </label>
        <label class="wp-tgr__field">
          <span>Variable <em>{{ d.value || d.off_value ? `its Value while on, its Off value while off; $${d.var || 'name'}.bool is true or false` : 'true or false; the globe keeps it internal' }}</em></span>
          <span class="wp-tgr__var-row">
          <Input
            size="sm"
            mono
            prefix="$"
            class="wp-tgr__var"
            :class="d.var ? varColorClass(d.var) : undefined"
            :tone="problem ? 'warn' : undefined"
            :model-value="d.var"
            placeholder="variable_name"
            spellcheck="false"
            data-test="tg-var"
            @keydown.stop
            @change="patch({ var: value($event).replace(/^\$/, '') })"
          />
          <span v-tooltip="'Show the $variable under the name'" v-toggle-row class="wp-tgr__check">
            <Checkbox
              :model-value="!d.hide_var"
              size="sm"
              aria-label="Show the variable under the name"
              data-test="tg-show-var"
              @update:model-value="(v: boolean) => patch({ hide_var: v ? undefined : true })"
            />
            <span aria-hidden="true">Show</span>
          </span>
          </span>
        </label>
        <div class="wp-tgr__field">
          <span>Looks <em>icon and colours; None keeps the theme's</em></span>
          <span class="wp-tgr__looks">
            <IconPicker
              :model-value="d.icon ?? null"
              all
              size="sm"
              :color="d.icon_color"
              aria-label="Icon"
              data-test="tg-icon"
              @update:model-value="(v: string | null) => patch({ icon: v || undefined })"
            />
            <span class="wp-tgr__look">
              <ColorField :model-value="colorValue(d.icon_color)" allow-none presets compact aria-label="Icon colour" data-test="tg-icon-color" @update:model-value="(v: string) => patch({ icon_color: pickColor(v) })" />
              Icon
            </span>
            <span class="wp-tgr__look">
              <ColorField :model-value="colorValue(d.text_color)" allow-none presets compact aria-label="Name colour" data-test="tg-text-color" @update:model-value="(v: string) => patch({ text_color: pickColor(v) })" />
              Name
            </span>
            <span class="wp-tgr__look">
              <ColorField :model-value="colorValue(d.tint)" allow-none presets compact aria-label="Control colour" data-test="tg-tint" @update:model-value="(v: string) => patch({ tint: pickColor(v) })" />
              Control
            </span>
          </span>
        </div>
        <div class="wp-tgr__field">
          <span>Value <em>{{ pickOne ? "the variable and the pick get this, not true or the name" : "the variable gets this while on, instead of true" }}</em></span>
          <RichTextInput
            class="wp-tgr__value"
            :model-value="d.value ?? ''"
            surface="combine"
            multiline
            :rows="2"
            :placeholder="pickOne ? d.name : 'true'"
            :var-suggestions="varSuggestions ?? []"
            :var-producers="varProducers"
            :graph-aware="!!varProducers"
            aria-label="Value"
            data-test="tg-value"
            @update:model-value="(v: string) => patch({ value: v.trim() ? v : undefined })"
          />
          <NegativeField
            :model-value="d.negative"
            surface="combine"
            label="toggle"
            test-id="tg-negative"
            :var-suggestions="varSuggestions ?? []"
            :var-producers="varProducers"
            :graph-aware="!!varProducers"
            @update:model-value="(v: string | undefined) => patch({ negative: v })"
          />
        </div>
        <div v-if="!pickOne" class="wp-tgr__field">
          <span>Off value <em>the variable gets this while off; empty prints nothing</em></span>
          <RichTextInput
            class="wp-tgr__value"
            :model-value="d.off_value ?? ''"
            surface="combine"
            multiline
            :rows="2"
            :placeholder="d.value ? 'nothing' : 'false'"
            :var-suggestions="varSuggestions ?? []"
            :var-producers="varProducers"
            :graph-aware="!!varProducers"
            aria-label="Off value"
            data-test="tg-off-value"
            @update:model-value="(v: string) => patch({ off_value: v.trim() ? v : undefined })"
          />
          <NegativeField
            :model-value="d.off_negative"
            surface="combine"
            label="toggle while off"
            test-id="tg-off-negative"
            :var-suggestions="varSuggestions ?? []"
            :var-producers="varProducers"
            :graph-aware="!!varProducers"
            @update:model-value="(v: string | undefined) => patch({ off_negative: v })"
          />
        </div>
        <Banner v-if="missingVars.length" tone="warn" size="sm" data-test="tg-missing-vars">{{ missingNote }}</Banner>
        <Banner v-if="hasInlinePicks(`${d.value ?? ''} ${d.off_value ?? ''}`)" tone="warn" size="sm" data-test="tg-inline-picks">{{ INLINE_PICKS_NOTE }}</Banner>
        <div v-if="!pickOne" class="wp-tgr__field">
          <span>Style</span>
          <WpSegmented
            :model-value="d.style"
            :options="STYLES"
            size="sm"
            block
            aria-label="Style"
            test-prefix="tg-style"
            @update:model-value="(v: ToggleStyle) => patch({ style: v })"
          />
        </div>
        <div v-if="d.style === 'buttons' && !pickOne" class="wp-tgr__two">
          <label class="wp-tgr__field">
            <span>On word</span>
            <Input size="sm" :model-value="d.on_label ?? ''" placeholder="On" data-test="tg-on-label" @keydown.stop @change="patch({ on_label: value($event) || undefined })" />
          </label>
          <label class="wp-tgr__field">
            <span>Off word</span>
            <Input size="sm" :model-value="d.off_label ?? ''" placeholder="Off" data-test="tg-off-label" @keydown.stop @change="patch({ off_label: value($event) || undefined })" />
          </label>
        </div>
        <div v-if="!pickOne" class="wp-tgr__field">
          <span>Needs <em>only on while that toggle is on</em></span>
          <WpSelect
            :model-value="d.needs ?? ''"
            :options="needsOptions"
            aria-label="Needs"
            data-test="tg-needs"
            @update:model-value="(v: string) => patch({ needs: v || undefined })"
          />
        </div>
        <Disclosure v-model:open="advOpen" boxed size="sm" label="Advanced" :trigger-attrs="{ 'data-test': 'tg-advanced' }">
          <template #summary>
            <span class="wp-tgw__adv">Advanced</span>
            <span v-if="advSummary" class="wp-tgw__adv-sum" data-test="tg-advanced-summary">{{ advSummary }}</span>
          </template>
          <div class="wp-tgw__adv-body">
          <div class="wp-tgr__field">
            <span>When off <em>also mute or bypass other nodes</em></span>
            <WpSegmented
              :model-value="d.control ?? ''"
              :options="CONTROLS"
              size="sm"
              block
              aria-label="When off"
              test-prefix="tg-control"
              @update:model-value="setControl"
            />
          </div>
          <span v-if="d.control" v-tooltip="'Mute or bypass while the toggle is ON instead, for a node used only as a switchboard'" v-toggle-row class="wp-tgr__check">
            <Checkbox
              :model-value="!!d.invert"
              size="sm"
              aria-label="Invert"
              data-test="tg-invert"
              @update:model-value="(v: boolean) => patch({ invert: v ? true : undefined })"
            />
            <span aria-hidden="true">Invert: {{ d.control === "mute" ? "mute" : "bypass" }} while on</span>
          </span>
          <div v-if="d.control" class="wp-tgr__field">
            <span>Canvas groups <em>wire nodes into the dot in front of the row, or pick groups</em></span>
            <Combobox
              :model-value="d.groups ?? []"
              multiple
              :options="withSavedGroups(canvasGroups ?? [], d.groups ?? [])"
              placeholder="No groups"
              size="sm"
              aria-label="Canvas groups"
              data-test="tg-groups"
              @update:model-value="setGroups"
            />
          </div>
          <span
            v-if="d.control"
            v-tooltip="d.hide_dot ? 'Only the groups above are muted or bypassed' : 'Untick for a toggle that drives only canvas groups; a wire in the dot is dropped'"
            v-toggle-row
            class="wp-tgr__check"
          >
            <Checkbox
              :model-value="!d.hide_dot"
              size="sm"
              aria-label="Wire dot"
              data-test="tg-dot"
              @update:model-value="(v: boolean) => patch({ hide_dot: v ? undefined : true })"
            />
            <span aria-hidden="true">Wire dot in front of the row</span>
          </span>
          <div class="wp-tgr__field">
            <span>When on <em>also lock rows of WP Context nodes</em></span>
            <WpSegmented
              :model-value="d.lock ?? ''"
              :options="LOCKS"
              size="sm"
              block
              aria-label="When on"
              test-prefix="tg-lock"
              @update:model-value="setLock"
            />
          </div>
          <div v-if="d.lock" class="wp-tgr__field">
            <span>Rows to lock <em>any WP Context on the canvas, no wire needed</em></span>
            <Combobox
              :model-value="(d.lock_targets ?? []).map(targetKey)"
              multiple
              :options="lockOptions"
              placeholder="No rows"
              size="sm"
              aria-label="Rows to lock"
              data-test="tg-lock-targets"
              @update:model-value="setTargets"
            />
          </div>
          <Banner v-if="d.lock && goneTargets.length" tone="danger" size="sm" data-test="tg-lock-missing">{{ goneNote }}</Banner>
          <Banner v-if="d.lock === 'value' && droppedForValue" tone="info" size="sm" data-test="tg-lock-dropped">{{ droppedNote }}</Banner>
          <span v-tooltip="'When the upstream Context holds this variable as a yes/no word (true, on, 1, no …), it sets the switch'" v-toggle-row class="wp-tgr__check">
            <Checkbox
              :model-value="!!d.upstream"
              size="sm"
              aria-label="Upstream can set it"
              data-test="tg-upstream"
              @update:model-value="(v: boolean) => patch({ upstream: v ? true : undefined })"
            />
            <span aria-hidden="true">Upstream can set it</span>
          </span>
          </div>
        </Disclosure>
        <div v-if="groupOptions.length" class="wp-tgr__field">
          <span>Group</span>
          <WpSelect
            :model-value="draftGroup"
            :options="groupOptions"
            aria-label="Group"
            data-test="tg-group"
            @update:model-value="(v: string) => (draftGroup = v)"
          />
        </div>
        <div class="wp-tgr__edit-foot">
          <span v-tooltip="!d.pin && outputsFull ? 'All 16 outputs are in use' : 'Show a BOOLEAN output for switch nodes'" v-toggle-row class="wp-tgr__check">
            <Checkbox
              :model-value="d.pin"
              size="sm"
              :disabled="!d.pin && outputsFull"
              aria-label="BOOLEAN output"
              data-test="tg-pin"
              @update:model-value="(v: boolean) => patch({ pin: v })"
            />
            <span aria-hidden="true">BOOLEAN output</span>
          </span>
        </div>
      </div>
    </div>
    <template #footer>
      <span class="wp-tgw__hint"><Kbd keys="Mod+Enter" size="sm" /> Done · Changes save with the node when you press Done.</span>
      <Button size="sm" data-test="tg-window-cancel" @click="cancel">Cancel</Button>
      <Button size="sm" variant="primary" data-test="tg-window-done" @click="emit('done', d, draftGroup)">Done</Button>
    </template>
  </Modal>
  <ConfirmModal
    :open="asking"
    title="Discard your changes?"
    body="What you changed in this window isn't on the node yet."
    confirm-label="Discard"
    cancel-label="Keep editing"
    tone="warn"
    @confirm="asking = false; emit('cancel')"
    @cancel="asking = false"
  />
</template>

<style scoped>
/* The row as the node draws it stays on top while the settings scroll. */
.wp-tgw__preview {
  position: sticky;
  top: calc(-1 * var(--wp-space-5));
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: calc(-1 * var(--wp-space-5)) calc(-1 * var(--wp-space-5)) var(--wp-space-5);
  padding: 10px var(--wp-space-5);
  border-bottom: 1px solid var(--wp-border);
  background: var(--wp-bg-deep, var(--wp-bg));
}
.wp-tgw__icon { color: var(--wp-tgw-icon, var(--wp-tgw-tint, var(--wp-accent))); font-size: 14px; }
.wp-tgw__titles { flex: 1; min-width: 0; }
.wp-tgw__title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.wp-tgw__title { margin: 0; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-tgw__chip {
  flex: none;
  padding: 2px 6px;
  border-radius: min(2px, var(--wp-radius-cap, 999px));
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: color-mix(in srgb, var(--wp-tgw-tint, var(--wp-accent)) 22%, transparent);
  color: var(--wp-tgw-tint, var(--wp-accent));
}
.wp-tgw__subname { color: var(--wp-tgw-text, var(--wp-text)); font-weight: 600; }
.wp-tgw__subvar { font-family: var(--wp-font-mono, monospace); }
.wp-tgw__subvar.has-text { color: var(--wp-tgw-text); }
.wp-tgw__sub { margin-top: 3px; font-size: 11px; color: var(--wp-text-dim); }
.wp-tgw__hint { display: inline-flex; align-items: center; gap: 4px; margin-right: auto; font-size: 11px; color: var(--wp-text-dim); }
.wp-tgw__cap { font: 600 9px var(--wp-font-sans, sans-serif); letter-spacing: 0.08em; color: var(--wp-text-dim, var(--wp-text3)); }
/* The window is the panel: no second box around it. */
.wp-tgw__body .wp-tgr__edit { padding: 0; border: 0; background: none; }
.wp-tgr__edit { display: flex; flex-direction: column; gap: 10px; }
.wp-tgw__adv { font-size: 11px; font-weight: 600; color: var(--wp-text-muted, var(--wp-text2)); }
.wp-tgw__adv-sum { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; color: var(--wp-text-dim, var(--wp-text3)); }
.wp-tgw__adv-body { display: flex; flex-direction: column; gap: 10px; padding: 4px 0 6px; }
.wp-tgr__field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.wp-tgr__field > span { font-size: 10.5px; font-weight: 600; color: var(--wp-text-muted, var(--wp-text2)); }
.wp-tgr__field em { font-style: normal; font-weight: 400; color: var(--wp-text-dim, var(--wp-text3)); margin-left: 4px; }
.wp-tgr__two { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; }
.wp-tgr__edit-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.wp-tgr__check { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; cursor: pointer; }
.wp-tgr__var-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.wp-tgr__var-row .wp-tgr__var { flex: 1 1 0; min-width: 80px; }
.wp-tgr__looks { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; }
.wp-tgr__look { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--wp-text-muted, var(--wp-text2)); }
</style>

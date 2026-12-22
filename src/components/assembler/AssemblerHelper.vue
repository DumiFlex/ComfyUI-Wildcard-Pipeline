<script setup lang="ts">
import { copyText } from "@/kit/clipboard";
import { computed, ref, watch } from "vue";
import { varColorClass } from "../shared/var-color";
import { modelSyntaxHtml } from "../../widgets/richTokenize";
import { buildNegativePreview, type NegativesTable } from "../../extension/negatives";
import { templatePieces, templateVarReads } from "../../extension/template-pieces";
import { workOutMath } from "../../extension/math-text";
import ContextMenu, { type ContextMenuItem } from "@/kit/ContextMenu.vue";
import { kindIcon, type WpKind } from "../shared/kind-icons";
import {
  applyVarAccessor,
  isListVarValue,
  readRolledAxis,
  varAccessorParts,
  type ResolvedValue,
  type RolledAxes,
} from "../../widgets/richTokenize";
import Button from "@/kit/Button.vue";
import { vTooltip } from "@/kit/tooltip";
import { frameSentence, frameTag } from "./loop-frames";
import { tidyPreviewPieces } from "./preview-tidy";
import WpSegmented, { type SegmentedOption } from "@/kit/WpSegmented.vue";
import DropdownMenu from "@/kit/DropdownMenu.vue";
import Banner from "@/kit/Banner.vue";
import { fillJson, JsonPromptError } from "../../extension/json-prompt";
import { JSON_STARTERS } from "./json-starters";

const props = defineProps<{
  /** Flat array of upstream variable names. Primary prop shape. */
  upstreamVars?: string[];
  /** Pre-extracted template variable names. */
  templateVars?: string[];
  /**
   * Per-variable resolved values. Primary source for preview tokenisation —
   * lets us color each var's resolved substring independently without
   * fragile parallel-walk over the resolved string. When present, takes
   * precedence over `resolved`.
   */
  resolvedMap?: Record<string, ResolvedValue>;
  /** `{ varName: { AXIS: firstTag } }`. A `$var.AXIS` read resolves against
   *  this, never against `resolvedMap` — the axis names a tag menu, not the
   *  variable's text. */
  varAxes?: Record<string, Record<string, string>>;
  /** Each upstream toggle variable's switch: what `$name.bool` reads, since a
   *  toggle with a Value writes the Value to `$name`, not true / false. */
  varBools?: Record<string, boolean>;
  /** Each upstream slider variable's number: what `$name.num` reads, since a
   *  slider in text or words mode writes that text to `$name`. */
  varNums?: Record<string, string>;
  /** What the preview run actually rolled, keyed by binding (the preview
   *  endpoint's `axes`). Preferred over `varAxes` for any axis the chain
   *  declares, because `varAxes` only knows the axis's first tag — it printed
   *  "sandals" beside an option with no shoes and beside a pick whose
   *  constrained target had rolled heels. */
  rolledAxes?: Record<string, RolledAxes>;
  /** `$name.prev`: last frame's variables from a preview that replayed the
   *  earlier frames ({} on frame 1). Absent when the preview didn't, and a
   *  `.prev` read then shows as written. */
  prevMap?: Record<string, ResolvedValue> | undefined;
  /**
   * Pre-resolved string — template with $var replaced by resolved values.
   * Legacy fallback when `resolvedMap` not provided. Suffers from
   * boundary-disambiguation bugs when one var's resolved value contains
   * the literal that bounds the next var; prefer `resolvedMap`.
   */
  resolved?: string;
  template: string;
  /** Send-to-negative: the node's `negative_template` value. */
  negativeTemplate?: string;
  /** Each variable's negatives (`{binding: [{text, pick}]}`) from the
   *  preview run, injector rows already folded in. */
  negatives?: NegativesTable;
  onInsert?: (token: string) => void;
  /** Strip every occurrence of `$varname` from the template. Wired
   *  to the UNRESOLVED chips so users can one-click drop a name
   *  they accidentally typed (or that an upstream module no longer
   *  binds). Optional — host widgets can skip wiring it if they
   *  don't want the click affordance. Right-click ctxmenu on ANY
   *  chip (upstream or missing) also surfaces this as the "Remove
   *  from template" action so users have one consistent way to
   *  drop a var regardless of its state. */
  onRemoveVar?: (varname: string) => void;
  /** Clear the entire template string. Wired to the toolbar trash
   *  button; optional so headless mounts/tests can skip it. */
  onClearTemplate?: () => void;
  /** Open the save-template-to-library modal. Toolbar Save button;
   *  disabled when the template is empty. Optional. */
  onSaveTemplate?: () => void;
  /** Open the load-template-from-library picker. Toolbar Load button.
   *  Optional. */
  onLoadTemplate?: () => void;
  /** Mark every upstream variable neither box reads as internal (keeping
   *  any another Assembler on the same context reads). Toolbar button;
   *  optional. */
  onMarkUnused?: () => void;
  /** Per-var module-kind lookup. When known, each chip renders a
   *  small pi-icon matching the source module's kind (wildcard,
   *  fixed_values, combine, derivation, constraint,
   *  injector). Missing entries fall back to no icon. Mount glue
   *  builds this via `collectUpstreamKinds`. */
  kindByVar?: Record<string, string>;
  /** Seed used by the server-side preview resolver. Optional; defaults
   *  to 42 for stable preview rolls. */
  previewSeed?: number;
  /** Litegraph mode — 0=ALWAYS, 2=NEVER (mute), 4=BYPASS. Drives
   *  the dim overlay so muted/bypassed state matches litegraph's
   *  native node-frame dim. */
  nodeMode?: number;
  /** A WP Context Loop upstream: the frame the chips and preview show
   *  (0-based), the Loop's frame count, and the names only some frames set
   *  (name → 0-based frames). Absent without a Loop. */
  loopFrames?: { frame: number; count: number; partial: Record<string, number[]> };
  /** Move the shared frame cursor (the Loop's EDIT FRAME) to a 0-based frame. */
  onPickFrame?: (frame: number) => void;
  /** Format: JSON. The template is JSON and its values are escaped. */
  json?: boolean;
  /** Flip the Format switch. */
  onFormat?: (json: boolean) => void;
  /** Put a starting layout in the template. */
  onStartJson?: (build: (main: string) => string) => void;
}>();

const isSkipped = computed(() => props.nodeMode === 2 || props.nodeMode === 4);

const emit = defineEmits<{
  (e: "insertVar", v: string): void;
  /** State-driven minWidth signal. Fires when the formula-computed
   *  required width changes (currently keyed on `missing.length`).
   *  Mount glue updates its tracked dynamicMinWidth + calls
   *  host.requestRelayout. Loop-free: deps are pure Vue reactive
   *  state, no DOM measurements. */
  (e: "requestMinWidth", w: number): void;
}>();

// ---------------------------------------------------------------------------
// Derived state
// ---------------------------------------------------------------------------

/** Upstream variable names. */
const upstreamNames = computed(() => props.upstreamVars ?? []);

/** Variable names referenced in the template. */
const templateVarsInternal = computed(() => {
  if (props.templateVars) return props.templateVars;
  const names = templateVarReads(props.template).map((r) => r.name);
  return [...new Set(names.filter((v) => !v.startsWith("__")))];
});

/** Upstream variables neither the prompt nor the negative box reads — what
 *  the Mark unused button would look at (other Assemblers are checked when
 *  it is pressed). */
const unusedHere = computed(() => {
  const used = new Set<string>();
  for (const text of [props.template, props.negativeTemplate ?? ""]) {
    for (const r of templateVarReads(text)) used.add(r.name);
  }
  return upstreamNames.value.filter((v) => !used.has(v));
});

/**
 * Variables referenced in the template but NOT present in the upstream list.
 */
const missing = computed(() => {
  const upstream = props.upstreamVars ?? [];
  const partial = props.loopFrames?.partial ?? {};
  return templateVarsInternal.value.filter((v) => !upstream.includes(v) && !(v in partial));
});

/** Frames that set `v` when a Loop sets it on some frames only. */
function partialFrames(v: string): number[] | undefined {
  return props.loopFrames?.partial[v];
}

/** Template names a Loop sets on some frames but not on the frame shown:
 *  not missing (another frame sets them), empty in this preview. */
const offFrame = computed(() => {
  const upstream = props.upstreamVars ?? [];
  const partial = props.loopFrames?.partial ?? {};
  return templateVarsInternal.value.filter((v) => !upstream.includes(v) && v in partial);
});

/** Template names set on some frames only, shown or not. */
const someFrames = computed(() => {
  const partial = props.loopFrames?.partial ?? {};
  return templateVarsInternal.value.filter((v) => v in partial);
});

function chipFrameTag(v: string): string {
  const f = partialFrames(v);
  return f && props.loopFrames ? frameTag(f, props.loopFrames.count) : "";
}

function chipFrameHint(v: string): string {
  const f = partialFrames(v);
  return f && props.loopFrames ? frameSentence(v, f, props.loopFrames.count) : "";
}

/** Hover text for the preview note: each off-frame name's frames. */
const offFrameHint = computed(() => offFrame.value.map((v) => chipFrameHint(v)).join(" "));

/** Hover text for the header's "on some frames" count. */
const someFramesHint = computed(() =>
  `Set on some loop frames only: ${someFrames.value.map((v) => "$" + v).join(", ")}`,
);

/** The preview's frame stepper: only with a Loop of two or more frames. */
const stepper = computed(() => {
  const lf = props.loopFrames;
  if (!lf || lf.count < 2) return null;
  return { frame: lf.frame, count: lf.count };
});

// ── Formula-driven minWidth ────────────────────────────────────────
// Most assembler content (chip strip, preview, hint) wraps freely so
// width is mostly content-driven. The one state that meaningfully
// shifts the floor is the "X missing" header stat — that lights up
// only when something needs the user's attention, and it pushes the
// section-stat line wider. Adds a small bump so the warning doesn't
// fight with the section title for room.
//
// Pull-based: mount glue reads this through a getter via
// computeLayoutSize. No DOM measurement, no observer feedback.
const requiredMinWidth = computed(() => {
  let w = 320; // base: section labels + chip strip + preview row
  if (missing.value.length > 0) w += 60;
  return w;
});

watch(
  requiredMinWidth,
  (next) => {
    emit("requestMinWidth", next);
  },
  { immediate: true },
);

// ---------------------------------------------------------------------------
// Preview tokenisation
// ---------------------------------------------------------------------------

/** `off`: a name a loop sets on other frames, empty on the frame shown. */
interface PreviewToken { kind: "literal" | "var" | "off" | "prev"; text: string; varName?: string }

/** An axis read resolves to a TAG. Falling through to the value is what
 *  rendered "a white t-shirt and denim skirt.SHOES". An axis the chain does not
 *  declare stays raw so the gap is visible rather than silently dropped; a
 *  declared one reads what the preview run rolled (empty when the picked
 *  option carries no tag on it, exactly as the prompt will), and only guesses
 *  the axis's first tag until that run has answered. */
function axisText(name: string, axis: string, index: number | undefined, raw: string): string {
  const guess = props.varAxes?.[name]?.[axis];
  if (guess === undefined) return raw;
  const rolled = props.rolledAxes;
  if (rolled && Object.prototype.hasOwnProperty.call(rolled, name)) {
    return readRolledAxis(rolled[name], axis, index);
  }
  return index != null && index > 0 ? "" : guess;
}

/** `$name.bool`, as the engine reads it (`converters._lookup_bool`): the
 *  toggle's switch when a Toggles node set it, else the value when it already
 *  is true / false, else nothing. */
function boolText(name: string, value: ResolvedValue | undefined): string {
  const on = props.varBools?.[name];
  if (on !== undefined) return on ? "true" : "false";
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  return v === "true" || v === "false" ? v : "";
}

/** `$name.num`, as the engine reads it (`sliders.lookup_num`): the slider's
 *  number when a Slider node set it, else the value when it already is a
 *  number, else nothing. */
function numText(name: string, value: ResolvedValue | undefined): string {
  const got = props.varNums?.[name];
  if (got) return got;
  const v = typeof value === "string" ? value.trim() : "";
  return v && Number.isFinite(Number(v)) ? v : "";
}

/** `$name.prev` from a replayed preview: last frame's value ("" on frame 1
 *  or for a name last frame didn't set), as the engine reads it. */
function prevText(name: string, index: number | undefined): string {
  const prev = props.prevMap;
  if (!prev || !Object.prototype.hasOwnProperty.call(prev, name)) return "";
  return applyVarAccessor(prev[name], index);
}

/** What a `$var` inside a math block reads, from the preview run (empty
 *  when the variable has no value, which fails the block as in the engine). */
function varText(raw: string): string {
  const map = props.resolvedMap ?? {};
  const { base: name, index, axis } = varAccessorParts(raw);
  const has = Object.prototype.hasOwnProperty.call(map, name);
  if (axis === "bool") return boolText(name, has ? map[name] : undefined);
  if (axis === "num") return numText(name, has ? map[name] : undefined);
  // The previous frame: known when the preview replayed the earlier ones.
  if (axis === "prev") return prevText(name, index);
  if (axis) {
    const out = axisText(name, axis, index, raw);
    return out === raw ? "" : out;
  }
  return has ? applyVarAccessor(map[name], index) : "";
}

/** One text as preview tokens, its variables looked up in the per-variable
 *  map: no guessing where one value ends and the next begins. */
function textTokens(text: string, map: Record<string, ResolvedValue>): PreviewToken[] {
  // `$$` / `@@` print one `$` / `@`, as the engine prints them.
  const tokens: PreviewToken[] = [];
  for (const piece of templatePieces(text)) {
    if (piece.kind === "math") {
      const out = workOutMath(piece.expr, (p) => (p.kind === "var" ? varText(p.raw) : p.raw));
      tokens.push(out === null ? { kind: "literal", text: piece.raw } : { kind: "var", text: out, varName: "" });
      continue;
    }
    if (piece.kind !== "var") {
      tokens.push({ kind: "literal", text: piece.kind === "text" ? piece.text : piece.raw });
      continue;
    }
    const raw = piece.raw;
    const { base: name, index, axis } = varAccessorParts(raw);
    const has = Object.prototype.hasOwnProperty.call(map, name);
    if (!has && partialFrames(name)) {
      tokens.push({ kind: "off", text: raw, varName: name });
      continue;
    }
    // `$name.prev` reads the previous loop frame, which only a run has:
    // show it as written, marked, rather than guess.
    if (axis === "prev") {
      tokens.push(props.prevMap
        ? { kind: "var", text: prevText(name, index), varName: name }
        : { kind: "prev", text: raw, varName: name });
      continue;
    }
    tokens.push({
      kind: "var",
      text: axis === "bool"
        ? boolText(name, has ? map[name] : undefined)
        : axis === "num"
        ? numText(name, has ? map[name] : undefined)
        : axis
        ? axisText(name, axis, index, raw)
        : (has ? applyVarAccessor(map[name], index) : raw),
      varName: name,
    });
  }
  return tokens;
}

/** Format: JSON: the prompt laid out over several lines (the node prints it
 *  on one), or where the template's mistake is. */
const jsonPreview = computed<{ tokens: PreviewToken[]; error: { message: string; line: number } | null }>(() => {
  if (!props.json || !props.template.trim()) return { tokens: [], error: null };
  const map = props.resolvedMap ?? {};
  try {
    const tokens = fillJson<PreviewToken>(props.template, {
      resolve: (text, reads) => {
        // A name only other frames set is empty on this one.
        const got = textTokens(text, map).filter((t) => t.kind !== "off");
        return reads ? tidyPreviewPieces(got) : got;
      },
      picks: (name) => {
        const v = Object.prototype.hasOwnProperty.call(map, name) ? map[name] : undefined;
        return isListVarValue(v) ? v.items : null;
      },
      plain: (text) => ({ kind: "literal", text }),
      slot: (raw, text) => ({ kind: "var", text, varName: varAccessorParts(raw).base }),
    }, 2);
    return { tokens, error: null };
  } catch (e) {
    if (e instanceof JsonPromptError) return { tokens: [], error: { message: e.message, line: e.line } };
    throw e;
  }
});

/** The template is still a text prompt, not JSON with a slip in it. */
const textTemplate = computed(() => !/^\s*[{[]/.test(props.template));

const FORMATS: SegmentedOption<"text" | "json">[] = [
  { value: "text", label: "Text", hint: "The prompt is plain text" },
  { value: "json", label: "JSON", hint: "The template is JSON, for models such as Ideogram 4 and FLUX.2. Values are escaped so it stays valid, and empty ones are left out." },
];
const starters = computed(() => JSON_STARTERS.map((s) => ({
  label: s.label,
  subtitle: s.hint,
  onSelect: () => { props.onStartJson?.(s.build); },
})));

const previewTokens = computed<PreviewToken[]>(() => {
  if (!props.template) return [];
  if (props.json) return jsonPreview.value.tokens;

  // The engine tidies the commas empty variables leave; so does the preview.
  if (props.resolvedMap !== undefined) return tidyPreviewPieces(textTokens(props.template, props.resolvedMap));

  if (props.resolved !== undefined) {
    if (!props.resolved) {
      // No resolved string yet — render template with var highlights.
      return templatePieces(props.template).map((p): PreviewToken =>
        p.kind === "var"
          ? { kind: "var", text: p.raw, varName: p.name }
          : { kind: "literal", text: p.kind === "text" ? p.text : p.raw });
    }

    // Legacy fallback — walk template + resolved in parallel. Suffers from
    // boundary-disambiguation bugs (see #12) when one resolved value
    // contains the literal that bounds the next var. Prefer `resolvedMap`.
    const tpl = props.template;
    const res = props.resolved;
    const segments: Array<{ kind: "literal" | "var"; text: string; varName?: string }> =
      templatePieces(tpl).map((p) =>
        p.kind === "var"
          ? { kind: "var" as const, text: p.raw, varName: p.name }
          : { kind: "literal" as const, text: p.kind === "text" ? p.text : p.raw });

    const tokens: PreviewToken[] = [];
    let cursor = 0;
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (seg.kind === "literal") {
        const slice = res.slice(cursor, cursor + seg.text.length);
        tokens.push({ kind: "literal", text: slice });
        cursor += seg.text.length;
      } else {
        const next = segments[i + 1];
        let end = res.length;
        if (next && next.kind === "literal" && next.text.length > 0) {
          const nextIdx = res.indexOf(next.text, cursor);
          if (nextIdx >= 0) end = nextIdx;
        }
        tokens.push({ kind: "var", text: res.slice(cursor, end), varName: seg.varName });
        cursor = end;
      }
    }
    return tokens;
  }

  return [];
});

// ---------------------------------------------------------------------------
// Negative preview (send-to-negative)
// ---------------------------------------------------------------------------

/** Render text's `$vars` the way the prompt preview does (value, index,
 *  axis); a variable with no value renders nothing, as in the engine. */
function renderVarsRaw(text: string): string {
  const map = props.resolvedMap ?? {};
  return templatePieces(text).map((p) => {
    if (p.kind === "text") return p.text;
    if (p.kind === "math") {
      return workOutMath(p.expr, (q) => (q.kind === "var" ? varText(q.raw) : q.raw)) ?? p.raw;
    }
    if (p.kind !== "var") return p.raw;
    const { base, index, axis } = varAccessorParts(p.raw);
    if (axis) {
      const out = axisText(base, axis, index, p.raw);
      return out === p.raw ? "" : out;
    }
    return Object.prototype.hasOwnProperty.call(map, base) ? applyVarAccessor(map[base], index) : "";
  }).join("");
}

/** What the node's `negative` output will be, built locally from the
 *  negatives of the variables the PROMPT template uses. */
const negPreview = computed(() =>
  buildNegativePreview({
    template: props.template,
    negativeTemplate: props.negativeTemplate ?? "",
    resolved: props.resolvedMap ?? {},
    negatives: props.negatives ?? {},
    resolveRaw: renderVarsRaw,
  }),
);

/** Only worth a row when there is something to show. */
const showNegative = computed(
  () => negPreview.value.text !== "",
);

const isResolved = computed(() => {
  if (props.resolvedMap !== undefined) return Object.keys(props.resolvedMap).length > 0;
  return Boolean(props.resolved);
});

/** The preview header's note. A template with no `$names` is plain text: it
 *  passes through as typed (the node then works as a multiline text box with
 *  its own negative), so it is neither "empty" nor "unresolved". */
const previewStatus = computed<{ text: string; tone: "ok" | "warn" | "info" | "" }>(() => {
  if (!props.template.trim()) return { text: "(template empty)", tone: "" };
  if (jsonPreview.value.error) return { text: "fix the template", tone: "warn" };
  if (templateVarsInternal.value.length === 0) return { text: "plain text", tone: "ok" };
  if (missing.value.length > 0) return { text: `${missing.value.length} unresolved`, tone: "warn" };
  if (offFrame.value.length > 0) return { text: `${offFrame.value.length} empty`, tone: "info" };
  if (isResolved.value) return { text: "resolved", tone: "ok" };
  return { text: "(not resolved yet)", tone: "" };
});

// ---------------------------------------------------------------------------
// Ripple effect
// ---------------------------------------------------------------------------

const ripples = ref<Map<string, { x: number; y: number; t: number }>>(new Map());

function onChipClick(ev: MouseEvent, v: string) {
  // Ctrl/Cmd + click → remove from template instead of insert. Gives
  // power users a one-handed way to drop a `$var` without opening
  // the ctxmenu. Falls through to insert when modifier not held.
  if ((ev.ctrlKey || ev.metaKey) && props.onRemoveVar && isInTemplate(v)) {
    props.onRemoveVar(v);
    return;
  }
  const el = ev.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const x = ev.clientX - rect.left;
  const y = ev.clientY - rect.top;
  ripples.value.set(v, { x, y, t: Date.now() });
  setTimeout(() => {
    const cur = ripples.value.get(v);
    if (cur && Date.now() - cur.t >= 380) ripples.value.delete(v);
  }, 420);
  if (props.onInsert) props.onInsert(`$${v}`);
  emit("insertVar", v);
}

/** Pi-icon class for the chip's source kind, or empty string when
 *  the kind isn't known. Injector gets `pi-bolt` since the shared
 *  KIND_ICON_MAP doesn't list it (it's a graph-side var source, not
 *  a library module kind). */
function chipKindIcon(v: string): string {
  const k = props.kindByVar?.[v];
  if (!k) return "";
  if (k === "injector") return "pi pi-bolt";
  return kindIcon(k as WpKind);
}

function rippleStyle(v: string): Record<string, string> {
  const r = ripples.value.get(v);
  if (!r) return {};
  return {
    "--wp-ripple-x": `${r.x}px`,
    "--wp-ripple-y": `${r.y}px`,
  };
}

// ── Right-click ctxmenu on chips ────────────────────────────────────
// Reuses the shared ContextMenu so the affordance matches modules /
// injector / debug rows. Items adapt per chip state (missing chips
// are already in the template; upstream chips may or may not be).
async function clipboardWrite(text: string): Promise<void> {
  await copyText(text);
}

interface AsmCtxMenuState {
  visible: boolean;
  x: number;
  y: number;
  items: ContextMenuItem[];
  header?: { icon: string; label: string; iconColor?: string };
}
const ctxMenu = ref<AsmCtxMenuState>({ visible: false, x: 0, y: 0, items: [] });
/** Var name whose ctxmenu is currently open — drives the visual
 *  active-chip outline so the user reads which chip the menu is for. */
const ctxActiveVar = ref<string | null>(null);
function closeCtxMenu(): void {
  ctxMenu.value.visible = false;
  ctxActiveVar.value = null;
}

/** True when the var is referenced in the template (so the Remove
 *  item is meaningful). Missing chips are by definition referenced;
 *  upstream chips might not be (user hasn't inserted them yet). */
function isInTemplate(v: string): boolean {
  return templateVarsInternal.value.includes(v);
}

function openChipMenu(ev: MouseEvent, v: string, isMissing: boolean): void {
  ev.preventDefault();
  ev.stopPropagation();
  const estW = 250;
  const estH = 180;
  const x = Math.min(ev.clientX, window.innerWidth - estW - 8);
  const y = Math.min(ev.clientY, window.innerHeight - estH - 8);
  const inTpl = isInTemplate(v);
  const items: ContextMenuItem[] = [
    {
      label: `Copy $${v}`,
      icon: "pi-copy",
      onSelect: () => { void clipboardWrite(`$${v}`); },
    },
    {
      label: "Insert at caret",
      icon: "pi-plus",
      disabled: isMissing,  // missing chip can't usefully insert — it's already in tpl
      onSelect: () => {
        if (props.onInsert) props.onInsert(`$${v}`);
        emit("insertVar", v);
      },
    },
    {
      label: "Remove from template",
      icon: "pi-trash",
      danger: true,
      disabled: !inTpl || !props.onRemoveVar,
      divider: true,
      onSelect: () => { props.onRemoveVar?.(v); },
    },
  ];
  // Header icon reads from the chip's source kind (wildcard /
  // combine / injector / etc) so the menu surfaces the same visual
  // identity the chip carries. Missing chips have no kind (the var
  // isn't bound by anything upstream) — fall back to warning.
  // `chipKindIcon` returns "pi pi-X" (two-class) per the shared
  // KIND_ICON_MAP convention; ContextMenu's template prepends "pi"
  // again so we strip the leading word.
  const kindCls = chipKindIcon(v);
  const headerIcon = kindCls
    ? (kindCls.split(" ").pop() ?? "pi-tag")
    : (isMissing ? "pi-exclamation-triangle" : "pi-tag");
  ctxActiveVar.value = v;
  ctxMenu.value = {
    visible: true,
    x: Math.max(8, x),
    y: Math.max(8, y),
    items,
    header: {
      icon: headerIcon,
      label: `${isMissing ? "Missing" : "Upstream"} · $${v}`,
    },
  };
}

</script>

<template>
  <div class="wp-asm-helper" :class="{ 'wp-asm-helper--skipped': isSkipped }">
    <Transition name="wp-asm-fade" mode="out-in">
      <!-- Empty-state ghost — surfaces when there's nothing upstream
           AND no template typed. Mirrors the injector ghost shape so
           empty-states across the extension read uniformly. -->
      <div
        v-if="upstreamNames.length === 0 && !props.template"
        key="empty"
        class="wp-asm-empty"
        data-test="asm-empty"
      >
        <i class="pi pi-puzzle-piece wp-asm-empty__icon" aria-hidden="true" />
        <span class="wp-asm-empty__line">No upstream variables yet.</span>
        <span class="wp-asm-empty__hint">Wire a Context / Injector node and type a template above.</span>
      </div>

      <!-- Main content — wrapped in a keyed div so the Transition
           above can mode="out-in" cross-fade between ghost and
           populated states. -->
      <div v-else key="content" class="wp-asm-content">
      <div class="wp-asm-section wp-asm-section--vars">
        <span>variables</span>
        <div class="wp-asm-toolbtns">
          <Button
            v-if="onLoadTemplate"
            size="sm"
            variant="outline"
            icon="pi-folder-open"
            data-test="asm-load-template"
            hint="Load a saved template from the library"
            aria-label="Load template"
            @click="onLoadTemplate"
          />
          <Button
            v-if="onSaveTemplate"
            size="sm"
            variant="outline"
            icon="pi-save"
            :disabled="!props.template"
            data-test="asm-save-template"
            :hint="props.template ? 'Save this template to the library' : 'Template is empty'"
            aria-label="Save template"
            @click="onSaveTemplate"
          />
          <Button
            v-if="onMarkUnused"
            size="sm"
            variant="outline"
            icon="pi-eye-slash"
            :disabled="unusedHere.length === 0"
            data-test="asm-mark-unused"
            :hint="unusedHere.length
              ? `Mark the ${unusedHere.length} unused ${unusedHere.length === 1 ? 'variable' : 'variables'} internal (keeps any that another Assembler uses)`
              : 'Every variable here is in the prompt or the negative'"
            aria-label="Mark unused variables internal"
            @click="onMarkUnused"
          />
          <Button
            v-if="onClearTemplate"
            size="sm"
            variant="danger"
            icon="pi-trash"
            :disabled="!props.template && !props.negativeTemplate"
            data-test="asm-clear-template-icon"
            :hint="props.template || props.negativeTemplate ? 'Clear the template and the negative template' : 'Template already empty'"
            aria-label="Clear template"
            @click="onClearTemplate"
          />
        </div>
        <span class="wp-asm-section-stat">
          {{ upstreamNames.length }} upstream
          <template v-if="someFrames.length">
            · <span
              v-tooltip="someFramesHint"
              class="wp-asm-section-stat--info"
              data-test="asm-some-frames"
            >{{ someFrames.length }} on some frames</span>
          </template>
          <template v-if="missing.length">
            · <span class="wp-asm-section-stat--warn">{{ missing.length }} missing</span>
          </template>
        </span>
      </div>
      <div class="wp-asm-vars">
        <span
          v-for="v in upstreamNames"
          :key="v"
          :data-test="`asm-chip-${v}`"
          :class="['wp-asm-var', varColorClass(v), {
            'wp-asm__chip--ripple': ripples.has(v),
            'wp-asm-var--ctx-active': ctxActiveVar === v,
          }]"
          :style="rippleStyle(v)"
          :title="`Click to insert $${v} at caret · Ctrl+Click to remove · Right-click for more`"
          @click="(ev) => onChipClick(ev, v)"
          @contextmenu="(ev) => openChipMenu(ev, v, false)"
        >
          <i
            v-if="chipKindIcon(v)"
            :class="['wp-asm-var__kind-icon', chipKindIcon(v)]"
            aria-hidden="true"
          />
          <span class="var-tok">{{ v }}</span>
          <span
            v-if="chipFrameTag(v)"
            v-tooltip="chipFrameHint(v)"
            class="wp-asm-var__frames"
            :data-test="`asm-frames-${v}`"
          >{{ chipFrameTag(v) }}</span>
        </span>
        <span
          v-for="v in offFrame"
          :key="`off-${v}`"
          v-tooltip="chipFrameHint(v)"
          :data-test="`asm-chip-${v}`"
          :class="['wp-asm-var', 'wp-asm-var--off-frame', {
            'wp-asm__chip--ripple': ripples.has(v),
            'wp-asm-var--ctx-active': ctxActiveVar === v,
          }]"
          :style="rippleStyle(v)"
          @click="(ev) => onChipClick(ev, v)"
          @contextmenu="(ev) => openChipMenu(ev, v, false)"
        >
          <i
            v-if="chipKindIcon(v)"
            :class="['wp-asm-var__kind-icon', chipKindIcon(v)]"
            aria-hidden="true"
          />
          <span class="var-tok">{{ v }}</span>
          <span class="wp-asm-var__frames" :data-test="`asm-frames-${v}`">{{ chipFrameTag(v) }}</span>
        </span>
        <span
          v-for="v in missing"
          :key="`miss-${v}`"
          :data-test="`asm-chip-${v}`"
          :class="['wp-asm-var', 'wp-asm-var--missing', {
            'wp-asm-var--clickable': !!onRemoveVar,
            'wp-asm-var--ctx-active': ctxActiveVar === v,
          }]"
          :title="onRemoveVar ? `Click to remove $${v} from template · Right-click for more` : undefined"
          @click="onRemoveVar?.(v)"
          @contextmenu="(ev) => openChipMenu(ev, v, true)"
        ><i class="pi pi-exclamation-triangle" aria-hidden="true" />{{ v }}</span>
        <span
          v-if="upstreamNames.length === 0 && missing.length === 0 && offFrame.length === 0"
          class="wp-asm-vars__none"
          data-test="asm-vars-none"
        >No variables here: wire a Context or Injector to use $names. Plain text passes through as typed.</span>
      </div>

      <!-- preview section -->
      <div class="wp-asm-section">
        <span>preview</span>
        <WpSegmented
          v-if="onFormat"
          class="wp-asm-format"
          :model-value="json ? 'json' : 'text'"
          :options="FORMATS"
          size="sm"
          aria-label="Prompt format"
          test-prefix="asm-format"
          @update:model-value="(v: 'text' | 'json') => onFormat?.(v === 'json')"
        />
        <DropdownMenu v-if="json && onStartJson" :items="starters" label="Start from a layout">
          <template #trigger="{ props: trigger }">
            <Button
              v-bind="trigger"
              size="sm"
              variant="ghost"
              icon="pi-file-edit"
              hint="Start from a layout: Ideogram 4 or FLUX.2"
              aria-label="Start from a layout"
              data-test="asm-json-starters"
            />
          </template>
        </DropdownMenu>
        <span v-if="stepper" class="wp-asm-frame-step" data-test="asm-frame-step">
          <Button
            size="sm"
            variant="ghost"
            icon="pi-chevron-left"
            :disabled="stepper.frame <= 0"
            hint="Previous loop frame"
            aria-label="Previous loop frame"
            data-test="asm-frame-prev"
            @click="onPickFrame?.(stepper.frame - 1)"
          />
          <span class="wp-asm-frame-step__label" data-test="asm-frame-label" :aria-label="`Loop frame ${stepper.frame + 1} of ${stepper.count}`">{{ stepper.frame + 1 }}/{{ stepper.count }}</span>
          <Button
            size="sm"
            variant="ghost"
            icon="pi-chevron-right"
            :disabled="stepper.frame >= stepper.count - 1"
            hint="Next loop frame"
            aria-label="Next loop frame"
            data-test="asm-frame-next"
            @click="onPickFrame?.(stepper.frame + 1)"
          />
        </span>
        <span
          v-tooltip="offFrameHint"
          :class="['wp-asm-section-stat', {
            'is-ok': previewStatus.tone === 'ok',
            'wp-asm-section-stat--warn': previewStatus.tone === 'warn',
            'wp-asm-section-stat--info': previewStatus.tone === 'info',
            'wp-asm-section-stat--after-step': !!stepper,
          }]"
          data-test="asm-preview-status"
        >{{ previewStatus.text }}</span>
      </div>
      <Banner v-if="jsonPreview.error" tone="warn" size="sm" note data-test="asm-json-error">
        Line {{ jsonPreview.error.line }}: {{ jsonPreview.error.message }}.
        <template v-if="textTemplate && onStartJson">
          The layout button above puts this prompt in a JSON layout.
        </template>
      </Banner>
      <div
        v-else
        class="wp-asm-preview"
        :class="{ 'wp-asm-preview--empty': !props.template, 'wp-asm-preview--json': json }"
        data-test="asm-preview"
      >
        <Transition name="wp-asm-fade" mode="out-in">
          <div
            v-if="!props.template"
            key="empty"
            class="wp-asm-preview__ghost"
            data-test="asm-preview-empty"
          >
            <span class="wp-asm-preview__ghost-text">Template empty — click a chip above or type directly into the template field.</span>
          </div>
          <div v-else key="tokens" class="wp-asm-preview__tokens">
            <template v-for="(tok, i) in previewTokens" :key="i">
              <!-- Literal preview text still carries `<lora:…>` and
                   `embedding:…`, which resolve to themselves rather than to a
                   variable — so without this they were the only place the two
                   syntaxes appeared uncoloured. Same function the editor uses,
                   so the two cannot drift; it escapes everything it emits. -->
              <span
                v-if="tok.kind === 'literal'"
                class="literal"
                v-html="modelSyntaxHtml(tok.text)"
              ></span>
              <span
                v-else-if="tok.kind === 'off'"
                v-tooltip="chipFrameHint(tok.varName ?? '')"
                class="wp-asm-preview__off"
                data-test="asm-preview-off"
              >{{ tok.text }}</span>
              <span
                v-else-if="tok.kind === 'prev'"
                v-tooltip="'The previous frame\'s value, filled in when the loop runs (empty on the first frame).'"
                class="wp-asm-preview__prev"
                data-test="asm-preview-prev"
              >{{ tok.text }}</span>
              <span v-else :class="['res', varColorClass(tok.varName ?? '')]">{{ tok.text }}</span>
            </template>
          </div>
        </Transition>
      </div>

      <template v-if="showNegative">
        <div class="wp-asm-section">
          <span>negative preview</span>
          <span
            v-if="negPreview.fromVars.length"
            class="wp-asm-section-stat wp-asm-section-stat--neg"
            data-test="asm-neg-count"
          >{{ negPreview.fromVars.length }} from variables</span>
        </div>
        <div class="wp-asm-preview wp-asm-preview--neg" data-test="asm-neg-preview">
          <span v-if="!negPreview.text" class="wp-asm-preview__ghost">
            No negatives: none of the variables the prompt uses carries one.
          </span>
          <template v-for="(tag, i) in negPreview.tags" v-else :key="i">
            <span v-if="i > 0" class="literal">, </span>
            <span
              v-if="tag.varName"
              :class="['res', varColorClass(tag.varName)]"
              :title="`from $${tag.varName}`"
            >{{ tag.text }}</span>
            <span v-else class="literal">{{ tag.text }}</span>
          </template>
        </div>
      </template>

      </div>
    </Transition>

    <ContextMenu
      :visible="ctxMenu.visible"
      :x="ctxMenu.x"
      :y="ctxMenu.y"
      :items="ctxMenu.items"
      :header="ctxMenu.header"
      @close="closeCtxMenu"
    />
  </div>
</template>

<style scoped>
/* ======================================================
   NEW LAYOUT — .wp-asm-helper
   ====================================================== */
.wp-asm-helper {
  font-family: var(--wp-font-sans);
  padding: 6px;
  color: var(--wp-text);
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: opacity var(--wp-motion-quick) ease;
}
/* Mute (mode 2) / bypass (mode 4) — match litegraph's native dim. */
.wp-asm-helper--skipped { opacity: 0.45; }
.wp-asm-section {
  display: flex;
  flex-wrap: wrap;
  row-gap: 4px;
  align-items: center;
  margin: 6px 0 4px;
  font: 500 11px/1 var(--wp-font-sans);
  color: var(--wp-text-muted);
  text-transform: lowercase;
}
.wp-asm-section-stat {
  margin-left: auto;
  white-space: nowrap;
  font: 11px/1 var(--wp-font-mono);
  color: var(--wp-text-dim);
}
.wp-asm-section-stat--warn { color: var(--wp-warn); }
.wp-asm-section-stat--info { color: var(--wp-info); }
/* The frame stepper takes the `margin-left: auto`; the status sits after it. */
.wp-asm-section-stat--after-step { margin-left: 6px; }
.wp-asm-format { margin: 0 4px 0 8px; text-transform: none; }
.wp-asm-frame-step {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  text-transform: none;
}
.wp-asm-frame-step__label {
  font: 11px/1 var(--wp-font-mono);
  color: var(--wp-text-muted);
  padding: 0 2px;
  white-space: nowrap;
}
/* A loop sets this name on some frames only: a small frame tag inside the
   chip (hover names the frames). */
.wp-asm-var__frames {
  margin-left: 4px;
  padding: 0 4px;
  border-radius: min(4px, var(--wp-radius-cap, 999px));
  font-size: 9px;
  line-height: 14px;
  color: var(--wp-info);
  background: color-mix(in oklab, var(--wp-info) 18%, transparent);
}
/* In the preview: renders empty on this frame. Kept in place, struck and
   faint, so the sentence still shows where it goes. */
.wp-asm-preview__off {
  color: var(--wp-text-dim);
  text-decoration: line-through;
  text-decoration-color: color-mix(in oklab, var(--wp-info) 60%, transparent);
}
/* Set on other loop frames, not the one shown: not missing, so the calm
   info colour with a dashed edge instead of the warning. */
.wp-asm-var.wp-asm-var--off-frame {
  color: var(--wp-info);
  border-style: dashed;
  border-color: color-mix(in oklab, var(--wp-info) 55%, transparent);
  background: color-mix(in oklab, var(--wp-info) 10%, transparent);
}
.wp-asm-preview__prev {
  color: var(--wp-info);
  font-style: italic;
  opacity: 0.85;
}
.wp-asm-section-stat.is-ok { color: var(--wp-green); }
.wp-asm-vars__none {
  color: var(--wp-text-dim);
  font-size: 10px;
  line-height: 1.4;
  padding: 2px 4px;
}
.wp-asm-section-stat--neg {
  padding: 2px 6px;
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  color: var(--wp-danger);
  background: color-mix(in srgb, var(--wp-danger) 14%, transparent);
}

/* Toolbar buttons (Load / Save / Clear) — sit in the variables
 * section header, centered between the label and the upstream-count
 * stat. Text + icon so each action reads at a glance. Neutral accent
 * hover; only Clear (--danger) turns red. Stay visible-but-disabled
 * when the template is empty so the affordances stay discoverable. */
.wp-asm-section--vars {
  /* 3-column grid: label (natural width, left), toolbar buttons
   * (centered in the elastic middle), stat (natural width, right).
   * Earlier this used `1fr auto 1fr` to balance the label / stat
   * columns around the centered toolbar, but `1fr` capped the stat
   * column at the leftover width / 2 — on a typical node width that
   * was ~85px, narrower than "3 upstream · 1 missing" (~110px), so
   * the stat wrapped onto a second line. Letting both side columns
   * size to their content (`auto`) and giving the elastic middle to
   * the toolbar keeps the buttons centered while the stat reads on
   * one line. */
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 8px;
}
.wp-asm-section--vars > :first-child { justify-self: start; }
.wp-asm-section--vars > .wp-asm-section-stat {
  margin-left: 0;
  justify-self: end;
  /* Belt-and-braces: even with `auto` sizing the column to content,
   * keep the stat from breaking mid-phrase if a wider stat shape ever
   * forces overflow (e.g. localised wording, or a future N-digit
   * count). It stays a single line; the node's minWidth formula adds
   * 60px when `missing > 0` so there's room. */
  white-space: nowrap;
}
.wp-asm-toolbtns {
  display: inline-flex;
  gap: 6px;
  justify-content: center;
}
/* Icon-only. Each button already carried a `title` and an `aria-label`, so the
   visible word was the only thing dropped — and three words across the row
   were most of its width. Square-ish padding keeps the tap target honest. */
/* Neutral accent hover — Load / Save are non-destructive. */
/* Destructive hover — Clear only. */

/* Empty-state ghost — mirrors injector + debug ghosts. Stacked
 * icon + line + hint, dim color, centered. */
.wp-asm-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 28px 16px;
  text-align: center;
}
.wp-asm-empty__icon {
  font-size: 28px;
  color: color-mix(in srgb, var(--wp-accent) 65%, var(--wp-text3));
  opacity: 0.65;
}
.wp-asm-empty__line {
  font: 600 12px var(--wp-font-sans);
  color: var(--wp-text2);
}
.wp-asm-empty__hint {
  font: 11px var(--wp-font-sans);
  color: var(--wp-text3);
}

/* Source-kind icon inside upstream chips. Tiny pi-icon (9px) before
 * the var name — tells the user at a glance whether the value comes
 * from a wildcard ⚡, fixed value 🏷️, combine ⛓️, derivation 🔀,
 * constraint 🔻, or an injector wire. Color inherits from the chip
 * so it stays in the var-color palette. */
.wp-asm-var__kind-icon {
  font-size: 9px;
  margin-right: 4px;
  opacity: 0.75;
}

/* Right-click target highlight — same accent ring used by Debug
 * + Module ctxmenu rows. */
.wp-asm-var--ctx-active {
  outline: 1px solid var(--wp-accent);
  outline-offset: 1px;
}

.wp-asm-vars {
  display: flex;
  flex-wrap: wrap;
  /* On the project's own spacing scale rather than the bare 4/6 they were.
     At 4px the chips ran together into one block of texture — the strip read
     as a single control instead of a row of separate variables. */
  gap: var(--wp-space-3);
  padding: var(--wp-space-4);
  background: var(--wp-bg-deep, var(--wp-bg));
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius);
}
.wp-asm-var {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--wp-bg-1);
  border: 1px solid var(--wp-border-soft);
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  padding: 3px 7px;
  font: 11px/1 var(--wp-font-mono);
  cursor: pointer;
  transition: background-color var(--wp-motion-quick) ease, border-color var(--wp-motion-quick) ease, color var(--wp-motion-quick) ease;
  position: relative;
  overflow: hidden;
}
.wp-asm-var .var-tok {
  font: 600 11px/1 var(--wp-font-mono);
}
.wp-asm-var .var-tok::before {
  content: "$";
  opacity: 0.7;
  margin-right: 1px;
}
.wp-asm-var:hover {
  border-color: currentColor;
  background: var(--wp-bg-2);
}
.wp-asm-var--missing {
  color: var(--wp-text-dim);
  border-style: dashed;
  cursor: default;
}
.wp-asm-var--missing.wp-asm-var--clickable {
  cursor: pointer;
}
.wp-asm-var--missing.wp-asm-var--clickable:hover {
  border-color: var(--wp-warn);
  color: var(--wp-warn);
  background: var(--wp-bg-2);
}
.wp-asm-var--missing i {
  font-size: 10px;
  color: var(--wp-warn);
}

.wp-asm-preview {
  background: var(--wp-bg-deep, var(--wp-bg));
  border: 1px solid var(--wp-border);
  border-radius: var(--wp-radius);
  padding: 8px 10px;
  font: 11px/1.55 var(--wp-font-mono);
  color: var(--wp-text-muted);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 140px;
  overflow: auto;
}
/* JSON takes a line per value. */
.wp-asm-preview--json { max-height: 220px; }
.wp-asm-preview .literal { color: var(--wp-text); }
.wp-asm-preview .res { font-weight: 600; }
/* Negative preview: same frame, negative accent. */
.wp-asm-preview--neg {
  border-color: color-mix(in srgb, var(--wp-danger) 35%, var(--wp-border));
}
.wp-asm-preview--neg .wp-asm-preview__ghost { font-style: italic; }

/* Tokens wrapper is a block `<div>` (not inline, not display:contents)
 * so the Vue Transition can apply transform/opacity to it. Inline
 * elements ignore transform per CSS spec; `display: contents` makes
 * the element transparent to layout so transforms have nothing to
 * attach to. Block keeps pre-wrap flow working since child spans
 * are still inline inside it. */
.wp-asm-preview__tokens {
  display: block;
  width: 100%;
}

/* Cross-fade between ghost ↔ populated state. Used twice: outer
 * (ghost ↔ helper content) + inner preview (ghost ↔ tokens). Same
 * timing on both for visual coherence. */
.wp-asm-fade-enter-active,
.wp-asm-fade-leave-active {
  transition: opacity var(--wp-motion-fade) ease, transform var(--wp-motion-swap) var(--wp-motion-curve-flip);
}
.wp-asm-fade-enter-from,
.wp-asm-fade-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
/* Empty-template ghost — same dim italic affordance as the
 * wider empty-state ghost, but lives INSIDE the preview frame so
 * the user reads "preview area exists, just nothing to preview yet"
 * vs the wholly-empty-helper ghost which replaces everything. */
.wp-asm-preview--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-style: italic;
  min-height: 36px;
}
/* Ghost — plain dim italic text. No icon (intentional — preview is
 * a passive read-only surface, the empty-state doesn't need an
 * affordance glyph). */
.wp-asm-preview__ghost {
  display: block;
  max-width: 100%;
  color: var(--wp-text3);
  text-align: center;
}
.wp-asm-preview__ghost-text { display: inline; }

</style>

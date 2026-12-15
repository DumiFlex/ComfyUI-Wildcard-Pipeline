<script setup lang="ts">
/**
 * PairBadge — single source of truth for the four constraint-pair chip
 * surfaces:
 *
 *   - `sender`   : the constraint module's badge. Renders `#N` plus a
 *     trailing `↪` glyph when `pair.via` is set (target reached via a
 *     nested ref). Shows a leading `!` when orphan.
 *   - `direct`   : the badge attached to a directly-claimed downstream
 *     target wildcard row. Plain `#N`.
 *   - `carrier`  : the `↪×N` collapsed solid chip rendered on a wildcard
 *     module row whose options host the nested `@{uuid}` ref(s) one or
 *     more constraints reach their target through. Aggregates ALL inbound
 *     via-pairs into a single chip so a wildcard routing several
 *     constraints doesn't sprawl into N chips. Color matches the (single)
 *     target uuid when uniform, falls back to a neutral surface when the
 *     inbound pairs target different uuids.
 *   - `option`   : the trailing `↪#N` chip inside one specific option
 *     row of the wildcard's edit modal — narrower scope than `carrier`
 *     because it only renders on the rows whose `value` actually
 *     carries the ref. One chip per pair is fine here since the per-
 *     option scope already caps the count.
 *
 * Self-contained popover: hover or click the chip → reveals a small
 * card describing the pair (or list of pairs for the collapsed carrier
 * variant). Replaces the per-surface `title` attribute tooltips so the
 * affordance is consistent + uses the colored palette.
 *
 * The card is a kit Popover against the chip, so the chip's clipping parent
 * (ModuleRow's `overflow:hidden` cards, the wildcard modal's scrollable pool
 * table) doesn't cut it off. It stays open while the pointer is over it.
 */
import { computed, inject, nextTick, onBeforeUnmount, ref } from "vue";
import Chip from "@/kit/Chip.vue";
import Popover from "@/kit/Popover.vue";
import { OptionFocusKey } from "./option-focus";
import type { PairingBadge } from "../../extension/constraint-pairs";
import { cacheVersion, ensure, lookup } from "../../extension/preview-resolver";

type Variant = "sender" | "direct" | "carrier" | "option" | "collapse";

const props = defineProps<{
  /** Single-pair variants (sender / direct / option / carrier-with-1) — the
   *  one pair this chip represents. Carrier + collapse variants accept the
   *  array form via `pairs` instead. */
  pair?: PairingBadge;
  /** Multi-pair carrier / collapse variant — aggregate the pairs this chip
   *  stands in for, collapsed into one chip. Ignored for single-pair
   *  variants. */
  pairs?: readonly PairingBadge[];
  /** Optional explicit count for the `collapse` variant. When omitted the
   *  chip falls back to `pairs.length`. Lets a caller render `↥×N` from a
   *  total even if it hands a partial list to the popover. */
  count?: number;
  variant: Variant;
}>();

/** Resolve the list of pairs this chip represents. Carrier may receive
 *  a list (collapsed) or a single (legacy / single-inbound). Other
 *  variants always single. */
const pairList = computed<readonly PairingBadge[]>(() => {
  if (props.variant === "carrier" || props.variant === "collapse") {
    if (props.pairs && props.pairs.length > 0) return props.pairs;
    if (props.pair) return [props.pair];
    return [];
  }
  return props.pair ? [props.pair] : [];
});

const primaryPair = computed<PairingBadge | null>(
  () => pairList.value[0] ?? null,
);

/** Chip is multi-color when carrier collapses pairs targeting DIFFERENT
 *  uuids — falls back to a neutral surface so no single target's hue
 *  "claims" the chip. */
const isMultiColor = computed<boolean>(() => {
  if (props.variant !== "carrier") return false;
  if (pairList.value.length < 2) return false;
  const first = pairList.value[0].colorIndex;
  return pairList.value.some((p) => p.colorIndex !== first);
});

/** Eagerly request preview-resolver entries for every target uuid in
 *  the list so the popover can render names on second open. */
ensure(pairList.value.map((p) => p.targetUuid));

const open = ref<boolean>(false);
const chipRef = ref<HTMLElement | null>(null);

/** Lookup target's display name from the preview-resolver cache, reading
 *  `cacheVersion.value` to subscribe to lazy-fetch completions. Returns
 *  `null` when no name available yet — popover then falls back to the
 *  uuid alone. */
function nameForUuid(uuid: string): string | null {
  void cacheVersion.value;
  const hit = lookup(uuid);
  if (!hit) return null;
  return hit.varBinding?.trim() || hit.name?.trim() || null;
}

let hoverCloseTimer: number | null = null;

/** Jump to one of the carrier's options (null where nothing can take it,
 *  e.g. a headless mount): the ids in the card turn into buttons. */
const focusOption = inject(OptionFocusKey, null);

function onPickOption(p: PairingBadge, id: string): void {
  if (!focusOption) return;
  open.value = false;
  // Inside the carrier's own editor the row is right here; elsewhere the
  // carrier row's editor opens on it.
  focusOption(id, props.variant === "option" ? undefined : p.via?.carrierRowKey);
}

function onEnter(): void {
  if (hoverCloseTimer !== null) {
    window.clearTimeout(hoverCloseTimer);
    hoverCloseTimer = null;
  }
  open.value = true;
}

function onLeave(): void {
  hoverCloseTimer = window.setTimeout(() => {
    open.value = false;
    hoverCloseTimer = null;
  }, 120);
}

function onClickChip(): void {
  open.value = !open.value;
}

/** Set for a moment after Escape closed the card: the Popover hands focus
 *  back to the chip, and that focus must not open it again. */
let closedByKey = false;
function onFocus(): void {
  if (closedByKey) return;
  onEnter();
}
function onOpenChange(v: boolean): void {
  if (v) return;
  if (hoverCloseTimer !== null) window.clearTimeout(hoverCloseTimer);
  hoverCloseTimer = null;
  open.value = false;
  closedByKey = true;
  void nextTick(() => { closedByKey = false; });
}

onBeforeUnmount(() => {
  if (hoverCloseTimer !== null) window.clearTimeout(hoverCloseTimer);
});

/** Route label per-pair, with carrier context when the route goes
 *  through a nested ref. Variant flips the framing:
 *    - sender chip (on the constraint module) → "Via nested ref in
 *      @backdrop" (points at the carrier that hosts the ref).
 *    - carrier / option chip (on the carrier itself) → "Via this
 *      wildcard's nested ref" (the user is already looking AT the
 *      carrier; no need to repeat its name).
 *    - direct / no-via → "Direct downstream target". */
/** Route label per-pair, framed by variant:
 *    - sender chip (constraint module) → "Via nested ref in @backdrop"
 *      (points at the carrier hosting the ref).
 *    - carrier chip (the wildcard row itself) → "Via this wildcard's
 *      nested ref" (user is already on the carrier).
 *    - option chip (inside the wildcard modal's option row) → "Via this
 *      option's nested ref".
 *    - direct / no-via → "Direct downstream target". */
function routeLabel(p: PairingBadge): string {
  if (p.isOrphan) return "Orphan — no downstream target instance";
  if (!p.via) return "Direct downstream target";
  if (props.variant === "sender") {
    const name = p.via.carrierName?.trim();
    return name ? `Via nested ref in @${name}` : "Via nested ref";
  }
  if (props.variant === "option") return "Via this option's nested ref";
  return "Via this wildcard's nested ref";
}

/** Compact reach suffix for the SENDER chip, appended after `#N`.
 *  ALWAYS shown — the default `all` reads `·all` so the chip never
 *  hides which instances a constraint covers:
 *    - all   → `·all`
 *    - first → `·first`
 *    - next  → `·n{count}` (count coerced, default 1 → `·n1`)
 *    - pick  → `·pick`
 *  Returns "" for any non-sender variant (only the originating
 *  constraint carries its own reach). */
const reachSuffix = computed<string>(() => {
  if (props.variant !== "sender") return "";
  const reach = primaryPair.value?.reach;
  if (!reach) return "";
  switch (reach.mode) {
    case "first":
      return "·first";
    case "next": {
      const cnt = Number.isFinite(Number(reach.count)) ? Number(reach.count) : 1;
      return `·n${cnt}`;
    }
    case "pick":
      return "·pick";
    default:
      return "·all";
  }
});

/** Human-readable reach label for the popover REACH row. Mirrors
 *  `reachSuffix` but spelled out: `all` / `first` / `next {count}` /
 *  `pick`. Null when there's no reach to show (non-sender pairs). */
function reachLabel(p: PairingBadge): string | null {
  const reach = p.reach;
  if (!reach) return null;
  switch (reach.mode) {
    case "first":
      return "first";
    case "next": {
      const cnt = Number.isFinite(Number(reach.count)) ? Number(reach.count) : 1;
      return `next ${cnt}`;
    }
    case "pick":
      return "pick";
    default:
      return "all";
  }
}

/** Hop labels for the popover PATH row, target LAST. Resolves each uuid
 *  in `via.routeChain` to its display name via the preview-resolver
 *  cache (rendered `@name`), falling back to the bare uuid when no name
 *  is known yet. Empty when the pair has no routeChain. */
function pathHops(p: PairingBadge): string[] {
  const chain = p.via?.routeChain;
  if (!chain || chain.length === 0) return [];
  return chain.map((uuid) => {
    const name = nameForUuid(uuid);
    return name ? `@${name}` : uuid;
  });
}

const chipClasses = computed<string[]>(() => {
  const cls = ["wp-pair-badge"];
  // Collapse chip is its OWN solid surface (var(--wp-accent-300) fill via
  // the modifier) — no per-target color class, no multi-color fallback,
  // no carrier styling. Same base geometry (pad / font / radius) as a
  // direct pair badge, just a different paint. Short-circuit so none of
  // the color/carrier/orphan branches below apply.
  if (props.variant === "collapse") {
    cls.push("wp-pair-badge--collapse");
    return cls;
  }
  if (isMultiColor.value) {
    cls.push("wp-pair-badge--via-multi");
  } else if (primaryPair.value) {
    cls.push(`wp-pair-badge--c${primaryPair.value.colorIndex}`);
  }
  if (props.variant === "carrier" || props.variant === "option") {
    cls.push("wp-pair-badge--via-carrier");
  }
  if (
    props.variant !== "carrier"
    && primaryPair.value?.isOrphan
  ) {
    cls.push("wp-pair-badge--orphan");
  }
  if (
    props.variant === "sender"
    && primaryPair.value?.via
  ) {
    cls.push("wp-pair-badge--via");
  }
  return cls;
});

/** Carrier chip text. Uses `↪ ×N` (note the space separating the arrow
 *  from the multiplier) for the collapsed form. The space avoids the
 *  ligature-like blur some monospace fonts produce when `↪` butts up
 *  against `×`, and keeps the glyph readable at chip-size. */
const carrierText = computed<string>(() => `↪ ×${pairList.value.length}`);

/** Collapse chip count — explicit `count` prop wins, else the popover
 *  list length. Drives the `↥×N` glyph that REPLACES the individual
 *  contributor chips on a target row with 3+ contributors. */
const collapseCount = computed<number>(() =>
  typeof props.count === "number" ? props.count : pairList.value.length,
);
const collapseText = computed<string>(() => `↥×${collapseCount.value}`);

const popoverAriaLabel = computed<string>(() => {
  if (props.variant === "carrier") {
    return `${pairList.value.length} constraint pair${pairList.value.length === 1 ? "" : "s"} via nested refs`;
  }
  if (props.variant === "collapse") {
    return `${collapseCount.value} constraint contributor${collapseCount.value === 1 ? "" : "s"}`;
  }
  return primaryPair.value
    ? `Constraint pair ${primaryPair.value.number}`
    : "Constraint pair";
});

/** True when the popover lists MORE THAN ONE pair (collapsed carrier or
 *  the new collapse contributor cluster). Drives the `×N` head, the
 *  per-entry `#N` head, and the multi-entry title/hint copy. */
const isMultiEntry = computed<boolean>(
  () =>
    (props.variant === "carrier" || props.variant === "collapse")
    && pairList.value.length > 1,
);

/** Head title for the multi-entry popover. Collapse (contributor
 *  cluster) reads "Contributing constraints"; the carrier route chip
 *  keeps its "Routed constraint pairs" wording. */
const multiEntryTitle = computed<string>(() =>
  props.variant === "collapse"
    ? "Contributing constraints"
    : "Routed constraint pairs",
);
</script>

<template>
  <span
    v-if="pairList.length > 0"
    ref="chipRef"
    :class="chipClasses"
    tabindex="0"
    role="button"
    :aria-label="popoverAriaLabel"
    :aria-expanded="open"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @focus="onFocus"
    @blur="onLeave"
    @click.stop="onClickChip"
    @keydown.enter.prevent="onClickChip"
    @keydown.space.prevent="onClickChip"
  >
    <template v-if="variant === 'sender' || variant === 'direct'">
      <span v-if="primaryPair?.isOrphan" class="wp-pair-badge__warn">!</span>
      <template v-if="variant === 'sender' && primaryPair?.via">#{{ primaryPair.number }} ↪{{ reachSuffix }}</template>
      <template v-else>#{{ primaryPair?.number }}{{ reachSuffix }}</template>
    </template>
    <template v-else-if="variant === 'carrier'">
      {{ carrierText }}
    </template>
    <template v-else-if="variant === 'collapse'">
      {{ collapseText }}
    </template>
    <template v-else>
      ↪#{{ primaryPair?.number }}
    </template>
  </span>

  <!-- The kit Popover's own prop, turning its focus move OFF. -->
  <!-- eslint-disable-next-line vuejs-accessibility/no-autofocus -->
  <Popover :autofocus="false"
    :open="open && pairList.length > 0"
    :anchor="chipRef"
    placement="top"
    role="group"
    :label="popoverAriaLabel"
    class="wp-pair-pop"
    :class="!isMultiColor && primaryPair ? `wp-pair-pop--c${primaryPair.colorIndex}` : null"
    @update:open="onOpenChange"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
  >
    <div class="wp-pair-pop__head">
      <span v-if="isMultiEntry" class="wp-pair-pop__num">×{{ pairList.length }}</span>
      <span v-else-if="primaryPair" class="wp-pair-pop__num">#{{ primaryPair.number }}</span>
      <span class="wp-pair-pop__title">
        {{ isMultiEntry ? multiEntryTitle : "Constraint pair" }}
      </span>
    </div>
    <div
      v-for="(p, i) in pairList"
      :key="`${p.number}-${p.targetUuid}-${i}`"
      class="wp-pair-pop__entry"
      :class="`wp-pair-pop__entry--c${p.colorIndex}`"
    >
      <div v-if="isMultiEntry" class="wp-pair-pop__entry-head">
        <span class="wp-pair-pop__entry-num">#{{ p.number }}</span>
      </div>
      <div class="wp-pair-pop__row">
        <span class="wp-pair-pop__lbl">Route</span>
        <span class="wp-pair-pop__val">{{ routeLabel(p) }}</span>
      </div>
      <div v-if="reachLabel(p)" class="wp-pair-pop__row wp-pair-pop__row--reach">
        <span class="wp-pair-pop__lbl">Reach</span>
        <span class="wp-pair-pop__val wp-pair-pop__reach">{{ reachLabel(p) }}</span>
      </div>
      <div v-if="pathHops(p).length > 0" class="wp-pair-pop__row wp-pair-pop__row--path">
        <span class="wp-pair-pop__lbl">Path</span>
        <span class="wp-pair-pop__val wp-pair-pop__path">
          <template v-for="(hop, hi) in pathHops(p)" :key="`${hi}-${hop}`"><span
            class="wp-pair-pop__hop">{{ hop }}</span><span
            v-if="hi < pathHops(p).length - 1" class="wp-pair-pop__hop-arrow"> → </span></template>
        </span>
      </div>
      <div class="wp-pair-pop__row">
        <span class="wp-pair-pop__lbl">Target</span>
        <span class="wp-pair-pop__val">
          <span v-if="nameForUuid(p.targetUuid)">@{{ nameForUuid(p.targetUuid) }}</span>
          <span class="wp-pair-pop__uuid">{{ p.targetUuid }}</span>
        </span>
      </div>
      <div v-if="p.via && (p.via.optionIds?.length ?? 0) > 0" class="wp-pair-pop__row">
        <span class="wp-pair-pop__lbl">Option{{ (p.via.optionIds?.length ?? 0) > 1 ? "s" : "" }}</span>
        <span class="wp-pair-pop__val wp-pair-pop__optids">
          <template v-if="focusOption">
            <Chip
              v-for="id in (p.via.optionIds ?? [])"
              :key="id"
              as="button"
              class="wp-pair-pop__pill wp-pair-pop__pill--go"
              :title="`Show option ${id}`"
              :aria-label="`Show option ${id}`"
              data-test="pair-pop-option"
              @click.stop="onPickOption(p, id)"
            >{{ id }}</Chip>
          </template>
          <template v-else>
            <span v-for="id in (p.via.optionIds ?? [])" :key="id" class="wp-pair-pop__pill">{{ id }}</span>
          </template>
        </span>
      </div>
    </div>
    <div v-if="pairList.length === 1" class="wp-pair-pop__hint">
      <template v-if="primaryPair?.isOrphan">
        No matching downstream wildcard exists. Add an instance to satisfy this constraint.
      </template>
      <template v-else-if="primaryPair?.via">
        The constraint fires when this wildcard rolls an option whose value contains the nested ref.
      </template>
      <template v-else>
        The constraint claims the next downstream wildcard instance with this uuid.
      </template>
    </div>
    <div v-else-if="variant === 'collapse'" class="wp-pair-pop__hint">
      Every constraint above covers this target instance. Each applies its own reach + weighting when it fires.
    </div>
    <div v-else class="wp-pair-pop__hint">
      Each constraint fires when this wildcard rolls an option carrying its target ref.
    </div>
  </Popover>
</template>

<style scoped>
/* Chip styling lives in shared/theme.css (wp-pair-badge + palette) so
 * all four variants pick up the same colors as the older inline chips
 * — this component only owns the popover surface + focus ring. */
.wp-pair-badge { cursor: pointer; }
.wp-pair-badge:focus { outline: 2px solid currentColor; outline-offset: 1px; }

.wp-pair-pop__head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--wp-border);
}
.wp-pair-pop__num {
  font: 600 11px var(--wp-font-mono, monospace);
  padding: 1px 6px;
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  background: color-mix(in srgb, currentColor 14%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
}
.wp-pair-pop__title {
  font: 600 9px var(--wp-font-sans, sans-serif);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--wp-text-dim, var(--wp-text-muted));
}
.wp-pair-pop__entry + .wp-pair-pop__entry {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--wp-border);
}
.wp-pair-pop__entry-head {
  margin-bottom: 4px;
}
.wp-pair-pop__entry-num {
  font: 600 10px var(--wp-font-mono, monospace);
  padding: 1px 5px;
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  background: color-mix(in srgb, currentColor 14%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  color: currentColor;
}
.wp-pair-pop__entry--c1 .wp-pair-pop__entry-num { color: var(--wp-var-1); }
.wp-pair-pop__entry--c2 .wp-pair-pop__entry-num { color: var(--wp-var-2); }
.wp-pair-pop__entry--c3 .wp-pair-pop__entry-num { color: var(--wp-var-3); }
.wp-pair-pop__entry--c4 .wp-pair-pop__entry-num { color: var(--wp-var-4); }
.wp-pair-pop__entry--c5 .wp-pair-pop__entry-num { color: var(--wp-var-5); }
.wp-pair-pop__entry--c6 .wp-pair-pop__entry-num { color: var(--wp-var-6); }
.wp-pair-pop__entry--c7 .wp-pair-pop__entry-num { color: var(--wp-var-7); }
.wp-pair-pop__entry--c8 .wp-pair-pop__entry-num { color: var(--wp-var-8); }
.wp-pair-pop__row {
  display: flex;
  gap: 8px;
  margin-bottom: 4px;
  align-items: baseline;
}
.wp-pair-pop__lbl {
  flex: 0 0 50px;
  font: 600 9px var(--wp-font-sans, sans-serif);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--wp-text-dim, var(--wp-text-muted));
}
.wp-pair-pop__val {
  flex: 1;
  font: 11px var(--wp-font-mono, monospace);
  color: var(--wp-text);
  word-break: break-word;
}
.wp-pair-pop__uuid {
  display: block;
  font: 9px var(--wp-font-mono, monospace);
  color: var(--wp-text-dim);
  margin-top: 1px;
}
.wp-pair-pop__optids { display: flex; flex-wrap: wrap; gap: 3px; }
.wp-pair-pop__pill {
  font: 9px var(--wp-font-mono, monospace);
  padding: 1px 5px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  color: var(--wp-text-muted);
}
/* A pressable id: the kit Chip as a button, kept the size of the plain
   pills so the grid doesn't jump. */
.wp-pair-pop__pill.wp-pair-pop__pill--go {
  height: auto;
  min-height: 0;
  line-height: 1.4;
  font: 9px var(--wp-font-mono, monospace);
  padding: 1px 5px;
  gap: 0;
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  cursor: pointer;
}
.wp-pair-pop__pill.wp-pair-pop__pill--go:hover,
.wp-pair-pop__pill.wp-pair-pop__pill--go:focus-visible {
  color: var(--wp-text);
  border-color: var(--wp-accent);
  background: color-mix(in srgb, var(--wp-accent) 18%, transparent);
}
.wp-pair-pop__hint {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid var(--wp-border);
  font: 10px var(--wp-font-sans, sans-serif);
  color: var(--wp-text-dim, var(--wp-text-muted));
  line-height: 1.4;
}
/* Reach row — green so the constraint's coverage selector reads as a
 * distinct, positive fact in the card (mirrors the green reach accent
 * the reach-selector UI uses elsewhere). */
.wp-pair-pop__reach {
  color: var(--wp-green);
  font-weight: 600;
}
/* Path row — the transitive hop chain a constraint travels to reach a
 * nested target, target last. Wraps + uses a dim arrow between hops. */
.wp-pair-pop__path {
  display: inline;
  word-break: break-word;
}
.wp-pair-pop__hop-arrow {
  color: var(--wp-text-dim);
  white-space: pre;
}

/* Color-band the head badge color to match the chip. */
.wp-pair-pop--c1 .wp-pair-pop__num { color: var(--wp-var-1); }
.wp-pair-pop--c2 .wp-pair-pop__num { color: var(--wp-var-2); }
.wp-pair-pop--c3 .wp-pair-pop__num { color: var(--wp-var-3); }
.wp-pair-pop--c4 .wp-pair-pop__num { color: var(--wp-var-4); }
.wp-pair-pop--c5 .wp-pair-pop__num { color: var(--wp-var-5); }
.wp-pair-pop--c6 .wp-pair-pop__num { color: var(--wp-var-6); }
.wp-pair-pop--c7 .wp-pair-pop__num { color: var(--wp-var-7); }
.wp-pair-pop--c8 .wp-pair-pop__num { color: var(--wp-var-8); }
</style>

<style>
@layer wp-extension {
  /* The card is the Popover panel (under <body>, so not scoped; layered like
     the Popover's own rules, and two classes so it wins over them). Its
     outline is the Popover's inset ring, hence 1px more padding. Hover-card
     tier, above the popover tier (10020): a pair badge can sit inside a
     popover and its card must clear it. Matches RefChip's hover card. */
  .wp-popover.wp-pair-pop {
    z-index: 10030;
    width: 280px;
    padding: 9px 11px;
    background: var(--wp-bg-1, var(--wp-bg-2));
    border-radius: min(5px, var(--wp-radius-cap, 999px));
    font: 11px var(--wp-font-sans, sans-serif);
  }
}
</style>

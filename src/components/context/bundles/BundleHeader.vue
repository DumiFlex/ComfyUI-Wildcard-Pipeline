<script setup lang="ts">
import { computed } from "vue";
import type { BundleInstance, BundleNeed } from "../../../widgets/_shared";
import type { BundleAlerts } from "./bundle-alerts";
import { needsLabel, needsTitle } from "./bundle-needs";
import Checkbox from "@/kit/Checkbox.vue";
import WpIconButton from "@/kit/WpIconButton.vue";
import DragHandle from "@/kit/DragHandle.vue";

const props = withDefaults(
  defineProps<{
    /** Per-Context bundle instance — drives _uid, color fallback,
     *  enabled state, collapsed state. */
    instance: BundleInstance;
    /** Display name from the bundle library entry. Falls back to
     *  short-uuid when the library entry is missing. */
    name: string;
    /** User-picked bundle color (hex). Empty/null → default token. */
    color?: string | null;
    /** Child module count for the "5 mods" summary text. */
    childCount: number;
    /** Optional "N drifted" suffix appended after the count. Computed
     *  by the caller from per-child drift state — bundle-level UX
     *  doesn't introspect children itself. */
    driftedCount?: number;
    /** True when the bundle's `inserted_at_hash` differs from the
     *  library entry's current `payload_hash` — i.e. the library
     *  entry has been edited since this bundle was inserted. Distinct
     *  from per-child drift (`driftedCount`): a bundle can be
     *  library-drifted with zero drifted children if a library edit
     *  hasn't yet propagated locally via reset. Resolved by the
     *  caller using the polled `bundleHashes` map. */
    libraryDrifted?: boolean;
    /** Master-toggle state for the children's `instance.internal`
     *  flag. "all" → every child is internal (button shows pressed).
     *  "none" → no child is internal (button shows neutral).
     *  "partial" → mixed; button shows half-pressed and resolving the
     *  click sets all to internal. `null` when the bundle has no
     *  internal-applicable children (e.g. constraint-only bundle) —
     *  the button stays hidden, same pattern as `lockState`. */
    internalState?: "all" | "none" | "partial" | null;
    /** Master-toggle state for `instance.locked_seed` over the
     *  bundle's seed-lockable children.
     *  Same tri-state semantics as `internalState`. `null` when the
     *  bundle has no lockable children — the lock button stays
     *  hidden in that case so non-applicable bundles don't show a
     *  control that would no-op. */
    lockState?: "all" | "none" | "partial" | null;
    /** True when the bundle's local children diverge from its
     *  snapshot fingerprint (user edits + refresh-from-module-library
     *  + drag in/out since last insert/save/reset). Surfaces a
     *  "modified" dot + chip in the header next to the
     *  library-drifted "library updated" badge. Both signals can fire
     *  simultaneously — they represent independent axes (modified =
     *  local-vs-snapshot; libraryDrifted = library-vs-snapshot). */
    snapshotModified?: boolean;
    /** True when the bundle's library entry has been deleted upstream —
     *  the polled `bundleHashes` map no longer contains its library_id.
     *  Surfaces a MISSING badge so the user knows "Save changes to
     *  library" will need to fork a new entry. */
    libraryMissing?: boolean;
    /** True when the bundle came with an example workflow (`example: true`).
     *  While it is library-missing it shows a neutral EXAMPLE chip in place
     *  of MISSING: nothing is wrong, Save to library keeps it. */
    example?: boolean;
    /** A sub-bundle. An example sub-bundle shows no chip: its top bundle's
     *  chip already says the whole group came with the workflow. */
    nested?: boolean;
    /** Trouble in the rows a COLLAPSED bundle hides (null while expanded:
     *  the rows show their own chips then). Drawn as dots only, so it
     *  fits beside EXAMPLE / MISSING on a narrow node. */
    alerts?: BundleAlerts | null;
    /** Run-time needs nothing above this Context sets (schema v16). */
    needs?: BundleNeed[];
  }>(),
  { alerts: null, needs: () => [], example: false, nested: false, color: null, driftedCount: 0, libraryDrifted: false, internalState: "none", lockState: null, snapshotModified: false, libraryMissing: false },
);

const emit = defineEmits<{
  (e: "toggle-collapse"): void;
  (e: "toggle-enabled", next: boolean): void;
  (e: "toggle-internal"): void;
  (e: "toggle-lock"): void;
  (e: "remove"): void;
  (e: "contextmenu", ev: MouseEvent): void;
  (e: "dragstart", ev: DragEvent): void;
  (e: "dragend", ev: DragEvent): void;
  (e: "dragover", ev: DragEvent): void;
  (e: "drop", ev: DragEvent): void;
}>();

const frameColor = computed(() =>
  props.color && props.color.length ? props.color : "var(--wp-bundle-default)",
);

/** Tooltip for the MISSING badge. Names the two recoveries in the order the
 *  user should try them — Re-link reconnects to an existing entry, saving a
 *  new one is the fallback. The old copy only offered the fallback, which is
 *  what produced duplicate library entries. */
const missingTitle =
  "No live library entry for this bundle under its recorded id. "
  + "Right-click → Push to library: re-link it to a matching entry, or save it as a new one.";

const exampleTitle =
  "From an example workflow, not in your library. Right-click → Push to library to keep it, with its rows.";

const summary = computed(() => {
  const word = props.childCount === 1 ? "mod" : "mods";
  const parts = [`${props.childCount} ${word}`];
  // Library-side drift is surfaced via the `.wp-mod-badge--drift`
  // chip ("library updated") in the markup — re-stating it here would
  // duplicate the same signal. Per-child drift stays in the subtitle
  // because there's no header-level dot for it (each child row owns
  // its own).
  if (props.driftedCount > 0) parts.push(`${props.driftedCount} drifted`);
  return parts.join(" · ");
});

</script>

<template>
  <div
    class="wp-bundle-header"
    :class="{
      'wp-bundle-header--collapsed': instance.collapsed,
      'wp-bundle-header--disabled': !instance.enabled,
    }"
    :style="{ '--b': frameColor }"
    :data-bundle-uid="instance._uid"
    data-bundle-header
    draggable="true"
    @dragstart="(ev) => emit('dragstart', ev)"
    @dragend="(ev) => emit('dragend', ev)"
    @dragover="(ev) => emit('dragover', ev)"
    @drop="(ev) => emit('drop', ev)"
    @contextmenu.stop.prevent="(ev) => emit('contextmenu', ev)"
  >
    <!-- Drag handle — uses the shared `.wp-drag-handle` class from
         row-primitives.css around the kit's DragHandle grip, as ModuleRow
         + InjectorRow do. Per-state hover/active behavior comes from shared CSS;
         bundle-specific opacity-fade-on-header-hover stays in scoped. -->
    <span class="wp-drag-handle" aria-hidden="true">
      <DragHandle title="Drag to reorder bundle" />
    </span>
    <!-- Caret stays pi-caret-down — parent .wp-bundle--collapsed
         rotates -90deg via CSS for the transition (Phase B.1). -->
    <WpIconButton
      variant="bare"
      icon="pi-caret-down"
      class="wp-bundle-collapse"
      draggable="false"
      :label="instance.collapsed ? 'Expand bundle' : 'Collapse bundle'"
      :hint="instance.collapsed ? 'Expand' : 'Collapse'"
      @click.stop="emit('toggle-collapse')"
    />
    <Checkbox
      class="wp-bundle-enabled"
      size="sm"
      draggable="false"
      data-test="bundle-enabled"
      :title="instance.enabled ? 'Disable bundle (cascades to children)' : 'Enable bundle'"
      :model-value="instance.enabled"
      :aria-label="`enable bundle ${name}`"
      @update:model-value="(next) => emit('toggle-enabled', next)"
    />
    <span class="wp-row-type-icon wp-bundle-icon" aria-hidden="true">
      <i class="pi pi-box"></i>
    </span>
    <span class="wp-bundle-chip">bundle</span>
    <span class="wp-bundle-name">{{ name }}</span>
    <!-- State dots: reuse the canonical `.wp-mod-dot--drift` /
         `.wp-mod-badge--drift` pair the module rows use, so a bundle
         with library-side drift reads with the same visual grammar as
         a drifted module card. Per-child drift count stays in the
         subtitle ("N drifted") since each child row already carries
         its own dot — re-stacking them at the bundle level would be
         visual noise. -->
    <!-- Rows hidden by the collapse: one dot for the worst conflict, one
         for the worst library state. Own classes (not .wp-mod-dot /
         .wp-conflict-dot) so the "badges only" indicator style can't hide
         the one sign a collapsed bundle gives. -->
    <span v-if="alerts && (alerts.conflict || alerts.state)" class="wp-bundle-alerts"
      data-test="bundle-alerts" :title="alerts.title" role="img"
      :aria-label="alerts.title">
      <span v-if="alerts.conflict" class="wp-bundle-alert"
        :class="`wp-conflict-dot--${alerts.conflict}`" :data-alert="alerts.conflict"></span>
      <span v-if="alerts.state" class="wp-bundle-alert"
        :class="`wp-mod-dot--${alerts.state}`" :data-alert="alerts.state"></span>
    </span>
    <span v-if="needs.length > 0" class="wp-mod-badge wp-mod-badge--needs"
      data-test="bundle-needs" :title="needsTitle(needs)">needs {{ needsLabel(needs) }}</span>
    <span v-if="libraryMissing || libraryDrifted || snapshotModified" class="wp-mod-dots">
      <!-- Visual hierarchy: MISSING (no live library entry) is the most severe
           and shows first; LIBRARY UPDATED (drift) dominates next; MOD
           sits to its right. Multiple can show simultaneously — they
           represent independent axes.
           Copy states the observable fact rather than asserting the entry was
           DELETED: an id absent from the library reads identically whether it
           was deleted, re-imported under a new id, or arrived in a shared
           workflow — and Push to library now offers Re-link for the last two,
           which "deleted" steered users away from. -->
      <span v-if="libraryMissing && example && !nested" class="wp-mod-badge wp-mod-badge--example"
        data-test="bundle-example" :title="exampleTitle">example</span>
      <template v-else-if="libraryMissing && !example">
        <span class="wp-mod-dot wp-mod-dot--missing"
          :title="missingTitle"
          aria-hidden="true"></span>
        <span class="wp-mod-badge wp-mod-badge--missing"
          :title="missingTitle">missing</span>
      </template>
      <template v-if="libraryDrifted">
        <span class="wp-mod-dot wp-mod-dot--drift"
          title="Library entry has been edited since this bundle was inserted. Right-click → Reset to library."
          aria-hidden="true"></span>
        <span class="wp-mod-badge wp-mod-badge--drift"
          title="Library entry has been edited since this bundle was inserted. Right-click → Reset to library.">library updated</span>
      </template>
      <template v-if="snapshotModified">
        <span class="wp-mod-dot wp-mod-dot--modified"
          title="This bundle has unsaved changes since insert. Right-click → Save to library."
          aria-hidden="true"></span>
        <span class="wp-mod-badge wp-mod-badge--mod"
          title="This bundle has unsaved changes since insert. Right-click → Save to library.">modified</span>
      </template>
    </span>
    <span class="wp-bundle-summary">{{ summary }}</span>
    <!-- Master toggles: cascade the per-child internal / seed-lock
         flag across every child in the bundle. Tri-state visual:
         pressed = "all", neutral = "none", half-pressed = "partial".
         Click semantics: anything-other-than-all → set all on;
         all → clear all (matches the "click pulls everything to the
         lit state, click again to clear" pattern users already know
         from per-card toggles). Lock button hides when the bundle
         has no lockable children. -->
    <!-- Order mirrors ModuleRow's action bar (lock → internal →
         remove) so users learn one button-row grammar regardless of
         scope. Internal sits between lock and remove on a module row;
         keeping the same placement at bundle scale means a glance
         hits the same control. Wrapped in `.wp-mod-actions` (same
         class ModuleRow uses) so the inter-button gap matches a row's
         action cluster — without this, the header's flex gap (6px)
         would space the bundle buttons wider than a module row's
         (1px), breaking the "bundle = row at larger scope" mental
         model. -->
    <div class="wp-mod-actions" draggable="false">
      <WpIconButton v-if="lockState !== null"
       
        icon="pi-lock"
        tone="warn"
        class="wp-bundle-action"
        :pressed="lockState === 'all' ? true : lockState === 'partial' ? 'mixed' : false"
        draggable="false"
        :label="`toggle seed lock on all lockable children of ${name}`"
        :hint="lockState === 'all'
          ? 'Unlock seeds on all lockable children'
          : lockState === 'partial'
            ? 'Lock seeds on all lockable children (some are already locked)'
            : 'Lock seeds on all lockable children — freezes each at its current roll'"
        @click.stop="emit('toggle-lock')"
      />
      <WpIconButton v-if="internalState !== null"
       
        icon="pi-globe"
        tone="accent"
        class="wp-bundle-action"
        :pressed="internalState === 'all' ? true : internalState === 'partial' ? 'mixed' : false"
        draggable="false"
        :label="`toggle internal on all children of ${name}`"
        :hint="internalState === 'all'
          ? 'Clear internal on all children'
          : internalState === 'partial'
            ? 'Mark all children internal (some are already)'
            : 'Mark all children internal — hides them from PromptAssembler'"
        @click.stop="emit('toggle-internal')"
      />
      <WpIconButton
        icon="pi-trash"
        tone="danger"
        class="wp-bundle-action"
        draggable="false"
        :label="`remove bundle ${name}`"
        hint="Remove bundle (right-click for more)"
        @click.stop="emit('remove')"
      />
    </div>
  </div>
</template>

<style>
/* Unscoped — same rationale as ContextWidget.vue's main style block.
 * Every selector here is `.wp-bundle-*` prefixed so collision risk
 * with host CSS or other custom nodes is negligible, and going
 * unscoped means the PlaygroundMockup (settings preview) can render
 * a real-looking bundle header without us replicating the rules in
 * another file. */
@import "../../shared/row-primitives.css";

.wp-bundle-header {
  /* The bundle frame's `.wp-bundle` already paints the 3px left rail +
   * 1px top/right border. Re-adding a 3px transparent left border + 1px
   * transparent top/right on this header would DOUBLE the inset —
   * which is exactly what made the bundle header's content sit 3px
   * RIGHT of sibling module rows inside the same body (user reported:
   * "inner bundle has to be the same size and have the same icon
   * spacing as the modules inside the outer bundle"). Only the
   * bottom-divider border stays; everything else is on the frame. */
  background: color-mix(in srgb, var(--b) 18%, transparent);
  border-bottom: 1px solid var(--b);
  padding: var(--wp-pad-row, 4px 6px);
  display: flex;
  align-items: center;
  gap: 6px;
  font: 500 11px/1.4 var(--wp-font-sans);
  color: var(--wp-text);
  cursor: default;
}
.wp-bundle-header--collapsed {
  border-bottom-color: transparent;
}
/* Disabled bundle — mirror `.wp-module.wp-disabled`'s diagonal-stripe
 * pattern + 55% opacity. The bundle's tinted bg still shines through
 * via the `--wp-bg2`/`--wp-bg3` stripes mixing with the bundle color
 * underlay, so the disabled state reads as "off" without losing the
 * bundle-color identity. */
.wp-bundle-header--disabled {
  opacity: 0.55;
  background: repeating-linear-gradient(
    45deg,
    var(--wp-bg3),
    var(--wp-bg3) 6px,
    var(--wp-bg2) 6px,
    var(--wp-bg2) 8px
  );
}
/* Drag handle base styles come from shared row-primitives.css
 * (`.wp-drag-handle` around the kit DragHandle). Bundle-specific
 * tweak: hover-on-header reveal (the row-level grip stays subtle
 * until the user looks at the row). */
.wp-bundle-header:hover .wp-drag-handle {
  opacity: 1;
  color: var(--wp-text2);
}

/* The on/off box is Checkbox; checked, it takes the bundle colour. */
.wp-bundle-enabled { --check-on: var(--b); }
/* Bundle icon base from shared .wp-row-type-icon (16×16 inline-flex).
 * Bundle-specific override: color from bundle frame token, font-size
 * 12 for visual parity with ModuleRow's .wp-row-type-icon density.
 *
 * Chained `.wp-bundle-icon.wp-row-type-icon` (specificity 0,0,2,0) so
 * the rule wins over ContextWidget's blanket
 * `.wp-row-type-icon { color: var(--wp-kind-wildcard); }` (specificity
 * 0,0,1,0). Without the chain, the bundle icon picked up the default
 * wildcard purple regardless of the bundle's actual color, so the
 * 📦 glyph never matched the frame's border. */
.wp-bundle-icon.wp-row-type-icon { color: var(--b); }
.wp-bundle-icon.wp-row-type-icon .pi { font-size: 12px; color: var(--b); }
.wp-bundle-chip {
  /* line-height 1.2 keeps room for descenders — line-height: 1 clipped
   * the bottom of letters like 'g' / 'p' / 'y' in the rendered chip. */
  font: 600 9px/1.2 var(--wp-font-sans);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 3px 5px;
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  background: color-mix(in srgb, var(--b) 28%, transparent);
  color: var(--b);
  flex-shrink: 0;
}
.wp-bundle-name {
  font: 600 12px/1.3 var(--wp-font-sans);
  color: var(--wp-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  /* Sized by its text and shrinking slowly next to the badges and the
   * summary (flex-shrink 8 and 2 there), so the name gives way last; a few
   * letters always show. */
  flex: 1 1 auto;
  min-width: 3em;
}
/* On a narrow header the state badges and the summary shorten instead of
 * pushing the lock / internal / remove buttons past the frame. The badges
 * keep one line (the row-wide cluster wraps, which would make the header
 * taller than its rows) and ellipsize; the dot beside each keeps the colour. */
.wp-bundle-header {
  container: wp-bundle-head / inline-size;
}
.wp-bundle-header .wp-mod-dots {
  flex: 0 8 auto;
  flex-wrap: nowrap;
  max-width: none;
  /* Room for the dot; the badge word inside shortens to nothing first. */
  min-width: 11px;
  /* Start-aligned: the row-wide cluster packs to the end, which clipped a
   * shortened badge from the LEFT ("ARY UPDATED"). */
  justify-content: flex-start;
}
.wp-bundle-header .wp-mod-dots .wp-mod-badge {
  flex-shrink: 8;
  min-width: 3em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
/* Below 480 px the badge words go when a dot already says the same thing
 * (indicator style "Both"): a word cut to "L…" says less than the dot and
 * its tooltip. "Badges only" keeps its shortened word. */
@container wp-bundle-head (max-width: 480px) {
  .wp-indicator-both .wp-bundle-header .wp-mod-dots .wp-mod-badge:not(.wp-mod-badge--example) {
    display: none;
  }
}
/* Narrowest headers (the preview's 300 px floor, a node squeezed thin):
 * the summary goes, the name keeps what is left. */
@container wp-bundle-head (max-width: 280px) {
  .wp-bundle-header .wp-bundle-summary { display: none; }
}
/* Dots for trouble inside a collapsed bundle. Same 7px circle as the row
 * dots; the colour comes from the shared `.wp-conflict-dot--*` /
 * `.wp-mod-dot--*` modifier rules. Never shrinks, so a narrow node still
 * shows them while the name ellipsises. */
.wp-mod-badge--needs {
  flex-shrink: 4;
  min-width: 3em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: help;
  background: color-mix(in oklab, var(--wp-amber) 16%, transparent);
  color: var(--wp-amber);
}
.wp-bundle-alerts {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
  cursor: help;
}
.wp-bundle-alert {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1px solid transparent;
  flex-shrink: 0;
}
/* Child-count / drift summary. Was 10px in --wp-text-dim (#666 on the dark
 * theme), which sat right at the edge of legibility against the bundle frame
 * tint — the one piece of information telling you how big a collapsed bundle
 * is. Bumped to the muted token at 11px and given a faint pill so it reads as
 * a value rather than a watermark. */
.wp-bundle-summary {
  font: 600 11px/1.3 var(--wp-font-sans);
  color: var(--wp-text-muted, var(--wp-text2));
  flex: 0 2 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 1px 6px;
  border-radius: var(--wp-radius-cap, 999px);
  background: color-mix(in oklab, var(--wp-text-muted, var(--wp-text2)) 12%, transparent);
  white-space: nowrap;
}
/* Bundle action button: WpIconButton tinted with the bundle frame colour
 * so the action reads as belonging to THIS bundle. The attribute chain
 * outranks the button's own scoped rest + pressed rules (a pressed bundle
 * action keeps the bundle tint and only its icon turns the tone); the
 * "some children" (mixed) state keeps its own dashed half tint. */
.wp-icon-btn.wp-bundle-action[data-tone][data-variant]:not([aria-pressed="mixed"]) {
  background: color-mix(in srgb, var(--b) 18%, transparent);
  border-color: var(--b);
}
.wp-icon-btn.wp-bundle-action[data-tone][data-variant]:not([aria-pressed="mixed"]):hover:not(:disabled) {
  background: color-mix(in srgb, var(--b) 32%, transparent);
}
</style>

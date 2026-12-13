<script setup lang="ts">
/**
 * One WP Seeds row as the node draws it, in WP Toggles' row look: the name
 * over a mono line with the seed for the frame shown (in the row's name
 * colour) and its mode. Both views: the mode button (Follow → Random →
 * Fixed, one setting for every frame), "Use last run's seed" and the lock.
 * On a frame those two act on that frame only; on Base inside a Loop
 * (`frame` null) they lock every frame, each on its own seed. Edit view
 * (`editable`) adds the pencil (the row's window) and the bin. A pinned row
 * carries `data-wp-out` so its INT dot sits level with it.
 */
import { computed } from "vue";
import WpIconButton from "@/kit/WpIconButton.vue";
import { vTooltip } from "@/kit/tooltip";
import { varColorClass } from "../shared/var-color";
import { formatSeed, nextMode, type SeedRow } from "../../extension/seeds";

const props = withDefaults(defineProps<{
  r: SeedRow;
  /** The seed the row gives the frame shown. */
  seed: number;
  /** 1-based frame shown; null on Base inside a Loop (the buttons act on
   *  every frame). */
  frame: number | null;
  locked: boolean;
  /** Tooltip on the seed line (frame, last run, readers). */
  hint?: string | undefined;
  problem?: string | undefined;
  editable?: boolean | undefined;
  editing?: boolean | undefined;
  /** No output dot (the window's preview). */
  noDot?: boolean | undefined;
  /** The seed the frame shown ran with last run (none before a run). */
  lastSeed?: number | undefined;
  /** Last run left a seed to lock (on Base: for some frame). */
  hasLast?: boolean | undefined;
  /** Already locked on last run's seed (on Base: every frame). */
  atLast?: boolean | undefined;
  /** Inside a Context Loop (frames > 1): a frame view acts on that frame only. */
  allFrames?: boolean | undefined;
}>(), { hint: undefined, problem: undefined, editable: false, editing: false, noDot: false, lastSeed: undefined, allFrames: false, hasLast: undefined, atLast: false });
const emit = defineEmits<{ lock: []; edit: []; remove: []; cycle: []; last: [] }>();

/** The row's looks as CSS variables (absent: the theme's), like WP Toggles:
 *  icon colour, name colour, and `tint` on the seed number. */
const looks = computed(() => {
  const s: Record<string, string> = {};
  if (props.r.icon_color) s["--wp-sdr-icon"] = props.r.icon_color;
  if (props.r.text_color) s["--wp-sdr-text"] = props.r.text_color;
  if (props.r.tint) s["--wp-sdr-tint"] = props.r.tint;
  return s;
});

const MODE_TEXT: Record<SeedRow["mode"], string> = { follow: "follows base seed", random: "random", fixed: "fixed" };
const MODE_NAME: Record<SeedRow["mode"], string> = { follow: "Follow base seed", random: "Random", fixed: "Fixed" };
const MODE_ICON: Record<SeedRow["mode"], string> = { follow: "pi-link", random: "pi-sync", fixed: "pi-equals" };

const modeHint = computed(() => {
  const all = props.allFrames ? " (one setting for every frame)" : "";
  return `${MODE_NAME[props.r.mode]}${all}. Click for ${MODE_NAME[nextMode(props.r.mode)]}`;
});
const canLast = computed(() => props.hasLast ?? props.lastSeed !== undefined);
const lastHint = computed(() => {
  if (!canLast.value) return "Use last run's seed: queue once first";
  if (props.frame === null) {
    return props.atLast
      ? "Every frame is locked on the seed it ran with last run"
      : "Use last run's seeds: lock every frame on the seed it ran with last run";
  }
  const seed = props.lastSeed !== undefined ? ` ${formatSeed(props.lastSeed)}` : "";
  if (props.atLast) return `Frame ${props.frame} is locked on last run's seed${seed}`;
  return `Use last run's seed:${seed} (locks frame ${props.frame})`;
});
const lockLabel = computed(() => {
  if (props.frame === null) return props.locked ? "Unlock every frame" : "Lock every frame, each on its own seed";
  return props.locked ? `Unlock frame ${props.frame}` : `Lock frame ${props.frame}`;
});
</script>

<template>
  <div
    class="wp-sdr"
    :class="{ 'is-editing': editing, 'has-tint': !!r.tint }"
    :style="looks"
    :data-wp-out="!noDot && r.pin && r.out ? `seed_${r.out}` : undefined"
    :data-test="`seeds-row-${r.id}`"
  >
    <i v-if="r.icon" class="pi wp-sdr__icon" :class="`pi-${r.icon}`" aria-hidden="true" :data-test="`seeds-icon-${r.id}`" />
    <span class="wp-sdr__name">
      <b>{{ r.name || "Unnamed" }}</b>
      <span v-tooltip="hint" class="wp-sdr__sub">
        <i v-if="locked" class="pi pi-lock wp-sdr__lockmark" aria-label="Locked" />
        <span class="wp-sdr__seed" :class="locked ? 'is-locked' : varColorClass(r.name)" data-test="seeds-seed">{{ formatSeed(seed) }}</span>
        <span class="wp-sdr__mode">· {{ MODE_TEXT[r.mode] }}<template v-if="r.per_frame === 'same'">, same every frame</template></span>
      </span>
    </span>
    <i v-if="problem" v-tooltip="problem" class="pi pi-exclamation-triangle wp-sdr__warn" role="img" :aria-label="problem" />
    <span class="wp-sdr__btns">
      <WpIconButton
        :icon="MODE_ICON[r.mode]"
        :label="`Mode: ${MODE_NAME[r.mode]}`"
        :hint="modeHint"
        :data-test="`seeds-mode-${r.id}`"
        @click="emit('cycle')"
      />
      <WpIconButton
        icon="pi-history"
        label="Use last run's seed"
        :hint="lastHint"
        :disabled="!canLast || atLast"
        :data-test="`seeds-last-${r.id}`"
        @click="emit('last')"
      />
      <WpIconButton
        :icon="locked ? 'pi-lock' : 'pi-lock-open'"
        :label="lockLabel"
        :pressed="locked"
        :tone="locked ? 'accent' : 'neutral'"
        :data-test="`seeds-lock-${r.id}`"
        @click="emit('lock')"
      />
      <template v-if="editable">
        <WpIconButton icon="pi-pencil" :pressed="editing" :label="`Edit ${r.name || 'seed'}`" :data-test="`seeds-edit-${r.id}`" @click="emit('edit')" />
        <WpIconButton icon="pi-trash" tone="danger" :label="`Remove ${r.name || 'seed'}`" :data-test="`seeds-remove-${r.id}`" @click="emit('remove')" />
      </template>
    </span>
  </div>
</template>

<style scoped>
.wp-sdr {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-height: 38px;
  padding: 3px 6px 3px 8px;
  background: var(--wp-bg2, var(--wp-bg-1));
  border-radius: min(4px, var(--wp-radius-cap, 999px));
  box-sizing: border-box;
  min-width: 0;
}
.wp-sdr.is-editing { box-shadow: inset 0 0 0 1px var(--wp-accent); }
.wp-sdr__name { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.wp-sdr__name b {
  color: var(--wp-sdr-text, inherit);
  font-weight: 600;
  font-size: 12px;
  line-height: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wp-sdr__sub {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  font: 10.5px/14px var(--wp-font-mono, monospace);
  white-space: nowrap;
  overflow: hidden;
}
.wp-sdr__seed { flex: none; }
.wp-sdr.has-tint .wp-sdr__seed:not(.is-locked) { color: var(--wp-sdr-tint); }
/* A fixed box with the glyph centred in it, as on a WP Toggles row. */
.wp-sdr__icon {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  font-size: 13px;
  line-height: 1;
  color: var(--wp-sdr-icon, var(--wp-text-muted, var(--wp-text2)));
}
.wp-sdr__seed.is-locked { color: var(--wp-accent-text, var(--wp-accent)); }
.wp-sdr__lockmark { flex: none; font-size: 9px; color: var(--wp-accent-text, var(--wp-accent)); }
.wp-sdr__mode {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: var(--wp-font-sans, sans-serif);
  color: var(--wp-text-dim, var(--wp-text3));
}
.wp-sdr__warn { flex: none; font-size: 11px; color: var(--wp-amber, var(--wp-warn)); }
.wp-sdr__btns { display: inline-flex; align-items: center; gap: 2px; flex: none; }
</style>

<script setup lang="ts">
/**
 * Wildcard RuntimeSection — composes the shared `<SeedLockControls />`
 * (label "Lock pick" because wildcard pins an option pick, not an
 * alternation roll) plus the kind-specific Hide-from-prompt toggle.
 *
 * Kept thin since the 2026-05-09 extraction; previous body lived
 * inline alongside two verbatim copies for combine + fixed_values.
 */
import Input from "@/kit/Input.vue";
import Button from "@/kit/Button.vue";
import { computed, inject } from "vue";
import type { ModuleEntry } from "../../../../../widgets/_shared";
import SeedLockControls from "../../_shared/SeedLockControls.vue";
import { lockedOptionIds, lockedText } from "../../../lock-cycle";
import { IncrementSeedKey } from "../../../lock-seed-ctx";
import { isInOrder, isNoRepeat, withInOrder, withNoRepeat, withSeedScope } from "../../../module-state";
import WpSwitch from "@/kit/WpSwitch.vue";

const props = defineProps<{ module: ModuleEntry; frameActive?: boolean }>();
const emit = defineEmits<{ "update": [patch: Partial<ModuleEntry>] }>();

const instance = computed(() => props.module.instance ?? {});
const internal = computed(() => instance.value.internal === true);

function onHideClick(): void {
  emit("update", { instance: { ...instance.value, internal: !internal.value } });
}

const held = computed(() => instance.value.seed_scope === "hold");
function onHoldClick(): void {
  emit("update", { instance: withSeedScope(instance.value, held.value ? "vary" : "hold") });
}

const noRepeat = computed(() => isNoRepeat(props.module));
function onNoRepeatClick(): void {
  emit("update", { instance: withNoRepeat(instance.value, !noRepeat.value) });
}

const inOrder = computed(() => isInOrder(props.module));
function onInOrderClick(): void {
  emit("update", { instance: withInOrder(instance.value, !inOrder.value) });
}
// The seed counts the place in the list, so on randomize it jumps about.
const incrementSeed = inject(IncrementSeedKey, null);

// Value lock (the row lock's third state): shown only while set, so it can
// be turned off here too. Turning it on happens on the row, after a run.
const lockedValue = computed(() => {
  if (!lockedOptionIds(instance.value).length) return null;
  return lockedText(props.module, instance.value);
});
function onUnlockValue(): void {
  const next: Record<string, unknown> = { ...instance.value };
  delete next.locked_option_id;
  delete next.locked_option_ids;
  emit("update", { instance: next as ModuleEntry["instance"] });
}

// "Match variable": pick the option whose text equals `$<name>` instead of
// rolling (engine `_match_variable_option`). Stored bare, absent when empty.
const matchVar = computed(() =>
  typeof instance.value.match_variable === "string" ? instance.value.match_variable : "",
);
function onMatchInput(e: Event): void {
  const raw = (e.target as HTMLInputElement).value.replace(/^\$/, "").trim();
  const next: Record<string, unknown> = { ...instance.value };
  if (raw) next.match_variable = raw;
  else delete next.match_variable;
  emit("update", { instance: next as ModuleEntry["instance"] });
}
</script>

<template>
  <section class="runtime">
    <span class="runtime__label">Runtime</span>
    <SeedLockControls :module="module" label="Lock pick" @update="emit('update', $event)" />
    <WpSwitch
      v-if="lockedValue != null"
      variant="chip"
      icon="pi-lock"
      :label="`Locked value: ${lockedValue}`"
      data-test="runtime-locked-value"
      :model-value="true"
      @update:model-value="onUnlockValue"
    />
    <WpSwitch
      variant="chip"
      icon="pi-eye-slash"
      label="Hide from prompt"
      data-test="runtime-hide"
      :model-value="internal"
      :disabled="frameActive"
      @update:model-value="onHideClick"
    />
    <WpSwitch
      variant="chip"
      icon="pi-link"
      label="Hold across run"
      data-test="runtime-hold"
      :model-value="held"
      :disabled="frameActive"
      @update:model-value="onHoldClick"
    />
    <WpSwitch
      variant="chip"
      icon="pi-objects-column"
      label="No repeats"
      data-test="runtime-no-repeat"
      :model-value="noRepeat"
      :disabled="frameActive"
      @update:model-value="onNoRepeatClick"
    />
    <WpSwitch
      variant="chip"
      icon="pi-sort-amount-down-alt"
      label="In order"
      data-test="runtime-in-order"
      :model-value="inOrder"
      :disabled="frameActive"
      @update:model-value="onInOrderClick"
    />
    <label class="match" :class="{ 'match--on': matchVar }" data-test="runtime-match">
      <i class="pi pi-equals" aria-hidden="true" />
      <span>Match variable</span>
      <Input
        size="sm"
        mono
        prefix="$"
        class="match__input"
        spellcheck="false"
        placeholder="model_variant"
        data-test="runtime-match-input"
        :model-value="matchVar"
        :disabled="frameActive || undefined"
        @change="onMatchInput"
      />
    </label>
    <p
      v-if="noRepeat && !frameActive"
      class="runtime__frame-hint"
      data-test="runtime-no-repeat-hint"
    >In a WP Context Loop, each frame takes an option the frames before it didn't, then starts over once all are used. A single image rolls as usual.</p>
    <p
      v-if="inOrder && !frameActive"
      class="runtime__frame-hint"
      data-test="runtime-in-order-hint"
    >
      Takes the next option each time you run, and starts over at the end of the list.
      Weights don't count, except that 0 leaves an option out.
      {{ held ? "With Hold, a loop's frames share one option." : "In a WP Context Loop, each frame takes the next one." }}
      The seed counts the place, so set its control after generate to increment.
      <Button
        v-if="incrementSeed"
        size="sm"
        data-test="runtime-increment-seed"
        @click="incrementSeed?.()"
      >Set the seed to increment</Button>
    </p>
    <p
      v-if="matchVar"
      class="runtime__frame-hint"
      data-test="runtime-match-hint"
    >Picks the option whose text equals ${{ matchVar }}. No match uses the fallback option, else rolls as usual.</p>
    <p
      v-if="frameActive"
      class="runtime__frame-hint"
      data-test="runtime-frame-hint"
    >Hide from prompt, Hold across run, No repeats, In order and Match variable apply to every frame — switch to base to change.</p>
  </section>
</template>

<style scoped>
.runtime {
  padding: 10px 16px;
  background: var(--wp-bg2);
  border-bottom: 1px solid var(--wp-border-soft, var(--wp-border));
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.runtime__label {
  font: 600 9px var(--wp-font-sans);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--wp-text-dim, var(--wp-text3));
}
.match {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 4px 3px 10px;
  border: 1px solid var(--wp-border);
  border-radius: min(3px, var(--wp-radius-cap, 999px));
  font: 11px var(--wp-font-sans);
  color: var(--wp-text-muted, var(--wp-text2));
  background: var(--wp-bg-deep, var(--wp-bg));
}
.match .pi { font-size: 11px; color: var(--wp-text-dim, var(--wp-text3)); }
.match--on { border-color: var(--wp-accent); color: var(--wp-accent-text, var(--wp-text)); }
.match .match__input { width: 120px; }
.runtime__frame-hint {
  margin: 4px 0 0;
  font: 10px var(--wp-font-sans);
  color: var(--wp-text-dim, var(--wp-text3));
}
</style>

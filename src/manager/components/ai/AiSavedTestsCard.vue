<script setup lang="ts">
/**
 * AiSavedTestsCard — saved Test Runner tests the assistant ran again: one
 * line per test (same, changed, no saved result, couldn't run), and for a
 * changed one what differs plus the first seeds as was → now. "Open" shows
 * that scenario in the Test Runner.
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import type { AiSavedTest, AiSavedTestsCard } from "../../api/types";

const props = defineProps<{ card: AiSavedTestsCard }>();
const emit = defineEmits<{ (e: "open", id: string): void }>();

/** Changed tests that start unfolded; more would bury the answer. */
const OPEN_AT_FIRST = 2;

const LOOK: Record<AiSavedTest["status"], { icon: string; tone: string }> = {
  same: { icon: "pi-check-circle", tone: "good" },
  changed: { icon: "pi-sync", tone: "warn" },
  new: { icon: "pi-minus-circle", tone: "dim" },
  failed: { icon: "pi-times-circle", tone: "bad" },
};

const changed = computed(() => props.card.tests.filter((t) => t.status === "changed"));
/** Tests whose fold differs from how they started. */
const flipped = ref(new Set<string>());

function isOpen(t: AiSavedTest): boolean {
  const start = changed.value.indexOf(t) < OPEN_AT_FIRST;
  return flipped.value.has(t.id) ? !start : start;
}

function flip(id: string): void {
  const next = new Set(flipped.value);
  if (!next.delete(id)) next.add(id);
  flipped.value = next;
}

const title = computed(() => {
  const n = props.card.tests.length;
  return `${n} saved test${n === 1 ? "" : "s"}${props.card.proposed ? " with the proposed changes" : ""}`;
});

function says(t: AiSavedTest): string {
  if (t.status === "same") return "Same as before";
  if (t.status === "new") return "Ran, no baseline to compare";
  if (t.status === "failed") return "Couldn't run";
  return t.changed ? `${t.changed} of ${t.compared} seeds differ` : "Changed";
}
</script>

<template>
  <article class="wp-ai-saved" data-test="ai-saved-tests">
    <header class="wp-ai-saved__head">
      <i class="pi pi-play-circle" aria-hidden="true" />
      <span>{{ title }}</span>
    </header>
    <section v-for="t in card.tests" :key="t.id" class="wp-ai-saved__test" data-test="ai-saved-test">
      <div class="wp-ai-saved__row">
        <i class="pi" :class="[LOOK[t.status].icon, `wp-ai-saved--${LOOK[t.status].tone}`]" aria-hidden="true" />
        <span class="wp-ai-saved__name" :title="t.name">{{ t.name }}</span>
        <span class="wp-ai-saved__says" :class="`wp-ai-saved--${LOOK[t.status].tone}`">{{ says(t) }}</span>
        <Button
          v-if="t.status === 'changed'"
          variant="ghost"
          size="sm"
          :icon="isOpen(t) ? 'pi-chevron-up' : 'pi-chevron-down'"
          :aria-label="isOpen(t) ? `Fold ${t.name}` : `Show what changed in ${t.name}`"
          :aria-expanded="isOpen(t)"
          data-test="ai-saved-fold"
          @click="flip(t.id)"
        />
        <Button
          variant="ghost"
          size="sm"
          icon="pi-external-link"
          :aria-label="`Open ${t.name} in the Test Runner`"
          hint="Open in Test Runner"
          data-test="ai-saved-open"
          @click="emit('open', t.id)"
        />
      </div>
      <p v-if="t.note" class="wp-ai-saved__note">{{ t.note }}</p>
      <template v-if="t.status === 'changed' && isOpen(t)">
        <ul v-if="t.lines?.length" class="wp-ai-saved__lines" data-test="ai-saved-lines">
          <li v-for="(line, i) in t.lines" :key="i">{{ line }}</li>
        </ul>
        <dl v-if="t.seeds?.length" class="wp-ai-saved__seeds">
          <template v-for="s in t.seeds" :key="s.seed">
            <dt>Seed {{ s.seed }}</dt>
            <dd>
              <span class="wp-ai-saved__was">{{ s.was || "(empty)" }}</span>
              <span><i class="pi pi-arrow-right" aria-label="now" /> {{ s.now || "(empty)" }}</span>
            </dd>
          </template>
        </dl>
      </template>
    </section>
  </article>
</template>

<style scoped>
.wp-ai-saved { display: flex; flex-direction: column; gap: 6px; padding: 8px 10px; border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-sunken, rgb(0 0 0 / 15%)); font-size: 12px; }
.wp-ai-saved__head { display: flex; align-items: center; gap: 6px; font-weight: 600; }
.wp-ai-saved__test { display: flex; flex-direction: column; gap: 4px; padding-top: 4px; border-top: 1px solid var(--wp-border); }
.wp-ai-saved__row { display: flex; align-items: center; gap: 6px; }
.wp-ai-saved__name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wp-ai-saved__says { white-space: nowrap; }
.wp-ai-saved--good { color: var(--wp-success); }
.wp-ai-saved--warn { color: var(--wp-warn); }
.wp-ai-saved--bad { color: var(--wp-danger); }
.wp-ai-saved--dim { color: var(--wp-text-dim); }
.wp-ai-saved__note { margin: 0; color: var(--wp-text-dim); overflow-wrap: anywhere; }
.wp-ai-saved__lines { margin: 0; padding-left: 18px; list-style: disc; overflow-wrap: anywhere; }
.wp-ai-saved__seeds { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; margin: 0; }
.wp-ai-saved__seeds dt { color: var(--wp-text-dim); font-variant-numeric: tabular-nums; }
.wp-ai-saved__seeds dd { display: flex; flex-direction: column; margin: 0; overflow-wrap: anywhere; }
.wp-ai-saved__was { color: var(--wp-text-dim); }
.wp-ai-saved__seeds .pi { font-size: 10px; color: var(--wp-text-dim); }
</style>

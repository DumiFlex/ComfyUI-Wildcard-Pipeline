<script setup lang="ts">
/**
 * FoldCard: a Card that folds to one line saying what is inside, for the
 * parts at the top of an editor you rarely change (Identity, tag groups).
 * `#summary` is that line. The body stays built while folded unless `lazy`,
 * so its fields keep their state.
 */
import { nextTick, ref, useId } from "vue";
import Button from "@/kit/Button.vue";
import Card from "@/kit/Card.vue";

defineProps<{
  title: string;
  /** What the folded line's button says, e.g. "Edit details". */
  editLabel: string;
  /** `data-test` of the button that folds and unfolds. */
  toggleTest: string;
  lazy?: boolean;
}>();

const open = defineModel<boolean>("open", { required: true });
const bodyId = `fold-card-${useId()}`;
const root = ref<HTMLElement | null>(null);

/** The button moves between the header and the line: focus goes with it. */
async function toggle(): Promise<void> {
  open.value = !open.value;
  await nextTick();
  root.value?.querySelector<HTMLElement>("[data-fold-toggle]")?.focus({ preventScroll: true });
}
</script>

<template>
  <div ref="root" class="wp-fold-card" :data-open="open">
    <Card :title="open ? title : undefined">
      <template v-if="open" #actions>
        <slot name="hint" />
        <slot name="actions" />
        <Button
          variant="ghost"
          size="sm"
          icon="pi-chevron-up"
          data-fold-toggle
          :data-test="toggleTest"
          aria-expanded="true"
          :aria-controls="bodyId"
          :aria-label="`Fold ${title}`"
          @click="toggle"
        >Fold</Button>
      </template>
      <div v-if="!open" class="wp-fold-card__line wp-enter-fade">
        <div class="wp-fold-card__sum"><slot name="summary" /></div>
        <slot name="actions" />
        <Button
          variant="secondary"
          size="sm"
          data-fold-toggle
          :data-test="toggleTest"
          aria-expanded="false"
          :aria-controls="bodyId"
          @click="toggle"
        >{{ editLabel }}</Button>
      </div>
      <div v-show="open" :id="bodyId"><slot v-if="open || !lazy" /></div>
    </Card>
  </div>
</template>

<style scoped>
.wp-fold-card[data-open="false"] :deep(.wp-card__body) { padding-block: var(--wp-space-4); }
.wp-fold-card__line { display: flex; align-items: center; gap: var(--wp-space-4); min-width: 0; }
.wp-fold-card__sum {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--wp-space-2) var(--wp-space-3);
  min-width: 0;
}
</style>

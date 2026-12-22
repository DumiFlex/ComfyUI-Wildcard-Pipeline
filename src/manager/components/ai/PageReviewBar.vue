<script setup lang="ts">
/**
 * PageReviewBar — over the option list while a change card waits for the
 * open item: what the assistant proposes, Skip all / Keep all, and the
 * changes that aren't options (the description, tags, groups), each with
 * its own Keep and Skip. The options themselves are tinted rows in the list.
 */
import { computed } from "vue";
import Button from "@/kit/Button.vue";
import type { PageField, PageRow } from "../../utils/page-review";

const props = defineProps<{ rows: PageRow[]; fields: PageField[]; count: number; jump?: boolean }>();
const emit = defineEmits<{ "keep-all": []; "skip-all": []; keep: [key: string]; skip: [key: string]; jump: [] }>();

const many = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;

/** "3 new options and 2 more changes", in the fewest words. */
const what = computed(() => {
  const by = (c: string): number => props.rows.filter((r) => r.diff.change === c).length;
  const parts = [
    by("added") ? many(by("added"), "new option") : "",
    by("changed") ? many(by("changed"), "changed option") : "",
    by("removed") ? `${by("removed")} to remove` : "",
    props.fields.length ? (props.rows.length ? many(props.fields.length, "other change") : many(props.fields.length, "change")) : "",
  ].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0] ?? "";
});
</script>

<template>
  <section class="wp-page-review" aria-label="Changes from the assistant" data-test="page-review">
    <div class="wp-page-review__head">
      <i class="pi pi-microchip-ai" aria-hidden="true" />
      <p class="wp-page-review__what" role="status">
        <b>The assistant proposes {{ what }}</b>
        <span>Not in the item yet</span>
      </p>
      <Button v-if="jump" variant="link" size="sm" data-test="page-review-jump" @click="emit('jump')">Show</Button>
      <Button variant="ghost" size="sm" data-test="page-review-skip-all" @click="emit('skip-all')">
        {{ count > 1 ? "Skip all" : "Skip" }}
      </Button>
      <Button
        variant="primary" size="sm" icon="pi-check" data-test="page-review-keep-all"
        hint="Puts it in the editor. Save stores it." @click="emit('keep-all')"
      >{{ count > 1 ? `Keep all ${count}` : "Keep" }}</Button>
    </div>
    <ul v-if="fields.length" class="wp-page-review__fields">
      <li v-for="f in fields" :key="f.key" :data-test="`page-review-field-${f.key}`">
        <span class="wp-page-review__label">{{ f.label }}</span>
        <span class="wp-page-review__text">{{ f.text }}</span>
        <Button size="sm" variant="ghost" icon="pi-check" class="wp-page-review__keep" :aria-label="`Keep the ${f.label.toLowerCase()}`" @click="emit('keep', `field:${f.key}`)" />
        <Button size="sm" variant="ghost" icon="pi-times" :aria-label="`Skip the ${f.label.toLowerCase()}`" @click="emit('skip', `field:${f.key}`)" />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.wp-page-review {
  padding: var(--wp-space-4) var(--wp-space-5);
  background: color-mix(in oklab, var(--wp-accent-500) 12%, var(--wp-bg-2));
  border-bottom: 1px solid var(--wp-border);
}
.wp-page-review__head { display: flex; align-items: center; flex-wrap: wrap; gap: var(--wp-space-3); }
.wp-page-review__head > .pi { color: var(--wp-accent-text); }
.wp-page-review__what { flex: 1; min-width: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 2px var(--wp-space-4); }
.wp-page-review__what > span { color: var(--wp-text-muted); }
.wp-page-review__fields { list-style: none; margin: var(--wp-space-3) 0 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.wp-page-review__fields > li { display: flex; align-items: center; gap: var(--wp-space-3); padding: 2px 6px; border-radius: min(4px, var(--wp-radius-cap, 999px)); background: color-mix(in oklab, var(--wp-success) 9%, transparent); }
.wp-page-review__label { flex: none; min-width: 84px; color: var(--wp-text-muted); }
.wp-page-review__text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.wp-page-review__keep { color: var(--wp-success); }
</style>

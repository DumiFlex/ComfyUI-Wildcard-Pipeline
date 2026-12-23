<script setup lang="ts">
/**
 * AiWorkflowCard — what the assistant read of the open workflow, so the
 * user sees what was handed over: one line, and the WP nodes when opened.
 */
import { computed } from "vue";
import Disclosure from "@/kit/Disclosure.vue";
import type { AiWorkflowCard } from "../../api/types";

const props = defineProps<{ card: AiWorkflowCard }>();

const plural = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
const label = computed(() => `Read your open workflow: ${plural(props.card.nodes.length, "WP node")}`);
const left = computed(() => {
  const n = props.card.left_out;
  return n ? `${plural(n, "other node")} stayed on the canvas and ${n === 1 ? "was" : "were"} not read.` : "";
});
</script>

<template>
  <Disclosure :label="label" size="sm" boxed lazy class="wp-ai-wf" data-test="ai-workflow-card">
    <ul class="wp-ai-wf__nodes">
      <li v-for="n in card.nodes" :key="n.id" data-test="ai-workflow-node">
        <span class="wp-ai-wf__id">#{{ n.id }}</span> {{ n.name }}<span v-if="n.rows" class="wp-ai-wf__dim"> · {{ plural(n.rows, "row") }}</span>
      </li>
    </ul>
    <p v-if="left" class="wp-ai-wf__left wp-ai-wf__dim">{{ left }}</p>
  </Disclosure>
</template>

<style scoped>
.wp-ai-wf { font-size: 12px; }
.wp-ai-wf__nodes { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; overflow-wrap: anywhere; }
.wp-ai-wf__id { color: var(--wp-text-dim); font-variant-numeric: tabular-nums; }
.wp-ai-wf__dim { color: var(--wp-text-dim); }
.wp-ai-wf__left { margin: 6px 0 0; }
</style>

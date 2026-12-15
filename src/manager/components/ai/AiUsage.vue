<script setup lang="ts">
/**
 * AiUsage: the kit UsageCard in a popover, opened from an answer's token
 * count (`variant="count"`: that answer's tokens, time and the context it
 * left) or from the composer's context ring (`variant="ring"`: the chat's
 * context now, with Summarise now once it is filling up).
 */
import { computed, ref } from "vue";
import Button from "@/kit/Button.vue";
import Popover from "@/kit/Popover.vue";
import ProgressBar from "@/kit/ProgressBar.vue";
import UsageCard from "@/kit/UsageCard.vue";
import type { AiChatContext, AiChatSpent } from "../../api/types";
import { spentLabel, tokensShort, usageCard } from "../../utils/chat-took";

const props = withDefaults(defineProps<{
  variant?: "count" | "ring";
  spent?: AiChatSpent | undefined;
  elapsedMs?: number | undefined;
  context?: AiChatContext | null | undefined;
  /** Ring: the context is nearly full (warn colour). */
  high?: boolean;
  /** Ring: offer Summarise now. */
  offer?: boolean;
  compacting?: boolean;
}>(), { variant: "count", high: false, offer: false, compacting: false });

const emit = defineEmits<{ (e: "compact"): void }>();

const open = ref(false);
const card = computed(() => usageCard(props.spent, props.elapsedMs, props.context));
const pct = computed(() => {
  const c = props.context;
  return c && c.window > 0 ? Math.min(100, (c.used / c.window) * 100) : 0;
});
const label = computed(() => props.variant === "ring"
  ? `${props.context?.estimated ? "~" : ""}${tokensShort(props.context?.used ?? 0)}`
  : spentLabel(props.spent));
const aria = computed(() => props.variant === "ring"
  ? `Context: ${Math.round(pct.value)}% used. Show what fills it`
  : `${label.value} tokens used. Show the details`);
</script>

<template>
  <Popover v-model:open="open" :label="variant === 'ring' ? 'Context' : 'Token usage'" :placement="variant === 'ring' ? 'top-start' : 'bottom-start'" class="wp-ai-usage__panel">
    <template #trigger="{ props: t }">
      <Button
        v-bind="t"
        variant="ghost"
        size="sm"
        class="wp-ai-usage__trigger"
        :data-variant="variant"
        :data-high="high || undefined"
        :aria-label="aria"
        :data-test="variant === 'ring' ? 'ai-chat-meter' : 'ai-chat-usage'"
      >
        <ProgressBar v-if="variant === 'ring'" variant="ring" size="sm" :value="pct" :tone="high ? 'warn' : 'accent'" label="Context used" />
        <i v-else class="pi pi-database" aria-hidden="true" />
        {{ label }}
      </Button>
    </template>
    <div class="wp-ai-usage" data-test="ai-usage-card">
      <UsageCard
        :context="card.context"
        :tokens="variant === 'ring' ? null : card.tokens"
        :time="variant === 'ring' ? null : card.time"
      />
      <p v-if="variant === 'ring' && context?.compactions" class="wp-ai-usage__note">
        Older messages summarised {{ context.compactions === 1 ? "once" : `${context.compactions} times` }}.
      </p>
      <Button
        v-if="variant === 'ring' && offer"
        variant="secondary"
        size="sm"
        block
        :disabled="compacting"
        data-test="ai-chat-compact"
        @click="emit('compact')"
      >{{ compacting ? "Summarising…" : "Summarise older messages now" }}</Button>
    </div>
  </Popover>
</template>

<style scoped>
.wp-ai-usage__trigger { gap: 5px; font-size: 11px; color: var(--wp-text-dim); }
.wp-ai-usage__trigger :deep(.wp-btn__label) { display: inline-flex; align-items: center; gap: 5px; }
.wp-ai-usage__trigger[data-high] { color: var(--wp-warn); }
.wp-ai-usage { display: flex; flex-direction: column; gap: 10px; width: min(300px, 80vw); padding: 12px; box-sizing: border-box; }
.wp-ai-usage__note { margin: 0; font-size: 11px; color: var(--wp-text-dim); }
</style>

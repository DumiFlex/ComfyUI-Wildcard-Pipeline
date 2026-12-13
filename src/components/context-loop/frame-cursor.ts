import { computed, ref, watch, type ComputedRef } from "vue";

// Module-scoped reactive singleton: the Context Loop's Edit frame, shared
// across every node's Vue app on the page. Each node mounts its own app, so
// provide/inject can't span them — a shared module import is the cross-app
// channel (same pattern as context/drag-store.ts). `null` = base (no frame).
// Session-only — never serialized into the workflow.
export const currentFrame = ref<number | null>(null);

/** Pick the Loop's Edit frame: every node shows it (each node's own pick is
 *  dropped). Only the Context Loop's own frame picker calls this. */
export function setFrame(frame: number | null): void {
  currentFrame.value = frame;
}

export interface NodeFrame {
  /** The frame this node shows: its own pick, else the Loop's Edit frame. */
  frame: ComputedRef<number | null>;
  /** Show frame `k` (null: Base) on this node only. */
  pick: (k: number | null) => void;
  /** True while the node shows a frame of its own pick. */
  own: ComputedRef<boolean>;
}

/**
 * One node's frame view (call inside a component or widget setup). It
 * follows the Loop's Edit frame; the node's own frame bar picks a frame for
 * that node alone, until the Loop's Edit frame is picked again, which every
 * node follows.
 */
export function useNodeFrame(): NodeFrame {
  const mine = ref<{ k: number | null } | null>(null);
  watch(currentFrame, () => {
    mine.value = null;
  });
  return {
    frame: computed(() => (mine.value ? mine.value.k : currentFrame.value)),
    pick: (k) => {
      mine.value = k === currentFrame.value ? null : { k };
    },
    own: computed(() => mine.value !== null),
  };
}

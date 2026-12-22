/**
 * One WP Prompt Assembler's frame view, shared by its widgets: the prompt
 * and negative editors (`templateEditor.ts`) and the preview (`assembler.ts`,
 * whose host stores the `wp_frames` value). Each widget mounts its own Vue
 * app, so they meet here, keyed by the node.
 *
 * Inside a Context Loop the node shows one frame (`shown`, null = Base): the
 * Loop's Edit frame, or its own pick from the frame bar or the preview's
 * arrows. The editors show and edit that frame's own text, if it has one.
 */
import { computed, effectScope, ref, type ComputedRef, type Ref } from "vue";
import { useNodeFrame, type NodeFrame } from "../components/context-loop/frame-cursor";
import { frameIndex } from "../extension/frame-values";
import {
  frameTextAt,
  withFrameText,
  withoutFrameText,
  type AssemblerFrames,
  type FrameTextKey,
} from "../extension/assembler-frames";

export interface AssemblerFrameState {
  /** The node's own frame pick (follows the Loop's Edit frame). */
  view: NodeFrame;
  /** Frames the Loop upstream runs (1 without one). */
  count: Ref<number>;
  /** The frame shown, `null` for Base. */
  shown: ComputedRef<number | null>;
  /** Each frame's own texts (the `wp_frames` value). */
  frames: Ref<AssemblerFrames>;
  /** The Format switch: the prompt is a JSON template. */
  json: Ref<boolean>;
  /** Store new frames (the preview's host writes the widget value). */
  store: (next: AssemblerFrames) => void;
}

const states = new WeakMap<object, AssemblerFrameState>();

function build(): AssemblerFrameState {
  const view = useNodeFrame();
  const count = ref(1);
  const frames = ref<AssemblerFrames>({});
  const json = ref(false);
  return {
    json,
    view,
    count,
    shown: computed(() => frameIndex(view.frame.value, count.value)),
    frames,
    store: (next) => {
      frames.value = next;
    },
  };
}

/** The node's frame state, made on first use (lives as long as the node). */
export function assemblerFrameState(node: object): AssemblerFrameState {
  const hit = states.get(node);
  if (hit) return hit;
  const made = effectScope(true).run(build) ?? build();
  states.set(node, made);
  return made;
}

/** The `key` text the shown frame uses (`base` on Base or a frame without one). */
export function shownText(state: AssemblerFrameState, key: FrameTextKey, base: string): string {
  return frameTextAt(state.frames.value, state.shown.value, key, base);
}

/**
 * An edit of the `key` text while the node shows a frame: stored as that
 * frame's own text (back to Base's text drops it). Returns false on Base,
 * where the caller writes the node's own text.
 */
export function editShownText(state: AssemblerFrameState, key: FrameTextKey, text: string, base: string): boolean {
  const k = state.shown.value;
  if (k === null) return false;
  state.store(withFrameText(state.frames.value, k, key, text, base));
  return true;
}

/** Put the shown frame's `key` text (both when omitted) back on Base. */
export function revertShownText(state: AssemblerFrameState, key?: FrameTextKey): void {
  const k = state.shown.value;
  if (k === null) return;
  state.store(withoutFrameText(state.frames.value, k, key));
}

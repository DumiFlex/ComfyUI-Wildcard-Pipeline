/**
 * The assembler's `template` input, rendered by our own editor.
 *
 * This is NOT a new widget. It is the same `template` widget the node has
 * always had — same name, same position in `widgets_values`, same plain
 * string value — with a different renderer. `wp_nodes/assembler_node.py`
 * tags the input spec with `widgetType: "WP_TEMPLATE_EDITOR"`, which is the
 * key the frontend uses to pick a widget constructor; the socket type stays
 * `STRING`. So a workflow saved before this change loads its template back
 * without a migration, and a STRING link into the input keeps working.
 *
 * Two things earn the extra file rather than folding into `assembler.ts`:
 *
 *   1. The link input. ComfyUI adds an input socket for a custom widget only
 *      when the widget the factory returns has no `socketless` flag, which
 *      is why this is the one place that passes `socketed: true`. The helper
 *      widget must stay socketless — it is an editor, not a value.
 *   2. `getCustomWidgets` factories must return synchronously, so the module
 *      is preloaded by `main.ts` (through `boot.ts`) like every other widget
 *      glue file. The editor itself stays lazy, as every other widget's SFC
 *      does, so a canvas with no assembler never downloads it.
 *
 * Send-to-negative: the node's `negative_template` input carries the same
 * `widgetType`, so `create` runs for it too and picks its variant from
 * `inputName` (see {@link editorVariant}). The negative box is collapsible,
 * offers the reserved `$negatives` slot, and keeps its socket like the prompt
 * template does.
 */
import { computed, defineAsyncComponent, h, nextTick, ref, watch, type Component } from "vue";
import { app } from "#comfyui/app";
import { createDomWidgetHost, type MountTargetNode } from "./_shared";
import { attachFieldSockets, type FieldSocketNode } from "../extension/field-sockets";
import { attachThemeDetector } from "../extension/theme-detector";
import { keepEditorWhenLinked } from "./linked-editor";
import { templateInsertAtCaret } from "../extension/_stashes";
import {
  collectUpstreamProducers,
  collectUpstreamRenderableVariables,
  collectLoopFrames,
  findRootGraph,
  type LiteGraphLike,
  type LiteNodeLike,
  type VarProducer,
} from "../extension/graph";
import { reactiveFromGraph, stringArrayEqual } from "../extension/reactive";
import { NEGATIVES_VAR } from "../extension/assembler-vars";
import {
  registerPromotedHost,
  type PromotedHostContext,
  type PromotedHostWidget,
  type PromotedValue,
} from "../extension/subgraph-promote";
import { frameSentence } from "../components/assembler/loop-frames";
import { inputLinkId } from "../extension/slot-links";
import { assemblerFrameState, editShownText, revertShownText, shownText } from "./assembler-frame-state";
import { assemblerFrameMarks, framesOverWire, ownTextsAt, type FrameTextKey } from "../extension/assembler-frames";
import { frameList } from "../extension/frame-values";

type EditorNode = LiteNodeLike & MountTargetNode;

const RichTextInput = defineAsyncComponent(() => import("../manager/components/RichTextInput.vue"));
const NegativeTemplateBox = defineAsyncComponent(() => import("../components/assembler/NegativeTemplateBox.vue"));
const EmptyState = defineAsyncComponent(() => import("@/kit/EmptyState.vue"));
const AssemblerFrameBar = defineAsyncComponent(() => import("../components/assembler/AssemblerFrameBar.vue"));

const PLACEHOLDER = "A $style portrait of $subject";

/** The frame bar above the prompt editor; the editor keeps the rest. */
const FRAMED_STYLE = { display: "flex", flexDirection: "column", gap: "6px", height: "100%", minHeight: "0" } as const;
const FRAMED_EDITOR_STYLE = { flex: "1 1 auto", minHeight: "0", display: "flex", flexDirection: "column" } as const;

/** The Assembler input that holds the negative template. */
export const NEGATIVE_TEMPLATE_INPUT = "negative_template";
/** `node.properties` key persisting the negative box's open/closed state. */
export const NEGATIVE_COLLAPSED_PROP = "wp_negative_collapsed";
/** Set while the node was made taller for the frame bar, so a reload of a
 *  workflow saved with the bar showing doesn't add the room twice. */
export const FRAME_BAR_ROOM_PROP = "wp_frame_bar_room";
/** The frame bar's height plus the gap under it. */
const FRAME_BAR_ROOM = 30;
/** The prompt editor's floor without the frame bar. */
const PROMPT_MIN_H = 96;

/** Heights of the negative box (px, on the LiteGraph 10px grid). They match
 *  the fixed heights in `NegativeTemplateBox.vue`. */
const NEG_BOX_COLLAPSED_H = 30;
const NEG_BOX_OPEN_H = 100;

export interface EditorVariant {
  negative: boolean;
  ariaLabel: string;
  placeholder: string;
  /** Names offered on top of the upstream ones (never flagged unknown). */
  reservedVars: string[];
}

/** Which editor an input gets. Anything but `negative_template` is the
 *  prompt template, so a renamed or future input degrades to the known one. */
export function editorVariant(inputName: string): EditorVariant {
  if (inputName === NEGATIVE_TEMPLATE_INPUT) {
    return {
      negative: true,
      ariaLabel: "Negative template",
      placeholder: "$negatives",
      reservedVars: [NEGATIVES_VAR],
    };
  }
  return { negative: false, ariaLabel: "Prompt template", placeholder: PLACEHOLDER, reservedVars: [] };
}

/** Whether the negative box starts collapsed: the saved choice when there is
 *  one, else collapsed exactly when the box is empty. */
export function initialNegativeCollapsed(
  properties: Record<string, unknown> | undefined,
  value: string,
): boolean {
  const saved = properties?.[NEGATIVE_COLLAPSED_PROP];
  if (typeof saved === "boolean") return saved;
  return !value.trim();
}

/** Hover card for `$negatives`: it is filled by this Assembler, not written
 *  by anything upstream. */
function reservedProducer(node: EditorNode): VarProducer {
  return {
    kind: "negatives",
    nodeId: String((node as { id?: unknown }).id ?? ""),
    nodeLabel: "this Assembler",
    moduleName: "negatives of the variables the prompt uses",
    shadowed: 0,
  };
}

export function create(node: EditorNode, inputName: string) {
  const editorHost = buildEditor(node, node, inputName, null);
  // Wired to a subgraph input, the same editor shows on the subgraph node
  // (see extension/subgraph-promote.ts).
  registerPromotedHost(editorHost.widget, (ctx) => createPromoted(node, inputName, ctx));
  return editorHost;
}

/** The editor on a subgraph node whose input feeds this Assembler's
 *  `inputName`. It edits the subgraph node's value (what the inner node runs
 *  with) and offers the inner Assembler's upstream `$vars`. */
export function createPromoted(
  inner: EditorNode,
  inputName: string,
  ctx: PromotedHostContext,
): PromotedHostWidget {
  const host = buildEditor(ctx.subgraphNode as unknown as EditorNode, inner, ctx.inputName, ctx.value, inputName);
  const widget = host.widget as typeof host.widget & PromotedHostWidget;
  // ComfyUI calls `onRemove` when the input stops being promoted (or is
  // re-bound); the node itself stays, so tear the editor down with it.
  const original = widget.onRemove;
  widget.onRemove = function (this: unknown, ...args: unknown[]): unknown {
    try {
      return original?.apply(this, args);
    } finally {
      host.unmount();
    }
  };
  return widget;
}

/**
 * Build the editor.
 *
 * `node` carries the widget; `inner` is the Assembler it edits for, whose
 * upstream the `$` suggestions come from. They are the same node except on a
 * subgraph node, where `promoted` is the value ComfyUI keeps for it and
 * `variantOf` the inner input's name (the outer one may be renamed).
 */
function buildEditor(
  node: EditorNode,
  inner: EditorNode,
  inputName: string,
  promoted: PromotedValue | null,
  variantOf: string = inputName,
) {
  // Mirrors ComfyUI's stored value into something Vue tracks. `host.setValue`
  // alone is not enough: it writes the plain `state` string the widget
  // serializes from, and nothing would re-render.
  const model = ref("");

  const editorRef = ref<{ insertTextAtCaret?: (t: string) => void } | null>(null);
  const variant = editorVariant(variantOf);
  const nodeProps = (): Record<string, unknown> => {
    const n = node as { properties?: Record<string, unknown> };
    if (!n.properties) n.properties = {};
    return n.properties;
  };
  // Set once the stored value is known (below), before the first render.
  const collapsed = ref(false);
  // Inside a Context Loop the editors show and edit the frame the node shows
  // (`assembler-frame-state.ts`); a subgraph node's copy edits Base only.
  const frames = promoted ? null : assemblerFrameState(inner);
  const textKey: FrameTextKey = variant.negative ? "negative" : "template";
  /** What the editor shows: the shown frame's own text, else the node's. */
  const shown = (): string => (frames ? shownText(frames, textKey, model.value) : model.value);
  /** An edit: into the shown frame, or (on Base) the node's own text. */
  function write(v: string): void {
    if (frames && editShownText(frames, textKey, v, model.value)) return;
    model.value = v;
    editorHost.setValue(v);
    promoted?.set(v);
  }

  const wrapper: Component = {
    setup() {
      // `app.graph` is the SUBGRAPH when the user is inside one, so climb
      // from the node's own graph — same rationale as `widgets/context.ts`.
      const rootGraph = (): LiteGraphLike | null => {
        const start =
          (inner as unknown as { graph?: LiteGraphLike }).graph
          ?? (app.graph as unknown as LiteGraphLike);
        return findRootGraph(start);
      };

      // `$` suggestions are the upstream names that will actually SUBSTITUTE
      // here. Deliberately not the full upstream set: WP_PromptAssembler runs
      // `strip_internals` before resolving, so a `$var` naming a variable the
      // user flagged internal renders as nothing. Offering `$iteration` and
      // the `*_bool` toggles — which is what the unfiltered list did, and they
      // outnumbered the real ones — is offering tokens guaranteed to be no-ops.
      // They still travel the socket for Combine / Derivation to read; it is
      // the PROMPT surface specifically that must not suggest them.
      const varNames = reactiveFromGraph<string[]>(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const g = rootGraph();
          return g ? collectUpstreamRenderableVariables(g, inner) : [];
        },
        stringArrayEqual,
        { gated: true },
      );

      // Names a WP Context Loop upstream sets on some frames only: not
      // missing, so they get a calm underline and say which frames.
      const frameNotes = reactiveFromGraph<Record<string, string>>(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const g = rootGraph();
          const loop = g ? collectLoopFrames(g, inner) : null;
          const out: Record<string, string> = {};
          if (!loop) return out;
          for (const [name, frames] of Object.entries(loop.partial)) {
            out[name] = frameSentence(name, frames, loop.count);
          }
          return out;
        },
        (a, b) => JSON.stringify(a) === JSON.stringify(b),
        { gated: true },
      );

      // A link into the `template` input overrides whatever is typed here at
      // runtime, so the editor gives way to a "from the input" note (the
      // negative box shows the same in its own body).
      //
      // Derived from the link itself rather than from the widget's
      // `computedDisabled`, which is pinned (see linked-editor.ts).
      const linkDriven = reactiveFromGraph<boolean>(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => {
          const inputs = (node as unknown as { inputs?: { name: string; link?: number | null }[] }).inputs;
          const slot = inputs?.find((i) => i.name === inputName);
          return inputLinkId(slot) != null;
        },
        Object.is,
      );

      // Attribution for the `$var` hover card ("written by <module> on
      // <node>"). Recomputed from the name list rather than polled on its
      // own: the two always change together, and a second gated snapshot
      // would only add graph walks.
      const varProducers = computed(() => {
        void varNames.value;
        const g = rootGraph();
        const map = g
          ? new Map(Object.entries(collectUpstreamProducers(g, inner)))
          : new Map<string, VarProducer>();
        for (const name of variant.reservedVars) map.set(name, reservedProducer(inner));
        return map;
      });
      // Reserved names lead the list and are never "unknown".
      const suggestions = computed(() =>
        variant.reservedVars.length
          ? [...variant.reservedVars, ...varNames.value.filter((v) => !variant.reservedVars.includes(v))]
          : varNames.value,
      );

      // A frame's own text beats the wire on that frame (engine
      // `assembler_frames.at_frame`): show that frame's editor, and name
      // the frames that do so on the "from the input" note.
      const wireWins = (): boolean => {
        if (!linkDriven.value) return false;
        if (!frames || frames.shown.value === null) return true;
        return !ownTextsAt(frames.frames.value, frames.shown.value).includes(textKey);
      };
      const overWire = (): string => {
        if (!frames || frames.count.value <= 1) return "";
        const on = framesOverWire(frames.frames.value, frames.count.value, textKey);
        if (!on.length) return "";
        return ` Frame${on.length === 1 ? "" : "s"} ${frameList(on)} use${on.length === 1 ? "s" : ""} ${on.length === 1 ? "its" : "their"} own text instead.`;
      };

      if (variant.negative) {
        return () =>
          h(NegativeTemplateBox, {
            modelValue: shown(),
            collapsed: collapsed.value,
            linked: wireWins(),
            overWire: overWire(),
            varSuggestions: suggestions.value,
            varProducers: varProducers.value,
            frameNotes: frameNotes.value,
            "onUpdate:modelValue": (v: string) => write(v),
            onToggle: () => toggleCollapsed(),
          });
      }

      // Linked: the wired text wins at run time, so show where it comes from
      // instead of a greyed copy of text that no longer counts.
      const editor = () => wireWins()
        ? h(EmptyState, {
          icon: "link",
          headline: `From the ${inputName} input`,
          body: `The wired text is the template; its $variables still fill in. Disconnect it to type here.${overWire()}`,
          size: "inline",
          "data-test": "template-linked",
        })
        : h(RichTextInput, {
          ref: editorRef,
          modelValue: shown(),
          // The engine resolves `$var` reads here and nothing else: no
          // `@{uuid}` refs (the assembler has no catalog to resolve them
          // against) and no wildcard syntax. Booru tag suggestions ride
          // along on every surface that takes free prompt text.
          surface: "assembler",
          multiline: true,
          rows: 5,
          fill: true,
          placeholder: PLACEHOLDER,
          varSuggestions: varNames.value,
          varProducers: varProducers.value,
          frameNotes: frameNotes.value,
          // We walked a graph, so an unattributed `$var` means "nothing
          // upstream writes this" — actionable — rather than "this host
          // cannot know", which is the SPA's situation.
          graphAware: true,
          ariaLabel: variant.ariaLabel,
          "onUpdate:modelValue": (v: string) => write(v),
        });
      // Inside a Loop of more than one frame, the frame bar sits on top: it
      // picks the frame the editors and the preview show.
      return () => {
        const st = frames;
        if (!st || st.count.value <= 1) return editor();
        return h("div", { class: "wp-asm-framed", style: FRAMED_STYLE }, [
          h(AssemblerFrameBar, {
            count: st.count.value,
            frame: st.shown.value,
            marks: assemblerFrameMarks(st.frames.value, st.count.value),
            own: ownTextsAt(st.frames.value, st.shown.value),
            onSelect: (k: number | null) => st.view.pick(k),
            onRevert: (key: FrameTextKey) => revertShownText(st, key),
          }),
          h("div", { class: "wp-asm-framed__editor", style: FRAMED_EDITOR_STYLE }, [editor()]),
        ]);
      };
    },
  };

  /** Open/close the negative box and move the node's height by exactly the
   *  box's change, so a node the user sized keeps its prompt editor size. */
  function toggleCollapsed(): void {
    const next = !collapsed.value;
    collapsed.value = next;
    nodeProps()[NEGATIVE_COLLAPSED_PROP] = next;
    const delta = next ? NEG_BOX_COLLAPSED_H - NEG_BOX_OPEN_H : NEG_BOX_OPEN_H - NEG_BOX_COLLAPSED_H;
    resizeBy(delta);
  }

  /** Move the node's height by `delta`, after the DOM settles AND the host's
   *  ResizeObserver has re-measured (it updates the minimum the node's
   *  computeSize reports). */
  function resizeBy(delta: number): void {
    const sized = node as unknown as {
      size?: number[];
      computeSize?: () => number[];
      setSize?: (s: number[]) => void;
      setDirtyCanvas?: (a: boolean, b: boolean) => void;
    };
    const startH = sized.size?.[1];
    void nextTick(() => {
      setTimeout(() => {
        if (startH == null || !sized.size || !sized.setSize) return;
        const min = sized.computeSize?.()?.[1] ?? 0;
        sized.setSize([sized.size[0], Math.max(min, startH + delta)]);
        sized.setDirtyCanvas?.(true, true);
      }, 50);
    });
  }

  /** ComfyUI set the widget's value (load, undo). On a subgraph node the
   *  value lives in ComfyUI's store, so pass it on there too. */
  function restored(v: string): void {
    model.value = v;
    if (promoted && promoted.get() !== v) promoted.set(v);
  }

  const editorHost = variant.negative
    ? createDomWidgetHost(node, inputName, wrapper, {
        // Keeps its socket like the prompt template: a STRING link can drive
        // the negative too.
        socketed: true,
        minHeight: NEG_BOX_COLLAPSED_H,
        minWidth: 300,
        // Content-sized (the box's height is fixed per state) and capped at
        // that size, so spare node height flows to the prompt editor.
        fitContent: true,
        initialValue: promoted?.get(),
        onValueRestored: (v: string) => restored(v),
      })
    : createDomWidgetHost(node, inputName, wrapper, {
    // The one widget on the node that keeps its socket — see the file
    // header. Without this the template input could no longer be driven
    // by another node's STRING output.
    socketed: true,
    minHeight: PROMPT_MIN_H,
    minWidth: 300,
    /* The NODE's corner is the only resize control.
     *
     * There used to be a second one — a drag grip inside the editor — and two
     * authorities over one box is what produced both reported failures: a drag
     * that never ended and stayed glued to the cursor, and a node that fought
     * the editor over its height. Three rounds of arbitrating between them
     * (dropping `autoHeight`, gating grip-follow, re-arming the height cap)
     * each fixed a real defect and none fixed the symptom.
     *
     * `fillHost` removes the second authority instead: the node owns the
     * height, the editor fills whatever box it is given, and the text scrolls.
     * It also skips the content-size ResizeObserver entirely and takes our
     * subtree out of flow, so the template can no longer push the node taller —
     * the auto-scaling that made a deliberately-sized node spring back.
     *
     * `minHeight` is still the floor a node can be dragged down to: out-of-flow
     * content measures zero, so without a declared minimum the node collapses.
     */
    fillHost: true,
    initialValue: promoted?.get(),
    // Fired by ComfyUI's own value setter, i.e. workflow load and undo.
    onValueRestored: (v: string) => restored(v),
  });

  // The frame bar takes room from the prompt editor: grow the node by the
  // bar when it shows up and give it back when it goes, so the editor keeps
  // the size the user gave it.
  if (!variant.negative && frames) {
    const st = frames;
    editorHost.scope.run(() => {
      watch(() => st.count.value > 1, (bar) => {
        editorHost.setMinHeight(PROMPT_MIN_H + (bar ? FRAME_BAR_ROOM : 0));
        const props = nodeProps();
        const had = props[FRAME_BAR_ROOM_PROP] === true;
        if (bar === had) return;
        if (bar) props[FRAME_BAR_ROOM_PROP] = true;
        else delete props[FRAME_BAR_ROOM_PROP];
        resizeBy(bar ? FRAME_BAR_ROOM : -FRAME_BAR_ROOM);
      }, { immediate: true });
    });
  }

  // A link into this input must not hide the editor (see linked-editor.ts).
  keepEditorWhenLinked(editorHost.widget);

  model.value = editorHost.getValue();
  collapsed.value = initialNegativeCollapsed(
    (node as { properties?: Record<string, unknown> }).properties,
    model.value,
  );
  editorHost.onCleanup(attachThemeDetector(editorHost.widget.element, app));
  if (promoted) {
    // ComfyUI changes a promoted value in its store without going through
    // the widget (undo, a reload that keeps the node): follow it.
    editorHost.scope.run(() => {
      const live = reactiveFromGraph<string>(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => promoted.get(),
        Object.is,
      );
      watch(live, (v) => {
        if (v === model.value) return;
        model.value = v;
        editorHost.setValue(v);
      });
    });
    return editorHost;
  }
  // The input's dot sits level with the editor, the same as every other WP
  // input that feeds a field. The negative box marks its own parts: the box
  // when open, the folded line when not.
  if (!variant.negative) editorHost.element.dataset.wpSocket = inputName;
  editorHost.onCleanup(attachFieldSockets(node as FieldSocketNode, editorHost.element, inputName, [inputName]));

  // Published for the assembler helper's chip strip, which is a different
  // widget and has no other way to insert at this editor's caret. The chips
  // insert into the PROMPT template only.
  if (!variant.negative) {
    templateInsertAtCaret.set(node, (token: string) => {
      editorRef.value?.insertTextAtCaret?.(token);
    });
  }

  // ComfyUI destructures `{widget, minHeight}` off whatever the factory
  // returns, so hand back the whole host — same contract every other WP
  // widget's `create` follows.
  return editorHost;
}

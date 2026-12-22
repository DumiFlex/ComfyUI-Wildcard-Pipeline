import { defineAsyncComponent, h, ref, watch, type Component } from "vue";
import { app } from "#comfyui/app";
import { createDomWidgetHost, type MountTargetNode } from "./_shared";
import { attachThemeDetector } from "../extension/theme-detector";
import {
  collectUpstreamKinds,
  collectLoopFrames,
  findRootGraph,
  type LiteGraphLike,
  type LiteNodeLike,
} from "../extension/graph";
import { reactiveFromGraph } from "../extension/reactive";
import { pushToast } from "../components/shared/toast-store";
import { templateInsertAtCaret } from "../extension/_stashes";
import { withSlot } from "../extension/assembler-vars";
import { assemblerFrameState, editShownText, shownText } from "./assembler-frame-state";
import { PREVIEW_SEED, useUpstreamPreview } from "./upstream-preview";
import { isJsonFormat, parseAssemblerFrames, serializeAssemblerFrames } from "../extension/assembler-frames";

const AssemblerHelper = defineAsyncComponent(() => import("../components/assembler/AssemblerHelper.vue"));
// Lazy chunks — only pulled when the user first opens a Save/Load modal,
// keeping them out of the assembler critical chunk (bundle-size gate).
const SaveTemplateModal = defineAsyncComponent(() => import("../components/assembler/SaveTemplateModal.vue"));
const LoadTemplateModal = defineAsyncComponent(() => import("../components/assembler/LoadTemplateModal.vue"));
const ConfirmModal = defineAsyncComponent(() => import("@/kit/ConfirmModal.vue"));

interface AssemblerNode extends LiteNodeLike, MountTargetNode {
  widgets?: { name: string; value: unknown }[];
}

/**
 * The `template` widget.
 *
 * Its `value` is the ONLY handle on the template string. It used to also
 * expose `inputEl`, a real `<textarea>` that these helpers spliced into, but
 * the node now renders `template` through our own editor
 * (`widgets/templateEditor.ts`) — and even for the stock multiline widget
 * that element became detached and unrendered when the frontend moved widget
 * values into a store. Writing it was a no-op that happened to sit next to
 * the `w.value` write that actually did the work.
 */
function templateWidget(node: AssemblerNode): { name: string; value: unknown } | undefined {
  return node.widgets?.find((x) => x.name === "template");
}

function templateOf(node: AssemblerNode): string {
  const w = templateWidget(node);
  return typeof w?.value === "string" ? w.value : "";
}

/** The `negative_template` widget (send-to-negative). Absent on a node
 *  built before the input existed. */
function negativeTemplateWidget(node: AssemblerNode): { name: string; value: unknown } | undefined {
  return node.widgets?.find((x) => x.name === "negative_template");
}

function negativeTemplateOf(node: AssemblerNode): string {
  const w = negativeTemplateWidget(node);
  return typeof w?.value === "string" ? w.value : "";
}

function writeNegativeTemplate(node: AssemblerNode, next: string) {
  const w = negativeTemplateWidget(node);
  if (w) w.value = next;
}

/**
 * Toolbar › Mark unused internal: flag every upstream variable neither box
 * reads as internal, keeping any another Assembler on the same context reads
 * (`extension/mark-unused.ts`). Toast with Undo.
 */
async function markUnused(node: AssemblerNode): Promise<void> {
  const start = (node as unknown as { graph?: LiteGraphLike }).graph
    ?? (app.graph as unknown as LiteGraphLike);
  const root = findRootGraph(start);
  const mu = await import("../extension/mark-unused");
  const plan = mu.planMarkUnused(root, node as unknown as LiteNodeLike);
  if (plan.wired) {
    pushToast("This Assembler's template comes from a wire, so it can't tell what the prompt uses.", { severity: "warning" });
    return;
  }
  if (!plan.marked.length) {
    pushToast(mu.summary(plan) || "Every variable here is in use.", { severity: "info", lifeMs: 8000 });
    return;
  }
  const changes = mu.applyMarkUnused(plan);
  pushToast(mu.summary(plan), {
    severity: "success",
    lifeMs: 12000,
    action: {
      label: "Undo",
      onSelect: () => {
        const skipped = mu.undoMarkUnused(changes);
        if (skipped) pushToast(`${skipped} node${skipped === 1 ? " was" : "s were"} edited since and left as they are.`, { severity: "warning" });
      },
    },
  });
}

/** `node.properties` key marking an Assembler whose negative box follows the
 *  opt-in rule (no `$negatives` = only the box's own text). Every new node
 *  gets it; a node loaded without it was saved under the old rule and gets
 *  `$negatives` added once (`withSlot`), so it prints the same negative. */
export const NEG_SLOT_PROP = "wp_negatives_opt_in";

/** Mark a freshly created Assembler: its default box already has the slot. */
export function markNegativeOptIn(node: AssemblerNode): void {
  const n = node as { properties?: Record<string, unknown> };
  if (!n.properties) n.properties = {};
  n.properties[NEG_SLOT_PROP] = true;
}

/** Start a NEW Assembler's negative box with `$negatives`. The box is our
 *  own DOM widget, which ComfyUI never fills from the input's default, so the
 *  node def's `default="$negatives"` alone left it empty. Runs from
 *  `onNodeCreated`, before a loaded workflow writes its saved value over it. */
export function prefillNegativeSlot(node: AssemblerNode): void {
  const w = negativeTemplateWidget(node);
  if (w && (w.value === "" || w.value == null)) w.value = withSlot("");
}

/** After a workflow load: an Assembler saved before negatives became opt-in
 *  (its saved properties lack the mark) gets `$negatives` added to its box. */
export function migrateNegativeOptIn(node: AssemblerNode, info: unknown): void {
  const saved = (info as { properties?: Record<string, unknown> } | null | undefined)?.properties;
  if (saved?.[NEG_SLOT_PROP] !== true) {
    const w = negativeTemplateWidget(node);
    if (w && (typeof w.value === "string" || w.value == null)) {
      w.value = withSlot(typeof w.value === "string" ? w.value : "");
    }
  }
  markNegativeOptIn(node);
}

/** Library identity of the template currently loaded into this
 *  assembler. Persisted on `node.properties` (workflow-serialized) so
 *  "Save" can offer to update the exact row the user loaded — the
 *  template-side analogue of the bundle push-to-library identity.
 *  Survives workflow reload; cleared by "Clear template". */
interface LoadedTemplateRef {
  id: string;
  name: string;
}

function loadedTemplateRef(node: AssemblerNode): LoadedTemplateRef | null {
  const props = (node as { properties?: Record<string, unknown> }).properties;
  const raw = props?.["wp_loaded_template"];
  if (raw && typeof raw === "object") {
    const r = raw as Record<string, unknown>;
    if (typeof r.id === "string" && typeof r.name === "string") {
      return { id: r.id, name: r.name };
    }
  }
  return null;
}

function setLoadedTemplateRef(node: AssemblerNode, ref: LoadedTemplateRef | null): void {
  const n = node as { properties?: Record<string, unknown> };
  if (!n.properties) n.properties = {};
  if (ref) n.properties["wp_loaded_template"] = { id: ref.id, name: ref.name };
  else delete n.properties["wp_loaded_template"];
}

/** Overwrite the whole template string. The widget's setter propagates to
 *  the editor, so nothing else has to be notified. */
function writeTemplate(node: AssemblerNode, next: string) {
  const w = templateWidget(node);
  if (w) w.value = next;
}

/** The input the preview widget stores each loop frame's own template and
 *  negative in (`wp_nodes/assembler_node.py`). */
export const FRAMES_INPUT = "wp_frames";

/** The preview, as the factory of the node's `wp_frames` input (it holds
 *  the frames' own texts). Returns the host ComfyUI destructures. */
export function create(node: AssemblerNode, inputName: string) {
  return mountHelper(node, inputName);
}

export function mountHelper(node: AssemblerNode, inputName: string = FRAMES_INPUT) {
  const frameState = assemblerFrameState(node);
  // State-driven minWidth, updated by AssemblerHelper's
  // `requestMinWidth` emit. Initial value covers the chip-strip +
  // preview baseline before the SFC mounts. Pull-based via
  // computeLayoutSize; see injector.ts for the architecture.
  let dynamicMinWidth = 320;
  const wrapper: Component = {
    setup() {
      // Save/Load template modal state. The modals render as siblings of
      // AssemblerHelper in this same wrapper tree (Teleport keeps them
      // out of the widget's layout box). `pendingWrite` carries the
      // load-replace action so the confirm-if-dirty check runs at pick
      // time against the live template.
      const saveOpen = ref(false);
      const loadOpen = ref(false);
      const saveString = ref("");
      const saveNegative = ref("");
      // Mirrors node.properties.wp_loaded_template into reactive state so
      // the Save modal's "update existing" target tracks load/save live.
      // Seeded from the persisted ref so it survives workflow reload.
      const loadedRef = ref<LoadedTemplateRef | null>(loadedTemplateRef(node));
      // Themed confirm dialog (replaces window.confirm) — drives both the
      // destructive Clear prompt and the load-over-dirty Replace prompt.
      const confirmState = ref<{
        open: boolean;
        title: string;
        body: string;
        variant: "default" | "danger";
        confirmLabel: string;
        action: () => void;
      }>({ open: false, title: "", body: "", variant: "default", confirmLabel: "Confirm", action: () => {} });
      function askConfirm(opts: {
        title: string;
        body: string;
        variant: "default" | "danger";
        confirmLabel: string;
        action: () => void;
      }): void {
        confirmState.value = { ...opts, open: true };
      }
      function closeConfirm(): void {
        confirmState.value = { ...confirmState.value, open: false };
      }

      // The frame the node shows (`assembler-frame-state.ts`): the Loop's
      // Edit frame, or the node's own pick from its frame bar or the
      // preview's arrows, which never moves the Loop. On Base the preview
      // shows frame 1.
      const shownFrame = frameState.shown;

      // The upstream values the chips and the preview read, on the shown frame
      // (its own texts, else the node's).
      const upstream = useUpstreamPreview(node, {
        shownFrame,
        texts: () => ({
          template: shownText(frameState, "template", templateOf(node)),
          negativeTemplate: shownText(frameState, "negative", negativeTemplateOf(node)),
        }),
        triggers: [frameState.frames],
      });
      const { snapshot } = upstream;

      // Litegraph mode tracker — instant updates via property
      // intercept in reactiveFromGraph. Drives the dim overlay on
      // the helper widget when the assembler node is muted/bypassed.
      const nodeMode = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => (node as unknown as { mode?: number }).mode ?? 0,
        Object.is,
      );

      // Template variable extraction — matches the same regex AssemblerHelper
      // uses internally so chip state and preview tokenisation stay in sync.
      const TEMPLATE_VAR_RE = /(?<!\$)\$([A-Za-z_][A-Za-z0-9_]*)/g;

      /** The Format switch. */
      function setJson(on: boolean): void {
        if (frameState.json.value === on) return;
        frameState.json.value = on;
        assemblerHost.setValue(serializeAssemblerFrames(frameState.frames.value, on));
      }

      /** Put a starting layout in the template the node shows. */
      function startJson(build: (main: string) => string): void {
        const now = shownText(frameState, "template", templateOf(node));
        void import("../extension/json-prompt").then(({ isJsonTemplate }) => {
          const wasJson = isJsonTemplate(now);
          const apply = (): void => {
            // A text prompt goes into the layout, so nothing typed is lost.
            const next = build(wasJson ? "" : now.trim());
            if (!editShownText(frameState, "template", next, templateOf(node))) writeTemplate(node, next);
          };
          if (!wasJson) {
            apply();
            return;
          }
          askConfirm({
            title: "Replace the JSON template?",
            body: "The layout takes the place of the JSON in the template now.",
            variant: "default",
            confirmLabel: "Replace",
            action: apply,
          });
        });
      }

      return () => {
        const { values: fresh, negatives, axes, prev, template, negativeTemplate } = upstream.read();

        // Compute new-layout props ----------------------------------------
        const upstreamVars = Object.keys(fresh);

        const templateVarsArr: string[] = [];
        const seen = new Set<string>();
        for (const m of template.matchAll(TEMPLATE_VAR_RE)) {
          if (m[1] && !seen.has(m[1])) {
            seen.add(m[1]);
            templateVarsArr.push(m[1]);
          }
        }

        // Pass the per-var resolved map directly. AssemblerHelper tokenises
        // the preview against this map so each var's resolved substring
        // gets its own color even when one var's value contains the
        // literal that bounds the next (e.g. `$hair_style $mood` where
        // $hair_style → "short cropped" — boundary disambiguation
        // would otherwise mis-color across the embedded space).
        // -----------------------------------------------------------------

        // Per-var module kind (wildcard/fixed_values/combine/derivation/
        // constraint/pipeline/injector). Drives the chip type-icon so
        // the user reads "this var comes from a wildcard / a fixed
        // value / a combine / an injector" at a glance — visual parity
        // with the kind chips used everywhere else in the extension.
        const rootG2 = findRootGraph(node as unknown as Parameters<typeof findRootGraph>[0]);
        const rawKindByVar = rootG2
          ? collectUpstreamKinds(rootG2, node as unknown as LiteNodeLike, snapshot.value.loop?.frame ?? null)
          : {};
        // Keep the kind for EVERY var that appears as a chip — including
        // user-flagged internal ones. The chip strip (`upstreamVars` =
        // keys of the resolved map) already lists internal vars, so
        // dropping only their kind left an iconless chip (the
        // overridden `$hair_style` + the loop `$iteration` vars). The
        // icon reflects the SOURCE kind regardless of internal status;
        // the render boundary that actually strips internal vars lives
        // in PromptAssembler, not in this chip-strip display. We still
        // drop the reserved `__wp_internal_flags__` blob (and any other
        // `__`-prefixed engine key) so it never renders as a chip.
        const kindByVar: Record<string, string> = {};
        for (const [k, v] of Object.entries(rawKindByVar)) {
          if (k.startsWith("__")) continue;
          kindByVar[k] = v;
        }
        // A name this frame doesn't set still shows as a chip (set on other
        // frames): take its kind from the first frame that sets it.
        const loop = snapshot.value.loop;
        if (loop && rootG2) {
          for (const [name, frames] of Object.entries(loop.partial)) {
            if (kindByVar[name] || frames.length === 0) continue;
            const k = collectUpstreamKinds(rootG2, node as unknown as LiteNodeLike, frames[0])[name];
            if (k) kindByVar[name] = k;
          }
        }

        return [
          h(AssemblerHelper, {
            upstreamVars,
            templateVars: templateVarsArr,
            template,
            negativeTemplate,
            negatives,
            resolvedMap: fresh,
            varAxes: snapshot.value.varAxes,
            varBools: snapshot.value.varBools,
            varNums: snapshot.value.varNums,
            rolledAxes: axes,
            prevMap: prev,
            kindByVar,
            loopFrames: loop ?? undefined,
            onPickFrame: (k: number) => frameState.view.pick(k),
            previewSeed: PREVIEW_SEED,
            nodeMode: nodeMode.value,
            json: frameState.json.value,
            onFormat: setJson,
            onStartJson: startJson,
            onInsert: (token: string) => insertIntoTemplate(node, token),
            onRemoveVar: (varname: string) => removeFromTemplate(node, varname),
            onClearTemplate: () => {
              askConfirm({
                title: "Clear the template?",
                body: "This wipes the template and the negative template. This can't be undone.",
                variant: "danger",
                confirmLabel: "Clear template",
                action: () => {
                  clearTemplate(node);
                  setLoadedTemplateRef(node, null);
                  loadedRef.value = null;
                },
              });
            },
            onSaveTemplate: () => {
              saveString.value = templateOf(node);
              saveNegative.value = negativeTemplateOf(node);
              saveOpen.value = true;
            },
            onLoadTemplate: () => {
              loadOpen.value = true;
            },
            onMarkUnused: () => { void markUnused(node); },
            onRequestMinWidth: (w: number) => {
              if (w === dynamicMinWidth) return;
              dynamicMinWidth = w;
              assemblerHost.requestRelayout();
            },
          }),
          h(SaveTemplateModal, {
            open: saveOpen.value,
            templateString: saveString.value,
            negativeTemplate: saveNegative.value,
            loadedRef: loadedRef.value,
            onClose: () => { saveOpen.value = false; },
            onSaved: (row: { id: string; name: string }) => {
              saveOpen.value = false;
              // Saving (update OR save-as-new) rebinds this assembler to
              // that row, so subsequent saves default to updating it.
              setLoadedTemplateRef(node, row);
              loadedRef.value = row;
            },
          }),
          h(LoadTemplateModal, {
            open: loadOpen.value,
            onClose: () => { loadOpen.value = false; },
            onPick: (row: {
              id: string;
              name: string;
              template_string: string;
              negative_template?: string | null;
            }) => {
              const applyLoad = () => {
                writeTemplate(node, row.template_string);
                // A saved template is only its text: JSON loads as JSON.
                void import("../extension/json-prompt")
                  .then(({ isJsonTemplate }) => { setJson(isJsonTemplate(row.template_string)); });
                // A template saved before negatives existed carries none:
                // leave the negative box as it is rather than blanking it.
                if (typeof row.negative_template === "string") {
                  writeNegativeTemplate(node, row.negative_template);
                }
                const ref = { id: row.id, name: row.name };
                setLoadedTemplateRef(node, ref);
                loadedRef.value = ref;
                pushToast(`Loaded template “${row.name}”`, { severity: "success" });
              };
              // Confirm only when overwriting non-empty work; loading
              // onto an empty template applies immediately. The negative box
              // counts only when the loaded row would overwrite it.
              const negNow = negativeTemplateOf(node).trim();
              const negativeAtRisk =
                typeof row.negative_template === "string" && negNow !== "" && negNow !== withSlot("");
              if (templateOf(node).trim() || negativeAtRisk) {
                askConfirm({
                  title: "Replace the current template?",
                  body: "The assembler's current template will be overwritten by the one you loaded.",
                  variant: "default",
                  confirmLabel: "Replace",
                  action: applyLoad,
                });
              } else {
                applyLoad();
              }
            },
          }),
          h(ConfirmModal, {
            open: confirmState.value.open,
            title: confirmState.value.title,
            body: confirmState.value.body,
            tone: confirmState.value.variant === "danger" ? "danger" : "accent",
            confirmLabel: confirmState.value.confirmLabel,
            onConfirm: () => {
              confirmState.value.action();
              closeConfirm();
            },
            onCancel: closeConfirm,
          }),
        ];
      };
    },
  };
  const assemblerHost = createDomWidgetHost(node, inputName, wrapper, {
    minHeight: 80,
    // Pull-based — getter reads the latest dynamicMinWidth each
    // litegraph relayout. AssemblerHelper's `requestMinWidth` emit
    // updates the var + calls assemblerHost.requestRelayout when
    // missing-var presence changes.
    minWidth: () => dynamicMinWidth,
    // Chip rows reflow → content min-height shrinks; without this the
    // user-stuck tall size kept a dead band below the template input.
    autoHeight: true,
    // Capped at its content, so a legacy node's spare height goes to the
    // template editor above instead of a dead band under the preview (the
    // frame bar's 30 px used to come out of the editor, cutting its last line).
    fitContent: true,
    // The frames' own texts. A workflow saved before them stored "" here.
    onValueRestored: (v: string) => {
      frameState.frames.value = parseAssemblerFrames(v);
      frameState.json.value = isJsonFormat(v);
    },
  });
  frameState.frames.value = parseAssemblerFrames(assemblerHost.getValue());
  frameState.json.value = isJsonFormat(assemblerHost.getValue());
  frameState.store = (next) => {
    frameState.frames.value = next;
    assemblerHost.setValue(serializeAssemblerFrames(next, frameState.json.value));
  };
  assemblerHost.onCleanup(attachThemeDetector(assemblerHost.widget.element, app));
  // The Loop's frame count, for the frame bar and the editors.
  assemblerHost.scope.run(() => {
    const count = reactiveFromGraph(
      node as unknown as Parameters<typeof reactiveFromGraph>[0],
      () => {
        const start = (node as unknown as { graph?: LiteGraphLike }).graph ?? (app.graph as unknown as LiteGraphLike);
        return collectLoopFrames(findRootGraph(start), node)?.count ?? 1;
      },
      Object.is,
      { gated: true },
    );
    watch(count, (n) => {
      frameState.count.value = n;
    }, { immediate: true });
  });
  return assemblerHost;
}

function insertIntoTemplate(node: AssemblerNode, token: string) {
  const w = node.widgets?.find((x) => x.name === "template") as
    | { name: string; value: unknown; inputEl?: HTMLTextAreaElement | HTMLInputElement }
    | undefined;
  if (!w || typeof w.value !== "string") return;

  // Ask the editor to splice at its own caret. It is a separate widget with
  // its own contenteditable, so this is the only way to insert anywhere but
  // the end — and the hook re-parses the result, which is what turns the
  // inserted `$name` into a chip.
  const insertAtCaret = templateInsertAtCaret.get(node);
  if (insertAtCaret) {
    insertAtCaret(token);
    return;
  }

  // The editor has not mounted yet (chips can only be clicked once it has,
  // but a workflow-load race is cheap to survive). Append with a
  // single-space separator.
  const cur = w.value;
  w.value = `${cur}${cur.endsWith(" ") || !cur ? "" : " "}${token}`;
}

/**
 * Strip every `$varname` occurrence (with word-boundary on the trailing
 * end so `$foo` doesn't match `$foobar`) from the template. Collapses
 * any double-spaces left behind. Wired to the AssemblerHelper's
 * UNRESOLVED chips so users can one-click drop names that no upstream
 * module binds.
 *
 * Unlike {@link insertIntoTemplate} this needs no caret: it rewrites the
 * whole string, so a plain value write is both sufficient and correct.
 */
function removeFromTemplate(node: AssemblerNode, varname: string) {
  const w = templateWidget(node);
  if (!w || typeof w.value !== "string") return;

  // Word-boundary `\b` after the name so `$foo` doesn't blow up `$foobar`.
  // Allow optional leading whitespace to be eaten with the var so we
  // don't leave "  " gaps; collapse any leftover doubles afterwards.
  const stripRe = new RegExp(`\\s?\\$${escapeRegex(varname)}\\b`, "g");
  const strip = (t: string): string => t.replace(stripRe, "").replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+/, "");
  // On a loop frame with a prompt of its own, the chip edits that one.
  const st = assemblerFrameState(node);
  const own = shownText(st, "template", w.value);
  if (editShownText(st, "template", strip(own), w.value)) return;
  w.value = strip(w.value);
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Wipe the entire template string. */
/** Empties the template and, with it, the negative template. */
export function clearTemplate(node: AssemblerNode) {
  const w = templateWidget(node);
  if (w) w.value = "";
  writeNegativeTemplate(node, "");
}

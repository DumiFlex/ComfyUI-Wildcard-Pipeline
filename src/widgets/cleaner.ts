import { defineAsyncComponent, h, ref, type Component } from "vue";
import { attachFieldSockets, type FieldSocketNode } from "../extension/field-sockets";
import {
  createDomWidgetHost,
  isMirrorBuild,
  parseWidgetJsonWithRecovery,
  serializeWidgetJson,
  type MountTargetNode,
} from "./_shared";
import { listenApi } from "./_listen";
import { reactiveFromGraph } from "../extension/reactive";
import {
  emptyCleanerConfig,
  type CleanerNodeConfig,
  type CleanerTrace,
  type NegativeRunReport,
  type RunReport,
} from "../components/cleaner/types";
import { inputLinkId } from "../extension/slot-links";
import { compactLinkedTextRows, type LinkedRowNode } from "./linked-text-row";

const CleanerWidget = defineAsyncComponent(
  () => import("../components/cleaner/CleanerWidget.vue"),
);
const BlocklistModal = defineAsyncComponent(
  () => import("../components/cleaner/BlocklistModal.vue"),
);
const CleanerRunModal = defineAsyncComponent(
  () => import("../components/cleaner/CleanerRunModal.vue"),
);

interface CleanerHostNode extends MountTargetNode {
  id?: string | number;
  mode?: number;
  inputs?: { name: string; link: number | null }[];
}

/**
 * Lazy mount glue for the WP_PromptCleaner widget.
 *
 * Registers a custom widget type `WP_CLEANER` whose value is the
 * JSON-serialized `CleanerNodeConfig`. The Vue app inside reads/writes
 * through the standard host.setValue / onValueRestored contract.
 *
 * Word + char counts + per-rule report land via the `executed` event
 * (plus the negative's report + word count when its input is wired) —
 * wp_nodes/prompt_cleaner.py emits a `ui` payload after every run.
 * Same pattern WP_Context uses for its seed payload.
 *
 * No preset persistence: 3 built-in intensities (gentle / balanced /
 * aggressive) live in code; per-node manual toggles + blocklist
 * entries are persisted via the widget JSON.
 */
export function create(node: CleanerHostNode, inputName: string) {
  /** Shown on a subgraph node: the dots stay on the node itself. */
  const mirrored = isMirrorBuild(node);
  // Wired prompt / negative boxes: one labelled row each in legacy.
  if (!mirrored) compactLinkedTextRows(node as unknown as LinkedRowNode, ["prompt", "negative"]);
  const initialRaw = "";
  const parsed = parseWidgetJsonWithRecovery<CleanerNodeConfig>(initialRaw, emptyCleanerConfig());
  const config = ref<CleanerNodeConfig>(parsed.value);
  const lastRunReport = ref<RunReport | null>(null);
  const wordCount = ref(0);
  const charCount = ref(0);
  // Send-to-negative: null when the last run had no negative input.
  const negativeReport = ref<NegativeRunReport | null>(null);
  const negativeWordCount = ref<number | null>(null);
  const blocklistOpen = ref(false);
  // The Last run window: the run's traces (text in, out, and each rule's step).
  const trace = ref<CleanerTrace | null>(null);
  const negativeTrace = ref<CleanerTrace | null>(null);
  const lastRunOpen = ref(false);

  const wrapper: Component = {
    setup() {
      // Litegraph mode tracker — drives the muted/bypassed dim overlay.
      // 0=ALWAYS, 2=NEVER (mute), 4=BYPASS. Same pattern WP_Context /
      // WP_Debug / WP_Injector use; reads via reactiveFromGraph so
      // the widget repaints on mode changes without manual wiring.
      const nodeMode = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => node.mode ?? 0,
        Object.is,
      );
      const blocklistWired = reactiveFromGraph(
        node as unknown as Parameters<typeof reactiveFromGraph>[0],
        () => inputLinkId(node.inputs?.find((i) => i.name === "blocklist")) != null,
        Object.is,
      );
      function onUpdate(next: CleanerNodeConfig): void {
        config.value = next;
        host.setValue(serializeWidgetJson(next));
      }
      function onUpdateBlocklist(next: { kind: "list" | "regex"; entries: string[] }): void {
        onUpdate({ ...config.value, blocklist: next });
      }
      return () => h("div", { class: "wp-cleaner-host" }, [
        h(CleanerWidget, {
          modelValue: config.value,
          lastRunReport: lastRunReport.value,
          wordCount: wordCount.value,
          charCount: charCount.value,
          nodeMode: nodeMode.value,
          negativeReport: negativeReport.value,
          negativeWordCount: negativeWordCount.value,
          blocklistWired: blocklistWired.value,
          lastRunTrace: trace.value,
          "onUpdate:modelValue": onUpdate,
          "onOpen-blocklist": () => { blocklistOpen.value = true; },
          "onOpen-last-run": () => { lastRunOpen.value = true; },
        }),
        h(BlocklistModal, {
          visible: blocklistOpen.value,
          modelValue: config.value.blocklist,
          "onUpdate:modelValue": onUpdateBlocklist,
          onClose: () => { blocklistOpen.value = false; },
        }),
        lastRunOpen.value ? h(CleanerRunModal, {
          open: true,
          trace: trace.value,
          report: lastRunReport.value,
          negativeTrace: negativeTrace.value,
          negativeReport: negativeReport.value,
          "onUpdate:open": (v: boolean) => { lastRunOpen.value = v; },
        }) : null,
      ]);
    },
  };

  const host = createDomWidgetHost(node, inputName, wrapper, {
    initialValue: serializeWidgetJson(config.value),
    // Initial floor sized to fit the typical content footprint (header +
    // intensity segment + rule rows + blocklist button). ResizeObserver
    // grows the host above this when content asks for more; height
    // `grow` keeps a manual drag-taller, also across a reload.
    minHeight: 260,
    sizing: { width: { min: 320, content: true }, height: "grow", container: true },
    onValueRestored: (raw: string) => {
      const restored = parseWidgetJsonWithRecovery<CleanerNodeConfig>(raw, emptyCleanerConfig());
      config.value = restored.value;
    },
  });

  type ExecutedEvent = CustomEvent<{
    node: string | number;
    output?: unknown;
  }>;
  function pickFirst(obj: Record<string, unknown>, key: string): unknown {
    const direct = obj[key];
    if (direct !== undefined) return Array.isArray(direct) ? direct[0] : direct;
    const ui = obj.ui as Record<string, unknown> | undefined;
    if (ui) {
      const fromUi = ui[key];
      if (fromUi !== undefined) return Array.isArray(fromUi) ? fromUi[0] : fromUi;
    }
    return undefined;
  }
  function isTrace(v: unknown): v is CleanerTrace {
    if (!v || typeof v !== "object") return false;
    const t = v as Record<string, unknown>;
    return typeof t.input === "string" && typeof t.output === "string" && Array.isArray(t.steps);
  }
  function onExecuted(ev: Event) {
    const detail = (ev as ExecutedEvent).detail;
    if (!detail || String(detail.node) !== String(node.id)) return;
    if (!detail.output || typeof detail.output !== "object") return;
    const out = detail.output as Record<string, unknown>;
    const report = pickFirst(out, "wp_cleaner_report");
    if (report && typeof report === "object") {
      lastRunReport.value = report as RunReport;
    }
    const t = pickFirst(out, "wp_cleaner_trace");
    trace.value = isTrace(t) ? t : null;
    const nt = pickFirst(out, "wp_cleaner_negative_trace");
    negativeTrace.value = isTrace(nt) ? nt : null;
    const w = pickFirst(out, "wp_cleaner_word_count");
    if (typeof w === "number") wordCount.value = w;
    const c = pickFirst(out, "wp_cleaner_char_count");
    if (typeof c === "number") charCount.value = c;
    // The negative keys ride along only when the `negative` input is wired,
    // so their absence clears the previous run's negative stats.
    const nr = pickFirst(out, "wp_cleaner_negative_report");
    negativeReport.value = nr && typeof nr === "object" ? (nr as NegativeRunReport) : null;
    const nw = pickFirst(out, "wp_cleaner_negative_word_count");
    negativeWordCount.value = typeof nw === "number" ? nw : null;
    // Don't requestRelayout — that would override the user's manual
    // height drag. The ResizeObserver still bumps minHeight if content
    // ever needs more room.
  }
  listenApi(host, "executed", onExecuted);

  if (!mirrored) host.onCleanup(attachFieldSockets(node as FieldSocketNode, host.element, inputName, ["blocklist"]));
  return host;
}

interface LegacyValuesNode {
  widgets?: Array<{ name: string; value: unknown }>;
}

/**
 * Workflows saved before the Cleaner's negative box existed serialize two
 * positional widget values, `[prompt, rulesJson]`. The negative box now sits
 * between them, so positional restore drops the rules JSON into `negative`
 * and leaves the rules at their defaults. Put both back. Called from the
 * node's `onConfigure`, which runs after the positional restore. A workflow
 * restored by name (`widgets_values_named`) is already right.
 */
export function upgradeLegacyValues(node: LegacyValuesNode, info: unknown): void {
  const i = info as { widgets_values?: unknown; widgets_values_named?: unknown } | null;
  const values = i?.widgets_values;
  if (!Array.isArray(values) || values.length !== 2 || i?.widgets_values_named) return;
  const neg = node.widgets?.find((w) => w.name === "negative");
  const rules = node.widgets?.find((w) => w.name === "wp_cleaner");
  if (!neg || !rules) return;
  neg.value = "";
  rules.value = values[1];
}

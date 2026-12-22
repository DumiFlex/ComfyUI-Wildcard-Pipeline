import { computed, defineAsyncComponent, h, onScopeDispose, ref, watch, type Component } from "vue";
import { app } from "#comfyui/app";
import { attachThemeDetector } from "../extension/theme-detector";
import {
  collectLoopFrames,
  collectUpstreamProducers,
  findRootGraph,
  type LiteGraphLike,
  type LiteNodeLike,
  type VarProducer,
} from "../extension/graph";
import { frameIndex } from "../extension/frame-values";
import { reactiveFromGraph } from "../extension/reactive";
import { inputLinkId } from "../extension/slot-links";
import {
  defaultFileNameConfig,
  namesFromRun,
  parseFileNameConfig,
  underscoreNotes,
  type FileNameConfig,
} from "../extension/file-name";
import { frameSentence } from "../components/assembler/loop-frames";
import { useNodeFrame } from "../components/context-loop/frame-cursor";
import { createDomWidgetHost, serializeWidgetJson, type MountTargetNode } from "./_shared";
import { listenApi } from "./_listen";
import { useUpstreamPreview } from "./upstream-preview";

const FileNameWidget = defineAsyncComponent(() => import("../components/file-name/FileNameWidget.vue"));

/** Wait for typing to pause before asking for the name again. */
const PREVIEW_DELAY = 120;

type FileNameHostNode = LiteNodeLike & MountTargetNode & {
  mode?: number;
  inputs?: { name: string; link: number | null }[];
};

interface NamePreview {
  name: string;
  missing: string[];
  empty: string[];
}

/**
 * Mount glue for WP_FileName's one widget (`WP_FILE_NAME`): the name's
 * template and settings, with the name it will give. The values come from the
 * same preview run the Assembler uses; the name from the node's own code
 * (`POST /wp/api/preview/file-name`), so the preview can't differ in how it
 * cleans a value. After a run it lists the names that run gave.
 */
export function create(node: FileNameHostNode, inputName: string) {
  const config = ref<FileNameConfig>(defaultFileNameConfig());
  const lastNames = ref<string[]>([]);

  const wrapper: Component = {
    setup() {
      const poll = node as unknown as Parameters<typeof reactiveFromGraph>[0];
      const root = (): LiteGraphLike | null => findRootGraph(
        (node as unknown as { graph?: LiteGraphLike }).graph ?? (app.graph as unknown as LiteGraphLike),
      );
      const nodeMode = reactiveFromGraph(poll, () => node.mode ?? 0, Object.is);
      const textWired = reactiveFromGraph(
        poll, () => inputLinkId(node.inputs?.find((i) => i.name === "text")) != null, Object.is,
      );
      // Follows the Loop's Edit frame, like every node after a Loop.
      const view = useNodeFrame();
      const count = reactiveFromGraph(
        poll, () => { const g = root(); return (g && collectLoopFrames(g, node)?.count) || 1; }, Object.is, { gated: true },
      );
      const template = computed(() => config.value.template);
      const upstream = useUpstreamPreview(node, {
        shownFrame: computed(() => frameIndex(view.frame.value, count.value)),
        texts: () => ({ template: template.value }),
        triggers: [template],
        // Marked internal means hidden from the prompt; a name may use it.
        internal: true,
      });

      const preview = ref<NamePreview | null>(null);
      let asked = "";
      let timer: ReturnType<typeof setTimeout> | undefined;
      function ask(body: string): void {
        if (body === asked) return;
        asked = body;
        clearTimeout(timer);
        timer = setTimeout(() => {
          fetch("/wp/api/preview/file-name", {
            method: "POST", headers: { "Content-Type": "application/json" }, body,
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((got: NamePreview | null) => {
              if (asked === body && got && typeof got.name === "string") preview.value = got;
            })
            .catch(() => { if (asked === body) asked = ""; });
        }, preview.value ? PREVIEW_DELAY : 0);
      }
      onScopeDispose(() => clearTimeout(timer));

      const known = computed(() => upstream.read());
      const vars = computed(() => {
        const names = Object.keys(known.value.values);
        return textWired.value && !names.includes("text") ? ["text", ...names] : names;
      });
      watch(() => {
        const up = known.value;
        const snap = upstream.snapshot.value;
        return JSON.stringify({
          config: config.value,
          // What is wired in is only known when it runs: its name stands in.
          vars: textWired.value ? { ...up.values, text: "text" } : up.values,
          axes: up.axes ?? {},
          negatives: up.negatives,
          bools: snap.varBools,
          nums: snap.varNums,
          prev: up.prev ?? {},
          seed: [...snap.seeds].reverse().find((s) => s != null) ?? null,
          frame: snap.loop?.frame ?? null,
          count: snap.loop?.count ?? 1,
        });
      }, ask, { immediate: true });

      const producers = computed(() => {
        void vars.value;
        const g = root();
        const map = new Map<string, VarProducer>(g ? Object.entries(collectUpstreamProducers(g, node)) : []);
        if (textWired.value) {
          map.set("text", {
            kind: "injector", nodeId: String(node.id ?? ""), nodeLabel: "the text input", shadowed: 0,
          });
        }
        return map;
      });
      const notes = computed(() => {
        const loop = upstream.snapshot.value.loop;
        const out = underscoreNotes(template.value, new Set(vars.value));
        for (const [name, frames] of Object.entries(loop?.partial ?? {})) {
          out[name] = frameSentence(name, frames, loop?.count ?? 1);
        }
        return out;
      });

      function onUpdate(next: FileNameConfig): void {
        config.value = next;
        host.setValue(serializeWidgetJson(next));
      }
      return () => h(FileNameWidget, {
        modelValue: config.value,
        vars: vars.value,
        producers: producers.value,
        notes: notes.value,
        preview: preview.value?.name ?? "",
        missing: (preview.value?.missing ?? []).filter((n) => !(n in notes.value)),
        textWired: textWired.value,
        frame: upstream.snapshot.value.loop,
        lastNames: lastNames.value,
        nodeMode: nodeMode.value,
        "onUpdate:modelValue": onUpdate,
      });
    },
  };

  const host = createDomWidgetHost(node, inputName, wrapper, {
    initialValue: serializeWidgetJson(config.value),
    minHeight: 150,
    sizing: { width: { min: 320, content: true }, height: "content", container: true },
    onValueRestored: (raw: string) => { config.value = parseFileNameConfig(raw); },
  });
  host.onCleanup(attachThemeDetector(host.widget.element, app));

  listenApi(host, "executed", (ev: Event) => {
    const detail = (ev as CustomEvent<{ node: string | number; output?: unknown }>).detail;
    if (!detail || String(detail.node) !== String(node.id)) return;
    const names = namesFromRun(detail.output);
    if (names.length) lastNames.value = names;
  });
  return host;
}

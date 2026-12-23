/**
 * What a saved workflow gives away, and a copy that doesn't.
 *
 * People share workflows without knowing what the nodes keep: API keys typed
 * into text boxes (a bypassed node keeps its key), folder paths with their user
 * name, names of their own pictures, notes. `prepareWorkflow` takes keys and
 * folders out of the copy and lists the rest for the person to decide on. The
 * open workflow is never touched, and no finding repeats a key.
 */
import { secretIn, withoutSecrets } from "./secrets-scan";

type Raw = Record<string, unknown>;

export type FindingKind =
  /** Cut out of the copy. */
  | "secret"
  /** Cut down to the file's name in the copy. */
  | "folder"
  /** Left in: the person decides. */
  | "picture" | "note" | "link";

export interface WorkflowFinding {
  kind: FindingKind;
  /** The node's title, or its type. Empty for something outside the nodes. */
  node: string;
  /** What kind of secret, or the text itself (never a secret). */
  what: string;
}

export interface PreparedWorkflow {
  workflow: Raw;
  findings: WorkflowFinding[];
  /** Every node type once, most used first. */
  nodeTypes: string[];
}

/** What ComfyUI needs from `extra` to draw the graph again. The rest is notes
 *  of other extensions, the author's name among them. */
const KEPT_EXTRA = new Set(["ds", "frontendVersion", "groupNodes", "linkExtensions", "reroutes", "linearMode"]);
const NOTE_TYPES = new Set(["Note", "MarkdownNote", "WP_Note"]);

// A path starts at a drive, a server or one of the usual root folders, so
// "and/or" and a model's own folder ("SDXL\\detail.safetensors") stay.
const WINDOWS_PATH = /(?<![A-Za-z0-9])(?:[A-Za-z]:|\\\\[A-Za-z0-9._-]+)(?:[\\/]+[^\\/:*?"<>|\r\n,]+)+[\\/]*/g;
const UNIX_PATH = /(?<![A-Za-z0-9._:/~-])(?:~|\/(?:home|Users|root|mnt|media|Volumes|workspace|data|opt|tmp|var|srv|run))(?:\/[^/\s:*?"<>|,\\]+)+\/*/g;
const PICTURE = /^[^\r\n]{1,300}\.(?:png|jpe?g|webp|gif|bmp|avif|mp4|webm|mov)(?: \[(?:input|output|temp)\])?$/i;
const LINK = /https?:\/\/[^\s"'<>\\)]{3,300}/g;

const fileName = (path: string): string => path.split(/[\\/]+/).filter(Boolean).pop() ?? "";

function withoutFolders(text: string): string {
  return text.replace(WINDOWS_PATH, fileName).replace(UNIX_PATH, fileName);
}

const isRaw = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter(isRaw) : []);

function titleOf(node: Raw): string {
  const title = typeof node.title === "string" ? node.title.trim() : "";
  return title || String(node.type ?? "");
}

class Cleaner {
  readonly findings: WorkflowFinding[] = [];
  private readonly seen = new Set<string>();

  add(kind: FindingKind, node: string, what: string): void {
    const key = `${kind}\n${node}\n${what}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.findings.push({ kind, node, what });
  }

  text(text: string, node: string): string {
    const secret = secretIn(text);
    if (secret) this.add("secret", node, secret);
    const open = secret ? withoutSecrets(text) : text;
    const clean = withoutFolders(open);
    if (clean !== open) this.add("folder", node, "a folder on this computer");
    return clean;
  }

  /** A clean copy of any JSON value. */
  copy(value: unknown, node: string): unknown {
    if (typeof value === "string") return this.text(value, node);
    if (Array.isArray(value)) return value.map((v) => this.copy(v, node));
    if (!isRaw(value)) return value;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [this.text(k, node), this.copy(v, node)]));
  }

  node(raw: Raw): Raw {
    const node = withoutFolders(withoutSecrets(titleOf(raw)));
    const out = this.copy(raw, node) as Raw;
    if (NOTE_TYPES.has(String(raw.type))) {
      const words = texts(out.widgets_values).join(" ").replace(/\s+/g, " ").trim();
      if (words) this.add("note", node, words.length > NOTE_LENGTH ? `${words.slice(0, NOTE_LENGTH)}…` : words);
    } else {
      for (const t of texts(out.widgets_values)) {
        if (PICTURE.test(t)) this.add("picture", node, t);
        for (const [link] of t.matchAll(LINK)) this.add("link", node, link);
      }
    }
    return out;
  }

  graph(raw: Raw): Raw {
    const { nodes, definitions, extra, ...rest } = raw;
    const out = this.copy(rest, "") as Raw;
    out.nodes = list(nodes).map((n) => this.node(n));
    if (isRaw(extra)) {
      out.extra = this.copy(Object.fromEntries(Object.entries(extra).filter(([k]) => KEPT_EXTRA.has(k))), "");
    }
    if (isRaw(definitions)) {
      out.definitions = { subgraphs: list(definitions.subgraphs).map((g) => this.graph(g)) };
    }
    return out;
  }
}

function texts(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(texts);
  return isRaw(value) ? Object.values(value).flatMap(texts) : [];
}

/** How much of a note the Share window quotes. */
const NOTE_LENGTH = 100;
const ORDER: readonly FindingKind[] = ["secret", "folder", "picture", "note", "link"];

/** `raw` is what `graph.serialize()` returns. */
export function prepareWorkflow(raw: Raw): PreparedWorkflow {
  const cleaner = new Cleaner();
  // The id ties the copy to the author's own file.
  const rest = { ...raw };
  delete rest.id;
  const workflow = cleaner.graph(rest);
  const subgraphs = list((workflow.definitions as Raw | undefined)?.subgraphs);
  const inner = new Set(subgraphs.map((g) => String(g.id)));
  const counts = new Map<string, number>();
  for (const node of [workflow, ...subgraphs].flatMap((g) => list(g.nodes))) {
    const type = String(node.type);
    if (!inner.has(type)) counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  return {
    workflow,
    findings: cleaner.findings.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind)),
    nodeTypes: [...counts].sort(([a, n], [b, m]) => m - n || a.localeCompare(b)).map(([type]) => type),
  };
}

/**
 * The prompt an image was made from, read from the PNG's own text chunks in
 * the browser: `parameters` (A1111, Forge, SwarmUI and most sites),
 * ComfyUI's `prompt` graph (the text wired into the sampler), NovelAI and
 * InvokeAI. Pure apart from `DecompressionStream`; nothing is uploaded.
 */

export interface ImagePrompt {
  prompt: string;
  negative: string;
}

export type PngPrompt = ImagePrompt | "workflow" | null;

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
/** A chunk past this isn't a prompt (a graph with images inside it). */
const MAX_CHUNK = 4 * 1024 * 1024;

const latin1 = (b: Uint8Array): string => new TextDecoder("latin1").decode(b);
/** Many tools write UTF-8 into chunks the PNG spec calls Latin-1. */
function text(b: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b);
  } catch {
    return latin1(b);
  }
}

async function inflate(b: Uint8Array): Promise<string> {
  try {
    const stream = new Response(b.slice()).body?.pipeThrough(new DecompressionStream("deflate"));
    if (!stream) return "";
    return text(new Uint8Array(await new Response(stream).arrayBuffer()));
  } catch {
    return "";
  }
}

/** Every text chunk of a PNG by its key; empty when it isn't one. */
export async function pngTexts(data: ArrayBuffer): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const all = new Uint8Array(data);
  if (!SIGNATURE.every((v, i) => all[i] === v)) return out;
  const view = new DataView(data);
  let at = 8;
  while (at + 12 <= all.length) {
    const size = view.getUint32(at);
    const type = latin1(all.subarray(at + 4, at + 8));
    const body = all.subarray(at + 8, at + 8 + size);
    at += 12 + size;
    if (type === "IEND") break;
    if (!["tEXt", "zTXt", "iTXt"].includes(type) || size > MAX_CHUNK) continue;
    const end = body.indexOf(0);
    if (end < 1) continue;
    const key = latin1(body.subarray(0, end));
    let value = "";
    if (type === "tEXt") value = text(body.subarray(end + 1));
    else if (type === "zTXt") value = await inflate(body.subarray(end + 2));
    else {
      // key 0, compressed?, method, language 0, translated key 0, text
      const packed = body[end + 1] === 1;
      const lang = body.indexOf(0, end + 3);
      const from = lang < 0 ? -1 : body.indexOf(0, lang + 1);
      if (from < 0) continue;
      value = packed ? await inflate(body.subarray(from + 1)) : text(body.subarray(from + 1));
    }
    if (value.trim()) out.set(key, value);
  }
  return out;
}

/** A1111's block: the prompt, "Negative prompt: …", then "Steps: …". */
export function fromParameters(raw: string): ImagePrompt | null {
  const lines = raw.trim().split(/\r?\n/);
  const steps = lines.findIndex((l) => /^Steps:\s*\d/.test(l));
  const kept = steps < 0 ? lines : lines.slice(0, steps);
  const neg = kept.findIndex((l) => /^Negative prompt:/i.test(l));
  const prompt = (neg < 0 ? kept : kept.slice(0, neg)).join("\n").trim();
  const negative = neg < 0 ? "" : kept.slice(neg).join("\n").replace(/^Negative prompt:\s*/i, "").trim();
  return prompt ? { prompt, negative } : null;
}

type Graph = Record<string, { class_type?: unknown; inputs?: Record<string, unknown> } | undefined>;
/** Inputs that hold a prompt, in the order they are tried. */
const TEXT_KEYS = ["text", "t5xxl", "text_g", "clip_l", "prompt", "string", "value", "text_a", "text_b"];
const MAX_DEPTH = 24;

function linkOf(v: unknown): string | null {
  return Array.isArray(v) && v.length === 2 && (typeof v[0] === "string" || typeof v[0] === "number") && typeof v[1] === "number"
    ? String(v[0]) : null;
}

/** The text that reaches `id`, following links upstream. `side` keeps to
 *  one half of a node that carries both (ControlNet). */
function textInto(graph: Graph, id: string, side: "positive" | "negative", seen: Set<string>): string {
  const inputs = graph[id]?.inputs;
  if (!inputs || seen.has(id) || seen.size > MAX_DEPTH) return "";
  seen.add(id);
  for (const key of TEXT_KEYS) {
    const v = inputs[key];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  const both = "positive" in inputs && "negative" in inputs;
  const order = both ? [side] : [...TEXT_KEYS, "conditioning", "conditioning_1", "conditioning_2", side, "conditioning_to", "conditioning_from"];
  for (const key of order) {
    const from = linkOf(inputs[key]);
    const got = from ? textInto(graph, from, side, seen) : "";
    if (got) return got;
  }
  return "";
}

/** ComfyUI's API graph: the text its sampler was given. A text a node put
 *  together while it ran isn't in there. */
export function fromGraph(raw: string): PngPrompt {
  let graph: Graph;
  try {
    graph = JSON.parse(raw.replace(/\bNaN\b/g, "null")) as Graph;
  } catch {
    return null;
  }
  if (!graph || typeof graph !== "object") return null;
  for (const node of Object.values(graph)) {
    const inputs = node?.inputs ?? {};
    const positive = linkOf(inputs.positive) ?? (/guider/i.test(String(node?.class_type)) ? linkOf(inputs.conditioning) : null);
    if (!positive || !(/sampler|guider/i.test(String(node?.class_type)))) continue;
    const prompt = textInto(graph, positive, "positive", new Set());
    if (!prompt) continue;
    const negative = linkOf(inputs.negative);
    return { prompt, negative: negative ? textInto(graph, negative, "negative", new Set()) : "" };
  }
  return "workflow";
}

function json(raw: string | undefined): Record<string, unknown> {
  try {
    const v: unknown = JSON.parse(raw ?? "");
    return v && typeof v === "object" ? v as Record<string, unknown> : {};
  } catch {
    return {};
  }
}
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

/** The image's prompt; `"workflow"` when it only holds a ComfyUI graph whose
 *  final text was made while it ran; null when it holds neither. */
export async function pngPrompt(file: Blob): Promise<PngPrompt> {
  const texts = await pngTexts(await file.arrayBuffer());
  const params = texts.get("parameters");
  // SwarmUI writes JSON under the same key as A1111's block.
  const meta = json(params);
  if (Object.keys(meta).length) {
    const swarm = (meta.sui_image_params ?? {}) as Record<string, unknown>;
    if (str(swarm.prompt)) return { prompt: str(swarm.prompt), negative: str(swarm.negativeprompt) };
  } else {
    const a1111 = params ? fromParameters(params) : null;
    if (a1111) return a1111;
  }
  const invoke = json(texts.get("invokeai_metadata"));
  if (str(invoke.positive_prompt)) return { prompt: str(invoke.positive_prompt), negative: str(invoke.negative_prompt) };
  const nai = json(texts.get("Comment"));
  if (str(nai.prompt)) return { prompt: str(nai.prompt), negative: str(nai.uc) };
  const graph = texts.get("prompt");
  if (graph) return fromGraph(graph);
  return texts.has("workflow") ? "workflow" : null;
}

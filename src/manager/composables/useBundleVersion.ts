/**
 * A version of a whole bundle ("a Flux version", "make it all winter"):
 * plan it, write the ticked items side by side, look at every text, save.
 *
 * Held outside the window, one per bundle, so closing it mid-way loses
 * nothing and the writing goes on. The server keeps nothing: the accepted
 * texts go along with every check and with the save, which moves the rules
 * to the new wording itself (`engine/ai/version`).
 */
import { computed, reactive, ref } from "vue";
import { api } from "../api/client";
import type {
  AiVersionCheck, AiVersionItem, AiVersionPlan, AiVersionRow, AiVersionSaved, AiVersionTexts,
} from "../api/types";
import { aiDone, goTo } from "./useAiDone";

export type VersionStatus = "off" | "waiting" | "writing" | "done" | "failed";

export interface VersionItem extends AiVersionItem {
  status: VersionStatus;
  rows: AiVersionRow[];
  kept: Array<{ before: string; why: string }>;
  /** Slots of `rows` the user doesn't want. */
  off: string[];
  error: string;
  /** Requests answered so far, of `calls`. */
  written: number;
}

export interface VersionState {
  id: string;
  bundle: string;
  phase: "ask" | "plan" | "review";
  request: string;
  /** The request the plan answers. */
  planned: string;
  guide: string;
  label: string;
  /** The copy's name; "" follows the label. */
  name: string;
  mode: "copy" | "replace";
  notes: string[];
  rules: string[];
  items: VersionItem[];
  busy: "" | "plan" | "write" | "save";
  error: string;
  check: AiVersionCheck | null;
  checking: boolean;
  checkError: string;
}

const states = reactive(new Map<string, VersionState>());
const stops = new Map<string, AbortController>();
const checks = new Map<string, { turn: number; timer: ReturnType<typeof setTimeout> | undefined }>();
/** The bundle whose window is open. */
const openFor = ref("");

const CHECK_DELAY_MS = 250;

function fresh(id: string, bundle: string): VersionState {
  return {
    id, bundle, phase: "ask", request: "", planned: "", guide: "", label: "", name: "", mode: "copy",
    notes: [], rules: [], items: [], busy: "", error: "", check: null, checking: false, checkError: "",
  };
}

const said = (err: unknown): string => (err instanceof Error ? err.message : String(err));
const stopped = (err: unknown): boolean => err instanceof DOMException && err.name === "AbortError";

/** The texts of a version that change something and weren't unticked. */
export function acceptedTexts(items: VersionItem[]): AiVersionTexts {
  const out: AiVersionTexts = {};
  for (const i of items) {
    const rows = i.status === "off" ? [] : i.rows.filter((r) => r.after !== r.before && !i.off.includes(r.slot));
    if (rows.length) out[i.key] = Object.fromEntries(rows.map((r) => [r.slot, r.text]));
  }
  return out;
}

export function useBundleVersion(id: () => string, bundle: () => string) {
  const state = computed<VersionState>(() => {
    const key = id();
    let s = states.get(key);
    if (!s) {
      states.set(key, fresh(key, bundle()));
      s = states.get(key) as VersionState;
    }
    return s;
  });

  function stop(): void {
    stops.get(state.value.id)?.abort();
  }

  function begin(s: VersionState, busy: VersionState["busy"]): AbortSignal {
    stops.get(s.id)?.abort();
    const ctl = new AbortController();
    stops.set(s.id, ctl);
    s.busy = busy;
    s.error = "";
    return ctl.signal;
  }

  /** Plan the request; true when a plan came back. */
  async function plan(): Promise<boolean> {
    const s = state.value;
    const request = s.request.trim();
    if (!request || s.busy) return false;
    s.bundle = bundle() || s.bundle;
    const signal = begin(s, "plan");
    try {
      const got: AiVersionPlan = await api.ai.versionPlan({ id: s.id, instruction: request }, signal);
      Object.assign(s, {
        phase: "plan", planned: request, guide: got.guide, label: got.label, name: "",
        notes: got.notes, rules: got.rules, check: null, checkError: "",
        items: got.items.map((i): VersionItem => ({
          ...i, status: i.change ? "waiting" : "off", rows: [], kept: [], off: [], error: "", written: 0,
        })),
      });
      return true;
    } catch (err) {
      if (!stopped(err)) s.error = said(err);
      return false;
    } finally {
      s.busy = "";
    }
  }

  function setChange(item: VersionItem, on: boolean): void {
    if (item.status === "writing") return;
    item.change = on;
    item.status = !on ? "off" : item.rows.length ? "done" : "waiting";
    if (item.rows.length) checkSoon();
  }

  async function writeOne(s: VersionState, item: VersionItem, signal: AbortSignal, note: string): Promise<void> {
    item.status = "writing";
    item.error = "";
    item.written = 0;
    const rows: AiVersionRow[] = [];
    const kept: VersionItem["kept"] = [];
    try {
      for (let at = 0; at < item.calls; at += 1) {
        const got = await api.ai.versionItem({
          id: s.id, key: item.key, at, instruction: s.planned, guide: s.guide, how: item.how, note,
        }, signal);
        rows.push(...got.rows);
        kept.push(...got.kept);
        item.written = at + 1;
      }
      Object.assign(item, { rows, kept, off: [], status: "done" });
    } catch (err) {
      // What it had before stays: a failed second try loses nothing.
      item.status = item.rows.length ? "done" : stopped(err) ? "waiting" : "failed";
      if (!stopped(err)) item.error = said(err);
    }
  }

  /** Write the ticked items that have no texts yet, or `only` one again. */
  async function write(only?: VersionItem, note = ""): Promise<void> {
    const s = state.value;
    if (s.busy) return;
    const todo = only ? [only] : s.items.filter((i) => i.status === "waiting" || i.status === "failed");
    if (!todo.length) {
      s.phase = "review";
      return;
    }
    const signal = begin(s, "write");
    s.phase = "review";
    let most = 1;
    try {
      most = Math.max(1, (await api.ai.parallel()).limit || 1);
    } catch { /* an older server can't say */ }
    const queue = [...todo];
    const worker = async (): Promise<void> => {
      for (let i = queue.shift(); i && !signal.aborted; i = queue.shift()) await writeOne(s, i, signal, note);
    };
    await Promise.all(Array.from({ length: Math.min(most, todo.length) }, worker));
    s.busy = "";
    checkSoon(s);
    if (signal.aborted) return;
    if (only) return;
    const failed = todo.filter((i) => i.status === "failed").length;
    aiDone({
      job: "version", severity: failed ? "warn" : "success",
      summary: `The ${s.label} version of ${s.bundle} is ready to look at`,
      ...(failed ? { detail: `${failed} item${failed === 1 ? "" : "s"} couldn't be written.` } : {}),
      shown: () => openFor.value === s.id,
      open: () => { openFor.value = s.id; goTo({ name: "bundles-edit", params: { id: s.id } }); },
    });
  }

  const texts = computed(() => acceptedTexts(state.value.items));
  const changed = computed(() => Object.keys(texts.value).length);

  function toggleRow(item: VersionItem, slot: string): void {
    item.off = item.off.includes(slot) ? item.off.filter((x) => x !== slot) : [...item.off, slot];
    checkSoon();
  }

  /** Move the rules and run both versions, once the ticks settle. */
  function checkSoon(s: VersionState = state.value): void {
    const c = checks.get(s.id) ?? { turn: 0, timer: undefined };
    checks.set(s.id, c);
    clearTimeout(c.timer);
    const mine = ++c.turn;
    const sent = acceptedTexts(s.items);
    if (!Object.keys(sent).length) {
      Object.assign(s, { check: null, checking: false, checkError: "" });
      return;
    }
    s.checking = true;
    c.timer = setTimeout(async () => {
      try {
        const got = await api.ai.versionCheck({ id: s.id, texts: sent });
        if (mine === c.turn) Object.assign(s, { check: got, checkError: "" });
      } catch (err) {
        if (mine === c.turn) Object.assign(s, { check: null, checkError: said(err) });
      } finally {
        if (mine === c.turn) s.checking = false;
      }
    }, CHECK_DELAY_MS);
  }

  const copyName = computed(() => state.value.name.trim() || `${state.value.bundle} (${state.value.label.trim() || "New version"})`);

  async function save(): Promise<AiVersionSaved | null> {
    const s = state.value;
    if (s.busy || !changed.value) return null;
    s.busy = "save";
    s.error = "";
    try {
      return await api.ai.versionSave({
        id: s.id, texts: texts.value, mode: s.mode, label: s.label, name: copyName.value,
      });
    } catch (err) {
      s.error = said(err);
      return null;
    } finally {
      s.busy = "";
    }
  }

  /** Back to an empty request. */
  function reset(): void {
    stop();
    clearTimeout(checks.get(state.value.id)?.timer);
    checks.delete(state.value.id);
    states.set(state.value.id, fresh(state.value.id, bundle()));
  }

  return { state, openFor, texts, changed, copyName, plan, setChange, write, toggleRow, stop, save, reset };
}

/** Test seam. */
export function _resetBundleVersionForTests(): void {
  for (const c of stops.values()) c.abort();
  for (const c of checks.values()) clearTimeout(c.timer);
  stops.clear();
  checks.clear();
  states.clear();
  openFor.value = "";
}

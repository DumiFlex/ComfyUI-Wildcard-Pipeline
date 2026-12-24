/**
 * Runs **Check with AI** on a converted wildcard pack: the lossy lines and the
 * names side by side (as many at once as the server takes), then a summary.
 * Suggestions show as they arrive; Stop keeps what is there.
 */
import { computed, onScopeDispose, reactive } from "vue";
import { api } from "../api/client";
import {
  addSuggestions, fixSuggestions, lineCalls, MAX_ROWS, packWildcards, planCalls, planRows, planSuggestions, summaryBody,
  type Suggestion,
} from "../import-export/pack-check";
import type { RawPayload } from "../import-export/migrations";
import type { WildcardFilesReport } from "../import-export/wildcard-files";

const said = (err: unknown): string => (err instanceof Error ? err.message : String(err));

export function usePackCheck() {
  const s = reactive({
    phase: "idle" as "idle" | "running" | "done",
    done: 0,
    total: 0,
    suggestions: [] as Suggestion[],
    left: [] as Array<{ name: string; before: string; why: string }>,
    summary: "",
    start: [] as string[],
    /** Wildcards past the limit, which the check didn't read. */
    skipped: 0,
    failed: 0,
    error: "",
    stopped: false,
  });
  let ctl: AbortController | null = null;

  function reset(): void {
    ctl?.abort();
    ctl = null;
    Object.assign(s, {
      phase: "idle", done: 0, total: 0, suggestions: [], left: [], summary: "", start: [], skipped: 0, failed: 0,
      error: "", stopped: false,
    });
  }

  function stop(): void {
    s.stopped = true;
    ctl?.abort();
  }

  async function run(report: WildcardFilesReport, payload: RawPayload, pack: string): Promise<void> {
    reset();
    const mine = new AbortController();
    ctl = mine;
    const { signal } = mine;
    const rows = planRows(report, payload);
    const wildcards = packWildcards(payload);
    const taken = wildcards.map((w) => w.name);
    const jobs = [
      ...lineCalls(report).map((lines) => async () => {
        const got = await api.ai.importLines({ lines, wildcards }, signal);
        if (signal.aborted) return;
        s.suggestions = addSuggestions(s.suggestions, fixSuggestions(got));
        s.left.push(...got.left);
      }),
      ...planCalls(rows).map((part) => async () => {
        const got = await api.ai.importPlan({ pack, rows: part, taken }, signal);
        if (!signal.aborted) s.suggestions = addSuggestions(s.suggestions, planSuggestions(got, report.plan));
      }),
    ];
    const last = async (): Promise<void> => {
      const got = await api.ai.importSummary(summaryBody(report, payload, pack), signal);
      if (!signal.aborted) Object.assign(s, { summary: got.text, start: got.start });
    };
    Object.assign(s, { phase: "running", total: jobs.length + 1, skipped: Math.max(0, rows.length - MAX_ROWS) });
    let most = 1;
    try {
      most = Math.max(1, (await api.ai.parallel()).limit || 1);
    } catch { /* an older server can't say */ }
    const one = async (job: () => Promise<void>): Promise<void> => {
      try {
        await job();
      } catch (err) {
        if (signal.aborted) return;
        s.failed += 1;
        s.error = said(err);
      }
      if (!signal.aborted) s.done += 1;
    };
    const queue = [...jobs];
    const worker = async (): Promise<void> => {
      for (let j = queue.shift(); j && !signal.aborted; j = queue.shift()) await one(j);
    };
    await Promise.all(Array.from({ length: Math.min(most, jobs.length) }, worker));
    if (!signal.aborted) await one(last);
    // A newer check (or a new pack) took over.
    if (ctl === mine) s.phase = "done";
  }

  onScopeDispose(() => ctl?.abort());
  const picked = computed(() => s.suggestions.filter((x) => x.on).length);
  return { s, picked, run, stop, reset };
}

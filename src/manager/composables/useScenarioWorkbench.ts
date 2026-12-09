/**
 * State for the Test Runner workbench: the saved scenarios, the one being
 * edited (a draft that may be unsaved), and its latest run.
 *
 * A "quick run" is a draft with no id — what Send to Test Runner opens. It
 * behaves like any scenario until the user saves it.
 */
import { computed, ref } from "vue";
import { api } from "../api/client";
import type {
  BundleRow,
  ModuleRow,
  ScenarioRow,
  ScenarioRunResponse,
  ScenarioSeedSpec,
  ScenarioStackItem,
  StandinSpec,
} from "../api/types";
import { standinWrites, standinsForRun } from "../utils/standins";
import { useToast } from "@/kit/useToast";
import { readTestRunnerDefaults } from "../stores/uiStore";
import {
  defaultOutputVar,
  describeItem,
  lastRunSummary,
  unsetReads,
} from "../utils/scenario";
import {
  TRACK_LIMIT,
  baselineSeedSpec,
  baselineStatus,
  compareToBaseline,
  makeBaseline,
  parseBaseline,
  trackVars,
  type ScenarioBaseline,
} from "../utils/baseline";

export interface ScenarioDraft {
  id: string | null;
  name: string;
  is_pinned: boolean;
  stack: ScenarioStackItem[];
  pins: Record<string, string>;
  /** Upstream node stand-ins (a Context Loop makes frames). */
  standins: StandinSpec[];
  seeds: ScenarioSeedSpec;
  /** null = follow the stack (last combine's output). */
  output_var: string | null;
}

/** Samples returned in full per run; counts always cover every seed. */
export const SAMPLE_LIMIT = 200;

/** Seeds a new scenario starts with: Settings › Test Runner, else 0..99. */
function defaultSeeds(): ScenarioSeedSpec {
  const d = readTestRunnerDefaults();
  return d.mode === "random" ? { random: true, count: d.count } : { from: d.from, count: d.count };
}

function emptyDraft(name = "Quick run"): ScenarioDraft {
  return { id: null, name, is_pinned: false, stack: [], pins: {}, standins: [], seeds: defaultSeeds(), output_var: null };
}

function draftFromRow(row: ScenarioRow): ScenarioDraft {
  return {
    id: row.id, name: row.name, is_pinned: row.is_pinned,
    stack: row.stack.map((i) => ({ ...i })), pins: { ...row.pins },
    standins: JSON.parse(JSON.stringify(row.standins ?? [])) as StandinSpec[],
    seeds: { ...row.seeds } as ScenarioSeedSpec, output_var: row.output_var,
  };
}

/** The fields that make a draft differ from its saved row. */
function editable(d: ScenarioDraft) {
  return { name: d.name, is_pinned: d.is_pinned, stack: d.stack, pins: d.pins, standins: d.standins, seeds: d.seeds, output_var: d.output_var };
}

export function useScenarioWorkbench() {
  const toast = useToast();

  const modules = ref<ModuleRow[]>([]);
  const bundles = ref<BundleRow[]>([]);
  const scenarios = ref<ScenarioRow[]>([]);
  const loading = ref(false);

  const draft = ref<ScenarioDraft>(emptyDraft());
  /** Snapshot of the draft as last saved/loaded, for the dirty check. */
  const savedJson = ref(JSON.stringify(editable(draft.value)));
  const result = ref<ScenarioRunResponse | null>(null);
  /** The output variable the current result was rendered for. */
  const running = ref(false);
  const saving = ref(false);
  const runError = ref<string | null>(null);

  const dirty = computed(() => JSON.stringify(editable(draft.value)) !== savedJson.value);

  const stackViews = computed(() =>
    draft.value.stack.map((item) => describeItem(item, modules.value, bundles.value)),
  );

  /** Per stack item, the `$vars` it reads that nothing earlier sets. */
  const unset = computed(() =>
    unsetReads(draft.value.stack, modules.value, bundles.value, {
      ...Object.fromEntries(standinWrites(draft.value.standins).map((v) => [v, ""])),
      ...draft.value.pins,
    }),
  );

  const outputVar = computed(() => draft.value.output_var ?? defaultOutputVar(stackViews.value));

  /** The seeds the current result ran on (a baseline rerun can differ from
   *  the draft's own spec). */
  const ranSeeds = ref<ScenarioSeedSpec | null>(null);

  /** The open scenario's stored baseline, if any. */
  const baseline = computed<ScenarioBaseline | null>(() => {
    const id = draft.value.id;
    const row = id ? scenarios.value.find((s) => s.id === id) : undefined;
    return parseBaseline(row?.baseline);
  });

  const diff = computed(() =>
    baseline.value && result.value ? compareToBaseline(baseline.value, result.value) : null,
  );

  /** Pinned re-run progress, or null when idle. */
  const rerun = ref<{ done: number; total: number } | null>(null);

  async function loadLibrary(): Promise<void> {
    loading.value = true;
    try {
      const [mods, bdls, scns] = await Promise.all([
        api.modules.list({}),
        api.bundles.list({}),
        api.scenarios.list(),
      ]);
      modules.value = mods.items;
      bundles.value = bdls.items;
      scenarios.value = scns.items;
    } catch (e) {
      toast.push({ severity: "error", summary: "Couldn't load the library", detail: String(e), life: 4000 });
    } finally {
      loading.value = false;
    }
  }

  function markSaved(): void {
    savedJson.value = JSON.stringify(editable(draft.value));
  }

  function openScenario(row: ScenarioRow): void {
    draft.value = draftFromRow(row);
    markSaved();
    result.value = null;
    ranSeeds.value = null;
    runError.value = null;
  }

  /** Start an unsaved quick run, optionally seeded with one stack item. */
  function newQuickRun(item?: ScenarioStackItem): void {
    const d = emptyDraft();
    if (item) {
      d.stack = [item];
      const view = describeItem(item, modules.value, bundles.value);
      d.name = `Quick run: ${view.name}`;
    }
    draft.value = d;
    markSaved();
    result.value = null;
    ranSeeds.value = null;
    runError.value = null;
  }

  function runRequest(
    d: Pick<ScenarioDraft, "stack" | "pins" | "seeds"> & { standins?: StandinSpec[] | undefined },
    out: string | null,
    base: ScenarioBaseline | null,
    seeds: ScenarioSeedSpec,
  ) {
    return api.testRun({
      stack: d.stack,
      pins: d.pins,
      ...(d.standins?.length ? { standins: standinsForRun(d.standins) } : {}),
      seeds,
      sample_limit: SAMPLE_LIMIT,
      track: trackVars(out, base),
      track_limit: TRACK_LIMIT,
    });
  }

  /** Run the open draft. `seedsOverride` runs other seeds without touching
   *  the draft (used to rerun a baseline's own seeds). */
  async function run(seedsOverride?: ScenarioSeedSpec): Promise<void> {
    if (!draft.value.stack.length || running.value) return;
    running.value = true;
    runError.value = null;
    // The user can open another scenario while a big run is in flight:
    // pin the run to the draft and scenario that started it.
    const started = draft.value;
    const id = started.id;
    const base = baseline.value;
    const seeds = seedsOverride ?? started.seeds;
    try {
      const res = await runRequest(started, outputVar.value, base, seeds);
      if (draft.value === started) {
        result.value = res;
        ranSeeds.value = seeds;
      }
      if (id) {
        // Persist the rail summary without touching the user's unsaved edits.
        const summary = {
          ...lastRunSummary(res),
          baseline: base ? baselineStatus(compareToBaseline(base, res)) : null,
        };
        const row = await api.scenarios.update(id, { last_run: summary });
        scenarios.value = scenarios.value.map((s) => (s.id === id ? row : s));
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (draft.value === started) runError.value = msg;
      toast.push({ severity: "error", summary: "Run failed", detail: msg, life: 4000 });
    } finally {
      running.value = false;
    }
  }

  /** Store the current result as the open scenario's baseline. */
  async function setBaseline(): Promise<void> {
    const id = draft.value.id;
    const res = result.value;
    if (!id || !res) return;
    const snap = makeBaseline(res, outputVar.value, ranSeeds.value ?? draft.value.seeds);
    try {
      const row = await api.scenarios.update(id, {
        baseline: { ...snap },
        last_run: { ...lastRunSummary(res), baseline: baselineStatus(compareToBaseline(snap, res)) },
      });
      scenarios.value = scenarios.value.map((s) => (s.id === id ? row : s));
      toast.push({ severity: "success", summary: "Baseline saved", detail: "Later runs are compared with this one.", life: 2400 });
    } catch (e) {
      toast.push({ severity: "error", summary: "Couldn't save the baseline", detail: String(e), life: 4000 });
    }
  }

  async function clearBaseline(): Promise<void> {
    const id = draft.value.id;
    if (!id) return;
    try {
      const prev = scenarios.value.find((s) => s.id === id)?.last_run ?? null;
      const row = await api.scenarios.update(id, { baseline: null, last_run: prev ? { ...prev, baseline: null } : null });
      scenarios.value = scenarios.value.map((s) => (s.id === id ? row : s));
      toast.push({ severity: "success", summary: "Baseline cleared", life: 1800 });
    } catch (e) {
      toast.push({ severity: "error", summary: "Couldn't clear the baseline", detail: String(e), life: 4000 });
    }
  }

  /** Rerun the baseline's own seeds (for a scenario on random seeds). */
  async function runBaselineSeeds(): Promise<void> {
    if (baseline.value) await run(baselineSeedSpec(baseline.value));
  }

  /** Re-run every pinned scenario as saved and record how each compares
   *  with its baseline. A scenario with a baseline reruns the baseline's
   *  seeds when its own spec is random, so the comparison is seed for seed. */
  async function rerunPinned(): Promise<{ changed: number; total: number }> {
    const pinned = scenarios.value.filter((s) => s.is_pinned);
    let changed = 0;
    rerun.value = { done: 0, total: pinned.length };
    try {
      for (const row of pinned) {
        const base = parseBaseline(row.baseline);
        const views = row.stack.map((item) => describeItem(item, modules.value, bundles.value));
        const out = row.output_var ?? defaultOutputVar(views);
        const seeds = base && "random" in row.seeds ? baselineSeedSpec(base) : (row.seeds as ScenarioSeedSpec);
        try {
          const res = await runRequest(row, out, base, seeds);
          const status = base ? baselineStatus(compareToBaseline(base, res)) : null;
          if (status && !status.same) changed++;
          const updated = await api.scenarios.update(row.id, { last_run: { ...lastRunSummary(res), baseline: status } });
          scenarios.value = scenarios.value.map((s) => (s.id === row.id ? updated : s));
          if (draft.value.id === row.id && !dirty.value) {
            result.value = res;
            ranSeeds.value = seeds;
          }
        } catch (e) {
          toast.push({ severity: "error", summary: `Couldn't run "${row.name}"`, detail: String(e), life: 4000 });
        }
        rerun.value = { done: rerun.value.done + 1, total: pinned.length };
      }
    } finally {
      rerun.value = null;
    }
    toast.push({
      severity: changed ? "warn" : "success",
      summary: changed
        ? `${changed} of ${pinned.length} pinned scenario${pinned.length === 1 ? "" : "s"} changed since their baseline`
        : `Re-ran ${pinned.length} pinned scenario${pinned.length === 1 ? "" : "s"}`,
      life: 3200,
    });
    return { changed, total: pinned.length };
  }

  async function save(): Promise<ScenarioRow | null> {
    saving.value = true;
    try {
      const body = { ...editable(draft.value), name: draft.value.name.trim() || "Untitled scenario" };
      const row = draft.value.id
        ? await api.scenarios.update(draft.value.id, body)
        : await api.scenarios.create({
          ...body,
          last_run: result.value ? { ...lastRunSummary(result.value) } : null,
        });
      draft.value = draftFromRow(row);
      markSaved();
      const others = scenarios.value.filter((s) => s.id !== row.id);
      scenarios.value = [row, ...others].sort(
        (a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.updated_at.localeCompare(a.updated_at),
      );
      toast.push({ severity: "success", summary: "Scenario saved", life: 1800 });
      return row;
    } catch (e) {
      toast.push({ severity: "error", summary: "Couldn't save the scenario", detail: String(e), life: 4000 });
      return null;
    } finally {
      saving.value = false;
    }
  }

  async function remove(id: string): Promise<void> {
    try {
      await api.scenarios.remove(id);
      scenarios.value = scenarios.value.filter((s) => s.id !== id);
      if (draft.value.id === id) newQuickRun();
      toast.push({ severity: "success", summary: "Scenario deleted", life: 1800 });
    } catch (e) {
      toast.push({ severity: "error", summary: "Couldn't delete the scenario", detail: String(e), life: 4000 });
    }
  }

  async function togglePin(row: ScenarioRow): Promise<void> {
    try {
      const updated = await api.scenarios.update(row.id, { is_pinned: !row.is_pinned });
      scenarios.value = scenarios.value
        .map((s) => (s.id === row.id ? updated : s))
        .sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned) || b.updated_at.localeCompare(a.updated_at));
      if (draft.value.id === row.id) {
        draft.value.is_pinned = updated.is_pinned;
        const saved = JSON.parse(savedJson.value) as ReturnType<typeof editable>;
        savedJson.value = JSON.stringify({ ...saved, is_pinned: updated.is_pinned });
      }
    } catch (e) {
      toast.push({ severity: "error", summary: "Couldn't pin the scenario", detail: String(e), life: 4000 });
    }
  }

  return {
    modules, bundles, scenarios, loading,
    draft, dirty, result, running, saving, runError,
    stackViews, outputVar, unset, ranSeeds, baseline, diff, rerun,
    loadLibrary, openScenario, newQuickRun, run, save, remove, togglePin,
    setBaseline, clearBaseline, runBaselineSeeds, rerunPinned,
  };
}

import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../../api/client";
import { _resetAiConfigForTests } from "../../composables/useAiConfig";
import PackCheck from "../PackCheck.vue";
import type { RawPayload } from "../migrations";
import type { WildcardFilesReport } from "../wildcard-files";

vi.mock("../../api/client", () => ({ api: { ai: {
  config: vi.fn(), parallel: vi.fn(), importLines: vi.fn(), importPlan: vi.fn(), importSummary: vi.fn(),
} } }));

const report = {
  plan: [{ id: "v1", name: "hats", domain: "", role: "vocabulary", options: 2, refs: 0, referenced_by: 0, fidelity: "lossy", notes: [], source: "" }],
  notes: [], files: [], wildcards: 1, groups: 0, options: 2, bundles: 0, fix_total: 1,
  fix_lines: [{ option: "o1", wildcard: "v1", name: "hats", source: "cap ${x}", value: "cap ${x}", notes: [] }],
} as unknown as WildcardFilesReport;
const payload = { wildcards: [{ id: "v1", name: "hats", payload: { options: [{ value: "cap" }] } }] } as unknown as RawPayload;

async function open(used = 0) {
  const w = mount(PackCheck, { props: { report, payload, packName: "Mega", busy: false, used } });
  await flushPromises();
  return w;
}

beforeEach(() => {
  _resetAiConfigForTests();
  vi.mocked(api.ai.config).mockResolvedValue({ enabled: true, model: "qwen" } as never);
  vi.mocked(api.ai.parallel).mockResolvedValue({ limit: 2 } as never);
  vi.mocked(api.ai.importLines).mockReset().mockResolvedValue({ fixes: [{ option: "o1", wildcard: "v1", name: "hats", before: "cap ${x}", after: "cap", text: "cap" }], left: [] });
  vi.mocked(api.ai.importPlan).mockReset().mockResolvedValue({ names: [{ id: "v1", before: "hats", after: "Hats and caps" }], groups: [], joins: [], apart: [] });
  vi.mocked(api.ai.importSummary).mockReset().mockResolvedValue({ text: "Hats for portraits.", start: ["v1"] });
});

describe("PackCheck", () => {
  it("stays away while no model is set up", async () => {
    vi.mocked(api.ai.config).mockResolvedValue({ enabled: false, model: "" } as never);
    expect((await open()).find('[data-test="pack-check"]').exists()).toBe(false);
  });

  it("says what it does and who reads the pack before anything is sent", async () => {
    const w = await open();
    expect(w.text()).toContain("Samples of the pack go to qwen");
    expect(api.ai.importPlan).not.toHaveBeenCalled();
  });

  it("lists suggestions and hands over only the ticked ones", async () => {
    const w = await open();
    await w.get('[data-test="pack-check-run"]').trigger("click");
    await flushPromises();
    expect(w.get('[data-test="pack-check-summary"]').text()).toBe("Hats for portraits.");
    await w.get('[data-test="pack-check-start"]').trigger("click");
    expect(w.emitted("show")).toEqual([["v1"]]);
    await w.get('[data-test="pack-check-row"] [role="checkbox"]').trigger("click");
    expect(w.get('[data-test="pack-check-use"]').text()).toBe("Use 1 suggestion");
    await w.get('[data-test="pack-check-use"]').trigger("click");
    const list = w.emitted("use")?.[0]?.[0] as Array<{ kind: string }>;
    expect(list.map((x) => x.kind)).toEqual(["name"]);
  });

  it("keeps what came back when one request fails", async () => {
    vi.mocked(api.ai.importPlan).mockRejectedValue(new Error("no memory"));
    const w = await open();
    await w.get('[data-test="pack-check-run"]').trigger("click");
    await flushPromises();
    expect(w.get('[data-test="pack-check-failed"]').text()).toContain("1 of 3 requests failed: no memory");
    expect(w.findAll('[data-test="pack-check-row"]')).toHaveLength(1);
  });

  it("offers Undo while suggestions are in use", async () => {
    const w = await open(3);
    expect(w.get('[data-test="pack-check-used"]').text()).toContain("3 suggestions in use");
    await w.get('[data-test="pack-check-undo"]').trigger("click");
    expect(w.emitted("undo")).toHaveLength(1);
  });
});

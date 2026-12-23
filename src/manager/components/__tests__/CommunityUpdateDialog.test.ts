import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import type { CommitPayload } from "../../import-export/commit";

const commit = vi.hoisted(() => vi.fn());
vi.mock("../../api/client", () => ({
  api: { importExport: { commit }, communityLinks: { list: async () => ({ links: {} }) } },
}));
vi.mock("@/kit/useToast", () => ({ useToast: () => ({ push: vi.fn() }) }));

import CommunityUpdateDialog from "../CommunityUpdateDialog.vue";
import { useBundleStore } from "../../stores/bundleStore";
import { useCommunityUpdateStore } from "../../stores/communityUpdateStore";
import { useModuleStore } from "../../stores/moduleStore";

const row = (id: string, name: string, value: string, more: Record<string, unknown> = {}) => ({
  id, type: "wildcard", name, description: "", category_id: null, tags: [], is_favorite: false,
  payload: { var_binding: name, options: [{ id: "o1", value, weight: 1 }] }, ...more,
});
let wrap: VueWrapper;

async function update(payload: Record<string, unknown>, library: unknown[]): Promise<CommitPayload> {
  useModuleStore().catalog = library as never;
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
    data: { payload_json: payload, version_number: 2, schema_version: 18 },
  }))));
  wrap = mount(CommunityUpdateDialog, {
    props: { open: true, entry: { entity_id: "aaaa0001", entity_kind: "module", post_slug: "mira/hat", installed_version: 1, latest_version: 2 } },
    global: { stubs: { teleport: true } },
  });
  const button = wrap.findAll("button").find((b) => b.text().includes("Update in place"));
  await button?.trigger("click");
  await vi.waitFor(() => expect(commit).toHaveBeenCalled());
  await flushPromises();
  return commit.mock.calls[0][0] as CommitPayload;
}

describe("CommunityUpdateDialog: updating a pack in place", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    commit.mockReset().mockResolvedValue({ ok: true, undo_entry_id: "x" });
    vi.spyOn(useModuleStore(), "fetchCatalog").mockResolvedValue(undefined as never);
    vi.spyOn(useBundleStore(), "fetchCatalog").mockResolvedValue(undefined as never);
    vi.spyOn(useCommunityUpdateStore(), "check").mockResolvedValue(undefined as never);
  });
  afterEach(() => {
    wrap.unmount();
    vi.unstubAllGlobals();
  });

  it("replaces the item and its changed helpers, keeps both histories, and leaves the user's own picks", async () => {
    const sent = await update({
      schema_version: 2, pack: { main: "eeee0001" },
      wildcards: [
        row("eeee0001", "hat", "@{aaaa0002} fez"),
        row("aaaa0002", "colour", "teal"),
        row("aaaa0003", "coat", "coat"),
        row("aaaa0004", "shoe", "boot"),
        row("aaaa0005", "scarf", "wool"),
      ],
      bundles: [], fixed_values: [], combines: [], derivations: [], constraints: [], categories: [],
    }, [
      row("aaaa0001", "hat", "@{aaaa0002} beret"), // installed under another id than the post's
      row("aaaa0002", "colour", "red"),
      row("aaaa0003", "coat", "coat"), // unchanged
      row("aaaa0004", "shoe", "sandal", { community_post_slug: "ana/shoe", community_version_number: 7 }),
    ]);
    expect(sent.replaces.map((r) => r.id)).toEqual(["aaaa0001", "aaaa0002"]);
    expect(sent.adds.map((a) => a.entity.id)).toEqual(["aaaa0005"]);
    const [hat, colour] = sent.replaces.map((r) => r.new_content as { community_version_number?: number; payload: { history: unknown[] } });
    expect(hat).toMatchObject({ community_post_slug: "mira/hat", community_version_number: 2 });
    expect(hat.payload.history).toHaveLength(1);
    expect(colour.payload.history).toHaveLength(1);
    expect(colour).not.toHaveProperty("community_post_slug");
  });
});

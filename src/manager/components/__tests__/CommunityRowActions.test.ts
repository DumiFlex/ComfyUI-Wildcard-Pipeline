import { beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import type { ModuleRow } from "../../api/types";

const share = vi.fn();
vi.mock("../../import-export/share-store", () => ({ useShareStore: () => ({ share }) }));

// Stub the toast composable (no host mounted in this unit test).
vi.mock("@/kit/useToast", () => ({
  useToast: () => ({ push: vi.fn() }),
}));

import CommunityRowActions from "../CommunityRowActions.vue";
import { useModuleStore } from "../../stores/moduleStore";
import { buildModulePublishable } from "../../import-export/single-row-publish";

function moduleRow(parts: Partial<ModuleRow> & { id: string; name: string }): ModuleRow {
  return {
    type: "wildcard",
    description: "",
    category_id: null,
    tags: [],
    is_favorite: false,
    payload: {},
    ...parts,
  } as unknown as ModuleRow;
}

describe("CommunityRowActions", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    share.mockReset();
  });

  it("Share opens the Share window with the item and the whole library", async () => {
    const row = moduleRow({ id: "aaaa1111", name: "Hair" });
    useModuleStore().catalog = [row];
    const wrap = mount(CommunityRowActions, { props: { row, kind: "module" } });
    await wrap.get("[aria-label='Share Hair']").trigger("click");
    expect(share).toHaveBeenCalledWith(buildModulePublishable(row), [row], []);
    wrap.unmount();
  });
});

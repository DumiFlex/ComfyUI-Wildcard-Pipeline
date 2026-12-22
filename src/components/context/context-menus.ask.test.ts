import { afterEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import type { ModuleEntry } from "../../widgets/_shared";
import { _setAssistantReadyForTests, takeAsk } from "../../extension/ask-assistant";
import { useContextMenus, type ContextMenuActions } from "./context-menus";

const m = { id: "aaaa0001", _uid: "u1", type: "wildcard", enabled: true, meta: { name: "Mood" }, entries: [], payload: {} } as unknown as ModuleEntry;

function menu(tooltip: string) {
  const actions = new Proxy({ conflictTooltip: () => tooltip, warningReport: () => "the report" }, {
    get: (t, k) => Reflect.get(t, k) ?? vi.fn(),
  }) as unknown as ContextMenuActions;
  const state = { value: ref({ version: 1, modules: [m] }) } as unknown as Parameters<typeof useContextMenus>[0];
  const menus = useContextMenus(state, actions);
  return menus;
}
type Item = { label?: string; onSelect?: () => void };
function items(tooltip: string): Item[] {
  const menus = menu(tooltip);
  menus.openContextMenu(new MouseEvent("contextmenu"), m, 0);
  return (menus.ctxMenu.value?.items ?? []) as Item[];
}

describe("Ask about this warning", () => {
  afterEach(() => { _setAssistantReadyForTests(null); vi.restoreAllMocks(); });

  it("shows on a row with a warning while the assistant is on, and hands the row over", () => {
    _setAssistantReadyForTests(true);
    vi.spyOn(window, "open").mockReturnValue(null);
    const ask = items("writes $mood twice").find((i) => i.label === "Ask about this warning");
    expect(ask).toBeTruthy();
    ask?.onSelect?.();
    expect(takeAsk()).toMatchObject({ name: "the warning on Mood", text: "the report" });
  });

  it("stays away without a warning, or without the assistant", () => {
    _setAssistantReadyForTests(true);
    expect(items("").some((i) => i.label === "Ask about this warning")).toBe(false);
    _setAssistantReadyForTests(false);
    expect(items("w").some((i) => i.label === "Ask about this warning")).toBe(false);
  });
});

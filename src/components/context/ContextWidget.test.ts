import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import ContextWidget from "./ContextWidget.vue";
import { baseCodename } from "../../extension/node-codename";
import { _resetForTests as resetDriftStore } from "./drift-store";
import { currentFrame } from "../context-loop/frame-cursor";

beforeEach(() => {
  // Phase 5.5.4 — the picker now fetches the library on mount. Stub
  // global `fetch` so component tests don't hit a real server. Default
  // returns an empty list; per-test overrides as needed.
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    if (typeof url === "string" && url.includes("/wp/api/modules/list")) {
      return new Response(JSON.stringify({ items: [], total: 0 }), { status: 200 });
    }
    return new Response("{}", { status: 200 });
  }));
});

afterEach(() => {
  // Modals teleport to body — strip leftover overlays between tests.
  while (document.body.firstChild) document.body.removeChild(document.body.firstChild);
  vi.unstubAllGlobals();
});

const moduleJson = (vars: Array<{ name: string; value: string }>): string =>
  JSON.stringify({
    version: 1,
    modules: [
      {
        id: "m1",
        type: "fixed_values",
        enabled: true,
        meta: { name: "test mod", description: "", tags: [] },
        entries: vars.map((v) => ({ variable_name: v.name, value: v.value })),
      },
    ],
  });

describe("ContextWidget.vue", () => {
  it("renders an empty state when no modules", () => {
    const wrapper = mount(ContextWidget, {
      props: { nodeId: 1, initialJson: '{"version":1,"modules":[]}', upstreamVars: [], onChange: () => {} },
    });
    // Empty hero shows the "No modules yet" title + the "Add module" CTA.
    expect(wrapper.find('[data-test="context-empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("No modules yet");
    expect(wrapper.text()).toContain("Add module");
  });

  it("opens the library picker and surfaces it in the DOM", async () => {
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 2, initialJson: '{"version":1,"modules":[]}', upstreamVars: [], onChange: () => {} },
    });
    await wrapper.find('[data-testid="open-picker"]').trigger("click");
    await wrapper.vm.$nextTick();
    // Phase 5.5.4 — picker is now a library browser, not a "kind chooser".
    // It teleports its modal to <body> and renders a search input + tab strip.
    const search = document.querySelector('[data-testid="picker-search"]');
    expect(search).not.toBeNull();
    const allTab = document.querySelector('[data-test="picker-tab-all"]');
    expect(allTab).not.toBeNull();
  });

  it("renders a summary line per module — first 2 vars + '+N more' for the rest", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 3,
        initialJson: moduleJson([
          { name: "style", value: "noir" },
          { name: "subject", value: "fox" },
          { name: "mood", value: "calm" },
          { name: "light", value: "soft" },
        ]),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const summary = wrapper.find(".wp-summary");
    expect(summary.exists()).toBe(true);
    expect(summary.text()).toBe("$style, $subject, +2 more");
  });

  it("module name renders read-only as text (not an input)", () => {
    const wrapper = mount(ContextWidget, {
      props: { nodeId: 4, initialJson: moduleJson([]), upstreamVars: [], onChange: () => {} },
    });
    expect(wrapper.find("input.wp-module-name").exists()).toBe(false);
    expect(wrapper.find(".wp-module-name").text()).toBe("test mod");
  });

  it("summary line is read-only — not a button, no click handler", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 5,
        initialJson: moduleJson([{ name: "style", value: "noir" }]),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const summary = wrapper.find(".wp-summary");
    expect(summary.exists()).toBe(true);
    // Read-only div, not a button — edit access is via right-click → Edit
    // or Enter on the focused card.
    expect(summary.element.tagName).toBe("DIV");
  });

  // B1: meta line var-token highlighting (mockup v5 lines 682, 697, 712, 723, 734)
  it("renders variable names in summary as .var-tok spans with kind-color class", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 6,
        initialJson: moduleJson([
          { name: "style", value: "noir" },
          { name: "subject", value: "fox" },
        ]),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const summary = wrapper.find(".wp-summary");
    // Each $var token gets its own span, color-classed via varColorClass.
    const tokens = summary.findAll(".var-tok");
    expect(tokens.length).toBe(2);
    expect(tokens[0].text()).toBe("$style");
    expect(tokens[1].text()).toBe("$subject");
    // Color class hashes the binding name (without leading $).
    expect(tokens[0].classes().some((c) => /^var-\d+$/.test(c))).toBe(true);
    expect(tokens[1].classes().some((c) => /^var-\d+$/.test(c))).toBe(true);
    // Concatenated text still matches the legacy summary string so existing
    // tests + screen-reader output stay equivalent.
    expect(summary.text()).toBe("$style, $subject");
  });

  it("renders wildcard summary with binding token + opt count as separate spans", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 7,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            {
              id: "wc1",
              type: "wildcard",
              enabled: true,
              meta: { name: "hair_style" },
              entries: [],
              payload: { var_binding: "hair_style", options: [{}, {}, {}] },
            },
          ],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const summary = wrapper.find(".wp-summary");
    const tokens = summary.findAll(".var-tok");
    expect(tokens.length).toBe(1);
    expect(tokens[0].text()).toBe("$hair_style");
    expect(summary.text()).toContain("3 options");
  });
});

describe("ContextWidget drift dot", () => {
  it("renders wp-mod-dot--drift when embedded hash differs from live hash", async () => {
    // Reset the shared drift-store singleton so refCount + hashes don't leak
    // from earlier tests in this file (those mounts never call wrapper.unmount).
    resetDriftStore();

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          // Live hash differs from embedded → drift.
          return new Response(JSON.stringify({ hashes: { aaaaaaaa: { type: "wildcard", payload_hash: "h-LIVE" } } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "aaaaaaaa",
          type: "wildcard",
          enabled: true,
          meta: { name: "wc", description: "", tags: [] },
          entries: [],
          payload: { options: [] },
          payload_hash: "h-EMBEDDED",
        },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 99, initialJson, upstreamVars: [], onChange: () => {} },
    });

    // Wait for the store's first poll to land.
    await vi.waitFor(() => {
      expect(wrapper.find(".wp-mod-dot--drift").exists()).toBe(true);
    });

    // Sanity: missing dot must NOT also render — uuid is in library.
    expect(wrapper.find(".wp-mod-dot--missing").exists()).toBe(false);
    wrapper.unmount();
  });

  it("shows drift for an empty-hash module whose uuid IS in the live library", async () => {
    // Repro: a workflow whose embedded module carries payload_hash "" (a
    // malformed/legacy/builder-emitted copy) but whose uuid exists in the
    // library. It must NOT be treated as inline/verdict-less — surface it as
    // drift so the bulk "refresh drifted" button can relink it.
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          return new Response(JSON.stringify({ hashes: { bbbbbbbb: { type: "wildcard", payload_hash: "h-LIVE" } } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "bbbbbbbb", type: "wildcard", enabled: true,
          meta: { name: "wc", description: "", tags: [] }, entries: [],
          payload: { options: [] }, payload_hash: "",
        },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 98, initialJson, upstreamVars: [], onChange: () => {} },
    });
    await vi.waitFor(() => {
      expect(wrapper.find(".wp-mod-dot--drift").exists()).toBe(true);
    });
    expect(wrapper.find(".wp-mod-dot--missing").exists()).toBe(false);
    wrapper.unmount();
  });

  it("leaves a genuinely inline module (empty hash, uuid NOT in library) verdict-less", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          return new Response(JSON.stringify({ hashes: { somethingelse: { type: "wildcard", payload_hash: "h-LIVE" } } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "cccccccc", type: "wildcard", enabled: true,
          meta: { name: "inline", description: "", tags: [] }, entries: [],
          payload: { options: [] }, payload_hash: "",
        },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 97, initialJson, upstreamVars: [], onChange: () => {} },
    });
    // Give the poll a beat to land, then assert no drift/missing badges.
    await flushPromises();
    await flushPromises();
    expect(wrapper.find(".wp-mod-dot--drift").exists()).toBe(false);
    expect(wrapper.find(".wp-mod-dot--missing").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("ContextWidget bulk refresh", () => {
  it("hides the bulk button when no module is drifted", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          return new Response(JSON.stringify({ hashes: { aaaaaaaa: { type: "wildcard", payload_hash: "h-A" }, bbbbbbbb: { type: "wildcard", payload_hash: "h-B" } } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "a" }, entries: [], payload: {}, payload_hash: "h-A" },
        { id: "bbbbbbbb", type: "wildcard", enabled: true, meta: { name: "b" }, entries: [], payload: {}, payload_hash: "h-B" },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 100, initialJson, upstreamVars: [], onChange: () => {} },
    });

    // Wait for the store's first poll. With both synced, no drift dots
    // and the bulk button stays hidden.
    await vi.waitFor(() => {
      const dots = wrapper.findAll(".wp-mod-dot--drift");
      expect(dots.length).toBe(0);
    });
    expect(wrapper.find('[data-testid="bulk-refresh-drifted"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it("shows the bulk button with the drifted count when at least one drifts", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          // Both embedded hashes differ from live → both drifted.
          return new Response(JSON.stringify({ hashes: { aaaaaaaa: { type: "wildcard", payload_hash: "live-A" }, bbbbbbbb: { type: "wildcard", payload_hash: "live-B" } } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "a" }, entries: [], payload: {}, payload_hash: "h-A" },
        { id: "bbbbbbbb", type: "wildcard", enabled: true, meta: { name: "b" }, entries: [], payload: {}, payload_hash: "h-B" },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 101, initialJson, upstreamVars: [], onChange: () => {} },
    });

    await vi.waitFor(() => {
      const btn = wrapper.find('[data-testid="bulk-refresh-drifted"]');
      expect(btn.exists()).toBe(true);
      // Tight match — guards against off-by-one + label-format regressions.
      expect(btn.text()).toContain("refresh 2 drifted");
    });
    wrapper.unmount();
  });

  it("clears the drift dot + propagates onChange after bulk refresh", async () => {
    resetDriftStore();

    // Stub flow:
    //   hashes poll  → returns { aaaaaaaa: "live-A" } so the embedded
    //                  hash "embedded-A" lights up the drift dot.
    //   embed-bundle → returns the live snapshot whose payload_hash
    //                  matches the live hash, so after merge + the
    //                  forceRefresh follow-up the dot clears.
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          return new Response(JSON.stringify({ hashes: { aaaaaaaa: { type: "wildcard", payload_hash: "live-A" } } }), { status: 200 });
        }
        if (typeof url === "string" && url.endsWith("/embed-bundle")) {
          const body = JSON.parse(String(init?.body ?? "{}")) as { uuids: string[] };
          expect(body.uuids).toEqual(["aaaaaaaa"]);
          return new Response(
            JSON.stringify({
              snapshots: {
                aaaaaaaa: {
                  snapshot_version: 1,
                  uuid: "aaaaaaaa",
                  type: "wildcard",
                  name: "a",
                  payload: { options: ["fresh"] },
                  payload_hash: "live-A",
                  source: { kind: "user" },
                },
              },
              pickOrder: ["aaaaaaaa"],
            }),
            { status: 200 },
          );
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "a" }, entries: [], payload: { options: ["old"] }, payload_hash: "embedded-A" },
      ],
    });

    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 110, initialJson, upstreamVars: [], onChange },
    });

    // Drift dot lights up on the first poll.
    await vi.waitFor(() => {
      expect(wrapper.find(".wp-mod-dot--drift").exists()).toBe(true);
    });
    onChange.mockClear();           // ignore initial-mount onChange noise

    // Click the bulk-refresh button. It calls refreshAllDrifted, which
    // exercises the same merge code path refreshOne uses (single-uuid
    // batched fetch + map-replace mutation + forceRefresh).
    await wrapper.find('[data-testid="bulk-refresh-drifted"]').trigger("click");

    await vi.waitFor(() => {
      expect(wrapper.find(".wp-mod-dot--drift").exists()).toBe(false);
    });
    // Deep watcher caught the array reassignment + propagated to onChange.
    expect(onChange).toHaveBeenCalled();
    wrapper.unmount();
  });

  it("hides the Refresh menu item entirely for synced entries", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          // Synced — embedded hash matches live, no drift.
          return new Response(JSON.stringify({ hashes: { aaaaaaaa: "h-A" } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "a" }, entries: [], payload: {}, payload_hash: "h-A" },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 120, initialJson, upstreamVars: [], onChange: () => {} },
    });

    // Wait for the store's first poll so isDrifted has a definitive answer.
    await vi.waitFor(() => {
      const dots = wrapper.findAll(".wp-mod-dot--drift");
      expect(dots.length).toBe(0);
    });

    // Right-click the card to open the context menu.
    await wrapper.find('[data-module-id="aaaaaaaa"]').trigger("contextmenu");
    await flushPromises();

    // ContextMenu teleports to <body>, so query the real DOM. Refresh
    // entry is conditionally pushed (matching Save's pattern) and must
    // be absent for synced modules.
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    expect(items.length).toBeGreaterThan(0);
    const refresh = items.find((el) => el.textContent?.includes("Refresh from library"));
    expect(refresh, "Refresh from library should be hidden for synced entries").toBeUndefined();
    wrapper.unmount();
  });

  it("shows the Refresh menu item for drifted entries", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          return new Response(JSON.stringify({ hashes: { aaaaaaaa: { type: "wildcard", payload_hash: "live-A" } } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "a" }, entries: [], payload: {}, payload_hash: "embedded-A" },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 121, initialJson, upstreamVars: [], onChange: () => {} },
    });

    await vi.waitFor(() => {
      expect(wrapper.find(".wp-mod-dot--drift").exists()).toBe(true);
    });

    await wrapper.find('[data-module-id="aaaaaaaa"]').trigger("contextmenu");
    await flushPromises();

    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const refresh = items.find((el) => el.textContent?.includes("Refresh from library"));
    expect(refresh, "Refresh from library should appear for drifted entries").toBeTruthy();
    expect(refresh!.classList.contains("wp-ctxmenu__item--disabled")).toBe(false);
    wrapper.unmount();
  });
});

describe("ContextWidget bundle ops via ctxmenu", () => {
  // Destructive bundle ops (remove / reset / save-to-library) gate on
  // a confirm dialog when `confirmDestructiveBundle` is true (production
  // default). These tests assert the underlying op fires, not the
  // dialog UX, so reset the settings state to test defaults (confirm
  // disabled) before each test.
  beforeEach(async () => {
    const { _resetDisplayStateForTesting } = await import("../../extension/settings");
    _resetDisplayStateForTesting();
  });

  it("Wrap into new bundle creates bundle named after the module + stamps bundle_origin", async () => {
    resetDriftStore();
    const fetchSpy = vi.fn(async (url: string, init?: RequestInit) => {
      if (typeof url === "string" && url.includes("/wp/api/bundles") && init?.method === "POST") {
        const body = JSON.parse(init.body as string);
        return new Response(JSON.stringify({
          id: "bn_new", name: body.name, description: "", color: null,
          category_id: null, tags: [], is_favorite: false,
          children: body.children, payload_hash: "ph1", version: 1,
          created_at: "", updated_at: "",
        }), { status: 201 });
      }
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchSpy);

    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "aaaaaaaa", type: "wildcard", enabled: true,
          meta: { name: "Hair" }, entries: [],
          payload: { var_binding: "hair", options: [] }, payload_hash: "h-A",
        },
      ],
    });
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 300, initialJson, upstreamVars: [], onChange },
    });
    await flushPromises();
    onChange.mockClear();

    await wrapper.find('[data-module-id="aaaaaaaa"]').trigger("contextmenu");
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const wrap = items.find((el) => el.textContent?.includes("Wrap into new bundle"));
    expect(wrap, "Wrap item should appear for unbundled module").toBeTruthy();
    wrap!.click();
    await flushPromises();

    const postCall = fetchSpy.mock.calls.find(
      ([u, i]) => typeof u === "string" && u.includes("/wp/api/bundles") && (i as RequestInit | undefined)?.method === "POST",
    );
    expect(postCall, "POST /wp/api/bundles fired").toBeTruthy();
    expect(onChange).toHaveBeenCalled();
    const calls = onChange.mock.calls;
    const last = calls[calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    expect(parsed.bundles).toHaveLength(1);
    expect(parsed.bundles[0].library_id).toBe("bn_new");
    expect(parsed.bundles[0].name).toBe("Hair");  // derived from m.meta.name
    expect(parsed.modules[0].bundle_origin).toBe(parsed.bundles[0]._uid);
    wrapper.unmount();
  });

  it("Save changes to library PUTs current children", async () => {
    resetDriftStore();
    const fetchSpy = vi.fn(async (url: string, init?: RequestInit) => {
      if (typeof url === "string" && url.includes("/wp/api/bundles/bn_existing") && init?.method === "PUT") {
        const body = JSON.parse(init.body as string);
        return new Response(JSON.stringify({
          id: "bn_existing", name: "Existing", description: "", color: null,
          category_id: null, tags: [], is_favorite: false,
          children: body.children, payload_hash: "ph2", version: 2,
          created_at: "", updated_at: "",
        }), { status: 200 });
      }
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("confirm", vi.fn(() => true));

    const bundleUid = "buid12345678";
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "cccccccc", type: "wildcard", enabled: true,
          meta: { name: "EditedChild" }, entries: [],
          payload: { var_binding: "v", options: [{ id: "o1", value: "x", weight: 1 }] },
          payload_hash: "h-edited", bundle_origin: bundleUid,
        },
      ],
      bundles: [
        {
          _uid: bundleUid, library_id: "bn_existing",
          start_idx: 0, end_idx: 0, enabled: true, collapsed: false,
          inserted_at_hash: "ph1", name: "Existing", color: null,
        },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 301, initialJson, upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();

    const header = document.querySelector(`[data-bundle-uid="${bundleUid}"][data-bundle-header]`);
    expect(header, "bundle header rendered").toBeTruthy();
    header!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const save = items.find((el) => el.textContent?.includes("Push to library"));
    expect(save, "Push to library item present").toBeTruthy();
    save!.click();
    await flushPromises();

    // New flow: ctx menu opens PushBundleToLibraryModal; user clicks
    // "Update existing" to commit the PUT.
    const modal = document.querySelector('[data-test="pbtl"]');
    expect(modal, "push-to-library bundle modal rendered").toBeTruthy();
    const updateBtn = document.querySelector('[data-test="pbtl-update"]') as HTMLButtonElement | null;
    expect(updateBtn, "Update existing button present").toBeTruthy();
    updateBtn!.click();
    await flushPromises();

    const putCall = fetchSpy.mock.calls.find(
      ([u, i]) => typeof u === "string" && u.includes("/wp/api/bundles/bn_existing") && (i as RequestInit | undefined)?.method === "PUT",
    );
    expect(putCall, "PUT /wp/api/bundles/bn_existing fired").toBeTruthy();
    const sentBody = JSON.parse((putCall![1] as RequestInit).body as string);
    expect(sentBody.children).toHaveLength(1);
    expect(sentBody.children[0].id).toBe("cccccccc");
    expect(sentBody.children[0].payload_hash).toBe("h-edited");
    wrapper.unmount();
  });

  it("Reset to library snapshot replaces children with library state", async () => {
    resetDriftStore();
    const libraryChildren = [
      {
        id: "lib_child", type: "wildcard", enabled: true,
        meta: { name: "LibraryName" }, entries: [],
        payload: { var_binding: "v", options: [] }, payload_hash: "h-lib",
      },
    ];
    const fetchSpy = vi.fn(async (url: string, init?: RequestInit) => {
      if (typeof url === "string" && url.match(/\/wp\/api\/bundles\/bn_reset$/) && (!init || init.method === "GET")) {
        return new Response(JSON.stringify({
          id: "bn_reset", name: "ResetMe", description: "", color: null,
          category_id: null, tags: [], is_favorite: false,
          children: libraryChildren, payload_hash: "ph-lib", version: 3,
          created_at: "", updated_at: "",
        }), { status: 200 });
      }
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchSpy);
    vi.stubGlobal("confirm", vi.fn(() => true));

    const bundleUid = "buid87654321";
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "dddddddd", type: "wildcard", enabled: true,
          meta: { name: "LocallyEdited" }, entries: [],
          payload: { var_binding: "v", options: [{ id: "o2", value: "y", weight: 2 }] },
          payload_hash: "h-edited", bundle_origin: bundleUid,
        },
      ],
      bundles: [
        {
          _uid: bundleUid, library_id: "bn_reset",
          start_idx: 0, end_idx: 0, enabled: true, collapsed: false,
          inserted_at_hash: "ph-old", name: "ResetMe", color: null,
        },
      ],
    });
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 302, initialJson, upstreamVars: [], onChange },
    });
    await flushPromises();
    onChange.mockClear();

    const header = document.querySelector(`[data-bundle-uid="${bundleUid}"][data-bundle-header]`);
    expect(header).toBeTruthy();
    header!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const reset = items.find((el) => el.textContent?.includes("Reset to library snapshot"));
    expect(reset).toBeTruthy();
    reset!.click();
    await flushPromises();

    expect(onChange).toHaveBeenCalled();
    const calls = onChange.mock.calls;
    const last = calls[calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    expect(parsed.modules).toHaveLength(1);
    expect(parsed.modules[0].id).toBe("lib_child");
    expect(parsed.modules[0].meta.name).toBe("LibraryName");
    expect(parsed.modules[0].payload_hash).toBe("h-lib");
    expect(parsed.bundles[0].inserted_at_hash).toBe("ph-lib");
    wrapper.unmount();
  });

  it("Reset REFUSES (keeps children) when the instance isn't library-linked", async () => {
    resetDriftStore();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 200 })));
    const bundleUid = "buidEMPTY001";
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "dddddddd", type: "wildcard", enabled: true,
          meta: { name: "LocallyEdited" }, entries: [],
          payload: { var_binding: "v", options: [{ id: "o2", value: "y", weight: 2 }] },
          payload_hash: "h-edited", bundle_origin: bundleUid,
        },
      ],
      bundles: [
        {
          _uid: bundleUid, library_id: "", start_idx: 0, end_idx: 0,
          enabled: true, collapsed: false, inserted_at_hash: "", name: "Unlinked", color: null,
        },
      ],
    });
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 305, initialJson, upstreamVars: [], onChange },
    });
    await flushPromises();
    onChange.mockClear();

    const header = document.querySelector(`[data-bundle-uid="${bundleUid}"][data-bundle-header]`);
    expect(header).toBeTruthy();
    header!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const reset = items.find((el) => el.textContent?.includes("Reset to library snapshot"));
    expect(reset).toBeTruthy();
    reset!.click();
    await flushPromises();

    // Refused — the live child is untouched, no destructive empty commit.
    expect(wrapper.find('[data-module-id="dddddddd"]').exists()).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it("Reset REFUSES (keeps children) when the library snapshot comes back empty", async () => {
    resetDriftStore();
    const fetchSpy = vi.fn(async (url: string, init?: RequestInit) => {
      if (typeof url === "string" && url.match(/\/wp\/api\/bundles\/bn_empty$/) && (!init || init.method === "GET")) {
        return new Response(JSON.stringify({
          id: "bn_empty", name: "EmptySnap", description: "", color: null,
          category_id: null, tags: [], is_favorite: false,
          children: [], payload_hash: "ph-empty", version: 1, created_at: "", updated_at: "",
        }), { status: 200 });
      }
      return new Response("{}", { status: 200 });
    });
    vi.stubGlobal("fetch", fetchSpy);
    const bundleUid = "buidEMPTY002";
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "dddddddd", type: "wildcard", enabled: true,
          meta: { name: "LocallyEdited" }, entries: [],
          payload: { var_binding: "v", options: [{ id: "o2", value: "y", weight: 2 }] },
          payload_hash: "h-edited", bundle_origin: bundleUid,
        },
      ],
      bundles: [
        {
          _uid: bundleUid, library_id: "bn_empty", start_idx: 0, end_idx: 0,
          enabled: true, collapsed: false, inserted_at_hash: "ph-old", name: "EmptySnap", color: null,
        },
      ],
    });
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 306, initialJson, upstreamVars: [], onChange },
    });
    await flushPromises();
    onChange.mockClear();

    const header = document.querySelector(`[data-bundle-uid="${bundleUid}"][data-bundle-header]`);
    expect(header).toBeTruthy();
    header!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const reset = items.find((el) => el.textContent?.includes("Reset to library snapshot"));
    expect(reset).toBeTruthy();
    reset!.click();
    await flushPromises();

    // The empty snapshot must NOT wipe the live child.
    expect(wrapper.find('[data-module-id="dddddddd"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("Reset re-adds children removed since insert (bundle end_idx grew via reconcile)", async () => {
    resetDriftStore();
    // Library has TWO children; in-graph bundle currently has ONE
    // (user removed the second via removeModule which shrank end_idx).
    const libraryChildren = [
      {
        id: "lib_c1", type: "wildcard", enabled: true,
        meta: { name: "Original1" }, entries: [],
        payload: { var_binding: "v1", options: [] }, payload_hash: "h1",
      },
      {
        id: "lib_c2", type: "wildcard", enabled: true,
        meta: { name: "Original2" }, entries: [],
        payload: { var_binding: "v2", options: [] }, payload_hash: "h2",
      },
    ];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (typeof url === "string" && url.match(/\/wp\/api\/bundles\/bn_restore$/) && (!init || init.method === "GET")) {
        return new Response(JSON.stringify({
          id: "bn_restore", name: "RestoreMe", description: "", color: null,
          category_id: null, tags: [], is_favorite: false,
          children: libraryChildren, payload_hash: "ph-lib", version: 1,
          created_at: "", updated_at: "",
        }), { status: 200 });
      }
      return new Response("{}", { status: 200 });
    }));
    vi.stubGlobal("confirm", vi.fn(() => true));

    const bundleUid = "buidrestoreXX";
    // Only one child in the current bundle (the second was removed).
    // end_idx therefore shrunk to 0 via removeModule's reconcile path.
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "lib_c1", type: "wildcard", enabled: true,
          meta: { name: "Original1" }, entries: [],
          payload: { var_binding: "v1", options: [] }, payload_hash: "h1",
          bundle_origin: bundleUid,
        },
      ],
      bundles: [
        {
          _uid: bundleUid, library_id: "bn_restore",
          start_idx: 0, end_idx: 0, enabled: true, collapsed: false,
          inserted_at_hash: "ph-old", name: "RestoreMe", color: null,
        },
      ],
    });
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 303, initialJson, upstreamVars: [], onChange },
    });
    await flushPromises();
    onChange.mockClear();

    const header = document.querySelector(`[data-bundle-uid="${bundleUid}"][data-bundle-header]`);
    expect(header).toBeTruthy();
    header!.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const reset = items.find((el) => el.textContent?.includes("Reset to library snapshot"));
    expect(reset).toBeTruthy();
    reset!.click();
    await flushPromises();

    const calls = onChange.mock.calls;
    const last = calls[calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    // Library had 2 children; reset should restore both.
    expect(parsed.modules).toHaveLength(2);
    expect(parsed.modules.map((m: { id: string }) => m.id)).toEqual(["lib_c1", "lib_c2"]);
    expect(parsed.bundles[0].start_idx).toBe(0);
    expect(parsed.bundles[0].end_idx).toBe(1);
    wrapper.unmount();
  });
});

describe("ContextWidget Hold toggle via ctxmenu", () => {
  beforeEach(() => {
    // Hold is base-level; pin the shared frame cursor to base so the
    // menu item isn't disabled by a leftover edit-frame from another test.
    currentFrame.value = null;
  });
  afterEach(() => {
    currentFrame.value = null;
  });

  it("Hold across run stamps seed_scope=hold; reopening offers Release hold which flips back to vary", async () => {
    resetDriftStore();
    const onChange = vi.fn();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "aaaaaaaa", type: "wildcard", enabled: true,
          meta: { name: "Hair" }, entries: [],
          payload: { options: [], var_binding: "hair" }, payload_hash: "h-A",
        },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 410, initialJson, upstreamVars: [], onChange },
    });
    await flushPromises();
    onChange.mockClear();

    // Un-held module → item reads "Hold across run" and is enabled.
    await wrapper.find('[data-module-id="aaaaaaaa"]').trigger("contextmenu");
    await flushPromises();
    let items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const hold = items.find((el) => el.textContent?.includes("Hold across run"));
    expect(hold, "Hold item should appear for a wildcard row").toBeTruthy();
    expect(hold!.classList.contains("wp-ctxmenu__item--disabled")).toBe(false);
    hold!.click();
    await flushPromises();

    const afterHold = onChange.mock.calls[onChange.mock.calls.length - 1][0] as string;
    expect(JSON.parse(afterHold).modules[0].instance.seed_scope).toBe("hold");

    // Held module → label swaps to "Release hold"; clicking it varies again.
    await wrapper.find('[data-module-id="aaaaaaaa"]').trigger("contextmenu");
    await flushPromises();
    items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const release = items.find((el) => el.textContent?.includes("Release hold"));
    expect(release, "Held row should offer Release hold").toBeTruthy();
    release!.click();
    await flushPromises();

    const afterRelease = onChange.mock.calls[onChange.mock.calls.length - 1][0] as string;
    expect(JSON.parse(afterRelease).modules[0].instance.seed_scope).toBe("vary");
    wrapper.unmount();
  });

  it("No repeats across frames replaces Hold, and is offered on wildcards only", async () => {
    resetDriftStore();
    const onChange = vi.fn();
    const row = (id: string, type: string, instance: object) => ({
      id, type, enabled: true, meta: { name: id }, entries: [], payload: { options: [], var_binding: "x", template: "" }, instance,
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 413, upstreamVars: [], onChange,
        initialJson: JSON.stringify({ version: 1, modules: [
          row("aaaaaaaa", "wildcard", { seed_scope: "hold" }), row("bbbbbbbb", "combine", {}),
        ] }),
      },
    });
    await flushPromises();
    const open = async (id: string) => {
      await wrapper.find(`[data-module-id="${id}"]`).trigger("contextmenu");
      await flushPromises();
      return Array.from(document.querySelectorAll<HTMLElement>(".wp-ctxmenu__item"));
    };
    const saved = () => JSON.parse(onChange.mock.calls.at(-1)?.[0] as string).modules[0].instance;
    (await open("aaaaaaaa")).find((el) => el.textContent?.includes("No repeats across frames"))?.click();
    await flushPromises();
    expect(saved()).toMatchObject({ no_repeat: true, seed_scope: "vary" });
    (await open("aaaaaaaa")).find((el) => el.textContent?.includes("Hold across run"))?.click();
    await flushPromises();
    expect(saved().seed_scope).toBe("hold");
    expect(saved()).not.toHaveProperty("no_repeat");
    expect((await open("bbbbbbbb")).some((el) => el.textContent?.includes("No repeats"))).toBe(false);
    wrapper.unmount();
  });

  it("Roll in order replaces No repeats, and offers to fix a random seed", async () => {
    resetDriftStore();
    const onChange = vi.fn();
    const onIncrementSeed = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 414, upstreamVars: [], onChange, onIncrementSeed, randomSeed: "control",
        initialJson: JSON.stringify({ version: 1, modules: [{
          id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "hat" }, entries: [],
          payload: { options: [], var_binding: "hat" }, instance: { no_repeat: true },
        }] }),
      },
    });
    await flushPromises();
    const item = async (label: string) => {
      await wrapper.find('[data-module-id="aaaaaaaa"]').trigger("contextmenu");
      await flushPromises();
      return Array.from(document.querySelectorAll<HTMLElement>(".wp-ctxmenu__item"))
        .find((el) => el.textContent?.includes(label));
    };
    expect(await item("Set the seed to increment")).toBeUndefined();
    (await item("Roll in order"))?.click();
    await flushPromises();
    const saved = JSON.parse(onChange.mock.calls.at(-1)?.[0] as string).modules[0].instance;
    expect(saved).toEqual({ in_order: true });
    (await item("Set the seed to increment"))?.click();
    expect(onIncrementSeed).toHaveBeenCalledOnce();
    await wrapper.setProps({ randomSeed: null });
    expect(await item("Set the seed to increment")).toBeUndefined();
    expect(await item("Roll at random")).toBeDefined();
    wrapper.unmount();
  });

  it("disables the Hold item when a loop edit-frame is active (hold is base-only)", async () => {
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "aaaaaaaa", type: "wildcard", enabled: true,
          meta: { name: "Hair" }, entries: [],
          payload: { options: [], var_binding: "hair" }, payload_hash: "h-A",
        },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 412, initialJson, upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();
    currentFrame.value = 0; // user is editing frame #0 of a loop

    await wrapper.find('[data-module-id="aaaaaaaa"]').trigger("contextmenu");
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    const hold = items.find((el) => el.textContent?.includes("Hold across run"));
    expect(hold, "Hold item still present while a frame is active").toBeTruthy();
    expect(hold!.classList.contains("wp-ctxmenu__item--disabled")).toBe(true);
    wrapper.unmount();
  });

  it("omits the Hold item for a constraint row (seed_scope not honored)", async () => {
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "Hair" }, entries: [], payload: { options: [], var_binding: "hair" } },
        { id: "bbbbbbbb", type: "wildcard", enabled: true, meta: { name: "Outfit" }, entries: [], payload: { options: [], var_binding: "outfit" } },
        {
          id: "cccccccc", type: "constraint", enabled: true,
          meta: { name: "Hair × Outfit" }, entries: [],
          payload: {
            source_wildcard_id: "aaaaaaaa", target_wildcard_id: "bbbbbbbb",
            matrix: { blonde: { casual: { mode: "allow", factor: 1 } } }, exceptions: [],
          }, payload_hash: "h",
        },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 411, initialJson, upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();

    await wrapper.find('[data-module-id="cccccccc"]').trigger("contextmenu");
    await flushPromises();
    const items = Array.from(document.querySelectorAll(".wp-ctxmenu__item")) as HTMLElement[];
    expect(items.length).toBeGreaterThan(0);
    expect(items.find((el) => el.textContent?.includes("Hold across run"))).toBeUndefined();
    expect(items.find((el) => el.textContent?.includes("Release hold"))).toBeUndefined();
    wrapper.unmount();
  });
});

describe("ContextWidget summaryFor — constraint", () => {
  it("renders $src → $tgt · NxM with sibling lookup", async () => {
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "aaaaaaaa", type: "wildcard", enabled: true,
          meta: { name: "Hair Color" }, entries: [],
          payload: { options: [], var_binding: "hair_color" },
        },
        {
          id: "bbbbbbbb", type: "wildcard", enabled: true,
          meta: { name: "Outfit" }, entries: [],
          payload: { options: [], var_binding: "outfit" },
        },
        {
          id: "cccccccc", type: "constraint", enabled: true,
          meta: { name: "Hair × Outfit" }, entries: [],
          payload: {
            source_wildcard_id: "aaaaaaaa",
            target_wildcard_id: "bbbbbbbb",
            matrix: {
              "blonde": { "casual": { mode: "allow", factor: 1 }, "formal": { mode: "allow", factor: 1 } },
              "raven":  { "casual": { mode: "allow", factor: 1 }, "formal": { mode: "allow", factor: 1 } },
            },
            exceptions: [],
          },
          payload_hash: "h",
        },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 200, initialJson, upstreamVars: [], onChange: () => {} },
    });

    const card = wrapper.find('[data-module-id="cccccccc"]');
    expect(card.exists()).toBe(true);
    expect(card.text()).toContain("$hair_color → $outfit · 2×2");
    wrapper.unmount();
  });

  it("combine referencing $a does NOT flag missing when upstreamVars contains 'a'", async () => {
    // Regression: post-5.5.6 QA reported that a combine in Context B
    // referencing $a written by upstream Context A still showed the
    // missing-var dot. Pin the contract — when ContextWidget receives
    // upstreamVars=['a'] (the walker's job), no missing-var conflict
    // surfaces for the combine that references $a. If THIS test ever
    // fails, the bug is in ContextWidget / scanConflicts. If THIS
    // test passes but the canvas still shows the dot, the bug is
    // upstream of the prop — in `widgets/context.ts` /
    // `extension/graph.ts` walker / `extension/reactive.ts` polling.
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "c0000001", type: "combine", enabled: true,
          meta: { name: "join" }, entries: [],
          payload: { template: "$a and $b", output_var: "out", input_vars: [] },
        },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 250, initialJson, upstreamVars: ["a"], onChange: () => {} },
    });
    await flushPromises();
    const card = wrapper.find('[data-module-id="c0000001"]');
    expect(card.exists()).toBe(true);
    // $b is still missing — yellow warning dot expected.
    const dot = card.find(".wp-conflict-dot");
    expect(dot.exists()).toBe(true);
    // Tooltip mentions $b but NOT $a. $a is satisfied by upstreamVars.
    const title = card.find(".wp-conflict-dot").attributes("title") ?? "";
    expect(title).toContain("$b");
    expect(title).not.toContain("$a");
    wrapper.unmount();
  });

  it("falls back to ? when source/target uuid is missing from siblings", async () => {
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "cccccccc", type: "constraint", enabled: true,
          meta: { name: "Dangling" }, entries: [],
          payload: {
            source_wildcard_id: "deadbeef",
            target_wildcard_id: null,
            matrix: {},
            exceptions: [],
          },
          payload_hash: "h",
        },
      ],
    });

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 201, initialJson, upstreamVars: [], onChange: () => {} },
    });
    const card = wrapper.find('[data-module-id="cccccccc"]');
    expect(card.text()).toContain("? → ? · no rules");
    wrapper.unmount();
  });

  it("names a source that lives in another Context node from the chain", async () => {
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "bbbbbbbb", type: "wildcard", enabled: true,
          meta: { name: "Outfit" }, entries: [],
          payload: { options: [], var_binding: "outfit" },
        },
        {
          id: "cccccccc", type: "constraint", enabled: true,
          meta: { name: "Gender → Outfit" }, entries: [],
          payload: {
            source_wildcard_id: "aaaaaaaa",
            target_wildcard_id: "bbbbbbbb",
            matrix: { man: { femme: { mode: "reduce", factor: 0.1 } }, woman: { masc: { mode: "reduce", factor: 0.2 } } },
            exceptions: [],
          },
          payload_hash: "h",
        },
      ],
    });
    const chainModules = [
      { id: "aaaaaaaa", rowKey: "1#x", type: "wildcard", payload: { var_binding: "gender", options: [] }, displayName: "Gender" },
    ];
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 202, initialJson, upstreamVars: [], chainModules, onChange: () => {} },
    });
    const card = wrapper.find('[data-module-id="cccccccc"]');
    // Two rows, and the columns ANY row rules on (not just the first row's).
    expect(card.text()).toContain("$gender → $outfit · 2×2");
    wrapper.unmount();
  });

  it("counts exceptions and prints a stored name for an unknown uuid", async () => {
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "cccccccc", type: "constraint", enabled: true,
          meta: { name: "Gender → Makeup" }, entries: [],
          payload: {
            source_wildcard_id: "deadbeef",
            source_wildcard_name: "Gender",
            target_wildcard_id: "feedbeef",
            target_wildcard_name: "Makeup",
            matrix: {},
            exceptions: [{ source_value: "man", target_value: "", mode: "only", factor: 1 }],
          },
          payload_hash: "h",
        },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 203, initialJson, upstreamVars: [], onChange: () => {} },
    });
    const card = wrapper.find('[data-module-id="cccccccc"]');
    expect(card.text()).toContain("Gender → Makeup · 1 exception");
    expect(card.text()).not.toContain("0×0");
    wrapper.unmount();
  });

  it("shows no conflicts while the node is muted or bypassed", async () => {
    resetDriftStore();
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "c0000001", type: "combine", enabled: true,
          meta: { name: "join" }, entries: [],
          payload: { template: "$a and $b", output_var: "out", input_vars: [] },
        },
      ],
    });
    for (const nodeMode of [2, 4]) {
      const wrapper = mount(ContextWidget, {
        attachTo: document.body,
        props: { nodeId: 251, initialJson, upstreamVars: [], nodeMode, onChange: () => {} },
      });
      await flushPromises();
      expect(wrapper.find('[data-module-id="c0000001"] .wp-conflict-dot').exists()).toBe(false);
      wrapper.unmount();
    }
  });
});

describe("ContextWidget — fixed_values picked from library", () => {
  /**
   * Regression: post-5.5.6 the picker can embed any kind. For
   * fixed_values the engine reads `payload.values` but the widget
   * UI reads `m.entries` for the collapsed-card summary + the inline
   * editor. Without hoisting on pick, the card rendered with an
   * empty body. Pin the hoist so the summary surfaces the bindings.
   */
  it("hoists payload.values into entries on library pick (mocked)", async () => {
    resetDriftStore();
    // Stub embed-bundle so the pick flow returns a fixed_values
    // snapshot whose payload.values carries 3 named bindings.
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/embed-bundle")) {
          const body = JSON.parse(String(init?.body ?? "{}")) as { uuids: string[] };
          expect(body.uuids).toEqual(["12345abc"]);
          return new Response(
            JSON.stringify({
              modules: [],
              snapshots: {
                "12345abc": {
                  uuid: "12345abc",
                  type: "fixed_values",
                  name: "presets",
                  payload: {
                    values: [
                      { id: "val_0001", name: "style",   value: "noir" },
                      { id: "val_0002", name: "subject", value: "fox" },
                      { id: "val_0003", name: "mood",    value: "calm" },
                    ],
                  },
                  payload_hash: "h-fv",
                },
              },
              pickOrder: ["12345abc"],
              walkOverflow: [],
            }),
            { status: 200 },
          );
        }
        // Default for /list, /hashes, /categories etc.
        return new Response("{}", { status: 200 });
      }),
    );

    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 300, initialJson: '{"version":1,"modules":[]}', upstreamVars: [], onChange },
    });

    // Drive a library add by directly invoking the picker emit
    // — the picker UI is exercised by its own tests; here we want
    // the widget's onPickerAdd branch to run with our stub.
    const picker = wrapper.findComponent({ name: "ModulePickerModal" });
    expect(picker.exists()).toBe(true);
    picker.vm.$emit("add", ["12345abc"]);

    await flushPromises();

    const card = wrapper.find('[data-module-id="12345abc"]');
    expect(card.exists()).toBe(true);
    // summaryFor for fixed_values renders "$style, $subject, +1 more".
    expect(card.text()).toContain("$style");
    expect(card.text()).toContain("$subject");
    expect(card.text()).toContain("+1 more");
    wrapper.unmount();
  });
});

// ── Task 9 helpers ──────────────────────────────────────────────────────────

/** Minimal mount helper for Task 9 tests. Accepts a compact module descriptor
 *  array and serialises it into the initialJson format ContextWidget expects.
 *  `id`, `type`, and `enabled` are required; remaining fields default to safe
 *  empty values so callers only specify what the test cares about. */
type StubModule = {
  id: string;
  type: string;
  enabled: boolean;
  payload?: Record<string, unknown>;
  instance?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  payload_hash?: string;
  collapsed?: boolean;
  entries?: Array<{ variable_name: string; value: string }>;
};
function mountWithModules(stubs: StubModule[]) {
  const modules = stubs.map((s) => ({
    id: s.id,
    type: s.type,
    enabled: s.enabled,
    meta: s.meta ?? { name: `mod-${s.id}`, description: "", tags: [] },
    entries: s.entries ?? [],
    payload: s.payload ?? {},
    ...(s.instance !== undefined ? { instance: s.instance } : {}),
    ...(s.payload_hash !== undefined ? { payload_hash: s.payload_hash } : {}),
    ...(s.collapsed !== undefined ? { collapsed: s.collapsed } : {}),
  }));
  const initialJson = JSON.stringify({ version: 1, modules });
  return mount(ContextWidget, {
    props: { nodeId: 9000, initialJson, upstreamVars: [], onChange: () => {} },
  });
}

// ── D3a: library re-link (onPushSaved path) ──────────────────────────────────

describe("ContextWidget module re-link", () => {
  it("re-links a detached row + follows a sibling constraint's source_wildcard_id", async () => {
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 9100,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            {
              id: "dead0001", type: "wildcard", enabled: true,
              meta: { name: "hair", description: "", tags: [] }, entries: [],
              payload: { options: [{ id: "o1", value: "red" }] }, payload_hash: "HASH_A",
            },
            {
              id: "c1", type: "constraint", enabled: true,
              meta: { name: "cn", description: "", tags: [] }, entries: [],
              payload: { source_wildcard_id: "dead0001", target_wildcard_id: "w2", matrix: {} },
              payload_hash: "HC",
            },
          ],
        }),
        upstreamVars: [],
        onChange,
      },
    });
    // Let the initial parse settle (its suppressWatch cycle) so the relink
    // change below isn't coalesced into the swallowed first watcher tick.
    await flushPromises();
    onChange.mockClear();

    // Two PushToLibraryModal instances exist: ModuleEditModal's (bound to
    // onPushToLibrarySaved, draft=null here) and ContextWidget's own (bound to
    // onPushSaved, the right-click path). The latter is last in DFS order.
    const ptls = wrapper.findAllComponents({ name: "PushToLibraryModal" });
    expect(ptls.length).toBeGreaterThan(0);
    const ptl = ptls[ptls.length - 1];
    ptl.vm.$emit("saved", {
      mode: "relink", id: "live0001", origId: "dead0001",
      payload_hash: "HASH_A", name: "hair", bundles_updated: [],
    });
    await flushPromises();

    const calls = onChange.mock.calls;
    const lastJson = calls[calls.length - 1]?.[0] as string;
    const parsed = JSON.parse(lastJson) as {
      modules: Array<{ id: string; type: string; payload: Record<string, unknown> }>;
    };
    const wc = parsed.modules.find((m) => m.type === "wildcard");
    const con = parsed.modules.find((m) => m.type === "constraint");
    expect(wc?.id).toBe("live0001");
    expect(con?.payload.source_wildcard_id).toBe("live0001");
    wrapper.unmount();
  });
});

// ── Sibling badge (Phase B: lives in summary line, not header) ────────────
//
// Phase A shipped the badge in the header always-visible. Phase B
// (2026-05-10) moves it into the summary line so collapsed siblings
// stack cleanly without chrome bloat. Expanding any row reveals the
// chip alongside the binding via summaryTokens.

describe("ContextWidget sibling badge — summary line", () => {
  it("renders #N of M chip in summary when expanded + uuid count > 1", () => {
    const wrapper = mountWithModules([
      { id: "abc12345", type: "wildcard", enabled: true, collapsed: false },
      { id: "abc12345", type: "wildcard", enabled: true, collapsed: false },
    ]);
    const chips = wrapper.findAll('[data-test="sibling-chip"]');
    expect(chips).toHaveLength(2);
    expect(chips[0].text()).toMatch(/#1\s*of\s*2/);
    expect(chips[1].text()).toMatch(/#2\s*of\s*2/);
    expect(chips[0].attributes("title")).toBe("used 2 times in this Context");
  });

  it("keeps sibling chip mounted under a collapsed wp-collapse-row wrapper", () => {
    // Migration note: the summary line used to mount/unmount via a
    // Vue <Transition v-if>, so the chip was absent from the DOM when
    // collapsed. The new .wp-collapse-row utility keeps the chip in
    // the tree and animates a grid-track 1fr -> 0fr collapse instead —
    // smoother UX, but Test Utils now sees the chip in either state.
    const wrapper = mountWithModules([
      { id: "abc12345", type: "wildcard", enabled: true, collapsed: true },
      { id: "abc12345", type: "wildcard", enabled: true, collapsed: true },
    ]);
    const chips = wrapper.findAll('[data-test="sibling-chip"]');
    expect(chips.length).toBe(2);
    for (const chip of chips) {
      // Walk up to the wp-collapse-row wrapper and confirm it carries
      // the collapsed marker that drives the CSS animation.
      let el: HTMLElement | null = chip.element as HTMLElement;
      while (el && !el.classList.contains("wp-collapse-row")) {
        el = el.parentElement;
      }
      expect(el?.getAttribute("data-collapsed")).toBe("true");
    }
  });

  it("does NOT render sibling chip when uuid appears once", () => {
    const wrapper = mountWithModules([
      { id: "abc12345", type: "wildcard", enabled: true, collapsed: false },
    ]);
    expect(wrapper.find('[data-test="sibling-chip"]').exists()).toBe(false);
  });

  it("does NOT render sibling badge in the header (moved to summary)", () => {
    const wrapper = mountWithModules([
      { id: "shared03", type: "wildcard", enabled: true, collapsed: false },
      { id: "shared03", type: "wildcard", enabled: true, collapsed: false },
    ]);
    const headerBadges = wrapper.findAll(".wp-module-header .wp-mod-badge--sibling");
    expect(headerBadges.length).toBe(0);
  });
});

// ── Inline actions ──────────────────────────────────────────────────────────

describe("ContextWidget inline actions", () => {
  it("renders lock + internal + remove icons for wildcard rows", () => {
    const wrapper = mountWithModules([
      { id: "abc12345", type: "wildcard", enabled: true },
    ]);
    expect(wrapper.find('[data-test="row-action-lock"]').find("i.pi.pi-lock").exists()).toBe(true);
    expect(wrapper.find('[data-test="row-action-internal"]').find("i.pi.pi-globe").exists()).toBe(true);
    expect(wrapper.find('[data-test="row-action-remove"]').find("i.pi.pi-trash").exists()).toBe(true);
  });

  it("renders lock + internal icons for fixed_values rows (seed-lockable)", () => {
    // Post-2026-05-08 syntax-parity cycle: fixed_values resolves
    // `{a|b|c}` per value + honors `locked_seed`. Inline lock icon
    // surfaces same as wildcard.
    const wrapper = mountWithModules([
      { id: "def67890", type: "fixed_values", enabled: true },
    ]);
    expect(wrapper.find('[data-test="row-action-lock"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="row-action-internal"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="row-action-remove"]').exists()).toBe(true);
  });

  it("renders lock + internal icons for combine rows (seed-lockable)", () => {
    // Combine resolves inline `{a|b|c}` in its template + honors
    // `locked_seed` for that resolution.
    const wrapper = mountWithModules([
      { id: "cb123456", type: "combine", enabled: true },
    ]);
    expect(wrapper.find('[data-test="row-action-lock"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="row-action-internal"]').exists()).toBe(true);
  });

  it("renders lock + internal icons for derivation rows (seed-lockable)", () => {
    // Derivation honors `locked_seed` since the 2026-05-10 expansion:
    // pins inline syntax resolution (`{a|b|c}` / nested wildcards)
    // inside `action.value`. Mirrors combine/fixed_values gating.
    const wrapper = mountWithModules([
      { id: "dv123456", type: "derivation", enabled: true },
    ]);
    expect(wrapper.find('[data-test="row-action-lock"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="row-action-internal"]').exists()).toBe(true);
  });

  it("lock steps seed → value → off, pinning the last run's pick", async () => {
    const onChange = vi.fn();
    const mod = {
      id: "abc12345", _uid: "row00001", type: "wildcard", enabled: true,
      meta: { name: "place", description: "", tags: [] }, entries: [],
      payload: { options: [{ id: "o-bed", value: "bedroom" }, { id: "o-bath", value: "bathroom" }] },
    };
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 9050, initialJson: JSON.stringify({ version: 1, modules: [mod] }), upstreamVars: [], onChange,
        lastUsedSeedReader: () => 42,
        lastPickReader: (uid: string) => (uid === "row00001" ? "o-bath" : null),
      },
    });
    const btn = () => wrapper.find('[data-test="row-action-lock"]');
    const last = () => JSON.parse(onChange.mock.calls.at(-1)?.[0] as string).modules[0].instance;
    await btn().trigger("click");
    expect(last().locked_seed).toBe(42);
    expect(btn().attributes("data-lock")).toBe("seed");
    await btn().trigger("click");
    expect(last().locked_option_id).toBe("o-bath");
    expect(last().locked_seed).toBeUndefined();
    expect(btn().attributes("data-lock")).toBe("value");
    expect(wrapper.find('[data-test="mod-locked-value"]').text()).toContain("bathroom");
    await btn().trigger("click");
    expect(last().locked_option_id).toBeUndefined();
    expect(btn().attributes("data-lock")).toBe("off");
  });

  it("a Base lock keeps each frame's own seed and pick, and unlocking frees them all", async () => {
    const onChange = vi.fn();
    const mod = {
      id: "abc12345", _uid: "row00001", type: "wildcard", enabled: true,
      meta: { name: "place", description: "", tags: [] }, entries: [],
      payload: { options: [{ id: "o-bed", value: "bedroom" }, { id: "o-bath", value: "bathroom" }] },
    };
    const lastRun = () => ({
      seeds: { row00001: 11 }, chainSeed: 11, picks: { row00001: "o-bed" },
      framePicks: new Map([[0, { row00001: "o-bed" }], [1, { row00001: "o-bath" }]]),
      frameSeeds: new Map([[0, 11], [1, 40]]),
      refs: {}, frameRefs: new Map(),
    });
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 9051, initialJson: JSON.stringify({ version: 1, modules: [mod] }), upstreamVars: [], onChange,
        lastUsedSeedReader: () => 11,
        lastPickReader: (uid: string, k: number | null) => (uid === "row00001" ? (k === 1 ? "o-bath" : "o-bed") : null),
        lastRunReader: lastRun,
        frameCount: 2,
        frame: null,
      },
    });
    const btn = () => wrapper.find('[data-test="row-action-lock"]');
    const row = () => JSON.parse(onChange.mock.calls.at(-1)?.[0] as string).modules[0];
    await btn().trigger("click");
    expect(row().instance.locked_seed).toBe(11);
    expect(row().iteration_overrides).toEqual({ "1": { locked_seed: 40 } });
    await btn().trigger("click");
    expect(row().instance.locked_option_id).toBe("o-bed");
    expect(row().iteration_overrides).toEqual({ "1": { locked_option_id: "o-bath" } });
    await btn().trigger("click");
    expect(row().instance.locked_option_id).toBeUndefined();
    expect(row().iteration_overrides).toBeUndefined();
    expect(wrapper.find('[data-test="frame-bar"]').exists()).toBe(true);
  });

  it("its frame bar shows the frame it is given and asks for its own pick", async () => {
    const picked: (number | null)[] = [];
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 9052, initialJson: JSON.stringify({ version: 1, modules: [] }), upstreamVars: [], onChange: vi.fn(),
        frameCount: 3, frame: 1, onPickFrame: (k: number | null) => picked.push(k),
      },
    });
    const bar = wrapper.findComponent({ name: "FrameBar" });
    expect(bar.props("frame")).toBe(1);
    bar.vm.$emit("select", 2);
    expect(picked).toEqual([2]);
  });

  it("lock value on a multi-pick row pins every pick", async () => {
    const onChange = vi.fn();
    const mod = {
      id: "abc12345", _uid: "row00003", type: "wildcard", enabled: true,
      meta: { name: "place", description: "", tags: [] }, entries: [], instance: { pick_min: 2, pick_max: 2 },
      payload: { options: [{ id: "o-bed", value: "bedroom" }, { id: "o-bath", value: "bathroom" }] },
    };
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 9052, initialJson: JSON.stringify({ version: 1, modules: [mod] }), upstreamVars: [], onChange,
        lastUsedSeedReader: () => 4, lastPickReader: () => ["o-bath", "o-bed"],
      },
    });
    const btn = () => wrapper.find('[data-test="row-action-lock"]');
    const last = () => JSON.parse(onChange.mock.calls.at(-1)?.[0] as string).modules[0].instance;
    await btn().trigger("click");
    await btn().trigger("click");
    expect(last().locked_option_ids).toEqual(["o-bath", "o-bed"]);
    expect(wrapper.find('[data-test="mod-locked-value"]').text()).toContain("bathroom, bedroom");
    await btn().trigger("click");
    expect(last().locked_option_ids).toBeUndefined();
    expect(btn().attributes("data-lock")).toBe("off");
  });

  it("lock seed steps straight to off when the last run picked nothing", async () => {
    const onChange = vi.fn();
    const mod = { id: "abc12345", _uid: "row00002", type: "wildcard", enabled: true,
      meta: { name: "w", description: "", tags: [] }, entries: [], payload: {} };
    const wrapper = mount(ContextWidget, {
      props: { nodeId: 9051, initialJson: JSON.stringify({ version: 1, modules: [mod] }), upstreamVars: [], onChange,
        lastUsedSeedReader: () => 7, lastPickReader: () => null },
    });
    const btn = () => wrapper.find('[data-test="row-action-lock"]');
    await btn().trigger("click");
    await btn().trigger("click");
    expect(btn().attributes("data-lock")).toBe("off");
  });

  it("hides both lock and internal for constraint kind (no bindings produced)", () => {
    const wrapper = mountWithModules([
      { id: "def67890", type: "constraint", enabled: true },
    ]);
    expect(wrapper.find('[data-test="row-action-lock"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="row-action-internal"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="row-action-remove"]').exists()).toBe(true);
  });
});

// ── Modal dispatch: combine v2 routing ──────────────────────────────────
// Sanity check: when ContextWidget opens its edit modal for a combine
// module, the v2 CombineInstanceModal renders (NOT the v1 .wp-medit
// tabbed shell). Mirrors the existing wildcard / fixed_values v2
// dispatch coverage in ModuleEditModal.test.ts but at the
// ContextWidget level so the integration path stays guarded.

describe("ContextWidget combine v2 modal dispatch", () => {
  it("opens CombineInstanceModal (no v1 .wp-medit) for a combine module", async () => {
    // Mount with teleport stub so ModalShell content lands inline
    // where wrapper.find can reach it (rather than appended to body).
    const initialJson = JSON.stringify({
      version: 1,
      modules: [{
        id: "cb123456",
        type: "combine",
        enabled: true,
        meta: { name: "mod-cb123456", description: "", tags: [] },
        entries: [],
        payload: { template: "$style portrait", output_var: "result" },
      }],
    });
    const wrapper = mount(ContextWidget, {
      props: { nodeId: 9000, initialJson, upstreamVars: [], onChange: () => {} },
      global: { stubs: { teleport: true } },
    });
    const card = wrapper.find(".wp-module");
    await card.trigger("keydown", { key: "Enter" });
    await wrapper.vm.$nextTick();

    expect(wrapper.find(".cbm").exists()).toBe(true);
    expect(wrapper.find(".wp-medit").exists()).toBe(false);
  });
});


// ── B2: status badges (mockup v5 lines 714, 736, 861) ──────────────────────
// Text-style labels next to the existing 7px dots so users discover the
// indicator meaning without hovering for the tooltip.

describe("ContextWidget status badges", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/list")) {
          return new Response(JSON.stringify({ items: [], total: 0 }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );
  });

  it("renders 'drift' text badge alongside the drift dot", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          return new Response(JSON.stringify({ hashes: { aaaaaaaa: { type: "wildcard", payload_hash: "live" } } }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 800,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "a" }, entries: [], payload: {}, payload_hash: "embedded" },
          ],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });

    await vi.waitFor(() => {
      const badge = wrapper.find(".wp-mod-badge--drift");
      expect(badge.exists()).toBe(true);
      expect(badge.text()).toBe("drift");
    });
    wrapper.unmount();
  });

  it("an UNLINKED bundle reads as missing, not modified", async () => {
    // A bundle with no `library_id` could never be MISSING (that check
    // early-returned false without one), so its only badge was MODIFIED —
    // diffing its children against a snapshot baseline from a library entry
    // that isn't there. "Modified against what?" had no answer.
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/hashes")) {
          return new Response(JSON.stringify({ hashes: {} }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 815,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            { id: "bbbbbbbb", type: "wildcard", enabled: true, meta: { name: "child" }, entries: [], payload: {} },
          ],
          bundles: [{
            _uid: "bu1",
            // No library_id — the unlinked shape.
            library_id: "",
            name: "Pose Library",
            start_idx: 0,
            end_idx: 0,
            enabled: true,
            // A stale baseline that would otherwise light up MOD.
            snapshot_fingerprint: "v2:deadbeef",
          }],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });

    await vi.waitFor(() => {
      expect(wrapper.find(".wp-mod-badge--missing").exists()).toBe(true);
    });
    // MOD is meaningless with no insert to have diverged from.
    expect(wrapper.find(".wp-mod-badge--modified").exists()).toBe(false);
    wrapper.unmount();
  });

  it("renders 'missing' text badge when uuid is not in library", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          // Empty hashes map → uuid not in lib → missing.
          return new Response(JSON.stringify({ hashes: {} }), { status: 200 });
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 801,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            { id: "aaaaaaaa", type: "wildcard", enabled: true, meta: { name: "a" }, entries: [], payload: {}, payload_hash: "embedded" },
          ],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });

    await vi.waitFor(() => {
      const badge = wrapper.find(".wp-mod-badge--missing");
      expect(badge.exists()).toBe(true);
      expect(badge.text()).toBe("missing");
    });
    wrapper.unmount();
  });

  it("renders 'clash' badge when the library row at this id is a different kind", async () => {
    resetDriftStore();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (typeof url === "string" && url.includes("/wp/api/modules/hashes")) {
          // Same id, DIFFERENT kind in library (wildcard) than the embedded
          // constraint → type-conflict, not drift/missing.
          return new Response(
            JSON.stringify({ hashes: { aaaaaaaa: { type: "wildcard", payload_hash: "live" } } }),
            { status: 200 },
          );
        }
        return new Response("{}", { status: 200 });
      }),
    );

    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 802,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            { id: "aaaaaaaa", type: "constraint", enabled: true, meta: { name: "c" }, entries: [], payload: {}, payload_hash: "embedded" },
          ],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });

    await vi.waitFor(() => {
      const badge = wrapper.find(".wp-mod-badge--clash");
      expect(badge.exists()).toBe(true);
      expect(badge.text()).toBe("clash");
    });
    // type-conflict is mutually exclusive with drift + missing.
    expect(wrapper.find(".wp-mod-badge--drift").exists()).toBe(false);
    expect(wrapper.find(".wp-mod-badge--missing").exists()).toBe(false);
    wrapper.unmount();
  });
});

// ── B3: kind chip next to module name (mockup v5 lines 681, 696, 711, 722, 733) ─

describe("ContextWidget kind chip", () => {
  it("renders inline kind chip next to the module name", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 900,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            { id: "wc", type: "wildcard", enabled: true, meta: { name: "hair" }, entries: [], payload: {} },
          ],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const chip = wrapper.find(".wp-kind-chip");
    expect(chip.exists()).toBe(true);
    expect(chip.text()).toBe("wildcard");
  });

  it("uses KIND_TITLE label for fixed_values kind", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 901,
        initialJson: moduleJson([{ name: "x", value: "y" }]),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const chip = wrapper.find(".wp-kind-chip");
    expect(chip.exists()).toBe(true);
    // KIND_TITLE.fixed_values === "fixed" — matches mockup line 733.
    expect(chip.text()).toBe("fixed");
  });

  it("tags chip with a kind-color modifier class (e.g. wp-kind-chip--wildcard)", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 902,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            { id: "c1", type: "constraint", enabled: true, meta: { name: "rule" }, entries: [], payload: {} },
          ],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const chip = wrapper.find(".wp-kind-chip");
    expect(chip.classes()).toContain("wp-kind-chip--constraint");
  });
});

// ── Conflict badges (QA follow-up — labels next to wp-conflict-dot) ────────
// Pairs with the existing wp-conflict-dot the same way the status badges
// pair with wp-mod-dot. Covers shadows_upstream → "override" and
// missing_template_variable → "missing var".

describe("ContextWidget conflict badges", () => {
  it("renders 'override' badge when binding shadows an upstream var", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 950,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            // wildcard binding "x" — collides with upstream "x" → shadows_upstream
            {
              id: "ww111111",
              type: "wildcard",
              enabled: true,
              meta: { name: "x" },
              entries: [],
              payload: { var_binding: "x", options: [] },
            },
          ],
        }),
        upstreamVars: ["x"],
        onChange: () => {},
      },
    });
    const badge = wrapper.find(".wp-conflict-badge");
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toBe("override");
  });

  it("renders 'missing var' badge when combine references a var not in scope", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 951,
        initialJson: JSON.stringify({
          version: 1,
          modules: [
            // combine template references $undefined — not in upstream nor sibling
            {
              id: "cb111111",
              type: "combine",
              enabled: true,
              meta: { name: "phrase" },
              entries: [],
              payload: { template: "uses $undefined", output_var: "out" },
            },
          ],
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const badge = wrapper.find(".wp-conflict-badge");
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toBe("missing var");
  });
});

// ── Phase 3b: collapse stack mode (independent vs accordion) ───────────────
// Verifies that toggleCollapsed reads getCollapseMode() and acts accordingly:
// independent (default) leaves siblings alone, accordion forces only one
// expanded at a time. Collapsing never auto-expands siblings in either mode.

describe("ContextWidget collapse stack mode", () => {
  beforeEach(async () => {
    const { _resetDisplayStateForTesting } = await import("../../extension/settings");
    _resetDisplayStateForTesting();
  });

  /** Build a per-mode stub app whose extensionManager.setting.get returns
   *  the requested collapseMode (and safe defaults for everything else). */
  function makeAppFor(mode: "independent" | "accordion") {
    return {
      extensionManager: {
        setting: {
          get: (id: string) => {
            if (id === "wildcardPipeline.display.collapseMode") return mode;
            if (id === "wildcardPipeline.display.density") return "comfortable";
            if (id === "wildcardPipeline.display.decoration") return "full";
            if (id === "wildcardPipeline.display.indicatorStyle") return "badge";
            if (id === "wildcardPipeline.display.borderHighlight") return true;
            if (id === "wildcardPipeline.display.collapsedByDefault") return false;
            if (id === "wildcardPipeline.display.focusMode") return false;
            if (id === "wildcardPipeline.display.kindStyle") return "chip";
            if (id === "wildcardPipeline.behavior.validation") return "strict";
            if (id === "wildcardPipeline.behavior.toastLifetime") return "default";
            if (id === "wildcardPipeline.behavior.suppressInfoToasts") return false;
            if (id === "wildcardPipeline.behavior.newModuleDisabled") return false;
            return undefined;
          },
        },
      },
    };
  }

  /** Mount three fixed_values modules with explicit collapsed state per index. */
  function mountThreeWithCollapse(states: boolean[]) {
    const modules = states.map((collapsed, i) => ({
      id: `mod${i}aaaa`,
      type: "fixed_values",
      enabled: true,
      meta: { name: `m${i}`, description: "", tags: [] },
      entries: [{ variable_name: `v${i}`, value: "x" }],
      payload: {},
      collapsed,
    }));
    return mount(ContextWidget, {
      props: {
        nodeId: 9100,
        initialJson: JSON.stringify({ version: 1, modules }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
  }

  /** Read collapse state from chevron icon classes (caret-right = collapsed). */
  function readCollapsed(wrapper: ReturnType<typeof mountThreeWithCollapse>) {
    return wrapper
      .findAll(".wp-collapse-btn i.pi")
      .map((el) => el.classes().includes("pi-caret-right"));
  }

  it("independent mode: expanding one leaves siblings unchanged", async () => {
    const { applyDisplayPrefs } = await import("../../extension/settings");
    applyDisplayPrefs(makeAppFor("independent"));

    // m0+m1 collapsed, m2 expanded
    const wrapper = mountThreeWithCollapse([true, true, false]);
    expect(readCollapsed(wrapper)).toEqual([true, true, false]);

    // Click expand on m0 → m0 becomes expanded; m2 stays expanded.
    const btns = wrapper.findAll(".wp-collapse-btn");
    await btns[0].trigger("click");
    await flushPromises();

    expect(readCollapsed(wrapper)).toEqual([false, true, false]);
  });

  it("accordion mode: expanding one collapses every sibling", async () => {
    const { applyDisplayPrefs } = await import("../../extension/settings");
    applyDisplayPrefs(makeAppFor("accordion"));

    // m0+m1 collapsed, m2 expanded
    const wrapper = mountThreeWithCollapse([true, true, false]);
    expect(readCollapsed(wrapper)).toEqual([true, true, false]);

    // Click expand on m0 → m0 expanded; accordion collapses m2.
    const btns = wrapper.findAll(".wp-collapse-btn");
    await btns[0].trigger("click");
    await flushPromises();

    expect(readCollapsed(wrapper)).toEqual([false, true, true]);
  });

  it("accordion mode: collapsing a module does not auto-expand siblings", async () => {
    const { applyDisplayPrefs } = await import("../../extension/settings");
    applyDisplayPrefs(makeAppFor("accordion"));

    // m0+m1 collapsed, m2 expanded
    const wrapper = mountThreeWithCollapse([true, true, false]);
    expect(readCollapsed(wrapper)).toEqual([true, true, false]);

    // Click collapse on m2 → m2 collapsed; siblings stay where they were.
    const btns = wrapper.findAll(".wp-collapse-btn");
    await btns[2].trigger("click");
    await flushPromises();

    expect(readCollapsed(wrapper)).toEqual([true, true, true]);
  });
});

// ── Phase 3a: drag-drop overhaul ──────────────────────────────────────────
// Whole-card draggable, inline controls opt out, keyboard move-to-edge.

describe("ContextWidget drag-drop overhaul", () => {
  /** JSDOM doesn't provide a DataTransfer constructor; the handlers
   *  only need `effectAllowed` + `setData` + `dropEffect`, so a plain
   *  stub passes the dragstart / dragover paths cleanly. */
  function makeDataTransfer() {
    return {
      effectAllowed: "",
      dropEffect: "",
      setData: () => {},
      getData: () => "",
    };
  }

  function mountFour() {
    const modules = [0, 1, 2, 3].map((i) => ({
      id: `mod${i}aaaa`,
      type: "fixed_values",
      enabled: true,
      meta: { name: `m${i}`, description: "", tags: [] },
      entries: [{ variable_name: `v${i}`, value: "x" }],
      payload: {},
    }));
    return mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9200,
        initialJson: JSON.stringify({ version: 1, modules }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
  }

  it("entire .wp-module is draggable", () => {
    const wrapper = mountFour();
    const cards = wrapper.findAll(".wp-module");
    expect(cards).toHaveLength(4);
    for (const c of cards) {
      expect(c.attributes("draggable")).toBe("true");
    }
    wrapper.unmount();
  });

  it("inline controls opt out of dragging via draggable=false", () => {
    const wrapper = mountFour();
    expect(wrapper.find(".wp-collapse-btn").attributes("draggable")).toBe("false");
    expect(wrapper.find('[data-test="module-enabled"]').attributes("draggable")).toBe("false");
    expect(wrapper.find(".wp-mod-actions").attributes("draggable")).toBe("false");
    wrapper.unmount();
  });

  it("Ctrl+Shift+ArrowDown moves focused module to the bottom", async () => {
    const wrapper = mountFour();
    const cards = wrapper.findAll(".wp-module");
    // Trigger keydown on the first card; expect mod0 to land at the end.
    await cards[0].trigger("keydown", { key: "ArrowDown", shiftKey: true, ctrlKey: true });
    await flushPromises();

    const ids = wrapper.findAll(".wp-module").map((c) => c.attributes("data-module-id"));
    expect(ids).toEqual(["mod1aaaa", "mod2aaaa", "mod3aaaa", "mod0aaaa"]);
    wrapper.unmount();
  });

  it("Ctrl+Shift+ArrowUp moves focused module to the top", async () => {
    const wrapper = mountFour();
    const cards = wrapper.findAll(".wp-module");
    // Trigger keydown on the third card; expect mod2 to land at index 0.
    await cards[2].trigger("keydown", { key: "ArrowUp", shiftKey: true, ctrlKey: true });
    await flushPromises();

    const ids = wrapper.findAll(".wp-module").map((c) => c.attributes("data-module-id"));
    expect(ids).toEqual(["mod2aaaa", "mod0aaaa", "mod1aaaa", "mod3aaaa"]);
    wrapper.unmount();
  });

  it("Cmd+Shift+ArrowDown also works (Mac modifier)", async () => {
    const wrapper = mountFour();
    const cards = wrapper.findAll(".wp-module");
    await cards[0].trigger("keydown", { key: "ArrowDown", shiftKey: true, metaKey: true });
    await flushPromises();

    const ids = wrapper.findAll(".wp-module").map((c) => c.attributes("data-module-id"));
    expect(ids).toEqual(["mod1aaaa", "mod2aaaa", "mod3aaaa", "mod0aaaa"]);
    wrapper.unmount();
  });

  it("plain Shift+ArrowDown still moves by 1 (regression check)", async () => {
    const wrapper = mountFour();
    const cards = wrapper.findAll(".wp-module");
    await cards[0].trigger("keydown", { key: "ArrowDown", shiftKey: true });
    await flushPromises();

    const ids = wrapper.findAll(".wp-module").map((c) => c.attributes("data-module-id"));
    // mod0 swaps with mod1 only — does not land at the end.
    expect(ids).toEqual(["mod1aaaa", "mod0aaaa", "mod2aaaa", "mod3aaaa"]);
    wrapper.unmount();
  });

  function stubRects(els: Array<{ el: HTMLElement; top: number; height: number }>) {
    for (const { el, top, height } of els) {
      el.getBoundingClientRect = () => ({
        top, bottom: top + height, left: 0, right: 100,
        width: 100, height, x: 0, y: top, toJSON() { return this; },
      });
    }
  }

  it("dragover top half adds wp-rowdrag--before (gap metaphor)", async () => {
    const wrapper = mountFour();
    const cards = wrapper.findAll(".wp-module");
    stubRects([
      { el: cards[0].element as HTMLElement, top: 0,   height: 30 },
      { el: cards[1].element as HTMLElement, top: 30,  height: 30 },
      { el: cards[2].element as HTMLElement, top: 60,  height: 30 },
      { el: cards[3].element as HTMLElement, top: 90,  height: 30 },
    ]);

    await cards[0].trigger("dragstart", { dataTransfer: makeDataTransfer() });
    // Pointer in cards[1] top half (y=40, mid=45).
    await cards[1].trigger("dragover", { clientY: 40, dataTransfer: makeDataTransfer() });
    await flushPromises();

    expect(cards[1].classes()).toContain("wp-rowdrag--before");
    expect(cards[1].classes()).not.toContain("wp-rowdrag--after");

    await cards[0].trigger("dragend");
    wrapper.unmount();
  });

  it("dragover bottom half canonicalises to wp-rowdrag--before on next row", async () => {
    // Single canonical zone per gap — bottom-half of row N projects to
    // "before row N+1", so cards[2] receives the class, not cards[1].
    const wrapper = mountFour();
    const cards = wrapper.findAll(".wp-module");
    stubRects([
      { el: cards[0].element as HTMLElement, top: 0,   height: 30 },
      { el: cards[1].element as HTMLElement, top: 30,  height: 30 },
      { el: cards[2].element as HTMLElement, top: 60,  height: 30 },
      { el: cards[3].element as HTMLElement, top: 90,  height: 30 },
    ]);

    await cards[0].trigger("dragstart", { dataTransfer: makeDataTransfer() });
    await cards[1].trigger("dragover", { clientY: 55, dataTransfer: makeDataTransfer() });
    await flushPromises();

    expect(cards[2].classes()).toContain("wp-rowdrag--before");
    expect(cards[1].classes()).not.toContain("wp-rowdrag--after");
    expect(cards[1].classes()).not.toContain("wp-rowdrag--before");

    await cards[0].trigger("dragend");
    wrapper.unmount();
  });
});

// ── Phase B: duplicate keeps uuid + auto-suffixes binding ──────────────
//
// Right-click → Duplicate now creates a SIBLING (same uuid) instead of
// a fork-without-library. Per-instance binding gets auto-suffixed so
// $foo and $foo_2 don't collide as duplicate-variable conflicts. The
// Ctrl+D keyboard shortcut on a focused module row routes through the
// same `duplicateModule` function as the right-click menu, giving us a
// stable handle for tests.

describe("ContextWidget — Phase B: duplicate keeps uuid + auto-suffixes binding", () => {
  it("wildcard duplicate keeps uuid + payload_hash + auto-suffixes binding via instance", async () => {
    const wrapper = mountWithModules([
      {
        id: "wcAAA111",
        type: "wildcard",
        enabled: true,
        meta: { name: "hair_style", library_name: "hair_style" },
        payload: { options: [], var_binding: "hair_style" },
        payload_hash: "h_lib",
      },
    ]);
    // Focus the row, then send Ctrl+D — wired in onCardKeydown to call
    // duplicateModule(id) directly. Avoids brittle context-menu finds.
    const row = wrapper.find('[data-module-id="wcAAA111"]');
    await row.trigger("keydown", { key: "d", ctrlKey: true });
    await wrapper.vm.$nextTick();

    const cards = wrapper.findAll("[data-module-id]");
    expect(cards.length).toBe(2);
    // Same uuid (NOT a new one).
    expect(cards[0].attributes("data-module-id")).toBe("wcAAA111");
    expect(cards[1].attributes("data-module-id")).toBe("wcAAA111");
    wrapper.unmount();
  });

  it("derivation duplicate keeps uuid (no binding to suffix)", async () => {
    const wrapper = mountWithModules([
      {
        id: "dvCCC333",
        type: "derivation",
        enabled: true,
        meta: { name: "rules" },
        payload: { rules: [] },
        payload_hash: "h_dv",
      },
    ]);
    const row = wrapper.find('[data-module-id="dvCCC333"]');
    await row.trigger("keydown", { key: "d", ctrlKey: true });
    await wrapper.vm.$nextTick();

    const cards = wrapper.findAll("[data-module-id]");
    expect(cards.length).toBe(2);
    expect(cards[1].attributes("data-module-id")).toBe("dvCCC333");
    wrapper.unmount();
  });
});

// ── Batch 2: bundle drag/drop regressions (#5/#6/#7/#8/#10) ─────────────
//
// One coherent drag/drop model — bundle as unit, children in/out, frame
// indicators, atomic delete. Each test pins one symptom from the user's
// Batch 2 bug list so future regressions surface here.

describe("ContextWidget bundle drag/drop regressions (Batch 2)", () => {
  // Same confirm-dialog reset as the ctxmenu ops describe — the #8
  // removeBundle test asserts the suppressMove flag flips and the
  // modules/bundles arrays clear atomically, neither of which fires
  // if the confirm dialog blocks the op.
  beforeEach(async () => {
    const { _resetDisplayStateForTesting } = await import("../../extension/settings");
    _resetDisplayStateForTesting();
  });

  function makeDataTransfer() {
    return { effectAllowed: "", dropEffect: "", setData: () => {}, getData: () => "" };
  }

  function mountWithBundle() {
    // Three bundle children + one standalone after. Bundle range [0..2].
    const modules = [
      {
        id: "ch0aaaaa", _uid: "u0", type: "wildcard", enabled: true,
        meta: { name: "ch0" }, entries: [],
        payload: { var_binding: "v0", options: [] }, payload_hash: "ph0",
        bundle_origin: "bundleUidXX",
      },
      {
        id: "ch1aaaaa", _uid: "u1", type: "wildcard", enabled: true,
        meta: { name: "ch1" }, entries: [],
        payload: { var_binding: "v1", options: [] }, payload_hash: "ph1",
        bundle_origin: "bundleUidXX",
      },
      {
        id: "ch2aaaaa", _uid: "u2", type: "wildcard", enabled: true,
        meta: { name: "ch2" }, entries: [],
        payload: { var_binding: "v2", options: [] }, payload_hash: "ph2",
        bundle_origin: "bundleUidXX",
      },
      {
        id: "stdaaaaa", _uid: "u3", type: "wildcard", enabled: true,
        meta: { name: "std" }, entries: [],
        payload: { var_binding: "vs", options: [] }, payload_hash: "phs",
      },
    ];
    const bundles = [{
      _uid: "bundleUidXX", library_id: "lib_b", start_idx: 0, end_idx: 2,
      enabled: true, collapsed: false, inserted_at_hash: "phB", name: "Group", color: null,
    }];
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9300,
        initialJson: JSON.stringify({ version: 1, modules, bundles }),
        upstreamVars: [],
        onChange,
      },
    });
    return { wrapper, onChange };
  }

  function rectOf(top: number, height: number) {
    return () => ({
      top, bottom: top + height, left: 0, right: 100,
      width: 100, height, x: 0, y: top, toJSON() { return this; },
    });
  }

  // List-level dragover resolver iterates ALL top-level items so each
  // test fixture needs every visible row + bundle-header rect stubbed.
  // Standard layout: header at y=0 (30px), 4 module cards 30px each.
  // Bundle frame's rect = union of its header + 3 inner cards = [0..120].
  // Children container = [30..120]. Stubbed because slot-zone resolver
  // drills into bundles via the frame rect — unstubbed rect collapses
  // to zeros, defeating the drill-in path in jsdom.
  function stubFixtureRects(wrapper: ReturnType<typeof mount>) {
    const header = wrapper.find(".wp-bundle-header");
    if (header.exists()) {
      (header.element as HTMLElement).getBoundingClientRect = rectOf(0, 30);
    }
    const cards = wrapper.findAll(".wp-module");
    // ch0=30, ch1=60, ch2=90, std=120; each 30px tall.
    cards.forEach((c, i) => {
      (c.element as HTMLElement).getBoundingClientRect = rectOf(30 + i * 30, 30);
    });
    const bundle = wrapper.find(".wp-bundle");
    if (bundle.exists()) {
      // Outer frame spans header + 3 bundled cards (idx 0..2): [0..120].
      (bundle.element as HTMLElement).getBoundingClientRect = rectOf(0, 120);
    }
    const body = wrapper.find(".wp-bundle-children");
    if (body.exists()) {
      // Body spans the 3 inner cards: [30..120].
      (body.element as HTMLElement).getBoundingClientRect = rectOf(30, 90);
    }
  }

  it("#5 — BundleHeader is draggable + dragstart populates kind:'bundle' payload", async () => {
    const { wrapper } = mountWithBundle();
    await flushPromises();
    const header = wrapper.find(".wp-bundle-header");
    expect(header.exists()).toBe(true);
    expect(header.attributes("draggable")).toBe("true");
    const { dragState } = await import("./drag-store");
    await header.trigger("dragstart", { dataTransfer: makeDataTransfer() });
    expect(dragState.value).toBeTruthy();
    expect(dragState.value?.kind).toBe("bundle");
    if (dragState.value?.kind === "bundle") {
      expect(dragState.value.bundleUid).toBe("bundleUidXX");
      expect(dragState.value.sourceStartIdx).toBe(0);
      expect(dragState.value.sourceEndIdx).toBe(2);
    }
    await header.trigger("dragend");
    wrapper.unmount();
  });

  it("#6/#7 — drag child OUT of bundle keeps bundle intact + strips bundle_origin", async () => {
    const { wrapper, onChange } = mountWithBundle();
    await flushPromises();
    onChange.mockClear();
    stubFixtureRects(wrapper);
    const cards = wrapper.findAll(".wp-module");

    // std is the 4th card (idx 3) at y=120..150. Drop in its bottom half (y=140) → after std.
    await cards[2].trigger("dragstart", { dataTransfer: makeDataTransfer() });
    await cards[3].trigger("dragover", { clientY: 140, dataTransfer: makeDataTransfer() });
    await cards[3].trigger("drop", { dataTransfer: makeDataTransfer() });
    await flushPromises();

    expect(onChange).toHaveBeenCalled();
    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    // Bundle survives, range shrinks to [0..1].
    expect(parsed.bundles).toHaveLength(1);
    expect(parsed.bundles[0].start_idx).toBe(0);
    expect(parsed.bundles[0].end_idx).toBe(1);
    // ch2 is now last in list + has no bundle_origin.
    const moved = parsed.modules[3];
    expect(moved.id).toBe("ch2aaaaa");
    expect(moved.bundle_origin).toBeUndefined();
    // Remaining bundle children still stamped.
    expect(parsed.modules[0].bundle_origin).toBe("bundleUidXX");
    expect(parsed.modules[1].bundle_origin).toBe("bundleUidXX");
    wrapper.unmount();
  });

  it("#7 — in-bundle reorder preserves frame + all bundle_origin stamps", async () => {
    const { wrapper, onChange } = mountWithBundle();
    await flushPromises();
    onChange.mockClear();
    stubFixtureRects(wrapper);
    const cards = wrapper.findAll(".wp-module");

    // ch1 at y=60..90, mid=75. Drop in top half (y=65) → before ch1 = same-bundle reorder.
    await cards[0].trigger("dragstart", { dataTransfer: makeDataTransfer() });
    await cards[1].trigger("dragover", { clientY: 65, dataTransfer: makeDataTransfer() });
    await cards[1].trigger("drop", { dataTransfer: makeDataTransfer() });
    await flushPromises();

    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    // Bundle preserved, range still [0..2], every child stamped.
    expect(parsed.bundles).toHaveLength(1);
    expect(parsed.bundles[0].start_idx).toBe(0);
    expect(parsed.bundles[0].end_idx).toBe(2);
    for (let i = 0; i <= 2; i++) {
      expect(parsed.modules[i].bundle_origin).toBe("bundleUidXX");
    }
    wrapper.unmount();
  });

  it("#8 — removeBundle flips suppressMove + clears modules + bundles atomically", async () => {
    const { wrapper, onChange } = mountWithBundle();
    await flushPromises();
    onChange.mockClear();

    // Trigger removal via the header's trash button (the shared
    // WpIconButton, danger tone; the bundle tint stays on
    // `.wp-bundle-action`).
    const trash = wrapper.find('.wp-bundle-action[data-tone="danger"]');
    await trash.trigger("click");
    // Synchronously after the click, the TransitionGroup container
    // should carry data-suppress-move="true" before the rAF clears it.
    // (holdSuppressMove() runs before the await on the leave animation.)
    const group = wrapper.find(".wp-modules");
    expect(group.attributes("data-suppress-move")).toBe("true");
    // Phase B.6: removeBundle is now async — it awaits MOTION_FADE_MS
    // (180ms) for the bundle wrapper's --leaving fade before splicing.
    // Wait for the full removal sequence to settle before asserting on
    // the mutated state.
    await new Promise(r => setTimeout(r, 220));
    await flushPromises();
    // Single state mutation — onChange fires once for both modules + bundles.
    expect(onChange).toHaveBeenCalled();
    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    // Bundle + its 3 children gone; only the standalone module remains.
    expect(parsed.modules).toHaveLength(1);
    expect(parsed.modules[0].id).toBe("stdaaaaa");
    expect(parsed.bundles).toEqual([]);
    wrapper.unmount();
  });

  // (Test "dragging from OUTSIDE into bundle paints frame highlight"
  // deleted with the slot-zone redesign — the `.wp-bundle--drop-inside`
  // class was removed when the `into`/`empty` zone kinds collapsed
  // into the unified slot model. Frame highlight no longer signals
  // "crossing in"; the indicator bar's position inside the bundle's
  // body conveys the same intent.)

  it("auto-expand: dropping a row INTO a collapsed bundle flips collapsed → false", async () => {
    const modules = [
      {
        id: "ch0aaaaa", _uid: "u0", type: "wildcard", enabled: true,
        meta: { name: "ch0" }, entries: [],
        payload: { var_binding: "v0", options: [] }, payload_hash: "ph0",
        bundle_origin: "bundleUidXX",
      },
      {
        id: "ch1aaaaa", _uid: "u1", type: "wildcard", enabled: true,
        meta: { name: "ch1" }, entries: [],
        payload: { var_binding: "v1", options: [] }, payload_hash: "ph1",
        bundle_origin: "bundleUidXX",
      },
      {
        id: "stdaaaaa", _uid: "u2", type: "wildcard", enabled: true,
        meta: { name: "std" }, entries: [],
        payload: { var_binding: "vs", options: [] }, payload_hash: "phs",
      },
    ];
    const bundles = [{
      _uid: "bundleUidXX", library_id: "lib_b", start_idx: 0, end_idx: 1,
      enabled: true, collapsed: true, inserted_at_hash: "phB", name: "Group", color: null,
    }];
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9301,
        initialJson: JSON.stringify({ version: 1, modules, bundles }),
        upstreamVars: [],
        onChange,
      },
    });
    await flushPromises();
    onChange.mockClear();

    const header = wrapper.find(".wp-bundle-header");
    (header.element as HTMLElement).getBoundingClientRect = rectOf(0, 30);
    const stdCard = wrapper.find('[data-module-id="stdaaaaa"]');
    (stdCard.element as HTMLElement).getBoundingClientRect = rectOf(80, 30);
    // Collapsed bundle frame rect = just the header strip (children
    // container has 0 height via grid-template-rows: auto 0fr). The
    // slot-zone resolver drills via the frame rect so it needs to be
    // > 0 height for drill-in to fire.
    const bundle = wrapper.find(".wp-bundle");
    (bundle.element as HTMLElement).getBoundingClientRect = rectOf(0, 30);
    const body = wrapper.find(".wp-bundle-children");
    if (body.exists()) {
      (body.element as HTMLElement).getBoundingClientRect = rectOf(30, 0);
    }

    // Drag std → the middle of the closed bundle's header (its top and
    // bottom 30% drop beside it).
    await stdCard.trigger("dragstart", { dataTransfer: makeDataTransfer() });
    await header.trigger("dragover", { clientY: 15, dataTransfer: makeDataTransfer() });
    // The closed frame lights up and draws the into line.
    expect(wrapper.find(".wp-bundle").classes()).toContain("wp-bundle--drop-into");
    expect(wrapper.find(".wp-bundle").classes()).toContain("wp-bundle--drop-target");
    await header.trigger("drop", { dataTransfer: makeDataTransfer() });
    await flushPromises();

    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    expect(parsed.bundles).toHaveLength(1);
    expect(parsed.bundles[0].collapsed).toBe(false);
    // std joined the bundle.
    const std = parsed.modules.find((m: { id: string }) => m.id === "stdaaaaa");
    expect(std.bundle_origin).toBe("bundleUidXX");
    wrapper.unmount();
  });

  it("a closed bundle's top edge drops beside it: the row stays out and the bundle stays closed", async () => {
    const modules = [
      {
        id: "ch0aaaaa", _uid: "u0", type: "wildcard", enabled: true,
        meta: { name: "ch0" }, entries: [],
        payload: { var_binding: "v0", options: [] }, payload_hash: "ph0",
        bundle_origin: "bundleUidXX",
      },
      {
        id: "ch1aaaaa", _uid: "u1", type: "wildcard", enabled: true,
        meta: { name: "ch1" }, entries: [],
        payload: { var_binding: "v1", options: [] }, payload_hash: "ph1",
        bundle_origin: "bundleUidXX",
      },
      {
        id: "stdaaaaa", _uid: "u2", type: "wildcard", enabled: true,
        meta: { name: "std" }, entries: [],
        payload: { var_binding: "vs", options: [] }, payload_hash: "phs",
      },
    ];
    const bundles = [{
      _uid: "bundleUidXX", library_id: "lib_b", start_idx: 0, end_idx: 1,
      enabled: true, collapsed: true, inserted_at_hash: "phB", name: "Group", color: null,
    }];
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9302,
        initialJson: JSON.stringify({ version: 1, modules, bundles }),
        upstreamVars: [],
        onChange,
      },
    });
    await flushPromises();
    onChange.mockClear();

    const header = wrapper.find(".wp-bundle-header");
    (header.element as HTMLElement).getBoundingClientRect = rectOf(0, 30);
    const stdCard = wrapper.find('[data-module-id="stdaaaaa"]');
    (stdCard.element as HTMLElement).getBoundingClientRect = rectOf(80, 30);
    // Collapsed bundle frame rect = just the header strip (children
    // container has 0 height via grid-template-rows: auto 0fr). The
    // slot-zone resolver drills via the frame rect so it needs to be
    // > 0 height for drill-in to fire.
    const bundle = wrapper.find(".wp-bundle");
    (bundle.element as HTMLElement).getBoundingClientRect = rectOf(0, 30);
    const body = wrapper.find(".wp-bundle-children");
    if (body.exists()) {
      (body.element as HTMLElement).getBoundingClientRect = rectOf(30, 0);
    }

    // Drag std → the top edge of the closed bundle's header.
    await stdCard.trigger("dragstart", { dataTransfer: makeDataTransfer() });
    await header.trigger("dragover", { clientY: 3, dataTransfer: makeDataTransfer() });
    // A gap opens above the frame (kit line, accent colour at top level).
    const frame = wrapper.find(".wp-bundle");
    expect(frame.classes()).toContain("wp-rowdrag--before");
    expect(frame.classes()).not.toContain("wp-bundle--drop-into");
    await header.trigger("drop", { dataTransfer: makeDataTransfer() });
    await flushPromises();

    const last = onChange.mock.calls[onChange.mock.calls.length - 1][0] as string;
    const parsed = JSON.parse(last);
    expect(parsed.bundles).toHaveLength(1);
    expect(parsed.bundles[0].collapsed).toBe(true);
    // std moved above the bundle, outside it.
    expect(parsed.modules[0].id).toBe("stdaaaaa");
    expect(parsed.modules[0].bundle_origin).toBeUndefined();
    wrapper.unmount();
  });

  // (Test "in-bundle reorder does NOT paint frame highlight" deleted —
  // see slot-zone note above. The negative-case mirror of the deleted
  // positive test is also obsolete since the class no longer exists.)
});

describe("ContextWidget bundle collapse class (Phase B.1)", () => {
  function bundleJson(collapsed: boolean): string {
    return JSON.stringify({
      version: 1,
      modules: [
        {
          id: "child-a", type: "wildcard", enabled: true,
          meta: { name: "subject" }, entries: [],
          payload: { var_binding: "v", options: [{ id: "o1", value: "x", weight: 1 }] },
          payload_hash: "h1",
          bundle_origin: "buid-test01",
        },
      ],
      bundles: [
        {
          _uid: "buid-test01", library_id: "lib-1",
          start_idx: 0, end_idx: 0,
          enabled: true, collapsed,
          inserted_at_hash: "ph1", name: "Test", color: null,
        },
      ],
    });
  }

  it("applies .wp-bundle--collapsed when bundle.collapsed is true", async () => {
    const wrapper = mount(ContextWidget, {
      props: { nodeId: 800, initialJson: bundleJson(true), upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();
    const bundle = wrapper.find(".wp-bundle");
    expect(bundle.exists()).toBe(true);
    expect(bundle.classes()).toContain("wp-bundle--collapsed");
    wrapper.unmount();
  });

  it("omits .wp-bundle--collapsed when bundle.collapsed is false", async () => {
    const wrapper = mount(ContextWidget, {
      props: { nodeId: 801, initialJson: bundleJson(false), upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();
    const bundle = wrapper.find(".wp-bundle");
    expect(bundle.exists()).toBe(true);
    expect(bundle.classes()).not.toContain("wp-bundle--collapsed");
    wrapper.unmount();
  });

  it("renders .wp-bundle-children in DOM even when collapsed (CSS hides via opacity + grid-template-rows)", async () => {
    const wrapper = mount(ContextWidget, {
      props: { nodeId: 802, initialJson: bundleJson(true), upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();
    // v-show was dropped in Phase B.1 — children stay in DOM so the
    // transition can animate frame + opacity together.
    const children = wrapper.find(".wp-bundle-children");
    expect(children.exists()).toBe(true);
    wrapper.unmount();
  });
});

describe("ContextWidget bundle MOD detection", () => {
  function makeBundleJson(opts: { childHash: string; fingerprint?: string }): string {
    return JSON.stringify({
      version: 1,
      modules: [
        {
          id: "leaf-aaa", _uid: "u-leaf", type: "wildcard", enabled: true,
          meta: { name: "leaf" }, entries: [],
          payload: { var_binding: "v", options: [] },
          payload_hash: opts.childHash,
          bundle_origin: "buid-mod-test",
        },
      ],
      bundles: [{
        _uid: "buid-mod-test", library_id: "lib-mod-test",
        start_idx: 0, end_idx: 0,
        enabled: true, collapsed: false,
        inserted_at_hash: "h-B", name: "MOD test", color: null,
        ...(opts.fingerprint !== undefined ? { snapshot_fingerprint: opts.fingerprint } : {}),
      }],
    });
  }

  it("backfill: workflow without snapshot_fingerprint mounts clean (no modified chip)", async () => {
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9401,
        initialJson: makeBundleJson({ childHash: "h-leaf-1" }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    await flushPromises();
    const modifiedBadge = wrapper.find(".wp-mod-badge--mod");
    expect(modifiedBadge.exists()).toBe(false);
    wrapper.unmount();
  });

  it("stored fingerprint matches current state → no modified chip", async () => {
    // Compute the fingerprint the helper would produce for this leaf
    // arrangement, embed it as the stored snapshot_fingerprint, and
    // verify the chip stays off (no divergence).
    const { computeBundleFingerprint } = await import("./bundles/bundle-fingerprint");
    const leafMod = {
      _uid: "u-leaf", id: "leaf-aaa", type: "wildcard" as const,
      enabled: true, collapsed: false,
      meta: { name: "leaf" }, entries: [],
      payload: { var_binding: "v", options: [] },
      payload_hash: "h-leaf-1", bundle_origin: "buid-mod-test",
      instance: {},
    };
    const fp = computeBundleFingerprint(
      { _uid: "buid-mod-test", library_id: "lib", start_idx: 0, end_idx: 0,
        enabled: true, collapsed: false, inserted_at_hash: "h",
        name: "x", color: null },
      [leafMod],
    );
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9402,
        initialJson: makeBundleJson({ childHash: "h-leaf-1", fingerprint: fp }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    await flushPromises();
    expect(wrapper.find(".wp-mod-badge--mod").exists()).toBe(false);
    wrapper.unmount();
  });

  it("stored fingerprint differs from current state → modified chip appears", async () => {
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9403,
        // Fingerprint deliberately set to a value that won't match
        // any computation over the actual leaf → modified=true.
        initialJson: makeBundleJson({
          childHash: "h-leaf-1",
          fingerprint: "v2:00000000",  // version-current but won't match computed hash
        }),
        upstreamVars: [],
        onChange: () => {},
      },
    });
    await flushPromises();
    const modifiedBadge = wrapper.find(".wp-mod-badge--mod");
    expect(modifiedBadge.exists()).toBe(true);
    expect(modifiedBadge.text()).toBe("modified");
    wrapper.unmount();
  });

  it("library-drifted AND snapshot-modified can both fire (both chips render)", async () => {
    // Set inserted_at_hash != live library hash AND fingerprint mismatch.
    const json = JSON.stringify({
      version: 1,
      modules: [{
        id: "leaf-aaa", _uid: "u-leaf", type: "wildcard", enabled: true,
        meta: { name: "leaf" }, entries: [],
        payload: { var_binding: "v", options: [] },
        payload_hash: "h-leaf-1",
        bundle_origin: "buid-mod-test",
      }],
      bundles: [{
        _uid: "buid-mod-test", library_id: "lib-mod-test",
        start_idx: 0, end_idx: 0,
        enabled: true, collapsed: false,
        inserted_at_hash: "h-OLD", name: "Both", color: null,
        snapshot_fingerprint: "v2:00000000",  // version-current but won't match computed hash
      }],
    });
    // Stub the bundle-hashes store so libraryDrifted = true.
    const { bundleHashes } = await import("./drift-store");
    bundleHashes.value = { "lib-mod-test": "h-NEW" };
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 9404, initialJson: json, upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();
    expect(wrapper.find(".wp-mod-badge--drift").exists()).toBe(true);
    expect(wrapper.find(".wp-mod-badge--mod").exists()).toBe(true);
    wrapper.unmount();
    bundleHashes.value = null; // restore
  });
});

// ── Node codename header chip ───────────────────────────────────────────────
// The node header shows a FIXED, read-only codename — a stable
// adjective-noun derived from the litegraph node id (node-codename.ts) — so
// cross-node UI (constraint reach pick-list, pair popovers) can name WHICH
// node a target instance lives in. POV-independent + unique on the canvas,
// and NOT editable (replaced the old editable label + walk-position letter).

describe("ContextWidget node codename chip", () => {
  it("renders [data-test=node-label] showing the node's stable codename", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 7000,
        initialJson: '{"version":1,"modules":[]}',
        upstreamVars: [],
        onChange: () => {},
      },
    });
    const chip = wrapper.find('[data-test="node-label"]');
    expect(chip.exists()).toBe(true);
    expect(chip.text()).toContain(baseCodename(7000));
    wrapper.unmount();
  });

  it("is read-only — exposes no edit input", () => {
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 7001,
        initialJson: '{"version":1,"modules":[]}',
        upstreamVars: [],
        onChange: () => {},
      },
    });
    expect(wrapper.find('[data-test="node-label-input"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it("derives the codename from the node id, ignoring chainModules / position", () => {
    // The core fix for the old A/B/C scheme: the chip is purely id-derived
    // now, so it never depends on walk position or any chainModules label.
    const wrapper = mount(ContextWidget, {
      props: {
        nodeId: 7002,
        initialJson: '{"version":1,"modules":[]}',
        upstreamVars: [],
        chainModules: [
          { id: "own", rowKey: "7002#own-uid", type: "wildcard", payload: {}, nodeLabel: "ignored-label" },
        ],
        onChange: () => {},
      },
    });
    const chip = wrapper.find('[data-test="node-label"]');
    expect(chip.text()).toContain(baseCodename(7002));
    expect(chip.text()).not.toContain("ignored-label");
    wrapper.unmount();
  });
});

// ── Bulk toolbar: bundle-aware collapse / expand / toggle-all ────────────────
// Toggle-all must operate on TOP-LEVEL units — standalone modules + bundle
// MASTER toggles — never reach inside a bundle to flip child modules (the
// master gates them; effective = master AND child). Collapse/expand-all must
// flip bundle FRAMES too, not just module cards. The three buttons match the
// small row-icon size.

describe("ContextWidget bulk toolbar — bundle-aware", () => {
  function mountMixed(opts: { bundleEnabled?: boolean; stdEnabled?: boolean } = {}) {
    const bundleEnabled = opts.bundleEnabled ?? true;
    const stdEnabled = opts.stdEnabled ?? true;
    const modules = [
      {
        id: "ch0aaaaa", _uid: "u0", type: "wildcard", enabled: true, collapsed: false,
        meta: { name: "ch0" }, entries: [], payload: { var_binding: "v0", options: [] },
        payload_hash: "ph0", bundle_origin: "bUID",
      },
      {
        id: "ch1aaaaa", _uid: "u1", type: "wildcard", enabled: true, collapsed: false,
        meta: { name: "ch1" }, entries: [], payload: { var_binding: "v1", options: [] },
        payload_hash: "ph1", bundle_origin: "bUID",
      },
      {
        id: "stdaaaaa", _uid: "u2", type: "wildcard", enabled: stdEnabled, collapsed: false,
        meta: { name: "std" }, entries: [], payload: { var_binding: "vs", options: [] },
        payload_hash: "phs",
      },
    ];
    const bundles = [{
      _uid: "bUID", library_id: "lib_b", start_idx: 0, end_idx: 1,
      enabled: bundleEnabled, collapsed: false, name: "Group", color: null,
    }];
    const onChange = vi.fn();
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: {
        nodeId: 9400,
        initialJson: JSON.stringify({ version: 1, modules, bundles }),
        upstreamVars: [],
        onChange,
      },
    });
    return { wrapper, onChange };
  }
  function lastParsed(onChange: ReturnType<typeof vi.fn>) {
    const calls = onChange.mock.calls;
    return JSON.parse(calls[calls.length - 1][0] as string) as {
      modules: Array<{ _uid: string; enabled: boolean; collapsed?: boolean }>;
      bundles: Array<{ _uid: string; enabled: boolean; collapsed: boolean }>;
    };
  }
  const findMod = (p: ReturnType<typeof lastParsed>, uid: string) =>
    p.modules.find((m) => m._uid === uid)!;

  it("toggle-all flips the bundle MASTER + standalone module, leaving bundle children untouched", async () => {
    const { wrapper, onChange } = mountMixed();
    onChange.mockClear();
    await wrapper.find('[aria-label="Toggle all enabled"]').trigger("click");
    const p = lastParsed(onChange);
    expect(p.bundles[0].enabled).toBe(false);          // master flipped off
    expect(findMod(p, "u2").enabled).toBe(false);      // standalone flipped off
    // Children NOT reached — gated by the master, restore-safe.
    expect(findMod(p, "u0").enabled).toBe(true);
    expect(findMod(p, "u1").enabled).toBe(true);
    wrapper.unmount();
  });

  it("toggle-all re-enables when every top-level unit is already off", async () => {
    const { wrapper, onChange } = mountMixed({ bundleEnabled: false, stdEnabled: false });
    onChange.mockClear();
    await wrapper.find('[aria-label="Toggle all enabled"]').trigger("click");
    const p = lastParsed(onChange);
    expect(p.bundles[0].enabled).toBe(true);
    expect(findMod(p, "u2").enabled).toBe(true);
    wrapper.unmount();
  });

  it("collapse-all collapses bundle FRAMES + module cards; expand-all expands both", async () => {
    const { wrapper, onChange } = mountMixed();
    onChange.mockClear();
    await wrapper.find('[aria-label="Collapse all modules"]').trigger("click");
    let p = lastParsed(onChange);
    expect(p.bundles[0].collapsed).toBe(true);
    expect(p.modules.every((m) => m.collapsed === true)).toBe(true);
    onChange.mockClear();
    await wrapper.find('[aria-label="Expand all modules"]').trigger("click");
    p = lastParsed(onChange);
    expect(p.bundles[0].collapsed).toBe(false);
    expect(p.modules.every((m) => m.collapsed === false)).toBe(true);
    wrapper.unmount();
  });

  it("the three bulk buttons are the shared row icon button", () => {
    const { wrapper } = mountMixed();
    for (const label of ["Collapse all modules", "Expand all modules", "Toggle all enabled"]) {
      const btn = wrapper.find(`[aria-label="${label}"]`);
      expect(btn.exists()).toBe(true);
      expect(btn.classes()).toContain("wp-icon-btn");
    }
    wrapper.unmount();
  });
});

describe("ContextWidget collapsed bundles", () => {
  const json = (collapsed: boolean): string => JSON.stringify({
    version: 1,
    modules: [{
      id: "dddddddd", type: "wildcard", enabled: true, meta: { name: "Lost" }, entries: [],
      payload: { var_binding: "v", options: [{ id: "o1", value: "x", weight: 1 }] },
      payload_hash: "h1", bundle_origin: "buidcollapse1",
    }],
    bundles: [{
      _uid: "buidcollapse1", library_id: "bn_c", start_idx: 0, end_idx: 0,
      enabled: true, collapsed, inserted_at_hash: "h", name: "Box", color: null,
    }],
  });

  it("hidden rows don't widen the node; the header shows their dot", async () => {
    const { hashes } = await import("./drift-store");
    hashes.value = {}; // library loaded, the row's id isn't in it → missing
    try {
      const widths: number[] = [];
      mount(ContextWidget, {
        attachTo: document.body,
        props: {
          nodeId: 401, initialJson: json(true), upstreamVars: [], onChange: () => {},
          onRequestMinWidth: (w: number) => widths.push(w),
        },
      });
      await flushPromises();
      expect(widths[widths.length - 1]).toBe(380);
      const dots = document.querySelectorAll("[data-test=bundle-alerts] .wp-bundle-alert");
      expect(Array.from(dots).map((d) => d.getAttribute("data-alert"))).toEqual(["missing"]);

      const open: number[] = [];
      mount(ContextWidget, {
        attachTo: document.body,
        props: {
          nodeId: 402, initialJson: json(false), upstreamVars: [], onChange: () => {},
          onRequestMinWidth: (w: number) => open.push(w),
        },
      });
      await flushPromises();
      expect(open[open.length - 1]).toBe(440);
      expect(document.querySelectorAll("[data-bundle-uid=buidcollapse1] [data-test=bundle-alerts]").length).toBe(1);
    } finally {
      resetDriftStore();
    }
  });
});

describe("ContextWidget — Show node", () => {
  it("unfolds the bundles around the module WP Debug points at", async () => {
    const initialJson = JSON.stringify({
      version: 1,
      modules: [
        {
          id: "eeeeeeee", _uid: "m-child", type: "wildcard", enabled: true,
          meta: { name: "Deep" }, entries: [],
          payload: { var_binding: "v", options: [{ id: "o1", value: "x", weight: 1 }] },
          payload_hash: "h", bundle_origin: "b-inner",
        },
      ],
      bundles: [
        { _uid: "b-outer", library_id: "bn_o", start_idx: 0, end_idx: 0, enabled: true, collapsed: true, inserted_at_hash: "h", name: "Outer", color: null },
        { _uid: "b-inner", parent_uid: "b-outer", library_id: "bn_i", start_idx: 0, end_idx: 0, enabled: true, collapsed: true, inserted_at_hash: "h", name: "Inner", color: null },
        { _uid: "b-other", library_id: "bn_x", start_idx: 0, end_idx: 0, enabled: true, collapsed: true, inserted_at_hash: "h", name: "Other", color: null },
      ],
    });
    const wrapper = mount(ContextWidget, {
      attachTo: document.body,
      props: { nodeId: 302, initialJson, upstreamVars: [], onChange: () => {} },
    });
    await flushPromises();
    const folded = () => [...document.querySelectorAll(".wp-bundle--collapsed")].map((el) => el.getAttribute("data-uid"));
    expect(folded()).toContain("b-outer");
    wrapper.find("[data-wp-reveal]").element.dispatchEvent(new CustomEvent("wp-reveal", { detail: { uid: "m-child" } }));
    await flushPromises();
    expect(folded()).not.toContain("b-outer");
    expect(folded()).not.toContain("b-inner");
    wrapper.unmount();
  });
});

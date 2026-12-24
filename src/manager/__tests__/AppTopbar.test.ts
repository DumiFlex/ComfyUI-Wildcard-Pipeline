import { mount, flushPromises } from "@vue/test-utils";
import { setActivePinia, createPinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";

import AppTopbar from "../layout/AppTopbar.vue";
import { mascotPanel } from "../mascots/panel";
import { useUiStore } from "../stores/uiStore";
import * as releaseCheck from "../composables/useReleaseCheck";
import * as browserHistory from "../composables/useBrowserHistory";

// Community status pill / sign-in / user-menu surfaces moved to the
// `feat/community-tab` branch alongside the views that need them. Topbar
// on main only carries the always-on chrome (brand, mascots, tweaks,
// settings cog), so this suite shrinks accordingly.

function makeRouter(start = "/wildcards"): Router {
  const r = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: { template: "<div/>" } },
      { path: "/dashboard", name: "dashboard", component: { template: "<div/>" } },
      { path: "/wildcards", name: "wildcards", component: { template: "<div/>" } },
      { path: "/settings/:section?", name: "settings", component: { template: "<div/>" } },
      { path: "/whats-new", name: "whats-new", component: { template: "<div/>" } },
    ],
  });
  r.push(start);
  return r;
}

async function mountTopbar(start = "/wildcards") {
  const router = makeRouter(start);
  await router.isReady();
  const wrap = mount(AppTopbar, {
    global: { plugins: [router] },
  });
  await flushPromises();
  return { wrap, router };
}

beforeEach(() => {
  setActivePinia(createPinia());
  // The update-pill test spies on `useReleaseCheck` and pins `current` to a
  // fixed version. Module spies outlive the test that made them, so without
  // this every later test silently runs against that stub — which is exactly
  // how the what's-new dot appeared to misbehave when it was fine.
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("AppTopbar.vue", () => {
  it("renders the brand link with logo + version", async () => {
    const { wrap } = await mountTopbar();
    const brand = wrap.find('[data-test="topbar-brand"]');
    expect(brand.exists()).toBe(true);
    expect(brand.text()).toContain("Wildcard Pipeline");
    expect(brand.text()).toMatch(/v\d/);
    expect(brand.find("svg.wp-logo").exists()).toBe(true);
  });

  it("calls ui.toggleSidebar when the bars button is clicked", async () => {
    const { wrap } = await mountTopbar();
    const ui = useUiStore();
    expect(ui.sidebarCollapsed).toBe(false);
    await wrap.find('[data-test="topbar-toggle"]').trigger("click");
    expect(ui.sidebarCollapsed).toBe(true);
  });

  it("opens and closes the mascots' panel from the mascot button", async () => {
    const { wrap, router } = await mountTopbar();
    const before = router.currentRoute.value.path;
    expect(wrap.find('[data-test="topbar-theme"]').exists()).toBe(false);
    await wrap.find('[data-test="topbar-mascots"]').trigger("click");
    expect(mascotPanel.value).toBe(true);
    expect(wrap.find('[data-test="topbar-mascots"]').attributes("aria-pressed")).toBe("true");
    await wrap.find('[data-test="topbar-mascots"]').trigger("click");
    expect(mascotPanel.value).toBe(false);
    expect(router.currentRoute.value.path).toBe(before);
  });

  it("does not render any community-specific surfaces", async () => {
    const { wrap } = await mountTopbar("/wildcards");
    expect(wrap.find('[data-test="topbar-status"]').exists()).toBe(false);
    expect(wrap.find('[data-test="topbar-signin"]').exists()).toBe(false);
    expect(wrap.find('[data-test="topbar-user"]').exists()).toBe(false);
  });

  it("navigates to /settings when settings cog clicked", async () => {
    const { wrap, router } = await mountTopbar();
    await wrap.find('[data-test="topbar-settings"]').trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/settings");
  });

  it("renders back-arrow button", async () => {
    const { wrap } = await mountTopbar();
    const btn = wrap.find('[data-test="topbar-back"]');
    expect(btn.exists()).toBe(true);
  });

  it("back-arrow button is disabled when window.history.length is 1", async () => {
    // JSDOM sets history.length to 1 in the test environment.
    const { wrap } = await mountTopbar();
    await flushPromises();
    const btn = wrap.find('[data-test="topbar-back"]');
    // In JSDOM, window.history.length === 1 (single entry), so canGoBack = false.
    expect(btn.attributes("disabled")).toBeDefined();
  });

  it("calls router.back() on click when enabled", async () => {
    // The kit Button ignores clicks while its `disabled` prop is set, so
    // pretend there is history to go back to.
    vi.spyOn(browserHistory, "useBrowserHistory").mockReturnValue({ canGoBack: ref(true) });
    const { wrap, router } = await mountTopbar();
    const backSpy = vi.spyOn(router, "back").mockImplementation(() => {});
    const btn = wrap.find('[data-test="topbar-back"]');
    expect(btn.attributes("disabled")).toBeUndefined();
    await btn.trigger("click");
    expect(backSpy).toHaveBeenCalledOnce();
    backSpy.mockRestore();
  });

  it("clicking the update pill opens the dialog instead of navigating", async () => {
    // Force an available update so the pill renders, and stub the dialog
    // to a marker that only appears while open.
    vi.spyOn(releaseCheck, "useReleaseCheck").mockReturnValue({
      current: "2.9.0",
      latestVersion: ref("2.10.0"),
      hasUpdate: ref(true),
      severity: ref("minor"),
      releaseBody: ref("- notes"),
      releaseUrl: ref("https://x/r"),
      lastChecked: ref(null),
      checking: ref(false),
      rateLimitedUntil: ref(null),
      history: ref([]),
      historyLoading: ref(false),
      loadHistory: vi.fn(),
      checkNow: vi.fn(),
    } as ReturnType<typeof releaseCheck.useReleaseCheck>);

    const router = makeRouter();
    await router.isReady();
    const wrap = mount(AppTopbar, {
      global: {
        plugins: [router],
        stubs: { UpdateDialog: { template: '<div data-test="dlg-stub" v-if="open" />', props: ["open"] } },
      },
    });
    await flushPromises();

    expect(wrap.find('[data-test="dlg-stub"]').exists()).toBe(false);
    await wrap.find('[data-test="topbar-update-indicator"]').trigger("click");
    expect(wrap.find('[data-test="dlg-stub"]').exists()).toBe(true);
    expect(router.currentRoute.value.path).not.toBe("/dashboard");
  });
});

/**
 * The unread dot is the ONLY signal that a release happened — the card that
 * used to say so is gone. If it fails to light, the notes are unreachable in
 * practice; if it fails to clear, the button nags forever.
 */
describe("AppTopbar.vue — what's new", () => {
  const version = (globalThis as unknown as { __APP_VERSION__: string }).__APP_VERSION__;

  it("links to the what's new page", async () => {
    const { wrap } = await mountTopbar();
    const btn = wrap.find('[data-test="topbar-whats-new"]');
    expect(btn.exists()).toBe(true);
    expect(btn.attributes("href")).toContain("/whats-new");
  });

  it("shows no dot on a fresh install — nothing has changed yet", async () => {
    localStorage.clear();
    const { wrap } = await mountTopbar();
    expect(wrap.find('[data-test="topbar-whats-new-dot"]').exists()).toBe(false);
  });

  it("lights the dot when the running version differs from the last one read", async () => {
    localStorage.setItem(
      "wp-engagement-v1",
      JSON.stringify({ days: [], star: "pending", laterOn: null, seenVersion: "0.0.1" }),
    );
    const { wrap } = await mountTopbar();
    expect(wrap.find('[data-test="topbar-whats-new-dot"]').exists()).toBe(true);
  });

  it("hides the dot once this version's notes have been read", async () => {
    localStorage.setItem(
      "wp-engagement-v1",
      JSON.stringify({ days: [], star: "pending", laterOn: null, seenVersion: version }),
    );
    const { wrap } = await mountTopbar();
    expect(wrap.find('[data-test="topbar-whats-new-dot"]').exists()).toBe(false);
  });
});

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useToast } from "@/kit/useToast";
import { useSystemStore } from "../systemStore";

describe("systemStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("starts with canRestart = null", () => {
    const store = useSystemStore();
    expect(store.canRestart).toBeNull();
    expect(store.restarting).toBe(false);
  });

  /** Our server's answer to "which Managers have routes here". */
  function serverSays(v3: boolean, v4: boolean, extra: (url: string) => Promise<Response> | null = () => null) {
    return vi.fn().mockImplementation((url: string) => {
      if (url === "/wp/api/system/manager") {
        return Promise.resolve(new Response(JSON.stringify({ v3, v4 }), { status: 200 }));
      }
      return extra(url) ?? Promise.reject(new Error("unexpected url " + url));
    });
  }

  it("asks our server which Manager is there, never the Manager routes", async () => {
    const fetchMock = serverSays(true, false);
    vi.stubGlobal("fetch", fetchMock);
    const store = useSystemStore();
    await store.detectRestartCapability();
    expect(fetchMock).toHaveBeenCalledWith("/wp/api/system/manager", { method: "GET" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(store.canRestart).toBe(true);
  });

  it("finds the Manager built into ComfyUI and reboots through /v2", async () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, reload: reloadMock },
    });
    const fetchMock = serverSays(false, true, (url) => {
      if (url === "/v2/manager/is_legacy_manager_ui") return Promise.resolve(new Response("{}", { status: 200 }));
      if (url === "/v2/manager/reboot") return Promise.reject(new Error("connection dropped"));
      if (url === "/wp/api/database/config") return Promise.resolve(new Response("{}", { status: 200 }));
      return null;
    });
    vi.stubGlobal("fetch", fetchMock);
    const store = useSystemStore();
    await store.detectRestartCapability();
    expect(store.canRestart).toBe(true);

    const p = store.restart();
    await vi.advanceTimersByTimeAsync(3000);
    await p;
    expect(fetchMock).toHaveBeenCalledWith("/v2/manager/reboot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    expect(fetchMock).not.toHaveBeenCalledWith("/manager/reboot", expect.anything());
    expect(reloadMock).toHaveBeenCalled();
  });

  it("sets canRestart=false when no Manager is there, without probing its routes", async () => {
    const fetchMock = serverSays(false, false);
    vi.stubGlobal("fetch", fetchMock);
    const store = useSystemStore();
    await store.detectRestartCapability();
    expect(store.canRestart).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to probing the Manager routes when our server can't say", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation((url: string) =>
      Promise.resolve(new Response("", { status: url === "/manager/queue/status" ? 200 : 404 }))));
    const store = useSystemStore();
    await store.detectRestartCapability();
    expect(store.canRestart).toBe(true);
  });

  it("sets canRestart=false on network error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("net")));
    const store = useSystemStore();
    await store.detectRestartCapability();
    expect(store.canRestart).toBe(false);
  });

  it("probes once per session, also when two callers ask at once", async () => {
    const fetchMock = serverSays(true, false);
    vi.stubGlobal("fetch", fetchMock);
    const store = useSystemStore();
    await Promise.all([store.detectRestartCapability(), store.detectRestartCapability()]);
    await store.detectRestartCapability();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("restart fires POST then reloads after server comes back", async () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, reload: reloadMock },
    });
    let postCalled = false;
    let configCalls = 0;
    const fetchMock = vi.fn().mockImplementation((url: string, init?: RequestInit) => {
      if (url === "/manager/reboot" && init?.method === "POST") {
        postCalled = true;
        return Promise.reject(new Error("connection dropped"));  // realistic
      }
      if (url === "/wp/api/database/config") {
        configCalls += 1;
        // First poll fails (server still booting), second succeeds.
        if (configCalls === 1) return Promise.reject(new Error("ECONNREFUSED"));
        return Promise.resolve(new Response("{}", { status: 200 }));
      }
      return Promise.reject(new Error("unexpected url " + url));
    });
    vi.stubGlobal("fetch", fetchMock);

    const store = useSystemStore();
    const p = store.restart();
    // Skip the 2s head start.
    await vi.advanceTimersByTimeAsync(2000);
    // Drive both poll iterations.
    await vi.advanceTimersByTimeAsync(1000);
    await vi.advanceTimersByTimeAsync(1000);
    await p;

    expect(postCalled).toBe(true);
    expect(reloadMock).toHaveBeenCalled();
    expect(store.restartError).toBeNull();
  });

  it("restart records error if server doesn't come back in time", async () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, reload: reloadMock },
    });
    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.reject(new Error("ECONNREFUSED")),
    );
    vi.stubGlobal("fetch", fetchMock);

    const store = useSystemStore();
    const p = store.restart();
    // Advance past the entire 2 min timeout window (head start + polling).
    await vi.advanceTimersByTimeAsync(125_000);
    await p;

    expect(reloadMock).not.toHaveBeenCalled();
    expect(store.restartError).toContain("2 minutes");
    expect(store.restarting).toBe(false);
  });

  it("says so and doesn't reload when the Manager refuses the restart", async () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, reload: reloadMock },
    });
    useToast().toasts.value = [];
    // The server never goes down: it keeps answering the poll.
    vi.stubGlobal("fetch", vi.fn().mockImplementation((url: string) => Promise.resolve(
      url === "/manager/reboot"
        ? new Response("Invalid Content-Type", { status: 400 })
        : new Response("{}", { status: 200, headers: { "X-WP-Startup-Id": "a" } }),
    )));
    const store = useSystemStore();
    await store.restart();

    expect(reloadMock).not.toHaveBeenCalled();
    expect(store.restarting).toBe(false);
    expect(store.restartError).toContain("400");
    expect(useToast().toasts.value[0]?.detail).toContain("Invalid Content-Type");
  });

  it("waits for the new process, not just for an answer", async () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, reload: reloadMock },
    });
    let id = "old";
    vi.stubGlobal("fetch", vi.fn().mockImplementation((url: string) => (
      url === "/manager/reboot"
        ? Promise.reject(new Error("connection dropped"))
        : Promise.resolve(new Response("{}", { status: 200, headers: { "X-WP-Startup-Id": id } }))
    )));
    const store = useSystemStore();
    const p = store.restart();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(reloadMock).not.toHaveBeenCalled();
    id = "new";
    await vi.advanceTimersByTimeAsync(1000);
    await p;
    expect(reloadMock).toHaveBeenCalledTimes(1);
  });

  it("takes a proxy's 502 for the dropped connection, not for a refusal", async () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...window.location, reload: reloadMock },
    });
    let id = "old";
    vi.stubGlobal("fetch", vi.fn().mockImplementation((url: string) => {
      if (url === "/manager/reboot") {
        id = "new";
        return Promise.resolve(new Response(null, { status: 502 }));
      }
      return Promise.resolve(new Response("{}", { status: 200, headers: { "X-WP-Startup-Id": id } }));
    }));
    const store = useSystemStore();
    const p = store.restart();
    await vi.advanceTimersByTimeAsync(3000);
    await p;
    expect(store.restartError).toBeNull();
    expect(reloadMock).toHaveBeenCalledTimes(1);
  });
});

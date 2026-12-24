import { aiRequestContext } from "../utils/ai-context";
import type { CommitOk, CommitPayload } from "../import-export/commit";
import { startDebug } from "./ai-debug";
import { endAiRequest, startAiRequest, watchesProgress } from "./ai-progress";
import { watchRequest } from "../mascots/signals";
import type { MascotKind } from "../mascots/unsent";
import type { WildcardFilesResult, WildcardFixLine, WildcardFolder } from "../import-export/wildcard-files";
import type {
  BundleCreateInput, BundleListResponse, BundleRow, BundleUpdateInput,
  CategoryCreateInput, CategoryRow,
  DatabaseConfig, DatabaseConfigUpdate,
  BackupCreated, BackupEntry, BackupList, RestoreResult, ServerSettings, ServerSettingsPatch,
  AiConfig, AiConfigPatch, AiTestResult, AiThinkingInfo, AiIndexStatus, AiWildcardDraftRequest, AiWildcardDraftResult,
  AiWildcardEditRequest,
  AiWildcardEditResult,
  AiWebFound,
  AiDerivationDraftRequest,
  AiTextDraftRequest,
  AiTextDraftResult,
  AiDerivationDraftResult,
  AiConstraintDraftRequest,
  AiConstraintDraftResult,
  AiLibraryNoteSuggestRequest,
  AiLibraryNoteSuggestResult,
  AiOrganizeRequest,
  AiOrganizeResult,
  AiChatRequest,
  AiChatResume,
  AiChatResult,
  AiChatRetry,
  AiChatContext,
  AiChatRating,
  AiChatDetail,
  AiCompareChange,
  AiCompareResult,
  AiChatEvent,
  AiChatStreamEvent,
  AiChatSummary,
  AiSavedRequest,
  AiBundleSplitGroup,
  AiImportLines, AiImportPlan, AiImportRow, AiVersionCheck,
  AiVersionPlan,
  AiVersionSaved,
  AiVersionTexts,
  AiVersionWritten,
  AiPackBuilt,
  AiPackChangeResult,
  AiPackCheck,
  AiPackInstallResult,
  AiPackItemResult,
  AiPackPlan,
  AiPackPlanRequest,
  AiPackPlanResult,
  AiPackStreamEvent,
  AiPackRecommended,
  AiPackSpecLine,
  AiPackReview,
  AiPackSettings,
  AiDescribeRequest,
  AiDescribeResult,
  TagStatus, TagSuggestResponse, TagDownloadResult, LibraryTagUpdateCounts,
  HealthCanvasFacts, HealthScan, HealthVariety,
  ModelKind, ModelSourceStatus, ModelSuggestResponse,
  DatabaseInfo, MaintenanceOp, MaintenanceResult,
  EmbedBundle,
  MatchRequest, MatchResponse,
  ModuleCreateInput, ModuleListResponse, ModuleRow, ModuleUpdateInput,
  SnapshotShape,
  ScenarioRunRequest, ScenarioRunResponse, ImportedStandin,
  ScenarioRow, ScenarioCreateInput, ScenarioUpdateInput, ScenarioListResponse,
  TemplateCreateInput, TemplateListResponse, TemplateRow, TemplateUpdateInput,
} from "./types";

export class ApiError extends Error {
  /** `blockedServer`: the line that approves the server address this request
   *  tried to save ("" when nothing would). */
  constructor(public status: number, message: string, public blockedServer?: string) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Backend tags every response with `X-WP-Startup-Id` (a UUID generated
 * once per ComfyUI process). We cache the first value seen and dispatch
 * a `wp:server-restarted` window event on mismatch. The staleStore
 * listens and flips its flag, surfacing a "page out of date" banner.
 *
 * Lives at module scope (not inside a store) because every fetch goes
 * through `request()` regardless of which composable kicked it off,
 * and we want a single cache.
 */
let cachedStartupId: string | null = null;

let versionMismatchSent = false;

function checkStartupId(resp: Response): void {
  // `X-WP-Version` is the pack version installed on disk. When it differs
  // from the version this page was built as, the pack was updated under us:
  // flag the page stale even if we never saw the restart itself.
  const version = resp.headers.get("X-WP-Version") ?? "";
  if (version && version !== __APP_VERSION__ && !versionMismatchSent) {
    versionMismatchSent = true;
    window.dispatchEvent(new CustomEvent("wp:server-restarted", { detail: { version } }));
  }
  const sid = resp.headers.get("X-WP-Startup-Id");
  if (!sid) return;
  if (cachedStartupId === null) {
    cachedStartupId = sid;
    return;
  }
  if (sid !== cachedStartupId) {
    cachedStartupId = sid;
    window.dispatchEvent(new CustomEvent("wp:server-restarted", { detail: { version } }));
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string> | undefined ?? {}),
  };
  // FormData sets its own multipart boundary header.
  if (init.body !== undefined && !(init.body instanceof FormData)) {
    headers["content-type"] = "application/json";
  }
  const progress = watchesProgress(path, init.method) ? startAiRequest(path) : null;
  if (progress) headers["X-WP-Progress"] = progress;
  const debug = startDebug(path, init.method);
  if (debug) headers["X-WP-Debug"] = debug;
  const finished = watchRequest(path, init.method);
  let resp: Response | undefined;
  try {
    resp = await fetch(path, { ...init, headers });
  } finally {
    if (progress) endAiRequest(progress);
    finished(resp?.ok === true);
  }
  checkStartupId(resp);
  if (resp.status === 204) return undefined as T;
  let body: unknown;
  try { body = await resp.json(); } catch { body = null; }
  if (!resp.ok) {
    const message = (body as { error?: string } | null)?.error
      ?? `request failed (${resp.status})`;
    throw new ApiError(resp.status, message,
      (body as { blocked_server?: string } | null)?.blocked_server);
  }
  return body as T;
}

/** Read an NDJSON stream of `{type, …}` events: `done` carries the answer
 *  (`result`), `error` fails, the rest go to `onEvent`. */
async function readEvents<T, E>(resp: Response, onEvent: (event: E) => void): Promise<T> {
  if (!resp.ok || !resp.body) {
    let err: unknown = null;
    try { err = await resp.json(); } catch { err = null; }
    throw new ApiError(resp.status,
      (err as { error?: string } | null)?.error ?? `request failed (${resp.status})`);
  }
  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  const got: { result: T | null; failure: ApiError | null } = { result: null, failure: null };
  const take = (line: string): void => {
    if (!line.trim()) return;
    let event: { type?: string; result?: T; status?: number; message?: string };
    try { event = JSON.parse(line) as typeof event; } catch { return; }
    if (event.type === "done") got.result = event.result ?? null;
    else if (event.type === "error") got.failure = new ApiError(event.status ?? 502, event.message ?? "something went wrong");
    else onEvent(event as E);
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let nl = buf.indexOf("\n");
    while (nl >= 0) {
      take(buf.slice(0, nl));
      buf = buf.slice(nl + 1);
      nl = buf.indexOf("\n");
    }
  }
  take(buf + decoder.decode());
  if (got.failure) throw got.failure;
  if (!got.result) throw new ApiError(502, "the answer stopped before it finished");
  return got.result;
}

/** An AI POST whose progress streams back (`X-WP-Stream`, `wp_api/_ai_progress.py`):
 *  its steps, reasoning and status go to `onEvent`, then the route's JSON. */
async function streamAi<T>(
  path: string, body: object, onEvent: (event: AiPackStreamEvent) => void, signal?: AbortSignal,
): Promise<T> {
  const progress = startAiRequest(path);
  const headers: Record<string, string> = {
    "content-type": "application/json", "X-WP-Progress": progress, "X-WP-Stream": "1",
  };
  const debug = startDebug(path, "POST");
  if (debug) headers["X-WP-Debug"] = debug;
  try {
    const resp = await fetch(path, { method: "POST", body: JSON.stringify(body), signal, headers });
    checkStartupId(resp);
    return await readEvents<T, AiPackStreamEvent>(resp, onEvent);
  } finally {
    endAiRequest(progress);
  }
}

/** POST a chat turn with `stream: true` and read its NDJSON events. */
async function streamChat(
  body: object, onEvent: (event: AiChatStreamEvent) => void, signal?: AbortSignal,
): Promise<AiChatResult> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const debug = startDebug("/wp/api/ai/chat", "POST");
  if (debug) headers["X-WP-Debug"] = debug;
  const resp = await fetch("/wp/api/ai/chat", {
    method: "POST", body: JSON.stringify(body), signal, headers,
  });
  checkStartupId(resp);
  return readEvents<AiChatResult, AiChatStreamEvent>(resp, onEvent);
}

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") usp.append(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : "";
}

interface ListParams {
  type?: string;
  category?: string;
  q?: string;
  favorites?: boolean;
  limit?: number;
  offset?: number;
}

export const api = {
  modules: {
    list(params: ListParams = {}) {
      const query = qs({
        type: params.type,
        category: params.category,
        q: params.q,
        favorites: params.favorites ? "1" : undefined,
        limit: params.limit,
        offset: params.offset,
      });
      return request<ModuleListResponse>(`/wp/api/modules${query}`, { method: "GET" });
    },
    get(id: string) {
      return request<ModuleRow>(`/wp/api/modules/${id}`, { method: "GET" });
    },
    create(body: ModuleCreateInput) {
      return request<ModuleRow>("/wp/api/modules", {
        method: "POST", body: JSON.stringify(body),
      });
    },
    update(id: string, body: ModuleUpdateInput) {
      return request<ModuleRow>(`/wp/api/modules/${id}`, {
        method: "PUT", body: JSON.stringify(body),
      });
    },
    delete(id: string) {
      return request<void>(`/wp/api/modules/${id}`, { method: "DELETE" });
    },
    snapshot(id: string) {
      return request<SnapshotShape>(`/wp/api/modules/${id}/snapshot`, { method: "POST" });
    },
    duplicate(id: string) {
      return request<ModuleRow>(`/wp/api/modules/${id}/duplicate`, { method: "POST" });
    },
    favorite(id: string) {
      return request<ModuleRow>(`/wp/api/modules/${id}/favorite`, { method: "POST" });
    },
    match(body: MatchRequest) {
      return request<MatchResponse>("/wp/api/modules/match", {
        method: "POST", body: JSON.stringify(body),
      });
    },
    embedBundle(uuids: string[]) {
      return request<EmbedBundle>("/wp/api/modules/embed-bundle", {
        method: "POST", body: JSON.stringify({ uuids }),
      });
    },
    hashes() {
      return request<{ hashes: Record<string, { type: string; payload_hash: string }> }>(
        "/wp/api/modules/hashes", { method: "GET" },
      );
    },
    setCommunityOrigin(
      id: string,
      body: { post_slug: string; version_number: number },
    ) {
      return request<ModuleRow>(`/wp/api/modules/${id}/community-origin`, {
        method: "POST", body: JSON.stringify(body),
      });
    },
  },
  bundles: {
    list(params: ListParams = {}) {
      const query = qs({
        category: params.category,
        q: params.q,
        favorites: params.favorites ? "1" : undefined,
        limit: params.limit,
        offset: params.offset,
      });
      return request<BundleListResponse>(`/wp/api/bundles${query}`, { method: "GET" });
    },
    get(id: string) {
      return request<BundleRow>(`/wp/api/bundles/${id}`, { method: "GET" });
    },
    create(body: BundleCreateInput) {
      return request<BundleRow>("/wp/api/bundles", {
        method: "POST", body: JSON.stringify(body),
      });
    },
    update(id: string, body: BundleUpdateInput) {
      return request<BundleRow>(`/wp/api/bundles/${id}`, {
        method: "PUT", body: JSON.stringify(body),
      });
    },
    delete(id: string) {
      return request<void>(`/wp/api/bundles/${id}`, { method: "DELETE" });
    },
    favorite(id: string) {
      return request<BundleRow>(`/wp/api/bundles/${id}/favorite`, { method: "POST" });
    },
    setCommunityOrigin(
      id: string,
      body: { post_slug: string; version_number: number },
    ) {
      return request<BundleRow>(`/wp/api/bundles/${id}/community-origin`, {
        method: "POST", body: JSON.stringify(body),
      });
    },
  },
  templates: {
    list(params: ListParams = {}) {
      const query = qs({
        category: params.category,
        q: params.q,
        favorites: params.favorites ? "1" : undefined,
        limit: params.limit,
        offset: params.offset,
      });
      return request<TemplateListResponse>(`/wp/api/templates${query}`, { method: "GET" });
    },
    get(id: string) {
      return request<TemplateRow>(`/wp/api/templates/${id}`, { method: "GET" });
    },
    create(body: TemplateCreateInput) {
      return request<TemplateRow>("/wp/api/templates", {
        method: "POST", body: JSON.stringify(body),
      });
    },
    update(id: string, body: TemplateUpdateInput) {
      return request<TemplateRow>(`/wp/api/templates/${id}`, {
        method: "PUT", body: JSON.stringify(body),
      });
    },
    delete(id: string) {
      return request<void>(`/wp/api/templates/${id}`, { method: "DELETE" });
    },
    favorite(id: string) {
      return request<TemplateRow>(`/wp/api/templates/${id}/favorite`, { method: "POST" });
    },
  },
  categories: {
    list() {
      return request<{ items: CategoryRow[] }>("/wp/api/categories", { method: "GET" });
    },
    create(body: CategoryCreateInput) {
      return request<CategoryRow>("/wp/api/categories", {
        method: "POST", body: JSON.stringify(body),
      });
    },
    update(id: string, body: Partial<CategoryCreateInput>) {
      return request<CategoryRow>(`/wp/api/categories/${id}`, {
        method: "PUT", body: JSON.stringify(body),
      });
    },
    delete(id: string) {
      return request<void>(`/wp/api/categories/${id}`, { method: "DELETE" });
    },
  },
  models: {
    /** How many LoRAs and embeddings ComfyUI knows about. Drives the settings
     *  note — a source with zero files is worth saying so before the user
     *  wonders why nothing appears. */
    status() {
      return request<ModelSourceStatus>("/wp/api/models/status", { method: "GET" });
    },
    /** Prefix search across the requested kinds only, so a source the user
     *  switched off costs nothing on the wire. */
    /** `browseAll` asks for the first N of each kind when `q` is empty. Only
     *  set inside a `<lora:`/`embedding:` reference, where the marker itself
     *  is the request — for a bare word an empty query must stay empty. */
    suggest(q: string, kinds: ModelKind[], limit = 10, browseAll = false) {
      const query = `?q=${encodeURIComponent(q)}&kinds=${kinds.join(",")}&limit=${limit}`
        + (browseAll ? "&all=1" : "");
      return request<ModelSuggestResponse>(`/wp/api/models/suggest${query}`, {
        method: "GET",
      });
    },
    /** Re-read both folders. ComfyUI caches its own file lists, so a model
     *  added while the server runs is invisible until something asks again. */
    refresh() {
      return request<ModelSourceStatus>("/wp/api/models/refresh", { method: "POST" });
    },
  },

  /** Share links of link-only community posts (community-links.ts). */
  communityLinks: {
    list() {
      return request<{ links: Record<string, string> }>("/wp/api/community/links", { method: "GET" });
    },
    save(slug: string, token: string) {
      return request<{ slug: string }>("/wp/api/community/links", {
        method: "PUT", body: JSON.stringify({ slug, token }),
      });
    },
  },

  /** The mascots' settings and progress, kept with the library. */
  mascots: {
    get(kind?: MascotKind) {
      return request<Partial<Record<MascotKind, { value: unknown; rev: number }>>>(`/wp/api/mascots${kind ? `?kind=${kind}` : ""}`);
    },
    /** `rev`: the write this one was built on; a newer one there comes back instead of being lost. */
    put(kind: MascotKind, value: unknown, rev?: number) {
      const body = JSON.stringify({ value, rev });
      return request<{ saved: boolean; rev: number; value?: unknown }>(`/wp/api/mascots/${kind}`, {
        // The last one goes out while the page closes. Browsers let a request outlive it up to 64 KB.
        method: "PUT", body, keepalive: body.length < 60_000,
      });
    },
  },

  /** Library health: one scan over the whole library, the findings the
   *  user ignored, and a per-bundle variety run. */
  health: {
    scan(canvas: HealthCanvasFacts | null) {
      return request<HealthScan>("/wp/api/health/scan", {
        method: "POST", body: JSON.stringify({ canvas }),
      });
    },
    ignore(add: string[], remove: string[] = []) {
      return request<{ ignored: string[] }>("/wp/api/health/ignored", {
        method: "PUT", body: JSON.stringify({ add, remove }),
      });
    },
    variety(bundleId: string, seeds = 200) {
      return request<HealthVariety>("/wp/api/health/variety", {
        method: "POST", body: JSON.stringify({ bundle_id: bundleId, seeds }),
      });
    },
  },

  /** Library tags: the free-form labels on modules, bundles and templates.
   *  Not the prompt-tag autocomplete list under `tags` below. Both calls
   *  rewrite every row that carries the tag and report how many changed. */
  libraryTags: {
    /** Rename `from` to `to` everywhere. When `to` already exists this is a
     *  merge: rows carrying both keep one copy. */
    rename(from: string, to: string) {
      return request<{ updated: LibraryTagUpdateCounts }>("/wp/api/library-tags/rename", {
        method: "POST", body: JSON.stringify({ from, to }),
      });
    },
    delete(tag: string) {
      return request<{ updated: LibraryTagUpdateCounts }>("/wp/api/library-tags/delete", {
        method: "POST", body: JSON.stringify({ tag }),
      });
    },
  },

  tags: {
    /** Whether a tag list is installed, and what it contains. Drives Settings:
     *  the toggle is meaningless without a file, so "off" and "impossible"
     *  have to be distinguishable. */
    status() {
      return request<TagStatus>("/wp/api/tags/status", { method: "GET" });
    },
    /** Prefix search. The list itself is never sent to the browser — it is
     *  several megabytes — so matching happens server-side and this returns
     *  one screenful. */
    suggest(q: string, limit = 20) {
      const query = `?q=${encodeURIComponent(q)}&limit=${limit}`;
      return request<TagSuggestResponse>(`/wp/api/tags/suggest${query}`, {
        method: "GET",
      });
    },
    /** Fetch the list from our GitHub release. Deliberately takes no
     *  arguments: the URL and the destination are both fixed server-side so
     *  there is nothing a caller can steer. See wp_api/_tag_download.py. */
    download() {
      return request<TagDownloadResult>("/wp/api/tags/download", {
        method: "POST",
      });
    },
    /** Delete the installed list. Takes no arguments for the same reason
     *  `download` does not: the path is fixed server-side. */
    remove() {
      return request<{ removed: boolean; path: string }>("/wp/api/tags", {
        method: "DELETE",
      });
    },
  },

  agent: {
    /** The Python ComfyUI runs on and the extension's wp_agent folder,
     *  for the MCP setup snippet (docs page AI agents). */
    setup() {
      return request<{ python: string; agent: string }>("/wp/api/agent/setup", {
        method: "GET",
      });
    },
  },

  database: {
    info() {
      return request<DatabaseInfo>("/wp/api/database/info", { method: "GET" });
    },
    maintenance(op: MaintenanceOp) {
      return request<MaintenanceResult>("/wp/api/database/maintenance", {
        method: "POST",
        body: JSON.stringify({ op }),
      });
    },
    config() {
      return request<DatabaseConfig>("/wp/api/database/config", { method: "GET" });
    },
    setConfig(update: DatabaseConfigUpdate) {
      return request<DatabaseConfig>("/wp/api/database/config", {
        method: "PUT",
        body: JSON.stringify(update),
      });
    },
    clearPendingMove() {
      return request<DatabaseConfig>("/wp/api/database/config/pending-move", {
        method: "DELETE",
      });
    },
    backups() {
      return request<BackupList>("/wp/api/database/backups", { method: "GET" });
    },
    createBackup(note?: string) {
      const text = note?.trim();
      return request<BackupCreated>("/wp/api/database/backups", {
        method: "POST",
        ...(text ? { body: JSON.stringify({ note: text }) } : {}),
      });
    },
    pinBackup(name: string, pinned: boolean) {
      return request<BackupEntry>(`/wp/api/database/backups/${encodeURIComponent(name)}/pin`, {
        method: "PUT",
        body: JSON.stringify({ pinned }),
      });
    },
    deleteBackup(name: string) {
      return request<void>(`/wp/api/database/backups/${encodeURIComponent(name)}`, { method: "DELETE" });
    },
    /** Restore a backup into the live library now (no restart). The library
     *  as it was is saved first; `pre_restore` names that backup. */
    restoreBackup(name: string) {
      return request<RestoreResult>("/wp/api/database/backups/restore", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
    },
    /** Cancel a restore an older version staged for the next start. */
    cancelRestore() {
      return request<void>("/wp/api/database/backups/restore", { method: "DELETE" });
    },
  },
  /** Server-side preferences: the ones the engine or the server itself acts
   *  on (ref recursion limit, backups), shared by every browser. */
  serverSettings: {
    get() {
      return request<ServerSettings>("/wp/api/settings", { method: "GET" });
    },
    update(patch: ServerSettingsPatch) {
      return request<ServerSettings>("/wp/api/settings", {
        method: "PUT",
        body: JSON.stringify(patch),
      });
    },
  },
  /** The AI assistant. Off until the user turns it on; the key is write-only. */
  ai: {
    config() {
      return request<AiConfig>("/wp/api/ai/config", { method: "GET" });
    },
    saveConfig(patch: AiConfigPatch) {
      return request<AiConfig>("/wp/api/ai/config", {
        method: "PUT", body: JSON.stringify(patch),
      });
    },
    /** The chat server's models, or with `"embed"` the embedding server's. */
    models(of: "chat" | "embed" = "chat") {
      return request<{ models: string[]; loaded?: string[] | null }>("/wp/api/ai/models", {
        method: "POST", body: JSON.stringify(of === "embed" ? { for: "embed" } : {}),
      });
    },
    test() {
      return request<AiTestResult>("/wp/api/ai/test", { method: "POST" });
    },
    /** What the chosen model takes for Thinking. */
    thinking() {
      return request<AiThinkingInfo>("/wp/api/ai/thinking", { method: "POST" });
    },
    index() {
      return request<AiIndexStatus>("/wp/api/ai/index", { method: "GET" });
    },
    rebuildIndex() {
      return request<AiIndexStatus>("/wp/api/ai/index/rebuild", { method: "POST" });
    },
    draftWildcard(body: AiWildcardDraftRequest, signal?: AbortSignal) {
      return request<AiWildcardDraftResult>("/wp/api/ai/wildcard/draft", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    editWildcard(body: AiWildcardEditRequest, signal?: AbortSignal) {
      return request<AiWildcardEditResult>("/wp/api/ai/wildcard/edit", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    draftText(body: AiTextDraftRequest, signal?: AbortSignal) {
      return request<AiTextDraftResult>("/wp/api/ai/text/draft", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    draftDerivation(body: AiDerivationDraftRequest, signal?: AbortSignal) {
      return request<AiDerivationDraftResult>("/wp/api/ai/derivation/draft", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    describe(body: AiDescribeRequest, signal?: AbortSignal) {
      return request<AiDescribeResult>("/wp/api/ai/describe", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    draftConstraint(body: AiConstraintDraftRequest, signal?: AbortSignal) {
      return request<AiConstraintDraftResult>("/wp/api/ai/constraint/draft", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    /** A first draft of the "About my library" note; nothing is saved. */
    suggestLibraryNote(body: AiLibraryNoteSuggestRequest, signal?: AbortSignal) {
      return request<AiLibraryNoteSuggestResult>("/wp/api/ai/library-note/suggest", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    organize(body: AiOrganizeRequest, signal?: AbortSignal) {
      return request<AiOrganizeResult>("/wp/api/ai/organize", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    async chat(body: AiChatRequest | AiChatResume | AiChatRetry, signal?: AbortSignal) {
      return request<AiChatResult>("/wp/api/ai/chat", {
        method: "POST", body: JSON.stringify({ ...(await aiRequestContext()), ...body }), signal,
      });
    },
    /** The chat turn streamed: `onEvent` gets each event while the model
     *  works; resolves with the same result as `chat`. */
    async chatStream(
      body: AiChatRequest | AiChatResume | AiChatRetry,
      onEvent: (event: AiChatStreamEvent) => void,
      signal?: AbortSignal,
    ) {
      return streamChat({ ...(await aiRequestContext()), ...body, stream: true }, onEvent, signal);
    },
    /** Whether the chosen model sees images (null: the server didn't say). */
    vision() {
      return request<{ vision: boolean | null; model: string }>("/wp/api/ai/vision", { method: "GET" });
    },
    /** The chosen model's own window (null when nothing says) and what the
     *  assistant uses with the current setting. */
    context() {
      return request<{ detected: number | null; used: number; model: string }>(
        "/wp/api/ai/context", { method: "GET" });
    },
    /** How many pack items the model writes at once: the user's number, or
     *  what the server says it answers side by side. */
    parallel() {
      return request<{ limit: number; auto: number; model: string }>(
        "/wp/api/ai/parallel", { method: "GET" });
    },
    chats(q = "") {
      return request<{ chats: AiChatSummary[] }>(`/wp/api/ai/chats${qs({ q })}`, { method: "GET" });
    },
    getChat(id: string) {
      return request<AiChatDetail>(`/wp/api/ai/chats/${encodeURIComponent(id)}`, { method: "GET" });
    },
    patchChat(id: string, body: { title?: string; pinned?: boolean; events?: AiChatEvent[] }) {
      return request<{ id: string; title: string; pinned: boolean;
        /** New card bodies for fix events, by pid. */
        fixed?: Record<string, Record<string, unknown>> }>(
        `/wp/api/ai/chats/${encodeURIComponent(id)}`,
        { method: "PATCH", body: JSON.stringify(body) },
      );
    },
    /** One prompt before and after proposed changes; no model call. */
    compare(body: { changes: AiCompareChange[]; seed?: number; focus?: string }) {
      return request<AiCompareResult>("/wp/api/ai/compare", { method: "POST", body: JSON.stringify(body) });
    },
    deleteChat(id: string) {
      return request<{ deleted: true }>(`/wp/api/ai/chats/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    rateAnswer(id: string, at: string, rating: AiChatRating | "") {
      return request<{ at: string; rating: AiChatRating | "" }>(
        `/wp/api/ai/chats/${encodeURIComponent(id)}/rating`,
        { method: "PUT", body: JSON.stringify({ at, rating }) },
      );
    },
    deleteTurn(id: string, at: string) {
      return request<{ deleted: true }>(
        `/wp/api/ai/chats/${encodeURIComponent(id)}/turns/${encodeURIComponent(at)}`,
        { method: "DELETE" },
      );
    },
    /** A new chat that starts as this one was after the answer at `at`. */
    branchChat(id: string, at: string) {
      return request<{ id: string; title: string }>(
        `/wp/api/ai/chats/${encodeURIComponent(id)}/branch`, { method: "POST", body: JSON.stringify({ at }) },
      );
    },
    requests() {
      return request<{ requests: AiSavedRequest[] }>("/wp/api/ai/requests", { method: "GET" });
    },
    addRequest(body: { name: string; text: string }) {
      return request<AiSavedRequest>("/wp/api/ai/requests", { method: "POST", body: JSON.stringify(body) });
    },
    putRequest(id: string, body: { name: string; text: string }) {
      return request<AiSavedRequest>(`/wp/api/ai/requests/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(body) });
    },
    deleteRequest(id: string) {
      return request<{ deleted: true }>(`/wp/api/ai/requests/${encodeURIComponent(id)}`, { method: "DELETE" });
    },
    compactChat(id: string) {
      return request<{ compacted: true; context: AiChatContext }>(
        `/wp/api/ai/chats/${encodeURIComponent(id)}/compact`, { method: "POST" },
      );
    },
    /** With `onEvent`, the plan's steps and reasoning stream in while it works. */
    async packPlan(body: AiPackPlanRequest, signal?: AbortSignal, onEvent?: (event: AiPackStreamEvent) => void) {
      const sent = { ...(await aiRequestContext()), ...body };
      if (onEvent) return streamAi<AiPackPlanResult>("/wp/api/ai/pack/plan", sent, onEvent, signal);
      return request<AiPackPlanResult>("/wp/api/ai/pack/plan", {
        method: "POST", body: JSON.stringify(sent), signal,
      });
    },
    async packItem(
      body: {
        plan: AiPackPlan; built: AiPackBuilt; key: string; note?: string;
        /** Send the model's answer back with the item … */
        keep_answer?: boolean;
        /** … to read it again against items built since, with no model call. */
        answer?: unknown;
      },
      signal?: AbortSignal,
    ) {
      return request<AiPackItemResult>("/wp/api/ai/pack/item", {
        method: "POST", body: JSON.stringify({ ...(await aiRequestContext()), ...body }), signal,
      });
    },
    /** Group a bundle's children into sub-bundles (runs of neighbours). */
    bundleSplit(
      body: { name: string; children: Array<Record<string, unknown>>; instruction?: string },
      signal?: AbortSignal,
    ) {
      return request<{ groups: AiBundleSplitGroup[]; model: string }>("/wp/api/ai/bundle/split", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    /** Check with AI on a wildcard pack's review: repair lossy lines … */
    importLines(
      body: { lines: WildcardFixLine[]; wildcards: Array<{ id: string; name: string; tags: string[] }> },
      signal?: AbortSignal,
    ) {
      return request<AiImportLines>("/wp/api/ai/import/lines", { method: "POST", body: JSON.stringify(body), signal });
    },
    /** … suggest names, tag groups and which lists belong together … */
    importPlan(body: { pack: string; rows: AiImportRow[]; taken: string[] }, signal?: AbortSignal) {
      return request<AiImportPlan>("/wp/api/ai/import/plan", { method: "POST", body: JSON.stringify(body), signal });
    },
    /** … and say what the pack makes. */
    importSummary(
      body: {
        pack: string; counts: string; lost: string[];
        rows: Array<{ id: string; name: string; role: string; samples: string[] }>;
      },
      signal?: AbortSignal,
    ) {
      return request<{ text: string; start: string[] }>("/wp/api/ai/import/summary", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    /** A version of a whole bundle: what changes, and the shared guide. */
    versionPlan(body: { id: string; instruction: string }, signal?: AbortSignal) {
      return request<AiVersionPlan>("/wp/api/ai/version/plan", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    /** One request's worth of an item's texts (`at` counts from 0). */
    versionItem(
      body: { id: string; key: string; at: number; instruction: string; guide: string; how?: string; note?: string },
      signal?: AbortSignal,
    ) {
      return request<AiVersionWritten>("/wp/api/ai/version/item", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    /** The rules moved along and both versions run; no model call. */
    versionCheck(body: { id: string; texts: AiVersionTexts }, signal?: AbortSignal) {
      return request<AiVersionCheck>("/wp/api/ai/version/check", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    versionPrompt(body: { id: string; texts: AiVersionTexts; seed?: number }) {
      return request<AiCompareResult>("/wp/api/ai/version/prompt", { method: "POST", body: JSON.stringify(body) });
    },
    versionSave(body: { id: string; texts: AiVersionTexts; mode: "copy" | "replace"; label: string; name: string }) {
      return request<AiVersionSaved>("/wp/api/ai/version/save", { method: "POST", body: JSON.stringify(body) });
    },
    async packChange(
      body: { plan: AiPackPlan; key?: string; instruction: string; request?: string },
      signal?: AbortSignal, onEvent?: (event: AiPackStreamEvent) => void,
    ) {
      const sent = { ...(await aiRequestContext()), ...body };
      if (onEvent) return streamAi<AiPackChangeResult>("/wp/api/ai/pack/change", sent, onEvent, signal);
      return request<AiPackChangeResult>("/wp/api/ai/pack/change", {
        method: "POST", body: JSON.stringify(sent), signal,
      });
    },
    /** What reference images added to a graph plan add to it (one narrow call). */
    async packImages(body: { plan: AiPackPlan; images: string[]; note?: string; request?: string }, signal?: AbortSignal) {
      return request<AiPackChangeResult>("/wp/api/ai/pack/images", {
        method: "POST", body: JSON.stringify({ ...(await aiRequestContext()), ...body }), signal,
      });
    },
    packSearch(body: { queries: string[] }, signal?: AbortSignal) {
      return request<{ results: AiWebFound[] }>("/wp/api/ai/pack/search", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    async packReview(body: { plan: AiPackPlan; ai?: boolean; request?: string; recheck?: string[] }, signal?: AbortSignal) {
      return request<AiPackReview>("/wp/api/ai/pack/review", {
        method: "POST", body: JSON.stringify({ ...(await aiRequestContext()), ...body }), signal,
      });
    },
    /** The settings the request, the assistant's model and the chat's
     *  suggestion point to (no model call). */
    packRecommend(body: { request: string; suggested?: Partial<AiPackSettings> }, signal?: AbortSignal) {
      return request<AiPackRecommended>("/wp/api/ai/pack/recommend", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    /** The request as a checklist the pack must meet (one short model call). */
    packSpec(body: { request: string; settings?: AiPackSettings }, signal?: AbortSignal) {
      return request<{ spec: AiPackSpecLine[] }>("/wp/api/ai/pack/spec", {
        method: "POST", body: JSON.stringify(body), signal,
      });
    },
    async packCheck(body: { plan: AiPackPlan; built: AiPackBuilt }, signal?: AbortSignal) {
      return request<AiPackCheck>("/wp/api/ai/pack/check", {
        method: "POST", body: JSON.stringify({ ...(await aiRequestContext()), ...body }), signal,
      });
    },
    packInstall(body: { plan: AiPackPlan; built: AiPackBuilt }) {
      return request<AiPackInstallResult>("/wp/api/ai/pack/install", {
        method: "POST", body: JSON.stringify(body),
      });
    },
  },
  /** Run a scenario through the real engine, one chain seed per run. */
  testRun(body: ScenarioRunRequest) {
    return request<ScenarioRunResponse>("/wp/api/test/run", {
      method: "POST", body: JSON.stringify(body),
    });
  },
  /** The WP nodes of a saved workflow that can stand in, as ready specs. */
  importStandins(workflow: unknown) {
    return request<{ nodes: ImportedStandin[] }>("/wp/api/test/standins/import", {
      method: "POST", body: JSON.stringify({ workflow }),
    });
  },
  /** ComfyUI's saved workflows (its own user-data API), newest first. */
  async savedWorkflows(): Promise<{ path: string; modified: number }[]> {
    const rows = await request<unknown>(
      "/api/userdata?dir=workflows&recurse=true&split=false&full_info=true", { method: "GET" },
    );
    if (!Array.isArray(rows)) return [];
    return rows
      .map((r) => (typeof r === "string" ? { path: r, modified: 0 }
        : { path: String((r as { path?: unknown }).path ?? ""), modified: Number((r as { modified?: unknown }).modified) || 0 }))
      .filter((r) => r.path.toLowerCase().endsWith(".json"))
      .sort((a, b) => b.modified - a.modified);
  },
  /** One saved workflow's JSON (`path` as `savedWorkflows` lists it). */
  savedWorkflow(path: string) {
    return request<unknown>(`/api/userdata/${encodeURIComponent(`workflows/${path}`)}`, { method: "GET" });
  },
  /** Saved Test Runner scenarios. `module` / `bundle` filter to the ones using it. */
  scenarios: {
    list(params: { q?: string; module?: string; bundle?: string } = {}) {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
      const tail = qs.toString();
      return request<ScenarioListResponse>(`/wp/api/test/scenarios${tail ? `?${tail}` : ""}`, { method: "GET" });
    },
    get(id: string) {
      return request<ScenarioRow>(`/wp/api/test/scenarios/${encodeURIComponent(id)}`, { method: "GET" });
    },
    create(body: ScenarioCreateInput) {
      return request<ScenarioRow>("/wp/api/test/scenarios", {
        method: "POST", body: JSON.stringify(body),
      });
    },
    update(id: string, body: ScenarioUpdateInput) {
      return request<ScenarioRow>(`/wp/api/test/scenarios/${encodeURIComponent(id)}`, {
        method: "PUT", body: JSON.stringify(body),
      });
    },
    remove(id: string) {
      return request<{ deleted: string }>(`/wp/api/test/scenarios/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
  },
  /**
   * Cascade-apply endpoints. `cascade_apply` fires a dry-run or live
   * mutation scan; `cascade_undo` reverses a previously committed cascade
   * by its `undo_entry_id`.
   *
   * Unlike most endpoints these return `{ok: boolean, ...}` envelopes
   * rather than throwing ApiError on logical failure, because the server
   * may return `{ok: false, error: "..."}` with a 200 status code. The
   * composable (`useCascadeApply`) performs ok-checking.
   */
  cascade_apply(body: Record<string, unknown>): Promise<{ ok: boolean; [key: string]: unknown }> {
    return request<{ ok: boolean; [key: string]: unknown }>("/wp/api/cascade/apply", {
      method: "POST", body: JSON.stringify(body),
    });
  },
  cascade_undo(undo_entry_id: string): Promise<{ ok: boolean; error?: string }> {
    return request<{ ok: boolean; error?: string }>("/wp/api/cascade/undo", {
      method: "POST", body: JSON.stringify({ undo_entry_id }),
    });
  },
  /**
   * Import/export endpoints. `build` assembles an 8-bucket export payload
   * from picked UUIDs; `commit` lands an import via the picker → modal
   * → orchestrator pipeline; `undo` reverses the most recent commit.
   */
  importExport: {
    /**
     * POST /wp/api/export/build — assemble an 8-bucket export payload from
     * picked UUIDs. Response is the payload itself (no `{ok, payload}`
     * wrapper); the shared `request<T>` helper already throws ApiError on
     * non-2xx so callers can treat the resolved value as success.
     */
    build(req: ExportBuildRequest) {
      return request<RawExportPayload>("/wp/api/export/build", {
        method: "POST", body: JSON.stringify(req),
      });
    },
    /**
     * POST /wp/api/export/plain — the same picks as plain wildcard files
     * (one `.txt` per wildcard, for Dynamic Prompts / Impact Pack …), as a
     * base64 zip. `name` names the pack folder inside it.
     */
    plain(req: ExportBuildRequest & { name?: string }) {
      return request<PlainExportResult>("/wp/api/export/plain", {
        method: "POST", body: JSON.stringify(req),
      });
    },
    /**
     * POST /wp/api/import/commit — apply a classified commit payload
     * (built by `buildCommitPayload` in `import-export/commit.ts`).
     * On 2xx the server returns `{ok: true, undo_entry_id, summary}`;
     * non-2xx is mapped to `ApiError` by `request<T>` so the resolved
     * value type is the success envelope only.
     */
    commit(payload: CommitPayload) {
      return request<CommitOk>("/wp/api/import/commit", {
        method: "POST", body: JSON.stringify(payload),
      });
    },
    /**
     * POST /wp/api/import/undo — reverse a previous commit by its
     * `undo_entry_id`. Returns `{ok: true}` on success; 404 (unknown
     * id) and 400 (corrupt undo blob, DB error) surface as `ApiError`.
     */
    undo(undoEntryId: string) {
      return request<{ ok: true }>("/wp/api/import/undo", {
        method: "POST",
        body: JSON.stringify({ undo_entry_id: undoEntryId }),
      });
    },
    /**
     * POST /wp/api/import/wildcard-files — convert Dynamic Prompts / PPP /
     * Impact Pack wildcard files (built by `buildWildcardForm`) into an
     * import payload plus a report. Writes nothing; the payload goes
     * through the normal picker + commit.
     */
    wildcardFiles(form: FormData) {
      return request<WildcardFilesResult>("/wp/api/import/wildcard-files", {
        method: "POST", body: form,
      });
    },
    /** Wildcard folders of other extensions found on this machine. */
    wildcardFolders() {
      return request<{ folders: WildcardFolder[] }>("/wp/api/import/wildcard-folders");
    },
  },
};

/**
 * Request body for POST /wp/api/export/build. Every key is optional on
 * the wire (default `[]`) but the picker always sends all eight so the
 * intent is unambiguous. Bucket names match the engine's 8-bucket schema
 * — wildcards/fixed_values/combines/derivations/constraints are five
 * separate module-type buckets, NOT a flat "variables" array; templates
 * are the eighth first-class entity.
 */
export interface PlainExportResult {
  filename: string;
  /** The zip, base64. */
  data: string;
  files: number;
  /** Items with no plain-file form (derivations, constraints). */
  skipped: string[];
}

export interface ExportBuildRequest {
  bundle_uuids: string[];
  wildcard_uuids: string[];
  fixed_values_uuids: string[];
  combine_uuids: string[];
  derivation_uuids: string[];
  constraint_uuids: string[];
  category_uuids: string[];
  template_uuids: string[];
}

/**
 * Response payload from POST /wp/api/export/build. Mirrors the
 * `RawPayload` shape used by the import-side migrations so the same
 * bytes can be round-tripped through import. Entity records are kept as
 * opaque dictionaries here because each bucket has a distinct payload
 * shape and the typed views live in `api/types.ts` for the live-library
 * surface, not for serialized exports.
 */
export interface RawExportPayload {
  schema_version: number;
  exported_at: string;
  bundles: Array<Record<string, unknown>>;
  wildcards: Array<Record<string, unknown>>;
  fixed_values: Array<Record<string, unknown>>;
  combines: Array<Record<string, unknown>>;
  derivations: Array<Record<string, unknown>>;
  constraints: Array<Record<string, unknown>>;
  categories: Array<Record<string, unknown>>;
  templates: Array<Record<string, unknown>>;
}

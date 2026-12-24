/**
 * useAiChat — the assistant chat's state, one module-level copy so the top
 * bar button and the drawer agree, and the conversation survives closing
 * the drawer.
 *
 * The server keeps the chat (its tool calls, results and proposal cards), so
 * a send carries only the new message, the chat's id and what the user did
 * with the cards since (`events`), which the model is told. Applying a
 * proposal goes through the same stores
 * the editors use; Undo restores what the proposal replaced. A change built
 * on the open editor's unsaved version goes into that editor instead
 * (`useOpenEditor`), where Save keeps it.
 *
 * A turn can pause on page tools (open a page, point at something, hand
 * work to a page's AI feature) and on web searches: page tools run here
 * (`useAiActions`), a search waits for the user's Allow or Deny, and the
 * answers carry the turn on (`AiChatResume`) until nothing waits. Questions
 * the model asks (`ask`) don't hold the turn: they show in the chat
 * (`AiAsk.vue`), and the user clicks answers (`answerAsk`) or just types.
 *
 * Answers stream in (`api.ai.chatStream`): `live` holds what the model has
 * written so far and what it is doing, until the finished answer replaces
 * it. Stored chats can be reopened (`load`), the last message run again
 * (`retry`), and older turns summarised to make room (`compact`).
 */
import { markLibraryChanged } from "./useLibraryChanged";
import { computed, nextTick, ref, shallowRef, triggerRef, watch } from "vue";
import { api, ApiError } from "../api/client";
import { aiDone } from "./useAiDone";
import type {
  AiTestCard, AiCallAnswer, AiChatContext, AiChatEvent, AiChatStatusEvent, AiChatPage, AiChatProposal, AiChatResult,
  AiChatRetry, AiChatRequest, AiChatResume, AiChatStreamEvent, AiPendingCall, AiAskAnswer, AiAskAnswered, AiAskQuestion, AiChatRating,
  ModuleUpdateInput,
} from "../api/types";
import { useModuleStore } from "../stores/moduleStore";
import { useBundleStore } from "../stores/bundleStore";
import { useTemplateStore } from "../stores/templateStore";
import { useCategoryStore } from "../stores/categoryStore";
import { useUiStore } from "../stores/uiStore";
import { openEditor, stageDraft, type PageReviewer } from "./useOpenEditor";
import { useAiConfig } from "./useAiConfig";
import { applyManage, isManageOp, undoManage, type ManageOp } from "./aiManageOps";
import { EDIT_ROUTES, runCall, type AiActionHost } from "./useAiActions";
import { cardTicks, draftRoute, draftType, withoutOptions } from "./aiCards";
import { MAX_IMAGES, MAX_SOURCE_BYTES, prepareImage, type ChatImage } from "../utils/chat-image";
import { droppedList, droppedPrompt, isTextFile, splitDropped, withDropped } from "../utils/dropped-text";
import { pngPrompt } from "../utils/png-text";
import { appendSnapshot } from "../utils/history";
import { chatPacking, chatWaits, tellMascots } from "../mascots/signals";
import { isCommunityCall, needsAllow, type AllowCall, type CommunityCall } from "../utils/web-calls";
import { askCommunity } from "../utils/community-calls";
import { askWorkflow } from "../utils/ai-context";
import { withMentionIds, withMentionLabels } from "../utils/chat-completions";
import { chatDropped as dropped, chatInput, chatLive, chatLoading, chatOpen, chatWorking, EMPTY_LIVE } from "./aiChatShell";

export type { LiveAnswer } from "./aiChatShell";

/** The user's answer to a web search the model asked for. */
export type SearchApproval = "once" | "chat" | "deny";

export type ProposalStatus = "applied" | "editor" | "dismissed" | "failed" | "opened" | "replaced";

export interface ChatUserEntry {
  role: "user";
  text: string;
  /** Attached images as data URLs. */
  images?: string[];
  /** An emoji on this message: the model's `react`, or the one a thanks got. */
  reaction?: string;
  /** Only thanks: it got a reaction and no answer (the model never saw it). */
  aside?: boolean;
}

/** The changes of one card the user kept or skipped on the page, by key. */
export interface PageAnswers {
  kept: string[];
  skipped: string[];
}

export interface ChatAssistantEntry {
  role: "assistant";
  result: AiChatResult;
  status: Record<string, ProposalStatus>;
  /** Id of the row a create proposal made, for Open and Undo. */
  created: Record<string, string>;
  errors: Record<string, string>;
  /** The open editor's item when this answer was asked for, to spot edits
   *  made in the editor since (then a proposal built on it is stale). */
  editorSnap?: { id: string; json: string };
  /** The user's answers to the web searches this answer asked for. */
  approved?: Record<string, SearchApproval>;
  /** Cards auto-apply applied (Settings › AI assistant › Permissions). */
  auto?: Record<string, true>;
  /** Options the user unticked on a card, by proposal: left out when it is
   *  applied or opened in an editor. */
  skip?: Record<string, string[]>;
  /** Changes of a card answered on the item's own page (`usePageReview`),
   *  by proposal, while the rest of the card still waits. */
  page?: Record<string, PageAnswers>;
  /** What the user answered to this answer's questions (`ask`), by call id. */
  answered?: Record<string, AiAskAnswered>;
  /** The user's thumbs up or down. */
  rating?: AiChatRating;
}

export type AskCall = Extract<AiPendingCall, { tool: "ask" }>;

export type ChatEntry = ChatUserEntry | ChatAssistantEntry;

/** Tell the user the chat answered while the drawer was closed or the tab
 *  hidden (`useAiDone`). */
function chatDone(): void {
  tellMascots(error.value ? "failed" : "done");
  if (error.value) {
    aiDone({ job: "chat", summary: "The AI chat stopped", detail: error.value, severity: "error", shown: () => open.value, open: openDrawer });
    return;
  }
  // A thanks that only got a reaction ends on the user's own message.
  const last = entries.value[entries.value.length - 1];
  if (last?.role !== "assistant") return;
  const cards = last.result.proposals.length;
  const asks = last.result.pending?.some((c) => c.tool === "ask") ?? false;
  const text = last.result.message.replace(/\s+/g, " ").trim();
  const detail = cards ? `${cards} card${cards === 1 ? "" : "s"} to review.` : text.length > 140 ? `${text.slice(0, 137)}…` : text;
  aiDone({
    job: "chat", summary: asks ? "The assistant has questions for you" : "The assistant answered",
    detail, shown: () => open.value, open: openDrawer,
  });
}

function openDrawer(): void {
  open.value = true;
}

// Shared with the app shell (`aiChatShell.ts`), which reads them without
// loading this module.
const open = chatOpen;
const input = chatInput;
/** A question a page asked for (`ask`); the drawer sends it with its page
 *  context as soon as it is open. */
const queued = ref("");
const entries = shallowRef<ChatEntry[]>([]);
/** Most cards auto-apply applies from one answer. */
const MAX_AUTO = 20;
const loading = chatLoading;
const error = ref("");
/** The composer holds the last message, edited: Send runs it again in
 *  place of the old one (`editLast`). */
const editing = ref(false);
let controller: AbortController | null = null;

/** The server's id for this chat; null until the first answer. */
const chatId = ref<string | null>(null);
/** Card actions not yet sent, newest per proposal. */
let pending: AiChatEvent[] = [];
/** Runs page tools; set by the drawer, which knows the router. */
let host: AiActionHost | null = null;
/** Web searches waiting for the user's Allow or Deny, by call id. */
const asking = shallowRef<ReadonlySet<string>>(new Set());
const approvals = new Map<string, (choice: SearchApproval | null) => void>();
/** Page tools running now (their labels), for the status line. */
const running = ref("");
const live = chatLive;
/** How full the model's window is (from the last answer). */
const context = ref<AiChatContext | null>(null);
const compacting = ref(false);
/** Images waiting to go with the next message. */
const attachments = shallowRef<ChatImage[]>([]);
/** Whether the chosen model sees images (null: the server didn't say). */
const vision = ref<boolean | null>(null);
const visionModel = ref("");

function record(pid: string, status: AiChatStatusEvent["status"], created?: string, leftOut = 0): void {
  const ev: AiChatStatusEvent = created ? { pid, status, created } : { pid, status };
  if (leftOut > 0) ev.left_out = leftOut;
  if (status === "applied" || status === "undone") markLibraryChanged();
  pending = [...pending.filter((e) => e.pid !== pid || "fix" in e), ev];
  // Saved now too, so the chat reopens with its cards as they are.
  const id = chatId.value;
  if (id) void api.ai.patchChat(id, { events: [ev] }).catch(() => undefined);
}

/** Whether `next` (the reply so far) starts the way `note` does: the
 *  model writing the same text again. Spaces don't count. */
export function repeats(note: string, next: string): boolean {
  const a = note.replace(/\s+/g, " ").trim();
  const b = next.replace(/\s+/g, " ").trim();
  return b.length >= 12 && a.length >= b.length && a.startsWith(b);
}
function longer(a: string, b: string): string {
  return b.trim().length > a.trim().length ? b : a;
}

function onEvent(ev: AiChatStreamEvent): void {
  const cur = live.value;
  if (ev.type === "step") {
    // Text the last step streamed stays above the steps, not wiped by the next.
    const kept = cur.text.trim() && !cur.steps.some((s) => s.say && s.note === cur.text)
      ? [...cur.steps, { tool: "say", note: cur.text, ok: true, say: true }] : cur.steps;
    live.value = { ...cur, steps: kept, text: "", thinking: false, status: "", thought: "",
                   doing: "", doingTool: "", waitingSince: Date.now(), progress: undefined,
                   ...(ev.n !== undefined ? { n: ev.n } : {}) };
  }
  // Typing out is a choice (Settings › AI assistant › Chat); off, the reply
  // arrives whole with the answer.
  else if (ev.type === "text") {
    if (!useUiStore().chatTyping) live.value = { ...cur, waitingSince: undefined };
    else {
      // A model that wrote its answer as a working note and now writes it
      // again as the reply: the note becomes the reply where it stands,
      // instead of being typed a second time.
      const last = cur.steps[cur.steps.length - 1];
      const again = last?.say && repeats(last.note, ev.v);
      live.value = again
        ? { ...cur, steps: cur.steps.slice(0, -1), text: longer(last.note, ev.v), thinking: false,
            waitingSince: undefined }
        : { ...cur, text: cur.text && repeats(cur.text, ev.v) ? longer(cur.text, ev.v) : ev.v,
            thinking: false, waitingSince: undefined };
    }
  }
  else if (ev.type === "thinking") {
    live.value = { ...cur, thinking: true, waitingSince: undefined, progress: undefined,
                   ...(ev.v !== undefined ? { thought: ev.v } : {}) };
  }
  else if (ev.type === "again") {
    live.value = { ...cur, text: "", thought: "", thinking: false, status: ev.v,
                   waitingSince: undefined, progress: undefined };
  }
  else if (ev.type === "status") live.value = { ...cur, status: ev.v, waitingSince: undefined };
  else if (ev.type === "progress") live.value = { ...cur, progress: ev.v, waitingSince: undefined };
  // As soon as it is decided, not when the answer is done.
  else if (ev.type === "reaction") {
    if (ev.working) chatWorking.value = ev.emoji;
    else react(ev.emoji);
  }
  else if (ev.type === "doing") {
    live.value = { ...cur, doing: ev.v, doingTool: ev.tool, waitingSince: undefined };
  }
  else if (ev.type === "tool") {
    // A "say" step is the text that just streamed: it moves into the list.
    // A finished call ends what was "doing".
    live.value = { ...cur, steps: [...cur.steps, ev.step], ...(ev.step.say ? { text: "" } : {}),
                   ...(ev.step.think ? { thought: "" } : { doing: "", doingTool: "" }),
                   waitingSince: undefined };
  }
}

/** One request of a turn, streamed. */
async function turn(
  body: AiChatRequest | AiChatResume | AiChatRetry, signal: AbortSignal,
): Promise<AiChatResult> {
  live.value = { ...EMPTY_LIVE, waitingSince: Date.now(), startedAt: Date.now() };
  // A resumed turn is still the same request; anything else starts without.
  if (!("results" in body)) chatWorking.value = "";
  try {
    const result = await api.ai.chatStream(body, onEvent, signal);
    if (result.context) context.value = result.context;
    return result;
  } finally {
    live.value = EMPTY_LIVE;
  }
}

function touch(): void {
  triggerRef(entries);
}

/** Put `emoji` on the user's newest message. */
function react(emoji: string): void {
  const at = lastUserIndex();
  const user = entries.value[at];
  if (user?.role === "user" && user.reaction !== emoji) {
    entries.value[at] = { ...user, reaction: emoji };
    triggerRef(entries);
  }
}

/** The emoji on the message at `i`: its own, or 👀 while a bigger request is
 *  worked on (gone once the turn ends, however it ends). */
function reactionAt(i: number): string {
  const e = entries.value[i];
  if (e?.role !== "user") return "";
  return e.reaction || (loading.value && i === lastUserIndex() ? chatWorking.value : "");
}

/** Show an answer, then apply its small changes when auto-apply is on. */
async function pushAnswer(result: AiChatResult, snap?: { id: string; json: string }): Promise<void> {
  if (result.reaction) react(result.reaction);
  if (result.aside) {
    // Only thanks: the reaction is the whole answer.
    const last = entries.value[entries.value.length - 1];
    if (last?.role === "user") entries.value[entries.value.length - 1] = { ...last, aside: true };
    touch();
    return;
  }
  const entry: ChatAssistantEntry = {
    role: "assistant", result, status: {}, created: {}, errors: {},
    ...(snap ? { editorSnap: snap } : {}),
  };
  entries.value = [...entries.value, entry];
  markReplaced(result);
  await autoApply(entry);
}

/** Cards a newer card replaces (the model revised an item they would
 *  create) can't be applied any more. */
function markReplaced(result: AiChatResult): void {
  for (const p of result.proposals) {
    if (!p.replaces) continue;
    for (const e of entries.value) {
      if (e.role !== "assistant" || e.status[p.replaces]) continue;
      if (!e.result.proposals.some((x) => x.pid === p.replaces)) continue;
      e.status[p.replaces] = "replaced";
      record(p.replaces, "replaced");
    }
  }
  touch();
}

/** Apply the cards the server marked low risk, in order, when the user
 *  turned auto-apply on. A blocked card (it waits on another, or the
 *  editor changed) stays a card. At most MAX_AUTO per answer. */
async function autoApply(entry: ChatAssistantEntry): Promise<void> {
  if (!useAiConfig().config.value?.auto_apply) return;
  let n = 0;
  for (const p of entry.result.proposals) {
    if (n >= MAX_AUTO) break;
    if (p.risk !== "low" || entry.status[p.pid] || blockedReason(entry, p)) continue;
    await apply(entry, p);
    const st = entry.status[p.pid];
    if (st === "applied" || st === "editor") {
      entry.auto = { ...entry.auto, [p.pid]: true };
      n += 1;
    }
  }
  if (n) touch();
}

function editorJson(): { id: string; json: string } | undefined {
  const ed = openEditor();
  if (!ed) return undefined;
  const state: Partial<ReturnType<typeof ed.read>> = ed.read();
  delete state.dirty;
  return { id: ed.id, json: JSON.stringify(state) };
}

async function send(page?: AiChatPage): Promise<void> {
  // `@Name` picked from the menu goes as its `[[id#Name]]` mention.
  const typed = withMentionIds(input.value.trim());
  const extra = dropped.value;
  const text = withDropped(typed, extra);
  const pics = attachments.value;
  if ((!text && !pics.length) || loading.value) return;
  if (editing.value && text) {
    const why = retryBlocked();
    if (why) {
      error.value = why;
      return;
    }
    dropped.value = null;
    await retry(page, text);
    return;
  }
  const waiting = openAsks();
  const user: ChatUserEntry = pics.length
    ? { role: "user", text, images: pics.map((p) => p.url) }
    : { role: "user", text };
  const next: ChatEntry[] = [...entries.value, user];
  if (waiting) {
    // Typed instead of clicking: the message answers the questions.
    for (const c of waiting.calls) waiting.entry.answered = { ...waiting.entry.answered, [c.id]: { own: true } };
  }
  entries.value = next;
  input.value = "";
  attachments.value = [];
  dropped.value = null;
  error.value = "";
  const mine = new AbortController();
  controller = mine;
  loading.value = true;
  const snap = page?.editor ? editorJson() : undefined;
  const events = pending;
  const id = chatId.value;
  try {
    const result = await turn({
      message: text,
      ...(id ? { chat_id: id } : {}),
      ...(page ? { page } : {}),
      ...(events.length ? { events } : {}),
      ...(pics.length ? { images: pics.map((p) => ({ data: p.url })) } : {}),
    }, mine.signal);
    if (chatId.value === id) {
      chatId.value = result.chat_id;
      pending = pending.filter((e) => !events.includes(e));
    }
    await pushAnswer(result, snap);
    await carryOn(result, mine.signal);
  } catch (err) {
    unsent(next, typed, pics);
    if (input.value || attachments.value.length) dropped.value = extra;
    if (waiting) {
      for (const c of waiting.calls) delete waiting.entry.answered?.[c.id];
      touch();
    }
    if (err instanceof DOMException && err.name === "AbortError") return;
    error.value = err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong";
  } finally {
    if (controller === mine) {
      controller = null;
      loading.value = false;
      running.value = "";      chatDone();
    }
  }
}

/** Index of the last user message that got an answer (thanks that only
 *  got a reaction don't count), or -1. */
function lastUserIndex(): number {
  for (let i = entries.value.length - 1; i >= 0; i--) {
    const e = entries.value[i];
    if (e.role === "user" && !e.aside) return i;
  }
  return -1;
}

/** Thumbs up or down on answer `i` (again on the same thumb clears it).
 *  Kept with the chat on this computer only. */
async function rate(i: number, rating: AiChatRating): Promise<void> {
  const e = entries.value[i];
  const id = chatId.value;
  if (e?.role !== "assistant" || !id || !e.result.at) return;
  const next = e.rating === rating ? "" : rating;
  const set = (r: AiChatRating | ""): void => {
    entries.value = entries.value.map((x, j) => {
      if (j !== i || x.role !== "assistant") return x;
      const copy = { ...x };
      delete copy.rating;
      return r ? { ...copy, rating: r } : copy;
    });
  };
  const was = e.rating ?? "";
  set(next);
  try {
    await api.ai.rateAnswer(id, e.result.at, next);
  } catch (err) {
    set(was);
    error.value = `Couldn't save the rating: ${err instanceof Error ? err.message : String(err)}`;
  }
}

/** Why answer `i` can't be deleted, else "". */
function deleteBlocked(i: number): string {
  const e = entries.value[i];
  if (e?.role !== "assistant" || !e.result.at || !chatId.value) return "Older answers can't be deleted";
  if (loading.value) return "Wait for the answer to finish";
  return "";
}

/** Delete this turn: answer `i` and the message it answered go from the
 *  chat, for you and for the model. */
async function deleteTurn(i: number): Promise<void> {
  const e = entries.value[i];
  const id = chatId.value;
  if (deleteBlocked(i) || e?.role !== "assistant" || !id || !e.result.at) return;
  let start = i;
  while (start > 0 && entries.value[start - 1].role !== "user") start--;
  if (start > 0) start--;
  let end = i + 1;
  while (end < entries.value.length && entries.value[end].role !== "user") end++;
  const before = entries.value;
  entries.value = [...before.slice(0, start), ...before.slice(end)];
  try {
    await api.ai.deleteTurn(id, e.result.at);
  } catch (err) {
    entries.value = before;
    error.value = `Couldn't delete that turn: ${err instanceof Error ? err.message : String(err)}`;
  }
}

/** Why the last answer can't be run again, else "". */
function retryBlocked(): string {
  const start = lastUserIndex();
  if (start < 0 || !chatId.value) return "Nothing to try again";
  const applied = entries.value.slice(start + 1).some((e) => e.role === "assistant"
    && Object.values(e.status).some((st) => st === "applied" || st === "editor"));
  return applied ? "Undo the changes you applied from this answer first" : "";
}

/** Run the last message again: its answer goes, a new one comes. With
 *  `text` (an edited last message) that text runs instead. */
async function retry(page?: AiChatPage, text = ""): Promise<void> {
  if (loading.value || retryBlocked()) return;
  const id = chatId.value;
  if (!id) return;
  const before = entries.value;
  const at = lastUserIndex();
  const kept = before.slice(0, at + 1);
  const old = kept[at];
  if (text && old?.role === "user") {
    kept[at] = old.images?.length ? { role: "user", text, images: old.images } : { role: "user", text };
    input.value = "";
    editing.value = false;
  }
  entries.value = kept;
  error.value = "";
  const mine = new AbortController();
  controller = mine;
  loading.value = true;
  const snap = page?.editor ? editorJson() : undefined;
  const events = pending;
  try {
    const result = await turn({
      chat_id: id, retry: true, message: text,
      ...(page ? { page } : {}),
      ...(events.length ? { events } : {}),
    }, mine.signal);
    pending = pending.filter((e) => !events.includes(e));
    await pushAnswer(result, snap);
    await carryOn(result, mine.signal);
  } catch (err) {
    // The old answer is still the stored one: show it again.
    if (entries.value.length === lastUserIndex() + 1) entries.value = before;
    if (text && !input.value) {
      // The edit didn't run: back in the box to send again.
      input.value = withMentionLabels(text);
      editing.value = true;
    }
    if (err instanceof DOMException && err.name === "AbortError") return;
    error.value = err instanceof Error ? err.message : "Something went wrong";
  } finally {
    if (controller === mine) {
      controller = null;
      loading.value = false;
      running.value = "";      chatDone();
    }
  }
}

/** Reopen a stored chat. */
async function load(id: string): Promise<void> {
  if (loading.value) return;
  const chat = await api.ai.getChat(id);
  reset();
  chatId.value = chat.id;
  context.value = chat.context;
  entries.value = chat.turns.map((t): ChatEntry => t.role === "user"
    ? {
        role: "user", text: t.text,
        ...(t.images?.length ? { images: t.images } : {}),
        ...(t.reaction ? { reaction: t.reaction } : {}),
        ...(t.aside ? { aside: true } : {}),
      }
    : {
        role: "assistant",
        result: {
          chat_id: chat.id, message: t.view.message ?? "", proposals: t.view.proposals ?? [],
          steps: t.view.steps ?? [], model: t.view.model ?? "", refs: t.view.refs ?? {},
          pending: t.view.pending ?? [],
          ...(t.view.reaction ? { reaction: t.view.reaction } : {}),
          ...(t.view.format ? { format: t.view.format } : {}),
          ...(t.view.tool_use ? { tool_use: t.view.tool_use } : {}),
          ...(typeof t.view.elapsed_ms === "number" ? { elapsed_ms: t.view.elapsed_ms } : {}),
          ...(t.view.spent ? { spent: t.view.spent } : {}),
          ...(t.view.at ? { at: t.view.at } : {}),
          ...(t.view.stopped ? { stopped: t.view.stopped } : {}),
        },
        status: { ...t.status }, created: { ...t.created }, errors: {},
        ...(t.view.at && chat.ratings?.[t.view.at] ? { rating: chat.ratings[t.view.at] } : {}),
        ...(t.view.answered ? { answered: { ...t.view.answered } } : {}),
      });
}

/** A new chat that starts as this one was right after answer `i`; this one
 *  stays. Returns an error message, or "". */
async function branch(i: number): Promise<string> {
  const e = entries.value[i];
  const id = chatId.value;
  if (e?.role !== "assistant" || !e.result.at || !id || loading.value) return "Older answers can't start a new chat";
  try {
    await load((await api.ai.branchChat(id, e.result.at)).id);
    return "";
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
}

/** Summarise this chat's older turns now. Returns an error message, or "". */
async function compact(): Promise<string> {
  const id = chatId.value;
  if (!id || loading.value || compacting.value) return "";
  compacting.value = true;
  try {
    context.value = (await api.ai.compactChat(id)).context;
    return "";
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  } finally {
    compacting.value = false;
  }
}

/** Put a message that got no answer back in the box, to send again. */
function unsent(next: ChatEntry[], text: string, pics: ChatImage[] = []): void {
  if (entries.value[entries.value.length - 1] === next[next.length - 1]) {
    entries.value = entries.value.slice(0, -1);
    input.value = withMentionLabels(text);
    attachments.value = pics;
  }
}

/** Attach files (dropped, pasted or picked): images are shrunk, the prompt
 *  a PNG was made from and a `.txt` list go along as text, which works with
 *  any model. Returns what went wrong, or "". */
async function addFiles(files: Iterable<File>): Promise<string> {
  const all = [...files];
  const list = all.filter((f) => f.type.startsWith("image/"));
  const lists = all.filter(isTextFile);
  if (!list.length && !lists.length) return "Only images and .txt lists can be attached";
  if (lists[0]) {
    const got = droppedList(lists[0].name, await lists[0].text());
    if (typeof got === "string") return got;
    dropped.value = got;
    if (!list.length) return "";
  }
  let onlyGraph = "";
  for (const f of lists.length ? [] : list) {
    const got = f.type === "image/png" && f.size <= MAX_SOURCE_BYTES ? await pngPrompt(f).catch(() => null) : null;
    if (got === "workflow") onlyGraph = f.name;
    else if (got) {
      dropped.value = droppedPrompt(f.name || "the image", got);
      break;
    }
  }
  if (vision.value === false) {
    if (dropped.value) return "";
    if (onlyGraph) return `${onlyGraph} holds its workflow but not its final prompt, which was put together while it ran, and ${visionModel.value || "this model"} can't see images.`;
    return `${visionModel.value || "This model"} can't see images. Pick a vision model (Gemma 3, Qwen2.5-VL, Llama 3.2 Vision, …) to send one.`;
  }
  const room = MAX_IMAGES - attachments.value.length;
  if (room <= 0) return `At most ${MAX_IMAGES} images per message`;
  const problems: string[] = [];
  const added: ChatImage[] = [];
  for (const f of list.slice(0, room)) {
    try {
      added.push(await prepareImage(f, f.name || "image"));
    } catch (err) {
      problems.push(err instanceof Error ? err.message : String(err));
    }
  }
  attachments.value = [...attachments.value, ...added];
  if (list.length > room) problems.push(`At most ${MAX_IMAGES} images per message`);
  return problems.join(". ");
}

function removeAttachment(i: number): void {
  attachments.value = attachments.value.filter((_, j) => j !== i);
}

/** Ask the server whether the chosen model sees images. */
async function checkVision(): Promise<void> {
  try {
    const got = await api.ai.vision();
    vision.value = got.vision;
    visionModel.value = got.model;
  } catch {
    vision.value = null;
  }
}

/** While the turn waits on calls: answer them and send the answers, each
 *  continuation showing as its own reply. Stop leaves the calls waiting;
 *  the next message tells the model they didn't run. */
async function carryOn(first: AiChatResult, signal: AbortSignal): Promise<void> {
  let result = first;
  while (result.pending?.length) {
    // Questions wait for the user without holding the chat (`answerAsk`).
    if (result.pending.some((c) => c.tool === "ask")) return;
    const entry = entries.value[entries.value.length - 1];
    if (entry?.role !== "assistant") return;
    const answers = await answerCalls(entry, result.pending, signal);
    if (!answers) return;
    const page = host?.page();
    const snap = page?.editor ? editorJson() : undefined;
    result = await turn({
      chat_id: result.chat_id, results: answers, ...(page ? { page } : {}),
    }, signal);
    await pushAnswer(result, snap);
  }
}

async function answerCalls(
  entry: ChatAssistantEntry, calls: AiPendingCall[], signal: AbortSignal,
): Promise<AiCallAnswer[] | null> {
  const out: AiCallAnswer[] = [];
  for (const call of calls) {
    if (signal.aborted) return null;
    if (call.tool === "read_workflow" && !call.args.to) {
      out.push(await openWorkflow(call));
      continue;
    }
    if (isCommunityCall(call) && !call.args.ask) {
      out.push(await openCommunity(call));
      continue;
    }
    if (needsAllow(call)) {
      const choice = await approval(call, signal);
      if (!choice) return null;
      entry.approved = { ...entry.approved, [call.id]: choice };
      touch();
      out.push(choice === "deny" ? { id: call.id, denied: true }
        : call.tool === "read_workflow" ? { ...await openWorkflow(call), approve: choice }
          : isCommunityCall(call) ? { ...await openCommunity(call), approve: choice }
            : { id: call.id, approve: choice });
      continue;
    }
    running.value = call.label;
    const text = !host ? "couldn't: the page isn't ready"
      : call.tool === "open" && "proposal" in call.args ? await openProposal(entry, call.args.proposal)
        : await runCall(call, host);
    running.value = "";
    out.push({ id: call.id, text });
  }
  return signal.aborted ? null : out;
}

/** The open canvas's WP nodes, for `read_workflow`. */
async function openWorkflow(call: AiPendingCall): Promise<AiCallAnswer> {
  running.value = call.label;
  const library = [...useModuleStore().catalog, ...useBundleStore().catalog].map((x) => x.id);
  const got = await askWorkflow(library);
  running.value = "";
  return got ? { id: call.id, ...got }
    : { id: call.id, text: "couldn't: no open ComfyUI tab answered; ask the user to open the workflow in ComfyUI (a reload of that tab may help)" };
}

/** The community site's answer, for `community_search` / `community_read`. */
async function openCommunity(call: CommunityCall): Promise<AiCallAnswer> {
  running.value = call.label;
  const got = await askCommunity(call);
  running.value = "";
  return { id: call.id, ...got };
}

function approval(call: AllowCall, signal: AbortSignal): Promise<SearchApproval | null> {
  const { id } = call;
  return new Promise((resolve) => {
    const done = (choice: SearchApproval | null): void => {
      approvals.delete(id);
      const next = new Set(asking.value);
      next.delete(id);
      asking.value = next;
      resolve(choice);
    };
    approvals.set(id, done);
    asking.value = new Set([...asking.value, id]);
    aiDone({
      job: "chat", summary: call.tool === "read_workflow" ? "The assistant asks to read your workflow"
        : isCommunityCall(call) ? "The assistant asks to look on the community site" : "The assistant asks to search the web",
      detail: "It waits for your Allow or Deny.",
      severity: "info", shown: () => open.value, open: openDrawer,
    });
    signal.addEventListener("abort", () => done(null), { once: true });
  });
}

/** The user's Allow once / Allow for this chat / Deny on a web search. */
function answerSearch(id: string, choice: SearchApproval): void {
  approvals.get(id)?.(choice);
}

/** The questions of an answer (`ask`). */
function askCalls(entry: ChatAssistantEntry): AskCall[] {
  return (entry.result.pending ?? []).filter((c): c is AskCall => c.tool === "ask");
}

/** The questions the chat waits on: the latest answer's, unanswered. */
function openAsks(): { entry: ChatAssistantEntry; calls: AskCall[] } | null {
  const entry = entries.value[entries.value.length - 1];
  if (entry?.role !== "assistant") return null;
  const calls = askCalls(entry).filter((c) => !entry.answered?.[c.id]);
  return calls.length ? { entry, calls } : null;
}

// A mascot points at a question that waits, also while the chat is closed.
watch(compacting, (on) => { chatPacking.value = on; });
watch(() => asking.value.size > 0 || openAsks() !== null, (waits) => { chatWaits.value = waits; });

/** How answers read once sent, as the server words them for the model:
 *  "Style: Anime · Negatives: you decide". */
export function askAnswered(questions: AiAskQuestion[], answers: AiAskAnswer[]): AiAskAnswered {
  return {
    answers: questions.map((q, i) => {
      const a = answers.find((x) => x.q === i);
      let answer = "you decide";
      if (a && "other" in a && a.other.trim()) answer = `"${a.other.trim()}"`;
      else if (a && "picked" in a) {
        const labels = [...new Set(a.picked)].map((n) => q.choices[n]?.label).filter((l): l is string => !!l);
        if (labels.length) answer = (q.multi ? labels : labels.slice(0, 1)).join(", ");
      }
      return { header: q.header, answer };
    }),
  };
}

/** Send the user's answers to the questions the turn waits on; the turn
 *  goes on from there. Questions left out are the model's to decide. */
async function answerAsk(callId: string, answers: AiAskAnswer[]): Promise<void> {
  const waiting = openAsks();
  const call = waiting?.calls.find((c) => c.id === callId);
  const id = chatId.value;
  if (!waiting || !call || !id || loading.value) return;
  const { entry } = waiting;
  entry.answered = { ...entry.answered, [callId]: askAnswered(call.args.questions, answers) };
  touch();
  error.value = "";
  const mine = new AbortController();
  controller = mine;
  loading.value = true;
  const page = host?.page();
  const snap = page?.editor ? editorJson() : undefined;
  const events = pending;
  try {
    const result = await turn({
      chat_id: id, results: [{ id: callId, answers }],
      ...(page ? { page } : {}),
      ...(events.length ? { events } : {}),
    }, mine.signal);
    pending = pending.filter((e) => !events.includes(e));
    await pushAnswer(result, snap);
    await carryOn(result, mine.signal);
  } catch (err) {
    // Not sent: the questions can be answered again.
    if (entries.value[entries.value.length - 1] === entry) {
      delete entry.answered?.[callId];
      touch();
    }
    if (err instanceof DOMException && err.name === "AbortError") return;
    error.value = err instanceof Error ? err.message : "Something went wrong";
  } finally {
    if (controller === mine) {
      controller = null;
      loading.value = false;
      running.value = "";      chatDone();
    }
  }
}

/** Why the last message can't be edited, else "" (as `retryBlocked`). */
function editBlocked(): string {
  return retryBlocked();
}

/** Put the last message back in the box; Send runs it again with the new
 *  text in place of the old (its answer goes, as with Retry). */
function editLast(): void {
  if (loading.value || editBlocked()) return;
  const last = entries.value[lastUserIndex()];
  if (last?.role !== "user") return;
  const { message, dropped: went } = splitDropped(last.text);
  input.value = withMentionLabels(message);
  dropped.value = went;
  editing.value = true;
}

/** Leave editing: the box empties and Send sends a new message again. */
function cancelEdit(): void {
  if (!editing.value) return;
  editing.value = false;
  input.value = "";
  dropped.value = null;
}

/** The drawer hands over how to navigate and read the page. */
/** A test card's "Open in Test Runner": the same run, on the page. */
async function openTest(card: AiTestCard): Promise<string> {
  if (!host) return "couldn't: the page isn't ready";
  if (!card.stack.length) return "couldn't: everything in that run is still a card";
  return runCall({
    id: "test-card", tool: "show_test", label: "Open in Test Runner",
    args: { stack: card.stack, seeds: card.seeds, ...(card.pins ? { pins: card.pins } : {}),
      ...(card.standins ? { standins: card.standins } : {}) },
  }, host);
}

function attach(next: AiActionHost | null): void {
  host = next;
}

function stop(): void {
  controller?.abort();
  controller = null;
  loading.value = false;
  running.value = "";
}

function reset(): void {
  stop();
  entries.value = [];
  error.value = "";
  editing.value = false;
  chatId.value = null;
  pending = [];
  context.value = null;
  live.value = EMPTY_LIVE;
  chatWorking.value = "";
  attachments.value = [];
  dropped.value = null;
}

/** New chat: an empty log and an empty box (reset alone keeps the draft). */
function startNew(): void {
  reset();
  input.value = "";
  queued.value = "";
}

/** Why a proposal can't be applied yet, else "". */
function blockedReason(entry: ChatAssistantEntry, p: AiChatProposal): string {
  const op = p.op;
  if (op.op === "delete" && !entry.status[p.pid] && !useAiConfig().config.value?.allow_delete) {
    return "Deleting is turned off in Settings › AI assistant";
  }
  if (op.op === "update" && op.basis === "editor" && !entry.status[p.pid]) {
    const ed = openEditor();
    if (!ed || ed.id !== op.id) return `Open ${op.name} in its editor to apply`;
    // An editor that goes through a card row by row merges it into the draft
    // as it is now, so edits made since are no problem.
    const now = ed.review?.shows(entry, p) ? undefined : editorJson();
    if (entry.editorSnap && now && entry.editorSnap.json !== now.json) {
      return "The editor changed since; ask again";
    }
  }
  if (op.op === "update" && entry.page?.[p.pid]?.kept.length && !entry.status[p.pid] && openEditor()?.id !== op.id) {
    return `You kept part of this already: open ${op.name} in its editor for the rest`;
  }
  return waitsFor(entry, p);
}

/** Which earlier card has to go first, as a sentence, else "". */
function waitsFor(entry: ChatAssistantEntry, p: AiChatProposal): string {
  for (const need of needsOf(p)) {
    const found = cardOf(entry, need);
    const st = found?.entry.status[need];
    if (st === "applied" || st === "editor" || st === "replaced") continue;
    const title = found?.p.title ?? "the earlier change";
    if (st === "dismissed") return `"${title}" was dismissed, and this card points at it`;
    return `Apply "${title}" first`;
  }
  return "";
}

/** The cards a card needs applied first, in order. */
function needsOf(p: AiChatProposal): string[] {
  return p.needs?.length ? p.needs : p.after ? [p.after] : [];
}

/** A card by id: in this answer or an earlier one of this chat. */
function cardOf(entry: ChatAssistantEntry, pid: string): { entry: ChatAssistantEntry; p: AiChatProposal } | null {
  for (const e of [entry, ...entries.value]) {
    if (e.role !== "assistant") continue;
    const p = e.result.proposals.find((x) => x.pid === pid);
    if (p) return { entry: e, p };
  }
  return null;
}

/** The unapplied cards `p` needs (and what they need), first to last:
 *  what "Apply all" applies before it. Empty when one was dismissed. */
function chainOf(entry: ChatAssistantEntry, p: AiChatProposal): Array<{ entry: ChatAssistantEntry; p: AiChatProposal }> {
  const out: Array<{ entry: ChatAssistantEntry; p: AiChatProposal }> = [];
  const seen = new Set<string>();
  const walk = (e: ChatAssistantEntry, card: AiChatProposal): boolean => {
    for (const need of needsOf(card)) {
      if (seen.has(need)) continue;
      seen.add(need);
      const found = cardOf(e, need);
      if (!found) return false;
      const st = found.entry.status[need];
      if (st === "applied" || st === "editor" || st === "replaced") continue;
      if (st) return false;
      if (!walk(found.entry, found.p)) return false;
      out.push(found);
    }
    return true;
  };
  return walk(entry, p) ? out : [];
}

/** Rules on a new constraint card that point at options the user unticked
 *  on the wildcard card it needs: those rules would do nothing. */
function linkWarnings(entry: ChatAssistantEntry, p: AiChatProposal): string[] {
  const op = p.op;
  if (op.op !== "create" || op.kind !== "module" || op.body.type !== "constraint") return [];
  const payload = op.body.payload as { source_wildcard_id?: string; target_wildcard_id?: string;
    exceptions?: Array<{ source?: string; target?: string; source_id?: string; target_id?: string }> };
  const out: string[] = [];
  for (const need of needsOf(p)) {
    const found = cardOf(entry, need);
    if (!found || found.p.op.op !== "create") continue;
    const wid = (found.p.op.body as { id?: string }).id;
    const skip = skipped(found.entry, found.p);
    if (!wid || !skip.size) continue;
    const side = wid === payload.source_wildcard_id ? "source" : wid === payload.target_wildcard_id ? "target" : "";
    if (!side) continue;
    const lost = (payload.exceptions ?? []).filter((e) => skip.has(String(e[`${side}_id`] ?? "")))
      .map((e) => e[side] ?? "");
    if (lost.length) {
      out.push(`Rules for ${lost.slice(0, 4).join(", ")} point at options unticked on "${found.p.title}"; they'll do nothing`);
    }
  }
  return out;
}

/** Apply the cards `p` needs, in order, then `p`. Stops at the first that
 *  fails (its card shows why). */
async function applyAll(entry: ChatAssistantEntry, p: AiChatProposal): Promise<void> {
  for (const step of chainOf(entry, p)) {
    await apply(step.entry, step.p);
    if (step.entry.status[step.p.pid] !== "applied") return;
  }
  await apply(entry, p);
}

/** Apply several cards of one answer in order; one that waits on another
 *  applies that one first. A card that can't go yet is left waiting. */
async function applyMany(entry: ChatAssistantEntry, cards: AiChatProposal[]): Promise<void> {
  for (const p of cards) {
    if (entry.status[p.pid]) continue;
    if (!blockedReason(entry, p)) await apply(entry, p);
    else if (chainOf(entry, p).length) await applyAll(entry, p);
  }
}

/** The id of the category called `name`, made (with the card's icon and
 *  color) when there is none. */
async function categoryId(name: string | undefined,
  style?: { color?: string; icon?: string }): Promise<string | null | undefined> {
  if (!name) return undefined;
  const cats = useCategoryStore();
  const found = cats.items.find((c) => c.name.toLowerCase() === name.toLowerCase());
  if (found) return found.id;
  return (await cats.create({ name, ...style })).id;
}

/** Tick or untick one of a card's new options. */
function toggleOption(entry: ChatAssistantEntry, p: AiChatProposal, id: string): void {
  const now = new Set(entry.skip?.[p.pid] ?? []);
  if (now.has(id)) now.delete(id);
  else now.add(id);
  entry.skip = { ...entry.skip, [p.pid]: [...now] };
  touch();
}

/** Tick all of a card's new options (or pickable items), or none. */
function setAllOptions(entry: ChatAssistantEntry, p: AiChatProposal, on: boolean): void {
  const ids = on ? [] : cardTicks(p) ?? [];
  entry.skip = { ...entry.skip, [p.pid]: ids };
  touch();
}

function skipped(entry: ChatAssistantEntry, p: AiChatProposal): Set<string> {
  return new Set(entry.skip?.[p.pid] ?? []);
}

/** "Open in editor": a proposed new wildcard or derivation opens in a new
 *  editor, filled and unsaved; added options go into the item's editor.
 *  Saving there is up to the user. */
async function openInEditor(entry: ChatAssistantEntry, p: AiChatProposal): Promise<void> {
  if (!host || entry.status[p.pid]) return;
  const skip = skipped(entry, p);
  const op = withoutOptions(p.op, skip);
  delete entry.errors[p.pid];
  try {
    if (op.op === "create") {
      const route = draftRoute(p);
      if (!route) return;
      const reserved = (op.body as { id?: unknown }).id;
      stageDraft({
        type: draftType(p), body: { ...op.body }, newCategory: op.new_category || undefined,
        ...(typeof reserved === "string" && op.kind === "module" ? { id: reserved } : {}),
        // Save in the editor applies the card.
        onSaved: (id) => {
          entry.created[p.pid] = id;
          entry.status[p.pid] = "applied";
          record(p.pid, "applied", id, skip.size);
          touch();
        },
        // Left without saving: the card can be applied or opened again.
        onClosed: () => {
          if (entry.status[p.pid] !== "opened") return;
          delete entry.status[p.pid];
          record(p.pid, "undone");
          touch();
        },
      });
      if (!(await host.navigate({ name: route }))) {
        stageDraft({ type: "", body: {} });
        entry.errors[p.pid] = "Couldn't open the editor: the page you're on has unsaved changes.";
        touch();
        return;
      }
      entry.status[p.pid] = "opened";
      record(p.pid, "opened", undefined, skip.size);
    } else if (op.op === "update" && op.kind === "module") {
      const route = EDIT_ROUTES[op.type];
      const ed0 = openEditor();
      if (!(ed0 && ed0.id === op.id)) {
        if (!route || !(await host.navigate({ name: route, params: { id: op.id } }))) {
          entry.errors[p.pid] = "Couldn't open the editor.";
          touch();
          return;
        }
      }
      const ed = await waitForEditor(op.id);
      if (!ed) {
        entry.errors[p.pid] = "The editor didn't open in time; try again.";
        touch();
        return;
      }
      // An editor that draws the changes on its page shows them there, to
      // keep or skip one by one; nothing goes into its draft yet.
      if (ed.review?.shows(entry, p)) return;
      const body = { ...op.body };
      if (op.new_category) body.category_id = (await categoryId(op.new_category, op.new_category_style)) ?? null;
      ed.write(body);
      entry.editorSnap = editorJson();
      entry.status[p.pid] = "editor";
      record(p.pid, "editor", undefined, skip.size);
    }
  } catch (err) {
    entry.errors[p.pid] = err instanceof Error ? err.message : String(err);
  }
  touch();
}

/** The chat's `open {"proposal"}`: open a card in its editor, as its
 *  "Open in editor" button does. */
async function openProposal(current: ChatAssistantEntry, pid: string): Promise<string> {
  const all = [current, ...entries.value.filter((e): e is ChatAssistantEntry => e.role === "assistant")];
  for (const entry of all) {
    const p = entry.result.proposals.find((x) => x.pid === pid);
    if (!p) continue;
    const status = entry.status[pid];
    if (status && status !== "opened") return `couldn't: that card is already ${status}`;
    if (p.op.op === "create" && !draftRoute(p)) {
      return "couldn't: this card doesn't open in an editor; the user has to apply it";
    }
    if (p.op.op !== "create" && !(p.op.op === "update" && p.op.kind === "module")) {
      return "couldn't: this card doesn't open in an editor; the user has to apply it";
    }
    delete entry.status[pid];
    await openInEditor(entry, p);
    const err = entry.errors[pid];
    if (err) return `couldn't: ${err}`;
    return entry.status[pid] ? `opened ${p.title} in its editor, unsaved; the user saves it there`
      : `showing ${p.title} on the item's page; the user keeps or skips each change there, then saves`;
  }
  return `couldn't: no card ${pid} in this chat`;
}

async function waitForEditor(id: string): Promise<ReturnType<typeof openEditor>> {
  for (let waited = 0; waited < 5000; waited += 100) {
    const ed = openEditor();
    if (ed && ed.id === id) {
      // Let the editor finish loading its row before writing into it.
      await new Promise((r) => setTimeout(r, 300));
      return openEditor()?.id === id ? openEditor() : null;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return null;
}

/** JSON with sorted keys, without the payload's edit history and empty
 *  values, so two copies of one version of an item compare equal. */
function canonical(v: unknown): string {
  const walk = (x: unknown, top: boolean): unknown => {
    if (Array.isArray(x)) return x.map((y) => walk(y, false));
    if (!x || typeof x !== "object") return x ?? null;
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(x).sort()) {
      const y = (x as Record<string, unknown>)[k];
      if (y === undefined || y === null || (top && k === "history")) continue;
      out[k] = walk(y, false);
    }
    return out;
  };
  return JSON.stringify(walk(v, true));
}

/** Why a card that writes the saved row can't go now: the item changed
 *  since the card was made (another card, a Save, a draft), so writing it
 *  would throw that change away. `basis` is what the card expects the row
 *  to hold (its `before`, or its `body` for an Undo). "" = it can go. */
async function staleReason(kind: string, id: string, keys: string[],
  basis: object, name: string): Promise<string> {
  const want = basis as Record<string, unknown>;
  const ed = openEditor();
  const deep = keys.some((k) => !["name", "description", "tags", "category_id", "content_rating"].includes(k));
  if (deep && ed && ed.id === id && ed.dirty()) {
    return `${name} has unsaved changes in its editor: save or discard them first, then ask again`;
  }
  let row: Record<string, unknown>;
  try {
    const got: object | undefined = kind === "bundle" ? await useBundleStore().get(id)
      : kind === "template" ? await useTemplateStore().get(id)
        : await useModuleStore().get(id);
    if (!got) return "";
    row = { ...got };
  } catch {
    // Can't read it (offline): the write itself will say.
    return "";
  }
  const changed = keys.filter((k) => k in want && canonical(row[k]) !== canonical(want[k]));
  if (!changed.length) return "";
  return `${name} changed since this card was made (${changed.join(", ").replace("payload", "its content")}); `
    + "applying it would undo that change. Ask again so it builds on the current version";
}

/** Show a change the chat saved in the editor that has that item open, so
 *  it doesn't take a reload. With no unsaved work the editor takes the saved
 *  row and stays clean; with unsaved work only the fields the change set go
 *  in (`body`, when known), next to the user's own edits. `id` undefined:
 *  any open item (a tag rename or a delete can touch it without naming it). */
async function showInEditor(id: string | undefined, body?: ModuleUpdateInput): Promise<void> {
  const ed = openEditor();
  if (!ed || ed.isNew || (id !== undefined && ed.id !== id)) return;
  try {
    if (ed.dirty()) {
      if (body) ed.write(body);
      return;
    }
    const row = ed.type === "bundle" ? await useBundleStore().get(ed.id)
      : ed.type === "template" ? await useTemplateStore().get(ed.id)
        : await useModuleStore().get(ed.id);
    if (openEditor() !== ed) return;
    ed.write(row);
    // Let the editor's watchers settle before taking this as saved.
    await nextTick();
    ed.rebase();
  } catch {
    // Gone (a delete) or offline: the editor keeps what it shows.
  }
}

/** The items a management card changes, with what it sets on each (when
 *  it says); undefined = it can touch any item. */
function manageTargets(op: ManageOp): Map<string, ModuleUpdateInput> | undefined {
  if (op.op === "bulk") return new Map(op.items.map((it) => [it.id, it.to_new ? {} : it.body]));
  if (op.op === "categories" || op.op === "note") return new Map();
  return undefined;
}

async function showManageInEditor(op: ManageOp): Promise<void> {
  const ed = openEditor();
  if (!ed) return;
  const targets = manageTargets(op);
  if (!targets) await showInEditor(undefined);
  else if (targets.has(ed.id)) await showInEditor(ed.id, targets.get(ed.id));
}

/** The open editor's page, when it is the one to answer this card: the card
 *  is built on that editor's unsaved version, the editor has unsaved work a
 *  write to the saved item would clash with, or part of it was answered
 *  there. */
function pageReviewer(entry: ChatAssistantEntry, p: AiChatProposal): PageReviewer | undefined {
  const ed = openEditor();
  if (p.op.op !== "update" || !ed?.review || ed.id !== p.op.id || entry.status[p.pid]) return undefined;
  if (!ed.review.shows(entry, p)) return undefined;
  return p.op.basis === "editor" || entry.page?.[p.pid] || ed.dirty() ? ed.review : undefined;
}

/** Every change of a card was answered on the page: into the editor's
 *  draft (`left` of them skipped), or dismissed when none was kept. */
function settlePage(entry: ChatAssistantEntry, p: AiChatProposal, kept: boolean, left: number): void {
  if (!kept) {
    dismiss(entry, p);
    return;
  }
  delete entry.errors[p.pid];
  entry.status[p.pid] = "editor";
  entry.editorSnap = editorJson();
  record(p.pid, "editor", undefined, left);
  touch();
}

/** A change to a module's content, with the version it replaces kept in the
 *  item's Version history, as Save in its editor does. */
async function withVersion<T extends { payload?: Record<string, unknown> }>(id: string, body: T): Promise<T> {
  if (!body.payload) return body;
  const row = await useModuleStore().get(id);
  if (!row?.payload) return body;
  return { ...body, payload: { ...body.payload, history: appendSnapshot(row, row.payload as Record<string, unknown>) } };
}

async function apply(entry: ChatAssistantEntry, p0: AiChatProposal): Promise<void> {
  const skip = skipped(entry, p0);
  const p = skip.size ? { ...p0, op: withoutOptions(p0.op, skip) } : p0;
  const op = p.op;
  if (op.op === "open" || blockedReason(entry, p0)) return;
  const reviewer = pageReviewer(entry, p0);
  if (reviewer) {
    delete entry.errors[p0.pid];
    await reviewer.keepAll(entry, p0);
    return;
  }
  const modules = useModuleStore();
  const bundles = useBundleStore();
  const templates = useTemplateStore();
  delete entry.errors[p.pid];
  try {
    if (isManageOp(op)) {
      const made = await applyManage(op);
      // The categories it made, so Undo removes only those (kept for this
      // session; a reopened chat's Undo finds them by name).
      entry.created[p.pid] = made.join(",");
      await showManageInEditor(op);
      entry.status[p.pid] = "applied";
      record(p.pid, "applied", undefined, skip.size);
      touch();
      return;
    } else if (op.op === "create") {
      const cid = await categoryId(op.new_category, op.new_category_style);
      const extra = cid === undefined ? {} : { category_id: cid };
      const row = op.kind === "bundle" ? await bundles.create({ ...op.body, ...extra })
        : op.kind === "template" ? await templates.create({ ...op.body, ...extra })
          : await modules.create({ ...op.body, ...extra });
      entry.created[p.pid] = row.id;
      entry.status[p.pid] = "applied";
      record(p.pid, "applied", row.id, skip.size);
      touch();
      return;
    } else if (op.op === "update") {
      const body = { ...op.body };
      if (op.new_category) body.category_id = (await categoryId(op.new_category, op.new_category_style)) ?? null;
      const ed = op.basis === "editor" ? openEditor() : null;
      if (ed && ed.id === op.id) {
        ed.write(body);
        entry.editorSnap = editorJson();
        entry.status[p.pid] = "editor";
        record(p.pid, "editor", undefined, skip.size);
        touch();
        return;
      }
      const keys = Object.keys(op.body).filter((k) => k !== "category_id" || !op.new_category);
      const stale = await staleReason(op.kind, op.id, keys, op.before, op.name);
      if (stale) {
        entry.errors[p.pid] = stale;
        touch();
        return;
      }
      if (op.kind === "module") await modules.update(op.id, await withVersion(op.id, body));
      else if (op.kind === "template") await templates.update(op.id, body);
      else await bundles.update(op.id, body);
      await showInEditor(op.id, body);
    }
    entry.status[p.pid] = "applied";
    record(p.pid, "applied", undefined, skip.size);
  } catch (err) {
    entry.status[p.pid] = "failed";
    entry.errors[p.pid] = err instanceof Error ? err.message : String(err);
    record(p.pid, "failed");
  }
  touch();
}

async function undo(entry: ChatAssistantEntry, p: AiChatProposal): Promise<void> {
  const op = p.op;
  if (op.op === "update" && entry.status[p.pid] === "editor") {
    const ed = openEditor();
    if (!ed || ed.id !== op.id) {
      entry.errors[p.pid] = `Open ${op.name} in its editor to undo`;
    } else {
      if (!ed.review?.undo(p.pid)) ed.write(op.before);
      if (entry.page) delete entry.page[p.pid];
      entry.editorSnap = editorJson();
      delete entry.status[p.pid];
      delete entry.errors[p.pid];
      record(p.pid, "undone");
    }
    touch();
    return;
  }
  if (entry.status[p.pid] !== "applied" || op.op === "open") return;
  try {
    if (isManageOp(op)) {
      const made = entry.created[p.pid];
      // Only what it applied: an unticked item was never changed.
      await undoManage(withoutOptions(op, skipped(entry, p)), made === undefined ? undefined : made.split(",").filter(Boolean));
      delete entry.created[p.pid];
      await showInEditor(undefined);
    } else if (op.op === "create") {
      const id = entry.created[p.pid];
      if (id && op.kind === "bundle") await useBundleStore().remove(id);
      else if (id && op.kind === "template") await useTemplateStore().remove(id);
      else if (id) await useModuleStore().remove(id);
      delete entry.created[p.pid];
    } else {
      // Undo writes `before` back: only while the row still holds `body`.
      const keys = Object.keys(op.before).filter((k) => k !== "category_id" || !op.new_category);
      const stale = await staleReason(op.kind, op.id, keys, op.body, op.name);
      if (stale) {
        entry.errors[p.pid] = stale.replace("this card was made", "this card was applied")
          .replace("applying it", "undoing it");
        touch();
        return;
      }
      if (op.kind === "module") await useModuleStore().update(op.id, op.before);
      else if (op.kind === "template") await useTemplateStore().update(op.id, op.before);
      else await useBundleStore().update(op.id, op.before);
      await showInEditor(op.id, op.before);
    }
    delete entry.status[p.pid];
    if (entry.auto) delete entry.auto[p.pid];
    record(p.pid, "undone");
  } catch (err) {
    entry.errors[p.pid] = err instanceof Error ? err.message : String(err);
  }
  touch();
}

/** Open the chat and send `text` (from a page button, like the Test
 *  Runner's "Explain this run"). */
function ask(text: string): void {
  if (loading.value) return;
  input.value = text;
  open.value = true;
  queued.value = text;
}

/** Make one of the card's own fixes (`p.fixes`). The server makes it on
 *  the card it stored, so reopening the chat and later answers see the
 *  fixed card, and hands back the new body; the model hears it with the
 *  next message. */
async function fix(entry: ChatAssistantEntry, p: AiChatProposal, key: string): Promise<void> {
  const f = p.fixes?.find((x) => x.key === key);
  const id = chatId.value;
  if (!f || !id || entry.status[p.pid]) return;
  delete entry.errors[p.pid];
  try {
    const out = await api.ai.patchChat(id, { events: [{ pid: p.pid, fix: key }] });
    const body = out.fixed?.[p.pid];
    if (!body) throw new Error("This card can't be fixed any more");
    p.op = { ...p.op, body } as AiChatProposal["op"];
    p.warnings = p.warnings.filter((w) => w !== f.warning);
    p.fixes = (p.fixes ?? []).filter((x) => x.key !== key);
    pending = [...pending, { pid: p.pid, fix: key, label: f.label }];
  } catch (err) {
    entry.errors[p.pid] = err instanceof Error ? err.message : String(err);
  }
  touch();
}

async function fixAll(entry: ChatAssistantEntry, p: AiChatProposal): Promise<void> {
  for (const f of [...(p.fixes ?? [])]) {
    await fix(entry, p, f.key);
    if (entry.errors[p.pid]) return;
  }
}

/** A warning the card can't fix by itself goes back to the model, which
 *  answers with a new card that replaces this one. */
function askFix(p: AiChatProposal, warning: string): void {
  if (loading.value) return;
  input.value = `Fix card ${p.pid} ("${p.title}"): ${warning}`;
  void send();
}

function dismiss(entry: ChatAssistantEntry, p: AiChatProposal): void {
  // Part of it is in the draft already: what is left is skipped, and the
  // card stays "in the editor".
  if (entry.page?.[p.pid]?.kept.length && !entry.status[p.pid]) {
    const reviewer = pageReviewer(entry, p);
    if (reviewer) reviewer.skipAll(entry, p);
    else settlePage(entry, p, true, 0);
    return;
  }
  entry.status[p.pid] = "dismissed";
  record(p.pid, "dismissed");
  touch();
}

const started = computed(() => entries.value.length > 0);

export function useAiChat() {
  return {
    open, input, entries, loading, error, started, queued, chatId, asking, running, live, startNew,
    context, compacting, editing, reactionAt,
    send, stop, reset, apply, applyAll, applyMany, fix, fixAll, askFix, chainOf, linkWarnings, undo, dismiss, blockedReason, waitsFor, settlePage, categoryId, touch, ask, answerSearch, attach,
    toggleOption, setAllOptions, openInEditor, openTest,
    retry, retryBlocked, load, compact, rate, deleteTurn, deleteBlocked,
    branch, dropped,
    askCalls, answerAsk, editLast, editBlocked, cancelEdit,
    attachments, vision, visionModel, addFiles, removeAttachment, checkVision,
  };
}

/** Test seam. */
export function _resetAiChatForTests(): void {
  reset();
  open.value = false;
  input.value = "";
  queued.value = "";
  vision.value = null;
  visionModel.value = "";
}

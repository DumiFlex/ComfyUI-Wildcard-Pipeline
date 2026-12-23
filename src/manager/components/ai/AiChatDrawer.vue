<script lang="ts">
let drawers = 0;
/** A number per drawer made, for ids no other drawer on the page uses. */
function nextDrawerId(): number {
  drawers += 1;
  return drawers;
}
</script>

<script setup lang="ts">
/**
 * AiChatDrawer — the assistant chat, docked on the right of the manager.
 *
 * The model reads the library and the docs with tools and answers; anything
 * it would change comes back as a proposal card. Apply saves it through the
 * stores (or puts it into the open editor, when it was built on that
 * editor's unsaved version), Undo puts back what it replaced, Dismiss tells
 * the model the user said no. Each message carries what's on screen: the
 * route, the open editor's item, the docs page and the view's own note.
 * State lives in `useAiChat`, so closing the drawer keeps the chat.
 *
 * Page tools (open, point at, hand work to a page) run while the drawer is
 * open, through the router it hands to `useAiChat.attach`. A web search the
 * model asks for shows its exact query with Allow once / Allow for this
 * chat / Deny; nothing leaves the machine before the user picks.
 *
 * Chats opens the stored chats (`AiChatList`); the answer being written
 * shows as it streams in; Try again runs the last message again; the meter
 * under the box says how full the model's window is, with Compact to
 * summarise older turns.
 *
 * Images can be attached (button, paste or drop) when the model sees them;
 * they are shrunk in the browser first (`utils/chat-image.ts`).
 */
import { textareaEl } from "../../utils/kit-field-el";
import Banner from "@/kit/Banner.vue";
import Textarea from "@/kit/Textarea.vue";
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from "vue";
import { isNavigationFailure, useRoute, useRouter, type RouteLocationRaw } from "vue-router";
import Button from "@/kit/Button.vue";
import ConfirmModal from "@/kit/ConfirmModal.vue";
import ImageGrid from "@/kit/ImageGrid.vue";
import Checkbox from "@/kit/Checkbox.vue";
import Chip from "@/kit/Chip.vue";
import Drawer from "@/kit/Drawer.vue";
import ListRow from "@/kit/ListRow.vue";
import AiMessage from "./AiMessage.vue";
import Disclosure from "@/kit/Disclosure.vue";
import AiModelPicker from "./AiModelPicker.vue";
import AiUsage from "./AiUsage.vue";
import AiAsk from "./AiAsk.vue";
import { copyText } from "@/kit/clipboard";
import { docsSources } from "../../utils/docs-links";
import { plainText } from "../../utils/chat-markdown";
import AiCardView from "./AiCardView.vue";
import AiSyntax from "./AiSyntax.vue";
import AiCardGroup from "./AiCardGroup.vue";
import AiCardWarnings from "./AiCardWarnings.vue";
import AiChanges from "./AiChanges.vue";
import AiStart from "./AiStart.vue";
import { useSavedRequests } from "../../composables/useSavedRequests";
import { splitDropped, isTextFile, lineCount, type DroppedText } from "../../utils/dropped-text";
import { chatFull } from "../../composables/aiChatShell";
import { answerChanges, changeName, chatChanges, isWaiting, plural } from "../../utils/chat-changes";
import { cardGroups, groupKey, groupOf, type CardGroup } from "../../utils/card-groups";
import AiSavedTestsCard from "./AiSavedTestsCard.vue";
import AiWorkflowCard from "./AiWorkflowCard.vue";
import AiCommunityCard from "./AiCommunityCard.vue";
import AiPublishCard from "./AiPublishCard.vue";
import { useToast } from "@/kit/useToast";
import { openPublishForm } from "../../utils/community-calls";
import AiTestCard from "./AiTestCard.vue";
import AiCardPreview from "./AiCardPreview.vue";
import AiReviewModal from "./AiReviewModal.vue";
import AiPointer from "./AiPointer.vue";
import AiChatList from "./AiChatList.vue";
import AiActivity from "./AiActivity.vue";
import AiLiveReply from "./AiLiveReply.vue";
import ChatCompletions from "./ChatCompletions.vue";
import ChatInputMarks from "./ChatInputMarks.vue";
import { fullTime, shortTime, spentLabel, tookLabel } from "../../utils/chat-took";
import { findPage } from "../../docs/registry";
import { mentionItems, mentionRefs } from "../../utils/chat-completions";
import { TWIN_NOTES, twinNotes } from "../../utils/twin-notes";
import { CHIP_PROPOSALS } from "../../utils/chip-card";
import { useModuleStore } from "../../stores/moduleStore";
import { useBundleStore } from "../../stores/bundleStore";
import { useAiChat, type ChatAssistantEntry, type SearchApproval } from "../../composables/useAiChat";
import { clearPointer, EDIT_ROUTES, pointers } from "../../composables/useAiActions";
import { useUiStore } from "../../stores/uiStore";
import { deletedIds } from "../../composables/useLibraryChanged";
import { useAiChatWidth } from "../../composables/useAiChatWidth";
import type { AiChatCardPart, AiChatPage, AiChatProposal, AiChatStep, AiPackSettings, AiSavedTestsCard as SavedTests, AiWorkflowCard as WorkflowRead, AiCommunityCard as CommunityPosts, AiPublishCard as PublishText, AiTestCard as TestCard } from "../../api/types";
import { currentPageNote, editorForPage } from "../../composables/useOpenEditor";
import { usePackBuilder } from "../../composables/usePackBuilder";
import { useCategoryStore } from "../../stores/categoryStore";
import { useTemplateStore } from "../../stores/templateStore";
import { starterQuestions, type StarterLibrary } from "../../utils/chat-starters";
import { cardMeta, cardOptions, cardTicks, cardViews, draftRoute, otherPreview, type CardOption, type CardView } from "../../composables/aiCards";
import { useCardViewContext } from "../../composables/card-views/context";
import { needsAllow, webCallCard, type AllowCall } from "../../utils/web-calls";

const PREVIEW_LINES = 6;
const chat = useAiChat();
const saved = useSavedRequests();
const ui = useUiStore();

/** The run_test steps' cards, in order. */
function testCards(steps: AiChatStep[]): TestCard[] {
  return steps.flatMap((x) => (x.card?.kind === "test" ? [x.card] : []));
}
function savedTests(steps: AiChatStep[]): SavedTests[] {
  return steps.flatMap((x) => (x.card?.kind === "saved_tests" ? [x.card] : []));
}
function workflows(steps: AiChatStep[]): WorkflowRead[] {
  return steps.flatMap((x) => (x.card?.kind === "workflow" ? [x.card] : []));
}
function communityCards(steps: AiChatStep[]): CommunityPosts[] {
  return steps.flatMap((x) => (x.card?.kind === "community" ? [x.card] : []));
}
/** The last text written for each item: a rewrite replaces the one before. */
function publishTexts(steps: AiChatStep[]): PublishText[] {
  return [...new Map(steps.flatMap((x) => (x.card?.kind === "publish" ? [[x.card.id, x.card] as const] : []))).values()];
}
/** The item whose publish form is being opened. */
const toast = useToast();
const publishing = ref("");
async function openForm(card: PublishText): Promise<void> {
  if (publishing.value) return;
  publishing.value = card.id;
  try {
    await openPublishForm(card, router, moduleStore.catalog, bundleStore.catalog);
  } catch (e) {
    toast.push({ severity: "error", summary: "Can't open the publish form", detail: e instanceof Error ? e.message : String(e), life: 6000 });
  } finally {
    publishing.value = "";
  }
}
/** An answer that only stopped to look at the canvas or the community site: the one after it says
 *  what was read, so this one needs no footer of its own. */
function onlyPaused(r: ChatAssistantEntry["result"]): boolean {
  return !!r.pending?.length && !r.message.trim() && !r.steps.length;
}
/** The saved scenario on the page, run again there. */
function openSaved(id: string): void {
  void router.push({ name: "test", query: { scenario: id } });
}

const testError = ref("");
async function openTest(card: TestCard): Promise<void> {
  testError.value = "";
  const out = await chat.openTest(card);
  if (out.startsWith("couldn't")) testError.value = `Couldn't open it: ${out.slice(10)}`;
}
const route = useRoute();
const router = useRouter();
const scroller = ref<HTMLElement | null>(null);
const box = ref<HTMLTextAreaElement | null>(null);
const moduleStore = useModuleStore();
const bundleStore = useBundleStore();
/** Items picked with `@` show as chips in the user's own bubble. */
const libraryItems = computed(() => mentionItems(moduleStore.catalog, bundleStore.catalog));
/** Chips of items that share a name say what differs. */
provide(TWIN_NOTES, computed(() => twinNotes(moduleStore.catalog, bundleStore.catalog)));
/** A chip of an item a card makes: that card, and the item once applied. */
provide(CHIP_PROPOSALS, (pid) => {
  for (const e of chat.entries.value) {
    const proposal = e.role === "assistant" ? e.result.proposals.find((x) => x.pid === pid) : undefined;
    if (proposal && e.role === "assistant") return { proposal, created: e.status[pid] === "applied" ? e.created[pid] : undefined };
  }
  return null;
});
const expanded = ref(new Set<string>());

/* ── The review window: an answer's changes one by one, or the chat's ── */

const reviewing = ref<{ i?: number; pid?: string } | null>(null);
/** Every change this chat proposed. */
const changes = computed(() => chatChanges(chat.entries.value));
const reviewCards = computed(() => {
  const r = reviewing.value;
  if (!r) return [];
  if (r.i === undefined) return changes.value.filter(isWaiting);
  const entry = chat.entries.value[r.i];
  return entry?.role === "assistant" ? answerChanges(entry) : [];
});

/* ── The full page: chats on the left, the chat's changes on the right ── */

const full = chatFull;
/** Room each side column needs beside the conversation. */
const ROOM_CHATS = 1000;
const ROOM_CHANGES = 860;
const room = ref(0);
function measure(): void {
  const rail = ui.sidebarCollapsed ? 56 : 232;
  room.value = window.innerWidth - rail;
}
const canFull = computed(() => room.value >= ROOM_CHANGES);
const isFull = computed(() => full.value && canFull.value);
const sideChanges = computed(() => isFull.value && changes.value.length > 0);
const sideChats = computed(() => isFull.value && room.value >= (sideChanges.value ? ROOM_CHATS + 200 : ROOM_CHATS));
const liveCounts = computed(() => ({
  waiting: changes.value.filter(isWaiting).length,
  applied: changes.value.filter((c) => ["applied", "editor"].includes(c.entry.status[c.p.pid] ?? "")).length,
}));
const panel = ref<InstanceType<typeof AiChanges> | null>(null);

/** An answer's changes as one line, while the panel shows them in full. */
function lineOf(entry: ChatAssistantEntry): { title: string; names: string; pid: string } | null {
  const own = answerChanges(entry);
  if (!own[0]) return null;
  return { title: plural(own.length, "change"), names: own.map((c) => changeName(c.p)).join(", "), pid: own[0].p.pid };
}
const onSide = (p: AiChatProposal): boolean => sideChanges.value && groupKey(p) !== null;

/** The magnifier: in a plan it opens the review at that change. */
function openZoom(i: number, entry: ChatAssistantEntry, p: AiChatProposal): void {
  if (groupFor(entry, p) && !entry.status[p.pid]) reviewing.value = { i, pid: p.pid };
  else zoom.value = { i, pid: p.pid };
}

/* ── The magnifier: a card or test run shown whole in a modal ── */

const zoom = ref<{ i: number; pid: string } | null>(null);
const zoomTest = ref<TestCard | null>(null);
const zoomed = computed(() => {
  const z = zoom.value;
  const entry = z ? chat.entries.value[z.i] : undefined;
  if (!z || entry?.role !== "assistant") return null;
  const p = entry.result.proposals.find((x) => x.pid === z.pid);
  return p ? { entry, p } : null;
});

function zoomCanApply(entry: ChatAssistantEntry, p: AiChatProposal): boolean {
  if (entry.status[p.pid] || p.op.op === "open" || p.op.op === "delete") return false;
  if (cardTicks(p) && keptCount(entry, p) === 0) return false;
  return !chat.blockedReason(entry, p) || chat.chainOf(entry, p).length > 0;
}

function zoomApplyLabel(entry: ChatAssistantEntry, p: AiChatProposal): string {
  return chat.blockedReason(entry, p) && chat.chainOf(entry, p).length
    ? `Apply all ${chat.chainOf(entry, p).length + 1}` : applyLabel(entry, p);
}

function zoomAct(what: "apply" | "dismiss" | "open-editor"): void {
  const z = zoomed.value;
  zoom.value = null;
  if (!z) return;
  if (what === "dismiss") chat.dismiss(z.entry, z.p);
  else if (what === "open-editor") void chat.openInEditor(z.entry, z.p);
  else if (chat.blockedReason(z.entry, z.p)) void chat.applyAll(z.entry, z.p);
  else void chat.apply(z.entry, z.p);
}
/** Delete cards showing their confirm step. */
const confirming = ref(new Set<string>());

function setConfirm(i: number, p: AiChatProposal, on: boolean): void {
  const next = new Set(confirming.value);
  if (on) next.add(key(i, p));
  else next.delete(key(i, p));
  confirming.value = next;
}

async function confirmDelete(i: number, entry: ChatAssistantEntry, p: AiChatProposal): Promise<void> {
  setConfirm(i, p, false);
  await chat.apply(entry, p);
}

/** How many things a delete card removes, for its confirm line. */
function deleteCount(p: AiChatProposal): number {
  const op = p.op;
  return op.op === "delete" ? op.items.length + op.categories.length + op.tags.length : 0;
}
const size = useAiChatWidth();

/** A line under the header after the model changed (or failed to). */
const modelNote = ref("");

watch(() => chat.entries.value.length, () => { modelNote.value = ""; });

/** Items an answer points at that were deleted since it was written. */
function goneNames(entry: ChatAssistantEntry): string[] {
  const gone = deletedIds.value;
  if (!gone.size) return [];
  return [...new Set(Object.values(entry.result.refs ?? {})
    .filter((r) => r.id && gone.has(r.id)).map((r) => r.name))];
}


/* ── Stored chats ── */

const showList = ref(false);
/** The list takes the conversation's place unless it has its own column. */
const listOpen = computed(() => showList.value && !sideChats.value);

async function pickChat(id: string): Promise<void> {
  showList.value = false;
  if (id === chat.chatId.value) return;
  try {
    await chat.load(id);
    scrollDown(true);
  } catch (err) {
    chat.error.value = `Couldn't open that chat: ${err instanceof Error ? err.message : String(err)}`;
  }
}

/** A chat from the start page; with `review`, its waiting changes open too. */
async function pickUp(id: string, review: boolean): Promise<void> {
  await pickChat(id);
  if (review && !sideChanges.value && chat.chatId.value === id) reviewing.value = {};
}

function onDeleted(id: string): void {
  if (id === chat.chatId.value) chat.reset();
}

function newChat(): void {
  showList.value = false;
  chat.startNew();
}

/* ── Images ── */

const IMAGE_SUGGESTIONS = [
  "Make wildcards from this image",
  "Add what's in this image to my wildcards",
];
const picker = ref<HTMLInputElement | null>(null);
const dropping = ref(false);
/** The user-message image shown large, as "entry:index". */

const attachTitle = computed(() => chat.vision.value === false
  ? `Attach a .txt list, or a PNG to read its prompt. ${chat.visionModel.value || "This model"} can't see images.`
  : "Attach images or a .txt list (or paste or drop them here)");

async function attach(files: Iterable<File> | null | undefined): Promise<void> {
  if (!files) return;
  const problem = await chat.addFiles(files);
  chat.error.value = problem;
  if (!problem) box.value?.focus();
}

function onPick(ev: Event): void {
  const input = ev.target as HTMLInputElement;
  void attach(input.files ? [...input.files] : null);
  input.value = "";
}

function onPaste(ev: ClipboardEvent): void {
  const files = [...(ev.clipboardData?.files ?? [])].filter((f) => f.type.startsWith("image/") || isTextFile(f));
  if (!files.length) return;
  ev.preventDefault();
  void attach(files);
}

function hasFiles(ev: DragEvent): boolean {
  return [...(ev.dataTransfer?.types ?? [])].includes("Files");
}

function onDragOver(ev: DragEvent): void {
  if (!hasFiles(ev) || chat.loading.value) return;
  ev.preventDefault();
  dropping.value = true;
}

function onDragLeave(ev: DragEvent): void {
  const to = ev.relatedTarget as Node | null;
  if (!to || !(ev.currentTarget as HTMLElement).contains(to)) dropping.value = false;
}

function onDrop(ev: DragEvent): void {
  dropping.value = false;
  if (!hasFiles(ev) || chat.loading.value) return;
  ev.preventDefault();
  void attach(ev.dataTransfer ? [...ev.dataTransfer.files] : null);
}


/** The latest user message, the one the pencil can edit. */
const lastUserAt = computed(() => {
  const list = chat.entries.value;
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (e.role === "user" && !e.aside) return i;
  }
  return -1;
});

/** An answer that was only a reaction: nothing to show but the emoji. */
function quiet(entry: ChatAssistantEntry): boolean {
  const r = entry.result;
  return !!r.reaction && !r.message.trim() && !r.proposals.length && !r.steps.length
    && !r.pending?.length;
}
/** The last answer still waits on questions (the box answers them too). */
const waitingOnAsk = computed(() => {
  const last = chat.entries.value[chat.entries.value.length - 1];
  return last?.role === "assistant" && chat.askCalls(last).some((c) => !last.answered?.[c.id]);
});
const placeholder = computed(() => chat.editing.value ? "Edit your message…"
  : waitingOnAsk.value ? "Or answer in your own words…"
    : "Ask or ask for a change… Enter sends, Shift+Enter starts a new line.");

/* ── Copy an answer ── */
const copied = ref<number | null>(null);
/** The answer whose Delete this turn is being confirmed. */
const deleting = ref<number | null>(null);
function confirmDeleteTurn(): void {
  const i = deleting.value;
  deleting.value = null;
  if (i !== null) void chat.deleteTurn(i);
}
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
async function copyAnswer(i: number, text: string, refs?: Record<string, { name: string }>): Promise<void> {
  if (!(await copyText(plainText(text, refs)))) return;
  copied.value = i;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => { copied.value = null; }, 1500);
}

/* ── Retry, the live answer, the meter ── */

const canRetry = computed(() => {
  const last = chat.entries.value[chat.entries.value.length - 1];
  return !chat.loading.value && last?.role === "assistant" && !!chat.chatId.value;
});

function retry(): void {
  void chat.retry(page());
}


/** Compact is offered from here; amber from where it happens by itself. */
const OFFER_COMPACT = 0.5;
const AUTO_COMPACT = 0.75;

function short(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : String(n);
}

const meter = computed(() => {
  const c = chat.context.value;
  if (!c || !c.window) return null;
  const ratio = Math.min(1, c.used / c.window);
  const label = `${c.estimated ? "~" : ""}${short(c.used)} of ${c.about ? "about " : ""}${short(c.window)} tokens`;
  const why = [
    `The last request used ${c.used.toLocaleString()} tokens${c.estimated ? " (estimated)" : ""}`,
    `of the ${c.window.toLocaleString()} the model holds${c.about ? " (a cloud model's usual size)" : ""}.`,
    `Past ${Math.round(AUTO_COMPACT * 100)}% the older messages are summarised to make room.`,
    c.compactions ? `Summarised ${c.compactions === 1 ? "once" : `${c.compactions} times`} so far.` : "",
  ].filter(Boolean).join(" ");
  return { ratio, label, why, high: ratio >= AUTO_COMPACT, offer: ratio >= OFFER_COMPACT };
});

async function compact(): Promise<void> {
  const err = await chat.compact();
  chat.error.value = err ? `Couldn't summarise: ${err}` : "";
}

const templateStore = useTemplateStore();

/** What the library holds, for starters that fit it. */
const starterLibrary = computed<StarterLibrary>(() => {
  const modules: Record<string, number> = {};
  const perCategory = new Map<string, number>();
  for (const m of moduleStore.catalog) {
    modules[m.type] = (modules[m.type] ?? 0) + 1;
    if (m.category_id) perCategory.set(m.category_id, (perCategory.get(m.category_id) ?? 0) + 1);
  }
  let top = "";
  let most = 0;
  for (const [id, n] of perCategory) if (n > most) { most = n; top = id; }
  const topCategory = categories.items.find((c) => c.id === top)?.name;
  return {
    modules,
    bundles: bundleStore.catalog.length,
    templates: templateStore.catalog.length,
    categories: categories.items.length,
    ...(topCategory ? { topCategory } : {}),
  };
});

/** Pages whose starters are about the page itself; on the others the start
 *  page's own subjects say it better. */
const suggestions = computed(() => (route.name === "dashboard" ? [] : starterQuestions(
  { name: String(route.name ?? ""), hasId: typeof route.params.id === "string" && !!route.params.id,
    docTitle: typeof route.params.page === "string" ? findPage(route.params.page)?.title : undefined },
  starterLibrary.value,
)));

function page(): AiChatPage {
  const id = route.params.id;
  const out: AiChatPage = { route: String(route.name ?? route.path) };
  if (typeof id === "string" && id) out.id = id;
  const doc = route.params.page;
  if (route.name === "documentation-page" && typeof doc === "string" && doc) out.doc = doc;
  if (route.name === "settings") {
    out.section = (typeof route.params.section === "string" && route.params.section) || "general";
    out.note = `Settings › ${out.section}`;
  }
  const note = currentPageNote();
  if (note) out.note = note;
  const ed = editorForPage(out.id);
  if (ed) out.editor = ed;
  return out;
}

function send(): void {
  showList.value = false;
  void chat.send(page());
}

chat.attach({
  page,
  hasRoute: (name) => router.hasRoute(name),
  navigate: async (to) => {
    const failure = await router.push(to);
    return !isNavigationFailure(failure);
  },
});
onBeforeUnmount(() => chat.attach(null));
watch(() => route.fullPath, () => { clearPointer(); full.value = false; });
// The assistant points at something on the page: show the page.
watch(pointers, (list) => { if (list.length) full.value = false; });
watch(() => ui.sidebarCollapsed, measure);
onMounted(() => { measure(); window.addEventListener("resize", measure); });
onBeforeUnmount(() => { window.removeEventListener("resize", measure); full.value = false; });

function searches(entry: ChatAssistantEntry): AllowCall[] {
  return (entry.result.pending ?? []).filter(needsAllow);
}

const ANSWERED: Record<SearchApproval, string> = {
  once: "Allowed",
  chat: "Allowed for this chat",
  deny: "Declined",
};

// A page asked a question (`chat.ask`): send it once the drawer is here.
watch(chat.queued, (text) => {
  if (!text) return;
  chat.queued.value = "";
  if (chat.input.value.trim() === text.trim()) send();
}, { immediate: true });

function suggest(text: string): void {
  chat.input.value = text;
  box.value?.focus();
}

function onKeydown(ev: KeyboardEvent): void {
  if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) {
    ev.preventDefault();
    send();
  } else if (ev.key === "Escape" && chat.editing.value) {
    chat.cancelEdit();
  } else if (ev.key === "Escape") {
    ev.stopPropagation();
    leave();
  }
}

/** The model that wrote reply `i`, shown on the first reply and whenever
 *  the model changed since the reply before. */
const FORMAT_LABEL = { native: "native tool calls", json: "JSON steps" } as const;

/** Who answered and how it calls tools, on the first reply and whenever
 *  either changes. */
function byLine(i: number): string {
  const entries = chat.entries.value;
  const here = entries[i];
  if (here?.role !== "assistant" || !here.result.model) return "";
  const said = (e: typeof here): string =>
    e.result.format ? `${e.result.model} · ${FORMAT_LABEL[e.result.format]}` : e.result.model;
  for (let j = i - 1; j >= 0; j--) {
    const e = entries[j];
    if (e?.role === "assistant" && e.result.model) return said(e) === said(here) ? "" : said(here);
  }
  return said(here);
}

/** Calls the model wrote out as text instead of calling (the server ran
 *  them anyway): a sign it handles native tools poorly. */
function rescued(i: number): number {
  const e = chat.entries.value[i];
  return e?.role === "assistant" ? e.result.tool_use?.salvaged ?? 0 : 0;
}

/* ── The plan card: an answer's change cards as one card of steps (`utils/card-groups.ts`) ── */

const groupCache = new WeakMap<object, Map<string, CardGroup>>();

function groupFor(entry: ChatAssistantEntry, p: AiChatProposal): CardGroup | undefined {
  let by = groupCache.get(entry.result);
  if (!by) {
    by = groupOf(cardGroups(entry.result.proposals));
    groupCache.set(entry.result, by);
  }
  return by.get(p.pid);
}

/** The group card goes where its first card would be. */
function groupStart(entry: ChatAssistantEntry, p: AiChatProposal): boolean {
  return groupFor(entry, p)?.pids[0] === p.pid;
}

/** The grouped card opened in its row, as "answer:pid" (one per answer). */
const openInGroup = ref(new Set<string>());

function openIn(i: number): Set<string> {
  const head = `${i}:`;
  return new Set([...openInGroup.value].filter((k) => k.startsWith(head)).map((k) => k.slice(head.length)));
}

function toggleIn(i: number, pid: string): void {
  const k = `${i}:${pid}`;
  const was = openInGroup.value.has(k);
  const next = new Set([...openInGroup.value].filter((x) => !x.startsWith(`${i}:`)));
  if (!was) next.add(k);
  openInGroup.value = next;
}

/** This drawer's own prefix, so two drawers never share a row id. */
const uid = nextDrawerId();

/** Where a grouped card's body goes inside its row (`AiCardGroup`). */
function bodyId(i: number, pid: string): string {
  return `wp-ai-group-${uid}-${i}-${pid.replace(/[^\w-]/g, "_")}`;
}

function key(i: number, p: AiChatProposal): string {
  return `${i}:${p.pid}`;
}

function preview(i: number, p: AiChatProposal): string[] {
  return expanded.value.has(key(i, p)) ? p.preview : p.preview.slice(0, PREVIEW_LINES);
}

/* ── Cards: meta, pickable options, Open in editor ── */

const categories = useCategoryStore();

function categoryLabel(p: AiChatProposal): string {
  const m = cardMeta(p);
  if (!m) return "";
  if (m.newCategory) return `${m.newCategory} (new)`;
  return m.categoryId ? categories.items.find((c) => c.id === m.categoryId)?.name ?? m.categoryId : "";
}

/** Categories by id, for the chips a change card draws. */
const viewContext = useCardViewContext();

/** What a card draws in its editor's own way (`composables/card-views`). */
function views(p: AiChatProposal): CardView[] {
  return cardViews(p, viewContext);
}

/** Options an add-options card leaves as they are. */
function untouched(p: AiChatProposal): number {
  const op = p.op;
  if (op.op !== "update") return 0;
  const before = (op.before?.payload as { options?: unknown[] } | undefined)?.options;
  return Array.isArray(before) ? before.length : 0;
}

function isSkipped(entry: ChatAssistantEntry, p: AiChatProposal, id: string): boolean {
  return !!entry.skip?.[p.pid]?.includes(id);
}

/** How many of a card's ticks (new options, or pickable items) are on. */
function keptCount(entry: ChatAssistantEntry, p: AiChatProposal): number {
  return (cardTicks(p) ?? []).filter((id) => !isSkipped(entry, p, id)).length;
}

function shownOptions(i: number, p: AiChatProposal): CardOption[] {
  const opts = cardOptions(p) ?? [];
  return expanded.value.has(key(i, p)) ? opts : opts.slice(0, PREVIEW_LINES);
}

/** The steps of a card that holds several changes to one item, or null. */
function cardSteps(p: AiChatProposal): AiChatCardPart[] | null {
  const parts = p.parts ?? [];
  return p.op.op !== "create" && !cardOptions(p) && parts.length > 1 ? parts : null;
}

function stepLines(i: number, p: AiChatProposal, part: AiChatCardPart): string[] {
  return expanded.value.has(key(i, p)) ? part.preview : part.preview.slice(0, PREVIEW_LINES);
}

/** Preview lines the structured parts above don't already show. */
function otherLines(i: number, p: AiChatProposal): string[] {
  const opts = cardOptions(p);
  return opts ? otherPreview(p, opts) : preview(i, p);
}

function canOpenInEditor(p: AiChatProposal): boolean {
  const op = p.op;
  if (op.op === "create") return !!draftRoute(p);
  return op.op === "update" && op.kind === "module" && op.basis !== "editor" && !!cardOptions(p);
}

function applyLabel(entry: ChatAssistantEntry, p: AiChatProposal): string {
  const ticks = cardTicks(p);
  if (!ticks) return "Apply";
  const kept = keptCount(entry, p);
  return kept === ticks.length ? "Apply" : `Apply ${kept}`;
}

/** Tags a card shows before "+N" (the magnifier shows them all). */
const TAGS_SHOWN = 10;

/** A card the user folded, or one that is done with (applied, dismissed,
 *  replaced) and not unfolded: only its title line and buttons show. */
function cardFolded(entry: { status: Record<string, string | undefined> }, i: number, p: AiChatProposal): boolean {
  const done = ["applied", "dismissed", "replaced"].includes(entry.status[p.pid] ?? "");
  return done !== expanded.value.has(`${key(i, p)}:fold`);
}

function toggle(i: number, p: AiChatProposal, part = ""): void {
  const k = part ? `${key(i, p)}:${part}` : key(i, p);
  const next = new Set(expanded.value);
  if (next.has(k)) next.delete(k);
  else next.add(k);
  expanded.value = next;
}

/** The docs pages an answer was written from, unless its words link them. */
function docsUsed(entry: ChatAssistantEntry): string {
  return docsSources(entry.result.steps, entry.result.message);
}

/** Where a proposal's Open button goes: the item's editor (once there is
 *  an item), a docs page or a manager page. */
function target(entry: ChatAssistantEntry, p: AiChatProposal): RouteLocationRaw | null {
  const op = p.op;
  if (op.op === "create") {
    const id = entry.created[p.pid];
    const name = EDIT_ROUTES[op.kind === "module" ? op.body.type : op.kind];
    return id && name ? { name, params: { id } } : null;
  }
  if (op.op === "open" && op.kind === "doc") {
    return { name: "documentation-page", params: { page: op.id } };
  }
  if (op.op === "open" && op.kind === "pack") return { name: "pack-builder" };
  if (op.op === "open" && op.kind === "page") {
    return op.id === "settings"
      ? { name: "settings", params: { section: op.section ?? "" } }
      : { name: op.id };
  }
  if (op.op !== "update" && op.op !== "open") return null;
  const name = EDIT_ROUTES[op.type];
  return name ? { name, params: { id: op.id } } : null;
}

function openItem(entry: ChatAssistantEntry, p: AiChatProposal): void {
  const op = p.op;
  if (op.op === "open" && op.kind === "pack") {
    openPack(op.description, op.settings);
    return;
  }
  const t = target(entry, p);
  if (t) void router.push(t);
}

/** Put the description (and the chat's recommended settings) in the Pack
 *  builder's Describe step, without planning: the user adds reference
 *  images and checks the settings first (Dumi 2026-10-26: Plan it started
 *  the plan at once). A plan already there is kept: the text goes into its
 *  box for the user to send. */
function openPack(description: string, settings?: Partial<AiPackSettings>): void {
  const pb = usePackBuilder();
  const fresh = pb.phase.value === "plan" && !pb.plan.value && !pb.convo.loading.value;
  pb.convo.instruction.value = description;
  if (fresh) pb.suggested.value = settings && Object.keys(settings).length ? { ...settings } : null;
  void router.push({ name: "pack-builder" });
}

const DROPPED_ASKS = {
  prompt: ["Split it into wildcards", "Which of my items cover it already?"],
  run: ["Why did it come out this way?", "Fix what the warnings are about"],
  list: ["Make a wildcard from this list", "Add these to one of my wildcards", "Which of these do I have already?"],
} as const;

const DROPPED_ICON = { prompt: "pi-align-left", list: "pi-list", run: "pi-play" } as const;
function droppedTitle(d: DroppedText): string {
  if (d.kind === "run") return d.name.charAt(0).toUpperCase() + d.name.slice(1);
  return `${d.kind === "prompt" ? "Prompt" : plural(lineCount(d), "line")} from ${d.name}`;
}

/** The Pack builder's own "Start from a prompt you like", filled in. A plan
 *  already there is kept: the prompt goes into its box as a change. */
function packFromDropped(): void {
  const d = chat.dropped.value;
  if (!d) return;
  const pb = usePackBuilder();
  if (pb.phase.value === "plan" && !pb.plan.value && !pb.convo.loading.value) {
    pb.sample.value = d.text;
    if (!pb.convo.instruction.value.trim()) pb.convo.instruction.value = "A pack that makes more prompts like the one below.";
  } else pb.convo.instruction.value = `Add what the pack needs to make prompts like this one:\n${d.text}`;
  chat.dropped.value = null;
  // Its picture came along only for the prompt.
  chat.attachments.value = chat.attachments.value.filter((a) => a.name !== d.name);
  void router.push({ name: "pack-builder" });
}

/** A new chat from answer `i` on; this one stays in Chats. */
async function branch(i: number): Promise<void> {
  const problem = await chat.branch(i);
  if (problem) {
    chat.error.value = `Couldn't start a new chat from here: ${problem}`;
    return;
  }
  scrollDown(true);
  // After the note's own reset, which runs when the entries change.
  await nextTick();
  modelNote.value = "This is a new chat that starts from that answer. The old one is still in Chats.";
  box.value?.focus();
}

function openLabel(p: AiChatProposal): string {
  const op = p.op;
  if (op.op !== "open") return "Open";
  return op.kind === "doc" ? "Open the docs" : op.kind === "page" ? "Go there"
    : op.kind === "pack" ? "Open in Pack builder" : "Open";
}

function toEditor(p: AiChatProposal): boolean {
  return p.op.op === "update" && p.op.basis === "editor";
}

/** Your own message is drawn as text unless it names an item or holds `code`. */
const USER_MARKUP = /\[\[|`[^`\n]+`|```/;

/** Whether the view sits at the bottom: text typing out only follows it
 *  down from there, so scrolling up to read stays put. */
const STICK_PX = 48;
const stuck = ref(true);
function onScroll(): void {
  const el = scroller.value;
  if (el) stuck.value = el.scrollHeight - el.scrollTop - el.clientHeight <= STICK_PX;
}
function scrollDown(force = false): void {
  if (!force && !stuck.value) return;
  void nextTick(() => {
    const el = scroller.value;
    if (el) el.scrollTop = el.scrollHeight;
    stuck.value = true;
  });
}

// A new message (yours or the answer) goes to the bottom; what streams in
// follows only while you are there.
watch(() => chat.entries.value.length, () => scrollDown(true));
watch(() => chat.loading.value, () => scrollDown());

/** The kit Drawer asks to close on Escape (from anywhere on the page, as
 *  before). Esc with the card preview open closes only the preview, and a
 *  chat that is still answering stays open. */
function onDrawerOpen(open: boolean): void {
  if (open || zoom.value || zoomTest.value || reviewing.value) return;
  if (chat.open.value && !chat.loading.value) leave();
}
/** Escape goes back a step: from the full page to the side, then closed. */
function leave(): void {
  if (isFull.value) full.value = false;
  else chat.open.value = false;
}
/** The chat draws its own header, so the Drawer has no title to name its
 *  dialog from: name it here. */
const root = ref<HTMLElement | null>(null);
onMounted(() => {
  root.value?.closest(".wp-drawer")?.setAttribute("aria-label", "AI assistant");
  void chat.checkVision();
  scrollDown(true);
  void nextTick(() => box.value?.focus());
});
</script>

<template>
  <Drawer
    :open="true"
    :modal="false"
    width="var(--wp-ai-chat-drawer-w, var(--wp-ai-chat-w, 440px))"
    @update:open="onDrawerOpen"
  >
    <!-- The drawer is a drop target for images; the composer's image button is the keyboard way in. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div
      ref="root"
      class="wp-ai-chat"
      data-test="ai-chat"
      :data-resizing="size.dragging.value || undefined"
      :data-full="isFull || undefined"
      :data-rail="ui.sidebarCollapsed || undefined"
      :data-side="[sideChats ? 'chats' : '', sideChanges ? 'changes' : ''].join(' ').trim() || undefined"
      @dragover="onDragOver"
      @dragleave="onDragLeave"
      @drop="onDrop"
    >
      <div v-if="dropping" class="wp-ai-chat__drop" data-test="ai-chat-drop">
        <i class="pi pi-image" aria-hidden="true" />
        {{ chat.vision.value === false ? "Drop a PNG to read its prompt, or a .txt list" : "Drop images or a .txt list to attach them" }}
      </div>
      <AiPointer />
      <aside v-if="sideChats" class="wp-ai-chat__chats" aria-label="Chats" data-test="ai-chat-side-chats">
        <div class="wp-ai-chat__chats-head">
          <h3>Chats</h3>
          <Button variant="secondary" size="sm" icon="pi-plus" :disabled="!chat.started.value" data-test="ai-chat-side-new" @click="newChat">New</Button>
        </div>
        <AiChatList :current="chat.chatId.value" :live="liveCounts" :stamp="`${chat.chatId.value}:${chat.entries.value.length}:${chat.loading.value}`" @pick="pickChat" @deleted="onDeleted" />
      </aside>
      <AiChanges v-if="sideChanges" ref="panel" class="wp-ai-chat__changes" :cards="changes" @review="(pid) => (reviewing = { pid })" />
      <div
        v-if="!isFull"
        class="wp-ai-chat__grip"
        role="separator"
        tabindex="0"
        aria-orientation="vertical"
        aria-label="Resize the assistant"
        aria-controls="wp-ai-chat-body"
        :aria-valuenow="size.width.value"
        :aria-valuemin="size.min"
        :aria-valuemax="size.max.value"
        title="Drag to resize, double-click to reset"
        data-test="ai-chat-grip"
        @pointerdown="size.startDrag"
        @keydown="size.onKey"
        @dblclick="size.reset"
      />
      <header class="wp-ai-chat__head">
        <span class="wp-ai-chat__title"><i class="pi pi-microchip-ai" aria-hidden="true" /> Assistant</span>
        <span class="wp-ai-chat__spacer" />
        <Button
          v-if="!sideChats"
          variant="ghost"
          size="sm"
          icon="pi-comments"
          :aria-pressed="showList"
          :disabled="chat.loading.value"
          data-test="ai-chat-list"
          title="Your saved chats"
          @click="showList = !showList"
        ><span class="wp-ai-chat__btn-label">Chats</span></Button>
        <Button
          v-if="!sideChats"
          variant="ghost"
          size="sm"
          icon="pi-plus"
          :disabled="!chat.started.value && !chat.loading.value && !showList"
          data-test="ai-chat-new"
          title="Start a new chat"
          @click="newChat"
        ><span class="wp-ai-chat__btn-label">New chat</span></Button>
        <Button
          v-if="canFull"
          variant="ghost"
          size="sm"
          :icon="isFull ? 'pi-window-minimize' : 'pi-window-maximize'"
          :aria-label="isFull ? 'Back to the side' : 'Full page'"
          :hint="isFull ? 'Back to the side of the page' : 'Use the whole page: chats, conversation and changes side by side'"
          data-test="ai-chat-full"
          @click="full = !isFull"
        />
        <Button
          variant="ghost" icon="times"
          class="wp-ai-chat__close"
          aria-label="Close the assistant"
          data-test="ai-chat-close"
          @click="chat.open.value = false"
        />
      </header>
      <Banner v-if="modelNote" tone="info" size="sm" class="wp-ai-chat__model-note" data-test="ai-chat-model-note">{{ modelNote }}</Banner>

      <div v-if="listOpen" class="wp-ai-chat__body" data-test="ai-chat-list-view">
        <AiChatList :current="chat.chatId.value" @pick="pickChat" @deleted="onDeleted" />
      </div>
      <div v-show="!listOpen" id="wp-ai-chat-body" ref="scroller" class="wp-ai-chat__body" data-test="ai-chat-body" @scroll.passive="onScroll">
        <AiStart
          v-if="!chat.started.value"
          :library="starterLibrary"
          :starters="suggestions"
          @suggest="suggest"
          @ask="chat.ask"
          @pick="pickUp"
        />

        <template v-for="(entry, i) in chat.entries.value" :key="i">
          <div v-if="entry.role === 'user'" :class="['wp-ai-chat__mine', { 'wp-enter-grow': chat.loading.value && i === chat.entries.value.length - 1 }]" data-test="ai-chat-user" :data-reacted="chat.reactionAt(i) ? 'true' : undefined" :data-last="i === lastUserAt || undefined">
            <div class="wp-ai-chat__user">
              <ImageGrid
                v-if="entry.images?.length"
                class="wp-ai-chat__pics"
                :images="entry.images.map((src, j) => ({ id: `${i}:${j}`, src, alt: `Your image ${j + 1}` }))"
                :min-size="96"
                gap="sm"
                :style="{ width: `${entry.images.length * 104}px` }"
                aria-label="Your images"
                data-test="ai-chat-user-image"
              />
              <template v-for="(part, k) in [splitDropped(entry.text)]" :key="k">
                <AiMessage
                  v-if="part.message && USER_MARKUP.test(part.message)"
                  class="wp-ai-chat__user-text"
                  :text="part.message"
                  :refs="mentionRefs(part.message, libraryItems)"
                />
                <template v-else-if="part.message">{{ part.message }}</template>
                <Disclosure v-if="part.dropped" lazy size="sm" class="wp-ai-chat__went" :label="droppedTitle(part.dropped)" :trigger-attrs="{ 'data-test': 'ai-chat-went' }">
                  <pre>{{ part.dropped.text }}</pre>
                  <template v-if="part.dropped.negative"><b>Negative</b><pre>{{ part.dropped.negative }}</pre></template>
                </Disclosure>
              </template>
              <span
                v-if="chat.reactionAt(i)"
                :key="chat.reactionAt(i)"
                class="wp-ai-chat__reaction wp-enter-pop"
                role="img"
                :aria-label="entry.reaction ? `Reacted ${entry.reaction}` : 'Working on it'"
                :title="entry.aside ? 'Reacted instead of answering' : entry.reaction ? 'Reacted to your message' : 'Working on it'"
                data-test="ai-chat-reaction"
              >{{ chat.reactionAt(i) }}</span>
            </div>
            <div class="wp-ai-chat__mine-tools">
              <Button
                v-if="i === lastUserAt && !chat.loading.value && !chat.editBlocked()"
                variant="ghost"
                size="sm"
                icon="pi-pencil"
                aria-label="Edit message"
                hint="Edit and send again"
                data-test="ai-chat-edit"
                @click="chat.editLast(); box?.focus()"
              />
              <Button
                v-if="entry.text"
                variant="ghost"
                size="sm"
                icon="pi-bookmark"
                aria-label="Save this request"
                hint="Save it to use again with /"
                data-test="ai-chat-save-request"
                @click="saved.editing.value = { text: splitDropped(entry.text).message }"
              />
            </div>
          </div>
          <div v-else-if="!quiet(entry)" class="wp-ai-chat__reply" data-test="ai-chat-reply">
            <p v-if="byLine(i)" class="wp-ai-chat__by" data-test="ai-chat-by" :title="`Answered by ${byLine(i)}`">
              <i class="pi pi-microchip-ai" aria-hidden="true" /> {{ byLine(i) }}
            </p>
            <p
              v-if="rescued(i)"
              class="wp-ai-chat__by"
              data-tone="warn"
              data-test="ai-chat-rescued"
              title="The model wrote these calls as text instead of calling its tools. They ran anyway; if it keeps happening, set Settings › AI assistant › Tool format to JSON steps."
            >
              <i class="pi pi-exclamation-triangle" aria-hidden="true" /> {{ rescued(i) }} tool call{{ rescued(i) === 1 ? "" : "s" }} written as text
            </p>
            <AiActivity
              v-if="entry.result.steps.length"
              :steps="entry.result.steps"
              :said="entry.result.message"
              :refs="entry.result.refs"
              :elapsed-ms="entry.result.elapsed_ms"
              data-test="ai-chat-steps"
            />
            <AiTestCard
              v-for="(card, j) in testCards(entry.result.steps)"
              :key="`t${j}`"
              :card="card"
              @open="openTest(card)"
              @zoom="zoomTest = card"
            />
            <AiSavedTestsCard
              v-for="(card, j) in savedTests(entry.result.steps)"
              :key="`s${j}`"
              :card="card"
              @open="openSaved"
            />
            <AiWorkflowCard v-for="(card, j) in workflows(entry.result.steps)" :key="`w${j}`" :card="card" />
            <AiCommunityCard
              v-for="(card, j) in communityCards(entry.result.steps)"
              :key="`c${j}`"
              :card="card"
              @open="(slug) => router.push(`/community/p/${slug}`)"
            />
            <Banner v-if="testError" tone="warn" size="sm">{{ testError }}</Banner>
            <AiMessage :text="entry.result.message" :refs="entry.result.refs" answer />
            <AiPublishCard
              v-for="card in publishTexts(entry.result.steps)"
              :key="`p${card.id}`"
              :card="card"
              :busy="publishing === card.id"
              @open="openForm(card)"
            />
            <div v-if="docsUsed(entry)" class="wp-ai-chat__docs" data-test="ai-chat-docs">
              <span>From the docs</span>
              <AiMessage :text="docsUsed(entry)" />
            </div>
            <Banner v-if="entry.result.stopped" tone="warn" size="sm" class="wp-ai-chat__stopped" data-test="ai-chat-stopped">
              Stopped: the model was repeating itself.
              <template v-if="canRetry && i === chat.entries.value.length - 1" #actions>
                <Button
                  size="sm"
                  icon="pi-refresh"
                  :disabled="!!chat.retryBlocked()"
                  :title="chat.retryBlocked() || undefined"
                  data-test="ai-chat-stopped-retry"
                  @click="retry"
                >Try again</Button>
              </template>
            </Banner>
            <p v-if="goneNames(entry).length" class="wp-ai-chat__note" data-test="ai-chat-gone">
              <i class="pi pi-info-circle" aria-hidden="true" />
              {{ goneNames(entry).join(", ") }} {{ goneNames(entry).length === 1 ? "was" : "were" }} deleted after this answer, so what it says about {{ goneNames(entry).length === 1 ? "it" : "them" }} no longer holds. Your next message tells the assistant.
            </p>
            <AiAsk
              v-for="c in chat.askCalls(entry)"
              :key="c.id"
              :questions="c.args.questions"
              :answered="entry.answered?.[c.id]"
              :disabled="chat.loading.value"
              @answer="(a) => chat.answerAsk(c.id, a)"
            />
            <article
              v-for="c in searches(entry)"
              :key="c.id"
              class="wp-ai-chat__card wp-ai-chat__search"
              data-test="ai-chat-search"
            >
              <div class="wp-ai-chat__card-head">
                <span class="wp-ai-chat__card-title"><i :class="['pi', webCallCard(c).icon]" aria-hidden="true" /> {{ webCallCard(c).title }}</span>
                <span class="wp-ai-chat__card-summary">{{ webCallCard(c).summary }}</span>
              </div>
              <p class="wp-ai-chat__query" data-test="ai-chat-search-query">{{ webCallCard(c).text }}</p>
              <div class="wp-ai-chat__actions">
                <template v-if="chat.asking.value.has(c.id)">
                  <Button variant="ghost" size="sm" data-test="ai-chat-search-deny" @click="chat.answerSearch(c.id, 'deny')">Deny</Button>
                  <Button variant="secondary" size="sm" data-test="ai-chat-search-chat" @click="chat.answerSearch(c.id, 'chat')">Allow for this chat</Button>
                  <Button variant="primary" size="sm" icon="pi-check" data-test="ai-chat-search-once" @click="chat.answerSearch(c.id, 'once')">Allow once</Button>
                </template>
                <span v-else-if="entry.approved?.[c.id]" :class="entry.approved[c.id] === 'deny' ? 'wp-ai-chat__dismissed' : 'wp-ai-chat__done'">{{ ANSWERED[entry.approved[c.id]] }}</span>
                <span v-else class="wp-ai-chat__dismissed">Not answered</span>
              </div>
            </article>

            <ListRow
              v-if="sideChanges && lineOf(entry)"
              class="wp-ai-chat__line"
              icon="pi-clone"
              data-test="ai-chat-changes-line"
              @click="panel?.reveal(lineOf(entry)?.pid ?? '')"
            >
              <strong>{{ lineOf(entry)?.title }}</strong> <span>{{ lineOf(entry)?.names }}</span>
              <template #end><span class="wp-ai-chat__line-end">shown on the right <i class="pi pi-arrow-right" aria-hidden="true" /></span></template>
            </ListRow>
            <template v-for="p in entry.result.proposals.filter((x) => !onSide(x))" :key="p.pid">
            <AiCardGroup
              v-if="groupStart(entry, p)"
              :entry="entry"
              :group="groupFor(entry, p)!"
              :proposals="entry.result.proposals"
              :open="openIn(i)"
              :status="{ ...entry.status }"
              :skip="{ ...entry.skip }"
              :body-id="(pid) => bodyId(i, pid)"
              @toggle="(pid) => toggleIn(i, pid)"
              @review="reviewing = { i }"
            />
            <Teleport defer :to="`#${bodyId(i, p.pid)}`" :disabled="!groupFor(entry, p)">
            <article
              v-if="!groupFor(entry, p) || openIn(i).has(p.pid)"
              class="wp-ai-chat__card"
              :data-in-group="groupFor(entry, p) ? 'true' : undefined"
              :data-status="entry.status[p.pid] ?? 'pending'"
              :data-kind="p.op.op === 'delete' ? 'delete' : undefined"
              :data-pid="p.pid"
              data-test="ai-chat-proposal"
            >
              <div class="wp-ai-chat__card-head">
                <template v-if="!groupFor(entry, p)">
                  <span class="wp-ai-chat__card-title">{{ p.title }}</span>
                  <span class="wp-ai-chat__card-summary">{{ p.summary }}</span>
                </template>
                <Button
                  variant="ghost"
                  size="sm"
                  icon="pi-search-plus"
                  class="wp-ai-chat__zoom"
                  aria-label="Show the whole card"
                  data-test="ai-chat-zoom"
                  @click="openZoom(i, entry, p)"
                />
                <Button
                  v-if="!groupFor(entry, p)"
                  variant="ghost"
                  size="sm"
                  class="wp-ai-chat__fold"
                  :icon="cardFolded(entry, i, p) ? 'pi-chevron-down' : 'pi-chevron-up'"
                  :aria-label="cardFolded(entry, i, p) ? 'Show the card' : 'Fold the card'"
                  :aria-expanded="!cardFolded(entry, i, p)"
                  data-test="ai-chat-fold"
                  @click="toggle(i, p, 'fold')"
                />
              </div>
              <template v-if="groupFor(entry, p) || !cardFolded(entry, i, p)">
              <dl v-if="cardMeta(p)" class="wp-ai-chat__meta" data-test="ai-chat-card-meta">
                <template v-if="cardMeta(p)!.variable">
                  <dt>Variable</dt><dd><code>${{ cardMeta(p)!.variable }}</code></dd>
                </template>
                <dt>Description</dt>
                <dd :data-empty="!cardMeta(p)!.description || undefined" class="wp-ai-chat__clamp" :title="cardMeta(p)!.description || undefined" data-test="ai-chat-card-description">{{ cardMeta(p)!.description || "None" }}</dd>
                <dt>Tags</dt>
                <dd data-test="ai-chat-card-tags">
                  <span v-for="t in cardMeta(p)!.tags.slice(0, TAGS_SHOWN)" :key="t" class="wp-ai-chat__chip">#{{ t }}</span>
                  <span v-if="cardMeta(p)!.tags.length > TAGS_SHOWN" class="wp-ai-chat__chip" data-tone="more">+{{ cardMeta(p)!.tags.length - TAGS_SHOWN }}</span>
                  <span v-if="!cardMeta(p)!.tags.length" data-empty="true">None</span>
                </dd>
                <dt>Category</dt>
                <dd data-test="ai-chat-card-category" :data-empty="!categoryLabel(p) || undefined">{{ categoryLabel(p) || "None" }}</dd>
              </dl>
              <div v-if="cardOptions(p)" class="wp-ai-chat__opts" data-test="ai-chat-card-options">
                <div class="wp-ai-chat__opts-head">
                  <span>{{ keptCount(entry, p) }} of {{ cardOptions(p)!.length }} option{{ cardOptions(p)!.length === 1 ? "" : "s" }}{{ entry.status[p.pid] ? "" : " ticked" }}<template v-if="untouched(p)"> · {{ untouched(p) }} existing unchanged</template></span>
                  <Button
                    v-if="!entry.status[p.pid] && cardOptions(p)!.length > 1"
                    variant="link"
                    size="sm"
                    class="wp-ai-chat__link"
                    data-test="ai-chat-card-all"
                    @click="chat.setAllOptions(entry, p, keptCount(entry, p) < cardOptions(p)!.length)"
                  >{{ keptCount(entry, p) < cardOptions(p)!.length ? "Tick all" : "Untick all" }}</Button>
                </div>
                <ul>
                  <li v-for="o in shownOptions(i, p)" :key="o.id" :data-off="isSkipped(entry, p, o.id) || undefined">
                    <label>
                      <Checkbox :model-value="!isSkipped(entry, p, o.id)" :disabled="!!entry.status[p.pid]" :aria-label="`Keep ${o.empty ? 'the empty option' : o.text}`" data-test="ai-chat-card-option" @update:model-value="chat.toggleOption(entry, p, o.id)" />
                      <span class="wp-ai-chat__opt-text wp-ai-chat__clamp" :title="o.empty ? undefined : o.text"><template v-if="o.empty">∅ nothing</template><AiSyntax v-else :text="o.text" /></span>
                      <span v-if="o.weight !== 1" class="wp-ai-chat__opt-weight">×{{ o.weight }}</span>
                      <span v-if="o.fallback" class="wp-ai-chat__chip" data-tone="accent">fallback</span>
                      <span v-for="t in o.tags" :key="t" class="wp-ai-chat__chip">#{{ t }}</span>
                      <span v-if="o.negative" class="wp-ai-chat__opt-neg wp-ai-chat__clamp" :title="`Negative: ${o.negative}`">− <AiSyntax :text="o.negative" /></span>
                    </label>
                  </li>
                </ul>
                <Button
                  v-if="cardOptions(p)!.length > PREVIEW_LINES"
                  variant="link"
                  size="sm"
                  class="wp-ai-chat__more"
                  data-test="ai-chat-more"
                  @click="toggle(i, p)"
                >{{ expanded.has(key(i, p)) ? "Show less" : `Show all ${cardOptions(p)!.length}` }}</Button>
              </div>
              <template v-if="views(p).length">
                <p v-if="(p.parts?.length ?? 0) > 1" class="wp-ai-chat__card-parts" data-test="ai-chat-card-parts">{{ p.parts!.length }} changes in one: {{ p.parts!.map((part) => part.title).join(" · ") }}</p>
                <AiCardView
                  v-for="(v, j) in views(p)"
                  :key="j"
                  :view="v"
                  :skip="cardTicks(p) && !cardOptions(p) ? entry.skip?.[p.pid] ?? [] : undefined"
                  :locked="!!entry.status[p.pid]"
                  @toggle="(id) => chat.toggleOption(entry, p, id)"
                />
              </template>
              <ol v-else-if="cardSteps(p)" class="wp-ai-chat__card-steps" data-test="ai-chat-card-steps">
                <li v-for="(part, j) in cardSteps(p)" :key="j">
                  <span class="wp-ai-chat__step-title">{{ part.title }}</span>
                  <ul class="wp-ai-chat__preview">
                    <li v-for="(line, k) in stepLines(i, p, part)" :key="k"><AiSyntax :text="line" /></li>
                  </ul>
                </li>
              </ol>
              <ul v-else-if="otherLines(i, p).length" class="wp-ai-chat__preview">
                <li v-for="(line, j) in otherLines(i, p)" :key="j"><AiSyntax :text="line" /></li>
              </ul>
              <Button
                v-if="!cardOptions(p) && !views(p).length && p.preview.length > PREVIEW_LINES"
                variant="link"
                size="sm"
                class="wp-ai-chat__more"
                data-test="ai-chat-more"
                @click="toggle(i, p)"
              >{{ expanded.has(key(i, p)) ? "Show less" : `Show all ${p.preview.length}` }}</Button>
              <p v-if="p.replaces" class="wp-ai-chat__note" data-test="ai-chat-replaces"><i class="pi pi-info-circle" aria-hidden="true" /> Replaces the earlier card, which wasn't applied</p>
              <AiCardWarnings :entry="entry" :proposal="p" />
              </template>
              <Banner v-if="entry.errors[p.pid]" tone="danger" size="sm" class="wp-ai-chat__error">{{ entry.errors[p.pid] }}</Banner>
              <div class="wp-ai-chat__actions">
                <template v-if="p.op.op === 'open'">
                  <Button size="sm" icon="pi-arrow-up-right" data-test="ai-chat-open" @click="openItem(entry, p)">{{ openLabel(p) }}</Button>
                </template>
                <template v-else-if="entry.status[p.pid] === 'applied'">
                  <span class="wp-ai-chat__done" :data-test="entry.auto?.[p.pid] ? 'ai-chat-auto-applied' : undefined"><i class="pi pi-check" aria-hidden="true" /> {{ p.op.op === "delete" ? "Deleted" : entry.auto?.[p.pid] ? "Applied automatically" : "Applied" }}</span>
                  <Button variant="ghost" size="sm" data-test="ai-chat-undo" @click="chat.undo(entry, p)">Undo</Button>
                  <Button v-if="target(entry, p)" variant="ghost" size="sm" icon="pi-arrow-up-right" data-test="ai-chat-open" @click="openItem(entry, p)">Open</Button>
                </template>
                <template v-else-if="entry.status[p.pid] === 'editor'">
                  <span class="wp-ai-chat__done" data-test="ai-chat-in-editor"><i class="pi pi-check" aria-hidden="true" /> {{ entry.auto?.[p.pid] ? "Put in the editor automatically." : "In the editor." }} Save there to keep it.</span>
                  <Button variant="ghost" size="sm" data-test="ai-chat-undo" @click="chat.undo(entry, p)">Undo</Button>
                </template>
                <template v-else-if="entry.status[p.pid] === 'dismissed'">
                  <span class="wp-ai-chat__dismissed">Dismissed</span>
                </template>
                <template v-else-if="entry.status[p.pid] === 'replaced'">
                  <span class="wp-ai-chat__dismissed" data-test="ai-chat-replaced">Replaced by a newer card below</span>
                </template>
                <template v-else-if="entry.status[p.pid] === 'opened'">
                  <span class="wp-ai-chat__done" data-test="ai-chat-opened"><i class="pi pi-check" aria-hidden="true" /> Opened in a new editor. Save there to keep it.</span>
                </template>
                <template v-else-if="p.op.op === 'delete' && confirming.has(key(i, p))">
                  <span class="wp-ai-chat__confirm" role="alert" data-test="ai-chat-delete-question">Delete {{ deleteCount(p) === 1 ? "it" : `these ${deleteCount(p)}` }}? Undo brings {{ deleteCount(p) === 1 ? "it" : "them" }} back.</span>
                  <Button variant="ghost" size="sm" data-test="ai-chat-delete-cancel" @click="setConfirm(i, p, false)">Cancel</Button>
                  <Button variant="danger" size="sm" icon="pi-trash" data-test="ai-chat-delete-confirm" @click="confirmDelete(i, entry, p)">Delete</Button>
                </template>
                <template v-else-if="p.op.op === 'delete'">
                  <span v-if="chat.blockedReason(entry, p)" class="wp-ai-chat__blocked">{{ chat.blockedReason(entry, p) }}</span>
                  <Button variant="ghost" size="sm" data-test="ai-chat-dismiss" @click="chat.dismiss(entry, p)">Dismiss</Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon="pi-trash"
                    :disabled="!!chat.blockedReason(entry, p)"
                    data-test="ai-chat-delete"
                    @click="setConfirm(i, p, true)"
                  >Delete…</Button>
                </template>
                <template v-else>
                  <span v-if="chat.blockedReason(entry, p)" class="wp-ai-chat__blocked">{{ chat.blockedReason(entry, p) }}</span>
                  <span v-else-if="toEditor(p)" class="wp-ai-chat__blocked">Goes into the open editor</span>
                  <Button variant="ghost" size="sm" data-test="ai-chat-dismiss" @click="chat.dismiss(entry, p)">Dismiss</Button>
                  <Button
                    v-if="canOpenInEditor(p)"
                    variant="secondary"
                    size="sm"
                    icon="pi-pencil"
                    :disabled="(p.op.op !== 'create' && !!chat.blockedReason(entry, p)) || (!!cardTicks(p) && keptCount(entry, p) === 0)"
                    :title="p.op.op === 'create' ? 'Open it in a new editor to check and change it before saving (links to cards not applied yet are kept)' : 'Put it into the item\'s editor, unsaved'"
                    data-test="ai-chat-open-editor"
                    @click="chat.openInEditor(entry, p)"
                  >Open in editor</Button>
                  <Button
                    v-if="chat.blockedReason(entry, p) && chat.chainOf(entry, p).length"
                    variant="primary"
                    size="sm"
                    icon="pi-check"
                    :title="`Applies ${chat.chainOf(entry, p).map((x) => x.p.title).join(', ')} first`"
                    data-test="ai-chat-apply-all"
                    @click="chat.applyAll(entry, p)"
                  >Apply all {{ chat.chainOf(entry, p).length + 1 }}</Button>
                  <Button
                    v-else
                    variant="primary"
                    size="sm"
                    icon="pi-check"
                    :disabled="!!chat.blockedReason(entry, p) || (!!cardTicks(p) && keptCount(entry, p) === 0)"
                    data-test="ai-chat-apply"
                    @click="chat.apply(entry, p)"
                  >{{ applyLabel(entry, p) }}</Button>
                </template>
              </div>
            </article>
            </Teleport>
            </template>

            <!-- Last, so an answer's cards are never cut off from it. -->
            <div
              v-if="entry.result.message.trim() || (canRetry && i === chat.entries.value.length - 1) || (!onlyPaused(entry.result) && (tookLabel(entry.result.elapsed_ms) || entry.result.at))"
              class="wp-ai-chat__msg-tools"
            >
              <Button
                v-if="entry.result.message.trim()"
                variant="ghost"
                size="sm"
                :icon="copied === i ? 'pi-check' : 'pi-copy'"
                :aria-label="copied === i ? 'Copied' : 'Copy this answer'"
                data-test="ai-chat-copy"
                @click="copyAnswer(i, entry.result.message, entry.result.refs)"
              />
              <Button
                v-if="canRetry && i === chat.entries.value.length - 1"
                variant="ghost"
                size="sm"
                icon="pi-refresh"
                :disabled="!!chat.retryBlocked()"
                aria-label="Try again"
                :title="chat.retryBlocked() || undefined"
                :hint="chat.retryBlocked() || 'Try again: ask the same message again for a new answer'"
                data-test="ai-chat-retry"
                @click="retry"
              />
              <template v-if="entry.result.at">
                <Button
                  variant="ghost"
                  size="sm"
                  icon="pi-thumbs-up"
                  :pressed="entry.rating === 'up'"
                  aria-label="Good answer"
                  hint="Good answer (kept with this chat)"
                  data-test="ai-chat-rate-up"
                  @click="chat.rate(i, 'up')"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon="pi-thumbs-down"
                  :pressed="entry.rating === 'down'"
                  aria-label="Bad answer"
                  hint="Bad answer (kept with this chat)"
                  data-test="ai-chat-rate-down"
                  @click="chat.rate(i, 'down')"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon="pi-directions"
                  :disabled="chat.loading.value"
                  aria-label="Start a new chat from here"
                  hint="Start a new chat from here; this one stays as it is"
                  data-test="ai-chat-branch"
                  @click="branch(i)"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  icon="pi-trash"
                  :disabled="!!chat.deleteBlocked(i)"
                  aria-label="Delete this turn"
                  :hint="chat.deleteBlocked(i) || 'Delete this turn'"
                  data-test="ai-chat-delete-turn"
                  @click="deleting = i"
                />
              </template>
              <span class="wp-ai-chat__turn-meta">
                <span
                  v-if="tookLabel(entry.result.elapsed_ms)"
                  class="wp-ai-chat__took"
                  title="How long this answer took (time waiting on you left out)"
                  data-test="ai-chat-took"
                ><i class="pi pi-clock" aria-hidden="true" /> {{ tookLabel(entry.result.elapsed_ms) }}</span>
                <AiUsage
                  v-if="spentLabel(entry.result.spent)"
                  :spent="entry.result.spent"
                  :elapsed-ms="entry.result.elapsed_ms"
                  :context="entry.result.context"
                />
                <time
                  v-if="entry.result.at"
                  class="wp-ai-chat__took"
                  :datetime="entry.result.at"
                  :title="fullTime(entry.result.at)"
                  data-test="ai-chat-at"
                >{{ shortTime(entry.result.at) }}</time>
              </span>
            </div>
          </div>
        </template>

        <AiLiveReply
          v-if="chat.loading.value && !chat.asking.value.size"
          :live="chat.live"
          :running="chat.running"
          :typing="ui.chatTyping"
          :show-thinking="ui.chatThinking"
          @grow="scrollDown()"
        />
      </div>

      <footer class="wp-ai-chat__foot">
        <Banner v-if="chat.error.value" tone="danger" size="sm" class="wp-ai-chat__error" data-test="ai-chat-error">{{ chat.error.value }}</Banner>
        <div v-if="chat.attachments.value.length" class="wp-ai-chat__attached" data-test="ai-chat-attached">
          <span v-for="(a, j) in chat.attachments.value" :key="j" class="wp-ai-chat__thumb" :title="`${a.name} · ${a.w}×${a.h}`">
            <img :src="a.url" :alt="a.name" />
            <Button variant="ghost" size="sm" icon="times" class="wp-ai-chat__unattach" :aria-label="`Remove ${a.name}`" data-test="ai-chat-unattach" @click="chat.removeAttachment(j)" />
          </span>
          <span v-if="chat.vision.value === null" class="wp-ai-chat__vision-note">Your server didn't say whether this model sees images.</span>
        </div>
        <div v-if="chat.dropped.value" class="wp-ai-chat__dropped" data-test="ai-chat-dropped">
          <div class="wp-ai-chat__dropped-head">
            <i :class="['pi', DROPPED_ICON[chat.dropped.value.kind]]" aria-hidden="true" />
            <strong>{{ droppedTitle(chat.dropped.value) }}</strong>
            <span>goes with your message</span>
            <Button variant="ghost" size="sm" icon="times" :aria-label="`Remove ${chat.dropped.value.name}`" data-test="ai-chat-dropped-remove" @click="chat.dropped.value = null" />
          </div>
          <p class="wp-ai-chat__clamp">{{ chat.dropped.value.text }}</p>
          <div class="wp-ai-chat__image-ideas">
            <Chip v-if="chat.dropped.value.kind === 'prompt'" as="button" size="sm" icon="pi-box" data-test="ai-chat-dropped-pack" @click="packFromDropped">Make a pack from this prompt</Chip>
            <Chip v-for="s in DROPPED_ASKS[chat.dropped.value.kind]" :key="s" as="button" size="sm" data-test="ai-chat-dropped-ask" @click="suggest(s)">{{ s }}</Chip>
          </div>
        </div>
        <div v-if="chat.attachments.value.length && !chat.dropped.value && !chat.input.value.trim()" class="wp-ai-chat__image-ideas">
          <Chip
            v-for="s in IMAGE_SUGGESTIONS"
            :key="s"
            as="button"
            size="sm"
            data-test="ai-chat-image-idea"
            @click="suggest(s)"
          >{{ s }}</Chip>
        </div>
        <p v-if="chat.editing.value" class="wp-ai-chat__editing" data-test="ai-chat-editing">
          Editing your last message
          <Button variant="link" size="sm" class="wp-ai-chat__link" data-test="ai-chat-edit-cancel" @click="chat.cancelEdit()">Cancel</Button>
        </p>
        <Textarea
          :ref="(c) => (box = textareaEl(c))"
          v-model="chat.input.value"
          class="wp-ai-chat__input"
          :rows="2"
          :placeholder="placeholder"
          aria-label="Message the assistant"
          data-test="ai-chat-input"
          :disabled="chat.loading.value"
          @keydown="onKeydown"
          @paste="onPaste"
        />
        <ChatInputMarks :target="box" :text="chat.input.value" />
        <ChatCompletions :target="box" />
        <input ref="picker" type="file" accept="image/*,.txt,text/plain" multiple hidden aria-label="Attach files" data-test="ai-chat-file" @change="onPick" />
        <div class="wp-ai-chat__controls">
          <AiModelPicker
            class="wp-ai-chat__model"
            :busy="chat.loading.value"
            :started="chat.started.value"
            @note="(t: string) => (modelNote = t)"
            @model="() => void chat.checkVision()"
          />
          <AiUsage
            v-if="meter && chat.started.value"
            variant="ring"
            :context="chat.context.value"
            :high="meter.high"
            :offer="meter.offer && !chat.loading.value"
            :compacting="chat.compacting.value"
            @compact="compact"
          />
          <span class="wp-ai-chat__spacer" />
          <Button
            variant="ghost"
            icon="pi-image"
            class="wp-ai-chat__attach"
            :disabled="chat.loading.value"
            :aria-label="attachTitle"
            data-test="ai-chat-attach"
            @click="picker?.click()"
          />
          <Button v-if="chat.loading.value" size="sm" icon="pi-stop" data-test="ai-chat-stop" @click="chat.stop">Stop</Button>
          <Button
            v-else
            variant="primary"
            size="sm"
            icon="pi-send"
            :disabled="!chat.input.value.trim() && !chat.attachments.value.length && !chat.dropped.value"
            data-test="ai-chat-send"
            @click="send"
          >Send</Button>
        </div>
      </footer>
      <AiReviewModal :cards="reviewCards" :start="reviewing?.pid" @close="reviewing = null" />
      <AiCardPreview
        :proposal="zoomed?.p ?? null"
        :test="zoomTest"
        :skipped="zoomed ? zoomed.entry.skip?.[zoomed.p.pid] ?? [] : []"
        :locked="zoomed ? !!zoomed.entry.status[zoomed.p.pid] : true"
        @toggle="(id) => zoomed && chat.toggleOption(zoomed.entry, zoomed.p, id)"
        @toggle-all="(on) => zoomed && chat.setAllOptions(zoomed.entry, zoomed.p, on)"
        :can-apply="zoomed && !zoomed.entry.status[zoomed.p.pid] && zoomed.p.op.op !== 'open' && zoomed.p.op.op !== 'delete' ? zoomCanApply(zoomed.entry, zoomed.p) : undefined"
        :blocked="zoomed ? chat.blockedReason(zoomed.entry, zoomed.p) : ''"
        :apply-label="zoomed ? zoomApplyLabel(zoomed.entry, zoomed.p) : ''"
        :can-open-in-editor="zoomed ? canOpenInEditor(zoomed.p) : false"
        @close="zoom = null; zoomTest = null"
        @apply="zoomAct('apply')"
        @dismiss="zoomAct('dismiss')"
        @open-editor="zoomAct('open-editor')"
        @open-test="zoomTest && openTest(zoomTest); zoomTest = null"
      />
    </div>
    <ConfirmModal
      :open="deleting !== null"
      title="Delete this turn?"
      body="Your message and this answer go from the chat, for you and for the assistant. Changes you applied from it stay. This can't be undone."
      confirm-label="Delete"
      tone="danger"
      @confirm="confirmDeleteTurn"
      @cancel="deleting = null"
    />
  </Drawer>
</template>

<style scoped>
/* The chat fills the kit Drawer (its box, below the top bar, is set in the
 * unscoped block at the end). */
.wp-ai-chat {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  container: wp-ai-chat / inline-size;
}
/* The left edge: a splitter the user drags or moves with the arrow keys. */
.wp-ai-chat__grip {
  position: absolute; top: 0; bottom: 0; left: -4px; width: 8px; z-index: 1;
  cursor: col-resize; touch-action: none;
}
.wp-ai-chat__grip::after {
  content: ""; position: absolute; top: 0; bottom: 0; left: 3px; width: 2px;
  background: transparent; transition: background 120ms;
}
.wp-ai-chat__grip:hover::after, .wp-ai-chat[data-resizing] .wp-ai-chat__grip::after { background: var(--wp-accent-500); }
.wp-ai-chat__grip:focus-visible { outline: none; }
.wp-ai-chat__grip:focus-visible::after { background: var(--wp-accent-500); width: 3px; }
.wp-ai-chat[data-resizing] { user-select: none; }
@media (max-width: 639px) {
  .wp-ai-chat__grip { display: none; }
}
/* The full page: up to three columns, the conversation in the middle one. */
.wp-ai-chat[data-full] {
  display: grid; background: var(--wp-bg-0, var(--wp-bg-1));
  grid-template: "chats head changes" auto "chats note changes" auto "chats body changes" minmax(0, 1fr) "chats foot changes" auto / auto minmax(0, 1fr) auto;
}
.wp-ai-chat[data-full] > .wp-ai-chat__head { grid-area: head; }
.wp-ai-chat[data-full] > .wp-ai-chat__model-note { grid-area: note; }
.wp-ai-chat[data-full] > .wp-ai-chat__body { grid-area: body; }
.wp-ai-chat[data-full] > .wp-ai-chat__foot { grid-area: foot; border-top: 0; padding-bottom: 16px; }
.wp-ai-chat[data-full] > .wp-ai-chat__body, .wp-ai-chat[data-full] > .wp-ai-chat__foot { padding-inline: max(16px, calc((100% - 800px) / 2)); }
.wp-ai-chat__chats { grid-area: chats; width: 280px; min-height: 0; overflow-y: auto; padding: 12px 14px; border-right: 1px solid var(--wp-border); background: var(--wp-bg-1); }
.wp-ai-chat__chats-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.wp-ai-chat__chats-head h3 { margin: 0; font-size: 14px; font-weight: 600; }
.wp-ai-chat__changes { grid-area: changes; width: clamp(340px, 27vw, 460px); border-left: 1px solid var(--wp-border); background: var(--wp-bg-1); }
.wp-ai-chat__reply .wp-ai-chat__line { width: 100%; padding: 10px 12px; border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); }
.wp-ai-chat__line span { color: var(--wp-text-muted); margin-left: 6px; }
.wp-ai-chat__line .wp-ai-chat__line-end { font-size: 12px; white-space: nowrap; }
.wp-ai-chat__head {
  display: flex; align-items: center; gap: 8px 10px; flex-wrap: wrap;
  padding: 10px 12px; border-bottom: 1px solid var(--wp-border);
}
.wp-ai-chat__title { font-weight: 600; color: var(--wp-accent-text); display: inline-flex; gap: 6px; align-items: center; }
/* The header is the title and its buttons, which drop their words on a
   narrow drawer. The model chip sits in the composer, by Send. */
@container wp-ai-chat (max-width: 440px) {
  .wp-ai-chat__btn-label { display: none; }
}
/* The chip shortens its model name first, so Send never moves. */
.wp-ai-chat__model { min-width: 0; flex: 0 1 auto; }
.wp-ai-chat__model-note { margin: 6px 12px; }
.wp-ai-chat__spacer { flex: 1; }
.wp-ai-chat__meta {
  display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 3px 10px;
  margin: 6px 0 8px; font-size: 12px;
}
.wp-ai-chat__meta dt { color: var(--wp-text-dim); }
.wp-ai-chat__meta dd { margin: 0; color: var(--wp-text); overflow-wrap: anywhere; display: flex; flex-wrap: wrap; gap: 4px; }
.wp-ai-chat__meta [data-empty] { color: var(--wp-text-dim); font-style: italic; }
.wp-ai-chat__chip {
  display: inline-block; padding: 0 6px; border-radius: var(--wp-radius-cap, 999px); font-size: 11px; line-height: 18px;
  background: var(--wp-bg-3); color: var(--wp-text-muted);
}
.wp-ai-chat__chip[data-tone="accent"] { background: color-mix(in oklab, var(--wp-accent-500) 22%, transparent); color: var(--wp-accent-text); }
.wp-ai-chat__opts { margin: 4px 0 6px; border: 1px solid var(--wp-border); border-radius: min(6px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-1, var(--wp-bg-2)); }
.wp-ai-chat__opts-head {
  display: flex; justify-content: space-between; align-items: center; gap: 8px;
  padding: 5px 8px; font-size: 11px; color: var(--wp-text-dim); border-bottom: 1px solid var(--wp-border);
}
.wp-ai-chat__opts ul { list-style: none; margin: 0; padding: 2px 0; }
.wp-ai-chat__opts li label {
  display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; padding: 3px 8px;
  font-size: 12px; cursor: pointer;
}
.wp-ai-chat__opts li:hover { background: var(--wp-bg-3); }
.wp-ai-chat__opts li[data-off] .wp-ai-chat__opt-text { color: var(--wp-text-dim); text-decoration: line-through; }
.wp-ai-chat__opt-text { flex: 1 1 140px; min-width: 0; overflow-wrap: anywhere; }
/* Long text on a card: three lines, the rest in the tooltip and the magnifier. */
.wp-ai-chat__clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; overflow-wrap: anywhere; }
.wp-ai-chat__meta dd.wp-ai-chat__clamp { display: -webkit-box; }
.wp-ai-chat__opt-neg.wp-ai-chat__clamp { -webkit-line-clamp: 1; line-clamp: 1; }
.wp-ai-chat__chip[data-tone="more"] { color: var(--wp-text-muted); }
.wp-ai-chat__opt-weight { font-family: var(--wp-font-mono, monospace); font-size: 11px; color: var(--wp-accent-text); }
.wp-ai-chat__opt-neg { font-size: 11px; color: var(--wp-danger); overflow-wrap: anywhere; }
.wp-ai-chat .wp-ai-chat__link { font-size: 11px; text-decoration: underline; }
.wp-ai-chat__by[data-tone="warn"] { color: var(--wp-warn); }
.wp-ai-chat__by {
  display: flex; align-items: center; gap: 5px; margin: 0 0 4px;
  font-family: var(--wp-font-mono, monospace); font-size: 11px; color: var(--wp-text-dim);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.wp-ai-chat__body {
  flex: 1; overflow-y: auto; overscroll-behavior: contain;
  padding: 14px 12px; display: flex; flex-direction: column; gap: 20px;
}
.wp-ai-chat__mine { align-self: flex-end; max-width: 85%; display: flex; flex-direction: column; align-items: flex-end; }
/* A row under the message, like the one under an answer. It sits in the gap
 * to the answer, so showing it on hover moves nothing. */
.wp-ai-chat__mine-tools { display: flex; gap: 2px; margin: 2px -4px -16px 0; opacity: 0; transition: opacity 120ms ease; }
.wp-ai-chat__mine[data-last] .wp-ai-chat__mine-tools { opacity: 0.6; }
.wp-ai-chat__mine:hover .wp-ai-chat__mine-tools, .wp-ai-chat__mine:focus-within .wp-ai-chat__mine-tools { opacity: 1; }
@media (hover: none) { .wp-ai-chat__mine-tools { opacity: 0.6; } }
.wp-ai-chat__user {
  max-width: 100%; padding: 8px 11px; border-radius: min(10px, var(--wp-radius-cap, 999px)) min(10px, var(--wp-radius-cap, 999px)) min(2px, var(--wp-radius-cap, 999px)) min(10px, var(--wp-radius-cap, 999px));
  background: color-mix(in oklab, var(--wp-accent-500) 18%, var(--wp-bg-2));
  white-space: pre-wrap; overflow-wrap: anywhere; font-size: 13px; position: relative;
}
.wp-ai-chat__went { margin-top: 6px; white-space: normal; font-size: 12px; }
.wp-ai-chat__went pre { margin: 0; max-height: 220px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; font: 11.5px/1.5 var(--wp-font-mono, monospace); color: var(--wp-text-muted); }
.wp-ai-chat__mine[data-reacted] .wp-ai-chat__user { margin-bottom: 10px; }
.wp-ai-chat__reaction {
  position: absolute; left: -8px; bottom: -12px; min-width: 24px; height: 22px; padding: 0 5px;
  display: inline-flex; align-items: center; justify-content: center; border-radius: min(11px, var(--wp-radius-cap, 999px));
  font-size: 13px; line-height: 1; background: var(--wp-bg-1);
  border: 1px solid var(--wp-border); box-shadow: var(--wp-shadow-sm);
}
.wp-ai-chat__reply { display: flex; flex-direction: column; gap: 10px; }
.wp-ai-chat__card {
  border: 1px solid color-mix(in oklab, var(--wp-accent-500) 35%, var(--wp-border));
  border-radius: min(8px, var(--wp-radius-cap, 999px)); padding: 10px; display: flex; flex-direction: column; gap: 6px;
  background: color-mix(in oklab, var(--wp-accent-500) 4%, var(--wp-bg-2));
}
.wp-ai-chat__card[data-status="applied"], .wp-ai-chat__card[data-status="editor"] { border-color: color-mix(in oklab, var(--wp-success) 50%, var(--wp-border)); }
.wp-ai-chat__card[data-status="dismissed"], .wp-ai-chat__card[data-status="replaced"] { opacity: 0.6; }
.wp-ai-chat__card[data-kind="delete"][data-status="pending"] { border-color: color-mix(in oklab, var(--wp-danger) 40%, var(--wp-border)); }
.wp-ai-chat__confirm { margin-right: auto; font-size: 12px; color: var(--wp-danger); }
.wp-ai-chat__card[data-in-group] { border: 0; border-radius: 0; background: none; box-shadow: none; }
.wp-ai-chat__card[data-in-group] .wp-ai-chat__card-head { min-height: 0; }
.wp-ai-chat__card[data-in-group] .wp-ai-chat__actions:empty { display: none; }
.wp-ai-chat__card[data-status="failed"] { border-color: color-mix(in oklab, var(--wp-danger) 50%, var(--wp-border)); }
.wp-ai-chat__card-head { position: relative; display: flex; flex-direction: column; gap: 1px; padding-right: 26px; }
.wp-ai-chat__card-title { font-weight: 600; font-size: 13px; overflow-wrap: anywhere; }
.wp-ai-chat__zoom { position: absolute; top: -2px; right: -4px; }
.wp-ai-chat__fold { position: absolute; top: -2px; right: 22px; }
.wp-ai-chat__card-head:has(.wp-ai-chat__fold) { padding-right: 52px; }
.wp-ai-chat__editing { margin: 0 0 4px; font-size: 12px; color: var(--wp-text-muted); display: flex; gap: 8px; }
.wp-ai-chat__msg-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: -2px 0 0 -6px; }
.wp-ai-chat__took { display: inline-flex; align-items: center; gap: 4px; margin-left: 4px; font-size: 11px; color: var(--wp-text-dim); white-space: nowrap; }
/* Actions on the left; how long, tokens and when at the right end. */
.wp-ai-chat__turn-meta { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; }
.wp-ai-chat__turn-meta .wp-ai-chat__took { margin-left: 0; }
.wp-ai-chat__took .pi { font-size: 10px; }
.wp-ai-chat__card-summary { font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-chat__card-parts { margin: 0; font-size: 11.5px; color: var(--wp-text-muted); }
.wp-ai-chat__card-steps { margin: 4px 0; padding-left: 20px; display: grid; gap: 4px; }
.wp-ai-chat__card-steps > li::marker { color: var(--wp-text-dim); font-size: 11px; }
.wp-ai-chat__step-title { font-size: 12px; font-weight: 600; color: var(--wp-text); }
.wp-ai-chat__preview {
  margin: 0; padding: 6px 8px 6px 22px; font-size: 12px; border-radius: min(6px, var(--wp-radius-cap, 999px));
  background: var(--wp-bg-1); display: flex; flex-direction: column; gap: 2px; overflow-wrap: anywhere;
}
.wp-ai-chat__query {
  margin: 0; padding: 6px 8px; border-radius: min(6px, var(--wp-radius-cap, 999px)); background: var(--wp-bg-1);
  font-family: var(--wp-font-mono, monospace); font-size: 12px; overflow-wrap: anywhere;
}
.wp-ai-chat .wp-ai-chat__more { align-self: flex-start; padding: 2px 0; margin: 2px 0 0; font-size: 12px; }
.wp-ai-chat__opts .wp-ai-chat__more { margin: 0 8px 4px; }
/* One line beside a taller button: keep the icon and text level with it. */
.wp-ai-chat__stopped { align-items: center; }
.wp-ai-chat__docs { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-chat__docs :deep(.wp-ai-msg) { font-size: inherit; min-width: 0; }
.wp-ai-chat__note { margin: 0; font-size: 12px; color: var(--wp-text-muted); display: flex; align-items: baseline; gap: 6px; }
.wp-ai-chat__actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.wp-ai-chat__done { font-size: 12px; color: var(--wp-success); margin-right: auto; display: inline-flex; gap: 5px; align-items: center; }
.wp-ai-chat__dismissed, .wp-ai-chat__blocked { font-size: 12px; color: var(--wp-text-muted); margin-right: auto; }
/* Why a card waits gets a row of its own above the buttons, so Dismiss
 * stays with Open in editor and Apply instead of wrapping beside it. */
.wp-ai-chat__blocked { flex: 1 0 100%; }
.wp-ai-chat__foot { border-top: 1px solid var(--wp-border); padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; }
.wp-ai-chat__input { width: 100%; resize: vertical; font-size: 13px; max-height: 40vh; }
.wp-ai-chat__controls { display: flex; align-items: center; gap: 6px; min-width: 0; }
.wp-ai-chat__error { margin: 0; }
.wp-ai-chat__drop {
  position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; gap: 8px;
  align-items: center; justify-content: center; padding: 24px; text-align: center; pointer-events: none;
  font-size: 13px; color: var(--wp-accent-text);
  background: color-mix(in oklab, var(--wp-bg-1) 82%, transparent);
  border: 2px dashed var(--wp-accent-500); border-radius: min(8px, var(--wp-radius-cap, 999px));
}
.wp-ai-chat__drop .pi { font-size: 26px; }
/* Your own images: thumbnails that open full screen in the kit Lightbox. */
.wp-ai-chat__pics { max-width: 100%; margin-bottom: 6px; }
.wp-ai-chat__attached { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.wp-ai-chat__thumb { position: relative; width: 56px; height: 56px; border-radius: min(6px, var(--wp-radius-cap, 999px)); overflow: hidden; border: 1px solid var(--wp-border); }
.wp-ai-chat__thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
/* The remove × sits on the picture, so it stays small and on a scrim. */
.wp-ai-chat__thumb .wp-ai-chat__unattach.wp-btn {
  position: absolute; top: 2px; right: 2px; width: 20px; height: 20px; border-radius: min(50%, var(--wp-radius-cap, 999px));
  background: var(--wp-scrim); color: var(--wp-on-media);
}
.wp-ai-chat__unattach :deep(.pi) { font-size: 9px; }
.wp-ai-chat__vision-note { font-size: 11px; color: var(--wp-text-dim); flex: 1; min-width: 120px; }
.wp-ai-chat__dropped { border: 1px solid var(--wp-border); border-radius: min(8px, var(--wp-radius-cap, 999px)); padding: 8px 10px; font-size: 12px; display: flex; flex-direction: column; gap: 6px; background: var(--wp-bg-2); }
.wp-ai-chat__dropped-head { display: flex; align-items: center; gap: 6px; min-width: 0; }
.wp-ai-chat__dropped-head strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.wp-ai-chat__dropped-head span { flex: 1; color: var(--wp-text-dim); white-space: nowrap; }
.wp-ai-chat__dropped p { margin: 0; font-family: var(--wp-font-mono, monospace); color: var(--wp-text-muted); overflow-wrap: anywhere; }
.wp-ai-chat__image-ideas { display: flex; flex-wrap: wrap; gap: 6px; }
.wp-ai-chat__live :deep(.wp-ai-msg) { opacity: 0.92; }
</style>

<style>
/* The kit Drawer teleports to body, so the chat's box is set here: below
 * the top bar and under the page's dialogs, as the hand-made panel was, with
 * its body handed to the chat's own header, scroller and composer (the
 * resize grip hangs past its left edge, so nothing clips it). A phone-wide
 * page gives the chat the whole width. */
.wp-drawer:has(> .wp-drawer__body > .wp-ai-chat) { top: var(--wp-topbar-h, 48px); z-index: 50; }
.wp-drawer:has(> .wp-drawer__body > .wp-ai-chat[data-full]) { --wp-ai-chat-drawer-w: calc(100vw - var(--wp-sidebar-w, 232px)); box-shadow: none; border-left: 0; }
.wp-drawer:has(> .wp-drawer__body > .wp-ai-chat[data-full][data-rail]) { --wp-ai-chat-drawer-w: calc(100vw - 56px); }
.wp-drawer__body:has(> .wp-ai-chat) { display: flex; flex-direction: column; padding: 0; overflow: visible; }
@media (max-width: 639px) {
  .wp-drawer:has(> .wp-drawer__body > .wp-ai-chat) { --wp-ai-chat-drawer-w: 100vw; }
}
</style>

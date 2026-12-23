<script setup lang="ts">
/**
 * One assistant message: its Markdown (see `utils/chat-markdown.ts`) drawn
 * with plain elements, and [[Name]] mentions as chips that open the item.
 * A mention the server couldn't match to an item stays a plain label.
 * A list of three or more items, each opening with a mention, is drawn as
 * a compact item list: kind icon and name, then the rest of the line.
 *
 * Prompt syntax in the text is coloured the way the editors colour it
 * (`utils/chat-syntax.ts`, shared with the cards). A line opening with "Tip:", "Note:" or "Warning:" is a callout,
 * and so is a quote opening with a GitHub alert (`> [!NOTE]`, `> [!WARNING]`).
 * A code span that is only a key combo (`Ctrl+Enter`) shows as keys, and a
 * code block longer than FOLD_AT lines folds. A block with no language that
 * holds prompt syntax is headed "Prompt".
 *
 * Step fields a JSON-mode reply wrote into its text ("calls: []") are left
 * out (`utils/chat-step-fields.ts`).
 *
 * `live`: the answer is still streaming. Open `**` / `` ` `` / `[[` at the
 * end are closed first (`closeOpen`), and the words added since the last
 * update fade in (never inside code; off with reduced motion).
 *
 * Resting on a chip (or tabbing to it) opens its hover card (`AiChipCard`):
 * what the item holds, before opening it.
 *
 * `answer`: the assistant's own answer, set larger and with more room than
 * a working note or your message.
 */
import { cloneVNode, computed, defineAsyncComponent, h, inject, onBeforeUnmount, ref, shallowRef, watch, type VNode } from "vue";
import { useRouter } from "vue-router";
import { deletedIds } from "../../composables/useLibraryChanged";
import { KIND_ICON_MAP } from "../../../components/shared/kind-icons";
import type { AiChatRef } from "../../api/types";
import { closeOpen, parseMarkdown, unfold, type Block, type Inline, type ListItem, type Tone } from "../../utils/chat-markdown";
import { TWIN_NOTES } from "../../utils/twin-notes";
import { CHIP_PROPOSALS } from "../../utils/chip-card";
import { copyText } from "@/kit/clipboard";
import { syntaxNodes } from "../../utils/chat-syntax";
import { docsLink } from "../../utils/docs-links";
import { stripStepFields } from "../../utils/chat-step-fields";

const props = defineProps<{ text: string; refs?: Record<string, AiChatRef>; live?: boolean; answer?: boolean }>();
const router = useRouter();

const EDIT_ROUTES: Record<string, string> = {
  wildcard: "wildcards-edit", combine: "combines-edit", derivation: "derivations-edit",
  constraint: "constraints-edit", fixed_values: "fixed-values-edit", bundle: "bundles-edit",
  template: "templates-edit",
};

/** What tells an item from others of its name; only the chat drawer has it. */
const twins = inject(TWIN_NOTES, null);
/** The change card behind a chip whose item isn't made yet; same. */
const proposals = inject(CHIP_PROPOSALS, null);

/* ── Hover card ─────────────────────────────────────────────────────── */

const loadCard = () => import("./AiChipCard.vue");
const AiChipCard = defineAsyncComponent(loadCard);
/** Rest on a chip this long and its card opens (the kit hover card's own). */
const CARD_DELAY = 280;
/** The chip the card belongs to; the card stays mounted between chips. */
const hovered = shallowRef<{ el: HTMLElement; item: AiChatRef } | null>(null);
const cardOpen = ref(false);
let cardTimer: ReturnType<typeof setTimeout> | undefined;
/** The chip the pointer or focus is on, so a card whose code was still
 *  loading doesn't open on a chip already left. */
let waiting: HTMLElement | null = null;

function showCard(el: HTMLElement, item: AiChatRef): void {
  clearTimeout(cardTimer);
  // The message may have been drawn again without this chip meanwhile.
  if (!el.isConnected) return;
  hovered.value = { el, item };
  cardOpen.value = true;
}

function waitForCard(ev: Event, item: AiChatRef): void {
  const el = ev.currentTarget as HTMLElement;
  clearTimeout(cardTimer);
  // Back on the chip whose card is open: the card's own listeners keep it.
  if (cardOpen.value && hovered.value?.el === el) return;
  waiting = el;
  cardTimer = setTimeout(() => {
    void loadCard().then(() => { if (waiting === el) showCard(el, item); }).catch(() => undefined);
  }, CARD_DELAY);
}

function leaveChip(): void {
  clearTimeout(cardTimer);
  waiting = null;
}

/** Escape gives focus back to the chip, which must not open the card again. */
let refocus = false;

/** The card asks to close; opening is only ever done here. */
function onCardOpen(v: boolean): void {
  if (v) return;
  hideCard();
  refocus = true;
  queueMicrotask(() => { refocus = false; });
}

function hideCard(): void {
  leaveChip();
  cardOpen.value = false;
}

onBeforeUnmount(leaveChip);

/** What a chip needs to open its card on hover and focus. */
const hoverCard = (item: AiChatRef) => ({
  onMouseenter: (ev: Event) => waitForCard(ev, item), onMouseleave: leaveChip,
  onFocus: (ev: Event) => { if (!refocus) waitForCard(ev, item); }, onBlur: leaveChip,
});

function openItem(type: string, id: string): void {
  hideCard();
  const route = EDIT_ROUTES[type];
  if (route) void router.push({ name: route, params: { id } });
}

/* ── Live fade ─────────────────────────────────────────────────────────
   While streaming, a marker goes in the text where the new words start.
   Rendering drops it, and every text run after it is wrapped in a span
   that fades in. Each update keys those spans afresh so they replay. */
const MARK = "\u{e000}";
const MARKS = /\u{e000}/gu;
const unmark = (v: string): string => (v.includes(MARK) ? v.replace(MARKS, "") : v);
/** Lines the marker would break: fences, table rules, `---` rules. */
const NO_MARK_LINE = /^\s*(?:`{3}|~{3}|[|:\s-]+$|[*_=\s-]+$)/;
/** List, quote, heading and task markup at a line's start. */
const LINE_MARKUP = /^\s*(?:(?:#{1,6}|>|[-*+•]|\d{1,9}[.)]|\[[ xX]\])[ \t]+)*/;

/** Where to put the marker for text that grew from `before`: just before
 *  the space that opens the first new word, never inside a line's markup
 *  or first word (block patterns look there), else -1. */
function markAt(text: string, before: string): number {
  if (before.length >= text.length || !text.startsWith(before)) return -1;
  let at = before.length;
  while (at > 0 && !/\s/.test(text[at - 1])) at--;
  if (at > 0 && text[at - 1] !== "\n") at--; // onto the space before the word
  const start = text.lastIndexOf("\n", at - 1) + 1;
  const lineEnd = text.indexOf("\n", start);
  const line = text.slice(start, lineEnd < 0 ? text.length : lineEnd);
  if (NO_MARK_LINE.test(line)) return -1;
  // The end of the line's first word after its markup.
  const markup = LINE_MARKUP.exec(line)?.[0].length ?? 0;
  const word = /^\S+/.exec(line.slice(markup));
  const minAt = start + markup + (word ? word[0].length : 0);
  if (at < minAt) at = minAt;
  return at < start + line.length && /\s/.test(text[at]) ? at : -1;
}

/** The text without step fields a JSON-mode reply wrote into it ("calls: []"). */
const text = computed(() => unfold(stripStepFields(props.text)));

/** References stay text in a reply; chips are for cards (`chat-syntax.ts`). */
const syntax = (v: string): Array<VNode | string> => syntaxNodes(v, { chips: false });

let before = "";
watch(text, (_now, old) => { before = old ?? ""; }, { flush: "sync" });

/** Render state: past the marker yet, and how many fade spans so far.
 *  Spans are keyed by where the marker sits, so only new words replay. */
let fading = false;
let fadeKey = 0;
let fadeAt = -1;

function fade(parts: Array<VNode | string>): Array<VNode | string> {
  if (!parts.length) return parts;
  return [h("span", { class: "wp-ai-msg__new wp-enter-fade", key: `n${fadeAt}.${fadeKey++}` }, parts)];
}

/** Text with the marker taken out; what follows it fades. */
function liveText(v: string): Array<VNode | string> {
  if (fading) return fade(syntax(unmark(v)));
  const at = v.indexOf(MARK);
  if (at < 0) return syntax(v);
  fading = true;
  return [...syntax(v.slice(0, at)), ...fade(syntax(unmark(v.slice(at))))];
}

/** Code shows no fade, but the words after it do. */
function codeText(v: string): string {
  if (v.includes(MARK)) fading = true;
  return unmark(v);
}

/* ── Keys ─────────────────────────────────────────────────────────────── */

const MOD = "Ctrl|Control|Cmd|Command|Alt|Option|Opt|Shift|Meta|Win|Super|⌘|⌥|⇧|⌃";
const KEY = "Enter|Return|Esc|Escape|Tab|Space|Backspace|Delete|Del|Insert|Home|End|PgUp|PgDn|PageUp|PageDown"
  + "|Up|Down|Left|Right|Click|Left-click|Right-click|Middle-click|Double-click|Drag|Scroll|Wheel|F\\d{1,2}|[A-Za-z0-9]|[-=,./;'`\\[\\]]";
/** `Ctrl+Enter`, `Shift + Click`, or a lone named key (`Enter`, `Esc`, `F5`). */
const KEYS = new RegExp(`^(?:(?:${MOD})\\s*\\+\\s*)+(?:${MOD}|${KEY})$|^(?:Enter|Esc|Escape|Backspace|F\\d{1,2})$`, "i");

function keys(v: string): VNode | null {
  if (v.length > 40 || !KEYS.test(v.trim())) return null;
  const parts = v.trim().split(/\s*\+\s*/);
  return h("span", { class: "wp-ai-msg__keys", "data-test": "ai-msg-keys" },
    parts.flatMap((k, i) => (i ? ["+", h("kbd", k)] : [h("kbd", k)])));
}

function chip(raw: string): VNode {
  const label = unmark(raw);
  let found = props.refs?.[label];
  // Its card was applied: from then on it is an item like any other.
  const made = found?.pending ? proposals?.(found.pending)?.created : undefined;
  if (found && made) found = { id: made, type: found.type, name: found.name };
  const item = found;
  if (item && !item.id) {
    return h("button", {
      type: "button", class: "wp-ai-msg__chip", "data-missing": "true", "data-test": "ai-msg-chip-shared",
      "aria-label": `${item.name}: ${item.shared ?? "several"} items have this name, show them`,
      ...hoverCard(item), onClick: (ev: Event) => showCard(ev.currentTarget as HTMLElement, item),
    }, item.name);
  }
  // `[[id#Name]]`: the name is what reads when the id is unknown.
  if (!item) return h("span", { class: "wp-ai-msg__chip", "data-missing": "true" }, label.includes("#") ? label.slice(label.indexOf("#") + 1) : label);
  if (deletedIds.value.has(item.id)) {
    return h("span", {
      class: "wp-ai-msg__chip", "data-missing": "true", "data-deleted": "true", "data-test": "ai-msg-chip-deleted",
      title: `${item.name} was deleted after this was written`,
    }, item.name);
  }
  if (item.pending) {
    const icon0 = KIND_ICON_MAP[item.type as keyof typeof KIND_ICON_MAP] ?? "pi pi-circle";
    return h("button", {
      type: "button", class: "wp-ai-msg__chip", "data-pending": "true", "data-test": "ai-msg-chip-pending",
      "aria-label": `${item.name}: not in your library yet, show what its card makes`,
      ...hoverCard(item), onClick: (ev: Event) => showCard(ev.currentTarget as HTMLElement, item),
    }, [h("i", { class: icon0, "aria-hidden": "true" }), item.name]);
  }
  const icon = KIND_ICON_MAP[item.type as keyof typeof KIND_ICON_MAP] ?? "pi pi-circle";
  const note = twins?.value.get(item.id);
  return h("button", {
    type: "button", class: "wp-ai-msg__chip", "data-test": "ai-msg-chip", "data-kind": item.type,
    "aria-label": note ? `Open ${item.name} (${note})` : `Open ${item.name}`,
    ...hoverCard(item), onClick: () => openItem(item.type, item.id),
  }, [
    h("i", { class: icon, "aria-hidden": "true" }), item.name,
    ...(note ? [h("span", { class: "wp-ai-msg__chip-note", "data-test": "ai-msg-chip-note" }, note)] : []),
  ]);
}

/** A docs page the answer names, opening at the section it means. */
function docsChip(href: string): VNode | null {
  const link = docsLink(unmark(href));
  if (!link) return null;
  return h("button", {
    type: "button", class: "wp-ai-msg__chip", "data-kind": "docs", "data-test": "ai-msg-docs",
    title: `Open the docs: ${link.label}`,
    onClick: () => { void router.push(link.to); },
  }, [h("i", { class: "pi pi-book", "aria-hidden": "true" }), link.label]);
}

function inline(nodes: Inline[]): Array<VNode | string> {
  return nodes.flatMap((n) => {
    switch (n.t) {
      case "text": return props.live ? liveText(n.v) : syntax(n.v);
      case "b": return [h("strong", inline(n.c))];
      case "i": return [h("em", inline(n.c))];
      case "s": return [h("s", inline(n.c))];
      case "code": {
        const v = codeText(n.v);
        return [keys(v) ?? h("code", { class: "wp-ai-msg__code" }, syntax(v))];
      }
      case "ref": return [chip(n.v)];
      // Never followed: the text, with the address in a tooltip.
      case "link": return [docsChip(n.href) ?? h("span", { class: "wp-ai-msg__link", title: unmark(n.href) }, inline(n.c))];
      // Never made here (the chat parses without images); the alt text.
      case "img": return [n.alt];
    }
  });
}

const copied = ref<string | null>(null);

function copy(v: string): void {
  void copyText(v).then((ok) => {
    if (!ok) return;
    copied.value = v;
    setTimeout(() => { if (copied.value === v) copied.value = null; }, 1500);
  });
}

/** Blocks longer than FOLD_AT lines show FOLD_SHOW of them until opened. */
const FOLD_AT = 20;
const FOLD_SHOW = 12;
const unfolded = ref(new Set<string>());

function toggleFold(v: string): void {
  const next = new Set(unfolded.value);
  if (next.has(v)) next.delete(v);
  else next.add(v);
  unfolded.value = next;
}

/** What a code block is headed with: its language, or what it holds. */
function codeLabel(lang: string, v: string): string {
  if (lang && !/^(?:text|txt|plain|plaintext|prompt)$/i.test(lang)) return lang;
  return /^prompt$/i.test(lang) || syntax(v).some((n) => typeof n !== "string") ? "Prompt" : "Text";
}

function pre(lang: string, raw: string): VNode {
  const v = codeText(raw);
  const done = copied.value === v;
  const lines = v.split("\n");
  // A block still streaming isn't folded: it would fold under the reader.
  const foldable = !props.live && lines.length > FOLD_AT;
  const open = !foldable || unfolded.value.has(v);
  const shown = open ? v : lines.slice(0, FOLD_SHOW).join("\n");
  return h("div", { class: "wp-ai-msg__codeblock" }, [
    h("div", { class: "wp-ai-msg__codehead" }, [
      h("span", codeLabel(unmark(lang), v)),
      h("button", {
        type: "button", class: "wp-ai-msg__copy", "data-test": "ai-msg-copy",
        "aria-label": done ? "Copied" : "Copy code", title: done ? "Copied" : "Copy",
        onClick: () => copy(v),
      }, [h("i", { class: done ? "pi pi-check" : "pi pi-copy", "aria-hidden": "true" })]),
    ]),
    h("pre", { class: "wp-ai-msg__pre", "data-folded": open ? undefined : "true" }, syntax(shown)),
    foldable ? h("button", {
      type: "button", class: "wp-ai-msg__fold", "data-test": "ai-msg-fold", "aria-expanded": open ? "true" : "false",
      onClick: () => toggleFold(v),
    }, open ? "Show fewer lines" : `Show all ${lines.length} lines`) : null,
  ]);
}

function table(b: Extract<Block, { t: "table" }>): VNode {
  const style = (i: number): Record<string, string> | undefined =>
    b.align[i] ? { textAlign: b.align[i] as string } : undefined;
  return h("div", { class: "wp-ai-msg__table", tabindex: 0, role: "region", "aria-label": "Table" }, [
    h("table", [
      h("thead", [h("tr", b.head.map((c, i) => h("th", { style: style(i) }, inline(c))))]),
      h("tbody", b.rows.map((r) => h("tr", r.map((c, i) => h("td", { style: style(i) }, inline(c)))))),
    ]),
  ]);
}

/* ── Item lists ──────────────────────────────────────────────────────── */

const ITEM_LIST_MIN = 3;

/** Each item of a list as its mention and the words after it, when every
 *  item is one line opening with a mention of a real item. */
function itemRows(items: ListItem[]): Array<{ ref: string; rest: Inline[] }> | null {
  if (items.length < ITEM_LIST_MIN) return null;
  const rows: Array<{ ref: string; rest: Inline[] }> = [];
  for (const it of items) {
    const b = it.blocks;
    if (it.task !== null || b.length !== 1 || b[0].t !== "p") return null;
    const [first, ...rest] = b[0].c;
    if (first?.t !== "ref" || !props.refs?.[unmark(first.v)]?.id) return null;
    // "— a wildcard of …", ": …", "- …": the joiner goes, the words stay.
    if (rest[0]?.t === "text") rest[0] = { t: "text", v: rest[0].v.replace(/^\s*(?:[—–:-]\s*)?/, "") };
    rows.push({ ref: first.v, rest: rest.filter((n) => n.t !== "text" || n.v) });
  }
  return rows;
}

function itemList(rows: Array<{ ref: string; rest: Inline[] }>, ordered: boolean): VNode {
  return h(ordered ? "ol" : "ul", { class: "wp-ai-msg__items", "data-test": "ai-msg-items" }, rows.map((r) =>
    h("li", { class: "wp-ai-msg__item" }, [
      chip(r.ref),
      r.rest.length ? h("span", { class: "wp-ai-msg__item-rest" }, inline(r.rest)) : null,
    ])));
}

function item(it: ListItem): VNode {
  const body = it.blocks.map(block);
  if (it.task === null) return h("li", body);
  return h("li", { class: "wp-ai-msg__task" }, [
    h("i", {
      class: it.task ? "pi pi-check-square" : "pi pi-stop",
      role: "img", "aria-label": it.task ? "Done" : "Not done",
    }),
    h("div", body),
  ]);
}

const CALLOUT = /^(?:💡|⚠️?|ℹ️?)?\s*(tip|note|warning|careful|heads up)\s*:\s*/i;
const CALLOUT_EMOJI = /^(💡|⚠️?)\s*/u;

/** A paragraph that opens with "Tip:" / "Warning:" (also written bold,
 *  "**Tip:**", or as a 💡 / ⚠️ line): its tone, the word it opened with
 *  (none for an emoji) and the rest of it. */
function calloutOf(c: Inline[]): { tone: "tip" | "warn"; label?: string; rest: Inline[] } | null {
  const first = c[0];
  if (first?.t === "text") {
    const m = CALLOUT.exec(first.v);
    if (m) return { tone: /warn|careful/i.test(m[1]) ? "warn" : "tip", label: m[1], rest: [{ t: "text", v: first.v.slice(m[0].length) }, ...c.slice(1)] };
    const e = CALLOUT_EMOJI.exec(first.v);
    if (e) return { tone: e[1].startsWith("⚠") ? "warn" : "tip", rest: [{ t: "text", v: first.v.slice(e[0].length) }, ...c.slice(1)] };
  }
  // "**Tip:** text" or "**Tip**: text".
  if ((first?.t === "b" || first?.t === "i") && first.c.length === 1 && first.c[0].t === "text") {
    const label = first.c[0].v.trim();
    const after = c[1]?.t === "text" ? c[1].v : "";
    const m = /^(tip|note|warning|careful|heads up)\s*:?$/i.exec(label);
    if (m && (label.endsWith(":") || after.trimStart().startsWith(":"))) {
      const rest = c.slice(1);
      if (rest[0]?.t === "text") rest[0] = { t: "text", v: rest[0].v.replace(/^\s*:?\s*/, "") };
      return { tone: /warn|careful/i.test(m[1]) ? "warn" : "tip", label: m[1], rest };
    }
  }
  return null;
}

function calloutIcon(tone: Tone): VNode {
  return h("i", { class: tone === "warn" ? "pi pi-exclamation-triangle" : "pi pi-lightbulb", "aria-hidden": "true" });
}

function callout(tone: Tone, rest: Inline[], label?: string): VNode {
  const lead = label ? [h("strong", { class: "wp-ai-msg__callout-label" }, `${label[0].toUpperCase()}${label.slice(1).toLowerCase()}:`), " "] : [];
  return h("p", { class: "wp-ai-msg__callout", "data-tone": tone }, [calloutIcon(tone), h("span", [...lead, ...inline(rest)])]);
}

/** A GitHub alert quote: the callout look around all of its blocks. */
function calloutBlocks(tone: Tone, blocks: Block[]): VNode {
  return h("div", { class: "wp-ai-msg__callout", "data-tone": tone, "data-test": "ai-msg-alert" }, [
    calloutIcon(tone), h("div", { class: "wp-ai-msg__callout-body" }, blocks.map(calloutBlock)),
  ]);
}

/** A block inside a callout: a paragraph that opens with its own "💡" / "Tip:" loses that
 *  marker instead of drawing a second callout inside the first (a 9B wrote "> [!TIP]" then
 *  "> 💡 Use …", which showed a tip inside a tip). */
function calloutBlock(b: Block): VNode {
  if (b.t === "p") {
    const co = calloutOf(b.c);
    return h("p", inline(co ? co.rest : b.c));
  }
  if (b.t === "quote" && !b.tone) return h("blockquote", b.blocks.map(calloutBlock));
  if (b.t === "quote") return h("div", b.blocks.map(calloutBlock));
  return block(b);
}

function block(b: Block): VNode {
  switch (b.t) {
    case "p": {
      const co = calloutOf(b.c);
      if (co) return callout(co.tone, co.rest, co.label);
      return h("p", inline(b.c));
    }
    // Message headings sit under the drawer's own, so they start at h3.
    case "h": return h(`h${Math.min(6, b.level + 2)}`, { class: "wp-ai-msg__h", "data-level": b.level }, inline(b.c));
    case "list": {
      const rows = itemRows(b.items);
      if (rows) return itemList(rows, b.ordered);
      return b.ordered
        ? h("ol", b.start !== 1 ? { start: b.start } : {}, b.items.map(item))
        : h("ul", b.items.map(item));
    }
    case "pre": return pre(b.lang, b.v);
    case "quote": {
      if (b.tone) return calloutBlocks(b.tone, b.blocks);
      // "> Tip: …" is a callout too.
      const only = b.blocks.length === 1 && b.blocks[0].t === "p" ? calloutOf(b.blocks[0].c) : null;
      return only ? callout(only.tone, only.rest, only.label) : h("blockquote", b.blocks.map(block));
    }
    case "table": return table(b);
    case "hr": return h("hr");
  }
}

const parsed = computed((): { blocks: Block[]; at: number } => {
  if (!props.live) return { blocks: parseMarkdown(text.value), at: -1 };
  const at = markAt(text.value, before);
  const closed = closeOpen(text.value);
  // closeOpen only changes the end; the marker goes in when it's before that.
  const ok = at >= 0 && at < closed.length && closed.startsWith(text.value.slice(0, at));
  return { blocks: parseMarkdown(ok ? closed.slice(0, at) + MARK + closed.slice(at) : closed), at: ok ? at : -1 };
});
const Body = () => {
  fading = false;
  fadeKey = 0;
  fadeAt = parsed.value.at;
  const blocks = parsed.value.blocks;
  // While it streams, the newest block fades in too (not a code block).
  return blocks.map((b, i) => {
    const v = block(b);
    return props.live && i === blocks.length - 1 && b.t !== "pre" ? cloneVNode(v, { class: "wp-enter-fade" }) : v;
  });
};
</script>

<template>
  <div class="wp-ai-msg" :class="{ 'wp-ai-msg--live': live, 'wp-ai-msg--answer': answer }" data-test="ai-msg">
    <Body />
    <AiChipCard v-if="hovered" :open="cardOpen" :anchor="hovered.el" :item="hovered.item" @update:open="onCardOpen" @go="openItem" />
  </div>
</template>

<style scoped>
.wp-ai-msg { font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; display: flex; flex-direction: column; gap: 6px; }
/* The answer itself reads like a page: larger text, and room between its parts. */
.wp-ai-msg--answer { font-size: 14px; line-height: 1.6; gap: 12px; }
.wp-ai-msg--answer :deep(ul:not(.wp-ai-msg__items)), .wp-ai-msg--answer :deep(ol:not(.wp-ai-msg__items)) { gap: 4px; }
/* A list belongs to the line that introduces it. */
.wp-ai-msg--answer :deep(p + ul), .wp-ai-msg--answer :deep(p + ol) { margin-top: -4px; }
.wp-ai-msg :deep(p) { margin: 0; white-space: pre-wrap; }
.wp-ai-msg :deep(ul), .wp-ai-msg :deep(ol) { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 2px; }
/* The app resets list markers; a reply's lists keep theirs. */
.wp-ai-msg :deep(ul) { list-style: disc; }
.wp-ai-msg :deep(ul ul) { list-style: circle; }
.wp-ai-msg :deep(ol) { list-style: decimal; }
.wp-ai-msg :deep(li) { display: list-item; }
.wp-ai-msg :deep(li::marker) { color: var(--wp-text-muted); }
.wp-ai-msg :deep(blockquote) { margin: 0; padding-left: 8px; border-left: 2px solid var(--wp-border-strong, var(--wp-border)); color: var(--wp-text-muted); }
/* Headings are dimmed labels over their section, a step larger than its words and closer to
   it than to what came before. The top two levels are in capitals, so the levels read apart. */
.wp-ai-msg :deep(.wp-ai-msg__h) { margin: 6px 0 -2px; font-size: 1.15em; font-weight: 600; line-height: 1.35; color: var(--wp-text-muted); }
.wp-ai-msg :deep(.wp-ai-msg__h[data-level="1"]), .wp-ai-msg :deep(.wp-ai-msg__h[data-level="2"]) { font-size: 1.08em; letter-spacing: 0.05em; text-transform: uppercase; }
.wp-ai-msg :deep(.wp-ai-msg__h[data-level="1"]) { font-size: 1.15em; color: var(--wp-text); }
.wp-ai-msg--answer :deep(.wp-ai-msg__h) { margin: 12px 0 -6px; }
.wp-ai-msg--answer :deep(.wp-ai-msg__h:first-child) { margin-top: 0; }
/* Names and prompt text keep their own case in a heading. */
.wp-ai-msg :deep(.wp-ai-msg__h .wp-ai-msg__chip), .wp-ai-msg :deep(.wp-ai-msg__h .wp-ai-msg__code), .wp-ai-msg :deep(.wp-ai-msg__h .wp-ai-msg__keys) { text-transform: none; letter-spacing: normal; }
.wp-ai-msg :deep(li > p + *), .wp-ai-msg :deep(li > * + p) { margin-top: 4px; }
.wp-ai-msg :deep(li > ul), .wp-ai-msg :deep(li > ol) { margin-top: 2px; }
.wp-ai-msg :deep(li.wp-ai-msg__task) { list-style: none; margin-left: -18px; display: flex; gap: 6px; align-items: baseline; }
.wp-ai-msg :deep(.wp-ai-msg__task > i) { font-size: 12px; color: var(--wp-text-muted); }
.wp-ai-msg :deep(blockquote > * + *) { margin-top: 4px; }
.wp-ai-msg :deep(hr) { width: 100%; margin: 4px 0; border: 0; border-top: 1px solid var(--wp-border); }
.wp-ai-msg :deep(s) { color: var(--wp-text-muted); }
.wp-ai-msg :deep(.wp-ai-msg__link) { text-decoration: underline dotted; text-underline-offset: 2px; cursor: help; }
.wp-ai-msg :deep(.wp-ai-msg__table) { max-width: 100%; overflow-x: auto; border: 1px solid var(--wp-border); border-radius: var(--wp-radius-sm); }
.wp-ai-msg :deep(.wp-ai-msg__table:focus-visible) { outline: 2px solid var(--wp-accent-500); outline-offset: 1px; }
.wp-ai-msg :deep(.wp-ai-msg__table table) { border-collapse: collapse; font-size: 12.5px; min-width: 100%; }
.wp-ai-msg :deep(.wp-ai-msg__table th), .wp-ai-msg :deep(.wp-ai-msg__table td) {
  padding: 4px 8px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--wp-border); overflow-wrap: normal; min-width: 4ch;
}
.wp-ai-msg :deep(.wp-ai-msg__table th) { font-weight: 600; background: var(--wp-bg-2); white-space: nowrap; }
.wp-ai-msg :deep(.wp-ai-msg__table tbody tr:last-child td) { border-bottom: 0; }
.wp-ai-msg :deep(.wp-ai-msg__codeblock) { border-radius: var(--wp-radius-sm); background: var(--wp-bg-3, var(--wp-bg-2)); overflow: hidden; }
.wp-ai-msg :deep(.wp-ai-msg__codehead) {
  display: flex; align-items: center; justify-content: space-between; padding: 2px 4px 2px 10px;
  font-size: 11px; font-weight: 600; color: var(--wp-text-muted); border-bottom: 1px solid var(--wp-border);
}
.wp-ai-msg :deep(.wp-ai-msg__copy) {
  display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0;
  border: 0; border-radius: var(--wp-radius-sm); background: transparent; color: inherit; cursor: pointer;
}
.wp-ai-msg :deep(.wp-ai-msg__copy:hover) { color: var(--wp-text); background: var(--wp-bg-2); }
.wp-ai-msg :deep(.wp-ai-msg__copy i) { font-size: 11px; }
.wp-ai-msg :deep(.wp-ai-msg__code) {
  font-family: var(--wp-font-mono, ui-monospace, monospace); font-size: 12px;
  padding: 1px 5px; border-radius: var(--wp-radius-sm); background: var(--wp-bg-3, var(--wp-bg-2));
  /* Code that wraps keeps its rounded ends on every line. */
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
}
.wp-ai-msg :deep(.wp-ai-msg__pre) {
  margin: 0; padding: 8px 10px; overflow-x: auto; line-height: 1.6;
  font-family: var(--wp-font-mono, ui-monospace, monospace); font-size: 12px; white-space: pre-wrap;
}
.wp-ai-msg :deep(.wp-ai-msg__chip) {
  display: inline-flex; align-items: center; gap: 4px; vertical-align: baseline;
  padding: 0 5px; margin: 0 1px; border-radius: var(--wp-radius-sm); font: inherit; line-height: 1.35;
  color: var(--wp-accent-text); cursor: pointer;
  background: color-mix(in oklab, var(--wp-accent-500) 12%, transparent);
  border: 1px solid transparent;
}
.wp-ai-msg :deep(.wp-ai-msg__chip:focus-visible) { outline: 2px solid var(--wp-accent-500); outline-offset: 1px; }
.wp-ai-msg :deep(.wp-ai-msg__chip i) { font-size: 10px; }
.wp-ai-msg :deep(.wp-ai-msg__chip-note) { font-size: 0.86em; font-weight: 400; color: var(--wp-text-muted); }
.wp-ai-msg :deep(.wp-ai-msg__chip:hover) { background: color-mix(in oklab, var(--wp-accent-500) 22%, transparent); }
.wp-ai-msg :deep(.wp-ai-msg__callout) {
  display: flex; gap: 8px; align-items: baseline; padding: 7px 12px; line-height: 1.5; border-radius: var(--wp-radius-sm);
  background: color-mix(in oklab, var(--wp-accent-500) 8%, transparent);
  border-left: 3px solid color-mix(in oklab, var(--wp-accent-500) 60%, transparent);
}
.wp-ai-msg :deep(.wp-ai-msg__callout[data-tone="warn"]) {
  background: color-mix(in oklab, var(--wp-warn) 8%, transparent);
  border-left-color: color-mix(in oklab, var(--wp-warn) 70%, transparent);
}
.wp-ai-msg :deep(.wp-ai-msg__callout i) { font-size: 12px; color: var(--wp-accent-text); }
.wp-ai-msg :deep(.wp-ai-msg__callout[data-tone="warn"] i) { color: var(--wp-warn); }
.wp-ai-msg :deep(div.wp-ai-msg__callout) { align-items: flex-start; }
.wp-ai-msg :deep(div.wp-ai-msg__callout > i) { margin-top: 3px; }
.wp-ai-msg :deep(.wp-ai-msg__callout-body) { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.wp-ai-msg :deep(.wp-ai-msg__keys) { white-space: nowrap; color: var(--wp-text-muted); }
.wp-ai-msg :deep(.wp-ai-msg__keys kbd) {
  display: inline-block; padding: 0 5px; margin: 0 1px; min-width: 1.6em; text-align: center;
  font-family: var(--wp-font-mono, ui-monospace, monospace); font-size: 11px; line-height: 1.6; color: var(--wp-text);
  background: var(--wp-bg-2); border: 1px solid var(--wp-border); border-bottom-width: 2px; border-radius: var(--wp-radius-sm);
}
.wp-ai-msg :deep(.wp-ai-msg__pre[data-folded]) {
  mask-image: linear-gradient(to bottom, black 70%, transparent);
}
.wp-ai-msg :deep(.wp-ai-msg__fold) {
  display: block; width: 100%; padding: 3px 8px; border: 0; border-top: 1px solid var(--wp-border);
  background: transparent; color: var(--wp-text-muted); font: inherit; font-size: 11px; text-align: left; cursor: pointer;
}
.wp-ai-msg :deep(.wp-ai-msg__fold:hover) { color: var(--wp-text); background: var(--wp-bg-2); }
.wp-ai-msg :deep(.wp-ai-msg__fold:focus-visible) { outline: 2px solid var(--wp-accent-500); outline-offset: -2px; }
/* New words and the newest block fade in with the kit's `.wp-enter-fade` (motion.css). */
.wp-ai-msg :deep(.wp-ai-msg__items) {
  list-style: none; padding: 0; gap: 4px;
}
.wp-ai-msg :deep(.wp-ai-msg__item) { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 6px; }
.wp-ai-msg :deep(.wp-ai-msg__item-rest) { flex: 1 1 12em; min-width: 0; color: var(--wp-text-muted); font-size: 13px; }
.wp-ai-msg :deep(.wp-ai-msg__chip[data-missing]) { color: var(--wp-text-muted); background: transparent; border-color: var(--wp-border); }
.wp-ai-msg :deep(span.wp-ai-msg__chip) { cursor: default; }
.wp-ai-msg :deep(.wp-ai-msg__chip[data-deleted]) { text-decoration: line-through; }
.wp-ai-msg :deep(.wp-ai-msg__chip[data-pending]) { border: 1px dashed color-mix(in oklab, var(--wp-accent-500) 45%, transparent); }
</style>

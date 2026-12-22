/**
 * The assistant's changes shown on the open wildcard's own page: a waiting
 * card that changes this item puts its options into the option list, tinted,
 * each with Keep and Skip, and everything else it sets into the bar above.
 *
 * Nothing goes into the draft until it is kept, so skipping restores
 * nothing: there is nothing to restore. Kept changes are unsaved edits like
 * any other; Save stores them. Once every change of a card has an answer the
 * card in the chat follows: in the editor, or dismissed.
 */
import { computed, reactive, type ComputedRef } from "vue";
import type { AiChatProposal, WildcardOption } from "../api/types";
import { useCategoryStore } from "../stores/categoryStore";
import {
  keepField, keepRow, pageFields, pageRows, takeBack,
  type PageField, type PageRow, type WildcardDraft,
} from "../utils/page-review";
import { cardTicks, withoutOptions } from "./aiCards";
import { useAiChat, type ChatAssistantEntry } from "./useAiChat";
import { openEditor } from "./useOpenEditor";

export interface PageReviewSpec {
  /** The item has loaded: the draft is what the user sees. */
  ready: () => boolean;
  read: () => WildcardDraft;
  write: (next: Partial<WildcardDraft>) => void;
}

export interface PageReview {
  /** The card the page goes through now, or null. */
  title: ComputedRef<string>;
  rows: ComputedRef<PageRow[]>;
  fields: ComputedRef<PageField[]>;
  count: ComputedRef<number>;
  /** An added option as the user may have edited it here before keeping. */
  editable: (row: PageRow) => WildcardOption | null;
  keep: (key: string) => Promise<void>;
  skip: (key: string) => void;
  keepAll: () => Promise<void>;
  skipAll: () => void;
}

const copyOf = (d: WildcardDraft): WildcardDraft => JSON.parse(JSON.stringify(d)) as WildcardDraft;

interface Card { entry: ChatAssistantEntry; p: AiChatProposal }

export function usePageReview(spec: PageReviewSpec): PageReview {
  const chat = useAiChat();
  const categories = useCategoryStore();
  const editor = openEditor();
  /** Added options edited on the page, by card and option. */
  const edits = reactive(new Map<string, WildcardOption>());
  /** The draft just before and just after a card's changes went in, for Undo. */
  const landed = new Map<string, Array<{ was: WildcardDraft; kept: WildcardDraft }>>();

  const nameOf = (id: string | null): string => categories.items.find((c) => c.id === id)?.name ?? "";

  function changesOf({ entry, p }: Card): { rows: PageRow[]; fields: PageField[] } {
    if (p.op.op !== "update" || p.op.type !== "wildcard" || p.op.id !== editor?.id || !spec.ready()) {
      return { rows: [], fields: [] };
    }
    const answered = entry.page?.[p.pid];
    const done = (key: string): boolean => !!answered && (answered.kept.includes(key) || answered.skipped.includes(key));
    const op = withoutOptions(p.op, new Set(entry.skip?.[p.pid] ?? []));
    const draft = spec.read();
    return {
      rows: pageRows(op, draft).filter((r) => !done(r.key)),
      fields: pageFields(op, draft, nameOf).filter((f) => !done(`field:${f.key}`)),
    };
  }

  const card = computed<Card | null>(() => {
    for (const entry of chat.entries.value) {
      if (entry.role !== "assistant") continue;
      for (const p of entry.result.proposals) {
        if (p.op.op !== "update" || p.op.id !== editor?.id || entry.status[p.pid] || chat.waitsFor(entry, p)) continue;
        const c = changesOf({ entry, p });
        if (c.rows.length || c.fields.length) return { entry, p };
      }
    }
    return null;
  });
  const changes = computed(() => (card.value ? changesOf(card.value) : { rows: [], fields: [] }));

  function editable(row: PageRow): WildcardOption | null {
    const c = card.value;
    if (!c || row.diff.change !== "added" || !row.option) return null;
    const key = `${c.p.pid}:${row.key}`;
    if (!edits.has(key)) {
      edits.set(key, { ...row.option, sub_categories: [...(row.option.sub_categories ?? [])] });
    }
    return edits.get(key) ?? null;
  }

  function answer(c: Card, key: string, how: "kept" | "skipped"): void {
    const now = c.entry.page?.[c.p.pid] ?? { kept: [], skipped: [] };
    c.entry.page = { ...c.entry.page, [c.p.pid]: { ...now, [how]: [...now[how], key] } };
    // An option skipped here is unticked on the card, and the other way
    // round: both leave it out.
    const id = key.startsWith("opt:") ? key.slice(4) : "";
    if (how === "skipped" && id && cardTicks(c.p)?.includes(id) && !c.entry.skip?.[c.p.pid]?.includes(id)) {
      chat.toggleOption(c.entry, c.p, id);
    }
    chat.touch();
  }

  /** Once nothing of the card waits, the card itself has its answer. */
  function settle(c: Card): void {
    const left = changesOf(c);
    if (left.rows.length || left.fields.length || c.entry.status[c.p.pid]) return;
    const page = c.entry.page?.[c.p.pid];
    const out = new Set([...(page?.skipped ?? []), ...(c.entry.skip?.[c.p.pid] ?? []).map((id) => `opt:${id}`)]);
    chat.settlePage(c.entry, c.p, !!page?.kept.length, out.size);
  }

  async function keepOne(c: Card, key: string): Promise<void> {
    if (c.p.op.op !== "update") return;
    const { rows, fields } = changesOf(c);
    const op = c.p.op;
    const row = rows.find((r) => r.key === key);
    const field = fields.find((f) => `field:${f.key}` === key);
    if (!row && !field) return;
    let categoryId: string | null = op.body.category_id ?? null;
    if (field?.key === "category" && op.new_category) {
      categoryId = (await chat.categoryId(op.new_category, op.new_category_style)) ?? null;
    }
    // A copy: the draft's own option objects change under it.
    const was = copyOf(spec.read());
    const next = row ? keepRow(op, was, row, edits.get(`${c.p.pid}:${key}`) ?? row.option)
      : field ? keepField(op, was, field.key, categoryId) : {};
    spec.write(next);
    const list = landed.get(c.p.pid) ?? [];
    list.push({ was, kept: { ...was, ...next } });
    landed.set(c.p.pid, list);
    answer(c, key, "kept");
  }

  const keysOf = (c: Card): string[] => {
    const { rows, fields } = changesOf(c);
    // Tags and groups first, so an option's own tags land in them.
    return [...fields.map((f) => `field:${f.key}`), ...rows.map((r) => r.key)];
  };

  async function keepCard(c: Card): Promise<void> {
    try {
      for (const key of keysOf(c)) await keepOne(c, key);
    } catch (err) {
      c.entry.errors[c.p.pid] = err instanceof Error ? err.message : String(err);
      chat.touch();
    }
    settle(c);
  }

  function skipCard(c: Card): void {
    for (const key of keysOf(c)) answer(c, key, "skipped");
    settle(c);
  }

  if (editor) {
    editor.review = {
      shows: (entry, p) => {
        const c = changesOf({ entry, p });
        return c.rows.length + c.fields.length > 0;
      },
      keepAll: (entry, p) => keepCard({ entry, p }),
      skipAll: (entry, p) => skipCard({ entry, p }),
      undo: (pid) => {
        const list = landed.get(pid);
        if (!list) return false;
        for (const step of [...list].reverse()) spec.write(takeBack(step.was, step.kept, spec.read()));
        landed.delete(pid);
        return true;
      },
    };
  }

  return {
    title: computed(() => card.value?.p.title ?? ""),
    rows: computed(() => changes.value.rows),
    fields: computed(() => changes.value.fields),
    count: computed(() => changes.value.rows.length + changes.value.fields.length),
    editable,
    keep: async (key) => {
      const c = card.value;
      if (!c) return;
      try {
        await keepOne(c, key);
      } catch (err) {
        c.entry.errors[c.p.pid] = err instanceof Error ? err.message : String(err);
        chat.touch();
      }
      settle(c);
    },
    skip: (key) => {
      const c = card.value;
      if (!c) return;
      answer(c, key, "skipped");
      settle(c);
    },
    keepAll: async () => { if (card.value) await keepCard(card.value); },
    skipAll: () => { if (card.value) skipCard(card.value); },
  };
}


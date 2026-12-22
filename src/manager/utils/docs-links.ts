/**
 * docs-links — the docs pages an answer names or used, as links.
 *
 * The server writes each "Docs › page › section" of an answer as
 * `[Docs › …](docs:<page>#<section>)` (`engine/ai/docs.py:link_mentions`) and
 * marks a step that read the docs with the page and section it read. The chat
 * draws both as chips that open the page at that section.
 */
import type { RouteLocationRaw } from "vue-router";

import type { AiChatStep } from "../api/types";
import { sectionSlug } from "../docs/outline";
import { findPage } from "../docs/registry";

const LINK = "docs:";
/** Most pages named under one answer. */
const MAX_SOURCES = 3;

export interface DocsLink { label: string; to: RouteLocationRaw }

/** The page and section of a `docs:` address, or null for any other link or
 *  a page this version doesn't have. */
export function docsLink(href: string): DocsLink | null {
  if (!href.startsWith(LINK)) return null;
  const [id = "", raw = ""] = href.slice(LINK.length).split("#");
  const page = findPage(id);
  if (!page) return null;
  let section = "";
  try {
    section = decodeURIComponent(raw);
  } catch {
    // A model's own half-written address: the page alone.
  }
  return {
    label: section ? `${page.title} › ${section}` : page.title,
    to: {
      name: "documentation-page", params: { page: id },
      ...(section ? { hash: `#s-${sectionSlug(section)}` } : {}),
    },
  };
}

/** The docs an answer's steps read, as Markdown links, without the pages its
 *  own words already link; "" for none. */
export function docsSources(steps: AiChatStep[], message: string): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const { doc } of steps) {
    if (!doc || message.includes(`(${LINK}${doc.page}#`) || message.includes(`(${LINK}${doc.page})`)) continue;
    // Brackets would end the address early.
    const section = encodeURIComponent(doc.section).replace(/[()]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
    const link = `[Docs](${LINK}${doc.page}${section ? `#${section}` : ""})`;
    if (!seen.has(link) && findPage(doc.page)) out.push(link);
    seen.add(link);
  }
  // The last ones read are the ones the answer was written from.
  return out.slice(-MAX_SOURCES).join(" ");
}

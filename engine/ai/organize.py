"""Organize a batch of library items: category, tags and content rating.

The model sees each item numbered 1..N (kind, name, description, current
category, tags and rating, plus a short summary of what it holds), the
library's categories and tags, and answers per item:

    {"items": [{"id": 3, "category": str, "tags_add": [str],
                "tags_remove": [str], "rating": "safe"|"nsfw"|"keep",
                "reason": str}]}

`compile_answer` maps numbers back, drops anything that changes nothing,
reuses the library's spelling of a category or tag it already has, and marks
new ones. Bundles have no category, so a category for one is ignored. An
NSFW item is never lowered to safe, and an adult tag (#nsfw) never taken
off, unless the request asks (bench Z15: "one adult category for these"
came back rated Safe without #nsfw); an item given #nsfw is rated NSFW. The
manager shows the result for review; nothing is written here.
"""
from __future__ import annotations

import re
from typing import Any

from engine.ai import describe
from engine.ai import ratings as ai_ratings

#: Items one request may carry.
MAX_ITEMS = 60
MAX_TAGS_ADD = 6
MAX_CATEGORY_LEN = 40
_SUMMARY_LEN = 500
_MAX_CATEGORIES_SHOWN = 80
RATINGS = ("safe", "nsfw")

SCHEMA: dict[str, Any] = {
    "type": "object", "additionalProperties": False,
    "required": ["change", "items"],
    "properties": {
        "change": {"type": "array", "items": {"type": "string",
                                              "enum": ["category", "tags", "rating"]}},
        "items": {
            "type": "array",
            "items": {
                "type": "object", "additionalProperties": False,
                "required": ["id", "category", "tags_add", "tags_remove", "rating", "reason"],
                "properties": {
                    "id": {"type": "string"},
                    "category": {"type": "string"},
                    "tags_add": {"type": "array", "items": {"type": "string"}},
                    "tags_remove": {"type": "array", "items": {"type": "string"}},
                    "rating": {"type": "string", "enum": ["safe", "nsfw", "keep"]},
                    "reason": {"type": "string"},
                },
            },
        },
    },
}



#: What an organize request can change, and the answer keys of each.
FIELDS = ("category", "tags", "rating")
_FIELD_KEYS = {"category": ("category",), "tags": ("tags_add", "tags_remove"),
               "rating": ("rating",)}
_NAMES = {"category": "categories", "tags": "tags", "rating": "ratings"}
_ASKS = {
    "category": re.compile(r"\bcategor(?:y|ies|ise|ize|ized|ised)\b|\bfolders?\b", re.I),
    "tags": re.compile(r"\b(?:re-?)?(?:tag|tags|tagged|tagging)\b|#\w", re.I),
    "rating": re.compile(r"\b(?:ratings?|rated?|re-?rate|nsfw|sfw)\b", re.I),
}
_NOT = {
    "category": re.compile(r"\b(?:no|without|not|don'?t|leave(?: the)?|keep(?: the)?)\s+"
                           r"(?:\w+\s+){0,2}categor", re.I),
    "tags": re.compile(r"\b(?:no|without|not|don'?t|leave(?: the)?|keep(?: the)?)\s+"
                       r"(?:\w+\s+){0,2}tags?\b", re.I),
    "rating": re.compile(r"\b(?:no|without|not|don'?t|leave(?: the)?|keep(?: the)?)\s+"
                         r"(?:\w+\s+){0,2}ratings?\b", re.I),
}


def scope(request: str) -> tuple[str, ...]:
    """What the request asks to change: the fields it names ("organize
    these with categories" → category only), else all three, less the ones
    it says to leave ("no tags"). Before, every request got all three, so
    "organize with categories" also added up to 4 tags per item (Dumi,
    17/12)."""
    asked = [f for f in FIELDS if _ASKS[f].search(request or "")
             and not _NOT[f].search(request or "")]
    out = asked or [f for f in FIELDS if not _NOT[f].search(request or "")]
    return tuple(out) or FIELDS


def scope_note(fields: tuple[str, ...]) -> str:
    """The prompt's line for a narrowed request ("" when it asks for all)."""
    if set(fields) == set(FIELDS):
        return ""
    left = [_NAMES[f] for f in FIELDS if f not in fields]
    return (f"Change only the {' and '.join(_NAMES[f] for f in fields)}, as the request "
            f"asks. Leave the {' and '.join(left)} as they are.")


def schema_for(ids: list[str], fields: tuple[str, ...] = FIELDS) -> dict[str, Any]:
    """SCHEMA with ``id`` as one of the item numbers sent, as an integer: a
    small local model under a grammar fills a string id with "" or "},{"
    (see ``wildcard_edit.schema_for``). ``compile_answer`` reads either.
    Keys of the fields out of ``fields`` are left out, so the model can't
    answer them."""
    item = SCHEMA["properties"]["items"]["items"]
    gone = {k for f in FIELDS if f not in fields for k in _FIELD_KEYS[f]}
    props = {k: v for k, v in item["properties"].items() if k not in gone}
    if ids and all(i.isdigit() for i in ids):
        props["id"] = {"type": "integer", "enum": [int(i) for i in ids]}
    elif not gone:
        return SCHEMA
    item = {**item, "properties": props,
            "required": [k for k in item["required"] if k not in gone]}
    top = {"items": {"type": "array", "items": item}}
    if gone:  # the code already knows the scope: no "change" to ask
        return {**SCHEMA, "required": ["items"], "properties": top}
    return {**SCHEMA, "properties": {"change": SCHEMA["properties"]["change"], **top}}


def model_scope(raw: Any, fields: tuple[str, ...]) -> tuple[str, ...]:
    """The fields the model says the request asks for (its ``change``
    answer, written first), within ``fields``. This is how a request in any
    language narrows: ``scope`` only reads English words, so a request it
    can't read leaves all three to the model's pick. Nothing usable keeps
    ``fields``."""
    got = raw.get("change") if isinstance(raw, dict) else None
    picked = tuple(f for f in FIELDS if isinstance(got, list) and f in got and f in fields)
    return picked or fields


SYSTEM_PROMPT = """\
You organize items in a Wildcard Pipeline library. Wildcard Pipeline is a \
ComfyUI extension that builds image-generation prompts from modules: wildcards \
(lists of options, one picked per run), fixed values, combines, derivation \
rules, constraints between wildcards, and bundles of modules.

First, "change": which of "category", "tags" and "rating" the user's request \
asks you to change, whatever language it is written in. A request that names \
only categories gets ["category"]. With no request, or one that names none of \
them ("organize these"), list all three. Leave the others as they are.

Then, for each numbered item, decide (and give its number as "id", e.g. 1):
- category: the one category it belongs in. Prefer the library's existing \
categories, spelled exactly as listed. Propose a new category only when none \
fits; keep it short (one to three words, Title Case). Use "" to leave the \
category as it is. Bundles have no category: always "" for them.
- tags_add: up to 4 short tags to add (subject, genre, style, use). Reuse the \
library's existing tags whenever one fits; a new tag is one or two lowercase \
words. Don't repeat tags the item already has.
- tags_remove: tags the item has that are wrong or duplicates of a better tag. \
Usually none.
- rating: "nsfw" if the item's content is sexual or explicit, "safe" if it \
clearly isn't, "keep" when the current rating is right or you can't tell.
- reason: a few words on why, for the user reviewing your answer.

Group similar items under the same category and tags so the library stays \
consistent. Answer for every item; an item that is already well organized \
gets "" / [] / [] / "keep". Don't add commentary; the output is data for the \
user's own library.\
"""


def item_view(row: dict[str, Any], kind: str, short: str, *,
              category: str, names: dict[str, str]) -> dict[str, Any]:
    """One item as the model sees it."""
    if kind == "bundle":
        summary = describe.summarize("bundle", row.get("children") or [], names=names)
        type_ = "bundle"
    else:
        type_ = str(row.get("type") or "module")
        summary = describe.summarize(type_, row.get("payload") or {}, names=names)
    if len(summary) > _SUMMARY_LEN:
        summary = summary[:_SUMMARY_LEN] + " …"
    tags = [t for t in row.get("tags") or [] if isinstance(t, str) and t.strip()]
    rating = row.get("content_rating") if row.get("content_rating") in RATINGS else "safe"
    desc = _got if isinstance(_got := row.get("description"), str) else ""
    return {
        "id": short, "kind": kind, "type": type_,
        "name": str(row.get("name") or "(unnamed)"),
        "description": re.sub(r"\s+", " ", desc).strip()[:300],
        "category": category, "tags": tags, "rating": rating, "summary": summary,
    }


def library_categories(rows: list[dict[str, Any]]) -> list[str]:
    return [str(c["name"]) for c in rows if isinstance(c.get("name"), str)][
        :_MAX_CATEGORIES_SHOWN]


def build_prompt(*, items: list[dict[str, Any]], categories: list[str],
                 library: list[str], hint: str = "",
                 fields: tuple[str, ...] = FIELDS) -> str:
    lines = [
        f"Library categories: {', '.join(categories)}" if categories
        else "Library categories: none yet",
        f"Library tags: {', '.join(library)}" if library else "Library tags: none yet",
        "",
        f"Items ({len(items)}):",
    ]
    for it in items:
        head = f'{it["id"]}. {it["type"].replace("_", " ")} "{it["name"]}"'
        lines.append(head)
        if it["description"]:
            lines.append(f"   Description: {it['description']}")
        if it["kind"] != "bundle":
            lines.append(f"   Category: {it['category'] or '(none)'}")
        lines.append(f"   Tags: {', '.join(it['tags']) or '(none)'}")
        lines.append(f"   Rating: {it['rating']}")
        lines.append("   Holds: " + it["summary"].replace("\n", "\n          "))
    if hint.strip():
        lines.append("")
        lines.append(f"Request: {hint.strip()}")
    if note := scope_note(fields):
        lines.append(note)
    return "\n".join(lines)


def _clean(raw: Any, limit: int) -> str | None:
    if not isinstance(raw, str):
        return None
    text = re.sub(r"\s+", " ", raw.strip().lstrip("#")).strip(" ,.;\"'")
    if not text or len(text) > limit:
        return None
    return text


def _find(sid: str, by_id: dict[str, dict[str, Any]],
          by_name: dict[str, dict[str, Any]]) -> dict[str, Any] | None:
    """The item an answer's id means: its number ("2", "#2", "item 2",
    "2."), else its name."""
    if sid in by_id:
        return by_id[sid]
    m = re.fullmatch(r"(?:item\s*)?(\d+)\.?(?:\s.*)?", sid, re.I)
    if m and m.group(1) in by_id:
        return by_id[m.group(1)]
    return by_name.get(sid.strip(" \"'").lower())


def compile_answer(
    raw: Any, *, items: list[dict[str, Any]], categories: list[str], library: list[str],
    request: str = "", fields: tuple[str, ...] | None = None,
) -> dict[str, Any]:
    """``fields`` (default: ``scope(request)``) are what may change; an
    answer about anything else is dropped. Returns
    ``{"changes": [...], "new_categories": [...], "skipped": [...]}``.

    Each change: ``{"id", "category": {"name", "new"} | None,
    "tags_add": [{"tag", "new"}], "tags_remove": [str], "rating": str | None,
    "reason"}``. Only items with at least one real change are listed.
    Raises ValueError when the answer isn't the expected shape.
    """
    if not isinstance(raw, dict) or not isinstance(raw.get("items"), list):
        raise ValueError("the model's answer had no items")
    by_id = {it["id"]: it for it in items}
    cat_by_lower = {c.lower(): c for c in categories}
    tag_by_lower: dict[str, str] = {}
    for t in library:
        tag_by_lower.setdefault(t.lower(), t)
    for it in items:
        for t in it["tags"]:
            tag_by_lower.setdefault(t.lower(), t)
    changes: list[dict[str, Any]] = []
    skipped: list[dict[str, str]] = []
    seen: set[str] = set()
    new_cats: dict[str, str] = {}
    by_name = {it["name"].strip().lower(): it for it in items}
    entries = [e for e in raw["items"] if isinstance(e, dict)]
    # One answer per item, in order: the n-th answer is the n-th item even
    # when its id isn't the number (small models write the name, "item 2").
    fields = scope(request) if fields is None else fields
    if request.strip():  # with no request there is nothing for "change" to read
        fields = model_scope(raw, fields)
    in_order = len(entries) == len(items)
    guessed = 0
    for pos, entry in enumerate(entries):
        sid = str(entry.get("id", "")).strip().lstrip("#")
        it = _find(sid, by_id, by_name)
        if it is None and in_order:
            it = items[pos]
            guessed += 1
        if it is not None:
            sid = it["id"]
        if it is None:
            skipped.append({"text": sid or "?", "reason": "no such item"})
            continue
        if sid in seen:
            continue
        seen.add(sid)
        change: dict[str, Any] = {"id": sid, "category": None, "tags_add": [],
                                  "tags_remove": [], "rating": None,
                                  "reason": _clean(entry.get("reason"), 200) or ""}
        if it["kind"] != "bundle" and "category" in fields:
            cat = _clean(entry.get("category"), MAX_CATEGORY_LEN)
            if cat and cat.lower() != (it["category"] or "").lower():
                known = cat_by_lower.get(cat.lower()) or new_cats.get(cat.lower())
                if known is None:
                    new_cats[cat.lower()] = cat
                change["category"] = {"name": known or cat,
                                      "new": cat.lower() not in cat_by_lower}
        have = {t.lower() for t in it["tags"]}
        adds = _got if "tags" in fields and isinstance(_got := entry.get("tags_add"), list) \
            else []
        added: set[str] = set()
        for t in adds:
            tag = _clean(t, describe.MAX_TAG_LEN)
            if tag is None or tag.lower() in have or tag.lower() in added:
                continue
            added.add(tag.lower())
            known = tag_by_lower.get(tag.lower())
            change["tags_add"].append({"tag": known or tag.lower(), "new": known is None})
            if len(change["tags_add"]) >= MAX_TAGS_ADD:
                break
        removes = _got if "tags" in fields \
            and isinstance(_got := entry.get("tags_remove"), list) else []
        exact = {t.lower(): t for t in it["tags"]}
        for t in removes:
            tag = _clean(t, describe.MAX_TAG_LEN)
            if tag and tag.lower() in exact and tag.lower() not in added:
                real = exact[tag.lower()]
                if real not in change["tags_remove"]:
                    change["tags_remove"].append(real)
        rating = entry.get("rating") if "rating" in fields else None
        rating, change["tags_remove"], held = ai_ratings.keep_nsfw(
            it["rating"], it["tags"], rating if rating in RATINGS else None,
            change["tags_remove"], request)
        skipped += [{"text": it["name"], "reason": h} for h in held]
        if it["rating"] == "safe" and ai_ratings.nsfw_tagged(
                [a["tag"] for a in change["tags_add"]]):
            rating = "nsfw"
        if rating in RATINGS and rating != it["rating"]:
            change["rating"] = rating
        if change["category"] or change["tags_add"] or change["tags_remove"] or change["rating"]:
            changes.append(change)
    if not seen or (guessed == len(entries) and not changes):
        # Every id empty or unknown and nothing to change: it said nothing
        # about these items, which "Nothing to change" would hide.
        raise ValueError("it named none of the items")
    return {
        "changes": changes,
        "new_categories": sorted(new_cats.values(), key=str.lower),
        "skipped": skipped,
    }


"""The request as a checklist (``plan["spec"]``): what the pack must meet.

One short model call (``SPEC_SYSTEM`` / ``SPEC_SCHEMA``, or ``from_request``
when it fails) turns the request into lines the user can read and edit on
the Describe step. The planner is told to meet every line, every item call
reads them (``build.worker_context``), and ``check_spec`` checks each one on
the plan and on the built pack's sample prompts, as plan-owned notes.
"""
from __future__ import annotations

import re
from typing import Any

from engine.ai.pack._common import _clean
from engine.ai.pack.graph import _content_words, _stems
from engine.ai.pack.request_needs import _clauses, _named, _slot_words, request_needs

SPEC_KINDS = ("subject", "part", "rule", "share", "style", "other")
MAX_LINES = 16
MAX_TEXT = 200
#: A check note starts with this, so the Build step and the owners know it.
CHECK_PREFIX = "Checklist"

SPEC_SYSTEM = (
    "You turn a request for a prompt pack (wildcards and rules that write image prompts) "
    "into a short checklist the finished pack must meet. One line per thing the request "
    "asks for, in the request's own words where you can: the subject and world "
    "(kind subject), each part that varies (part), each rule between parts, such as "
    "'elves never carry guns' (rule), each share or count, such as 'a hat 30% of the "
    "time' (share), the look or style (style), anything else it asks (other). Only what "
    "the request says or plainly means: never add parts, rules or details of your own. "
    "Each line is short and can be checked on the pack. Write in English.")

SPEC_SCHEMA: dict[str, Any] = {
    "type": "object", "additionalProperties": False, "required": ["lines"],
    "properties": {"lines": {
        "type": "array", "maxItems": MAX_LINES,
        "items": {
            "type": "object", "additionalProperties": False, "required": ["kind", "text"],
            "properties": {
                "kind": {"type": "string", "enum": list(SPEC_KINDS)},
                "text": {"type": "string", "maxLength": MAX_TEXT},
            },
        },
    }},
}


def spec_prompt(request: str) -> str:
    return f"The request:\n{request.strip()}\n\nWrite its checklist."


#: A line about how the prompt is written (tags vs sentences) for a model
#: family or checkpoint.
_REGISTER = re.compile(
    r"^(?=.*\b(?:danbooru|booru|tags?|sentences?|natural language|prose|phrasing|captions?)\b)"
    r"(?=.*\b(?:pony|flux|sdxl|sd ?1\.?5|sd ?3|illustrious|noob\w*|checkpoints?|models?|"
    r"phrasing|written|writing|format)\b)", re.I)


#: Words about the pack itself, not what its prompts show: a part line made
#: only of these ("a prompt template that accepts the two wildcards", "each
#: part that varies") names nothing a slot could pick.
_META = {"prompt", "prompts", "template", "templates", "wildcard", "wildcards", "preset",
         "presets", "pack", "part", "parts", "varies", "vary", "varying", "slot", "slots",
         "accepts", "accept", "two", "three", "item", "items", "rule", "rules", "image",
         "images", "pick", "picks", "picked", "random", "randomly", "different", "variable",
         "variables", "list", "lists", "set", "sets", "value", "values", "builder", "node"}
#: "The subject is typed in by the user": a run-time input, not a slot.
_GIVEN_LINE = re.compile(r"\b(?:typed?|given|supplied|provided|user'?s? own|injector|"
                         r"i (?:type|give|pick|choose))\b", re.I)
_LOOK = re.compile(r"\b(?:style|styled|look|aesthetic|art ?style)\b", re.I)


def _part_kind(text: str, kind: str) -> str:
    """A subject or part line's kind once the pack's own words are out:
    ``style`` for a look ("an anime-style preset"), ``other`` for a line
    that names no content or a run-time input. Those lines were checked
    as parts, and "no slot of the plan names it" came back after every
    plan repair (34 of the Qwen 4 runs' stuck findings)."""
    if _GIVEN_LINE.search(text):
        return "other"
    words = [w for w in _content_words(text) if w.lower() not in _META]
    if not words:
        return "other"
    if _LOOK.search(text) and re.search(r"\bpresets?\b", text, re.I):
        return "style"
    return kind


def parse_spec(raw: Any) -> list[dict[str, str]]:
    """Checked lines ``{id, kind, text}``; ids ``s1``… are kept when sent
    back, so an edited line stays the same line."""
    if isinstance(raw, dict):
        raw = raw.get("lines")
    out: list[dict[str, str]] = []
    seen: set[str] = set()
    for row in raw if isinstance(raw, list) else []:
        if isinstance(row, str):
            row = {"text": row}
        if not isinstance(row, dict):
            continue
        text = _clean(row.get("text"), MAX_TEXT)
        if not text or text.lower() in seen:
            continue
        seen.add(text.lower())
        kind = row.get("kind") if row.get("kind") in SPEC_KINDS else "other"
        if kind in ("subject", "part") and _REGISTER.search(text):
            # "Tags (for Pony checkpoints)" is how the prompt is written, not
            # a part a slot picks: as a part it asked for a "Phrasing" slot
            # that printed "sentences" (Qwen 4 smoke #11, 2026-12-15).
            kind = "style"
        if kind in ("subject", "part"):
            kind = _part_kind(text, str(kind))
        sid = row.get("id")
        sid = sid if isinstance(sid, str) and re.fullmatch(r"s\d{1,3}", sid) else ""
        out.append({"id": sid, "kind": str(kind), "text": text})
        if len(out) >= MAX_LINES:
            break
    used = {x["id"] for x in out if x["id"]}
    n = 0
    for x in out:
        if not x["id"]:
            n += 1
            while f"s{n}" in used:
                n += 1
            x["id"] = f"s{n}"
            used.add(x["id"])
    return out


_RULE = re.compile(r"\b(never|only|without|except|unless|match|goes? with|no \w+ (?:in|with|"
                   r"for|on|when))\b", re.I)
_SHARE = re.compile(r"\d{1,2}\s*(?:%|percent)|\b(sometimes|occasionally|now and then|"
                    r"every|each|always)\b", re.I)


def from_request(request: str) -> list[dict[str, str]]:
    """The checklist made in code, one line per clause, when the model's
    call fails: rougher, but every line is the user's own words."""
    rows = []
    for clause in _clauses(request):
        if len(_content_words(clause)) < 1:
            continue
        kind = "rule" if _RULE.search(clause) else "share" if _SHARE.search(clause) \
            else "other"
        rows.append({"kind": kind, "text": clause})
    return parse_spec(rows)


async def make_spec(complete: Any, request: str) -> list[dict[str, str]]:
    """``run_pack``'s checklist: the model's (``complete`` as in ``run.py``),
    or ``from_request`` when the call fails or comes back empty."""
    try:
        answer = await complete(system=SPEC_SYSTEM, user=spec_prompt(request),
                                schema=SPEC_SCHEMA, schema_name="pack_spec", temperature=0.3,
                                max_tokens=1500, quick=True)
        spec = parse_spec(answer)
    except Exception:  # noqa: BLE001 - the code's checklist stands in
        spec = []
    return spec or from_request(request)


def spec_note(spec: list[dict[str, str]]) -> str:
    """The planner's copy of the checklist."""
    if not spec:
        return ""
    return ("The user checked this list of what the pack must meet. Meet EVERY line (a rule "
            "line needs a relation between the parts it names, a share line the share, a "
            "part line a slot), and add nothing the list and the request don't ask for:\n"
            + "\n".join(f"- {x['text']}" for x in spec))


def changed_note(spec: list[dict[str, str]]) -> str:
    """Sent with a refine when the user edited the checklist."""
    return "The user changed the checklist. " + spec_note(spec)


def _words_in(text: str, line: str) -> bool:
    low = {s for w in re.findall(r"[a-z]+", text.lower()) for s in _stems(w)}
    return any(_stems(w) & low for w in _content_words(line))


def _item_names(plan: dict[str, Any]) -> str:
    """The plan items' names, variables and descriptions: a part line
    ("a weather wildcard") is met by the item that IS the part, since its
    options print rain or fog, never the word weather."""
    bits: list[str] = []
    for it in plan.get("items") or []:
        if isinstance(it, dict):
            for k in ("name", "variable", "var", "about", "description"):
                v = it.get(k)
                if isinstance(v, str):
                    bits.append(v.replace("_", " ").replace("$", " "))
    return " \n".join(bits)


#: A line asking that a narrowed pick never comes out empty ("the narrowed
#: colour set must never come out empty"): the code gives every narrowed
#: wildcard a fallback, so it is met, and reading its "never" as a rule
#: clause filed a finding nothing could fix (Qwen 4 run of 17/12, #09).
_NEVER_EMPTY = re.compile(
    r"\b(?:never|not|no)\b.{0,40}\b(?:empty|blank|nothing left|no options?)\b"
    r"|\b(?:always|still)\b.{0,30}\b(?:something|an option|a pick|a value)\b",
    re.I,
)


def check_spec(plan: dict[str, Any], prompts: list[str] | None = None) -> list[str]:
    """Checklist lines the plan or the built pack doesn't meet, as notes
    starting ``CHECK_PREFIX``. A rule or share line is checked on the
    plan's relations and slots (``request_needs`` on that line alone); a
    subject or part line needs a slot or item that names it, or a word of
    it in the sample ``prompts`` (when given). Item plans (no graph) check
    part lines on their items' names and the prompts."""
    spec = parse_spec(plan.get("spec"))
    graph = plan.get("graph") if isinstance(plan.get("graph"), dict) else None
    shown = " \n".join(prompts or [])
    names = _item_names(plan)
    out: list[str] = []
    for line in spec:
        text = line["text"]
        if _NEVER_EMPTY.search(text):
            continue
        if graph and graph.get("slots"):
            needs = request_needs(graph, text)
            if needs:
                out.append(f"{CHECK_PREFIX}: \"{text}\" isn't met yet: {needs[0]['text']}")
                continue
            if line["kind"] in ("subject", "part"):
                named = _named(text, _slot_words(graph))
                if not named and not (names and _words_in(names, text)) \
                        and not (shown and _words_in(shown, text)):
                    out.append(f"{CHECK_PREFIX}: \"{text}\": no slot of the plan names it"
                               + (" and no sample prompt shows it" if shown else "")
                               + "; add the slot or the words")
        elif line["kind"] in ("subject", "part") and shown and not _words_in(shown, text) \
                and not (names and _words_in(names, text)):
            out.append(f"{CHECK_PREFIX}: \"{text}\": no sample prompt shows it")
    return out

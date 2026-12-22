"""The chat's `library_health` and `remember` tools.

`library_health` reads the same scan as the Library health page
(`engine/health.py`), so "what's wrong with my library?" has an answer, and
says how each kind of finding is fixed. `remember` proposes a line for the
"About my library" note (`engine/ai/note.py`), the one setting the model can
see: always a card, never applied by itself, and no other setting has a
tool. Mixed into `chat.Library`. See `/pr-drafts/ai-assistant-abd-2026-12-22.md`.
"""
from __future__ import annotations

import re
from typing import Any

from engine import health
from engine.ai import adult, safety
from engine.ai import note as ai_note

#: Findings one call lists in all, and per check when it lists every check.
MAX_FINDINGS = 40
PER_CHECK = 6
#: The longest line `remember` adds: a rule, not a paragraph.
MAX_LINE = 200

#: How each check is fixed, for the model. Checks without one are for the
#: page's own buttons (delete, update).
FIXES: dict[str, str] = {
    "missing_ref": "read the item, then edit THAT item (edit_combine for a combine, edit_options "
                   "for a wildcard): point the @{…} at a wildcard that exists or take it out. A "
                   "new wildcard of the same name gets another id, so making one fixes nothing",
    "constraint_missing_wildcard": "ask which wildcard it should use; if none, the user can "
                                   "delete it",
    "constraint_stale_rule": "read the constraint and the wildcard, then edit_constraint: "
                             "rename the rule to what the option or tag is called now, or "
                             "remove it",
    "bundle_missing_bundle": "edit_bundle: remove the missing part",
    "empty_bundle": "ask what it should hold; if nothing, the user can delete it",
    "wildcard_dead": "add options or raise a weight above 0",
    "unset_read": "rename the variable to one that is set, or make the item that sets it; it is "
                  "fine as it is when a node on the canvas sets it",
    "unnamed": "read it and give it a name with update_info",
    "duplicate_name": "rename one with update_info so the names say how they differ",
    "same_options": "ask which one to keep; point references at it before the other goes",
    "duplicate_options": "edit_options: remove the repeat and, if it should come up more, raise "
                         "the weight of the one that stays",
    "zero_weight": "ask whether the options should roll; then edit_options sets a weight or "
                   "removes them",
    "shared_variable": "fine when only one is used at a time; else give one its own variable, "
                       "and change what reads it",
    "tag_once": "edit_tags when it is a typo of another tag",
    "unread_variable": "add the variable to the template or combine that should print it",
    "unused": "nothing breaks; an item placed only on a canvas can show here too",
    "bundle_detached": "open the bundle; its copies still run",
    "bundle_outdated": "open the bundle to take the library's version",
    "empty_category": "the user can delete it on the Library health page",
    "newer_format": "update the extension, then install it again",
}


_WORD = re.compile(r"[^\W\d_]{3,}")
#: Asks for it, or says yes to an offer to.
_ASKED = re.compile(r"\b(?:remember|from now on|keep in mind|don'?t forget|about my library|note)\b"
                    r"|^\s*(?:yes|yeah|sure|ok(?:ay)?|please)\b", re.I)
_SMALL = frozenset("the and for with that this from are was have has not but you your our can all "
                   "when want like prefer always never use used remember now please".split())


def _stems(text: str) -> set[str]:
    return {w[:4] for w in _WORD.findall(text.lower()) if w not in _SMALL}


def made_up(line: str, said: str) -> bool:
    """Whether a line to remember is not what the user said: under half of
    its words are in their message. Qwen 4 on 22/12/2026 answered "the
    pictures came out amazing" with three such cards ("I prefer
    Danbooru-style tags"). A message that asks to remember may mean an
    earlier one, and scripts without spaces can't be told this way."""
    if not said.strip() or _ASKED.search(said) \
            or sum(ord(c) > 0x2E7F for c in said) * 4 > len(said):
        return False
    words = _stems(line)
    return bool(words) and len(words & _stems(said)) * 2 < len(words)


class CareTools:
    """`library_health` and `remember`, for `chat.Library`."""

    #: Findings the user ignored on the Library health page, and the note as
    #: it is in Settings now (set by the route).
    health_ignored: set[str] = frozenset()  # type: ignore[assignment]
    library_note: str = ""
    user_text: str = ""

    def library_health(self, args: dict[str, Any]) -> str:
        want = str(args.get("check") or "").strip().lower()
        level = str(args.get("level") or "").strip().lower()
        titles = {t.lower(): c for c, (_s, t) in health.CHECKS.items()}
        want = titles.get(want, want)
        if want and want not in health.CHECKS:
            raise ValueError(f"no check {want[:40]!r}; checks: {', '.join(health.CHECKS)}")
        if level and level not in (health.PROBLEM, health.WARNING, health.TIDY):
            raise ValueError("level is problem, warning or tidy")
        rows: list[dict[str, Any]] = [
            r for _k, r in self._saved_rows()]  # type: ignore[attr-defined]
        ids = {r.get("id") for r in rows}
        found = health.scan_library(
            [m for i, m in self.modules.items() if i in ids],  # type: ignore[attr-defined]
            [x for i, x in self.bundles.items() if i in ids],  # type: ignore[attr-defined]
            [t for i, t in self.templates.items() if i in ids],  # type: ignore[attr-defined]
            list(self.category_rows.values()))  # type: ignore[attr-defined]
        found = [f for f in found if f["key"] not in self.health_ignored]
        n = health.counts(found)
        head = (f"Library health: {n['problem']} problems, {n['warning']} warnings, "
                f"{n['tidy']} to tidy up (findings the user ignored left out)")
        shown = [f for f in found if (not want or f["check"] == want)
                 and (not level or f["severity"] == level)]
        if not shown:
            return head + ("\nnothing to list" if not found else
                           "\nnone of that kind; {} lists every kind")
        by: dict[str, list[dict[str, Any]]] = {}
        for f in shown:
            by.setdefault(f["check"], []).append(f)
        lines = [head]
        left = MAX_FINDINGS
        for check, group in by.items():
            severity, title = health.CHECKS[check]
            lines.append(f"{check} ({severity}, {len(group)}): {title}. Fix: {FIXES[check]}")
            take = min(len(group), left if want else min(left, PER_CHECK))
            for f in group[:take]:
                item = f["item"]
                name = safety.strip_invisible(item["name"])[:60] or "(unnamed)"
                chip = (f"[[{item['id']}#{name}]]" if item["kind"] in
                        ("module", "bundle", "template") else f"{item['kind']} {name}")
                also = ", ".join(f"[[{o['id']}#{safety.strip_invisible(o['name'])[:60]}]]"
                                 for o in f.get("others") or []
                                 if o.get("kind") in ("module", "bundle"))
                lines.append(f"- {chip}: {safety.strip_invisible(f['detail'])[:240]}"
                             + (f" With: {also}" if also else ""))
            left -= take
            if take < len(group):
                lines.append(f"- and {len(group) - take} more"
                             + ("" if want else f'; {{"check": "{check}"}} lists them'))
        return "\n".join(lines)

    def remember(self, args: dict[str, Any]) -> dict[str, Any]:
        """A line for the note, or the note rewritten. Later cards of the
        answer build on this one."""
        was = ai_note.clean(self.library_note)
        whole = ai_note.tidy(args.get("note"))
        line = re.sub(r"\s+", " ", ai_note.tidy(args.get("line"))).strip()
        line = re.sub(r"^[-*•]\s+", "", line)
        if not line and not whole:
            raise ValueError("give line: one short sentence to remember")
        if whole:
            now, line = whole, ""
            if len(now) > ai_note.MAX_CHARS:
                raise ValueError(f"the note is {len(now)} characters; at most "
                                 f"{ai_note.MAX_CHARS}, make it shorter")
        else:
            if len(line) > MAX_LINE:
                raise ValueError(f"that line is {len(line)} characters; say it in at most "
                                 f"{MAX_LINE}")
            if made_up(line, self.user_text):
                raise ValueError("the user didn't say that in this message; only what they ask "
                                 "to remember goes in the note, in their own words. Leave it "
                                 "and answer them")
            if line.lower().rstrip(".") in was.lower():
                raise ValueError("that changes nothing: the note already says it")
            now = f"{was}\n{line}" if was else line
            if len(now) > ai_note.MAX_CHARS:
                raise ValueError(
                    f"the note is full ({len(was)} of {ai_note.MAX_CHARS} characters). Send note "
                    "instead: the whole note rewritten shorter, with this line in it and nothing "
                    f"that still holds left out. It says now:\n{was}")
        if now == was:
            raise ValueError("that changes nothing: the note already says it")
        refused = adult.refused_request(now)
        if refused:
            raise ValueError(refused)
        self.library_note = now
        told = "Counts from your next chat on; this chat already knows it."
        return {
            "title": "Remember this" if line else "Rewrite About my library",
            "summary": f"About my library · {len(now)} of {ai_note.MAX_CHARS} characters",
            "preview": [line] if line else now.split("\n"),
            "warnings": [told], "notes": [told],
            "op": {"op": "note", "kind": "note", "line": line, "before": was, "after": now},
        }

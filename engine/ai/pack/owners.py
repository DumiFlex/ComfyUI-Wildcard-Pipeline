"""Who can fix a check finding: the plan, the item's own options, or the
code (research F5/F10, `pr-drafts/ai-harness-deepseek-research-2026-11-24.md`).

The engine files a warning under the instance that warned, usually the
TARGET wildcard of a rule. A dead end that two rules cause then went to
that wildcard's rebuild, which can't change a rule: all 9 failures of the
30/10 Watchwright 9B run were "Fix with AI did nothing" for this reason.

- ``plan``: a rule, a read, a slot or an axis has to change. Sent to the
  planner (the manager's "Fix in the plan"), never to an item rebuild.
- ``slot``: the item's own text is wrong (an overlap, a repeat, a missing
  tag). The item is rebuilt with it as the note.
- ``code``: the builder made it and no model answer changes it. Logged,
  never offered as a fix.
"""
from __future__ import annotations

import re
from typing import Any

OWNERS = ("plan", "slot", "code")

#: Findings a rule, a read or the plan's shape causes, whichever item
#: they are filed under.
_PLAN = re.compile(
    r"rules out every option|fallback|excludes? all|leaves? .* nothing|no option of weight"
    r"|never (?:applied|fired)|rule broken|partial reach|matched fewer"
    r"|doesn't read \$|nothing reads|isn't in the pack|changes nothing|has no rules"
    r"|was never set|always holds the same text|reads \$[\w, $]+, which no run set"
    r"|loosen one of them|two ratings at once",
    re.I)
#: Findings only the code can change: a model answer gives the same.
_CODE = re.compile(
    r"runs? failed|the code writes|rebuild gives the same|shows \{ \} or @\{ \}"
    r"|the Assembler can't make|Model quality",
    re.I)


def owner_of(plan: dict[str, Any], key: str | None, text: str,
             built: dict[str, Any] | None = None) -> str:
    """``plan``, ``slot`` or ``code`` for one finding (``key`` None: a
    pack-wide note)."""
    if _CODE.search(text):
        return "code"
    if key is None:
        # "Not built: X" is the item's to retry; every other note is about
        # how the pack fits together.
        return "slot" if text.startswith("Not built") else "plan"
    item = next((i for i in plan.get("items") or [] if i.get("key") == key), None)
    if item is None:
        return "plan"
    if item.get("kind") == "library":
        # A library item is the user's own: only the plan can stop using it.
        return "plan"
    graph_plan = isinstance(plan.get("graph"), dict)
    if graph_plan:
        from engine.ai.pack import graph as pack_graph
        if pack_graph.is_wired(plan, key):
            # The code writes it from the graph: only a plan change moves it.
            return "plan"
    if _PLAN.search(text):
        return "plan"
    return "slot"


def with_owners(plan: dict[str, Any], report: dict[str, Any],
                built: dict[str, Any] | None = None) -> dict[str, Any]:
    """``report`` with ``owners`` ({key: [owner per problem]}),
    ``note_owners`` ([owner per note]) and ``findings`` ([{key, text,
    owner}], problems then notes) added."""
    owners = {k: [owner_of(plan, k, t, built) for t in ps]
              for k, ps in (report.get("problems") or {}).items()}
    note_owners = [owner_of(plan, None, t, built) for t in report.get("notes") or []]
    findings = [{"key": k, "text": t, "owner": o}
                for k, ps in (report.get("problems") or {}).items()
                for t, o in zip(ps, owners[k], strict=True)]
    findings += [{"key": None, "text": t, "owner": o}
                 for t, o in zip(report.get("notes") or [], note_owners, strict=True)]
    return {**report, "owners": owners, "note_owners": note_owners, "findings": findings}


def split(report: dict[str, Any] | None) -> dict[str, dict[str, list[str]]]:
    """The report's item problems by owner: ``{owner: {key: [text]}}``,
    with pack-wide plan notes under the key ``""``."""
    out: dict[str, dict[str, list[str]]] = {o: {} for o in OWNERS}
    for f in (report or {}).get("findings") or []:
        out[f["owner"]].setdefault(f["key"] or "", []).append(f["text"])
    return out

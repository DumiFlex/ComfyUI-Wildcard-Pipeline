"""The plan loop: a graph plan is checked in code before anything is built
(``check_plan``), and what fails goes back to the planner, which answers
with EDIT OPERATIONS on the plan (``OPS_SCHEMA``) instead of writing the
whole graph again (research F6, P3/P4: a repair from a clean prefix fixes
more and breaks less than a regenerated plan).

``apply_ops`` applies the operations to the plan's graph and says which
couldn't be applied; those go back with the next round. ``plan_loop``
runs at most ``MAX_ROUNDS`` rounds and stops on a clean check, an empty
answer or a round that changed nothing.
"""
from __future__ import annotations

import copy
from typing import Any

from engine.ai.pack._common import _obj
from engine.ai.pack.graph import (
    FIXED_SCHEMA,
    RELATION_SCHEMA,
    SLOT_SCHEMA,
    TEMPLATE_SCHEMA,
    graph_answer,
)

MAX_ROUNDS = 3
MAX_FINDINGS = 20

_S: dict[str, Any] = {"type": "string", "maxLength": 300}

OPS_SCHEMA: dict[str, Any] = _obj({
    "note": {"type": "string", "maxLength": 400},
    "remove_slots": {"type": "array", "items": _S},
    "replace_slots": {"type": "array", "items": SLOT_SCHEMA},
    "add_slots": {"type": "array", "items": SLOT_SCHEMA},
    "remove_relations": {"type": "array", "items": {"type": "integer"}},
    "add_relations": {"type": "array", "items": RELATION_SCHEMA},
    "remove_fixed": {"type": "array", "items": _S},
    "add_fixed": {"type": "array", "items": FIXED_SCHEMA},
    "set_template": {"type": "array", "maxItems": 1, "items": TEMPLATE_SCHEMA},
})

OPS_RULES = (
    "Answer with EDIT OPERATIONS on the plan, never the whole plan again. Change only "
    "what fixes the problems; everything you don't name stays as it is. "
    "remove_slots: slot names to take out (their relations go too). "
    "replace_slots: a slot written again in full under its SAME name (to change its axes, "
    "count, what, show, hold or sometimes_none). add_slots: new slots. "
    "remove_relations: relation numbers from the list. add_relations: new relations, "
    "naming only slots, axes and values the plan has (or that you add in this answer). "
    "set_template: the template written again, at most once. "
    "note: one short line on what you changed. Leave every list empty when the plan is "
    "right as it is and say why in note.")


def _relation_line(n: int, r: dict[str, Any]) -> str:
    dst = r.get("to") or {}
    src = r["from"]
    head = f"{src['slot']}" + (f".{src['axis']}" if src.get("axis") else "") \
        + (f"={src['value']}" if src.get("value") else "")
    tail = ""
    if dst.get("slot"):
        tail = f" -> {dst['slot']}" + (f".{dst['axis']}" if dst.get("axis") else "") \
            + (f"={dst['value']}" if dst.get("value") else "")
    elif r.get("var"):
        tail = f" -> ${r['var']} \"{r.get('text', '')}\""
    words = f" words: {', '.join(r['words'])}" if r.get("words") else ""
    return f"{n}. {r['kind']}: {head}{tail}{words}"


def plan_outline(plan: dict[str, Any]) -> str:
    """The plan as the ops prompt shows it: slots with axes, numbered
    relations, fixed values and the template order."""
    g = plan["graph"]
    lines = ["The plan now:", "Slots:"]
    for s in g["slots"]:
        axes = "; ".join(f"{a['name']}: {', '.join(a['values'])}" for a in s["axes"]) \
            or "no axes"
        extra = [f"show {s['show']}"]
        if s.get("hold"):
            extra.append("hold")
        if s.get("sometimes_none"):
            extra.append(f"sometimes_none {s['sometimes_none']}")
        lines.append(f"- {s['name']} (${s['var']}, {', '.join(extra)}): {axes}")
    if g["fixed"]:
        lines.append("Fixed values: " + ", ".join(f"{f['name']} (${f['var']})" for f in g["fixed"]))
    lines.append("Relations:" if g["relations"] else "Relations: none")
    lines += [_relation_line(n, r) for n, r in enumerate(g["relations"], 1)]
    t = g["template"]
    order = ", ".join("$" + v for v in t.get("order") or [])
    lines.append(f"Template: lead \"{t.get('lead', '')}\", order {order}, "
                 f"tail \"{t.get('tail', '')}\"")
    lines += [f"Template {k}: \"{t[k]}\"" for k in ("text", "sound", "music") if t.get(k)]
    return "\n".join(lines)


def ops_prompt(plan: dict[str, Any], findings: list[str], errors: list[str] | None = None,
               *, tested: bool = False) -> str:
    """The rejected-submit message: what failed, the plan as it is, and how
    to answer. ``tested``: the findings come from the built pack's test run."""
    parts = ["The built pack was tested on the engine. These problems come from the plan "
             "(its slots, axes, rules or template), so only a plan change fixes them:"
             if tested else
             "Your plan was checked before building and these problems were found:"]
    parts += [f"- {t}" for t in findings[:MAX_FINDINGS]]
    if errors:
        parts.append("These operations from your last answer couldn't be applied:")
        parts += [f"- {e}" for e in errors[:MAX_FINDINGS]]
    parts += ["", plan_outline(plan), "", OPS_RULES]
    return "\n".join(parts)


MAX_APPLIED = 12


def applied_note(plan: dict[str, Any] | None) -> str:
    """What the code changed in the planner's last answer before it was
    shown (``plan["applied"]``, research F3): said to the planner with the
    next request, so it builds on the plan as it is and can undo a change
    it disagrees with, instead of the code rewriting it silently."""
    lines = [str(x) for x in (plan or {}).get("applied") or [] if str(x).strip()]
    if not lines:
        return ""
    return ("The code changed your last plan before showing it (the plan above is the "
            "result). Keep these changes, or undo one that is wrong and say why:\n"
            + "\n".join(f"- {x}" for x in lines[:MAX_APPLIED]))


def _named(rows: list[dict[str, Any]], name: Any) -> int:
    low = str(name or "").strip().lower()
    for i, r in enumerate(rows):
        if str(r.get("name", "")).lower() == low or ("$" + str(r.get("var", ""))).lower() == low \
                or str(r.get("var", "")).lower() == low:
            return i
    return -1


def apply_ops(plan: dict[str, Any], answer: Any) -> tuple[dict[str, Any], list[str], bool]:
    """``(raw graph answer, errors, changed)``: the plan's graph in the
    model's shape (``graph_answer``) with the operations applied, what
    couldn't be applied, and whether anything changed. Compile the raw
    answer with ``compile_graph_plan(raw, previous=plan, …)``."""
    raw = graph_answer(plan)
    before = copy.deepcopy(raw)
    errors: list[str] = []
    ops = answer if isinstance(answer, dict) else {}

    def rows(key: str) -> list[Any]:
        got = ops.get(key)
        return got if isinstance(got, list) else []

    rels = raw["relations"]
    drop = set()
    for n in rows("remove_relations"):
        if isinstance(n, int) and not isinstance(n, bool) and 1 <= n <= len(rels):
            drop.add(n - 1)
        else:
            errors.append(f"remove_relations: there is no relation {n}")
    raw["relations"] = rels = [r for i, r in enumerate(rels) if i not in drop]

    for name in rows("remove_slots"):
        i = _named(raw["slots"], name)
        if i < 0:
            errors.append(f"remove_slots: there is no slot {name}")
            continue
        gone = raw["slots"].pop(i)
        names = {gone["name"].lower(), str(gone.get("var", "")).lower()}
        raw["relations"] = rels = [r for r in rels if str(r.get("from_slot", "")).lower()
                                   not in names and str(r.get("to_slot", "")).lower() not in names]
        raw["template"]["order"] = [v for v in raw["template"]["order"]
                                    if str(v).lower().lstrip("$") not in names]

    for slot in rows("replace_slots"):
        i = _named(raw["slots"], slot.get("name") if isinstance(slot, dict) else None)
        if not isinstance(slot, dict) or i < 0:
            name = slot.get("name") if isinstance(slot, dict) else slot
            errors.append(f"replace_slots: there is no slot {name} (use add_slots for a new one)")
            continue
        raw["slots"][i] = slot

    for slot in rows("add_slots"):
        if not isinstance(slot, dict) or not str(slot.get("name", "")).strip():
            errors.append("add_slots: a slot needs a name")
            continue
        if _named(raw["slots"], slot["name"]) >= 0:
            errors.append(f"add_slots: {slot['name']} is already a slot (use replace_slots)")
            continue
        raw["slots"].append(slot)
        if slot.get("show", "prompt") == "prompt" and slot["name"] not in raw["template"]["order"]:
            raw["template"]["order"].append(slot["name"])

    raw["relations"].extend(r for r in rows("add_relations") if isinstance(r, dict))

    for name in rows("remove_fixed"):
        i = _named(raw["fixed"], name)
        if i < 0:
            errors.append(f"remove_fixed: there is no fixed value {name}")
            continue
        raw["fixed"].pop(i)
    for f in rows("add_fixed"):
        if isinstance(f, dict) and _named(raw["fixed"], f.get("name")) < 0:
            raw["fixed"].append(f)

    tpl = rows("set_template")
    if tpl and isinstance(tpl[0], dict):
        raw["template"] = {**raw["template"], **tpl[0]}
    return raw, errors, raw != before


def check_plan(plan: dict[str, Any], library: list[dict[str, Any]] | None = None,
               request: str = "") -> list[str]:
    """The static gate, no seeds: the plan review's fix-level findings, the
    checklist lines the plan doesn't meet, and relations the compile had to
    drop."""
    from engine.ai.pack.review import review_plan
    from engine.ai.pack.spec import check_spec
    out = [f["text"] for f in review_plan(plan, library, request=request) if f["level"] == "fix"]
    out += check_spec(plan)
    graph = plan.get("graph") or {}
    out += [f"A relation names what the plan doesn't have: {d}"
            for d in [*(plan.get("bad_refs") or []), *(graph.get("dropped") or [])]]
    return list(dict.fromkeys(out))


async def plan_loop(
    complete: Any, plan: dict[str, Any], *, compile_raw: Any, system: str,
    history: list[tuple[str, Any]], library: list[dict[str, Any]] | None = None,
    request: str = "", findings: list[str] | None = None, rounds: int = MAX_ROUNDS,
    log: list[str] | None = None, step: Any = None,
) -> tuple[dict[str, Any], list[tuple[str, Any]]]:
    """Check the plan and send what fails back as edit operations until it
    passes, the answer is empty or a round changes nothing. ``findings``
    starts it with problems found elsewhere (the built pack's test run);
    each later round checks again in code. ``compile_raw(raw, previous)`` is
    the caller's compile (``compile_graph_plan`` with its library, settings,
    decisions and request); ``complete`` as in ``run.py``. Returns the plan
    and the history with each round's ask and answer."""
    log = log if log is not None else []
    todo = list(findings) if findings is not None else check_plan(plan, library, request)
    errors: list[str] = []
    for n in range(rounds):
        if not todo and not errors:
            break
        if step:
            step(f"Fixing the plan: round {n + 1}" if n else "Fixing what the check found")
        user = ops_prompt(plan, todo, errors, tested=findings is not None and n == 0)
        try:
            answer = await complete(system=system, user=user, history=history,
                                    schema=OPS_SCHEMA, schema_name="pack_ops", temperature=0.4)
        except Exception as e:  # noqa: BLE001 - the plan stays as it was
            log.append(f"plan loop: the edit call failed ({type(e).__name__}: {e})")
            break
        raw, errors, changed = apply_ops(plan, answer)
        note = str(answer.get("note") or "") if isinstance(answer, dict) else ""
        log.append(f"plan loop {n + 1}: {len(todo)} problem(s); "
                   + (f"changed ({note})" if changed else "no change")
                   + (f"; {len(errors)} op(s) refused" if errors else ""))
        history = [*history, (user, answer)]
        if not changed:
            break
        try:
            plan = await compile_raw(raw, plan)
        except Exception as e:  # noqa: BLE001 - a plan that won't compile is kept out
            log.append(f"plan loop: the edited plan couldn't be used ({e})")
            errors.append(f"the edited plan couldn't be used: {e}")
            continue
        todo = check_plan(plan, library, request)
    return plan, history

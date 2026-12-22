"""Pack builder whole run (evals): `run_pack` plans, builds, checks and
repairs a pack the way the manager does."""
from __future__ import annotations

import asyncio
from typing import Any

from engine.ai import adult as ai_adult
from engine.ai import patterns as ai_patterns
from engine.ai.pack._common import PLAN_SCHEMA, PlanError, _item
from engine.ai.pack.build import item_request, library_item
from engine.ai.pack.check import check_pack
from engine.ai.pack.compile_item import compile_item
from engine.ai.pack.drafts import draft_line, extra_temperatures, pick_draft
from engine.ai.pack.graph import (
    GRAPH_SCHEMA,
    GRAPH_SYSTEM,
    compile_graph_plan,
    fills,
    graph_answer,
    is_wired,
    refs_prompt,
    refs_schema,
    wired_payload,
    with_refs,
)
from engine.ai.pack.owners import split as split_owners
from engine.ai.pack.plan import build_order, build_waits, compile_plan
from engine.ai.pack.plan_ops import applied_note, check_plan, plan_loop
from engine.ai.pack.prompts import plan_prompt, refine_text
from engine.ai.pack.review import review_note, review_plan
from engine.ai.pack.settings import PLAN_SYSTEM, parse_settings
from engine.ai.pack.spec import make_spec, spec_note

#: ``await complete(system=, user=, schema=, schema_name=, temperature=)``
#: returns the model's JSON answer; raises on a failed call.
Complete = Any


#: What the manager sends for a question the user leaves to the model
#: (`usePackBuilder.ts:DECIDE_ANSWER`).
DECIDE_ANSWER = "Your call (decide for me)"


#: Sent with a plan asked again after the first ran into the output limit.
#: Output room for a whole plan. 8192 (the JSON default) cut off a full graph
#: plan with thinking off twice in the Qwen 4 runs of 17/12 (a typed-in
#: subject pack, the Pony + Flux pack), each on a different request.
PLAN_MAX_TOKENS = 16384


def plan_tokens(context_max: int | None = None) -> int:
    """`PLAN_MAX_TOKENS`, kept to half the context window when one is set
    (never under the 8192 a plan had before)."""
    if context_max and context_max > 0:
        return max(8192, min(PLAN_MAX_TOKENS, context_max // 2))
    return PLAN_MAX_TOKENS


CUT_OFF_NOTE = ("Your last plan ran past the output limit. Write it again shorter: only the "
                "slots the request needs, a short `what` per slot, few assumptions.")


#: Sent with an item asked again after its answer ran into the output limit.
ITEM_CUT_OFF_NOTE = ("Your last answer ran past the output limit. Write it again shorter: "
                     "short option texts, no repeats, only the fields asked for.")

#: Sent with the plan review asked again after it ran into the output limit.
REVIEW_CUT_OFF_NOTE = ("Your last review ran past the output limit. Write it again shorter: "
                       "only the most important problems, one short line each.")


def plan_retry_note(error: str) -> str:
    """Sent with a plan request asked again after the answer couldn't be used."""
    return (f"Your last plan couldn't be used: {error}. Write the whole plan again with "
            "that fixed: wildcards for what varies, then the rest, and a template.")


def plan_fix_note(findings: list[str]) -> str:
    """The planner's repair ask: findings of the built pack's test run that
    only a plan change fixes (``owners``: a rule, a read, a slot)."""
    return ("The built pack was tested on the engine. These problems come from the plan "
            "(its rules, reads or slots), so rebuilding an item can't fix them. Change "
            "the plan to fix ALL of them and keep everything else as it is:\n"
            + "\n".join(f"- {t}" for t in findings[:20]))


def changed_items(old: dict[str, Any], new: dict[str, Any]) -> set[str]:
    """Keys of ``new``'s items that differ from ``old``'s (or are new):
    after a plan repair only these, and what the code writes, are built
    again."""
    fields = ("kind", "name", "var", "about", "count", "tags", "source", "target", "use")
    before = {i["key"]: tuple(str(i.get(f)) for f in fields) for i in old["items"]}
    return {i["key"] for i in new["items"]
            if before.get(i["key"]) != tuple(str(i.get(f)) for f in fields)}


async def run_pack(
    complete: Complete, instruction: str, *, seeds: int = 100, repairs: int = 2,
    library: list[dict[str, Any]] | None = None, settings: Any = None, parallel: int = 1,
) -> dict[str, Any]:
    """Plan, build, check and repair a pack the way the manager does, for
    the eval script. Questions in the first plan are all left to the model
    ("Decide for me") and the plan is refined once, as a user who clicks
    "Decide the rest" would. Returns ``{plan, built, check, log, failed}``;
    ``failed`` lists the items that never built. ``parallel`` is how many
    items the first build writes at once. Raises PlanError when the plan
    fails."""
    refused = ai_adult.refused_request(instruction)
    if refused:
        raise PlanError(refused)
    log: list[str] = []
    cfg = parse_settings(settings)
    graph = cfg["planner"] == "graph"
    system = GRAPH_SYSTEM if graph else PLAN_SYSTEM
    schema = GRAPH_SCHEMA if graph else PLAN_SCHEMA
    schema_name = "pack_graph" if graph else "pack_plan"

    spec: list[dict[str, str]] = []

    async def compiled(answer: Any, previous: Any = None,
                       decisions: Any = None) -> dict[str, Any]:
        plan = await _compiled(answer, previous, decisions)
        plan["spec"] = spec
        return plan

    async def _compiled(answer: Any, previous: Any = None,
                        decisions: Any = None) -> dict[str, Any]:
        if not graph:
            return compile_plan(answer, library=library, previous=previous,
                                decisions=decisions, settings=cfg, request=instruction)
        plan = compile_graph_plan(answer, library=library, previous=previous,
                                  decisions=decisions, settings=cfg, request=instruction)
        if plan["bad_refs"]:
            # One repair call, on an enum of what the graph declares.
            log.append(f"plan: {len(plan['bad_refs'])} relation(s) named nothing; asked again")
            g = {**plan["graph"], "bad_refs": plan["bad_refs"]}
            fix = await complete(system=GRAPH_SYSTEM, user=refs_prompt(g), schema=refs_schema(g),
                                 schema_name="pack_refs", temperature=0.2)
            plan = compile_graph_plan(with_refs(g, fix), library=library, previous=plan,
                                      decisions=decisions, settings=cfg, request=instruction)
        return plan

    lib_note = ai_patterns.note(ai_patterns.summarize(library or []))
    first = plan_prompt(instruction, library_note=lib_note, settings=cfg, library=library,
                        graph=graph)
    spec = await make_spec(complete, instruction)
    log.append(f"spec: {len(spec)} line(s)")
    if spec:
        first += "\n\n" + spec_note(spec)
    try:
        answer = await complete(system=system, user=first, schema=schema,
                                schema_name=schema_name, temperature=0.4,
                                max_tokens=PLAN_MAX_TOKENS)
    except Exception as e:  # noqa: BLE001 - only a cut-off is asked again
        if "cut off" not in str(getattr(e, "message", e)):
            raise
        log.append("plan: cut off at the output limit; asked again for less")
        answer = await complete(system=system, user=first + "\n\n" + CUT_OFF_NOTE,
                                schema=schema, schema_name=schema_name, temperature=0.2,
                                max_tokens=PLAN_MAX_TOKENS)
    try:
        plan = await compiled(answer)
    except PlanError as e:  # once more with what was wrong, as the route does
        log.append(f"plan: {e}; asked again")
        answer = await complete(system=system, user=first + "\n\n" + plan_retry_note(str(e)),
                                schema=schema, schema_name=schema_name, temperature=0.2)
        plan = await compiled(answer)
    temps = extra_temperatures(cfg["drafts"], plan, instruction, library) if graph else ()
    if temps:
        drafts = [(answer, plan)]
        for t in temps:
            try:
                a = await complete(system=system, user=first, schema=schema,
                                   schema_name=schema_name, temperature=t)
                drafts.append((a, await compiled(a)))
            except Exception as e:  # noqa: BLE001 - a failed draft is skipped
                log.append(f"plan: a draft failed ({type(e).__name__}: {e})")
        best, scores = pick_draft([p for _, p in drafts], instruction, library)
        answer, plan = drafts[best]
        line = draft_line(best, scores)
        if line:
            plan["applied"] = [*plan.get("applied", []), line]
            log.append(f"plan: {line}")
    # The planner sees the plan as the code made it, and what the code
    # changed (research F3), as the route does.
    history = [(first, graph_answer(plan) if graph else answer)]
    decisions: list[dict[str, str]] = []
    if plan["questions"]:
        decisions = [{"question": q["question"], "answer": DECIDE_ANSWER}
                     for q in plan["questions"]]
        log.append(f"plan: left {len(decisions)} question(s) to the model")
        follow = refine_text("I answered your questions.", decisions, cfg, graph=graph)
        if graph and applied_note(plan):
            follow += "\n\n" + applied_note(plan)
        answer = await complete(system=system, user=follow, history=history,
                                schema=schema, schema_name=schema_name,
                                temperature=0.4)
        plan = await compiled(answer, previous=plan, decisions=decisions)
        history = [*history, (follow, graph_answer(plan) if graph else answer)]
    async def compile_raw(raw: Any, previous: dict[str, Any]) -> dict[str, Any]:
        return await compiled(raw, previous=previous, decisions=decisions)

    # A graph plan goes through the plan loop: checked in code, and what
    # fails comes back as edit operations (`plan_ops.py`).
    fixes = [] if graph else [f for f in review_plan(plan, library, request=instruction)
                              if f["level"] == "fix"]
    if graph:
        plan, history = await plan_loop(complete, plan, compile_raw=compile_raw, system=system,
                                        history=history, library=library, request=instruction,
                                        log=log)
        left = check_plan(plan, library, instruction)
        log += [f"plan: still to fix: {t}" for t in left]
    if fixes:
        log.append(f"plan: fixing {len(fixes)} review finding(s)")
        note = review_note(fixes)
        try:
            answer = await complete(system=system, user=note, history=history,
                                    schema=schema, schema_name=schema_name,
                                    temperature=0.4)
            plan = await compiled(answer, previous=plan, decisions=decisions)
        except PlanError as e:
            log.append(f"plan: the fixed plan couldn't be used ({e}); kept the last one")
        left = [f["text"] for f in review_plan(plan, library, request=instruction)
                if f["level"] == "fix"]
        log += [f"plan: still to fix: {t}" for t in left]
    log += [f"plan: {w}" for w in plan["warnings"]]
    built: dict[str, dict[str, Any]] = {}
    failed: list[str] = []

    async def build(key: str, note: str = "") -> bool:
        if _item(plan, key)["kind"] == "library":
            try:
                out = library_item(plan, key, library)
            except PlanError as e:
                log.append(f"{key}: {e}")
                return False
            built[key] = {"id": out["id"], "payload": out["payload"]}
            return True
        if is_wired(plan, key):
            try:
                out = wired_payload(plan, key, built)
            except (PlanError, ValueError) as e:
                log.append(f"{key}: {e}")
                return False
            built[key] = {"id": _item(plan, key)["id"], "payload": out["payload"]}
            log.extend(f"{key}: {w}" for w in out["warnings"])
            return True
        error = ""
        for attempt in range(2):
            try:
                # A retry names what went wrong, so the model can fix it.
                req = item_request(plan, key, built, "; ".join(
                    x for x in (note, error and f"your last answer failed: {error}") if x),
                    library=library)
                raw = await complete(**req)
                old = built.get(key)
                out = compile_item(plan, key, built, raw,
                                   taken={b["id"] for b in built.values()},
                                   item_id=old["id"] if old else "", library=library)
            except (ValueError, PlanError) as e:
                log.append(f"{key} attempt {attempt + 1}: {e}")
                error = str(e)
                continue
            except Exception as e:  # noqa: BLE001 - a failed call is a scored miss
                log.append(f"{key} attempt {attempt + 1}: {type(e).__name__}: {e}")
                error = str(e)
                continue
            built[key] = {"id": out["id"], "payload": out["payload"]}
            log.extend(f"{key}: {w}" for w in out["warnings"])
            if out["repair"] and (not note or (out.get("fill") and not fills(plan, key, note))):
                # A rebuilt slot that still misses a value gets one fill.
                log.append(f"{key} fix: {out['repair']}")
                return await build(key, out["repair"]) or True
            return True
        return False

    from engine.ai import pack_tidy

    async def build_first(key: str) -> None:
        if await build(key):
            return
        if _item(plan, key)["kind"] == "template":
            # As the manager does on the template's second failure.
            try:
                out = pack_tidy.fallback_item(plan, key, built, "both tries failed",
                                              library=library)
            except ValueError as e:
                log.append(f"{key}: {e}")
            else:
                built[key] = {"id": out["id"], "payload": out["payload"]}
                log.append(f"{key}: wrote a plain template")
                return
        failed.append(key)

    order = build_order(plan)
    waits = build_waits(plan, order)
    ready = {key: asyncio.Event() for key in order}
    places = asyncio.Semaphore(max(1, parallel))

    async def in_turn(key: str) -> None:
        for other in waits[key]:
            await ready[other].wait()
        async with places:
            await build_first(key)
        ready[key].set()

    if parallel > 1:
        await asyncio.gather(*(in_turn(key) for key in order))
    else:
        for key in order:
            await build_first(key)

    def checked() -> dict[str, Any] | None:
        nonlocal built
        if not built:
            return None
        built, tidied = pack_tidy.tidy(plan, built, library=library)
        for k, t in tidied.items():
            log.extend(f"{k} tidy: {w}" for w in t["warnings"])
        return check_pack(plan, built, seeds=seeds, library=library)

    report = checked()
    # What each check found, round by round, for the eval's repair census.
    trail: list[list[dict[str, Any]]] = [_trail(report)]
    # As the manager does: problems that come back unchanged after a
    # rebuild aren't sent again. Each finding goes to who can fix it
    # (``owners``): an item's own text to its rebuild, a rule or read to
    # the planner, the code's own to the log.
    sent: dict[str, str] = {}
    plan_sent = ""
    for _ in range(repairs):
        by_owner = split_owners(report)
        for k, ps in by_owner["code"].items():
            log.extend(f"{k or 'pack'} code: {t}" for t in ps)
        todo = {k: ps for k, ps in by_owner["slot"].items()
                if k and k in built and sent.get(k) != "; ".join(ps)}
        plan_todo = [t for ps in by_owner["plan"].values() for t in ps]
        plan_note = "; ".join(plan_todo)
        # Both planners: the manager's "Fix in the plan" refines either kind
        # (an item plan's unread variable or missing rule is the plan's too).
        do_plan = bool(plan_todo) and plan_note != plan_sent
        if not todo and not do_plan:
            break
        if do_plan:
            plan_sent = plan_note
            log.append(f"plan repair: {plan_note}")
            try:
                if graph:
                    # Edit operations on the plan, one round for the test
                    # run's findings, then the code's own check.
                    new, history = await plan_loop(
                        complete, plan, compile_raw=compile_raw, system=system,
                        history=history, library=library, request=instruction,
                        findings=plan_todo, log=log)
                else:
                    answer = await complete(system=system, user=plan_fix_note(plan_todo),
                                            history=history, schema=schema,
                                            schema_name=schema_name, temperature=0.4)
                    new = await compiled(answer, previous=plan, decisions=decisions)
                    history = [*history, (plan_fix_note(plan_todo), answer)]
            except Exception as e:  # noqa: BLE001 - the plan stays as it was
                log.append(f"plan repair: kept the last plan ({type(e).__name__}: {e})")
            else:
                changed = changed_items(plan, new)
                plan = new
                for gone in [k for k in built if k not in {i["key"] for i in plan["items"]}]:
                    del built[gone]
                for key in build_order(plan):
                    if key in changed or key not in built or is_wired(plan, key):
                        if not await build(key) and key not in failed:
                            failed.append(key)
                failed[:] = [k for k in failed if k not in built]
        for key, problems in todo.items():
            if key not in built:
                continue
            sent[key] = "; ".join(problems)
            log.append(f"{key} repair: {'; '.join(problems)}")
            await build(key, "; ".join(problems))
            w = _item(plan, key)
            if w["kind"] == "wildcard":
                for c in plan["items"]:
                    if c["kind"] == "constraint" and w["var"] in (c["source"], c["target"]):
                        await build(c["key"])
        report = checked()
        trail.append(_trail(report))
    return {"plan": plan, "built": built, "check": report, "log": log, "failed": failed,
            "trail": trail}


def _trail(report: dict[str, Any] | None) -> list[dict[str, Any]]:
    return [{"key": f.get("key"), "text": f.get("text"), "owner": f.get("owner")}
            for f in (report or {}).get("findings") or []]

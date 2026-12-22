"""Old and new on the real engine: the same seeds must take the same options
and fire the same rules, and one prompt is shown before and after."""
from __future__ import annotations

import copy
from typing import Any

from engine.ai.chat import Library
from engine.ai.compare import Side, shown_vars
from engine.ai.version.tree import Tree
from engine.modules._detail import EXPLAIN_KEY
from engine.modules.wildcard_handler import OPTION_PICKS_KEY

#: Seeds both versions run on before anything is saved.
SEEDS = 60
#: Seeds tried to find that many to compare (see `_rolled_anew`).
MOST = SEEDS * 4
#: Seeds looked through for one whose prompt differs.
TRIES = 60


def _library(tree: Tree, modules: list[dict[str, Any]], bundles: list[dict[str, Any]],
             templates: list[dict[str, Any]], *, new: bool) -> Library:
    """The library as the bundle has it now, or as the version leaves it.
    Ids stay the original ones: a pick's seed hangs on its place, so both
    sides roll alike and only the wording differs."""
    if not new:
        return Library(modules, bundles, [], templates)
    rows = {m["id"]: m for m in modules}
    temps = {t["id"]: t for t in templates}
    for p in tree.parts.values():
        if p.kind == "template":
            temps[p.id] = {**temps.get(p.id, {}), **p.payload}
        elif p.id in rows and (p.nested or p.payload_changed):
            rows[p.id] = {**rows[p.id], "payload": p.payload}
    by_id = {**{b["id"]: b for b in bundles}, **tree.subs, tree.root["id"]: tree.root}
    return Library(list(rows.values()), list(by_id.values()), [], list(temps.values()))


def _sides(tree: Tree, modules: list[dict[str, Any]], bundles: list[dict[str, Any]],
           templates: list[dict[str, Any]]) -> tuple[Side, Side]:
    ids = [tree.root["id"]]
    tpl = tree.template
    out = []
    for new in (False, True):
        lib = _library(tree, modules, bundles, templates, new=new)
        out.append(Side(lib, ids, lib.templates.get(tpl.id) if tpl else None,
                        shown_vars(lib, ids)))
    return out[0], out[1]


def _what_ran(ctx: dict[str, Any]) -> dict[str, Any]:
    """What a run decided, by use: the option taken, the refs' options, the
    branch each rule fired."""
    out: dict[str, Any] = {f"{uid}|pick": got
                           for uid, got in (ctx.get(OPTION_PICKS_KEY) or {}).items()}
    for uid, got in (ctx.get("__wp_ref_sites__") or {}).items():
        out[f"{uid}|refs"] = got
    for row in ctx.get("__wp_trace__") or []:
        rules = (row.get("detail") or {}).get("rules")
        if isinstance(rules, list):
            out[f"{row.get('_uid')}|rules"] = [(r.get("id"), r.get("fired")) for r in rules]
    return out


_WHAT = {"pick": "picked another option", "refs": "drew another option from a wildcard it "
         "points at", "rules": "took another branch"}


def _rolled_anew(diff: list[str], order: dict[str, int]) -> bool:
    """Whether the first item that ran differently only drew another option
    through a ref. A ref's seed hangs on the words beside it
    (`engine/syntax/streams.py`), so new words around it roll anew with the
    same odds; what later items make of it says nothing about the version."""
    if not diff:
        return False
    first = min((k.rsplit("|", 1)[0] for k in diff), key=lambda u: order.get(u, len(order)))
    return [k for k in diff if k.startswith(f"{first}|")] == [f"{first}|refs"]


def run_test(tree: Tree, modules: list[dict[str, Any]], bundles: list[dict[str, Any]],
             templates: list[dict[str, Any]], seeds: int = SEEDS) -> dict[str, Any]:
    """``{runs, same, failed, anew, problems: [{name, text}]}``: ``same`` counts
    the ``runs`` on which the version did exactly what the bundle did, and
    ``anew`` the seeds set aside because a ref rolled anew (`_rolled_anew`)."""
    old, new = _sides(tree, modules, bundles, templates)
    order = {k: i for i, m in enumerate(new.modules) for k in (m["_uid"], m["id"])}
    names = {k: m["name"] for m in new.modules for k in (m["_uid"], m["id"])}
    off: dict[tuple[str, str], int] = {}
    warned: dict[tuple[str, str], int] = {}
    runs = same = failed = anew = 0
    error = ""
    for seed in range(1, seeds * (MOST // SEEDS) + 1):
        if runs >= seeds:
            break
        try:
            a = old.run(seed, {EXPLAIN_KEY: True})
        except Exception:  # noqa: BLE001 - the bundle itself fails here: nothing to compare
            continue
        try:
            b = new.run(seed, {EXPLAIN_KEY: True})
        except Exception as exc:  # noqa: BLE001 - shown, not raised
            runs += 1
            failed += 1
            error = error or str(exc)
            continue
        ran_a, ran_b = _what_ran(a), _what_ran(b)
        diff = [k for k in {**ran_a, **ran_b} if ran_a.get(k) != ran_b.get(k)]
        if _rolled_anew(diff, order):
            anew += 1
            continue
        runs += 1
        same += not diff
        for k in diff:
            uid, what = k.rsplit("|", 1)
            name = names.get(uid, "An item")
            off[name, what] = off.get((name, what), 0) + 1
        had = {w.get("type") for w in a.get("__wp_warnings__") or []}
        for w in b.get("__wp_warnings__") or []:
            if w.get("type") not in had:
                spot = names.get(str(w.get("module_id") or ""), ""), str(w.get("message") or "")
                warned[spot] = warned.get(spot, 0) + 1
    problems = [{"name": name, "text": f"{_WHAT[what]} on {n} of {runs} seeds"}
                for (name, what), n in off.items()]
    problems += [{"name": name, "text": f"{text} ({n} of {runs} seeds)"}
                 for (name, text), n in list(warned.items())[:5]]
    if failed:
        problems.insert(0, {"name": "", "text": f"{failed} of {runs} runs failed: {error}"})
    return {"runs": runs, "same": same, "failed": failed, "anew": anew, "problems": problems}


def compare_prompt(tree: Tree, modules: list[dict[str, Any]], bundles: list[dict[str, Any]],
                   templates: list[dict[str, Any]], start: int = 1) -> dict[str, Any]:
    """One prompt before and after, on the first seed from ``start`` where
    they differ, in the shape of `compare.compare`."""
    old, new = _sides(tree, modules, bundles, templates)
    first: tuple[int, dict[str, str], dict[str, str]] | None = None
    found = None
    for seed in range(start, start + TRIES):
        pair = (seed, old.prompt(seed), new.prompt(seed))
        first = first or pair
        if pair[1] != pair[2]:
            found = pair
            break
    seed, a, b = copy.copy(found or first)  # type: ignore[misc]
    return {"seed": seed, "now": a, "with": b, "same": found is None,
            "template": tree.template.name if tree.template else "",
            "items": [tree.root.get("name") or ""], "tried": 0 if found else TRIES}

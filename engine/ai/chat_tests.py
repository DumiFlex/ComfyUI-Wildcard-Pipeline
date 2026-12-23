"""The chat's `saved_tests` and `run_saved_test` tools, and stand-ins for `run_test`.

A saved test is a Test Runner scenario: a stack, its seeds and, when the user
kept one, a baseline: the result later runs are compared with. Here the
assistant can list them, run them on the live library (or with the cards of
this answer) and say what came out differently, the way the page does
(`compare` mirrors `src/manager/utils/baseline.ts:compareToBaseline`).
Nothing is stored: the user keeps a new result from the page.

Stand-ins (a Loop, Toggles, a Slider …) are real nodes, which the engine
can't import: the API hands `chat.Library` a `nodes` function that turns them
into what `engine.scenario.run_scenario` takes. Mixed into `chat.Library`.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

#: A value's share has to move this many points to count (baseline.ts SHIFT_POINTS).
SHIFT_POINTS = 5
#: Tests one call runs, and engine runs (seeds × frames) it may take.
MAX_TESTS = 8
#: What needs a look comes first on the card.
CARD_ORDER = ("changed", "failed", "new", "same")
MAX_RUNS = 4000
#: Values kept per variable in the runs compared, and seeds tracked.
VALUES = 500
TRACK = 1000
#: Lines of a report: seeds shown, variables, values per variable.
SEEDS_SHOWN = 3
VARS_SHOWN = 6
VALUES_SHOWN = 4

#: ``(placed, given)`` → the stand-in part of a run: ``placed`` are the
#: stack's own (modules above it, spec), ``given`` sit above the whole stack.
Nodes = Callable[[list[tuple[int, dict[str, Any]]], list[dict[str, Any]]], dict[str, Any]]


def _short(text: Any, n: int = 60) -> str:
    one = " ".join(str(text).split())
    return one if len(one) <= n else one[: n - 1] + "…"


def _count(n: int, word: str) -> str:
    return f"{n} {word}" + ("" if n == 1 else "s")


def seed_text(spec: Any) -> str:
    if not isinstance(spec, dict):
        return "no seeds"
    if isinstance(spec.get("list"), list):
        return _count(len(spec["list"]), "listed seed")
    if spec.get("random"):
        return f"{spec.get('count')} random seeds"
    return f"seeds {spec.get('from', 0)} to {spec.get('from', 0) + spec.get('count', 1) - 1}"


def good_baseline(raw: Any) -> dict[str, Any] | None:
    if (isinstance(raw, dict) and raw.get("version") == 1 and isinstance(raw.get("seeds"), list)
            and isinstance(raw.get("outputs"), list) and isinstance(raw.get("variables"), dict)):
        return raw
    return None


def as_baseline(report: dict[str, Any], output: str | None) -> dict[str, Any]:
    """A run in a baseline's shape, for comparing two runs made now."""
    tracked = report.get("tracked") or {}
    return {
        "version": 1, "seeds": list(tracked.get("seeds") or []), "runs": report["runs"],
        "failed": report["failed"], "output_var": output,
        "outputs": list((tracked.get("values") or {}).get(output) or []) if output else [],
        "negatives": list((tracked.get("negatives") or {}).get(output) or []) if output else [],
        "variables": report["variables"], "warnings": report["warnings"],
    }


def _var_change(was: dict[str, Any], now: dict[str, Any], runs_was: int,
                runs_now: int) -> dict[str, Any] | None:
    before, after = was.get("counts") or {}, now.get("counts") or {}

    def pct(n: int, runs: int) -> float:
        return round(1000 * n / runs) / 10 if runs else 0.0

    # A value missing from a trimmed list may be in its tail: absence only
    # counts when that side kept every value.
    added = [v for v in after if v not in before] if not was.get("other") else []
    gone = [v for v in before if v not in after] if not now.get("other") else []
    moved = [(v, pct(before[v], runs_was), pct(after[v], runs_now)) for v in after if v in before]
    moved = [m for m in moved if abs(m[2] - m[1]) >= SHIFT_POINTS]
    if not added and not gone and not moved:
        return None
    moved.sort(key=lambda m: -abs(m[2] - m[1]))
    return {"added": added, "gone": gone, "moved": moved}


def compare(base: dict[str, Any], report: dict[str, Any]) -> dict[str, Any]:
    """What a run gives differently from a baseline (`compareToBaseline`)."""
    out = base.get("output_var")
    tracked = report.get("tracked") or {}
    seeds = tracked.get("seeds") or []
    values = (tracked.get("values") or {}).get(out)
    negatives = (tracked.get("negatives") or {}).get(out) or []
    now = dict(zip(seeds, values, strict=False)) if values else {}
    neg_now = dict(zip(seeds, negatives, strict=False))
    neg_was = base.get("negatives") or []
    changed: list[dict[str, Any]] = []
    compared = 0
    for i, seed in enumerate(base["seeds"]):
        if seed not in now:
            continue
        compared += 1
        a = base["outputs"][i] if i < len(base["outputs"]) else None
        na, nb = (neg_was[i] if i < len(neg_was) else None), neg_now.get(seed)
        neg = isinstance(na, str) and isinstance(nb, str) and na != nb
        if a != now[seed] or neg:
            changed.append({"seed": seed, "was": a, "now": now[seed],
                            **({"neg_was": na, "neg_now": nb} if neg else {})})
    # Without an output the seeds can't be matched one by one, but the same
    # list of seeds was run.
    same_seeds = report["runs"] == base.get("runs") and (compared == len(base["seeds"]) or not out)
    ok_was = int(base.get("runs") or 0) - int(base.get("failed") or 0)
    ok_now = report["runs"] - report["failed"]
    variables: list[dict[str, Any]] = []
    new_warnings: list[dict[str, Any]] = []
    if same_seeds:
        for name in dict.fromkeys([*base["variables"], *report["variables"]]):
            was, cur = base["variables"].get(name), report["variables"].get(name)
            if was is None or cur is None:
                variables.append({"name": name, "status": "new" if was is None else "gone"})
            elif (d := _var_change(was, cur, ok_was, ok_now)) is not None:
                variables.append({"name": name, "status": "changed", **d})
        had = {(w.get("type"), w.get("message")) for w in base.get("warnings") or []}
        new_warnings = [w for w in report["warnings"]
                        if (w.get("type"), w.get("message")) not in had]
    failed_more = report["failed"] > int(base.get("failed") or 0)
    return {"output": out, "compared": compared, "changed": changed, "variables": variables,
            "warnings": new_warnings, "same_seeds": same_seeds, "failed_more": failed_more,
            "same": not (changed or variables or new_warnings or failed_more)}


class TestTools:
    """`saved_tests` and `run_saved_test`, for `chat.Library`."""

    #: Saved Test Runner scenarios, as `ScenarioRepository.list` gives them.
    tests: list[dict[str, Any]]
    #: Turns stand-ins into run arguments; None where the nodes aren't there.
    nodes: Nodes | None

    def _test_items(self, test: dict[str, Any]) -> list[dict[str, Any]]:
        return [x for x in test.get("stack") or [] if isinstance(x, dict)]

    def _test_uses(self, test: dict[str, Any], item_id: str) -> bool:
        """The test runs this item: on its stack, in one of its bundles, or
        as a wildcard its options point at."""
        for x in self._test_items(test):
            root = x.get("module") or x.get("bundle")
            if root == item_id:
                return True
            row = self.get(root) if isinstance(root, str) else None  # type: ignore[attr-defined]
            if row is None:
                continue
            kids = self._expand(row, "s", self.get) if x.get("bundle") else [  # type: ignore
                self._entry(row, "s", {})]  # type: ignore[attr-defined]
            if any(k["id"] == item_id for k in kids) or item_id in self._ref_rows(kids):
                return True
        return False

    def _ref_rows(self, modules: list[dict[str, Any]]) -> dict[str, Any]:
        from engine.ai import pack as ai_pack

        rows = [m for m in self.modules.values()  # type: ignore[attr-defined]
                if m.get("type") == "wildcard"]
        rows += [m for m in modules if m.get("type") == "wildcard"]
        return ai_pack.ref_catalog(modules, rows)

    def _test_line(self, n: int, test: dict[str, Any]) -> str:
        names = []
        for x in self._test_items(test):
            if isinstance(x.get("standin"), dict):
                names.append(f"({x['standin'].get('kind')} stand-in)")
                continue
            ref = str(x.get("module") or x.get("bundle") or "")
            names.append(self.names.get(ref) or f"(deleted {ref})")  # type: ignore[attr-defined]
        base = good_baseline(test.get("baseline"))
        last = test.get("last_run") if isinstance(test.get("last_run"), dict) else {}
        status = (last or {}).get("baseline")
        parts = [f"runs {', '.join(names[:8])}" + (f" +{len(names) - 8}" if len(names) > 8 else ""),
                 seed_text(test.get("seeds"))]
        if test.get("output_var"):
            parts.append(f"shows ${test['output_var']}")
        parts.append(f"saved result from {str(base.get('saved_at', ''))[:10]}" if base
                     else "no saved result")
        if base and isinstance(status, dict):
            parts.append("same as it last time" if status.get("same") else
                         f"last time {status.get('changed')} of {status.get('compared')} "
                         "seeds differed")
        return f"{n}. \"{_short(test.get('name'))}\" [{test['id']}]: " + "; ".join(parts)

    def _find_tests(self, args: dict[str, Any]) -> list[dict[str, Any]]:
        """The tests a call means: one by name or id, those that run an item,
        or all of them (pinned first)."""
        if not self.tests:
            raise ValueError("there are no saved tests; run_test runs a stack now, and show_test "
                             "with save keeps one")
        name = " ".join(str(args.get("test") or "").split()).strip('"')
        if name and name.lower() != "all":
            fold = name.lower()
            hits = [t for t in self.tests if t["id"] == name.strip("[]")] \
                or [t for t in self.tests if str(t.get("name")).lower() == fold] \
                or [t for t in self.tests if fold in str(t.get("name")).lower()]
            if not hits:
                raise ValueError(f"no saved test {_short(name, 40)!r}; there are: "
                                 + ", ".join(_short(t.get("name"), 40) for t in self.tests[:12]))
            if len(hits) > 1:
                raise ValueError("several tests match; give one id: " + ", ".join(
                    f"{_short(t.get('name'), 40)} [{t['id']}]" for t in hits[:8]))
            return hits
        if args.get("item"):
            row = self._find_loose(args["item"])  # type: ignore[attr-defined]
            if row is None:
                raise ValueError(self.not_found(args["item"]))  # type: ignore[attr-defined]
            hits = [t for t in self.tests if self._test_uses(t, row["id"])]
            if not hits:
                raise ValueError(f"no saved test runs {row.get('name')}; run_test can run it now")
            return hits
        return sorted(self.tests, key=lambda t: not t.get("is_pinned"))

    def saved_tests(self, args: dict[str, Any]) -> str:
        if not self.tests:
            return "No saved tests yet. show_test with save keeps one."
        found = self._find_tests({"item": args.get("item")})
        lines = [f"{_count(len(found), 'saved test')} in the Test Runner:"]
        lines += [self._test_line(n, t) for n, t in enumerate(found[:30], 1)]
        if len(found) > 30:
            lines.append(f"+{len(found) - 30} more")
        lines.append("run_saved_test runs them again and compares with the saved result.")
        return "\n".join(lines)

    def _saved_stack(self, test: dict[str, Any], proposed: bool) -> tuple[
            list[dict[str, Any]], list[tuple[int, dict[str, Any]]], list[str]]:
        """A test's stack as the page runs it: modules, stand-ins (each with
        the number of modules above it) and the items that are gone."""
        get = (lambda i: self._current(i)[0]) if proposed else self.get  # type: ignore
        modules: list[dict[str, Any]] = []
        placed: list[tuple[int, dict[str, Any]]] = []
        gone: list[str] = []
        for i, x in enumerate(self._test_items(test)):
            on = x.get("enabled") is not False
            if isinstance(x.get("standin"), dict):
                if on:
                    placed.append((len(modules), x["standin"]))
                continue
            ref = str(x.get("module") or x.get("bundle") or "")
            row = get(ref)
            if row is None:
                gone.append(self.names.get(ref) or ref)  # type: ignore[attr-defined]
            elif not on:
                continue
            elif x.get("bundle"):
                modules += self._expand(row, f"s{i}", get)  # type: ignore[attr-defined]
            else:
                inst = dict(x["instance"]) if isinstance(x.get("instance"), dict) else {}
                modules.append(self._entry(row, f"s{i}", inst))  # type: ignore[attr-defined]
        return modules, placed, gone

    def node_args(self, placed: list[tuple[int, dict[str, Any]]],
                  given: list[dict[str, Any]] | None = None) -> dict[str, Any]:
        """`run_scenario`'s arguments for a stack's stand-ins."""
        if not placed and not given:
            return {}
        if self.nodes is None:
            raise ValueError("stand-ins can't run here; use pins for values set from outside")
        return self.nodes(placed, given or [])

    def _run_one(self, test: dict[str, Any], seeds: list[int], track: list[str],
                 proposed: bool) -> tuple[dict[str, Any], list[str]]:
        from engine.scenario import run_scenario

        modules, placed, gone = self._saved_stack(test, proposed)
        if not modules:
            raise ValueError("nothing left on its stack to run")
        extra = self.node_args(placed)
        frames = len(extra.get("frames") or [0])
        if len(seeds) * frames > MAX_RUNS:
            seeds = seeds[: max(1, MAX_RUNS // frames)]
        return run_scenario(modules, seeds=seeds, catalog=self._ref_rows(modules),
                            pins=dict(test.get("pins") or {}), sample_limit=0,
                            value_limit=VALUES, track=track, track_limit=TRACK, **extra), gone

    def run_saved_test(self, args: dict[str, Any]) -> str:
        found = self._find_tests(args)
        proposed = bool(args.get("proposed"))
        if proposed and not self._pending:  # type: ignore[attr-defined]
            raise ValueError("there is no unapplied change of this chat to test; leave proposed "
                             "out to test the library as it is saved")
        out: list[str] = []
        cards: list[dict[str, Any]] = []
        for test in found[:MAX_TESTS]:
            text, card = self._saved_result(test, proposed)
            out.append(text)
            cards.append(card)
        if len(found) > MAX_TESTS:
            out.append(f"{len(found) - MAX_TESTS} more tests were not run; name one to run it.")
        cards.sort(key=lambda c: CARD_ORDER.index(c["status"]))
        self.last_card = {"kind": "saved_tests", "proposed": proposed, "tests": cards}
        head = ("With the proposed changes:" if proposed else "On the library as it is saved:")
        return "\n".join([head, *out])

    def _saved_result(self, test: dict[str, Any], proposed: bool) -> tuple[str, dict[str, Any]]:
        from engine.scenario import ScenarioError, resolve_seeds

        name = _short(test.get("name"))
        card: dict[str, Any] = {"id": test["id"], "name": name}
        base = good_baseline(test.get("baseline"))
        output = (base or {}).get("output_var") or test.get("output_var") or None
        try:
            # A baseline is about its own seeds: random ones would differ by chance.
            seeds = [int(s) for s in base["seeds"]] if base and base["seeds"] \
                else resolve_seeds(test.get("seeds") or {})[:TRACK]
            track = [output] if output else []
            against = "saved result"
            if base is None and proposed:
                was, _ = self._run_one(test, seeds, track, False)
                base, against = as_baseline(was, output), "library before the changes"
            report, gone = self._run_one(test, seeds, track, proposed)
        except (ScenarioError, ValueError) as exc:
            return (f"- \"{name}\": couldn't run: {exc}",
                    {**card, "status": "failed", "note": _short(exc, 160)})
        notes = [f"gone from the library: {', '.join(gone)}"] if gone else []
        if report["failed"]:
            notes.append(f"{report['failed']} of {report['runs']} runs failed")
        card["runs"] = report["runs"]
        if base is None:
            tops = []
            for var, v in list(report["variables"].items())[:VARS_SHOWN]:
                if v.get("internal"):
                    continue
                top = next(iter(v["counts"]), "")
                tops.append(f"${var}: {v['distinct']} different, most often "
                            f"\"{_short(self._show(top))}\"")  # type: ignore[attr-defined]
            notes.append("no saved result to compare with; the user can keep one with Save "
                         "baseline in the Test Runner")
            return ("\n  ".join([f"- \"{name}\": ran {_count(report['runs'], 'time')}; "
                                 + "; ".join(notes), *tops]),
                    {**card, "status": "new", "note": "; ".join(notes[:-1])})
        diff = compare(base, report)
        lines = self._diff_lines(diff)
        card["note"] = "; ".join(notes)
        if diff["same"]:
            tail = f"; {'; '.join(notes)}" if notes else ""
            return (f"- \"{name}\": same as the {against} ({_count(report['runs'], 'run')}){tail}",
                    {**card, "status": "same"})
        lead = (f"{len(diff['changed'])} of {diff['compared']} seeds give a different "
                f"${diff['output']}" if diff["changed"] else "different")
        card.update(status="changed", changed=len(diff["changed"]), compared=diff["compared"],
                    # The seeds below already show the output on the card.
                    lines=[_short(x, 200) for x in lines
                           if not (diff["changed"] and x.startswith(f"${diff['output']}: "))],
                    seeds=[{"seed": c["seed"], "was": _short(self._shown(c["was"]), 200),
                            "now": _short(self._shown(c["now"]), 200)}
                           for c in diff["changed"][:SEEDS_SHOWN]])
        shown = [f"seed {c['seed']}: \"{_short(self._shown(c['was']), 120)}\" → "
                 f"\"{_short(self._shown(c['now']), 120)}\""
                 + (f" (negative \"{_short(c['neg_was'])}\" → \"{_short(c['neg_now'])}\")"
                    if "neg_now" in c else "") for c in diff["changed"][:SEEDS_SHOWN]]
        return ("\n  ".join([f"- \"{name}\": CHANGED from the {against}: {lead}"
                             + (f"; {'; '.join(notes)}" if notes else ""), *lines, *shown]), card)

    def _shown(self, value: Any) -> str:
        return "(not set)" if value is None else str(self._show(value))  # type: ignore

    def _diff_lines(self, diff: dict[str, Any]) -> list[str]:
        def some(values: list[str]) -> str:
            more = len(values) - VALUES_SHOWN
            shown = [_short(self._show(v)) for v in values[:VALUES_SHOWN]]  # type: ignore
            return ", ".join(f"\"{v}\"" for v in shown) + (f" +{more}" if more > 0 else "")

        out = []
        for v in diff["variables"][:VARS_SHOWN]:
            if v["status"] != "changed":
                out.append(f"${v['name']} is " + ("new" if v["status"] == "new"
                                                  else "no longer set"))
                continue
            parts = []
            if v["added"]:
                parts.append(f"now also {some(v['added'])}")
            if v["gone"]:
                parts.append(f"no longer {some(v['gone'])}")
            parts += [f"\"{_short(self._show(x), 40)}\" {round(a)}% → {round(b)}%"  # type: ignore
                      for x, a, b in v["moved"][:VALUES_SHOWN]]
            out.append(f"${v['name']}: " + "; ".join(parts))
        if len(diff["variables"]) > VARS_SHOWN:
            out.append(f"+{len(diff['variables']) - VARS_SHOWN} more variables changed")
        out += [f"new warning: {_short(w.get('message') or w.get('type'), 160)} "
                f"({w.get('count')} runs)" for w in diff["warnings"][:3]]
        if diff["failed_more"]:
            out.append("more runs fail than before")
        return out

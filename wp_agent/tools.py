"""The agent tools as plain functions (the MCP server wraps them).

Every function returns plain data and raises :class:`ToolProblem` with a
message that says what was wrong and how to fix it. Paths are the user's
own files; results are written next to the input, never over it unless the
caller says ``replace``.
"""

from __future__ import annotations

import json
import os
import secrets
import time
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from wp_agent import (
    compare,
    explain,
    guide,
    library_edit,
    limits,
    picture,
    prompt_check,
    skill,
)
from wp_agent import edit as edit_mod
from wp_agent import library as library_mod
from wp_agent.icons import ROW_WIDGETS
from wp_agent.library import Library, LibraryError
from wp_agent.steps import StepError, Steps

MAX_RUNS = 500
#: A call answers after this long with the runs it got done: MCP clients give
#: up on a tool after about a minute.
MAX_SECONDS = 40.0
MAX_TEST_SEEDS = 2000


class ToolProblem(ValueError):
    """A request the tool can't do; the message tells the model what to change."""


_ROW_HINT = "Look for the part you need with wp_workflow_inspect find=<text>: it gives the path."


def _count(findings: list[Any]) -> str:
    words = []
    for severity in ("error", "warning", "info"):
        n = sum(1 for f in findings if f.severity == severity)
        if n:
            words.append(f"{n} {'note' if severity == 'info' else severity}{'s' if n > 1 else ''}")
    return " and ".join(words) or "nothing"


def _tally(findings: list[Any]) -> dict[str, int]:
    """Check → how many, errors first (the findings come sorted)."""
    out: dict[str, int] = {}
    for f in findings:
        key = f"{f.severity}: {f.check}"
        out[key] = out.get(key, 0) + 1
    return out


@dataclass
class Agent:
    library_path: str | None = None
    allow_write: bool = False
    #: Folders the workflow tools may read and write in (``mcp --root``);
    #: empty means anywhere. An agent run once pointed its shell at the
    #: whole PC (16/12): with roots set, the tools can't follow.
    roots: tuple[str, ...] = ()
    #: How long one answer may be; a script that reads them raises it.
    max_chars: int = limits.MAX_CHARS
    #: Library changes shown but not saved yet, by token.
    plans: dict[str, library_edit.Plan] = field(default_factory=dict)
    #: The backup taken before this server's first library change.
    backup: str | None = None

    # ── helpers ──
    def _fit(self, data: dict[str, Any], how: str) -> dict[str, Any]:
        return limits.fit(data, how, self.max_chars)

    def lib(self, required: bool = False) -> Library | None:
        try:
            return Library(self.library_path)
        except LibraryError as exc:
            if required:
                raise ToolProblem(str(exc)) from exc
            return None

    def _inside(self, path: Path) -> Path:
        """``path``, refused when roots are set and it lies outside them."""
        if not self.roots:
            return path
        real = path.resolve()
        for root in self.roots:
            base = Path(root).expanduser().resolve()
            if real == base or base in real.parents:
                return path
        raise ToolProblem(
            f"{path} is outside the folders this server may use ("
            + ", ".join(str(Path(r).expanduser().resolve()) for r in self.roots) + ")."
        )

    def _load(self, workflow: str) -> tuple[dict[str, Any], Path]:
        path = self._inside(Path(workflow).expanduser())
        if path.suffix.lower() not in (".json", ".png"):
            raise ToolProblem("workflow must be a .json file saved from ComfyUI (Workflow › Save) "
                              "or a .png picture it made.")
        try:
            data = json.loads(picture.workflow_text(path.read_bytes())
                              if path.suffix.lower() == ".png" else
                              path.read_text(encoding="utf-8"))
        except picture.PictureError as exc:
            raise ToolProblem(f"{path.name}: {exc}") from exc
        except FileNotFoundError as exc:
            raise ToolProblem(f"No file at {path}.") from exc
        except ValueError as exc:
            raise ToolProblem(f"{path.name} isn't JSON ({exc}).") from exc
        if not isinstance(data, dict) or not isinstance(data.get("nodes"), list):
            raise ToolProblem(
                f"{path.name} isn't a saved UI workflow (the API export has no "
                "'nodes' list): save it with Workflow › Save."
            )
        return data, path

    @staticmethod
    def _graph(data: dict[str, Any]) -> Any:
        from wp_agent.workflow import WorkflowError, load_workflow

        try:
            return load_workflow(json.loads(json.dumps(data)))
        except (WorkflowError, ValueError) as exc:
            raise ToolProblem(str(exc)) from exc

    # ── tools ──
    def guide(
        self, topic: str | None = None, page: str | None = None, search: str | None = None,
        section: str | None = None,
    ) -> dict[str, Any]:
        try:
            if search:
                return guide.search(search, page.strip().lower() if page else None)
            if page:
                return guide.page(page, section)
            if section:
                raise ToolProblem("section= goes with page=, the page it is on.")
            old = skill.notice() if (topic or "start") == "start" else ""
            return ({"skill": old} if old else {}) | guide.card(topic or "start") | {
                "topics": [*guide.CARDS, "docs"],
                "next": (
                    "Read a card with topic=<one of topics>. Payload shapes for new modules: "
                    "topic=payloads. Built-in docs: search=<words>."
                ),
            }
        except ValueError as exc:
            raise ToolProblem(str(exc)) from exc

    def library(
        self,
        action: str = "search",
        query: str = "",
        kind: str | None = None,
        item_id: str | None = None,
        var: str | None = None,
        full: bool = False,
        limit: int = 30,
        workflow: str | None = None,
    ) -> dict[str, Any]:
        if action == "read" and item_id and workflow:
            from wp_agent.edit import workflow_rows

            data, _ = self._load(workflow)
            rows = workflow_rows(data, item_id)
            if rows:
                return self._fit({"rows": rows}, _ROW_HINT)
        lib = self.lib(required=True)
        assert lib is not None
        try:
            if kind is not None and kind not in (*library_mod.KINDS, "bundle", "module"):
                raise ToolProblem(f"kind is {', '.join(library_mod.KINDS)} or bundle, not "
                                  f"{kind!r}.")
            if action == "search":
                return self._fit(
                    lib.search(query, kind, max(1, min(limit, 200))),
                    "Search for more words, or one kind.")
            if action == "read":
                if not item_id:
                    raise ToolProblem("read needs id (from search).")
                try:
                    return self._fit(lib.read(item_id, full=full),
                                      "Read a bundle's modules one by one by their id.")
                except LibraryError as exc:
                    raise ToolProblem(
                        f"{exc} A module made inside a workflow is not in the library: pass "
                        "workflow=<file> to read that row, or wp_workflow_inspect with full=true."
                    ) from exc
            if action == "vars":
                return self._fit({"vars": lib.vars(var)}, "Pass var=<one variable>.")
            if action == "health":
                return self._fit(lib.health(), "Fix these first, then ask again.")
        except LibraryError as exc:
            raise ToolProblem(str(exc)) from exc
        finally:
            lib.close()
        raise ToolProblem("action must be search, read, vars or health.")

    def inspect(
        self,
        workflow: str,
        node: str | None = None,
        full: bool = False,
        row: str | None = None,
        find: str | None = None,
    ) -> dict[str, Any]:
        data, _ = self._load(workflow)
        graph = self._graph(data)
        try:
            if row is not None:
                return self._fit(explain.read_row(graph, node, str(row)), _ROW_HINT)
            if find is not None:
                if not find.strip():
                    raise ToolProblem("find needs a word or text to look for.")
                return self._fit(explain.find_text(graph, find, node), "Pass node= as well.")
            res = explain.inspect(graph, node, full=full)
        except ValueError as exc:
            raise ToolProblem(str(exc)) from exc
        if full and limits.size(res) > self.max_chars:
            res = explain.inspect(graph, node)
            res["cut"] = ("The payloads are too long to send at once, so they are left out. "
                          "Read one with row=<name, _uid or #N>, or look for a text with find=.")
        if limits.size(res) > self.max_chars:
            res = explain.compact(res)
        return self._fit(res, "Pass node=<id or title> to see one node whole.")

    def check(
        self, workflow: str, against: str | None = None, all: bool = False,  # noqa: A002
    ) -> dict[str, Any]:
        """Every problem, or with an earlier version of the file to compare
        with (the original beside an ``.edited`` copy), the new ones first."""
        from wp_agent.checks import check_workflow, grouped, keyed

        data, path = self._load(workflow)
        base: dict[str, Any] | None = None
        base_path: Path | None = None
        if against:
            base, base_path = self._load(against)
        elif path.stem.endswith(".edited"):
            beside = self._original(path)
            if beside.is_file():
                try:
                    base, base_path = self._load(str(beside))
                except ToolProblem:
                    pass  # a broken original says nothing about this file
        lib = self.lib()
        ids = lib.ids() if lib else None
        if lib:
            lib.close()
        res = check_workflow(self._graph(data), library=ids)
        most = 10_000 if all else 10
        out: dict[str, Any] = {
            "errors": len(res.errors),
            "warnings": sum(1 for f in res.findings if f.severity == "warning"),
        }
        if base is not None and base_path is not None:
            now = keyed(res.findings)
            was = keyed(check_workflow(self._graph(base), library=ids).findings)
            new = [f for k, f in now.items() if k not in was]
            old = [f for k, f in now.items() if k in was]
            fixed = [f for k, f in was.items() if k not in now]
            out["compared_with"] = str(base_path)
            out["new"] = grouped(new, most)
            out["fixed"] = len(fixed)
            out["already_there"] = grouped(old, most) if all else _tally(old)
            out["summary"] = (
                f"{_count(new)} new, {len(fixed)} fixed, {_count(old)} from before the edit."
                + (" The ones from before are still wrong: tell the user about them, don't "
                   "call the workflow clean." if any(f.severity != "info" for f in old) else "")
                + (" all=true lists them too." if old and not all else ""))
        else:
            out["findings"] = grouped(res.findings, most)
            if not res.findings:
                out["summary"] = "No problems found."
        out["canvas_ran"] = res.canvas_ran
        if res.canvas_note:
            out["canvas_note"] = res.canvas_note
        return self._fit(out, "Fix these first, then check again.")

    def _beside(self, path: Path, against: str) -> tuple[dict[str, Any], Path]:
        """The file to compare with: a path, or "original" for the one an
        ``.edited`` copy was made from."""
        if against.strip().lower() != "original":
            return self._load(against)
        if not path.stem.endswith(".edited"):
            raise ToolProblem('against="original" is for a <name>.edited.json; for another file '
                              "pass the path of the earlier version.")
        return self._load(str(self._original(path)))

    @staticmethod
    def _original(path: Path) -> Path:
        """What ``<name>.edited.json`` was made from: a .json, or a picture."""
        name = path.stem.removesuffix(".edited")
        beside = path.with_name(f"{name}.json")
        pic = path.with_name(f"{name}.png")
        return pic if pic.is_file() and not beside.is_file() else beside

    def run(
        self,
        workflow: str,
        runs: int = 1,
        set_inputs: dict[str, Any] | None = None,
        model: dict[str, str] | None = None,
        modes: dict[str, int] | None = None,
        detail: str = "concise",
        show: list[str] | None = None,
        against: str | None = None,
    ) -> dict[str, Any]:
        from wp_agent import report, settings
        from wp_agent.runner import RunResult, run_workflow

        if self.library_path:
            os.environ["WP_DB_PATH"] = self.library_path
        data, path = self._load(workflow)
        graph = self._graph(data)
        given = {str(k): v for k, v in (set_inputs or {}).items()}
        try:
            overrides, said = settings.expand(graph, given)
        except edit_mod.EditError as exc:
            raise ToolProblem(str(exc)) from exc
        gone = [k for k in modes or {} if str(k) not in graph.nodes]
        if gone:
            raise ToolProblem(f"modes: no node {', '.join(map(repr, gone))}; use node ids.")

        def runner(g: Any, over: dict[str, Any]) -> Any:
            # What `said` tells already needn't come back as a guessed input.
            told = {k for k in over if k not in given and k.split(".")[-1] in ROW_WIDGETS.values()}
            on = {k: int(v) for k, v in (modes or {}).items() if str(k) in g.nodes}
            return lambda i: run_workflow(
                g, overrides=over, quiet=told, model=model or {}, run=i, modes=on)

        if detail not in ("concise", "full"):
            raise ToolProblem(f"detail is concise or full, not {detail!r}.")
        one = runner(graph, overrides)
        other = None
        base_path, left_out = None, []
        if against:
            base, base_path = self._beside(path, against)
            base_graph = self._graph(base)
            base_over, left_out = settings.expand_what_fits(base_graph, given)
            left_out += [f"mode of node {k}" for k in modes or {} if str(k) not in base_graph.nodes]
            other = runner(base_graph, base_over)
        n = max(1, min(int(runs), MAX_RUNS))
        results: list[RunResult] = []
        before: list[RunResult] = []
        start = time.monotonic()
        for i in range(n):
            results.append(one(i))
            if other:
                before.append(other(i))
            if time.monotonic() - start > MAX_SECONDS:
                break
        out: dict[str, Any] = {
            "runs": len(results),
            "asked_runs": runs,
            "errors": sum(len(r.errors) for r in results),
        }
        if runs > MAX_RUNS:
            out["note"] = f"{MAX_RUNS} runs is the most one call does."
        if len(results) < n:
            out["stopped"] = f"Stopped after {MAX_SECONDS:.0f} seconds with the runs done so far."
        if said:
            out["set"] = said
        if before:
            was, _ = report.tally(before)
            now, _ = report.tally(results)
            res = compare.values(was, now, len(results), show)
            texts = [report.prompts(r) for r in before], [report.prompts(r) for r in results]
            diff = compare.differing(*texts)
            old, new = report.problems(before), report.problems(results)
            out["compared_with"] = str(base_path)
            out["verdict"] = compare.verdict(res, len(results), len(diff))
            out |= res
            if left_out:
                out["not_in_the_earlier_file"] = left_out
            if new - old:
                out["new_problems"] = sorted(new - old)[:20]
            if old - new:
                out["gone_problems"] = len(old - new)
            out["examples"] = [
                {"run": i + 1, **compare.example(texts[0][i], texts[1][i])} for i in diff[:3]]
        family = prompt_check.family_of(graph, results, model)
        look = prompt_check.hints(results, family)
        if before:
            had = {(h["node"], h["problem"]) for h in prompt_check.hints(before, family)}
            look = [h for h in look if (h["node"], h["problem"]) not in had]
        if look:
            out["look_at"] = prompt_check.shown(look)
        if detail == "full":
            out["results"] = report.full(results, show)
            out["reading"] = ("Each node lists only the variables it set or changed; the rest came "
                           "down the chain as they were.")
        elif not before:
            out["text"] = report.run_text(results)
            if n > 1 or show:
                out["counts"] = report.counts_text(results, show=show)
        return self._fit(out, "Ask for fewer runs, or show=[the variables you need].")

    def order_explain(self, workflow: str, node: str, row: str) -> dict[str, Any]:
        data, _ = self._load(workflow)
        try:
            return explain.order_explain(self._graph(data), node, row)
        except ValueError as exc:
            raise ToolProblem(str(exc)) from exc

    def edit(
        self,
        workflow: str,
        ops: list[dict[str, Any]],
        out: str | None = None,
        force: bool = False,
        replace: bool = False,
        preview: bool = False,
    ) -> dict[str, Any]:
        data, path = self._load(workflow)
        if preview:
            return self._preview(data, ops)
        source = json.dumps(data, ensure_ascii=False, indent=1) \
            if path.suffix.lower() == ".png" else path.read_bytes().decode("utf-8")
        chained = not out and path.stem.endswith(".edited")
        if out:
            target = Path(out).expanduser()
        elif chained:
            # Editing our own copy again: keep working on it rather than piling up
            # <name>.edited.edited.json files. The user's original is never touched.
            target = path
        else:
            target = path.with_name(f"{path.stem}.edited.json")
        if target.suffix.lower() != ".json":
            raise ToolProblem("out must be a .json path.")
        self._inside(target)
        if target.resolve() == path.resolve() and not (replace or chained):
            raise ToolProblem(
                "out is the input file: pass replace=true to overwrite it, or "
                "leave out empty to write <name>.edited.json beside it."
            )
        lib = self.lib()
        try:
            result, new = edit_mod.apply(data, ops, lib=lib, force=force)
        except edit_mod.EditError as exc:
            raise ToolProblem(str(exc)) from exc
        finally:
            if lib:
                lib.close()
        other = target.resolve() != path.resolve() and target.is_file()
        if other and not replace and target.read_bytes().decode("utf-8", "replace") != source:
            # Starting from the original again would write over every edit made
            # in the copy so far, and nothing would say so.
            raise ToolProblem(
                f"{target.name} is there already and holds earlier edits, which this would throw "
                f"away. To go on from them pass workflow={str(target)!r}. To start over from "
                f"{path.name} pass replace=true, or write elsewhere with out."
            )
        steps = Steps(target)
        try:
            kept = steps.write(
                json.dumps(result.data, ensure_ascii=False, indent=1), result.done, source)
        except OSError as exc:
            raise ToolProblem(f"Couldn't write {target}: {exc}. Nothing was changed.") from exc
        res: dict[str, Any] = {
            "written": str(target),
            "done": result.done,
            "asked": len(ops),
            "applied": len(result.done),
        }
        if new:
            res["new_problems_forced"] = new
        if result.still:
            res["still_to_do"] = result.still
        if result.watch:
            before = '"original"' if target.stem.endswith(".edited") else "<the file before>"
            res["watch"] = [*result.watch, "Compare the odds before and after: wp_workflow_run "
                            f"with against={before}, runs=200 and show=[its variables]."]
        if result.old:
            res["problems_from_before"] = (
                f"{result.old} that the workflow already had (wp_workflow_check lists them).")
        if result.fixed:
            res["fixed"] = result.fixed
        res["undo"] = (f"wp_workflow_undo takes this back ({len(steps.undo)} step(s) kept)." if kept
                       else "The version before couldn't be kept, so this can't be undone.")
        res["next"] = "Run wp_workflow_check on the written file, then wp_workflow_run." + (
            " Before you finish, deal with still_to_do (add_render gives the image half)."
            if result.still else "")
        return res

    def _preview(self, data: dict[str, Any], ops: list[dict[str, Any]]) -> dict[str, Any]:
        """What the ops would do, with nothing written."""
        lib = self.lib()
        try:
            result, new = edit_mod.apply(data, ops, lib=lib, force=True)
        except edit_mod.EditError as exc:
            raise ToolProblem(str(exc)) from exc
        finally:
            if lib:
                lib.close()
        res: dict[str, Any] = {"preview": "Nothing is written.", "done": result.done,
                               "fixed": result.fixed, "problems_left": result.left}
        if new:
            res["new_problems"] = new
        if result.watch:
            res["watch"] = result.watch
        res["next"] = ("These ops would be refused: change them." if new else
                       "Send the same ops without preview to write them.")
        return self._fit(res, "Preview fewer ops at once.")

    def undo(
        self, workflow: str, action: str = "undo", steps: int = 1, force: bool = False,
    ) -> dict[str, Any]:
        path = self._inside(Path(workflow).expanduser())
        kept = Steps(path)
        if not kept.undo and not kept.redo and not path.stem.endswith(".edited"):
            beside = Steps(path.with_name(f"{path.stem}.edited.json"))
            if beside.undo or beside.redo:
                raise ToolProblem(f"Edits went into {beside.path.name}: pass that file.")
        if action == "list":
            return self._fit({"file": str(path), **kept.listing()}, "Undo a few steps first.")
        if action not in ("undo", "redo"):
            raise ToolProblem("action is undo, redo or list.")
        try:
            done = kept.go(max(1, int(steps)), redo=action == "redo", force=force)
        except StepError as exc:
            raise ToolProblem(str(exc)) from exc
        except OSError as exc:
            raise ToolProblem(f"Couldn't write {path}: {exc}.") from exc
        return {"written": str(path), "undone" if action == "undo" else "done_again": done,
                "left_to_undo": len(kept.undo), "left_to_redo": len(kept.redo)}

    # ── the Test Runner ──
    @staticmethod
    def _stack_items(stack: list[Any]) -> list[dict[str, Any]]:
        from wp_nodes.standins import KINDS as STANDIN_KINDS

        items: list[dict[str, Any]] = []
        for s in stack:
            if isinstance(s, str):
                items.append({"module": s})
            elif isinstance(s, dict) and (s.get("module") or s.get("bundle")):
                items.append(dict(s))
            elif isinstance(s, dict) and isinstance(s.get("standin"), dict):
                items.append({"standin": s["standin"]})
            elif isinstance(s, dict) and s.get("kind") in STANDIN_KINDS:
                # A stand-in written without its {"standin": …} wrapper (agent
                # runs, 16/12): it is one all the same.
                items.append({"standin": s})
            elif isinstance(s, dict) and isinstance(s.get("payload"), dict):
                items.append({"draft": s})
            else:
                raise ToolProblem(
                    'stack items are library ids, {"bundle": "<id>"}, {"standin": {...}}, e.g. '
                    '{"standin": {"kind": "toggles", "rows": [{"var": "night", "on": true}]}}, '
                    'a new module {"kind", "name", "payload"} that isn\'t saved yet, or a changed '
                    'one {"module": "<id>", "edits": [...]} (or "payload").'
                )
        if not any("standin" not in i for i in items):
            raise ToolProblem("stack needs at least one module or bundle id.")
        return items

    @staticmethod
    def _add_drafts(mem: Any, items: list[dict[str, Any]]) -> list[str]:
        """Put the stack's unsaved modules and changes into the copy, and the
        ids they got into the items. Says what was put in."""
        known = library_edit.wildcards(mem)
        taken = {r[0] for r in mem.execute("SELECT id FROM modules UNION SELECT id FROM bundles")}
        drafts: list[tuple[str, str, dict[str, Any], dict[str, Any]]] = []
        said = []
        for item in items:
            d = item.pop("draft", None)
            if d is None:
                continue
            extra = set(d) - {"kind", "type", "name", "payload", "instance", "enabled"}
            if extra:
                raise edit_mod.EditError(
                    f"a new module has no field {', '.join(map(repr, sorted(extra)))}; it takes "
                    "kind, name, payload and instance.")
            kind = edit_mod.infer_kind(d.get("kind") or d.get("type"), d["payload"])
            name = str(d.get("name") or kind)
            mid = library_edit.draft_id(kind, name, taken)
            taken.add(mid)
            if kind == "wildcard":
                if name.strip().lower() in {n.strip().lower() for n in known.values()}:
                    said.append(f"{name} is also the name of a saved wildcard; rules that name "
                                "it mean this new one")
                    known = {i: n for i, n in known.items()
                             if n.strip().lower() != name.strip().lower()}
                known[mid] = name
            item["module"] = mid
            item |= {k: d[k] for k in ("instance", "enabled") if k in d}
            drafts.append((kind, mid, {"name": name}, json.loads(json.dumps(d["payload"]))))
        # The new ones first, all of them named before any is read: a rule may
        # sit above the wildcard it is about, and a change may point at one.
        for kind, mid, meta, payload in drafts:
            edit_mod.fill_ids(kind, payload)
            library_edit.name_ids(kind, payload, known)
            edit_mod._check_payload(kind, payload)
            library_mod.create_module(mem, kind=kind, payload=payload, item_id=mid, **meta)
            said.append(f"new {kind} {meta['name']}")
        for item in items:
            if "module" in item and ("edits" in item or "payload" in item):
                plan, _ = library_edit.plan_module(
                    mem, str(item["module"]), edits=item.pop("edits", None),
                    payload=item.pop("payload", None), known=known)
                if plan.lines:
                    library_edit.apply(mem, plan)
                    said.append(f"{plan.name} changed: " + "; ".join(plan.lines[:6]))
        return said

    def _test_once(
        self, conn: Any, items: list[dict[str, Any]], *, seeds: list[int],
        standins: list[dict[str, Any]], pins: dict[str, str], samples: int,
    ) -> tuple[dict[str, Any], list[str]]:
        from engine.scenario import run_scenario
        from wp_api.test_runner import ScenarioError, _build_catalog, _build_stack, _stages
        from wp_nodes.standins import StandinError, build_frames, seed_from_of

        try:
            modules, layout, missing, placed = _build_stack(conn, items)
            catalog = _build_catalog(conn, modules)
        except ScenarioError as exc:
            raise ToolProblem(str(exc)) from exc
        if missing:
            raise ToolProblem(
                "Not in the library: " + ", ".join(f"{m['kind']} {m['id']}" for m in missing)
            )
        try:
            upstream = [*standins, *(spec for at, spec in placed if at == 0)]
            between = [(at, spec) for at, spec in placed if at > 0]
            frames = build_frames(upstream) if upstream else None
            sf = seed_from_of(upstream + [spec for _at, spec in between])
            stages = _stages(between)
        except StandinError as exc:
            raise ToolProblem(f"standins: {exc}") from exc
        res = run_scenario(
            modules, seeds=seeds, catalog=catalog, pins=pins, frames=frames, seed_from=sf,
            stages=stages, sample_limit=samples, value_limit=1000,
        )
        return res, [f"{s['name']} ({s['type']})" for s in layout]

    def test(
        self,
        stack: list[Any],
        seeds: int = 200,
        seed_from: int | None = None,
        standins: list[dict[str, Any]] | None = None,
        pins: dict[str, str] | None = None,
        show: list[str] | None = None,
        samples: int = 5,
        against: str | list[Any] | None = None,
        preview: str | None = None,
    ) -> dict[str, Any]:
        items = self._stack_items(stack)
        new = any("draft" in i for i in items)
        changed = bool(preview) or any("edits" in i or "payload" in i for i in items)
        if against is None and changed:
            against = "library"
        other = self._stack_items(against) if isinstance(against, list) else None
        if against is not None and other is None and against != "library":
            raise ToolProblem('against is "library" (the same stack as it is saved) or a stack.')
        if against == "library":
            other = [{k: v for k, v in i.items() if k not in ("edits", "payload")}
                     for i in items if "draft" not in i]
            if not any("standin" not in i for i in other):
                raise ToolProblem("Nothing on this stack is in the library yet, so there is "
                                  "nothing to compare with; pass against=[another stack].")
        lib = self.lib(required=not (new and all("draft" in i or "standin" in i for i in items)))
        count = max(1, min(int(seeds), MAX_TEST_SEEDS))
        start = 0 if seed_from is None else int(seed_from)
        kw: dict[str, Any] = {"seeds": list(range(start, start + count)), "pins": pins or {},
                              "standins": list(standins or []),
                              "samples": max(0, min(samples, 50))}
        conns = []
        said: list[str] = []
        base = None
        try:
            mem = library_edit.sandbox(lib.conn if lib else None)
            conns.append(mem)
            if other is not None:
                was = library_edit.sandbox(mem)
                conns.append(was)
                self._add_drafts(was, other)
                base, _ = self._test_once(was, other, **kw)
            if preview:
                plan = self._plan(preview)
                library_edit.apply(mem, plan)
                said.append(f"{plan.name} as previewed: " + "; ".join(plan.lines[:6]))
            said += self._add_drafts(mem, items)
            res, layout = self._test_once(mem, items, **kw)
        except (LibraryError, edit_mod.EditError) as exc:
            raise ToolProblem(str(exc)) from exc
        finally:
            for c in conns:
                c.close()
            if lib:
                lib.close()
        want = {v.strip().lstrip("$") for v in show or []}
        out: dict[str, Any] = {"runs": res["runs"], "frames": res.get("frames", 1),
                               "failed": res["failed"], "stack": layout}
        if said:
            out["not_saved"] = said
        if base is not None:
            now_c, was_c = ({k: Counter(v["counts"]) for k, v in r["variables"].items()}
                            for r in (res, base))
            diff = compare.values(was_c, now_c, count, show)
            out["verdict"] = compare.verdict(diff, res["runs"])
            out |= diff
            had = {(w["type"], w["message"]) for w in base["warnings"]}
            fresh = [w["message"] for w in res["warnings"] if (w["type"], w["message"]) not in had]
            if fresh:
                out["new_warnings"] = fresh[:20]
            if base["failed"] != res["failed"]:
                out["failed_before"] = base["failed"]
            return self._fit(out, "Pass show=[the variables you need].")
        variables = {}
        for name, v in res["variables"].items():
            if want and name not in want:
                continue
            top = sorted(v["counts"].items(), key=lambda kv: -kv[1])[:12]
            variables[name] = {
                "distinct": v["distinct"],
                "top": dict(top),
                **({"internal": True} if v.get("internal") else {}),
            }
        return self._fit(out | {
            "variables": variables,
            "warnings": [
                {"type": w["type"], "message": w["message"], "count": w["count"]}
                for w in res["warnings"][:20]
            ],
            "samples": [
                {
                    "seed": s["seed"],
                    **({"frame": s["frame"]} if "frame" in s else {}),
                    "vars": {k: v for k, v in s["vars"].items() if not want or k in want},
                    **({"error": s["error"]} if s.get("error") else {}),
                }
                for s in res["samples"][:samples]
            ],
        }, "Pass show=[the variables you need].")

    # ── library writes ──
    def _plan(self, token: str) -> library_edit.Plan:
        plan = self.plans.get(str(token).strip())
        if plan is None:
            raise ToolProblem(f"No preview {token!r} (saved already, or the server was restarted). "
                              "Make the change with wp_library_write again for a new one.")
        return plan

    def _keep_backup(self) -> dict[str, str]:
        """The library before this server's first change, in the manager's own
        backups. Nothing is saved when it can't be made."""
        import sqlite3

        from engine.db.backups import backup_before_agent

        try:
            entry = backup_before_agent(library_mod.db_path(self.library_path),
                                        fresh=self.backup is None)
        except (OSError, sqlite3.Error) as exc:
            raise ToolProblem(f"Nothing was saved: the library couldn't be backed up first "
                              f"({exc}).") from exc
        if entry is None:
            return {"backup": "none: backups are switched off in Settings"}
        self.backup = entry["name"]
        return {"backup": f"{entry['name']} (Settings › Library & data › Backups restores it)"}

    def library_write(
        self,
        action: str,
        name: str = "",
        kind: str | None = None,
        payload: dict[str, Any] | None = None,
        item_id: str | None = None,
        children: list[str] | None = None,
        description: str = "",
        edits: Any = None,
        token: str | None = None,
    ) -> dict[str, Any]:
        if not self.allow_write:
            raise ToolProblem(
                "Writing to the library is off. The user starts the server with "
                "--allow-write to allow it; until then, add new modules inline with "
                "wp_workflow_edit add_module (kind + name + payload), and try them with wp_test."
            )
        try:
            if action == "save":
                if not token:
                    raise ToolProblem("save needs token, from the preview.")
                plan = self._plan(token)
                kept = self._keep_backup()
                conn = library_mod.connect(self.library_path, write=True)
                try:
                    saved = library_edit.apply(conn, plan)
                finally:
                    conn.close()
                    self.plans.pop(str(token).strip(), None)
                return {"saved": saved, "changes": library_edit.changes.capped(plan.lines), **kept}
            if action in ("create_module", "create_bundle"):
                return self._create(action, name, kind, payload, children, description)
            if action not in ("update_module", "edit_module", "update_bundle"):
                raise ToolProblem("action must be create_module, edit_module, update_module, "
                                  "create_bundle, update_bundle or save.")
            if not item_id:
                raise ToolProblem(f"{action} needs id.")
            if action == "edit_module" and edits is None and not (name or description):
                raise ToolProblem('edit_module needs edits, e.g. [{"path": "options/rain/weight", '
                                  '"value": 2}], or a new name or description.')
            conn = library_mod.connect(self.library_path)
            try:
                if action == "update_bundle":
                    plan, shown = library_edit.plan_bundle(
                        conn, item_id, name=name, description=description, children=children)
                else:
                    plan, shown = library_edit.plan_module(
                        conn, item_id, kind=kind, name=name, description=description,
                        payload=payload, edits=edits)
            finally:
                conn.close()
        except (LibraryError, edit_mod.EditError) as exc:
            raise ToolProblem(str(exc)) from exc
        if not plan.lines:
            return {**shown, "summary": "This changes nothing: the library has it like that."}
        made = secrets.token_hex(3)
        self.plans[made] = plan
        while len(self.plans) > 20:
            del self.plans[next(iter(self.plans))]
        return self._fit({
            "preview": "Nothing is saved yet.", **shown, "token": made,
            "next": f"Check the changes are the ones you meant. wp_test preview={made!r} compares "
                    "the odds before and after. Tell the user what changes, then save it with "
                    f"wp_library_write action=save token={made!r}.",
        }, "The plan itself is whole; save writes all of it.")

    def _create(
        self, action: str, name: str, kind: str | None, payload: dict[str, Any] | None,
        children: list[str] | None, description: str,
    ) -> dict[str, Any]:
        made_kind = ""
        if action == "create_module":
            made_kind = edit_mod.infer_kind(kind, payload)
            if not made_kind or not isinstance(payload, dict):
                raise ToolProblem("needs kind and payload (wp_guide topic=<kind> shows one).")
            if made_kind not in library_mod.KINDS:
                raise ToolProblem(f"kind must be one of {', '.join(library_mod.KINDS)}")
            edit_mod.fill_ids(made_kind, payload)
            library_mod.check_payload(made_kind, payload)
            library_edit.check_name(made_kind, name or made_kind)
        elif not children:
            raise ToolProblem("needs children: library ids in order.")
        kept = self._keep_backup()
        conn = library_mod.connect(self.library_path, write=True)
        try:
            if action == "create_bundle":
                made = library_mod.create_bundle(
                    conn, name=name or "Bundle", children=children or [], description=description)
            else:
                assert payload is not None
                library_edit.name_ids(made_kind, payload, library_edit.wildcards(conn))
                made = library_mod.create_module(
                    conn, kind=made_kind, name=name or made_kind, payload=payload,
                    description=description)
        finally:
            conn.close()
        return made | kept

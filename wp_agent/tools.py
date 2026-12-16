"""The agent tools as plain functions (the MCP server wraps them).

Every function returns plain data and raises :class:`ToolProblem` with a
message that says what was wrong and how to fix it. Paths are the user's
own files; results are written next to the input, never over it unless the
caller says ``replace``.
"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from wp_agent import edit as edit_mod
from wp_agent import explain, guide
from wp_agent.library import Library, LibraryError, write_bundle, write_module

MAX_RUNS = 50
MAX_TEST_SEEDS = 2000


class ToolProblem(ValueError):
    """A request the tool can't do; the message tells the model what to change."""


@dataclass
class Agent:
    library_path: str | None = None
    allow_write: bool = False
    #: Folders the workflow tools may read and write in (``mcp --root``);
    #: empty means anywhere. An agent run once pointed its shell at the
    #: whole PC (16/12): with roots set, the tools can't follow.
    roots: tuple[str, ...] = ()

    # ── helpers ──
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
        if path.suffix.lower() != ".json":
            raise ToolProblem("workflow must be a .json file saved from ComfyUI (Workflow › Save).")
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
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
        self, topic: str | None = None, page: str | None = None, search: str | None = None
    ) -> dict[str, Any]:
        try:
            if page:
                return guide.page(page)
            if search:
                return {"results": guide.search(search)}
            return guide.card(topic or "start") | {
                "topics": list(guide.CARDS),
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
                return {"rows": rows}
        lib = self.lib(required=True)
        assert lib is not None
        try:
            if action == "search":
                return lib.search(query, kind, max(1, min(limit, 200)))
            if action == "read":
                if not item_id:
                    raise ToolProblem("read needs id (from search).")
                try:
                    return lib.read(item_id, full=full)
                except LibraryError as exc:
                    raise ToolProblem(
                        f"{exc} A module made inside a workflow is not in the library: pass "
                        "workflow=<file> to read that row, or wp_workflow_inspect with full=true."
                    ) from exc
            if action == "vars":
                return {"vars": lib.vars(var)}
        except LibraryError as exc:
            raise ToolProblem(str(exc)) from exc
        finally:
            lib.close()
        raise ToolProblem("action must be search, read or vars.")

    def inspect(self, workflow: str, node: str | None = None, full: bool = False) -> dict[str, Any]:
        data, _ = self._load(workflow)
        try:
            return explain.inspect(self._graph(data), node, full=full)
        except ValueError as exc:
            raise ToolProblem(str(exc)) from exc

    def check(self, workflow: str) -> dict[str, Any]:
        from wp_agent.checks import check_workflow

        data, _ = self._load(workflow)
        lib = self.lib()
        ids = lib.ids() if lib else None
        if lib:
            lib.close()
        res = check_workflow(self._graph(data), library=ids)
        out = res.as_dict()
        out["errors"] = len(res.errors)
        out["warnings"] = sum(1 for f in res.findings if f.severity == "warning")
        if not res.findings:
            out["summary"] = "No problems found."
        return out

    def run(
        self,
        workflow: str,
        runs: int = 1,
        set_inputs: dict[str, Any] | None = None,
        model: dict[str, str] | None = None,
        modes: dict[str, int] | None = None,
        detail: str = "concise",
    ) -> dict[str, Any]:
        from wp_agent import report
        from wp_agent.runner import run_workflow

        if self.library_path:
            os.environ["WP_DB_PATH"] = self.library_path
        data, _ = self._load(workflow)
        graph = self._graph(data)
        n = max(1, min(int(runs), MAX_RUNS))
        results = [
            run_workflow(
                graph,
                overrides=set_inputs or {},
                model=model or {},
                run=i,
                modes={k: int(v) for k, v in (modes or {}).items()},
            )
            for i in range(n)
        ]
        out: dict[str, Any] = {
            "runs": n,
            "asked_runs": runs,
            "errors": sum(len(r.errors) for r in results),
        }
        if detail == "full":
            out["results"] = report.as_json(results)
        else:
            out["text"] = report.run_text(results)
            if n > 1:
                out["counts"] = report.counts_text(results)
        return out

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
    ) -> dict[str, Any]:
        data, path = self._load(workflow)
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
        target.write_text(json.dumps(result.data, ensure_ascii=False, indent=1), encoding="utf-8")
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
        res["next"] = "Run wp_workflow_check on the written file, then wp_workflow_run." + (
            " Before you finish, deal with still_to_do (add_render gives the image half)."
            if result.still else "")
        return res

    def test(
        self,
        stack: list[Any],
        seeds: int = 200,
        seed_from: int | None = None,
        standins: list[dict[str, Any]] | None = None,
        pins: dict[str, str] | None = None,
        show: list[str] | None = None,
        samples: int = 5,
    ) -> dict[str, Any]:
        from engine.scenario import run_scenario
        from wp_api.test_runner import ScenarioError, _build_catalog, _build_stack, _stages
        from wp_nodes.standins import KINDS as STANDIN_KINDS
        from wp_nodes.standins import StandinError, build_frames, seed_from_of

        items: list[dict[str, Any]] = []
        for s in stack:
            if isinstance(s, str):
                items.append({"module": s})
            elif isinstance(s, dict) and (s.get("module") or s.get("bundle")):
                items.append(s)
            elif isinstance(s, dict) and isinstance(s.get("standin"), dict):
                items.append({"standin": s["standin"]})
            elif isinstance(s, dict) and s.get("kind") in STANDIN_KINDS:
                # A stand-in written without its {"standin": …} wrapper (agent
                # runs, 16/12): it is one all the same.
                items.append({"standin": s})
            else:
                raise ToolProblem(
                    'stack items are library ids, {"bundle": "<id>"} or {"standin": {...}}, '
                    'e.g. {"standin": {"kind": "toggles", "rows": [{"var": "night", '
                    '"on": true}]}}. A module not in the library can\'t be tested here: '
                    'save it with wp_library_write first.'
                )
        if not any("standin" not in i for i in items):
            raise ToolProblem("stack needs at least one module or bundle id.")
        lib = self.lib(required=True)
        assert lib is not None
        try:
            from engine.db.connection import get_connection

            conn = get_connection(lib.path)
            try:
                modules, layout, missing, placed = _build_stack(conn, items)
                catalog = _build_catalog(conn, modules)
            except ScenarioError as exc:
                raise ToolProblem(str(exc)) from exc
            finally:
                conn.close()
        finally:
            lib.close()
        if missing:
            raise ToolProblem(
                "Not in the library: " + ", ".join(f"{m['kind']} {m['id']}" for m in missing)
            )
        count = max(1, min(int(seeds), MAX_TEST_SEEDS))
        start = 0 if seed_from is None else int(seed_from)
        try:
            upstream = list(standins or []) + [spec for at, spec in placed if at == 0]
            between = [(at, spec) for at, spec in placed if at > 0]
            frames = build_frames(upstream) if upstream else None
            sf = seed_from_of(upstream + [spec for _at, spec in between])
            stages = _stages(between)
        except StandinError as exc:
            raise ToolProblem(f"standins: {exc}") from exc
        res = run_scenario(
            modules,
            seeds=list(range(start, start + count)),
            catalog=catalog,
            pins=pins or {},
            frames=frames,
            seed_from=sf,
            stages=stages,
            sample_limit=max(0, min(samples, 50)),
        )
        want = {v.lstrip("$") for v in show or []}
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
        return {
            "runs": res["runs"],
            "frames": res.get("frames", 1),
            "failed": res["failed"],
            "stack": [f"{s['name']} ({s['type']})" for s in layout],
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
        }

    def library_write(
        self,
        action: str,
        name: str = "",
        kind: str | None = None,
        payload: dict[str, Any] | None = None,
        item_id: str | None = None,
        children: list[str] | None = None,
        description: str = "",
    ) -> dict[str, Any]:
        if not self.allow_write:
            raise ToolProblem(
                "Writing to the library is off. The user starts the server with "
                "--allow-write to allow it; until then, add new modules inline with "
                "wp_workflow_edit add_module (kind + name + payload)."
            )
        try:
            if action in ("create_module", "update_module"):
                kind = edit_mod.infer_kind(kind, payload) or None
                if not kind or not isinstance(payload, dict):
                    raise ToolProblem("needs kind and payload (wp_guide topic=<kind> shows one).")
                if action == "update_module" and not item_id:
                    raise ToolProblem("update_module needs id.")
                from wp_agent.edit import fill_ids

                fill_ids(kind, payload)
                return write_module(
                    self.library_path,
                    kind=kind,
                    name=name or kind,
                    payload=payload,
                    description=description,
                    item_id=item_id if action == "update_module" else None,
                )
            if action in ("create_bundle", "update_bundle"):
                if not children:
                    raise ToolProblem("needs children: library ids in order.")
                return write_bundle(
                    self.library_path,
                    name=name or "Bundle",
                    children=children,
                    description=description,
                    item_id=item_id if action == "update_bundle" else None,
                )
        except LibraryError as exc:
            raise ToolProblem(str(exc)) from exc
        raise ToolProblem(
            "action must be create_module, update_module, create_bundle or update_bundle."
        )

"""``python -m wp_agent run WORKFLOW.json`` — run a workflow's WP nodes headless.

Examples::

    python -m wp_agent run "WP Parts.json"
    python <extension folder>/wp_agent run "WP Parts.json"   (from anywhere)
    python -m wp_agent run "WP Parts.json" --runs 20 --counts
    python -m wp_agent run wf.json --set 5.count=4 --model family=SDXL
    python -m wp_agent run wf.json --library "C:/ComfyUI/user/wildcard-pipeline.db" --json
    python -m wp_agent check "WP Parts.json"
    python -m wp_agent mcp --library "C:/ComfyUI/user/wildcard-pipeline.db"
    python -m wp_agent skill --to ~/.claude/skills
    python -m wp_agent skill --update

No model, sampler or image is loaded, so it needs no GPU and no ComfyUI.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from typing import Any

if not __package__:
    # Run as a folder or file (`python .../wp_agent mcp`), not with -m: put the extension
    # folder on sys.path ourselves, since ComfyUI's embedded Python ignores PYTHONPATH.
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def _value(raw: str) -> Any:
    try:
        return json.loads(raw)
    except ValueError:
        return raw


def _pairs(items: list[str], flag: str) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for item in items:
        if "=" not in item:
            raise SystemExit(f"{flag} takes KEY=VALUE, got {item!r}")
        k, v = item.split("=", 1)
        out[k.strip()] = _value(v)
    return out


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m wp_agent", description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    run = sub.add_parser("run", help="run the workflow's WP nodes and print the prompts")
    run.add_argument("workflow", help="a workflow saved from ComfyUI (not the API export), "
                          "or a PNG it made")
    run.add_argument("--library",
                     help="the WP library database (default: as ComfyUI finds it, or WP_DB_PATH)")
    run.add_argument("--runs", type=int, default=1,
                     help="queue presses to simulate (seeds move on each run)")
    run.add_argument("--set", action="append", default=[], metavar="NODE.INPUT=VALUE",
                     help="override an input or a switch, slider or seed row by name, "
                          "e.g. 5.count=4, 12.seed=7 or 7.rain=true (repeatable)")
    run.add_argument("--model", action="append", default=[], metavar="KEY=VALUE",
                     help="what WP Model Info would detect: family=SDXL, variant=…, name=…")
    run.add_argument("--mode", action="append", default=[], metavar="NODE=MODE",
                     help="run with a node's mode changed: 0 on, 2 muted, 4 bypassed (repeatable)")
    run.add_argument("--vars", action="store_true", help="also print every Context's variables")
    run.add_argument("--all", action="store_true",
                     help="also print Assemblers whose text goes on through a Prompt Cleaner")
    run.add_argument("--counts", action="store_true", help="print value counts across runs")
    run.add_argument("--json", action="store_true", help="print JSON instead of text")
    chk = sub.add_parser("check", help="check the workflow: structure + what the canvas would flag")
    chk.add_argument("workflow", help="a workflow saved from ComfyUI (not the API export), "
                          "or a PNG it made")
    chk.add_argument("--library",
                     help="the WP library database (default: as ComfyUI finds it, or WP_DB_PATH)")
    chk.add_argument("--no-canvas", action="store_true",
                     help="structure checks only (skip the Node.js canvas checks)")
    chk.add_argument("--json", action="store_true", help="print JSON instead of text")
    srv = sub.add_parser("mcp", help="serve the agent tools over MCP (stdio); needs mcp")
    srv.add_argument("--library",
                     help="the WP library database (default: as ComfyUI finds it, or WP_DB_PATH)")
    srv.add_argument("--allow-write", action="store_true",
                     help="let the agent save modules and bundles to the library")
    srv.add_argument("--root", action="append", default=[], metavar="DIR",
                     help="only read and write workflows under DIR (repeatable; "
                          "default: anywhere)")
    sk = sub.add_parser("skill", help="print the agent skill, or install both with --to")
    sk.add_argument("--to", metavar="DIR",
                    help="a skills folder: writes wildcard-pipeline/SKILL.md and "
                         "wildcard-pipeline-packs/SKILL.md there")
    sk.add_argument("--update", action="store_true",
                    help="update every installed copy (the old one stays as SKILL.md.bak)")
    args = ap.parse_args(argv)

    if args.cmd == "skill":
        from wp_agent import skill

        if args.update:
            done = skill.update()
            for p in done:
                print(f"updated {p}")
            if not done:
                found = skill.installed()
                print(f"up to date: {', '.join(map(str, found))}" if found else
                      "no installed copy found; install one with --to <skills folder>")
        if args.to:
            for p in skill.install(args.to):
                print(f"wrote {p}")
        elif not args.update:
            sys.stdout.write(skill.text())
        return 0

    if args.cmd == "mcp":
        try:
            import mcp  # noqa: F401
        except ImportError:
            print('error: the MCP server needs the mcp package: pip install "mcp>=2.3"',
                  file=sys.stderr)
            return 2
        from wp_agent.server import main as serve

        serve(args.library, args.allow_write, args.root)
        return 0

    if args.library:
        os.environ["WP_DB_PATH"] = args.library
    from wp_agent import prompt_check, report, settings
    from wp_agent.edit import EditError
    from wp_agent.runner import run_workflow
    from wp_agent.workflow import WorkflowError, load_workflow_file

    try:
        graph = load_workflow_file(args.workflow)
    except (WorkflowError, ValueError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    if args.cmd == "check":
        from wp_agent.checks import check_text, check_workflow

        result = check_workflow(graph, canvas=not args.no_canvas)
        if args.json:
            json.dump(result.as_dict(), sys.stdout, ensure_ascii=False, indent=1)
            print()
        else:
            print(check_text(result))
        return 1 if result.errors else 0
    runs = max(1, min(args.runs, 1000))
    try:
        overrides, said = settings.expand(graph, _pairs(args.set, "--set"))
    except EditError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    for line in said:
        print(f"set {line}", file=sys.stderr)
    model = {k: str(v) for k, v in _pairs(args.model, "--model").items()}
    modes = {k: int(v) for k, v in _pairs(args.mode, "--mode").items()}
    results = [
        run_workflow(graph, overrides=overrides, model=model, run=i, modes=modes)
        for i in range(runs)
    ]
    if args.json:
        json.dump(report.as_json(results), sys.stdout, ensure_ascii=False, indent=1, default=str)
        print()
    else:
        print(report.run_text(results, show_vars=args.vars, show_all=args.all))
        look = prompt_check.hints(results, prompt_check.family_of(graph, results, model))
        if look:
            print(report.hints_text(look))
        if args.counts:
            print(report.counts_text(results))
    return 1 if any(r.errors for r in results) else 0


if __name__ == "__main__":
    raise SystemExit(main())

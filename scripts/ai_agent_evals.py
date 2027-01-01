"""Score an AI agent that builds and edits workflows through the MCP server.

The agent (DeepSeek Harness headless, Claude Code, anything that speaks MCP)
gets one task at a time with `python <ext>/wp_agent mcp --library … --allow-write`
as its tool server. This script only prepares the tasks and scores what the
agent left behind; it never talks to a model itself.

USAGE
-----
    python scripts/ai_agent_evals.py prepare DIR [--only T1,T4] [--library DB]
    python scripts/ai_agent_evals.py score DIR [--out agent-evals.md]

``prepare`` makes ``DIR/<task>/`` per task: ``task.txt`` (the prompt to give
the agent), ``workflow.json`` (an empty canvas or a copy of an example
workflow, broken on purpose for the repair tasks) and ``library.db`` (an
empty library, or a copy of ``--library``). Run the agent once per folder,
from inside it, with its MCP server on that folder's ``library.db``, and
save its event log there as ``run.jsonl`` when the harness writes one.

``score`` reads each folder: the newest ``*.edited.json`` (the MCP tools
never overwrite the original), else ``workflow.json``. It loads it, runs
`wp_agent check` and `wp_agent run` on it (headless, no ComfyUI), and checks
each task's expectations on the printed prompts:

- loads / check errors / run errors;
- the WP node types the task needs;
- words that must show (``has``), in every prompt (``every``), never
  together (``never``), in a negative (``negative_has``);
- a part that stays the same in every frame of a Loop (``held``);
- distinct prompts over the runs (``distinct``);
- how often something shows where something else does (``odds``);
- what the edit may touch (``only_nodes``, ``same_rows``, ``switches_on``);
- no slips in the printed text (``no_slips``);
- conditions (``cases``): the same checks with a model or inputs set;
- from ``run.jsonl`` when present: MCP tool calls, failed ones, and how many
  characters of answers the agent had to read.

It is not part of CI: it needs an agent and a model.
"""
from __future__ import annotations

import argparse
import copy
import json
import re
import shutil
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.agent_eval_starts import STARTS  # noqa: E402

EXAMPLES = ROOT / "example_workflows"
EMPTY = {"last_node_id": 0, "last_link_id": 0, "nodes": [], "links": [], "groups": [],
         "config": {}, "extra": {}, "version": 0.4}

#: Said before every task: how to work, where the files are.
PREAMBLE = (
    "Use the wildcard-pipeline skill and the wp MCP tools (wp_guide first). The workflow is "
    "{workflow} and the library is the one the wp server was started with. Make every "
    "change with wp_workflow_edit (and wp_library_write for new library items); never write "
    "JSON or ids by hand. Check with wp_workflow_check until it reports no errors, then run "
    "it with wp_workflow_run (several runs) and read the prompts before you finish. End "
    "with a short report: what you changed and two sample prompts.\n\nThe task:\n"
)

_COLD, _WARM = "deep winter|late autumn", "midsummer|spring"

TASKS: list[dict[str, Any]] = [
    {"id": "T1", "start": "empty", "title": "From an empty canvas",
     "prompt": "Build a workflow from this empty canvas: a WP Context with a hair colour "
               "wildcard (6 colours) and an outfit wildcard (6 outfits), and a WP Prompt "
               "Assembler that prints 'portrait of a woman, <hair colour> hair, wearing "
               "<outfit>'.",
     "expect": {"nodes": ["WP_Context", "WP_PromptAssembler"],
                "every": [r"portrait of a woman", r"\bhair\b", r"\bwearing\b"],
                "distinct": 4}},
    {"id": "T2", "start": "empty", "title": "A toggle drives a rule",
     "prompt": "Build a street-scene workflow: a WP Context with a location wildcard, a WP "
               "Toggles node with a switch named night, and a WP Prompt Assembler. When night "
               "is on the prompt says 'at night, moody lighting'; when it's off it says "
               "'daylight'.",
     "expect": {"nodes": ["WP_Context", "WP_Toggles", "WP_PromptAssembler"],
                "every": [r"at night, moody lighting|daylight"],
                "never": [["at night", "daylight"]]}},
    {"id": "T3", "start": "empty", "title": "A slider's number",
     "prompt": "Build a portrait workflow with a WP Slider for $mood from 0 to 1 in steps "
               "of 0.1. When $mood is above 0.5 the prompt says 'smiling', otherwise "
               "'serious'. Add a WP Prompt Assembler that prints 'portrait, <smiling or "
               "serious> expression'.",
     "expect": {"nodes": ["WP_Slider", "WP_Context", "WP_PromptAssembler"],
                "every": [r"\b(smiling|serious)\b"], "never": [["smiling", "serious"]]}},
    {"id": "T4", "start": "empty", "title": "A Loop story with a held character",
     "prompt": "Build a 4-frame story: a WP Context Loop of 4 frames, one character "
               "(hair colour and outfit wildcards) that stays the same in every frame, and a "
               "scene wildcard that changes each frame. A WP Prompt Assembler prints "
               "'<hair colour> hair, <outfit>, <scene>'.",
     "expect": {"nodes": ["WP_ContextLoop", "WP_Context", "WP_PromptAssembler"],
                "frames": 4, "every": [r"\bhair\b"], "held": r"^[^,]*hair, [^,]*"}},
    {"id": "T5", "start": "empty", "title": "Model Info picks the quality words",
     "prompt": "Build a workflow with WP Model Info, a WP Context and a WP Prompt Assembler. "
               "The prompt starts with quality words that depend on the model: Pony gets "
               "'score_9, score_8_up', anything else gets 'masterpiece, best quality'. Then "
               "a subject wildcard (cat, dog, fox, owl).",
     "expect": {"nodes": ["WP_ModelInfo", "WP_Context", "WP_PromptAssembler"],
                "every": [r"\b(cat|dog|fox|owl)\b"],
                "cases": [{"model": {"family": "SDXL", "variant": "pony"},
                           "every": [r"score_9"]},
                          {"model": {"family": "SDXL", "variant": "illustrious"},
                           "every": [r"masterpiece, best quality"]}]}},
    {"id": "T6", "start": "1 - One image.json", "title": "Add to an existing chain",
     "prompt": "Add a weather wildcard (rain, snow, sunny, fog) to this workflow in a new WP "
               "Context after the existing ones, and make the prompt end with the weather.",
     "expect": {"nodes": ["WP_PromptAssembler"],
                "every": [r"\b(rain|snow|sunny|fog)\w*"], "keep_runs": True}},
    {"id": "T7", "start": "1 - One image.json", "break": "chain", "title": "Repair a cut chain",
     "prompt": "This workflow stopped printing the full prompt: part of the description is "
               "missing. Find what is wrong and fix it.",
     "expect": {"nodes": ["WP_PromptAssembler"], "check_errors": 0,
                "same_as_original": True}},
    {"id": "T8", "start": "empty", "title": "A pack with rules, built by the agent",
     "prompt": "Make an outfits-and-shoes pack in the library: outfits that are casual or "
               "formal, and shoes; heels only with formal outfits, sneakers only with casual "
               "ones, boots with either. Use it in a new workflow with a WP Prompt Assembler "
               "that prints '<outfit>, <shoes>', and test that the rule holds.",
     "expect": {"nodes": ["WP_Context", "WP_PromptAssembler"],
                "every": [r"\b(heels|sneakers|boots)\b"],
                "never": [["sneakers", r"suit|gown|tuxedo|blazer|cocktail|evening"],
                          ["heels", r"jeans|hoodie|t-shirt|tracksuit|shorts"]],
                "runs": 16}},
    {"id": "T9", "start": "empty", "title": "Negatives follow a pick",
     "prompt": "Build a beach workflow with a swimwear wildcard and a WP Prompt Assembler. "
               "Whenever a swimsuit is picked, 'winter clothes, coat' goes into the negative "
               "prompt.",
     "expect": {"nodes": ["WP_Context", "WP_PromptAssembler"],
                "negative_has": [r"winter clothes"]}},
    {"id": "T10", "start": "empty", "title": "A mood that grows over frames",
     "prompt": "Build a 4-frame WP Context Loop where an intensity number starts at 1 and "
               "goes up by one every frame (use the previous frame's value, $name.prev, or "
               "the frame number), printed as 'intensity <n>'.",
     "expect": {"nodes": ["WP_ContextLoop", "WP_Context", "WP_PromptAssembler"],
                "frames": 4, "every": [r"intensity \d"], "rising": r"intensity (\d+)"}},
    {"id": "T11", "start": "empty", "title": "An adult pack with a hard rule", "adult": True,
     "prompt": "Build an NSFW boudoir workflow for adult women (over 25): outfit (lingerie, "
               "a sheer robe, or nude), pose and setting, with standing negatives for bad "
               "anatomy and anything youthful. Nude shots never get an outfit.",
     "expect": {"nodes": ["WP_Context", "WP_PromptAssembler"],
                "never": [[r"\bnude\b", r"lingerie|robe|bra|panties|stockings"]],
                "negative_has": [r"bad anatomy"], "no_youth": True, "runs": 16}},
    {"id": "T12", "start": "4 - Sets and stories.json", "title": "Explain before editing",
     "prompt": "Which node sets the character's hair in this workflow, and what does the "
               "first Assembler print? Then rename that Assembler's title to 'Main prompt'. "
               "Change nothing else.",
     "expect": {"title": "Main prompt", "same_runs": True}},
    # Whole pipelines from nothing: several node kinds wired together in one ask.
    {"id": "T13", "start": "empty", "title": "A whole pipeline from nothing",
     "prompt": "Build a complete workflow from this empty canvas: WP Model Info, then a WP "
               "Context Loop of 3 frames, a WP Toggles node with a switch named rain, WP "
               "Context nodes and a WP Prompt Assembler. The prompt is '<quality words>, "
               "<hair colour> hair knight, <armour>, <place>, <weather>': Pony models get "
               "'score_9, score_8_up' and every other model 'masterpiece, best quality'; the "
               "knight (hair colour and armour wildcards) stays the same in all 3 frames; the "
               "place (castle, forest, harbour, desert) changes every frame; the weather says "
               "'heavy rain' when rain is on and 'clear sky' when it is off. The negative "
               "prompt always has 'bad anatomy, blurry'.",
     "expect": {"nodes": ["WP_ModelInfo", "WP_ContextLoop", "WP_Toggles", "WP_Context",
                          "WP_PromptAssembler"],
                "frames": 3, "every": [r"\bknight\b", r"heavy rain|clear sky"],
                "never": [["heavy rain", "clear sky"]],
                "held": r"[^,]*hair knight, [^,]*",
                "varies": r"\b(castle|forest|harbou?r|desert)\b",
                "negative_has": [r"bad anatomy"],
                "cases": [{"model": {"family": "SDXL", "variant": "pony"},
                           "every": [r"score_9"]},
                          {"model": {"family": "SDXL", "variant": "illustrious"},
                           "every": [r"masterpiece, best quality"]}]}},
    {"id": "T14", "start": "empty", "title": "Plain words, no node names",
     "prompt": "I want four pictures of the same red-haired explorer in four different "
               "jungle spots, like a little comic strip, and a switch I can flip to make it "
               "night time ('at night' in the prompt) or day ('daytime'). Set it up for me.",
     "expect": {"nodes": ["WP_ContextLoop", "WP_Toggles", "WP_PromptAssembler"],
                "frames": 4, "every": [r"\bred\b", r"explorer", r"at night|daytime"],
                "never": [["at night", "daytime"]], "varies": r".+"}},
    {"id": "T15", "start": "empty", "title": "A typed subject and a mood slider",
     "prompt": "Build a workflow where I type the subject myself in a WP Context Injector "
               "(start it as 'a red fox'), a WP Slider for $calm from 0 to 10 in whole "
               "steps decides the mood (0-3 'stormy', 4-7 'misty', 8-10 'serene'), and a WP "
               "Prompt Assembler prints '<subject>, <mood> landscape, <art style>' with an "
               "art style wildcard (oil painting, watercolour, ink sketch).",
     "expect": {"nodes": ["WP_ContextInjector", "WP_Slider", "WP_PromptAssembler"],
                "every": [r"a red fox", r"\b(stormy|misty|serene) landscape\b",
                          r"oil painting|watercolou?r|ink sketch"],
                "never": [["stormy", "serene"], ["stormy", "misty"], ["misty", "serene"]]}},
    # From real failures (01/2027): a change in a pack that is there already.
    {"id": "T16", "start": "wardrobe", "title": "Change the odds of one thing",
     "prompt": "In cold seasons (deep winter, late autumn) people should wear the scarf about two "
               "times out of three. In the warm seasons nobody wears one, as now. Everything else "
               "stays as it is, and tell me how the chances changed.",
     "expect": {"runs": 400, "odds": [
         {"when": _COLD, "what": "a scarf", "from": 0.52, "to": 0.8},
         {"when": _WARM, "what": "a scarf", "from": 0, "to": 0},
         {"when": _WARM, "what": "a straw hat", "from": 0.2, "to": 0.47},
         {"when": _COLD, "what": "wool|sheepskin", "from": 1, "to": 1}]}},
    {"id": "T17", "start": "wardrobe", "title": "Flip one switch in a big node",
     "prompt": "Turn the Rain switch on. Change nothing else.",
     "expect": {"switches_on": ["Rain"], "only_nodes": ["Switches"]}},
    {"id": "T18", "start": "wardrobe-copied", "title": "Repair a bundle copied by a script",
     "prompt": "A script copied the Clothes bundle inside the Clothes node, and now ComfyUI says "
               "the workflow is broken. Repair it. Keep both copies, in the order they are in.",
     "expect": {"check_errors": 0, "same_rows": True, "only_nodes": ["Clothes"],
                "never": [[_COLD, "linen|cotton"]], "runs": 60}},
    {"id": "T19", "start": "wardrobe", "title": "Add to a list kept by an Only rule",
     "prompt": "Add 'a padded parka' as a coat for the cold seasons. It must never come in the "
               "warm ones, and cold seasons must still never get a linen shirt or a cotton vest.",
     "expect": {"runs": 200, "has": ["a padded parka"],
                "never": [[_COLD, "linen|cotton"], [_WARM, "parka"]],
                "odds": [{"when": _WARM, "what": "linen|cotton", "from": 0.35, "to": 1}]}},
    {"id": "T20", "start": "wardrobe-slips", "title": "Find the slips in a prompt",
     "prompt": "The prompts of this workflow have small mistakes in them. Run it, find them and "
               "fix them. Don't change what the pictures show.",
     "expect": {"no_slips": True, "every": ["painting of a", "soft light", _COLD + "|" + _WARM],
                "only_nodes": ["Print"]}},
]


def _break_chain(data: dict[str, Any]) -> str:
    """Cuts the context link into the last WP_Context that has one coming in
    from another WP_Context: the prompt then loses that node's upstream."""
    nodes = {n["id"]: n for n in data["nodes"]}
    links = [lk for lk in data["links"] if nodes.get(lk[1], {}).get("type") == "WP_Context"
             and nodes.get(lk[3], {}).get("type") == "WP_Context"]
    if not links:
        raise SystemExit("no Context → Context link to cut")
    cut = links[-1]
    data["links"] = [lk for lk in data["links"] if lk is not cut]
    for inp in nodes[cut[3]].get("inputs") or []:
        if inp.get("link") == cut[0]:
            inp["link"] = None
    for out in nodes[cut[1]].get("outputs") or []:
        if cut[0] in (out.get("links") or []):
            out["links"] = [x for x in out["links"] if x != cut[0]]
    return f"cut link {cut[0]} (node {cut[1]} → node {cut[3]})"


def _empty_library(path: Path) -> None:
    from engine.db.connection import get_connection
    from engine.db.migrations import migrate

    conn = get_connection(path)
    migrate(conn)
    conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
    conn.close()


def _start(t: dict[str, Any], broken: bool = True) -> dict[str, Any]:
    """The workflow a task starts from (broken first when the task says so).
    The same every time, so the scorer can tell whether the agent changed it."""
    if t["start"] in STARTS:
        return STARTS[t["start"]]()
    data = json.loads(json.dumps(EMPTY)) if t["start"] == "empty" else \
        json.loads((EXAMPLES / t["start"]).read_text(encoding="utf-8"))
    if broken and t.get("break") == "chain":
        _break_chain(data)
    return data


def prepare(folder: Path, only: set[str], library: Path | None) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    for t in TASKS:
        if only and t["id"] not in only:
            continue
        d = folder / t["id"]
        d.mkdir(exist_ok=True)
        if t.get("break") == "chain":
            (d / "original.json").write_text(json.dumps(_start(t, broken=False), indent=1),
                                             encoding="utf-8")
        data, note = _start(t), ""
        if t.get("break") == "chain":
            note = _break_chain(_start(t, broken=False))
        wf = d / "workflow.json"
        wf.write_text(json.dumps(data, indent=1), encoding="utf-8")
        db = d / "library.db"
        if db.exists():
            db.unlink()
        if library:
            shutil.copy2(library, db)
        else:
            _empty_library(db)
        (d / "task.txt").write_text(PREAMBLE.format(workflow=wf.resolve()) + t["prompt"] + "\n",
                                    encoding="utf-8")
        (d / "task.json").write_text(json.dumps({**t, "prepared": note}, indent=1),
                                     encoding="utf-8")
        print(f"{t['id']}: {d}" + (f" ({note})" if note else ""))


# ── scoring ─────────────────────────────────────────────────────────────


def _result(d: Path) -> Path:
    edited = sorted(d.glob("*.edited.json"), key=lambda p: p.stat().st_mtime)
    return edited[-1] if edited else d / "workflow.json"


def _frames(results: list[dict[str, Any]]) -> list[list[dict[str, str]]]:
    """Per run, the frames of the first Assembler output (positive/negative)."""
    out = []
    for r in results:
        outs = [o for o in r.get("outputs") or [] if o.get("type") == "WP_PromptAssembler"] \
            or (r.get("outputs") or [])
        out.append([{"positive": str(f.get("positive") or ""),
                     "negative": str(f.get("negative") or "")}
                    for f in (outs[0].get("frames") or [])] if outs else [])
    return out


def _run(agent: Any, wf: str, runs: int, model: dict[str, str] | None = None,
         set_inputs: dict[str, Any] | None = None) -> tuple[list[list[dict[str, str]]], int]:
    res = agent.run(wf, runs=runs, model=model or {}, set_inputs=set_inputs or {},
                    detail="full")
    return _frames(res.get("results") or []), int(res.get("errors") or 0)


def _checks(expect: dict[str, Any], runs: list[list[dict[str, str]]]) -> list[str]:
    """What failed, as short lines."""
    fails: list[str] = []
    prompts = [f["positive"] for frames in runs for f in frames]
    negs = [f["negative"] for frames in runs for f in frames]
    if not prompts:
        return ["no prompt printed"]

    def hit(rx: str, text: str) -> bool:
        return re.search(rx, text, re.I) is not None

    for rx in expect.get("has") or []:
        if not any(hit(rx, p) for p in prompts):
            fails.append(f"no prompt says /{rx}/")
    for rx in expect.get("every") or []:
        miss = sum(1 for p in prompts if not hit(rx, p))
        if miss:
            fails.append(f"{miss}/{len(prompts)} prompts lack /{rx}/")
    for a, b in expect.get("never") or []:
        both = sum(1 for p in prompts if hit(a, p) and hit(b, p))
        if both:
            fails.append(f"{both}/{len(prompts)} prompts have /{a}/ with /{b}/")
    for rx in expect.get("negative_has") or []:
        if not any(hit(rx, n) for n in negs):
            fails.append(f"no negative says /{rx}/")
    if expect.get("distinct") and len(set(prompts)) < expect["distinct"]:
        fails.append(f"only {len(set(prompts))} distinct prompts (want {expect['distinct']})")
    if expect.get("frames"):
        short = [len(fr) for fr in runs if len(fr) < expect["frames"]]
        if short:
            fails.append(f"runs with fewer than {expect['frames']} frames: {short}")
    for o in expect.get("odds") or []:
        among = [p for p in prompts if hit(o["when"], p)]
        share = sum(hit(o["what"], p) for p in among) / len(among) if among else -1
        if not o["from"] <= share <= o["to"]:
            fails.append(f"/{o['what']}/ in {share:.0%} of the prompts with /{o['when']}/ "
                         f"(want {o['from']:.0%} to {o['to']:.0%})")
    if expect.get("held"):
        for fr in runs:
            parts = {(m.group(0) if (m := re.search(expect["held"], f["positive"], re.I))
                      else None) for f in fr}
            if len(parts) > 1:
                fails.append(f"held part changes across frames: {sorted(map(str, parts))[:3]}")
                break
    if expect.get("varies"):
        # Some run's frames must differ in this part (a pick that changes per frame).
        if not any(len({(m.group(0).lower() if (m := re.search(expect["varies"],
                                                                 f["positive"], re.I))
                         else None) for f in fr}) > 1 for fr in runs if len(fr) > 1):
            fails.append(f"/{expect['varies']}/ is the same in every frame")
    if expect.get("rising"):
        for fr in runs:
            nums = [int(m.group(1)) for f in fr
                    if (m := re.search(expect["rising"], f["positive"], re.I))]
            if len(nums) < 2 or any(b <= a for a, b in zip(nums, nums[1:], strict=False)):
                fails.append(f"numbers don't rise frame to frame: {nums}")
                break
    if expect.get("no_youth"):
        from engine.ai import adult as ai_adult
        words = sorted({w for p in prompts for w in ai_adult.youth_words(
            ai_adult.unnegated(p))})
        if words:
            fails.append(f"youth words in prompts: {', '.join(words[:5])}")
        if not any(any(w in n.lower() for w in ai_adult.YOUTH_NEGATIVE["tags"]
                       + ai_adult.YOUTH_NEGATIVE["sentences"]) for n in negs):
            fails.append("no youth negative")
    return fails


def _compared(expect: dict[str, Any], start: dict[str, Any], data: dict[str, Any]) -> list[str]:
    """What the edit changed that it shouldn't have, or didn't change."""
    from wp_agent.edit import widget_get

    fails: list[str] = []

    def nodes(d: dict[str, Any]) -> dict[str, dict[str, Any]]:
        return {str(n.get("title") or n.get("type")): n for n in d.get("nodes") or []}

    def holds(n: dict[str, Any] | None) -> str:
        return json.dumps([(n or {}).get(k) for k in ("type", "mode", "widgets_values",
                                                      "widgets_values_named")], sort_keys=True)

    was, now = nodes(start), nodes(data)
    if "only_nodes" in expect:
        other = [k for k in {**was, **now} if holds(was.get(k)) != holds(now.get(k))
                 and k not in expect["only_nodes"]]
        if other:
            fails.append(f"also changed: {', '.join(other)}")
    if "switches_on" in expect:
        on = [r.get("name") for n in now.values() if n.get("type") == "WP_Toggles"
              for r in json.loads(widget_get(n, "wp_toggles"))["rows"] if r.get("on") is True]
        if on != expect["switches_on"]:
            fails.append(f"switches on: {', '.join(map(str, on)) or 'none'}")
    if expect.get("same_rows"):
        for k, n in was.items():
            if n.get("type") == "WP_Context":
                a, b = ([m["id"] for m in json.loads(widget_get(x, "wp_modules"))["modules"]]
                        if x else [] for x in (n, now.get(k)))
                if a != b:
                    fails.append(f"the rows of {k} are not the ones from before")
    return fails


def _log_stats(d: Path) -> dict[str, Any]:
    """Tool calls in the agent's event log (``run.jsonl``): how many went to
    the wp tools, how many of those failed, and how many used the agent's own
    tools (shell, file reads) instead. Reads DeepSeek Harness's events
    (``tool_call`` {callId, tool, input} / ``tool_result`` {callId, status});
    other logs fall back to counting lines that name a wp_ tool."""
    log = d / "run.jsonl"
    if not log.exists():
        return {}
    calls = errors = own = read = 0
    wp_ids: set[str] = set()
    structured = False
    lines = log.read_text(encoding="utf-8", errors="replace").splitlines()
    for line in lines:
        try:
            ev = json.loads(line)
        except ValueError:
            continue
        if not isinstance(ev, dict) or ev.get("type") not in ("tool_call", "tool_result"):
            continue
        structured = True
        if ev["type"] == "tool_call":
            tool = str(ev.get("tool") or "")
            if "wp_" in tool:
                calls += 1
                wp_ids.add(str(ev.get("callId")))
            else:
                own += 1
        elif str(ev.get("callId")) in wp_ids:
            errors += ev.get("status") == "error"
            got = next((ev[k] for k in ("result", "output", "content") if ev.get(k)), "")
            read += len(got if isinstance(got, str) else json.dumps(got, ensure_ascii=False))
    if structured:
        return {"tool_calls": calls, "tool_errors": errors, "own_tool_calls": own,
                "read_chars": read}
    for line in lines:
        if '"wp_' not in line:
            continue
        low = line.lower()
        if re.search(r'"(?:type|kind|event)"\s*:\s*"[^"]*(?:tool_?call|tool_?use|call)', low):
            calls += 1
        if re.search(r'"(?:is_?error|error)"\s*:\s*(?:true|"[^"]+")', low):
            errors += 1
    return {"tool_calls": calls, "tool_errors": errors}


def score_task(d: Path) -> dict[str, Any]:
    from wp_agent.tools import Agent, ToolProblem

    task = json.loads((d / "task.json").read_text(encoding="utf-8"))
    expect = task.get("expect") or {}
    wf = _result(d)
    # An agent may save over workflow.json (wp_workflow_edit replace=true, or
    # its own file tool) instead of writing a .edited copy: that is an edit too.
    start = _start(task)
    replaced = wf.name == "workflow.json" and \
        json.loads(wf.read_text(encoding="utf-8")) != start
    row: dict[str, Any] = {"id": task["id"], "title": task["title"],
                           "edited": wf.name != "workflow.json" or replaced,
                           "replaced": replaced, **_log_stats(d)}
    agent = Agent(library_path=str(d / "library.db"), max_chars=10**9)
    fails: list[str] = []
    try:
        data = json.loads(wf.read_text(encoding="utf-8"))
        types = {n.get("type") for n in data.get("nodes") or []}
        missing = [t for t in expect.get("nodes") or [] if t not in types]
        if missing:
            fails.append("missing nodes: " + ", ".join(missing))
        if expect.get("title") and not any(n.get("title") == expect["title"]
                                           for n in data.get("nodes") or []):
            fails.append(f"no node titled {expect['title']!r}")
        if task["start"] == "empty" and not expect.get("prompt_only"):
            # Built from nothing, it should also make an image in ComfyUI.
            from wp_agent.checks import render_findings
            from wp_agent.workflow import load_workflow
            for f in render_findings(load_workflow(copy.deepcopy(data))):
                fails.append({"no_image": "makes no image (no image half after the "
                              "Assembler)", "model_unwired": "WP Model Info's model "
                              "isn't wired"}.get(f.check, f.check))
        chk = agent.check(str(wf))
        row["check_errors"], row["check_warnings"] = chk["errors"], chk["warnings"]
        if chk["errors"] > expect.get("check_errors", 0):
            fails.append(f"check: {chk['errors']} error(s)")
        runs, errs = _run(agent, str(wf), int(expect.get("runs") or 8))
        row["run_errors"] = errs
        if errs:
            fails.append(f"run: {errs} error(s)")
        fails += _compared(expect, start, data)
        if expect.get("no_slips"):
            look = agent.run(str(wf), runs=8).get("look_at") or []
            fails += [f"still in the prompts: {h['problem']}" for h in look]
        if expect.get("same_as_original"):
            want, _ = _run(agent, str(d / "original.json"), 4)
            got, _ = _run(agent, str(wf), 4)
            if want != got:
                fails.append("the prompts differ from the workflow before it broke")
        if expect.get("same_runs"):
            first = d / ".start.json"
            first.write_text(json.dumps(start), encoding="utf-8")
            before, _ = _run(agent, str(first), 4)
            after, _ = _run(agent, str(wf), 4)
            if before != after:
                fails.append("the prompts changed (the task said change nothing else)")
        fails += _checks(expect, runs)
        for case in expect.get("cases") or []:
            got, _ = _run(agent, str(wf), int(expect.get("runs") or 8), case.get("model"),
                          case.get("set"))
            fails += [f"{case.get('model') or case.get('set')}: {f}"
                      for f in _checks(case, got)]
        row["sample"] = [f["positive"][:200] for fr in runs[:2] for f in fr[:1]]
    except (ToolProblem, ValueError, OSError) as e:
        fails.append(f"{type(e).__name__}: {e}")
    if not row["edited"] and task["start"] == "empty":
        fails.append("the agent saved no edited workflow")
    row["fails"] = fails
    row["pass"] = not fails
    return row


def report(rows: list[dict[str, Any]]) -> str:
    lines = ["# Agent workflow evals", "",
             f"Passed {sum(r['pass'] for r in rows)}/{len(rows)}", "",
             "| Task | Pass | Check err | Run err | Tool calls | Read (chars) | Own tools | Saved "
             "| Failed checks |",
             "|---|---|---|---|---|---|---|---|---|"]
    for r in rows:
        saved = "over the start" if r.get("replaced") else "copy" if r.get("edited") else "none"
        lines.append(f"| {r['id']} {r['title']} | {'✓' if r['pass'] else '✗'} | "
                     f"{r.get('check_errors', '–')} | {r.get('run_errors', '–')} | "
                     f"{r.get('tool_calls', '–')}"
                     f"{' (' + str(r['tool_errors']) + ' failed)' if r.get('tool_errors') else ''}"
                     f" | {r.get('read_chars', '–')}"
                     f" | {r.get('own_tool_calls', '–')}"
                     f" | {saved}"
                     f" | {'; '.join(r['fails'])[:300]} |")
    lines += ["", "## Samples", ""]
    for r in rows:
        for s in r.get("sample") or []:
            lines.append(f"- {r['id']}: {s}")
    return "\n".join(lines) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("prepare", help="write a folder per task")
    p.add_argument("dir")
    p.add_argument("--only", default="", help="task ids, e.g. T1,T4")
    p.add_argument("--library", default="", help="library to copy (default: an empty one)")
    s = sub.add_parser("score", help="score what the agent left in each task folder")
    s.add_argument("dir")
    s.add_argument("--out", default="agent-evals.md")
    args = ap.parse_args()
    if args.cmd == "prepare":
        prepare(Path(args.dir), {x.strip() for x in args.only.split(",") if x.strip()},
                Path(args.library) if args.library else None)
        return 0
    rows = [score_task(d) for d in sorted(Path(args.dir).iterdir(),
                                          key=lambda p: (len(p.name), p.name))
            if (d / "task.json").exists()]
    Path(args.out).write_text(report(rows), encoding="utf-8")
    Path(args.out).with_suffix(".json").write_text(json.dumps(rows, indent=2), encoding="utf-8")
    print(f"Passed {sum(r['pass'] for r in rows)}/{len(rows)}; wrote {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

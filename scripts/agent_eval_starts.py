"""Start workflows for `ai_agent_evals.py`'s tasks from real failures: a small
neutral pack (a person, a season, clothes that fit it) behind a big WP Toggles."""
from __future__ import annotations

import copy
import json
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent / "example_workflows"))
from graph import Workflow  # noqa: E402

SWITCHES = ("Rain", "Snow", "Fog", "Night", "Crowd", "Market", "Harbour", "Lanterns", "Film grain",
            "Close-up", "Wide shot", "Reflections")


def _wild(mid: str, uid: str, name: str, options: dict[str, str], **extra: Any) -> dict[str, Any]:
    return {"id": mid, "_uid": uid, "type": "wildcard", "enabled": True, "meta": {"name": name},
            "entries": [], "payload": {
                "var_binding": name.lower(),
                "sub_categories": [t for t in dict.fromkeys(options.values()) if t],
                "options": [{"id": f"{mid[:6]}{i:02d}", "value": v, "weight": 1,
                             "sub_categories": [t] if t else []}
                            for i, (v, t) in enumerate(options.items())]}, **extra}


def _rule(mid: str, uid: str, name: str, src: str, tgt: str, matrix: dict[str, Any],
          **extra: Any) -> dict[str, Any]:
    return {"id": mid, "_uid": uid, "type": "constraint", "enabled": True, "meta": {"name": name},
            "entries": [], "payload": {"source_wildcard_id": src, "target_wildcard_id": tgt,
                                       "exceptions": [], "matrix": matrix}, **extra}


def wardrobe(copied: bool = False,
             template: str = "a painting of a $person in $coat and $accessory, $season") \
        -> dict[str, Any]:
    """``copied``: the clothes bundle pasted a second time by a script, ids
    and all, which is how a real pack broke."""
    wf = Workflow("agent-eval")
    rows = [{"id": f"{i:08x}", "kind": "toggle", "name": n,
             "var": n.lower().replace(" ", "_").replace("-", "_"),
             "on": False} for i, n in enumerate(SWITCHES, 1)]
    switches = wf.add("WP_Toggles", (0, 0), title="Switches", widgets={
        "wp_toggles": json.dumps({"version": 1, "mode": "any", "rows": rows})})
    who = wf.add("WP_Context", (600, 0), title="Who and when", widgets={
        "seed": 7, "wp_modules": json.dumps({"version": 1, "modules": [
            _wild("a1b2c301", "0000000000a1", "Person",
                  {"sailor": "", "baker": "", "painter": "", "farmer": ""}),
            _wild("a1b2c302", "0000000000a2", "Season",
                  {"deep winter": "cold", "late autumn": "cold", "midsummer": "warm",
                   "spring": "warm"}),
        ], "bundles": []})})
    own = {"bundle_origin": "0000000000b0"}
    block = [
        _rule("a1b2c303", "0000000000b1", "Season fits coat", "a1b2c302", "a1b2c304",
              {"cold": {"thick": {"mode": "only", "factor": 1}}}, **own),
        _wild("a1b2c304", "0000000000b2", "Coat",
              {"a wool coat": "thick", "a sheepskin jacket": "thick", "a linen shirt": "thin",
               "a cotton vest": "thin"}, **own),
        _rule("a1b2c305", "0000000000b3", "Season fits accessory", "a1b2c302", "a1b2c306",
              {"warm": {"warm": {"mode": "exclude", "factor": 0}}}, **own),
        _wild("a1b2c306", "0000000000b4", "Accessory",
              {"a scarf": "warm", "a straw hat": "light", "a leather bag": "light",
               "a silver ring": "light"}, **own),
    ]
    frame = {"_uid": "0000000000b0", "library_id": "a1b2c3f0", "start_idx": 0, "end_idx": 3,
             "enabled": True, "collapsed": False, "inserted_at_hash": "", "name": "Clothes",
             "color": None}
    modules, bundles = block, [frame]
    if copied:
        modules = block + copy.deepcopy(block)
        bundles = [frame, {**frame, "start_idx": 4, "end_idx": 7}]
    clothes = wf.add("WP_Context", (1200, 0), title="Clothes", widgets={
        "seed": 7, "wp_modules": json.dumps({"version": 1, "modules": modules,
                                             "bundles": bundles})})
    out = wf.add("WP_PromptAssembler", (1800, 0), title="Print", widgets={
        "template": template, "negative_template": ""})
    wf.link(switches, "context", who, "upstream")
    wf.link(who, "context", clothes, "upstream")
    wf.link(clothes, "context", out, "context")
    return {"last_node_id": len(wf.nodes), "last_link_id": wf.last_link, "nodes": wf.nodes,
            "links": wf.links, "groups": [], "config": {}, "extra": {}, "version": 0.4}


STARTS = {
    "wardrobe": wardrobe,
    "wardrobe-copied": lambda: wardrobe(copied=True),
    "wardrobe-slips": lambda: wardrobe(
        template="a old painting of a $person in $coat and $accessory, (soft light, $season"),
}

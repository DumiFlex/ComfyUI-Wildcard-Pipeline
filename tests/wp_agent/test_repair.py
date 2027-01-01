"""`repair` / `relink`, batches judged at their end, and the edits that were
missing (remove a node, mute it, cut a wire, group rows)."""

from __future__ import annotations

import copy
import json
import sys
from pathlib import Path
from typing import Any

import pytest

from wp_agent import edit as edit_mod
from wp_agent.checks import structure_findings
from wp_agent.edit import EditError
from wp_agent.tools import Agent
from wp_agent.workflow import load_workflow

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "example_workflows"))
from graph import Workflow  # noqa: E402


def wild(mid: str, uid: str, var: str, *values: str, tags: dict[str, list[str]] | None = None,
         **extra: Any) -> dict[str, Any]:
    tags = tags or {}
    registry = list(dict.fromkeys(t for v in values for t in tags.get(v, [])))
    return {"id": mid, "_uid": uid, "type": "wildcard", "enabled": True,
            "meta": {"name": var.capitalize()}, "entries": [], "payload": {
                "var_binding": var, "sub_categories": registry,
                "options": [{"id": f"{mid[:4]}o{i}", "value": v, "weight": 1,
                             "sub_categories": tags.get(v, [])} for i, v in enumerate(values)]},
            **extra}


def rule(mid: str, uid: str, src: str, tgt: str, matrix: dict[str, Any],
         select: dict[str, Any] | None = None, **extra: Any) -> dict[str, Any]:
    p: dict[str, Any] = {"source_wildcard_id": src, "target_wildcard_id": tgt, "exceptions": [],
                         "matrix": matrix}
    if select:
        p["target_select"] = select
    return {"id": mid, "_uid": uid, "type": "constraint", "enabled": True,
            "meta": {"name": "Rule"}, "entries": [], "payload": p, **extra}


SKY, WEAR = "aaaa0001", "bbbb0001"
SKY_TAGS = {"rain": ["wet"], "sun": ["dry"]}
WEAR_TAGS = {"coat": ["warm"], "shirt": ["light"]}


def sky(uid: str, **kw: Any) -> dict[str, Any]:
    return wild(SKY, uid, "sky", "rain", "sun", tags=SKY_TAGS, **kw)


def wear(uid: str, **kw: Any) -> dict[str, Any]:
    return wild(WEAR, uid, "wear", "coat", "shirt", tags=WEAR_TAGS, **kw)


def no_light(uid: str, select: dict[str, Any] | None = None, **kw: Any) -> dict[str, Any]:
    return rule("cccc0001", uid, SKY, WEAR,
                {"wet": {"light": {"mode": "exclude", "factor": 0}}}, select, **kw)


def frame(uid: str, s: int, e: int, name: str = "Day", **kw: Any) -> dict[str, Any]:
    return {"_uid": uid, "library_id": "dddd0001", "start_idx": s, "end_idx": e, "enabled": True,
            "collapsed": False, "inserted_at_hash": "", "name": name, "color": None, **kw}


def flow(modules: list[dict[str, Any]], bundles: list[dict[str, Any]] | None = None,
         template: str = "$sky, $wear") -> dict[str, Any]:
    wf = Workflow("t")
    body = {"version": 1, "modules": modules, "bundles": bundles or []}
    ctx = wf.add("WP_Context", (0, 0), (400, 300), title="Main",
                 widgets={"seed": 1, "wp_modules": json.dumps(body)})
    asm = wf.add("WP_PromptAssembler", (500, 0), title="Out",
                 widgets={"template": template, "negative_template": ""})
    wf.link(ctx, "context", asm, "context")
    return copy.deepcopy({"nodes": wf.nodes, "links": wf.links, "last_link_id": wf.last_link,
                          "last_node_id": len(wf.nodes), "version": 0.4})


def body(data: dict[str, Any], node: str = "Main") -> dict[str, Any]:
    return json.loads(edit_mod.widget_get(edit_mod.find_node(data, node), "wp_modules"))


def errors(data: dict[str, Any]) -> list[str]:
    return [f.check for f in structure_findings(load_workflow(copy.deepcopy(data)))
            if f.severity == "error"]


def do(data: dict[str, Any], *ops: dict[str, Any], **kw: Any) -> edit_mod.EditResult:
    return edit_mod.apply(data, list(ops), canvas=False, **kw)[0]


def whole(data: dict[str, Any]) -> None:
    """Every bundle frames exactly its own rows, and no id is there twice."""
    b = body(data)
    uids = [m["_uid"] for m in b["modules"]] + [x["_uid"] for x in b.get("bundles") or []]
    assert len(uids) == len(set(uids))
    assert errors(data) == []
    parents = {x["_uid"]: x.get("parent_uid") for x in b["bundles"]}
    for x in b["bundles"]:
        inside = [i for i, m in enumerate(b["modules"]) if m.get("bundle_origin") and x["_uid"] in (
            m["bundle_origin"], parents.get(m["bundle_origin"]))]
        assert inside == list(range(x["start_idx"], x["end_idx"] + 1))


# ── repair: copied bundles ───────────────────────────────────────────────


@pytest.mark.parametrize("ranges", [[(0, 1), (2, 3)], [(0, 1), (0, 1)]])
def test_a_copied_bundle_gets_its_own_ids(ranges):
    rows = [sky("r1", bundle_origin="B"), wear("r2", bundle_origin="B")]
    data = flow(rows + copy.deepcopy(rows), [frame("B", *r) for r in ranges])
    assert "duplicate_bundle_uid" in errors(data)
    res = do(data, {"op": "repair"})
    whole(res.data)
    b = body(res.data)
    assert [m["id"] for m in b["modules"]] == [SKY, WEAR, SKY, WEAR]  # library ids stay
    assert [(x["start_idx"], x["end_idx"]) for x in b["bundles"]] == [(0, 1), (2, 3)]
    assert b["modules"][0]["_uid"] == "r1" and b["bundles"][0]["_uid"] == "B"


def test_rows_copied_without_their_frame_get_one():
    rows = [sky("r1", bundle_origin="B"), wear("r2", bundle_origin="B")]
    data = flow(rows + copy.deepcopy(rows), [frame("B", 0, 1)])
    res = do(data, {"op": "repair"})
    whole(res.data)
    assert len(body(res.data)["bundles"]) == 2


def test_a_copied_bundle_with_a_sub_bundle():
    rows = [sky("r1", bundle_origin="B"), wear("r2", bundle_origin="S")]
    data = flow(rows + copy.deepcopy(rows), [
        frame("B", 0, 1), frame("S", 1, 1, "Sub", parent_uid="B", library_id="dddd0002"),
        frame("B", 2, 3), frame("S", 3, 3, "Sub", parent_uid="B", library_id="dddd0002")])
    res = do(data, {"op": "repair"})
    whole(res.data)
    b = body(res.data)["bundles"]
    assert len(b) == 4 and len({x.get("parent_uid") for x in b if x.get("parent_uid")}) == 2


def test_two_frames_round_the_same_rows_become_one():
    rows = [sky("r1", bundle_origin="B"), wear("r2", bundle_origin="B")]
    res = do(flow(rows, [frame("B", 0, 1), frame("B", 0, 1)]), {"op": "repair"})
    whole(res.data)
    assert len(body(res.data)["bundles"]) == 1


def test_a_sub_bundle_with_its_parents_uid():
    rows = [sky("r1", bundle_origin="B"), wear("r2", bundle_origin="B")]
    res = do(flow(rows, [frame("B", 0, 1), frame("B", 1, 1, "Sub", library_id="dddd0002",
                                                 parent_uid="B")]), {"op": "repair"})
    whole(res.data)
    inner = next(x for x in body(res.data)["bundles"] if x["name"] == "Sub")
    assert inner["parent_uid"] == "B" and inner["_uid"] != "B"


def test_ranges_dangling_rows_and_lost_parents():
    rows = [sky("r1", bundle_origin="gone"), wear("r2", bundle_origin="B"),
            wild("eeee0001", "r3", "hat", "cap", bundle_origin="S")]
    res = do(flow(rows, [frame("B", 7, 9), frame("S", 2, 2, "Sub", parent_uid="nope")]),
             {"op": "repair"})
    whole(res.data)
    b = body(res.data)
    assert "bundle_origin" not in b["modules"][0]
    assert [(x["_uid"], x["start_idx"], x["end_idx"]) for x in b["bundles"]] == [
        ("B", 1, 1), ("S", 2, 2)]


def test_a_healthy_workflow_is_left_alone():
    rows = [sky("r1", bundle_origin="B"), wear("r2", bundle_origin="B")]
    data = flow(rows, [frame("B", 0, 1)])
    res = do(data, {"op": "repair"})
    assert res.data == data
    assert "nothing to repair" in res.done[0]


# ── repair: picks that mean one of two copies ────────────────────────────


def _picked() -> dict[str, Any]:
    pick = {"mode": "pick", "picks": [{"kind": "direct", "uid": "r2"}]}
    rows = [sky("r1", bundle_origin="B"), no_light("c1", pick, bundle_origin="B"),
            wear("r2", bundle_origin="B")]
    return flow(rows + copy.deepcopy(rows), [frame("B", 0, 2), frame("B", 3, 5)])


def _picks(data: dict[str, Any], i: int) -> list[str]:
    return [p["uid"] for p in body(data)["modules"][i]["payload"]["target_select"]["picks"]]


def test_an_ambiguous_pick_is_asked_not_guessed():
    with pytest.raises(EditError, match=r'picks="own".*picks="all"'):
        do(_picked(), {"op": "repair"})


def test_picks_own_and_all():
    own = do(_picked(), {"op": "repair", "picks": "own"}).data
    uids = [m["_uid"] for m in body(own)["modules"]]
    assert _picks(own, 1) == [uids[2]] and _picks(own, 4) == [uids[5]]
    every = do(_picked(), {"op": "repair", "picks": "all"}).data
    uids = [m["_uid"] for m in body(every)["modules"]]
    assert _picks(every, 1) == _picks(every, 4) == [uids[2], uids[5]]


# ── repair: payloads ─────────────────────────────────────────────────────


def test_tags_null_options_and_option_ids():
    row = sky("r1")
    row["payload"]["sub_categories"] = ["wet"]
    row["payload"]["options"] += [
        {"id": "aaaao0", "value": "fog", "weight": 1, "sub_categories": ["mist"]},
        {"value": "none", "is_null": True, "weight": 1, "sub_categories": ["dry"]}]
    data = flow([row, wear("r2")])
    assert errors(data) == ["bad_payload"]
    res = do(data, {"op": "repair", "node": "Main"})
    assert errors(res.data) == []
    p = body(res.data)["modules"][0]["payload"]
    assert p["sub_categories"] == ["wet", "dry", "mist"]
    assert body(res.data)["modules"][0]["id"] == SKY
    null = p["options"][-1]
    assert null["value"] == "" and null["sub_categories"] == [] and null["id"]
    assert len({o["id"] for o in p["options"]}) == 4


def test_what_cannot_be_repaired_is_named():
    row = sky("r1")
    row["payload"]["options"][0]["weight"] = "often"
    res = do(flow([row, wear("r2")]), {"op": "repair"})
    assert "weight" in res.done[0] and "can't" in res.done[0]


def test_a_module_id_that_is_no_id_changes_with_its_links():
    bad = sky("r1")
    bad["id"] = "sky-module"
    r = no_light("c1")
    r["payload"]["source_wildcard_id"] = "sky-module"
    res = do(flow([bad, r, wear("r2")]), {"op": "repair"})
    assert errors(res.data) == []
    mods = body(res.data)["modules"]
    assert mods[1]["payload"]["source_wildcard_id"] == mods[0]["id"] != "sky-module"


# ── a batch is judged at its end ─────────────────────────────────────────


def test_tags_can_be_registered_one_at_a_time():
    row = sky("r1")
    row["payload"]["sub_categories"] = []
    data = flow([row, wear("r2")])
    add = [{"op": "set_part", "node": "Main", "row": "Sky", "path": "sub_categories", "add": t}
           for t in ("wet", "dry")]
    assert errors(do(data, *add).data) == []
    half = do(data, add[0])  # one problem less is a step forward
    assert errors(half.data) == ["bad_payload"] and half.old


def test_a_broken_payload_in_between_is_fine_at_the_end_is_not():
    data = flow([sky("r1"), wear("r2")])
    use = {"op": "set_part", "node": "Main", "row": "Sky", "path": "options/rain/sub_categories",
           "add": "grey"}
    with pytest.raises(EditError, match="grey.*Nothing was changed"):
        do(data, use)
    res = do(data, use, {"op": "set_part", "node": "Main", "row": "Sky",
                         "path": "sub_categories", "add": "grey"})
    assert errors(res.data) == []


def test_fixing_one_option_does_not_excuse_breaking_another():
    row = sky("r1")
    row["payload"]["options"][0]["sub_categories"] = ["new"]
    with pytest.raises(EditError, match="odd"):
        do(flow([row, wear("r2")]),
           {"op": "set_part", "node": "Main", "row": "Sky", "path": "options/rain/sub_categories",
            "value": ["wet"]},
           {"op": "set_part", "node": "Main", "row": "Sky", "path": "options/sun/sub_categories",
            "value": ["odd"]})


# ── relink ───────────────────────────────────────────────────────────────


def test_relink_moves_every_rule_and_reference():
    other = wild("aaaa0002", "r0", "heaven", "rain", "snow",
                 tags={"rain": ["wet"], "snow": ["cold"]})
    combo = {"id": "ffff0001", "_uid": "k1", "type": "combine", "enabled": True,
             "meta": {"name": "Line"}, "entries": [],
             "payload": {"template": f"@{{{SKY}#Sky:wet}} day", "output_var": "line",
                         "input_vars": []}}
    r = no_light("c1")
    r["payload"]["matrix"]["dry"] = {"warm": {"mode": "exclude", "factor": 0}}
    data = flow([sky("r1"), other, r, wear("r2"), combo])
    res = do(data, {"op": "relink", "from": "Sky", "to": "Heaven"})
    mods = body(res.data)["modules"]
    assert mods[2]["payload"]["source_wildcard_id"] == "aaaa0002"
    assert mods[4]["payload"]["template"] == "@{aaaa0002#Heaven:wet} day"
    assert mods[0]["id"] == SKY
    assert "dry" in res.done[0]  # a tag the new wildcard doesn't have


def test_relink_takes_an_id_nothing_has_any_more():
    r = no_light("c1")
    r["payload"]["source_wildcard_id"] = "99999999"
    res = do(flow([sky("r1"), r, wear("r2")]), {"op": "relink", "from": "99999999", "to": "Sky"})
    assert body(res.data)["modules"][1]["payload"]["source_wildcard_id"] == SKY
    with pytest.raises(EditError, match="[Nn]othing"):
        do(res.data, {"op": "relink", "from": "99999999", "to": "Sky"})


# ── nodes, modes, wires ──────────────────────────────────────────────────


def _three() -> dict[str, Any]:
    data = flow([sky("r1"), wear("r2")])
    return do(data, {"op": "add_node", "type": "WP_Context", "after": "Main",
                     "title": "Mid"}).data


def _into(data: dict[str, Any], node: str) -> Any:
    n = edit_mod.find_node(data, node)
    lid = n["inputs"][edit_mod._slot(n, "inputs")]["link"]
    return next((lk[1] for lk in data["links"] if lk[0] == lid), None)


def test_remove_node_joins_the_chain_again():
    data = _three()
    assert _into(data, "Out") == edit_mod.find_node(data, "Mid")["id"]
    res = do(data, {"op": "remove_node", "node": "Mid"})
    assert _into(res.data, "Out") == edit_mod.find_node(res.data, "Main")["id"]
    assert all(n.get("title") != "Mid" for n in res.data["nodes"])
    ids = {n["id"] for n in res.data["nodes"]}
    assert all(lk[1] in ids and lk[3] in ids for lk in res.data["links"])


def test_set_mode_and_its_words():
    res = do(_three(), {"op": "set_mode", "node": "Mid", "mode": "bypass"})
    assert edit_mod.find_node(res.data, "Mid")["mode"] == 4
    res = do(res.data, {"op": "set_mode", "node": "Mid", "mode": "on"})
    assert edit_mod.find_node(res.data, "Mid")["mode"] == 0
    with pytest.raises(EditError, match="on, mute or bypass"):
        do(res.data, {"op": "set_mode", "node": "Mid", "mode": "off?"})


def test_unwire_by_nodes_and_by_input():
    data = _three()
    res = do(data, {"op": "unwire", "from": "Main", "to": "Mid"})
    assert _into(res.data, "Mid") is None
    res = do(data, {"op": "unwire", "to": "Mid", "input": "context"})
    assert _into(res.data, "Mid") is None
    with pytest.raises(EditError, match="[Nn]o wire"):
        do(res.data, {"op": "unwire", "from": "Main", "to": "Mid"})


def test_make_bundle_frames_rows():
    hat = wild("eeee0001", "r3", "hat", "cap")
    data = flow([sky("r1"), no_light("c1"), wear("r2"), hat])
    res = do(data, {"op": "make_bundle", "node": "Main", "rows": ["Sky", "Rule", "Wear"],
                    "name": "Day"})
    whole(res.data)
    b = body(res.data)["bundles"]
    assert [(x["name"], x["start_idx"], x["end_idx"]) for x in b] == [("Day", 0, 2)]
    sub = do(res.data, {"op": "make_bundle", "node": "Main", "rows": ["#1", "#2"],
                        "name": "Sub"})
    whole(sub.data)
    assert body(sub.data)["bundles"][1]["parent_uid"] == b[0]["_uid"]
    outer = do(res.data, {"op": "make_bundle", "node": "Main",
                          "rows": ["#1", "#2", "#3", "#4"], "name": "All"})
    whole(outer.data)
    day = next(x for x in body(outer.data)["bundles"] if x["name"] == "Day")
    assert day["parent_uid"]
    with pytest.raises(EditError, match="next to each other"):
        do(data, {"op": "make_bundle", "node": "Main", "rows": ["Sky", "Hat"], "name": "X"})


# ── the tool ─────────────────────────────────────────────────────────────


def test_preview_writes_nothing(tmp_path):
    rows = [sky("r1", bundle_origin="B"), wear("r2", bundle_origin="B")]
    wf = tmp_path / "wf.json"
    wf.write_text(json.dumps(flow(rows + copy.deepcopy(rows), [frame("B", 0, 1)] * 2)))
    agent = Agent(library_path=str(tmp_path / "none.db"))
    out = agent.edit(str(wf), [{"op": "repair"}], preview=True)
    assert out["preview"] and "written" not in out and out["done"]
    assert out["fixed"] >= 1 and not out["problems_left"]
    assert [p.name for p in tmp_path.iterdir()] == ["wf.json"]
    done = agent.edit(str(wf), [{"op": "repair"}])
    assert agent.check(done["written"])["errors"] == 0


def test_every_structure_fix_names_something_the_tools_do():
    src = (ROOT / "wp_agent" / "checks.py").read_text(encoding="utf-8")
    for bad in ("Set start_idx", "Clear parent_uid", "its own _uid", "Clear bundle_origin",
                "fix its bundle_origin"):
        assert bad not in src


@pytest.mark.parametrize("up", ["A", "B"])
def test_a_bundle_inside_itself_or_its_own_child(up):
    rows = [sky("r1", bundle_origin="A"), wear("r2", bundle_origin="B")]
    data = flow(rows, [frame("A", 0, 1, parent_uid=up),
                       frame("B", 1, 1, "Sub", parent_uid="A", library_id="dddd0002")])
    res = do(data, {"op": "repair"})
    whole(res.data)
    assert [b.get("parent_uid") for b in body(res.data)["bundles"]] == [None, "A"]

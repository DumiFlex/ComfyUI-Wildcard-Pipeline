"""Small edits, the two saved copies, icons, and the shorter / comparing
answers of the agent tools. One neutral workflow: toggles and a slider, then a
Context with a mood, a rule and the weather."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import pytest

from wp_agent import copies, limits
from wp_agent import edit as edit_mod
from wp_agent import parts as parts_mod
from wp_agent.checks import check_workflow, keyed, structure_findings
from wp_agent.guide import CARDS
from wp_agent.icons import GROUPS, LIKE, icon_names, suggestions
from wp_agent.tools import Agent, ToolProblem
from wp_agent.workflow import load_workflow

MOOD, RULE, WEATHER = "aaaa0001", "aaaa0002", "aaaa0003"


def _module(mid: str, kind: str, name: str, payload: dict[str, Any], **more: Any) -> dict[str, Any]:
    return {"id": mid, "_uid": f"{mid}beef", "type": kind, "enabled": True,
            "meta": {"name": name}, "entries": [], "payload": payload, **more}


def _options(*items: tuple[str, str]) -> list[dict[str, Any]]:
    return [{"id": f"{i:08x}", "value": v, "weight": 1, "sub_categories": [t] if t else []}
            for i, (v, t) in enumerate(items, 1)]


def _modules() -> list[dict[str, Any]]:
    return [
        _module(MOOD, "wildcard", "Mood", {
            "var_binding": "mood", "sub_categories": ["soft", "bold"],
            "options": _options(("calm", "soft"), ("furious", "bold")),
        }),
        _module(RULE, "constraint", "Mood → Weather", {
            "source_wildcard_id": MOOD, "target_wildcard_id": WEATHER, "exceptions": [],
            "matrix": {"bold": {"wet": {"mode": "only", "factor": 1}}},
        }),
        _module(WEATHER, "wildcard", "Weather", {
            "var_binding": "weather", "sub_categories": ["wet", "dry", "windy"],
            "options": _options(("rain", "wet"), ("sun", "dry"), ("storm", "windy")),
        }),
    ]


def _toggle(i: int, name: str, **more: Any) -> dict[str, Any]:
    return {"id": f"0000000{i}", "kind": "toggle", "name": name, "var": name.lower(), "on": False,
            "pin": False, "out": 0, "style": "switch", **more}


def _node(data: dict[str, Any], ref: str) -> dict[str, Any]:
    return edit_mod.find_node(data, ref)


@pytest.fixture()
def agent(tmp_path, monkeypatch) -> Agent:
    monkeypatch.setenv("WP_DB_PATH", os.fspath(tmp_path / "none.db"))
    return Agent()


@pytest.fixture()
def wf(tmp_path) -> Path:
    empty: dict[str, Any] = {"nodes": [], "links": [], "last_node_id": 0, "last_link_id": 0}
    made, _ = edit_mod.apply(empty, [
        {"op": "add_node", "type": "WP_Toggles", "title": "Switches"},
        {"op": "add_node", "type": "WP_Slider", "title": "Dials", "after": "Switches"},
        {"op": "add_node", "type": "WP_Context", "title": "Main", "after": "Dials"},
        {"op": "add_node", "type": "WP_PromptAssembler", "title": "Out", "after": "Main"},
    ], canvas=False)
    data = made.data
    edit_mod.widget_set(_node(data, "Switches"), "wp_toggles", json.dumps({
        "version": 1, "mode": "any", "group_var": "",
        "rows": [_toggle(1, "Rain", visible=True), _toggle(2, "Night", icon="moon")],
    }))
    edit_mod.widget_set(_node(data, "Dials"), "wp_sliders", json.dumps({
        "version": 1, "rows": [{"id": "00000009", "kind": "slider", "name": "Age", "var": "age",
                                "value": 20, "min": 0, "max": 90, "step": 1, "decimals": 0,
                                "mode": "number", "pin": False, "out": 0, "style": "row"}],
    }))
    edit_mod.widget_set(_node(data, "Main"), "wp_modules",
                        json.dumps({"version": 1, "modules": _modules()}))
    edit_mod.widget_set(_node(data, "Main"), "seed", 1)
    edit_mod.widget_set(_node(data, "Out"), "template", "$mood, $weather, $rain, $age")
    path = tmp_path / "wf.json"
    path.write_text(json.dumps(data), encoding="utf-8")
    return path


def _save(path: Path, data: dict[str, Any]) -> None:
    path.write_text(json.dumps(data), encoding="utf-8")


def _edit(agent: Agent, wf: Path, *ops: dict[str, Any], **kw: Any) -> tuple[dict, dict]:
    # Each test edit starts from the file as it is, not from the last copy.
    res = agent.edit(str(wf), list(ops), **{"replace": True, **kw})
    return res, json.loads(Path(res["written"]).read_text(encoding="utf-8"))


def _rows(data: dict[str, Any], node: str, widget: str) -> list[dict[str, Any]]:
    return json.loads(edit_mod.widget_get(_node(data, node), widget))["rows"]


def _mod(data: dict[str, Any], name: str) -> dict[str, Any]:
    return next(m for m in edit_mod.Body(_node(data, "Main")).modules if m["meta"]["name"] == name)


# ── 1 + 2: two saved copies ──────────────────────────────────────────────


def _stale_names(wf: Path) -> dict[str, Any]:
    """A script changed the by-position copy only: it has Weather, the
    by-name copy doesn't."""
    data = json.loads(wf.read_text())
    main = _node(data, "Main")
    main["widgets_values_named"]["wp_modules"] = json.dumps(
        {"version": 1, "modules": _modules()[:2]})
    _save(wf, data)
    return data


def test_an_edit_never_picks_one_of_two_copies_silently(agent, wf):
    _stale_names(wf)
    for op in (
        {"op": "set_enabled", "node": "Main", "row": "Mood", "enabled": False},
        {"op": "set_part", "node": "Main", "row": "Mood", "path": "options/calm/weight",
         "value": 2},
        {"op": "remove_module", "node": "Main", "row": "Mood"},
    ):
        with pytest.raises(ToolProblem, match="only in the by-position copy: Weather") as exc:
            _edit(agent, wf, op)
        assert "use_copy" in str(exc.value)
    # Another node, and another widget of this one, can still be changed.
    _edit(agent, wf, {"op": "set_row", "node": "Switches", "row": "Rain", "fields": {"on": True}})


@pytest.mark.parametrize("which, left", [("by_position", 3), ("by_name", 2)])
def test_use_copy_settles_it(agent, wf, which, left):
    _stale_names(wf)
    res, data = _edit(agent, wf, {"op": "use_copy", "node": "Main", "copy": which})
    main = _node(data, "Main")
    i = 2  # seed, control_after_generate, wp_modules
    assert main["widgets_values"][i] == main["widgets_values_named"]["wp_modules"]
    assert len(json.loads(main["widgets_values"][i])["modules"]) == left
    assert "Weather" in res["done"][0]
    assert not [f for f in structure_findings(load_workflow(data)) if f.check == "copies_differ"]
    with pytest.raises(ToolProblem, match="already match"):
        _edit(agent, Path(res["written"]), {"op": "use_copy", "node": "Main", "copy": which})


def test_check_and_inspect_report_copies_that_differ(agent, wf):
    assert not [f for f in agent.check(str(wf))["findings"] if f["check"] == "copies_differ"]
    _stale_names(wf)
    found = [f for f in agent.check(str(wf))["findings"] if f["check"] == "copies_differ"]
    assert found[0]["severity"] == "error" and "use_copy" in found[0]["fix"]
    assert "Weather" in found[0]["places"][0]["message"]
    main = agent.inspect(str(wf), "Main")["nodes"][0]
    assert "wp_modules" in main["copies_differ"]
    # Everything reads what ComfyUI opens: the by-name copy.
    assert [r["name"] for r in main["rows"]] == ["Mood", "Mood → Weather"]
    assert "$weather" not in agent.run(str(wf), runs=3)["counts"]


def test_copies_differences():
    w = ("a", "wp_x")
    assert copies.differences([1, '{"rows": []}'], {"a": 1, "wp_x": '{"rows":[]}'}, w) == {}
    assert copies.differences([1, ""], {"a": 1}, w) == {}  # an old save without the name
    assert copies.differences([1], None, w) == {} and copies.differences(None, {"a": 1}, w) == {}
    assert "opens it empty" in copies.differences([1, '{"rows": [1]}'], {"a": 1}, w)["wp_x"][0]
    a = '{"rows": [{"id": "1", "name": "x"}, {"id": "2", "name": "y"}]}'
    b = '{"rows": [{"id": "2", "name": "y"}, {"id": "1", "name": "x"}]}'
    assert "another order" in copies.differences([1, a], {"a": 1, "wp_x": b}, w)["wp_x"][0]
    assert copies.named_values([1, 2], {"wp_x": 3}, w) == {"a": 1, "wp_x": 3}


def test_example_workflows_have_matching_copies():
    root = Path(__file__).resolve().parents[2] / "example_workflows"
    for path in root.glob("*.json"):
        graph = load_workflow(json.loads(path.read_text(encoding="utf-8")))
        bad = [f for f in structure_findings(graph) if f.check in ("copies_differ", "unknown_icon")]
        assert not bad, path.name


# ── 3: rows ──────────────────────────────────────────────────────────────


def test_set_row_changes_only_that_row(agent, wf):
    res, data = _edit(
        agent, wf,
        {"op": "set_row", "node": "Switches", "row": "$rain", "fields": {"icon": "pi-cloud"}},
        {"op": "set_row", "node": "Switches", "row": "#2", "fields": {"on": True, "icon": None,
                                                                      "needs": "Rain"}},
        {"op": "set_row", "node": "Dials", "row": "Age", "fields": {"value": 30}},
    )
    rain, night = _rows(data, "Switches", "wp_toggles")
    assert rain == _toggle(1, "Rain", visible=True, icon="cloud")
    assert night == _toggle(2, "Night", on=True, needs="00000001")
    assert _rows(data, "Dials", "wp_sliders")[0]["value"] == 30
    assert 'icon unset → "cloud"' in res["done"][0] and "20 → 30" in res["done"][2]
    node = _node(data, "Switches")
    assert node["widgets_values"][0] == node["widgets_values_named"]["wp_toggles"]


@pytest.mark.parametrize("node, row, fields, says", [
    ("Switches", "Rain", {"colour": "#ffffff"}, "no 'colour'"),
    ("Switches", "Rain", {"tint": "red"}, "#8ab4f8"),
    ("Switches", "Rain", {"on": "yes"}, "true or false"),
    ("Switches", "Rain", {"var": "night"}, "already writes"),
    ("Switches", "Rain", {"pin": True}, "in ComfyUI"),
    ("Switches", "Rain", {"icon": "magic"}, "sparkles"),
    ("Switches", "Snow", {"on": True}, "#1 Rain"),
    ("Dials", "Age", {"value": 200}, "outside 0 to 90"),
    ("Main", "Mood", {"on": True}, "set_part"),
])
def test_set_row_refuses_what_the_node_would_drop(agent, wf, node, row, fields, says):
    with pytest.raises(ToolProblem, match=says):
        _edit(agent, wf, {"op": "set_row", "node": node, "row": row, "fields": fields})
    assert not wf.with_name("wf.edited.json").exists()


def test_add_move_and_remove_rows(agent, wf):
    _, data = _edit(
        agent, wf,
        {"op": "add_row", "node": "Switches", "fields": {"name": "Deep snow"}, "before": "Night"},
        {"op": "add_row", "node": "Switches", "fields": {"kind": "label", "name": "Sky"},
         "position": "start"},
        {"op": "move_row", "node": "Switches", "row": "Night", "after": "Sky"},
        {"op": "remove_row", "node": "Switches", "row": "Deep snow"},
        {"op": "add_row", "node": "Dials", "fields": {"name": "Zoom", "max": 2}},
    )
    rows = _rows(data, "Switches", "wp_toggles")
    assert [r["name"] for r in rows] == ["Sky", "Night", "Rain"]
    zoom = _rows(data, "Dials", "wp_sliders")[1]
    assert zoom["var"] == "zoom" and zoom["value"] == 0 and len(zoom["id"]) == 8


def test_pick_one_keeps_one_on(agent, wf):
    data = json.loads(wf.read_text())
    edit_mod.widget_set(_node(data, "Switches"), "wp_toggles", json.dumps({
        "version": 1, "mode": "one", "group_var": "sky", "pick_required": True,
        "rows": [_toggle(1, "Rain", on=True), _toggle(2, "Night")],
    }))
    _save(wf, data)
    res, out = _edit(agent, wf, {"op": "set_row", "node": "Switches", "row": "Night",
                                 "fields": {"on": True}}, force=True)
    assert [r["on"] for r in _rows(out, "Switches", "wp_toggles")] == [False, True]
    assert "Rain" in res["done"][0]
    with pytest.raises(ToolProblem, match="always has one on"):
        _edit(agent, wf, {"op": "set_row", "node": "Switches", "row": "Rain",
                          "fields": {"on": False}})


def test_seeds_and_injector_rows(agent, wf):
    _, data = _edit(
        agent, wf,
        {"op": "add_node", "type": "WP_Seeds", "title": "Rolls", "after": "Dials"},
        {"op": "add_node", "type": "WP_ContextInjector", "title": "Words", "after": "Rolls"},
        {"op": "add_row", "node": "Rolls", "fields": {"name": "Pose", "mode": "fixed", "value": 7}},
        {"op": "add_row", "node": "Words", "fields": {"binding": "$place", "template": "a park"}},
        {"op": "set_row", "node": "Words", "row": "place", "fields": {"template": "a beach"}},
    )
    assert _rows(data, "Rolls", "wp_seeds")[-1]["value"] == 7
    assert _rows(data, "Words", "wp_rows")[-1]["template"] == "a beach"
    path = wf.with_name("wf.edited.json")
    with pytest.raises(ToolProblem, match="told apart by name"):
        _edit(agent, path, {"op": "add_row", "node": "Rolls", "fields": {"name": "pose"}})
    with pytest.raises(ToolProblem, match="wiring"):
        _edit(agent, path, {"op": "add_row", "node": "Words", "fields": {"binding": "x"}})


# ── 3 + 5: a constraint's cells ──────────────────────────────────────────


def _cell(**kw: Any) -> dict[str, Any]:
    return {"op": "set_cell", "node": "Main", "row": "Mood → Weather", "source": "bold", **kw}


def _weathers(agent: Agent, path: str | Path) -> set[str]:
    """What the weather was whenever the mood was furious."""
    runs = agent.run(str(path), runs=40, detail="full", show=["mood", "weather"])["results"]
    seen = [r["contexts"][-1]["frames"][0]["set"] for r in runs if isinstance(r, dict)]
    return {s["weather"] for s in seen if s["mood"] == "furious"}


def test_set_cell_says_what_an_only_row_lets_through(agent, wf):
    assert _weathers(agent, wf) == {"rain"}
    res, data = _edit(agent, wf, _cell(target="windy", mode="boost"))
    assert "only wet, windy ×2; shut out: dry" in res["done"][0]
    assert _mod(data, "Mood → Weather")["payload"]["matrix"]["bold"]["windy"] == {
        "mode": "boost", "factor": 2}
    assert _weathers(agent, res["written"]) == {"rain", "storm"}
    assert "watch" not in res
    # The last only goes: everything it kept out is back, and the answer says so.
    res, _ = _edit(agent, Path(res["written"]), _cell(target="wet", mode="boost", factor=3))
    assert "last 'only'" in res["done"][0] and "before and after" in res["watch"][-1]
    assert _weathers(agent, res["written"]) == {"rain", "storm", "sun"}


def test_losing_an_only_is_noticed_however_it_goes(agent, wf):
    res, _ = _edit(agent, wf, {"op": "set_part", "node": "Main", "row": "Mood → Weather",
                               "path": "matrix/bold/wet/mode", "value": "boost"})
    assert "bold no longer has an 'only'" in res["watch"][0]


def test_set_cell_on_a_library_row_changes_this_use_only(agent, wf):
    data = json.loads(wf.read_text())
    mods = _modules()
    mods[1]["payload_hash"] = "x"
    edit_mod.widget_set(_node(data, "Main"), "wp_modules",
                        json.dumps({"version": 1, "modules": mods}))
    _save(wf, data)
    res, out = _edit(agent, wf, _cell(target="wet", mode=None), _cell(target="dry", mode="exclude"))
    rule = _mod(out, "Mood → Weather")
    assert rule["payload"] == mods[1]["payload"]
    assert rule["instance"] == {
        "cell_mode_overrides": {'["bold","dry"]': "exclude"},
        "cell_factor_overrides": {'["bold","dry"]': 0},
        "disabled_matrix_cells": ['["bold","wet"]'],
    }
    assert _weathers(agent, res["written"]) == {"rain", "storm"}


@pytest.mark.parametrize("fields, says", [
    ({"target": "snowy", "mode": "only"}, "It has: wet, dry, windy"),
    ({"target": "wet", "mode": "never"}, "exclude, only"),
    ({"target": "wet", "mode": "exclude", "factor": 2}, "Only boost and reduce"),
    ({"target": "wet", "mode": "boost", "factor": 0.5}, "above 1"),
])
def test_set_cell_refuses(agent, wf, fields, says):
    with pytest.raises(ToolProblem, match=says):
        _edit(agent, wf, _cell(**fields))


def test_the_constraint_card_and_skill_teach_only():
    assert "guest list" in CARDS["constraint"]["text"]
    skill = (Path(edit_mod.__file__).parent / "SKILL.md").read_text(encoding="utf-8")
    assert "guest list" in skill and 'against="original"' in skill


# ── 3: any part by path ──────────────────────────────────────────────────


def test_set_part_of_a_payload(agent, wf):
    def part(path: Any, **kw: Any) -> dict[str, Any]:
        return {"op": "set_part", "node": "Main", "row": "Weather", "path": path, **kw}

    res, data = _edit(
        agent, wf,
        part("options/rain/weight", value=3),
        part(["options", "#2", "value"], value="bright sun"),
        part("options", add={"value": "fog", "weight": 1, "sub_categories": ["wet"]}),
        part("options/storm", remove=True),
        part("options/rain/negative", value="dry ground"),
    )
    options = _mod(data, "Weather")["payload"]["options"]
    assert [(o["value"], o["weight"]) for o in options] == [
        ("rain", 3), ("bright sun", 1), ("fog", 1)]
    assert len(options[2]["id"]) == 8 and options[0]["negative"] == "dry ground"
    assert res["done"][0].endswith("options/rain/weight: 1 → 3")
    for path, kw, says in (
        ("options/snow/weight", {"value": 1}, "It has: #1 \"rain\""),
        ("options/rain/wieght", {"value": 1}, "No 'wieght'"),
        ("options", {"value": "rain"}, "is a list"),
        ("options/rain/weight", {"value": "a lot"}, "engine refuses"),
        ("options/rain", {}, "one of value"),
    ):
        with pytest.raises(ToolProblem, match=says):
            _edit(agent, wf, part(path, **kw))


def test_set_part_names_rules_that_still_use_the_old_text(agent, wf):
    data = json.loads(wf.read_text())
    mods = _modules()
    mods[1]["payload"]["exceptions"] = [
        {"source_value": "calm", "target_value": "storm", "mode": "exclude", "factor": 0}]
    edit_mod.widget_set(_node(data, "Main"), "wp_modules",
                        json.dumps({"version": 1, "modules": mods}))
    _save(wf, data)
    res, _ = _edit(agent, wf, {"op": "set_part", "node": "Main", "row": "Weather",
                               "path": "options/storm/value", "value": "thunder"}, force=True)
    assert "Still naming the old text 'storm': Mood → Weather" in res["done"][0]


def test_set_part_of_a_widget(agent, wf):
    res, data = _edit(agent, wf, {"op": "set_part", "node": "Switches", "path": "mode",
                                  "value": "one"})
    assert json.loads(edit_mod.widget_get(_node(data, "Switches"), "wp_toggles"))["mode"] == "one"
    with pytest.raises(ToolProblem, match="Name the row"):
        _edit(agent, wf, {"op": "set_part", "node": "Main", "widget": "wp_modules",
                          "path": "modules", "value": []})
    with pytest.raises(ToolProblem, match="set_widget"):
        _edit(agent, wf, {"op": "set_part", "node": "Out", "widget": "template", "path": "x",
                          "value": "y"})


# ── 4: icons ─────────────────────────────────────────────────────────────


def test_icons(agent, wf):
    card = agent.guide("icons")["text"]
    assert all(i in card for i in ("sparkles", "moon", "cloud"))
    assert {i for g in GROUPS.values() for i in g} <= icon_names()
    assert {i for g in LIKE.values() for i in g} <= icon_names()
    assert suggestions("pi-magic-wand")[0] == "sparkles" and "user" in suggestions("usr")
    rows = [_toggle(1, "Rain", visible=True, icon="umbrella-rain"), _toggle(2, "Night")]
    value = {"version": 1, "mode": "any", "rows": rows}
    with pytest.raises(ToolProblem, match="would draw blank"):
        _edit(agent, wf, {"op": "set_widget", "node": "Switches", "widget": "wp_toggles",
                          "value": value})
    # One that is already in the file doesn't block other changes, but is reported.
    data = json.loads(wf.read_text())
    edit_mod.widget_set(_node(data, "Switches"), "wp_toggles", json.dumps(value))
    _save(wf, data)
    found = [f for f in agent.check(str(wf))["findings"] if f["check"] == "unknown_icon"]
    assert found[0]["places"][0]["row"] == "Rain"
    rows[1]["on"] = True
    res, _ = _edit(agent, wf, {"op": "set_widget", "node": "Switches", "widget": "wp_toggles",
                               "value": value})
    assert res["done"] == ["set wp_toggles on Switches #1: different in the two: Night"]
    assert "1 that the workflow already had" in res["problems_from_before"]


# ── 6: new problems apart from old ones ──────────────────────────────────


def test_check_tells_new_problems_from_old(agent, wf):
    data = json.loads(wf.read_text())
    edit_mod.widget_set(_node(data, "Out"), "template", "$mood, $weather, $oldgap")
    _save(wf, data)
    plain = agent.check(str(wf))
    assert "new" not in plain and plain["findings"]
    _edit(agent, wf, {"op": "remove_module", "node": "Main", "row": "Weather"}, force=True)
    out = agent.check(str(wf.with_name("wf.edited.json")))
    assert out["compared_with"] == str(wf)
    if out["canvas_ran"]:
        new = json.dumps(out["new"])
        assert "$weather" in new and "$oldgap" not in new
        assert out["already_there"]["warning: missing_template_variable"] == 1
        assert "from before the edit" in out["summary"] and "don't call" in out["summary"]
        every = agent.check(str(wf.with_name("wf.edited.json")), all=True)
        assert "$oldgap" in json.dumps(every["already_there"])
    same = agent.check(str(wf), against=str(wf))
    assert same["new"] == [] and same["fixed"] == 0


def test_a_second_problem_of_one_kind_counts_as_new(wf):
    data = json.loads(wf.read_text())
    graph = load_workflow(data)
    found = structure_findings(graph) + structure_findings(graph)
    assert len(keyed(found)) == len(found)
    assert check_workflow(graph, canvas=False).canvas_ran is False


# ── 7: toggles for one run ───────────────────────────────────────────────


def test_run_sets_rows_by_name(agent, wf):
    before = wf.read_text()
    out = agent.run(str(wf), set_inputs={"1.rain": True, "Dials.Age": 44})
    assert "true, 44" in out["text"] and "wp_toggles" not in out["text"]
    assert any("Rain ($rain)" in s and "true" in s for s in out["set"])
    assert "false, 20" in agent.run(str(wf))["text"] and wf.read_text() == before
    for key, says in (("1.snow", "#1 Rain"), ("99.x", "names no node"), ("Out.nope", "template")):
        with pytest.raises(ToolProblem, match=says):
            agent.run(str(wf), set_inputs={key: True})
    with pytest.raises(ToolProblem, match="no node"):
        agent.run(str(wf), modes={"77": 4})
    assert "ok" in agent.run(str(wf), set_inputs={"Out.template": "ok"})["text"]


# ── 8: shorter answers ───────────────────────────────────────────────────


def _big(wf: Path, count: int) -> None:
    data = json.loads(wf.read_text())
    mods = _modules()
    for i in range(count):
        mods.append(_module(f"{i:08x}", "wildcard", f"List {i}", {
            "var_binding": f"list_{i}", "sub_categories": [],
            "options": _options(*((f"item {i} {k} " + "word " * 8, "") for k in range(40))),
        }))
    edit_mod.widget_set(_node(data, "Main"), "wp_modules",
                        json.dumps({"version": 1, "modules": mods}))
    _save(wf, data)


def test_big_answers_are_cut_and_say_how_to_narrow(agent, wf):
    _big(wf, 120)
    for out, hint in (
        (agent.inspect(str(wf), full=True), "row="),
        (agent.run(str(wf), runs=20, detail="full"), "show="),
    ):
        assert limits.size(out) <= limits.MAX_CHARS and hint in out["cut"]
    assert limits.size(agent.inspect(str(wf))) <= limits.MAX_CHARS
    assert limits.size(agent.run(str(wf), runs=20)) <= limits.MAX_CHARS
    one = agent.inspect(str(wf), row="List 7")["rows"][0]
    assert len(one["payload"]["options"]) == 40
    found = agent.inspect(str(wf), find="item 7 3 w")["places"]
    assert found == [{"node": "Main #3", "row": "#11 List 7", "path": "options/#4/value",
                      "text": found[0]["text"]}]
    res, _ = _edit(agent, wf, {"op": "set_part", "node": "Main", "row": "List 7",
                               "path": found[0]["path"], "value": "a new item"})
    assert "a new item" in res["done"][0]


def test_inspect_lists_rows_and_widgets(agent, wf):
    nodes = {n["title"]: n for n in agent.inspect(str(wf))["nodes"]}
    assert nodes["Switches"]["settings"] == [
        "Rain → $rain · off", "Night → $night · off · icon moon"]
    assert "Age → $age · 20 (0..90)" in nodes["Dials"]["settings"][0]
    assert agent.inspect(str(wf), "Switches")["nodes"][0]["widgets"] == ["wp_toggles"]
    assert agent.inspect(str(wf), "Switches", row="Night")["rows"][0]["settings"]["icon"] == "moon"
    with pytest.raises(ToolProblem, match="No row"):
        agent.inspect(str(wf), row="Nope")


def test_run_counts_say_what_never_moved(agent, wf):
    counts = agent.run(str(wf), runs=12)["counts"]
    assert "Always the same:" in counts and "$age 20" in counts
    only = agent.run(str(wf), runs=12, show=["$weather", "nothing"])["counts"]
    assert "$weather" in only and "$mood" not in only and "Never set: $nothing" in only


def test_fit():
    small = {"a": [1, 2]}
    assert limits.fit(small, "x") is small
    big = {"errors": 3, "rows": [{"t": "x" * 900, "k": list(range(300))} for _ in range(300)]}
    out = limits.fit(big, "Ask for less.")
    assert limits.size(out) <= limits.MAX_CHARS and out["errors"] == 3
    assert "Ask for less." in out["cut"] and str(out["rows"][-1]).endswith("more")


def test_a_path_written_like_code_works():
    assert parts_mod._path("options[0].weight") == ["options", "#1", "weight"]
    assert parts_mod._path("options/a [1]/weight") == ["options", "a [1]", "weight"]

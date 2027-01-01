"""Comparing before and after, undo, library changes in two steps, testing
modules that aren't saved, and old copies of the skill."""
from __future__ import annotations

import copy
import json
import os
from collections import Counter
from pathlib import Path
from typing import Any

import pytest

from wp_agent import changes, compare, library_edit, skill
from wp_agent import edit as edit_mod
from wp_agent.__main__ import main
from wp_agent.steps import FOLDER, MAX_STEPS, Steps
from wp_agent.tools import Agent, ToolProblem

from .test_tools import _agent, _body, _read, _workflow, ids, lib_path  # noqa: F401


@pytest.fixture()
def home(tmp_path, monkeypatch) -> Path:
    h = tmp_path / "home"
    h.mkdir()
    monkeypatch.setenv("HOME", os.fspath(h))
    monkeypatch.setenv("USERPROFILE", os.fspath(h))
    for env in ("CLAUDE_CONFIG_DIR", "CODEX_HOME"):
        monkeypatch.delenv(env, raising=False)
    monkeypatch.chdir(h)
    return h


@pytest.fixture()
def rw(lib_path, home, monkeypatch) -> Agent:  # noqa: F811
    monkeypatch.setenv("WP_SETTINGS_PATH", os.fspath(home / "settings.json"))
    return _agent(lib_path, allow_write=True)


@pytest.fixture()
def wf(lib_path, ids, tmp_path) -> str:  # noqa: F811
    """Hair, Mood → Weather in run order, printed by an Assembler."""
    made = _agent(lib_path).edit(
        os.fspath(_workflow(tmp_path, template="$hair, $mood, $weather")),
        [{"op": "add_module", "node": "Main", "id": ids[k]}
         for k in ("hair", "mood", "rule", "weather")],
        out=os.fspath(tmp_path / "scene.json"))
    return made["written"]


def _module(agent: Agent, mid: str) -> dict[str, Any]:
    lib = agent.lib(required=True)
    assert lib is not None
    try:
        row = lib.module(mid)
        assert row is not None
        return row
    finally:
        lib.close()


# ── before and after ─────────────────────────────────────────────────────


def test_shares_within_chance_are_said_to_be():
    was = {"coat": Counter(wool=4, rain=16), "hat": Counter(red=10, blue=10),
           "tie": Counter(x=20), "old": Counter(a=20), "text": Counter(map(str, range(20)))}
    now = {"coat": Counter(wool=15, rain=5), "hat": Counter(red=12, blue=8),
           "tie": Counter(x=20), "new": Counter(b=20), "text": Counter(map(str, range(5, 25)))}
    res = compare.values(was, now, 20)
    assert res["changed"] == [
        "$coat: rain 80% → 25%, wool 20% → 75%",
        "$new: new (b 100%)",
        "$old: no longer set (it was a 100%)",
    ]
    assert res["may_be_chance"] == [
        "$hat: blue 50% → 40%, red 50% → 60%"]
    assert res["same"] == ["$tie"] and res["texts"] == ["$text"]
    assert compare.values(was, now, 20, ["$tie", "none"]) == {
        "same": ["$tie"], "never_set": ["none"]}
    # The same shares over ten times the runs are an effect.
    assert compare.by_chance(0.5, 0.625, 20) and not compare.by_chance(0.5, 0.625, 200)
    held = {"a": Counter(x=90, y=10)}, {"a": Counter(x=100)}
    assert "y 10% → 0% (gone)" in compare.values(*held, 100)["changed"][0]
    # Ten frames of ten runs that hold their pick say no more than ten runs.
    assert "may_be_chance" in compare.values(*held, 10)
    # With many values one of them strays by luck sooner.
    assert not compare.by_chance(0.1, 0.2, 130) and compare.by_chance(0.1, 0.2, 130, 3)
    assert "more runs" in compare.verdict({"may_be_chance": ["x"]}, 20)


def test_run_compares_with_the_original(lib_path, wf):  # noqa: F811
    a = _agent(lib_path)
    done = a.edit(wf, [{"op": "set_part", "node": "Main", "row": "Hair",
                        "path": "options/red hair/weight", "value": 9}])
    res = a.run(done["written"], runs=200, show=["hair", "mood"], against="original")
    assert res["runs"] == 200 and res["compared_with"] == wf
    assert [c.split(":")[0] for c in res["changed"]] == ["$hair"] and res["same"] == ["$mood"]
    assert "different prompt" in res["verdict"] and "text" not in res
    assert res["examples"][0]["was"] != res["examples"][0]["now"]
    # A file against itself never differs: both sides use the same seeds.
    same = a.run(wf, runs=20, against=wf)
    assert same["verdict"] == "No difference over 20 runs." and not same["examples"]
    with pytest.raises(ToolProblem, match="original"):
        a.run(wf, against="original")


def test_comparing_leaves_out_what_the_earlier_file_lacks(lib_path, wf):  # noqa: F811
    a = _agent(lib_path)
    done = a.edit(wf, [
        {"op": "add_node", "type": "WP_Toggles", "title": "Sky"},
        {"op": "add_row", "node": "Sky", "fields": {"name": "Rain"}}])
    res = a.run(done["written"], runs=2, set_inputs={"Sky.rain": True}, against="original")
    assert res["not_in_the_earlier_file"] == ["Sky.rain"] and res["set"]


def test_a_long_run_stops_and_says_so(lib_path, wf, monkeypatch):  # noqa: F811
    from wp_agent import tools

    monkeypatch.setattr(tools, "MAX_SECONDS", 0.0)
    res = _agent(lib_path).run(wf, runs=50, against=wf)
    assert res["runs"] == 1 and "Stopped" in res["stopped"]


def test_an_example_shows_the_frame_that_differs():
    same, old, new = ("a", "n"), ("b", "n"), ("c", "n")
    assert compare.example([same, old], [same, new]) == {"prompt": 2, "was": "b", "now": "c"}
    assert compare.example([same], [("a", "m")]) == {"was": "n", "now": "m", "negative": True}
    assert compare.example([same, old], [same])["now"] == "(none)"


# ── undo ─────────────────────────────────────────────────────────────────


def _names(path: str) -> list[str]:
    return [m["meta"]["name"] for m in _body(_read(path))["modules"]]


def test_undo_and_redo_go_step_by_step(lib_path, wf):  # noqa: F811
    a = _agent(lib_path)
    original = Path(wf).read_bytes()
    one = a.edit(wf, [{"op": "remove_module", "node": "Main", "row": "Hair"}], force=True)
    copy_ = one["written"]
    after_one = Path(copy_).read_bytes()
    a.edit(copy_, [{"op": "set_title", "node": "Main", "title": "Two"}])
    a.edit(copy_, [{"op": "set_title", "node": "Two", "title": "Three"}])
    listed = a.undo(copy_, "list")
    assert len(listed["undo"]) == 3 and "'Three'" in listed["undo"][0]
    back = a.undo(copy_, steps=2)
    assert back["left_to_undo"] == 1 and back["left_to_redo"] == 2
    assert Path(copy_).read_bytes() == after_one
    a.undo(copy_)
    assert Path(copy_).read_bytes() == original  # the first step: the file it began from
    with pytest.raises(ToolProblem, match="Nothing to undo"):
        a.undo(copy_)
    a.undo(copy_, "redo", steps=3)
    assert edit_mod.find_node(_read(copy_), "Three")
    a.undo(copy_)
    a.edit(copy_, [{"op": "set_title", "node": "Two", "title": "Other"}])
    with pytest.raises(ToolProblem, match="Nothing to redo"):
        a.undo(copy_, "redo")
    assert Path(wf).read_bytes() == original
    # ComfyUI lists **/*.json and skips dot folders.
    assert [p.suffix for p in (Path(copy_).parent / FOLDER).iterdir()] == [".gz"]*2


def test_undo_keeps_what_the_user_saved_in_between(lib_path, wf):  # noqa: F811
    a = _agent(lib_path)
    made = a.edit(wf, [{"op": "set_title", "node": "Main", "title": "One"}])["written"]
    theirs = _read(made)
    edit_mod.find_node(theirs, "One")["title"] = "Mine"
    Path(made).write_text(json.dumps(theirs))
    with pytest.raises(ToolProblem, match="saved by something else"):
        a.undo(made)
    a.undo(made, force=True)
    a.undo(made, "redo")
    assert edit_mod.find_node(_read(made), "Mine")


def test_undo_points_to_the_edited_copy_and_keeps_to_the_roots(lib_path, wf, tmp_path):  # noqa: F811
    a = _agent(lib_path)
    a.edit(wf, [{"op": "set_title", "node": "Main", "title": "One"}])
    Path(wf).with_name(FOLDER).joinpath("scene.json.steps.gz").unlink()
    with pytest.raises(ToolProblem, match=r"scene\.edited\.json"):
        a.undo(wf)
    other = tmp_path / "other"
    other.mkdir()
    with pytest.raises(ToolProblem, match="outside"):
        _agent(lib_path, roots=(os.fspath(other),)).undo(wf)


def test_steps_are_capped_and_a_broken_store_starts_over(tmp_path):
    f = tmp_path / "a.edited.json"
    for i in range(MAX_STEPS + 5):
        assert Steps(f).write(str(i), [f"edit {i}"], "start")
    kept = Steps(f)
    assert len(kept.undo) == MAX_STEPS and kept.undo[-1]["text"] == str(MAX_STEPS + 3)
    kept.store.write_bytes(b"not gzip")
    assert Steps(f).undo == []


def test_editing_the_original_again_does_not_drop_the_first_edits(lib_path, wf):  # noqa: F811
    a = _agent(lib_path)
    first = a.edit(wf, [{"op": "set_title", "node": "Main", "title": "First"}])["written"]
    again = [{"op": "set_title", "node": "Out", "title": "Second"}]
    with pytest.raises(ToolProblem, match="earlier edits"):
        a.edit(wf, again)
    assert edit_mod.find_node(_read(first), "First")
    a.edit(wf, again, replace=True)
    assert edit_mod.find_node(_read(first), "Main")
    a.undo(first)
    assert edit_mod.find_node(_read(first), "First")


# ── an op's own fields ───────────────────────────────────────────────────


def test_an_op_refuses_fields_it_does_not_read(lib_path, wf):  # noqa: F811
    a = _agent(lib_path)

    def hair(**op: Any) -> bool:
        res = a.edit(wf, [{"op": "set_enabled", "node": "Main", "row": "Hair", **op}],
                     replace=True, force=True)
        return _body(_read(res["written"]))["modules"][0]["enabled"]

    assert hair(enabled="false") is False and hair(enabled=True) is True
    for bad, says in (
        ({"op": "set_enabled", "node": "Main", "row": "Hair", "enable": False}, "mean enabled"),
        ({"op": "set_enabled", "node": "Main", "row": "Hair"}, "needs enabled"),
        ({"op": "set_enabled", "node": "Main", "row": "Hair", "enabled": "maybe"}, "true or false"),
        ({"op": "set_title", "node": "Main", "title": "X", "colour": "red"}, "no field 'colour'"),
        ({"op": "move_module", "node": "Main", "row": "Hair", "to": "end"}, "no field 'to'"),
        ({"op": "move_module", "node": "Main", "row": "Hair", "position": "middle"}, "start"),
    ):
        with pytest.raises(ToolProblem, match=says):
            a.edit(wf, [bad], replace=True)


def test_every_op_lists_its_fields():
    assert set(edit_mod.FIELDS) == set(edit_mod.OPS) == set(edit_mod._handlers())


# ── library changes ──────────────────────────────────────────────────────


def test_a_change_is_shown_first_then_saved(rw, lib_path, ids):  # noqa: F811
    before = _module(rw, ids["weather"])
    shown = rw.library_write("edit_module", item_id=ids["weather"], edits=[
        {"path": "options/rain/weight", "value": 5},
        {"path": "options", "add": {"value": "fog", "weight": 1, "sub_categories": ["wet"]}}])
    assert shown["changes"] == [
        "options/rain/weight: 1 → 5",
        'added to options: {"value": "fog", "weight": 1, "sub_categories": ["wet"]}']
    assert "Feel" in shown["bundles"] and "Nothing is saved" in shown["preview"]
    assert _module(rw, ids["weather"]) == before
    res = rw.library_write("save", token=shown["token"])
    now = _module(rw, ids["weather"])
    assert res["saved"]["bundles_updated"] == 1 and now["name"] == "Weather"
    assert [o["value"] for o in now["payload"]["options"]] == ["rain", "sun", "fog"]
    # The version before is in the editor's Version history.
    assert now["payload"]["history"][-1]["payload"] == before["payload"]
    assert set(now["payload"]["history"][-1]) == {
        "saved_at", "name", "description", "category_id", "tags", "payload"}
    with pytest.raises(ToolProblem, match="No preview"):
        rw.library_write("save", token=shown["token"])
    from engine.db.backups import list_backups

    (backup,) = list_backups(lib_path)
    assert backup["reason"] == "agent" and backup["name"] in res["backup"]


def test_a_whole_payload_keeps_option_ids_name_and_history(rw, ids):  # noqa: F811
    first = rw.library_write("edit_module", item_id=ids["weather"],
                             edits=[{"path": "options/sun/weight", "value": 2}])
    rw.library_write("save", token=first["token"])
    shown = rw.library_write("update_module", item_id=ids["weather"], payload={
        "var_binding": "weather", "sub_categories": ["wet", "dry"], "options": [
            {"value": "sun", "weight": 2, "sub_categories": ["dry"]},
            {"value": "rain", "weight": 3, "sub_categories": ["wet"]}]})
    assert shown["changes"] == ["options/rain/weight: 1 → 3", "new order in options"]
    rw.library_write("save", token=shown["token"])
    now = _module(rw, ids["weather"])
    assert now["name"] == "Weather" and len(now["payload"]["history"]) == 2
    assert [o["id"] for o in now["payload"]["options"]] == ["w2", "w1"]
    nothing = rw.library_write("update_module", item_id=ids["weather"], payload=copy.deepcopy(
        {k: v for k, v in now["payload"].items() if k != "history"}))
    assert "token" not in nothing and "changes nothing" in nothing["summary"]


def test_a_preview_says_what_stops_fitting(rw, ids):  # noqa: F811
    gone = rw.library_write("edit_module", item_id=ids["mood"], edits=[
        {"path": "var_binding", "value": "feeling"},
        {"path": "sub_categories/bold", "remove": True},
        {"path": "options/furious/sub_categories", "value": ["soft"]}])
    text = " ".join(gone["watch"])
    assert "no longer writes $mood" in text and "Scene" in text
    assert "Mood → Weather has rules for the tag(s) bold" in text
    cell = rw.library_write("edit_module", item_id=ids["rule"], edits=[
        {"source": "bold", "target": "wet", "mode": "only"}])
    assert any("matrix/bold/wet" in c for c in cell["changes"])
    rw.library_write("save", token=cell["token"])
    back = rw.library_write("edit_module", item_id=ids["rule"], edits=[
        {"source": "bold", "target": "wet", "mode": None}])
    assert "no longer has an 'only'" in back["watch"][0]


def test_a_stale_preview_is_refused(rw, ids):  # noqa: F811
    edit = [{"path": "options/rain/weight", "value": 5}]
    a = rw.library_write("edit_module", item_id=ids["weather"], edits=edit)
    b = rw.library_write("edit_module", item_id=ids["weather"], name="Skies", edits=edit)
    rw.library_write("save", token=b["token"])
    assert _module(rw, ids["weather"])["name"] == "Skies"
    with pytest.raises(ToolProblem, match="since the preview"):
        rw.library_write("save", token=a["token"])


@pytest.mark.parametrize(("kw", "says"), [
    ({"edits": [{"path": "options/snow/weight", "value": 2}]}, "No 'snow'"),
    ({"edits": [{"path": "options/rain/weight", "valeu": 2}]}, "no field 'valeu'"),
    ({"edits": [{"path": "name", "value": "X"}]}, "name="),
    ({"edits": [{"source": "wet", "target": "dry", "mode": "only"}]}, "only a constraint"),
    ({"edits": [{"path": "options/rain/weight", "value": "lots"}]}, "weight"),
    ({}, "needs edits"),
    ({"name": "a#b"}, "must not contain"),
])
def test_bad_library_edits_say_why(rw, ids, kw, says):  # noqa: F811
    with pytest.raises(ToolProblem, match=says):
        rw.library_write("edit_module", item_id=ids["weather"], **kw)


def test_a_bundle_keeps_its_own_settings(rw, lib_path, ids):  # noqa: F811
    from engine.db.connection import get_connection
    from engine.db.repositories import BundleRepository

    conn = get_connection(lib_path)
    repo = BundleRepository(conn)
    kids = repo.get(ids["feel"])["children"]
    kids[0]["instance"] = {"seed_scope": "hold"}
    repo.update(ids["feel"], children=kids, description="a feeling")
    shown = rw.library_write("update_bundle", item_id=ids["feel"],
                             children=[ids["hair"], ids["mood"], ids["weather"]])
    assert shown["changes"] == ["removed Mood → Weather", "added Hair as number 1"]
    rw.library_write("save", token=shown["token"])
    row = repo.get(ids["feel"])
    assert [c["meta"]["name"] for c in row["children"]] == ["Hair", "Mood", "Weather"]
    assert row["children"][1]["instance"] == {"seed_scope": "hold"}
    assert (row["name"], row["description"]) == ("Feel", "a feeling")
    flat = rw.library_write("create_bundle", "Flat", children=[ids["hair"]])
    # Feel is inside Look, so it may not hold a bundle.
    with pytest.raises(ToolProblem, match="inside Look"):
        rw.library_write("update_bundle", item_id=ids["feel"], children=[flat["id"]])
    conn.close()


def test_renaming_a_wildcard_carries_its_refs_along(rw, ids):  # noqa: F811
    made = rw.library_write("create_module", "Sky", "wildcard", {
        "var_binding": "sky", "options": [{"value": "a sky with @{Weather}"}]})
    assert _module(rw, made["id"])["payload"]["options"][0]["value"] \
        == f"a sky with @{{{ids['weather']}#Weather}}"
    shown = rw.library_write("update_module", "Climate", item_id=ids["weather"])
    rw.library_write("save", token=shown["token"])
    assert "#Climate" in _module(rw, made["id"])["payload"]["options"][0]["value"]
    with pytest.raises(ToolProblem, match="no wildcard 'Nope'"):
        rw.library_write("create_module", "Bad", "constraint", {
            "source_wildcard_id": "Nope", "target_wildcard_id": "Sky", "exceptions": [],
            "matrix": {}})


def test_agent_backups_are_few_and_follow_the_switch(lib_path, rw, monkeypatch):  # noqa: F811
    from engine import prefs
    from engine.db import backups

    for _ in range(5):
        assert backups.backup_before_agent(lib_path, fresh=True)
    left = [b["name"] for b in backups.list_backups(lib_path)]
    assert len(left) == backups.AGENT_KEEP
    again = backups.backup_before_agent(lib_path)
    assert again is not None and again["name"] == left[0]
    monkeypatch.setattr(prefs, "backups", lambda: {"enabled": False, "keep": 1, "daily": False})
    assert backups.backup_before_agent(lib_path) is None


def test_keep_ids_matches_by_text():
    old = {"options": [{"id": "a", "value": "x"}, {"id": "b", "value": "y"}]}
    new = {"options": ["y", {"value": "x", "weight": 2}, {"value": "z"}]}
    changes.keep_ids(old, new, "options")
    assert new["options"] == [{"id": "b", "value": "y"}, {"value": "x", "weight": 2, "id": "a"},
                              {"value": "z"}]


def test_history_keeps_the_managers_limits():
    row = {"name": "A", "description": "", "category_id": None, "tags": [],
           "payload": {"options": [], "history": [
               {"saved_at": str(i), "name": "A", "payload": {}} for i in range(12)]}}
    out = library_edit.with_history(row, {"options": []})["history"]
    assert len(out) == library_edit.HISTORY_MAX and out[-1]["payload"] == {"options": []}
    for e in row["payload"]["history"]:
        e["payload"] = {"x": "y" * library_edit.HISTORY_SIZE}
    assert len(library_edit.with_history(row, {})["history"]) == library_edit.HISTORY_MIN


# ── testing what isn't saved ─────────────────────────────────────────────


SEASON = {"kind": "wildcard", "name": "Season", "payload": {
    "var_binding": "season", "sub_categories": ["warm", "cold"], "options": [
        {"value": "summer", "sub_categories": ["warm"]},
        {"value": "winter", "sub_categories": ["cold"]}]}}


def test_new_modules_run_before_they_are_saved(lib_path, ids):  # noqa: F811
    a = _agent(lib_path)
    before = Path(lib_path).read_bytes()
    rule = {"kind": "constraint", "name": "Season → Weather", "payload": {
        "source_wildcard_id": "Season", "target_wildcard_id": "Weather", "exceptions": [],
        "matrix": {"cold": {"dry": {"mode": "exclude", "factor": 0}}}}}
    line = {"kind": "combine", "name": "Line", "payload": {
        "template": "$season $weather", "output_var": "line", "input_vars": ["season", "weather"]}}
    res = a.test([SEASON, rule, ids["weather"], line], seeds=60, show=["line"])
    assert set(res["variables"]["line"]["top"]) == {"summer rain", "summer sun", "winter rain"}
    assert res["not_saved"][0] == "new wildcard Season" and "verdict" not in res
    # A rule may stand above the wildcard it names, and a ref may use a name.
    ref = {"kind": "wildcard", "name": "Scene text", "payload": {
        "var_binding": "text", "options": [{"value": "in @{Season}"}]}}
    res = a.test([ref, SEASON], seeds=30, show=["text"])
    assert set(res["variables"]["text"]["top"]) == {"in summer", "in winter"}
    assert Path(lib_path).read_bytes() == before
    with pytest.raises(ToolProblem, match="engine refuses|needs"):
        a.test([{"kind": "combine", "payload": {"template": 3}}])
    with pytest.raises(ToolProblem, match="no field 'nmae'"):
        a.test([{**SEASON, "nmae": "x"}])


def test_new_modules_run_without_a_library(tmp_path):
    a = Agent(library_path=os.fspath(tmp_path / "none.db"))
    assert a.test([SEASON], seeds=20)["variables"]["season"]["distinct"] == 2
    with pytest.raises(ToolProblem, match="No WP library"):
        a.test([SEASON, "aaaaaaaa"])
    with pytest.raises(ToolProblem, match="nothing to compare"):
        a.test([SEASON], against="library")


def test_a_changed_module_is_compared_with_the_saved_one(rw, ids):  # noqa: F811
    heavy = [{"path": "options/rain/weight", "value": 9}]
    res = rw.test([{"module": ids["weather"], "edits": heavy}, ids["hair"]], seeds=300)
    assert res["changed"][0].startswith("$weather: ") and "$hair" in res["same"]
    assert "1 variable changed" in res["verdict"] and "variables" not in res
    shown = rw.library_write("edit_module", item_id=ids["weather"], edits=heavy)
    # Through the bundle too: saving would carry the change into it.
    res = rw.test([{"bundle": ids["feel"]}], seeds=300, show=["weather"], preview=shown["token"])
    assert res["changed"] and "as previewed" in res["not_saved"][0]
    assert _module(rw, ids["weather"])["payload"]["options"][0]["weight"] == 1
    other = rw.test([ids["weather"]], seeds=50, against=[ids["weather"]])
    assert other["verdict"] == "No difference over 50 runs."
    with pytest.raises(ToolProblem, match="No preview"):
        rw.test([ids["weather"]], preview="nope")
    with pytest.raises(ToolProblem, match="against is"):
        rw.test([ids["weather"]], against="before")


# ── the skill's copies ───────────────────────────────────────────────────


def test_an_old_skill_is_noticed_and_updated(home, lib_path, capsys):  # noqa: F811
    a = _agent(lib_path)
    assert skill.notice() == "" and "skill" not in a.guide()
    main(["skill", "--to", os.fspath(home / "elsewhere")])
    for folder in (".claude/skills", ".config/opencode/skills"):
        skill.install(os.fspath(home / folder))
    assert len(skill.installed()) == 6 and not skill.outdated()  # two skills in each
    for p in skill.installed():
        p.write_text("old words", encoding="utf-8")
    told = a.guide()["skill"]
    assert "not the ones of this version" in told and "skill --update" in told
    assert "skill" not in a.guide("order")
    main(["skill", "--update"])
    assert capsys.readouterr().out.count("updated ") == 6 and not skill.outdated()
    assert all(p.with_name("SKILL.md.bak").read_text() == "old words" for p in skill.installed())
    # Line ends don't make a copy old.
    p = skill.installed()[0]
    p.write_bytes(p.read_text(encoding="utf-8").replace("\n", "\r\n").encode("utf-8"))
    assert not skill.outdated()
    main(["skill", "--update"])
    assert "up to date" in capsys.readouterr().out


def test_an_older_install_gets_the_second_skill(home):  # noqa: F811
    folder = home / ".claude" / "skills"
    skill.install(os.fspath(folder))
    second = folder / skill.PACKS / "SKILL.md"
    second.unlink()
    second.parent.rmdir()
    assert skill.outdated() == [second] and skill.PACKS in skill.notice()
    assert skill.update() == [second] and second.is_file() and not skill.outdated()


def test_the_skills_name_only_what_is_there():
    import re

    from wp_agent.edit import OPS
    from wp_agent.guide import CARDS, _docs

    for name, source in skill.SOURCES.items():
        text = source.read_text(encoding="utf-8")
        head = text.split("---")[1]
        assert f"name: {name}\n" in head and len(head) < 1100
        assert len(text.splitlines()) < 300
        for topic in re.findall(r"topic=(\w+)", text):
            assert topic in CARDS, topic
        for page in re.findall(r"page=([\w-]+)", text):
            assert page in _docs(), page
        for op in re.findall(r'"op": "(\w+)"', text):
            assert op in OPS, op


def test_a_rule_added_with_its_wildcards_names_them(lib_path, wf):  # noqa: F811
    rule = {"source_wildcard_id": "Season", "target_wildcard_id": "Weather", "exceptions": [],
            "matrix": {"cold": {"dry": {"mode": "exclude", "factor": 0}}}}
    res = _agent(lib_path).edit(wf, [
        {"op": "add_module", "node": "Main", "position": "start", **SEASON},
        {"op": "add_module", "node": "Main", "kind": "constraint", "name": "Season rule",
         "payload": rule, "after": "Season"}])
    rows = {m["meta"]["name"]: m for m in _body(_read(res["written"]))["modules"]}
    ends = rows["Season rule"]["payload"]
    assert ends["source_wildcard_id"] == rows["Season"]["id"]
    assert ends["target_wildcard_id"] == rows["Weather"]["id"]

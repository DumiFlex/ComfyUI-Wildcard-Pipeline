"""engine/ai/compare.py — one prompt before and after proposed changes."""
from __future__ import annotations

import copy

import pytest

from engine.ai import compare as c


def _wild(iid, name, var, *values):
    return {"id": iid, "type": "wildcard", "name": name, "tags": [], "payload": {
        "var_binding": var, "sub_categories": [], "options": [
            {"id": f"{var}{i}", "value": v, "weight": 1, "sub_categories": []}
            for i, v in enumerate(values)]}}


WEATHER = _wild("aaaa0001", "Weather", "weather", "rain", "fog")
OUTFIT = _wild("aaaa0002", "Outfit", "outfit", "coat")
LOOK = {"id": "aaaa0003", "type": "combine", "name": "Look", "tags": [], "payload": {
    "template": "$outfit in $weather", "output_var": "look", "input_vars": ["outfit", "weather"]}}
PORTRAIT = {"id": "cccc0001", "name": "Portrait", "template_string": "a mage, $look",
            "negative_template": ""}


def _change(row, **payload):
    return {"kind": "module", "id": row["id"], "type": row["type"],
            "body": {"payload": {**copy.deepcopy(row["payload"]), **payload}}}


def _run(changes, templates=(PORTRAIT,), modules=(WEATHER, OUTFIT, LOOK), **kw):
    return c.compare(list(modules), [], list(templates), c.clean_changes(changes), **kw)


def _snow():
    return _change(WEATHER, options=[{"id": "s", "value": "snow", "weight": 1,
                                      "sub_categories": []}])


def test_reads_through_the_template_that_prints_the_change():
    out = _run([_snow()])
    assert out["template"] == "Portrait" and not out["same"]
    assert out["now"]["prompt"] in ("a mage, coat in rain", "a mage, coat in fog")
    assert out["with"]["prompt"] == "a mage, coat in snow"
    assert set(out["items"]) == {"Weather", "Outfit", "Look"}


def test_the_library_rows_are_left_alone():
    before = copy.deepcopy([WEATHER, OUTFIT, LOOK, PORTRAIT])
    _run([_snow()])
    assert [WEATHER, OUTFIT, LOOK, PORTRAIT] == before


def test_moves_to_a_seed_that_shows_the_change():
    # One of many options added: most seeds keep their pick or not, but the
    # one returned has to differ, and the search can start further on.
    opts = [*WEATHER["payload"]["options"], {"id": "x", "value": "sleet", "weight": 1,
                                             "sub_categories": []}]
    out = _run([_change(WEATHER, options=opts)])
    again = _run([_change(WEATHER, options=opts)], start=out["seed"] + 1)
    assert out["now"] != out["with"] and again["now"] != again["with"]
    assert again["seed"] > out["seed"]


def test_an_unsaved_draft_is_the_before():
    draft = {**WEATHER["payload"], "options": [{"id": "h", "value": "hail", "weight": 1,
                                                "sub_categories": []}]}
    out = _run([{**_snow(), "was": {"payload": draft}}])
    assert out["now"]["prompt"] == "a mage, coat in hail"


def test_says_when_no_seed_shows_it():
    out = _run([{"kind": "module", "id": WEATHER["id"], "type": "wildcard",
                 "body": {"name": "The weather", "description": "x"}}])
    assert out["same"] and out["tried"] == c.TRIES and out["now"] == out["with"]


def test_prefers_a_seed_where_the_change_looked_at_shows():
    opts = [*WEATHER["payload"]["options"], *({"id": f"x{i}", "value": v, "weight": 1,
                                               "sub_categories": []}
                                              for i, v in enumerate(["sleet", "haze", "hail"]))]
    light = {"kind": "module", "id": "aaaa0030", "type": "derivation", "body": {
        "name": "Light", "payload": {"rules": [{"id": "r", "branches": [{
            "condition": {"var": "weather", "op": "equals", "value": "sleet"},
            "action": {"target_var": "light", "mode": "replace", "value": "dim light"}}]}]}}}
    tpl = {**PORTRAIT, "template_string": "$weather $light"}
    for start in (1, 30):
        out = _run([_change(WEATHER, options=opts), light], templates=(tpl,), start=start,
                   focus="aaaa0030")
        assert out["with"]["prompt"] == "sleet dim light"


def test_a_new_item_has_no_before():
    new = _wild("aaaa0009", "Mood", "mood", "calm")
    out = _run([{"kind": "module", "id": new["id"], "type": "wildcard",
                 "body": {"name": "Mood", "payload": new["payload"]}}])
    assert out["now"] is None and out["with"]["prompt"] == "calm" and out["template"] == ""


def test_a_constraint_runs_with_its_source_and_target():
    rule = {"id": "aaaa0010", "type": "constraint", "body": {"name": "R", "payload": {
        "source_wildcard_id": WEATHER["id"], "target_wildcard_id": OUTFIT["id"], "matrix": {},
        "exceptions": [{"source": "rain", "target": "swimsuit", "mode": "exclude",
                        "factor": 0}]}}, "kind": "module"}
    outfit = _wild(OUTFIT["id"], "Outfit", "outfit", "coat", "swimsuit")
    for start in (1, 20, 40):
        out = _run([rule], modules=(WEATHER, outfit), templates=(), start=start)
        assert out["now"]["prompt"] == "rain, swimsuit" and out["with"]["prompt"] == "rain, coat"


def test_a_wildcard_only_nested_in_another_shows_through_it():
    paint = _wild("aaaa0020", "Paint", "paint", "red")
    car = _wild("aaaa0021", "Car", "car", "@{aaaa0020} car")
    out = _run([_change(paint, options=[{"id": "b", "value": "blue", "weight": 1,
                                         "sub_categories": []}])],
               modules=(paint, car), templates=())
    assert "red car" in out["now"]["prompt"] and "blue car" in out["with"]["prompt"]


def test_a_template_change_and_a_new_template():
    edit = {"kind": "template", "id": PORTRAIT["id"], "body": {"template_string": "$weather only"}}
    out = _run([edit])
    assert out["with"]["prompt"].endswith(" only") and out["now"]["prompt"].startswith("a mage")
    new = {"kind": "template", "id": "cccc0002", 
           "body": {"name": "N", "template_string": "$outfit"}}
    out = _run([new])
    assert out["now"] is None and out["with"]["prompt"] == "coat"


@pytest.mark.parametrize("raw", [
    None, [], ["x"], [{"kind": "file", "id": "aaaa0001", "body": {}}],
    [{"kind": "module", "id": "../x", "body": {}}],
    [{"kind": "module", "id": "aaaa0001", "body": {"payload": []}}],
    [{"kind": "bundle", "id": "aaaa0001", "body": {"children": {}}}],
])
def test_bad_requests_are_refused(raw):
    with pytest.raises(c.CompareError):
        c.clean_changes(raw)


def test_nothing_that_prints():
    with pytest.raises(c.CompareError):
        _run([{"kind": "template", "id": "cccc0009", "body": {"template_string": "plain words"}}],
             modules=(), templates=())

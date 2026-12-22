"""engine/ai/version — a version of a whole bundle: texts, rules, test, save."""
from __future__ import annotations

import copy
import json

import pytest

from engine.ai import version as v
from engine.ai.version import ask
from engine.ai.version.tree import Slot
from engine.modules._keys import encode_key
from engine.modules.snapshot import payload_hash


def _wild(iid, name, var, *values, **extra):
    return {"id": iid, "type": "wildcard", "name": name, "description": "", "tags": ["x"],
            "payload": {"var_binding": var, "sub_categories": [], "options": [
                {"id": f"{var}{i}", "value": t, "weight": 1, "sub_categories": []}
                for i, t in enumerate(values)]}, **extra}


def _if(var, op, value, target, then, rid="r1", other=None):
    rule = {"id": rid, "branches": [{
        "condition": {"var": var, "op": op, "value": value},
        "action": {"target_var": target, "mode": "replace", "value": then}}]}
    if other:
        rule["else"] = {"action": {"target_var": target, "mode": "replace", "value": other}}
    return rule


COLOR = _wild("aaaa0009", "Color", "color", "red", "blue")
OUTFIT = _wild("aaaa0001", "Outfit", "outfit", "leather jacket", "long leather coat",
               "@{aaaa0009} dress", "raincoat")
WEATHER = _wild("aaaa0002", "Weather", "weather", "rain", "sun", "fog")
RULE = {"id": "aaaa0003", "type": "constraint", "name": "Outfit to weather", "tags": [],
        "payload": {"source_wildcard_id": "aaaa0001", "target_wildcard_id": "aaaa0002",
                    "matrix": {}, "exceptions": [
                        {"source_value": "raincoat", "target_value": "sun", "mode": "exclude",
                         "factor": 0}]}}
LIGHT = {"id": "aaaa0004", "type": "derivation", "name": "Light", "tags": [], "payload": {
    "rules": [_if("weather", "equals", "sun", "light", "golden hour", other="soft light"),
              _if("outfit", "contains", "leather", "shine", "glossy", rid="r2",
                  other="matte")]}}
LOOK = {"id": "aaaa0005", "type": "combine", "name": "Look", "tags": [], "payload": {
    "template": "wearing $outfit", "output_var": "look", "input_vars": ["outfit"]}}
STYLE = {"id": "aaaa0006", "type": "fixed_values", "name": "Style", "tags": [], "payload": {
    "values": [{"id": "v1", "name": "style", "value": "1girl, solo", "negative": "blurry"}]}}
MODULES = [COLOR, OUTFIT, WEATHER, RULE, LIGHT, LOOK, STYLE]
TEMPLATE = {"id": "cccc0001", "name": "Portrait", "tags": [],
            "template_string": "$style, $look, $weather, $light, $shine", "negative_template": ""}


def _child(row, **instance):
    p = copy.deepcopy(row["payload"])
    return {"id": row["id"], "type": row["type"], "enabled": True, "collapsed": False,
            "meta": {"name": row["name"], "library_name": row["name"]}, "payload": p,
            "payload_hash": payload_hash(p), "instance": instance, "entries": []}


def _bundle(*children, iid="bbbb0001", name="Street"):
    return {"id": iid, "name": name, "description": "", "tags": ["street"], "color": None,
            "children": list(children)}


def _all(**uses):
    """The bundle's children; ``uses`` are the instances by item name."""
    return [_child(m, **uses.get(m["name"].split()[0].lower(), {}))
            for m in (OUTFIT, RULE, WEATHER, LIGHT, LOOK, STYLE)]


def _tree(bundle=None, bundles=(), modules=MODULES, templates=(TEMPLATE,)):
    b = bundle or _bundle(*_all())
    return v.read_tree(b, list(modules), [b, *bundles], list(templates))


def _write(tree, **by_slot):
    """Texts by "part name:old text"."""
    texts: dict[str, dict[str, str]] = {}
    want = dict(by_slot.pop("texts", {}))
    for p in tree.parts.values():
        for s in p.slots:
            if s.was in want:
                texts.setdefault(p.key, {})[s.key] = want[s.was]
    return v.apply_texts(tree, texts)


WINTER = {"leather jacket": "padded suede parka", "long leather coat": "long suede overcoat",
          "raincoat": "snow suit", "rain": "snowfall", "sun": "pale winter light"}


# ── reading a bundle ──


def test_a_tree_holds_the_children_the_wildcards_they_point_at_and_the_template():
    tree = _tree()
    assert list(tree.parts) == ["aaaa0001", "aaaa0003", "aaaa0002", "aaaa0004", "aaaa0005",
                                "aaaa0006", "aaaa0009", "t:cccc0001"]
    assert tree.parts["aaaa0009"].nested
    assert [p.name for p in ask.plan_parts(tree)] == [
        "Outfit", "Weather", "Light", "Look", "Style", "Color"]  # rules and "$a, $b" hold no words


def test_sub_bundles_count_and_an_empty_bundle_is_refused():
    sub = _bundle(_child(WEATHER), iid="bbbb0002", name="Place")
    tree = _tree(_bundle(_child(OUTFIT), {"id": "bbbb0002", "type": "bundle", "name": "Place"}),
                 [sub])
    assert tree.parts["aaaa0002"].section == "Place"
    with pytest.raises(v.TreeError):
        _tree(_bundle())


def test_reading_and_writing_leave_the_library_alone():
    before = copy.deepcopy(MODULES)
    b = _bundle(*_all())
    was = copy.deepcopy(b)
    tree = _tree(b)
    _write(tree, texts=WINTER)
    v.sync_rules(tree)
    assert before == MODULES and b == was


# ── texts ──


def test_a_text_keeps_its_reads_and_refs_or_its_old_wording():
    tree = _tree()
    refused = _write(tree, texts={"@{aaaa0009} dress": "wool dress",
                                  "wearing $outfit": "dressed in $outfit and $hat",
                                  "fog": "  ", "sun": "{sun"})
    assert len(refused) == 4
    assert not any(p.payload_changed for p in tree.parts.values())
    assert _write(tree, texts={"@{aaaa0009} dress": "thick @{aaaa0009} wool dress",
                               "wearing $outfit": "dressed for the cold in $outfit",
                               "blurry": ""}) == []
    assert tree.parts["aaaa0005"].payload["template"] == "dressed for the cold in $outfit"
    assert "negative" not in tree.parts["aaaa0006"].payload["values"][0]


def test_an_answer_is_read_by_number_with_refs_by_name():
    tree = _tree()
    part, shown = tree.parts["aaaa0001"], ask.Shown(tree)
    slots = ask.chunk(part, 0)
    prompt = ask.item_prompt(tree, part, slots, request="winter", guide="", shown=shown)
    assert "3. @{Color} dress" in prompt and "aaaa0009" not in prompt
    texts, problems = ask.read_item({"texts": [
        {"id": "1", "text": "1. \"suede parka\""}, {"id": "2", "text": "Suede parka"},
        {"id": "3", "text": "@{Color} wool dress"}]}, slots, shown)
    assert texts == {"o:outfit0": "suede parka", "o:outfit2": "@{aaaa0009} wool dress"}
    assert "same as" in problems["o:outfit1"] and "wasn't answered" in problems["o:outfit3"]
    again = ask.again_note(slots, problems, shown)
    assert "2. long leather coat" in again and "4. raincoat" in again and "1. " not in again


def test_a_long_wildcard_is_written_in_parts():
    big = _wild("aaaa0001", "Outfit", "outfit", *(f"coat {i}" for i in range(65)))
    tree = _tree(_bundle(_child(big)), modules=[big])
    part = tree.parts["aaaa0001"]
    assert ask.chunks(part) == 3 and len(ask.chunk(part, 2)) == 5


def test_a_plan_ticks_what_the_model_left_out_and_cleans_the_label():
    parts = ask.plan_parts(_tree())
    plan = ask.read_plan({"label": "Winter: {cold}", "guide": "g", "items": [
        {"id": "2", "change": False, "how": ""}]}, parts)
    assert plan["label"] == "Winter cold"
    assert [i["change"] for i in plan["items"]] == [True, False, True, True, True, True]
    assert ask.read_plan("junk", parts)["label"] == "New version"


# ── rules follow the wording ──


def test_exceptions_and_equals_tests_take_the_new_text():
    tree = _tree(_bundle(*_all(outfit={}, constraint={})))
    _write(tree, texts=WINTER)
    out = v.sync_rules(tree)
    exc = tree.parts["aaaa0003"].payload["exceptions"][0]
    assert (exc["source_value"], exc["target_value"]) == ("snow suit", "pale winter light")
    rules = tree.parts["aaaa0004"].payload["rules"]
    assert rules[0]["branches"][0]["condition"]["value"] == "pale winter light"
    assert out["warnings"] == []


def test_a_contains_test_moves_to_words_the_new_texts_share():
    tree = _tree()
    _write(tree, texts=WINTER)
    v.sync_rules(tree)
    cond = tree.parts["aaaa0004"].payload["rules"][1]["branches"][0]["condition"]
    assert cond == {"var": "outfit", "op": "contains", "value": "suede"}


def test_without_shared_words_a_test_becomes_one_per_option():
    tree = _tree()
    _write(tree, texts={"leather jacket": "padded parka", "long leather coat": "sheepskin"})
    out = v.sync_rules(tree)
    cond = tree.parts["aaaa0004"].payload["rules"][1]["branches"][0]["condition"]
    assert cond["match"] == "any"
    assert [c["value"] for c in cond["conditions"]] == ["padded parka", "sheepskin"]
    assert out["changes"][0]["after"] == 'contains "padded parka" or "sheepskin"'


def test_not_contains_and_matches_follow_too():
    d = copy.deepcopy(LIGHT)
    d["payload"]["rules"] = [
        _if("outfit", "not_contains", "leather", "shine", "matte", rid="r2"),
        _if("outfit", "matches", "^(long )?leather", "edge", "sharp", rid="r3")]
    tree = _tree(_bundle(_child(OUTFIT), _child(d)), modules=[COLOR, OUTFIT, d])
    _write(tree, texts={"leather jacket": "parka (padded)", "long leather coat": "sheepskin"})
    v.sync_rules(tree)
    rules = tree.parts["aaaa0004"].payload["rules"]
    assert rules[0]["branches"][0]["condition"]["match"] == "all"
    assert rules[1]["branches"][0]["condition"]["value"] == r"parka \(padded\)|sheepskin"


def test_a_test_that_still_holds_is_left_as_written():
    tree = _tree()
    _write(tree, texts={"leather jacket": "worn leather jacket", "rain": "snowfall"})
    assert v.sync_rules(tree) == {"changes": [], "warnings": []}
    assert not tree.parts["aaaa0004"].payload_changed


def test_a_test_through_a_combine_follows_the_piece_it_reads():
    d = copy.deepcopy(LIGHT)
    d["payload"]["rules"] = [_if("look", "contains", "leather", "shine", "glossy")]
    tree = _tree(_bundle(_child(OUTFIT), _child(LOOK), _child(d)), modules=[COLOR, OUTFIT, LOOK, d])
    _write(tree, texts=WINTER)
    v.sync_rules(tree)
    cond = tree.parts["aaaa0004"].payload["rules"][0]["branches"][0]["condition"]
    assert cond["value"] == "suede"


def test_a_test_no_wording_can_do_is_said():
    tree = _tree()
    # "sleet" was in no option: a new text now sets the test off.
    d = tree.parts["aaaa0004"].payload["rules"][0]["branches"][0]["condition"]
    d.update(op="contains", value="sleet")
    _write(tree, texts={"rain": "sleet"})
    out = v.sync_rules(tree)
    assert out["changes"] == [] and "Check it by hand" in out["warnings"][0]["text"]
    assert out["warnings"][0]["name"] == "Light"


def test_a_uses_own_settings_follow():
    key = encode_key(["raincoat", "sun"])
    kids = [_child(OUTFIT), _child(RULE, disabled_exception_keys=[key],
                                   exception_mode_overrides={key: "boost"},
                                   extra_exceptions=[{"source_value": "leather jacket",
                                                      "target_value": "rain", "mode": "boost",
                                                      "factor": 2}]),
            _child(WEATHER), _child(LIGHT, condition_value_overrides={"r1": {"0": "rain"}})]
    tree = _tree(_bundle(*kids))
    _write(tree, texts=WINTER)
    v.sync_rules(tree)
    inst = tree.parts["aaaa0003"].children[0]["instance"]
    new = encode_key(["snow suit", "pale winter light"])
    assert inst["disabled_exception_keys"] == [new]
    assert inst["exception_mode_overrides"] == {new: "boost"}
    assert inst["extra_exceptions"][0]["source_value"] == "padded suede parka"
    light = tree.parts["aaaa0004"].children[0]["instance"]
    assert light["condition_value_overrides"] == {"r1": {"0": "snowfall"}}


def test_an_option_picked_by_a_variables_text_takes_that_text():
    shoes = _wild("aaaa0007", "Umbrella", "umbrella", "Rain", "none")
    tree = _tree(_bundle(_child(WEATHER), _child(shoes, match_variable="weather")),
                 modules=[WEATHER, shoes])
    _write(tree, texts={"rain": "snowfall", "Rain": "snow gear"})
    v.sync_rules(tree)
    assert tree.parts["aaaa0007"].payload["options"][0]["value"] == "snowfall"


# ── the test ──


def _rows(tree_bundle, modules=MODULES):
    return list(modules), [tree_bundle], [TEMPLATE]


def test_the_same_seeds_do_the_same_once_the_rules_follow():
    b = _bundle(*_all())
    tree = _tree(b)
    _write(tree, texts={**WINTER, "red": "deep red"})
    v.sync_rules(tree)
    out = v.run_test(tree, *_rows(b))
    assert (out["runs"], out["same"], out["failed"], out["problems"]) == (60, 60, 0, [])


def test_a_ref_that_rolls_anew_beside_new_words_is_no_problem():
    b = _bundle(*_all())
    tree = _tree(b)
    _write(tree, texts={"@{aaaa0009} dress": "@{aaaa0009} knitted gown"})
    v.sync_rules(tree)
    out = v.run_test(tree, *_rows(b))
    assert out["anew"] > 0
    assert (out["runs"], out["same"], out["problems"]) == (60, 60, [])


def test_a_rule_left_behind_shows_in_the_test():
    b = _bundle(*_all())
    tree = _tree(b)
    _write(tree, texts=WINTER)  # no sync_rules
    out = v.run_test(tree, *_rows(b))
    assert out["same"] < 60
    assert {"Light", "Weather"} <= {p["name"] for p in out["problems"]}


def test_one_prompt_before_and_after():
    b = _bundle(*_all())
    tree = _tree(b)
    _write(tree, texts={"1girl, solo": "a woman on her own"})
    out = v.compare_prompt(tree, *_rows(b))
    assert out["template"] == "Portrait" and not out["same"]
    assert out["with"]["prompt"] == out["now"]["prompt"].replace("1girl, solo",
                                                                 "a woman on her own")


# ── saving ──


def _ops(tree, mode="copy", bundles=()):
    return v.save_ops(tree, mode=mode, label="Winter", name="Street (Winter)",
                      taken={m["id"] for m in MODULES} | {"bbbb0001", "cccc0001"},
                      templates=[TEMPLATE], bundles=list(bundles))


def test_a_copy_takes_what_changes_and_what_points_at_it():
    tree = _tree()
    _write(tree, texts={"red": "deep red"})
    ops = _ops(tree)
    # Color changed; Outfit points at it and the rule at Outfit. The rest is shared.
    assert [a["entity"]["name"] for a in ops["adds"]] == [
        "Outfit (Winter)", "Outfit to weather (Winter)", "Color (Winter)", "Street (Winter)"]
    by_name = {a["entity"]["name"]: a["entity"] for a in ops["adds"]}
    color, outfit = by_name["Color (Winter)"], by_name["Outfit (Winter)"]
    assert outfit["payload"]["options"][2]["value"] == f"@{{{color['id']}}} dress"
    rule = by_name["Outfit to weather (Winter)"]["payload"]
    assert (rule["source_wildcard_id"], rule["target_wildcard_id"]) == (outfit["id"], "aaaa0002")
    kids = by_name["Street (Winter)"]["children"]
    assert [k["id"] for k in kids][:3] == [
        outfit["id"], by_name["Outfit to weather (Winter)"]["id"], "aaaa0002"]
    assert kids[0]["payload"] == outfit["payload"]
    assert kids[0]["payload_hash"] == payload_hash(outfit["payload"])
    assert kids[0]["meta"] == {"name": "Outfit (Winter)", "library_name": "Outfit (Winter)"}
    assert ops["replaces"] == [] and "aaaa0009" not in json.dumps(ops["adds"])


def test_a_copy_takes_the_sub_bundles_that_change_only():
    a = _bundle(_child(WEATHER), iid="bbbb0002", name="Place")
    b = _bundle(_child(STYLE), iid="bbbb0003", name="Style")
    refs = [{"id": x["id"], "type": "bundle", "name": x["name"]} for x in (a, b)]
    tree = _tree(_bundle(*refs), [a, b])
    _write(tree, texts={"rain": "snowfall"})
    ops = _ops(tree)
    bundles = [x["entity"] for x in ops["adds"] if x["kind"] == "bundle"]
    assert [x["name"] for x in bundles] == ["Place (Winter)", "Street (Winter)"]
    assert [c["id"] for c in bundles[1]["children"]] == [bundles[0]["id"], "bbbb0003"]


def test_a_ref_that_carries_a_name_takes_the_copys():
    o = _wild("aaaa0001", "Outfit", "outfit", "@{aaaa0009#Color} dress")
    tree = _tree(_bundle(_child(o)), modules=[COLOR, o])
    _write(tree, texts={"red": "deep red"})
    ops = _ops(tree)
    names = {a["entity"]["name"]: a["entity"] for a in ops["adds"]}
    assert names["Outfit (Winter)"]["payload"]["options"][0]["value"] == \
        f"@{{{names['Color (Winter)']['id']}#Color (Winter)}} dress"


def test_changing_the_bundle_replaces_rows_and_says_what_is_in_the_way():
    tree = _tree()
    _write(tree, texts={"rain": "snowfall", "1girl, solo": "a woman"})
    other = _bundle(_child(WEATHER, enabled_options=["weather1"]), _child(LOOK), iid="bbbb0009")
    ops = _ops(tree, "replace", [tree.root, other])
    assert ops["adds"] == [] and [r["id"] for r in ops["replaces"]] == [
        "aaaa0002", "aaaa0006", "bbbb0001", "bbbb0009"]
    # The item changes in the other bundle too, used there as before.
    there = ops["replaces"][-1]["new_content"]["children"]
    assert there[0]["payload"]["options"][0]["value"] == "snowfall"
    assert there[0]["instance"] == {"enabled_options": ["weather1"]}
    assert there[1] == other["children"][1]
    assert ops["replaces"][0]["new_content"]["tags"] == ["x"]
    assert v.blocked_parts(tree) == []
    newer = copy.deepcopy(WEATHER)
    newer["payload"]["options"].pop()
    tree = _tree(modules=[COLOR, OUTFIT, newer, RULE, LIGHT, LOOK, STYLE])
    _write(tree, texts={"rain": "snowfall"})
    assert v.blocked_parts(tree) == ["Weather"]


def test_rules_outside_the_bundle_on_an_old_option_are_named():
    tree = _tree(_bundle(_child(OUTFIT), _child(WEATHER)))
    _write(tree, texts={"fog": "mist"})
    assert v.outside_rules(tree) == []
    tree = _tree(_bundle(_child(OUTFIT), _child(WEATHER)))
    _write(tree, texts={"sun": "pale light"})
    assert v.outside_rules(tree) == ["Outfit to weather"]


def test_a_text_that_no_longer_fits_its_place_is_asked_again():
    """A Flux version by Qwen 4 (22/12/2026) read "captured with framed in a
    cowboy shot", "no harsh sunlight" and "Avoid $negatives and do not …"."""
    tree = _tree()
    part, shown = tree.parts["aaaa0001"], ask.Shown(tree)
    slots, around = ask.chunk(part, 0), ask.places(tree, part)
    assert around == [("wearing $outfit", True)]
    assert 'Where it goes: "wearing $outfit"' in ask.item_prompt(
        tree, part, slots, request="flux", guide="", shown=shown)
    texts, problems = ask.read_item({"texts": [
        {"id": "1", "text": "dressed in a leather jacket"}, {"id": "2", "text": "no long coat"},
        {"id": "3", "text": "flowing @{Color} dress"},
        {"id": "4", "text": "a yellow raincoat"}]}, slots, shown, around)
    assert list(texts) == ["o:outfit2", "o:outfit3"]
    assert "can't start with \"dressed\"" in problems["o:outfit0"]
    assert "opposite" in problems["o:outfit1"]
    style = tree.parts["aaaa0006"]
    slots = ask.chunk(style, 0)
    assert ask.places(tree, style) == [("$style, $look, $weather, $light, $shine", False)]
    texts, problems = ask.read_item({"texts": [
        {"id": "1", "text": "one girl alone"}, {"id": "2", "text": "avoid blurry pictures"},
    ]}, slots, shown, [])
    assert len(texts) == 1 and "unwanted things" in next(iter(problems.values()))
    # A guide that says to drop negatives empties nothing, the user can.
    blank = {"texts": [{"id": "1", "text": "a girl"}, {"id": "2", "text": ""}]}
    assert "must not show" in next(iter(ask.read_item(blank, slots, shown, [])[1].values()))
    assert not ask.read_item(blank, slots, shown, [], "drop the negatives")[1]


def test_a_template_puts_no_word_in_front_of_a_text_that_brings_its_own():
    # Qwen 4 on 22/12/2026: "composed from framed as a cowboy shot with a
    # captured with a 50mm lens", and "with a and" for an empty $accessory.
    slot = Slot("t", "prompt", {}, "template_string", "template",
                was="$quality, $character, wearing $outfit, $accessory, $lens")
    good = "$quality. $character, wearing $outfit, $accessory, $lens, crisp light"
    bad = "A $quality image of $character wearing $outfit with a $accessory, $lens"
    assert ask.drifted(slot, good, []) == ""
    assert "$accessory" in ask.drifted(slot, bad, [])

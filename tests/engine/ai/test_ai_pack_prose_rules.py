"""What the code settles on a pack written as sentences
(engine/ai/pack/prose_rules.py; Qwen 4's runs of 2026-12-22)."""
from __future__ import annotations

from engine.ai import guide, pack
from engine.ai.pack import scene
from engine.ai.pack.layout import render
from tests.engine.ai.test_ai_pack_parity import _graph, _rel, _slot


def _plan(request, slots, relations, text, **more):
    order = [s["name"] for s in slots]
    raw = _graph(slots, relations, order, model=more.pop("model", ""), **more)
    raw["template"] = {"lead": "", "order": order, "tail": "", "text": text, "sound": "",
                       "music": "", "negative": "blurry"}
    return pack.compile_graph_plan(raw, request=request)


def _axis(name, *values):
    return [{"name": name, "values": list(values)}]


def test_flux_3_gets_its_own_rules_when_the_planner_says_flux():
    plan = _plan("A FLUX 3 Klein pack of bottles", [_slot("Prop", "prop", "props", [])], [],
                 "A photo of a bottle beside $prop.", model="flux")
    assert plan["graph"]["model"] == "FLUX 3"
    assert plan["graph"]["template"]["negative"] == ""


def test_a_title_follows_the_city_the_prompt_shows():
    slots = [_slot("City", "city", "cities", _axis("city", "tokyo", "cairo")),
             _slot("City Name", "city_name", "the name", _axis("city", "tokyo", "cairo"))]
    plan = _plan("A Krea 2 pack", slots, [_rel("draw", "City", "", "", "City Name")],
                 'A poster of $city, titled "$city_name".', model="krea2")
    kinds = [(r["kind"], r["from"]["slot"], r["to"]["slot"]) for r in plan["graph"]["relations"]]
    assert ("draw", "City", "City Name") not in kinds
    # Written words never get a pick in front, nor stay unlinked.
    assert ("agree", "City", "City Name") in kinds


def test_nothing_is_joined_to_a_spoken_line():
    slots = [_slot("Time", "time", "times", _axis("time", "day", "night")),
             _slot("Line", "line", "lines", [], sometimes_none=30)]
    plan = _plan("A MiniMax H3 pack", slots,
                 [_rel("append", "Time", "time", "night", var="line", text="a tired register")],
                 "At $time, the barista nods and says: <d>[English] $line</d>.")
    assert not [r for r in plan["graph"]["relations"] if r["kind"] == "append"]
    assert plan["graph"]["slots"][1]["sometimes_none"] == 0


def test_the_action_follows_the_kind_of_animal():
    kinds = ("water", "land")
    slots = [_slot("Animal", "animal", "animals", _axis("habitat", *kinds)),
             _slot("Action", "action", "what it does", []),
             _slot("Place", "place", "places", _axis("habitat", *kinds))]
    plan = _plan("An LTX-2.5 pack", slots, [_rel("agree", "Animal", "habitat", "", "Place",
                                                "habitat")],
                 "In $place, $animal $action. The camera holds still.")
    assert any(r["kind"] == "agree" and r["to"]["slot"] == "Action"
               for r in plan["graph"]["relations"])
    assert plan["graph"]["slots"][1]["axes"][0]["values"] == list(kinds)


def test_an_empty_pick_takes_its_sentence_along():
    slots = [_slot("Person", "person", "people", []),
             _slot("Accessory", "accessory", "things", [], sometimes_none=50)]
    plan = _plan("A Z-Image pack", slots, [],
                 "A street photo of $person. In one hand they carry $accessory. Soft light.")
    graph = plan["graph"]
    got = pack.compile_slot(graph, graph["slots"][1], {"options": [
        {"text": t, "weight": 1, "negative": "", "tags": {}} for t in
        ("a red umbrella.", "a paper bag")]})["payload"]
    values = [o["value"] for o in got["options"] if not o.get("is_null")]
    assert values == ["In one hand they carry a red umbrella.",
                      "In one hand they carry a paper bag."]
    key = {i["var"]: i["key"] for i in plan["items"] if i["var"]}["accessory"]
    tpl = next(i["key"] for i in plan["items"] if i["kind"] == "template")
    body = pack.graph.wired_payload(plan, tpl, {key: {"id": "0" * 8, "payload": got}})["payload"][
        "template_string"]
    assert body == "A street photo of $person. $accessory Soft light."
    assert render(body, "", {"person": "a man", "accessory": ""})[0] == \
        "A street photo of a man. Soft light."
    # A rebuilt option that has its sentence keeps it once.
    assert scene.fit_option(values[0], graph["template"], "accessory", loose=True) == values[0]


def test_options_fit_their_gap():
    t = {"text": "$who waits on $place. The camera $camera."}
    assert scene.fit_option("an old man.", t, "who") == "An old man"
    assert scene.fit_option("on a bridge", t, "place") == "a bridge"
    assert scene.fit_option("The camera pans left", t, "camera") == "pans left"
    assert scene.no_echo("in $cafe_style cafe with $light light", {
        "cafe_style": "Cafe Style cafe_style", "light": "Light light"}) == \
        "in $cafe_style with $light"


def test_the_models_name_is_no_prompt_text():
    assert guide.unnamed("LTX documentary wildlife footage", ["ltxv"]) == \
        "documentary wildlife footage"
    assert guide.unnamed("a wan smile", ["wan"]) == "a wan smile"
    assert guide.unnamed("A Pony gallops", ["wan"]) == "A Pony gallops"


def test_a_pick_no_sentence_reads_is_sent_back():
    slots = [_slot("Musician", "musician", "people", []),
             _slot("Instrument", "instrument", "instruments", [])]
    plan = _plan("A MiniMax H3 pack", slots, [], "$musician plays in the rain.")
    found = pack.review_plan(plan, request="A MiniMax H3 pack")
    assert any(f["type"] == "text_unread" and "$instrument" in f["text"] for f in found)


def test_a_request_for_adults_says_so():
    slots = [_slot("Outfit", "outfit", "what she wears", []),
             _slot("Pose", "pose", "poses", [])]
    raw = _graph(slots, [], ["Outfit", "Pose"], model="illustrious")
    plan = pack.compile_graph_plan(raw, request="An Illustrious pack of anime girls (adults)")
    graph = plan["graph"]
    assert "adult" in graph["template"]["lead"]
    assert "child, loli" in graph["template"]["negative"]
    got = pack.compile_slot(graph, graph["slots"][0], {"options": [
        {"text": t, "weight": 1, "negative": "", "tags": {}} for t in
        ("school swimsuit", "one-piece swimsuit", "sundress")]})["payload"]
    assert [o["value"] for o in got["options"] if not o.get("is_null")] == [
        "one-piece swimsuit", "sundress"]


def test_an_internal_slot_the_sentence_needs_is_shown():
    slots = [_slot("City", "city", "cities", []),
             _slot("Title", "title", "names", [], show="internal"),
             _slot("Camera Move", "camera_move", "moves", [], show="internal")]
    plan = _plan("A Wan 2.2 pack", slots, [],
                 'People walk through $city, "$title" above. The camera $camera_move as they '
                 'pass.')
    show = {s["name"]: s["show"] for s in plan["graph"]["slots"]}
    assert (show["Title"], show["Camera Move"]) == ("prompt", "prompt")


def test_nothing_is_left_of_a_sentence_that_was_one_pick():
    assert scene.without('Rain falls. The camera $cam as she turns. "$t" in big type.', "cam") == \
        'Rain falls. "$t" in big type.'
    assert scene.without('Rain falls. The word "$t" in big type.', "t") == "Rain falls."
    got = scene.once({"text": "A dog runs. $sound. $sound.", "sound": "", "music": ""},
                     {"sound": "Sound"})
    assert got["text"] == "A dog runs. $sound."
    line = scene.once({"text": "The barista says $line. (S1) says: <d>[English] $line</d>"},
                      {"line": "Spoken Line"})["text"]
    assert line.count("$line") == 1


def test_rules_for_some_kinds_become_one_for_all():
    kinds = ("land", "air")
    slots = [_slot("Animal", "animal", "animals", _axis("kind", *kinds)),
             _slot("Action", "action", "what it does", _axis("kind", *kinds))]
    plan = _plan("An LTX-2.5 pack", slots,
                 [_rel("only", "Animal", "kind", "air", "Action", "kind", "air")],
                 "In a wide shot, $animal $action.")
    assert [(r["kind"], r["values"]) for r in plan["graph"]["relations"]] == [
        ("agree", list(kinds))]


def test_an_option_never_doubles_the_words_before_it():
    t = {"text": "A single continuous $shot of a dancer. The musician $act."}
    assert scene.fit_option("single continuous shot", t, "shot") == "shot"
    assert scene.fit_option("Lays down a beat", {"text": "In a hall, $who $act."}, "act") == \
        "lays down a beat"


def test_h3_labels_written_in_words_are_the_fields():
    got = scene.parse({"text": "A man plays. Overall soundscape: Coins ring. "
                               "Non-diegetic music: N/A."})
    assert got == {"text": "A man plays.", "sound": "Coins ring.", "music": "N/A."}

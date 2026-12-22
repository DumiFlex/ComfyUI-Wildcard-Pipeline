"""Packs written as sentences, and the layouts video models read
(engine/ai/pack/scene.py, /pr-drafts/model-prompt-formats-2026-12-22.md)."""
from __future__ import annotations

import pytest

from engine.ai import guide, pack
from engine.ai.pack import scene
from engine.ai.pack.layout import render
from scripts.ai_pack_evals import format_problems
from tests.engine.ai.test_ai_pack_parity import _graph, _slot


def _plan(model, request, template, *, slots=None, order=("Musician", "Place", "Camera"), **more):
    slots = slots or [
        _slot("Musician", "musician", "street musicians", []),
        _slot("Place", "place", "places", []),
        _slot("Camera", "camera", "camera moves", [])]
    raw = _graph(slots, [], list(order), model=model, **more)
    raw["template"] = {"lead": "", "order": list(order), "tail": "", "text": "", "sound": "",
                       "music": "", "negative": "blurry", **template}
    return pack.compile_graph_plan(raw, request=request)


def _text(plan):
    key = next(i["key"] for i in plan["items"] if i["kind"] == "template")
    return pack.graph.wired_payload(plan, key, {})["payload"]


CTX = {"musician": "an old violinist", "place": "a wet stone bridge",
       "camera": "The camera slowly pushes in"}


def test_a_minimax_h3_pack_gets_the_three_labelled_fields():
    plan = _plan("minimax h3", "A MiniMax H3 pack of street musicians", {
        "text": "Live-action, a medium shot frames $Musician playing on $place while people "
                "with umbrellas hurry past behind and lamps mirror in the puddles. $camera, "
                "until the bow and the wet strings fill the frame.",
        "sound": "Rain patters on stone under the violin.", "music": ""})
    assert plan["graph"]["style"] == "sentences"
    payload = _text(plan)
    assert payload["negative_template"].strip() in ("", "$negatives")
    out = render(payload["template_string"], "", dict(CTX))[0]
    scene_field, sound, music = out.split("\n\n")
    assert scene_field.startswith("integrated_multimodal_description: [Shot 1] Live-action, a")
    assert "frames an old violinist playing on a wet stone bridge while" in scene_field
    assert sound == "overall_soundscape: Rain patters on stone under the violin."
    assert music == "non_diegetic_music: N/A"
    assert format_problems("minimax_h3", out) == []


def test_h3_shots_get_their_times_and_spoken_words_their_tags():
    out = scene.h3_layout(
        'Shot 1: a barista (S1) says: "$line" Shot 2: the customer smiles.', "", "N/A")
    assert "[Shot 1] a barista (S1) says: <d>[English] $line</d>" in out
    assert "[Shot 2] At 00:02.500, the customer smiles." in out
    kept = "[Shot 1] A. [Shot 2] At 00:03.000, the camera cuts to B."
    assert kept in scene.h3_layout(kept, "x", "y")
    assert "says: <d>[English] $line</d>" in scene.h3_layout("She says $line", "", "")
    assert "<d>[French] Merci.</d>" in scene.h3_layout("He says <d>[French] Merci.</d>", "", "")


def test_h3_labels_the_model_wrote_are_read_not_doubled():
    whole = scene.h3_layout("[Shot 1] A dog runs on $place.", "Paws on sand.", "N/A")
    assert scene.fields_apart(" ".join(whole.split())) == whole
    assert scene.parse({"text": whole}) == {
        "text": "[Shot 1] A dog runs on $place.", "sound": "Paws on sand.", "music": "N/A"}
    assert scene.fields_apart("a plain prompt, $x") == "a plain prompt, $x"


def test_a_prose_prompt_reads_every_pick_once_and_nothing_else():
    plan = _plan("ltx", "An LTX-2.5 pack of street musicians", {
        "text": "A wide shot shows a $musician playing with $mood and {Place} behind. $ghost",
        "sound": "A soft crowd."})
    text = _text(plan)["template_string"]
    # The article goes (options bring theirs), unknown reads go with the word
    # that led to them, and a pick the sentences left out is added.
    assert text == ("A wide shot shows $musician playing and $place behind. $camera. A soft crowd.")
    assert any("$mood" in w and "nothing sets it" in w for w in plan["warnings"])


def test_a_slot_that_leaves_the_plan_leaves_the_sentences():
    tpl = {"lead": "", "tail": "", "text": "A photo of $a with $b, in $c.", "sound": "",
           "music": ""}
    assert scene.body(tpl, ["a", "c"], ["flux"]) == "A photo of $a, in $c."
    # No sentences, or none that reads a pick: the picks are joined as before.
    assert scene.body({**tpl, "text": ""}, ["a"], ["flux"]) == ""
    assert scene.body({**tpl, "text": "A photo."}, ["a"], ["flux"]) == ""


def test_a_pick_that_comes_out_empty_leaves_a_clean_sentence():
    body = scene.body({"text": "She wears $coat and $hat. Rain falls.", "sound": "", "music": ""},
                      ["coat", "hat"], ["flux"], {"hat"})
    assert body == "She wears $coat, $hat. Rain falls."
    assert render(body, "", {"coat": "a red coat", "hat": ""})[0] \
        == "She wears a red coat. Rain falls."


def test_the_options_are_asked_for_the_gap_in_the_sentence():
    plan = _plan("krea 2", "A Krea 2 pack of musicians", {
        "text": "A film photo of $musician on $place. $camera."})
    key = next(i["key"] for i in plan["items"] if i["var"] == "place")
    user = pack.graph.slot_request(plan, key)["user"]
    assert '"A film photo of $musician on $place."' in user
    assert "Krea 2: one or two paragraphs" in user and "no negative prompt" in user
    tags = _plan("", "musicians", {"text": "A photo of $musician."})
    assert "in this sentence" not in pack.graph.slot_request(tags, key)["user"]


def test_tags_stay_tags_and_a_set_style_wins():
    plan = _plan("illustrious", "An Illustrious pack", {
        "lead": "masterpiece", "text": "A picture of $musician."})
    assert _text(plan)["template_string"] == "masterpiece, $musician, $place, $camera"
    assert plan["graph"]["template"]["negative"] == "blurry"
    raw = _graph([_slot("Hero", "hero", "heroes", [])], [], ["Hero"], model="flux")
    plan = pack.compile_graph_plan(raw, request="A Flux pack", settings={"style": "tags"})
    assert plan["graph"]["style"] == "tags"


def test_a_negative_stays_when_the_request_asks_for_one():
    raw_kw = {"text": "A photo of $musician."}
    plan = _plan("krea 2", "A Krea 2 pack of musicians", raw_kw)
    assert plan["graph"]["template"]["negative"] == ""
    assert "No negative prompt: Krea 2 ignores it" in plan["applied"]
    plan = _plan("krea 2", "A Krea 2 pack with a negative prompt", raw_kw)
    assert plan["graph"]["template"]["negative"] == "blurry"


def test_the_sentences_survive_a_plan_sent_back_and_a_hand_edit():
    plan = _plan("wan 2.2", "A Wan pack", {"text": "A wide shot of $musician at $place. $camera."})
    again = pack.compile_graph_plan({**plan}, request="A Wan pack")
    assert again["graph"]["template"] == plan["graph"]["template"]
    plan["locks"] = {"slots": [], "relations": [], "removed_relations": [], "template": ["text"]}
    raw = pack.graph.graph_answer(plan)
    raw["template"] = {**raw["template"], "text": "Another text with $musician."}
    new = pack.compile_graph_plan(raw, previous=plan, request="A Wan pack")
    assert new["graph"]["template"]["text"] == plan["graph"]["template"]["text"]


@pytest.mark.parametrize(("name", "key"), [
    ("MiniMax H3", "minimax_h3"), ("LTX-2.5", "ltxv"), ("ltxv-13b", "ltxv"), ("ltx2", "ltxv"),
    ("FLUX 3 Klein", "flux3"), ("flux.2-klein", "flux"), ("Krea 2 Turbo", "krea2"),
    ("flux1-krea-dev", "flux"), ("Qwen-Image 2.1", "qwen_image_2"),
    ("Qwen-Image-2512", "qwen_image"), ("Z-Image Turbo", "zimage"), ("Lumina 2", "lumina2")])
def test_each_model_name_finds_its_own_format(name, key):
    assert guide.family(name) == key
    assert guide.families_in(f"a pack for {name} please") == [key]


def test_every_family_label_gives_its_key_back():
    assert {k: guide.family(v) for k, v in guide.FAMILY_LABEL.items()} == {
        k: k for k in guide.FORMATS}
    assert guide.PROSE_FAMILIES <= set(guide.FORMATS)


def test_the_planner_is_told_how_the_named_model_reads_a_prompt():
    from engine.ai.pack.prompts import plan_prompt
    assert "integrated_multimodal_description" in plan_prompt("a MiniMax H3 pack", graph=True)
    assert "reads a prompt" not in plan_prompt("a pack of cats", graph=True)


def test_the_model_comes_from_the_request_when_the_plan_leaves_it_empty():
    plan = _plan("", "A MiniMax H3 pack of street musicians", {
        "text": "$Musician plays on $place. The camera $camera.", "sound": "Rain.", "music": ""})
    assert plan["graph"]["model"] == "MiniMax H3"
    assert _text(plan)["template_string"].startswith("integrated_multimodal_description: ")


@pytest.mark.parametrize("text, says", [
    ("$x walks by.", "opens the sentence"), ("$x.", "a whole sentence"),
    ("A shot of $y. The camera $x.", "goes on from \"the camera\""),
    ("On a stage, $dancer $x.", "goes on from its subject"),
    ("$y stands on $x.", "goes after \"on\""), ("She wears $x.", "a noun phrase with its own"),
    ("As the clip plays, $x.", "a clause with its own subject"),
    ("He says: <d>[English] $x</d>", "the very words"),
])
def test_a_slot_call_is_told_what_kind_of_words_fit(text, says):
    assert says in scene.gap({"text": text}, "x")


def test_a_kind_read_in_a_sentence_gets_its_options_written():
    slots = [_slot("Dancer", "dancer", "dancers", []),
             _slot("Stage", "stage", "stages",
                   [{"name": "stage", "values": ["theater", "studio"]}])]
    made = {"text": "On $stage, $dancer turns slowly. The camera holds still."}
    plan = _plan("wan", "A Wan 2.2 pack", made, slots=slots, order=("Dancer", "Stage"))
    assert plan["graph"]["slots"][1]["self_axis"] == ""
    again = pack.compile_graph_plan(plan, request="A Wan 2.2 pack")
    assert again["graph"]["slots"][1]["self_axis"] == ""


def test_a_model_version_is_no_count_and_a_rules_own_words_stay_home():
    from engine.ai.pack.graph import request_picks, rule_words
    assert request_picks("An LTX-2.5 video pack") == []
    assert request_picks("A FLUX 3 Klein pack with 2 to 3 props") == [(2, 3, "props")]
    rel = {"kind": "exclude", "from": {"slot": "Weather", "axis": "kind", "value": "rainy"},
           "to": {"slot": "Place", "axis": "setting", "value": "indoor"},
           "words": ["rainy", "rain", "downpour"]}
    place = {"name": "Place", "var": "place", "axes": []}
    assert rule_words({"relations": [rel], "slots": [place]}, place) == []
    rel["words"] = ["sandals"]
    assert rule_words({"relations": [rel], "slots": [place]}, place) == [
        ("indoor", "setting", "sandals")]


def test_a_pick_is_read_once_and_named_in_plain_words_after():
    plan = _plan("ltx", "An LTX-2.5 pack", {
        "text": "In $place, the $musician plays. The $musician bows, keeping $musician in frame. "
                "$camera from the surrounding $place, by a sign \"$place\".",
        "sound": "$musician hums.", "music": ""})
    assert _text(plan)["template_string"] == (
        "In $place, $musician plays. The musician bows, keeping the musician in frame. "
        "$camera from the surrounding place, by a sign \"$place\". The musician hums.")


def test_a_fashion_model_is_a_person_not_a_checkpoint():
    slots = [_slot("Model", "model", "the fashion model: age, face, hair", []),
             _slot("Garment", "garment", "clothes", [])]
    plan = _plan("krea2", "A Krea 2 pack of fashion photos: model, garment",
                 {"text": "A photo of $model in $garment."}, slots=slots,
                 order=("Model", "Garment"))
    assert [s["name"] for s in plan["graph"]["slots"]] == ["Model", "Garment"]
    slots[0] = _slot("Model", "model", "which checkpoint", [])
    plan = _plan("krea2", "A Krea 2 pack", {"text": "A photo of $garment."}, slots=slots,
                 order=("Model", "Garment"))
    assert [s["name"] for s in plan["graph"]["slots"]] == ["Garment"]

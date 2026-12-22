"""Something happens in every video pack (engine/ai/pack/motion.py)."""
from __future__ import annotations

import pytest

from engine.ai.pack import motion
from engine.ai.pack.graph import slot_prompt
from scripts.ai_pack_evals import format_problems
from tests.engine.ai.test_ai_pack_scene import _plan, _slot, _text


@pytest.mark.parametrize("text", [
    "An elephant drinks at the edge of a waterhole.",
    "elephant, drinking at the edge of a waterhole, golden grass",
    "Wind moves her hair while she looks out of the window.",
    "A close portrait of an old man. He breathes slowly.",
    "a shark, diving beneath the surface after prey",
    "Curtains sway in the open window of an empty room.",
    "The camera slowly pushes in as she turns to the light.",
    "A barista (S1) says: <d>[English] Here you go.</d>",
    "Rain runs down the glass. Static camera.",
    "A dancer steps across the stage, her skirt flowing with the turn.",
    "integrated_multimodal_description: [Shot 1] A violinist plays on a bridge.\n\n"
    "overall_soundscape: Rain.\n\nnon_diegetic_music: N/A",
])
def test_a_clip_says_what_happens(text):
    assert motion.happens(text)


@pytest.mark.parametrize("text", [
    # Qwen 4's video prompts before this (2026-12-22).
    "short live-action clip, real-world footage, a young woman with long curly red hair, "
    "acoustic guitar, slow pull-out revealing the surroundings, tree-lined pedestrian boulevard",
    "solo dancer, dynamic pose, smooth motion, cinematic, motion blur, 24fps, ballet, white "
    "tutu, pointe shoes, satin ribbons, static locked-off frame, stone courtyard at dusk",
    "a barista behind the counter, a customer standing or sitting in front",
    "A woman in running shoes on stone steps. The camera slowly pushes in.",
    "A dancer in a flowing dress. The camera orbits around her at a slow speed.",
    "integrated_multimodal_description: [Shot 1] A red violin on a chair.\n\n"
    "overall_soundscape: Rain patters on the roof.\n\nnon_diegetic_music: N/A",
])
def test_a_still_picture_or_a_camera_move_alone_is_no_clip(text):
    assert not motion.happens(text)


STILL = {"text": "Live-action, a medium shot frames $musician on $place under a grey sky. "
                 "$camera.", "sound": "Rain.", "music": ""}


def test_a_video_plan_where_nothing_happens_gets_an_action():
    plan = _plan("minimax h3", "A MiniMax H3 pack of street musicians", STILL)
    graph = plan["graph"]
    slot = next(s for s in graph["slots"] if s["name"] == "Action")
    assert graph["template"]["order"].index("action") < graph["template"]["order"].index("camera")
    assert "As the clip plays, $action. $camera." in _text(plan)["template_string"]
    assert any("Added Action" in x for x in plan["applied"])
    said = slot_prompt(graph, slot)
    assert "every option says a movement one can see" in said and "Musician" in said


def test_an_action_the_plan_has_is_left_alone():
    moving = {**STILL, "text": "A medium shot frames $musician playing on $place. $camera."}
    plan = _plan("minimax h3", "A MiniMax H3 pack", moving)
    assert not any(s["name"] == "Action" for s in plan["graph"]["slots"])
    slots = [_slot("Dancer", "dancer", "dancers", []), _slot("Move", "move", "dance moves", []),
             _slot("Camera move", "camera_move", "camera moves", [])]
    plan = _plan("wan", "A Wan 2.2 pack of dancers",
                 {"text": "A full shot of $dancer. $move. $camera_move."},
                 slots=slots, order=("Dancer", "Move", "Camera move"))
    assert [s["var"] for s in plan["graph"]["slots"]] == ["dancer", "move", "camera_move"]


def test_a_camera_move_is_no_action_and_a_still_model_needs_none():
    assert not motion.is_action({"name": "Camera Move", "var": "camera_move", "what": "moves"})
    plan = _plan("krea2", "A Krea 2 pack", {**STILL, "sound": ""})
    assert not any(s["name"] == "Action" for s in plan["graph"]["slots"])


def test_an_action_the_user_took_out_stays_out():
    from engine.ai import pack
    plan = _plan("minimax h3", "A MiniMax H3 pack", STILL)
    graph = plan["graph"]
    graph["slots"] = [s for s in graph["slots"] if s["name"] != "Action"]
    graph["template"]["order"].remove("action")
    graph["template"]["text"] = STILL["text"]
    again = pack.compile_graph_plan(plan, request="A MiniMax H3 pack")
    assert not any(s["name"] == "Action" for s in again["graph"]["slots"])


def test_the_eval_fails_a_still_video_prompt():
    still = ("A slim dancer in a white tutu on an old stone courtyard at dusk, in dim amber light "
             "from lamps along the floor, with ivy on the walls. A full shot at eye level with "
             "a shallow depth of field and muted colours. The camera slowly pushes in.")
    assert "nothing happens" in format_problems("wan", still)
    assert "nothing happens" not in format_problems(
        "wan", still.replace("dancer in", "dancer turns slowly in"))

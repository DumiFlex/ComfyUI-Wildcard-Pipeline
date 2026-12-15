"""Qwen 4 smoke fixes (2026-12-15): #11 a "Phrasing" slot [tags, sentences]
printed "sentences"; #15 "business suit → heels, boots" printed the arrow."""
from engine.ai.pack.graph import SLOT_SYSTEM, drop_writing_slots
from engine.ai.pack.spec import parse_spec
from engine.ai.pack.text_fixes import _arrow_lists


def _graph(extra):
    return {
        "template": {"lead": "", "tail": "", "negative": "", "order": ["outfit", "phrasing"]},
        "fixed": [], "relations": [], "warnings": [], "anchor": "outfit",
        "slots": [
            {"name": "Outfit", "var": "outfit", "show": "prompt", "what": "clothes",
             "axes": [{"name": "formality", "values": ["casual", "formal"]}]},
            extra,
        ],
    }


def test_shown_phrasing_slot_goes():
    g = _graph({"name": "Phrasing", "var": "phrasing", "show": "prompt",
                "what": "tags or sentences", "axes": [{"name": "phrasing",
                                                       "values": ["tags", "sentences"]}]})
    said = drop_writing_slots(g, [])
    assert [s["var"] for s in g["slots"]] == ["outfit"]
    assert g["template"]["order"] == ["outfit"]
    assert said


def test_shown_slot_with_real_values_stays():
    g = _graph({"name": "Tag Style", "var": "phrasing", "show": "prompt",
                "what": "name tags", "axes": [{"name": "kind", "values": ["round", "square"]}]})
    assert drop_writing_slots(g, []) == []
    assert len(g["slots"]) == 2


def test_read_or_locked_register_slot_stays():
    slot = {"name": "Phrasing", "var": "phrasing", "show": "prompt", "what": "tags",
            "axes": [{"name": "phrasing", "values": ["danbooru tags", "natural sentences"]}]}
    assert drop_writing_slots(_graph(dict(slot)), ["phrasing"]) == []
    g = _graph(dict(slot))
    g["relations"] = [{"from": {"slot": "Phrasing"}, "to": {"slot": "Outfit"}}]
    assert drop_writing_slots(g, []) == []


def test_register_lines_are_style():
    spec = parse_spec([
        {"kind": "part", "text": "Tags (for Pony checkpoints)"},
        {"kind": "subject", "text": "Sentences (for Flux checkpoints)"},
        {"kind": "part", "text": "name tags on the uniform"},
        {"kind": "part", "text": "a hat"},
    ])
    assert [x["kind"] for x in spec] == ["style", "style", "part", "part"]


def test_arrow_lists_cut():
    opts = [{"value": "business suit → heels, boots"}, {"value": "jeans -> sneakers"},
            {"value": "→ boots"}, {"value": "plain dress"}, {"value": "@{abc} -> x"}]
    said = _arrow_lists(opts)
    assert [o["value"] for o in opts] == ["business suit", "jeans", "→ boots", "plain dress",
                                          "@{abc} -> x"]
    assert said and "arrow" in said[0]
    assert _arrow_lists([{"value": "red dress"}]) == []


def test_slot_system_says_no_listing():
    assert "never" in SLOT_SYSTEM and "arrow" in SLOT_SYSTEM

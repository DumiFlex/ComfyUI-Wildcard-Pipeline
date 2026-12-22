"""A JSON prompt is cleaned value by value and stays JSON."""
import json

from engine.cleaner.pipeline import PromptCleaner, spoken_words

PROMPT = json.dumps({
    "high_level_description": "a fox,  a fox, , rain",
    "elements": [
        {"type": "obj", "desc": "a cat, blurry"},
        {"type": "obj", "desc": "blurry"},
        {"type": "text", "bbox": [1, 2, 3, 4], "text": "SALE, SALE!!"},
    ],
    "color_palette": ["#1B3A5F", "#1B3A5F"],
}, separators=(",", ":"))


def _run(text=PROMPT, **cfg):
    return PromptCleaner().run(text, cfg)


def test_values_are_cleaned_on_their_own_and_the_shape_stays():
    out = json.loads(_run()["text"])
    assert out["high_level_description"] == "a fox, rain"
    # Repeats across values, numbers, colours and lettering are left alone.
    assert [e["type"] for e in out["elements"]] == ["obj", "obj", "text"]
    assert out["elements"][2] == {"type": "text", "bbox": [1, 2, 3, 4], "text": "SALE, SALE!!"}
    assert out["color_palette"] == ["#1B3A5F", "#1B3A5F"]


def test_an_item_the_blocklist_emptied_leaves():
    res = _run(blocklist={"kind": "list", "entries": ["blurry"]})
    out = json.loads(res["text"])
    assert [e.get("desc") for e in out["elements"]] == ["a cat", None]
    assert res["report"]["blocklist"]["dropped"] == ["blurry", "blurry"]


def test_a_bad_regex_is_reported_once():
    res = _run(blocklist={"kind": "regex", "entries": ["("]})
    assert len(res["report"]["blocklist"]["errors"]) == 1


def test_untouched_json_comes_back_as_written():
    text = '{ "a" : "a fox",\n  "n": 1.50 }'
    assert _run(text)["text"] == text


def test_laid_out_json_stays_laid_out():
    assert _run('{\n  "a": "fox, fox"\n}')["text"] == '{\n  "a": "fox"\n}'


def test_the_trace_marks_json_and_holds_each_step():
    trace = _run()["trace"]
    assert trace["json"] is True
    changed = [s for s in trace["steps"] if "text" in s]
    assert changed and all(json.loads(s["text"]) for s in changed)
    assert "json" not in _run("a fox, a fox")["trace"]


def test_ordinary_text_in_brackets_is_no_json():
    assert _run("[cat], [cat], dog")["text"] == "[cat], dog"
    assert _run("[], dog")["text"] == "dog"
    assert _run("{a|b}, dog, dog")["text"] == "{a|b}, dog"


def test_negative_overlap_reads_what_the_json_prompt_says():
    res = PromptCleaner().run_negative("a fox, type, bad", {}, prompt=PROMPT)
    assert res["report"]["prompt_overlap"]["tags"] == ["a fox"]


def test_spoken_words_leave_out_names():
    assert spoken_words('{"mood": "calm", "n": 3}') == "calm"
    assert spoken_words("calm") == "calm"

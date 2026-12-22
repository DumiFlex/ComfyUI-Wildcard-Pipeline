"""Text that repeats itself is told apart from lists, tables and prompts
that repeat words on purpose (`engine/ai/text_loop.py`)."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from engine.ai import text_loop

SENTENCE = "I will now check the hair wildcard once more before I answer. "
PASSAGE = ("First I look at the wildcard, then at the constraint that points to it. "
           "The outfit has no tag, so the rule can't match it. ")


def _stops_at(channel: str, text: str, size: int = 7) -> int:
    """How much of `text` was read when the watch stopped it (0: never)."""
    watch = text_loop.Watch()
    for i in range(0, len(text), size):
        if watch.feed(channel, text[i:i + size]):
            return i + size
    return 0


@pytest.mark.parametrize("unit", ["the ", SENTENCE, PASSAGE, "0, ", "1girl, solo, "])
def test_a_repeated_passage_is_stopped_early(unit):
    text = "Here is what I found.\n" + unit * (8000 // len(unit))
    assert 0 < _stops_at("text", text) < 2000


def test_a_long_passage_needs_four_copies():
    unit = " ".join(f"word{i}" for i in range(110))
    assert not _stops_at("text", (unit + "\n") * 3)
    assert _stops_at("text", (unit + "\n") * 6)


def test_endless_blank_lines_are_stopped():
    assert _stops_at("text", '{"message": "Done."' + "\n" * 5000)


def test_a_wide_table_rule_is_not_a_loop():
    assert not _stops_at("text", "| Name | Value |\n|" + "-" * 900 + "|\n| a | b |")


def test_only_the_first_copy_is_kept():
    text = "The lighting is set.\n" + SENTENCE * 20
    assert text_loop.trimmed(text) == "The lighting is set.\n" + SENTENCE.strip()


def test_the_kept_copy_ends_its_sentence():
    assert text_loop.trimmed("Done. " + SENTENCE * 20) == "Done. " + SENTENCE.strip()


def test_text_without_a_loop_is_kept_whole():
    assert text_loop.trimmed("All good. All good.") == "All good. All good."


def test_thinking_that_repeats_with_a_counter_is_stopped():
    text = "".join(f"Step {i}: wait, let me check the tags of the outfit wildcard again. "
                   for i in range(400))
    assert _stops_at("thinking", text)


def test_similar_table_rows_in_a_reply_are_left_alone():
    text = "| Option | Weight | Tags |\n|---|---|---|\n" + "".join(
        f"| a long {w} coat with silver buttons | 1 | style: casual, season: winter |\n"
        for w in (f"shade{i}" for i in range(200)))
    assert not _stops_at("text", text)


def test_options_with_equal_settings_are_left_alone():
    colours = "red navy olive cream black silver amber teal plum rust ivory mint".split()
    clothes = "coat scarf dress jacket skirt blouse hoodie vest cape kimono".split()
    text = json.dumps({"options": [
        {"text": f"{c} {x}", "weight": 1, "tags": {"style": "casual"}, "negative": ""}
        for c in colours for x in clothes]})
    assert not _stops_at("args", text)
    assert not _stops_at("thinking", text)


def test_a_quality_prompt_repeated_per_frame_is_left_alone():
    line = "masterpiece, best quality, 1girl, silver hair, red coat, standing in the rain"
    assert not _stops_at("text", "".join(f"- Frame {i}: {line}\n" for i in range(1, 13)))


def test_real_docs_and_schemas_are_left_alone():
    root = Path(__file__).resolve().parents[3]
    files = [*root.glob("docs/**/*.md"), *root.glob("*.md"),
             *root.glob("example_workflows/*.json"), *root.glob("engine/ai/**/*.py")]
    assert len(files) > 50
    hits = []
    for f in files:
        text = f.read_text(encoding="utf-8")[:120_000]
        for channel in ("text", "thinking"):
            if _stops_at(channel, text, 400):
                hits.append((f.name, channel))
    assert hits == []


_SAID = ("I've proposed adding negatives to Lighting:\n\n- Option 1 (dimly lit room): "
         "`overexposed, too bright`\n- Option 2 (shadowy): `overexposed, too bright`\n\n"
         "The template uses `$lighting`, so apply the card to add them.")


def test_an_answer_said_again_in_other_words_is_kept_once():
    again = _SAID.replace(", so apply", ". Apply")
    assert text_loop.restated(f"{_SAID}\n\n{again} {again}") == _SAID
    assert text_loop.restated(f"First, a look.\n\n{_SAID} {again}") == f"First, a look.\n\n{_SAID}"


def test_passages_that_only_open_alike_are_left_alone():
    two = (_SAID + "\n\nI've proposed adding negatives to Weather as well, since fog and rain "
           "both wash out the picture: heavy snow gets `flat grey sky`, thunder gets "
           "`daylight`, and the calm options stay without any so nothing else moves.")
    assert text_loop.restated(two) == two
    rows = "\n".join(f"- a wildcard with the option number {i} in it" for i in range(20))
    assert text_loop.restated(rows) == rows

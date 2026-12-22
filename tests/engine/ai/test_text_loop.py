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


_A = ("I've proposed adding a negative to both dark options in [[d1d66341#Lighting]]:\n\n"
      "- **dim candlelight** → negative: `bright, overexposed`\n"
      "- **moonlit shadows** → negative: `bright, overexposed`\n\n"
      "The test confirms the picks are unchanged. Apply the card to keep the change.\n\n"
      "The negatives reach the sampler when your template's negative prompt includes "
      "`$negatives`, which collects them from the used variables.")
_B = ("I've proposed adding `bright, overexposed` as a negative on both dark options in "
      "[[d1d66341#Lighting]]:\n\n- dim candlelight\n- moonlit shadows\n\n"
      "The test confirms picks are unchanged. Apply the card to keep the change.\n\n"
      "> [!NOTE]\n> The negatives only reach the sampler when your template's negative prompt "
      "includes `$negatives`.")


def test_an_answer_started_over_and_over_keeps_its_first_version():
    """Qwen 4 on 22/12/2026 wrote one answer 13 times, two openings in turn."""
    text = "\n\n".join([_A, _B, _A.replace("confirms", "shows"), _B, _B])
    assert len(text_loop.reworded(text)) == 4
    assert text_loop.restated(text) == _A
    # Also while the last one is still being written.
    assert text_loop.reworded(text[:len(_A) + len(_B) + 60])


def test_one_paragraph_per_item_is_no_repeat():
    def made(name, options):
        return (f"I've proposed a new wildcard {name} with five options:\n\n"
                + "\n".join(f"- {o}" for o in options)
                + "\n\nEach has weight 1. The test confirms every option comes up about as "
                "often. Apply the card to add it to your library.")
    items = {"Hair": ["red hair", "blonde", "brown curls", "black bob", "silver braid"],
             "Eyes": ["green eyes", "blue eyes", "amber", "grey", "violet"],
             "Mood": ["calm", "angry", "sad", "joyful", "shy"]}
    for shape in ("{}", "**{}**", "[[aaaa0001#{}]]"):
        text = "\n\n".join(made(shape.format(n), o) for n, o in items.items())
        assert text_loop.reworded(text) == []
        assert text_loop.restated(text) == text


def test_what_comes_after_an_answers_own_end_is_dropped():
    good = "I've proposed Sky with five options.\n\nApply the card to add it."
    for tail in ("No more tool calls needed for this request; the card is ready.\n\nTip: more.",
                 "(End of answer.)\n\n```json\n{}\n```", "(Done.)\n\n(OK.)\n\n(Final.)",
                 '{"calls": []} is not needed as text.', "End of answer. No more to do."):
        assert text_loop.restated(f"{good}\n\n{tail}") == good
    for whole in ("(complete)", "Done.", f"{good}\n\nDone, all in one card.",
                  'The step looks like this:\n\n```json\n{"calls": []}\n```',
                  "End the list with a (stop) sign."):
        assert text_loop.restated(whole) == whole


def test_closing_notes_that_take_turns_are_kept_once():
    good = _A + "\n\n"
    notes = ("Note: the negatives will only land in the prompt once the template reads them, so "
             "check {} first.\n\nThe card's warning about the variable name is just "
             "informational and {} safe to ignore.\n\n")
    turns = [notes.format(*x) for x in (("it", "is"), ("that", "stays"), ("yours", "quite"),
                                        ("this", "really"), ("the box", "is"))]
    assert text_loop.restated(good + "".join(turns)) == (good + turns[0]).rstrip()


def test_last_sentences_that_take_turns_are_kept_once():
    said = "I've proposed a fix for [[6f765dca#Hat phrase]]: the reference is taken out."
    turn = ("Apply the proposal to fix [[6f765dca#Hat phrase]]. The dead reference was replaced, "
            "so the combine prints cleanly and the health warning clears.\n\nApply the card when "
            "you're ready. You could also recreate the wildcard first and point the combine at "
            "it.\n\nApply the card when ready and the broken-reference warning will go away.")
    assert text_loop.restated("\n\n".join([said, *[turn] * 3])) == f"{said}\n\n{turn}"


CARD = ("I've proposed three cards:\n\n- [[aaaaaaaa#Hair]]: 6 colours, `$hair`\n"
        "- [[bbbbbbbb#Mood]]: warm and cold\n\nApply them when you're ready.")


@pytest.mark.parametrize("tail", [
    "\n\n".join(["Ready for the next step whenever you are.", "Standing by.", "All set.",
                 "Over to you.", "Consider it handled.", "Yep.", "Nice.", "Done here."] * 8),
    "\n\n".join(["Warning: Not saved yet, apply the card first.", "(Tip: Click Apply.)",
                 "Note: Your proposal is waiting on the library page."] * 9),
    " If you need anything else just ask." + " I am always happy to help. Have fun building"
    " your prompts! Good luck and talk soon. Bye for now. Peace out." * 8,
])
def test_an_answer_that_only_keeps_talking_ends_at_its_last_new_thing(tail):
    joined = CARD + (tail if tail[0] == " " else "\n\n" + tail)
    kept = text_loop.restated(joined, settled=True)
    assert kept.startswith(CARD) and len(kept) < len(CARD) + 220
    # Without cards nothing is cut on this ground: a long explanation is one.
    assert text_loop.idle(CARD) == -1


def test_a_long_answer_that_keeps_naming_new_things_stays():
    said = CARD + "".join(f"\n\n`option_{chr(97 + i)}` " + "stays a calm choice here. " * 6
                          for i in range(9))
    assert text_loop.idle(said) == -1


def test_thinking_and_calls_in_the_answer_end_it():
    good = "`$sky` now shows warm colours only."
    for more in ("Wait — actually, looking at the test, `$sky` shows more.", "Hmm.\n\nSTOP.",
                 "Plan: Report it. Nothing else reads $sky.\n\nCalls: a test run on Sky",
                 "Calls: []"):
        assert text_loop.restated(f"{good}\n\n{more}") == good
    assert text_loop.over(f"{good}\n\nWait for the run to finish.") == -1


def test_an_answer_with_cards_that_never_ends_keeps_its_first_part():
    more = "".join(f"\n\n> [!TIP]\n> Open `option_{i}` to see `value_{i}` before you apply it."
                   for i in range(200))
    kept = text_loop.restated(CARD + more, settled=True)
    assert kept.startswith(CARD) and len(kept) <= 2500 and kept.endswith("apply it.")
    assert text_loop.restated(CARD + more) == CARD + more


def test_a_call_written_as_tags_ends_the_answer():
    said = "Let me check that the stack runs before you apply it."
    call = '<calls> <call tool="a test run"> <args>{"stack": ["Eyes"]}</args> </call> </calls>'
    assert text_loop.restated(f"{said} {call}") == said
    assert text_loop.over("Use `a < b` here, and call it done.") == -1

"""Reactions: which messages skip the model, and what `react` accepts."""
from __future__ import annotations

import pytest

from engine.ai import chatlog, react


@pytest.mark.parametrize(("text", "emoji"), [
    ("thanks!", "❤️"), ("Thank you so much", "❤️"), ("perfect, thanks!", "❤️"),
    ("ty", "❤️"), ("ok thanks", "❤️"), ("awesome thx", "❤️"),
    ("that works perfectly, thank you", "❤️"),
    ("love it", "🎉"), ("great job!", "🎉"), ("Perfect", "🎉"),
    ("👍", "👍"), ("❤️❤️", "❤️"), ("thanks 🙏", "🙏"),
])
def test_thanks_and_praise_get_a_reaction(text, emoji):
    assert react.quick(text) == emoji


@pytest.mark.parametrize("text", [
    "yes", "ok", "sure", "do it", "sure thanks", "no thanks", "thanks?",
    "thanks, now make another", "🤔", "", "thanks " * 20,
])
def test_answers_and_requests_reach_the_model(text):
    assert react.quick(text) == ""


def test_clean_takes_only_the_fixed_set():
    assert react.clean("❤") == "❤️"
    assert react.clean(" 👍 ") == "👍"
    assert react.clean("🤡") == "" and react.clean(None) == ""


def test_asides_are_never_rendered_but_are_displayed():
    log = [
        chatlog.user_entry("make hair", "make hair", []),
        chatlog.step_entry("Done.", []),
        chatlog.shown_entry({"message": "Done.", "proposals": [], "steps": [], "refs": {},
                             "model": "m", "reaction": "🎉"}),
        chatlog.aside_entry("thanks!", "❤️"),
    ]
    rendered = chatlog.render(log, {})
    assert "thanks" not in str(rendered)
    turns = chatlog.display(log, {})
    assert turns[0] == {"role": "user", "text": "make hair", "reaction": "🎉"}
    assert turns[2] == {"role": "user", "text": "thanks!", "reaction": "❤️", "aside": True}


@pytest.mark.parametrize(("text", "emoji"), [
    ("perfect, now add boots", "🎉"), ("thanks! can you also make a hat", "❤️"),
    ("Great job. Next, a weather wildcard", "🎉"),
])
def test_praise_before_a_request_reacts_at_once(text, emoji):
    assert react.opening(text) == emoji


@pytest.mark.parametrize("text", [
    "great, but it's broken", "thanks!", "add boots, then a hat", "ok, do it",
    "perfect", "",
])
def test_no_opening_reaction(text):
    assert react.opening(text) == ""


@pytest.mark.parametrize(("text", "emoji"), [
    ("haha make them all pirates", "😄"), ("make the cat wear a tie lol", "😄"),
    ("I can't wait to try this, add boots", "🎉"), ("it finally works, now add a hat", "🎉"),
    ("omg yes, a dragon city", "🎉"), ("I love how the colours turned out. Add teal", "❤️"),
])
def test_a_mood_gets_a_reaction_next_to_the_answer(text, emoji):
    assert react.opening(text) == emoji and react.quick(text) == ""


@pytest.mark.parametrize("text", [
    "lol it's broken again", "haha that doesn't work", "I'd love a hair wildcard",
    "use this as the icon 🔥", "add an option called lovely", "how do negatives work?",
    "make a wildcard of wow moments", "rename it to Yay", "is it finally working wrong?",
    "omg " + "a long pasted prompt, " * 30,
])
def test_no_mood(text):
    assert react.mood(text) == ""


@pytest.mark.parametrize("text", [
    "make 5 weather wildcards", "wildcards for hair, eyes, outfit and pose please, make them",
    "build me a fantasy portrait pack", "add a fallback to all my wildcards",
    "reword every single wildcard for Flux", "make a hair wildcard " + "with soft detail " * 10,
])
def test_bigger_requests(text):
    assert react.bigger(text)


@pytest.mark.parametrize("text", [
    "", "rename it to Hair", "add boots", "make a hair wildcard with 5 styles", "how are you",
    "why do all my wildcards roll the same thing?", "how do packs work?",
])
def test_questions_and_small_edits_are_not_bigger(text):
    assert not react.bigger(text)

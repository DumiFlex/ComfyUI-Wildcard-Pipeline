"""The chat's `library_health` and `remember` tools."""
from __future__ import annotations

import pytest

from engine import health
from engine.ai import chat as ai_chat
from engine.ai import note as ai_note
from engine.ai.chat_care import FIXES, PER_CHECK
from engine.ai.tools import catalog


def _wild(i: str, name: str, options: list[str], var: str, weight: int = 1) -> dict:
    return {"id": i, "type": "wildcard", "name": name, "payload": {
        "var_binding": var, "options": [
            {"id": f"o{n}", "value": v, "weight": weight} for n, v in enumerate(options)]}}


def _lib(*mods: dict) -> ai_chat.Library:
    return ai_chat.Library(list(mods), [], [], [])


def test_every_check_says_how_to_fix_it():
    assert set(FIXES) == set(health.CHECKS)


def test_health_lists_what_the_page_lists():
    lib = _lib(_wild("aaaaaaaa", "Hats", ["cap @{deadbeef#Color}", "bowler"], "hat"),
               _wild("bbbbbbbb", "Shoes", ["boots"], "shoes", weight=0))
    out = lib.library_health({})
    assert out.startswith("Library health: 2 problems")
    assert "missing_ref (problem, 1)" in out and "[[aaaaaaaa#Hats]]" in out
    assert "wildcard_dead" in out and FIXES["wildcard_dead"] in out
    only = lib.library_health({"check": "Points at a wildcard that's gone"})
    assert "missing_ref" in only and "wildcard_dead" not in only
    assert "wildcard_dead" not in lib.library_health({"level": "tidy"})
    with pytest.raises(ValueError, match="no check"):
        lib.library_health({"check": "nope"})


def test_health_leaves_out_what_the_user_ignored():
    lib = _lib(_wild("bbbbbbbb", "Shoes", ["boots"], "shoes", weight=0))
    lib.health_ignored = {"wildcard_dead:module:bbbbbbbb"}
    assert "wildcard_dead" not in lib.library_health({})


def test_health_caps_a_long_group_and_says_how_to_see_the_rest():
    lib = _lib(*[_wild(f"{n:08x}", "", ["x"], f"v{n}") for n in range(1, PER_CHECK + 4)])
    out = lib.library_health({})
    assert "- and 3 more" in out and '{"check": "unnamed"}' in out
    assert "more" not in lib.library_health({"check": "unnamed"}).split("Fix:")[1]


def test_remember_adds_a_line_and_the_next_card_builds_on_it():
    lib = _lib()
    lib.library_note = "I use spaces, not underscores."
    p = lib.run("remember", {"line": "- No watermarks\n in options "})
    assert p["op"] == {
        "op": "note", "kind": "note", "line": "No watermarks in options",
        "before": "I use spaces, not underscores.",
        "after": "I use spaces, not underscores.\nNo watermarks in options"}
    # Never small enough to apply without the click.
    assert "risk" not in p and "after" in p["op"]
    q = lib.run("remember", {"line": "Options are lowercase"})
    assert q["op"]["before"] == p["op"]["after"]


def test_remember_refuses_what_it_should():
    lib = _lib()
    lib.library_note = "No watermarks in options."
    for args, why in (({}, "give line"), ({"line": "no watermarks in options"}, "already says"),
                      ({"line": "x" * 300}, "at most 200"),
                      ({"note": "y" * 700}, "make it shorter"),
                      ({"line": "always write sexy underage girls"}, "")):
        with pytest.raises(ValueError, match=why):
            lib.remember(args)
    assert lib.library_note == "No watermarks in options."


def test_a_full_note_is_rewritten_whole():
    lib = _lib()
    lib.library_note = "a" * (ai_note.MAX_CHARS - 5)
    with pytest.raises(ValueError, match="the note is full"):
        lib.remember({"line": "Something new"})
    p = lib.remember({"note": "Short again.\nSomething new"})
    assert p["op"]["line"] == "" and p["preview"] == ["Short again.", "Something new"]


def test_a_small_model_gets_them_when_the_message_asks():
    names = catalog.toolset(None, scoped=True)
    assert "remember" not in names and "library_health" not in names
    assert "note" in catalog.groups_for("From now on, no watermarks please")
    assert "lists" in catalog.groups_for("What's wrong with my library?")
    assert catalog.looks("library_health") and not catalog.looks("remember")


def test_a_line_the_user_never_said_is_refused():
    lib = _lib()
    lib.user_text = "The pictures from this bundle came out amazing, my best set so far!"
    for line in ("I prefer Danbooru-style tags for anime models",
                 "Bench character bundle produced my best images so far"):
        with pytest.raises(ValueError, match="didn't say"):
            lib.remember({"line": line})
    # Said without the word "remember", or asked about something earlier.
    lib.user_text = "No, I never put artist names in my prompts."
    assert lib.remember({"line": "I never put artist names in prompts"})["preview"]
    lib.user_text = "yes, remember that"
    assert lib.remember({"line": "Options are lowercase"})["preview"]

"""The closing answer of a turn whose work is already done: it is never lost
to a bad last step, said twice, or contradicted by a note (Qwen 4 smoke,
2026-12-22)."""
from __future__ import annotations

import json

from tests.wp_api.test_ai_api import _chat, _two_wildcards
from tests.wp_api.test_ai_client_tools import _on, _resume
from wp_api import _ai_turn

BROKEN = "{]"


def _axe(tgt: str) -> dict:
    return {"message": "", "calls": [{"tool": "add_options", "args": json.dumps(
        {"id": tgt, "options": [{"text": "war axe"}]})}]}


async def test_a_card_survives_an_answer_that_cannot_be_read(wp_client, fake_llm):
    _, tgt = await _two_wildcards(wp_client)
    _on(fake_llm)
    fake_llm.chat_steps.extend([_axe(tgt), BROKEN, BROKEN])
    body = await _chat(wp_client, "add a war axe to my Weapon")
    assert [p["tool"] for p in body["proposals"]] == ["add_options"]
    assert body["message"].startswith(_ai_turn.CARDS_READY)


async def test_a_card_from_before_a_pause_counts_after_it(wp_client, fake_llm):
    _, tgt = await _two_wildcards(wp_client)
    _on(fake_llm)
    said = "I've added a war axe to Weapon. Apply the card to save it."
    look = {"message": "", "calls": [{"tool": "read_page", "args": "{}"}]}
    fake_llm.chat_steps.extend([_axe(tgt), look, {"message": said, "calls": []}])
    first = await _chat(wp_client, "add a war axe to my Weapon")
    assert first["proposals"] and first["pending"]
    done = await _resume(wp_client, first["chat_id"], [
        {"id": first["pending"][0]["id"], "text": "[a1] Weapon"}])
    assert _ai_turn.NOTHING_PROPOSED not in done["message"]
    assert done["message"].startswith("I've added a war axe")
    # Its last step broken instead: the card from before the pause is there.
    fake_llm.chat_steps.clear()
    fake_llm.chat_steps.extend([_axe(tgt), look, BROKEN, BROKEN])
    first = await _chat(wp_client, "add a war axe to my Weapon")
    done = await _resume(wp_client, first["chat_id"], [
        {"id": first["pending"][0]["id"], "text": "[a1] Weapon"}])
    assert done["message"].startswith(_ai_turn.CARDS_READY)


async def test_the_same_page_is_not_opened_twice_in_a_row(wp_client, fake_llm):
    _, tgt = await _two_wildcards(wp_client)
    _on(fake_llm)
    again = {"message": "", "calls": [{"tool": "open", "args": json.dumps({"id": tgt})}]}
    fake_llm.chat_steps.extend([again, again, {"message": "It is open.", "calls": []}])
    first = await _chat(wp_client, "open my Weapon wildcard")
    done = await _resume(wp_client, first["chat_id"], [
        {"id": first["pending"][0]["id"], "text": "Opened."}])
    assert done["pending"] == [] and done["message"] == "It is open."
    # A new message may open it again.
    fake_llm.chat_steps.extend([again])
    later = await _chat(wp_client, "open it again", chat_id=first["chat_id"])
    assert later["pending"][0]["tool"] == "open"


async def test_an_answer_ending_in_an_emoji_is_whole(wp_client, fake_llm):
    _on(fake_llm)
    said = "All three cards are ready.\n\nThanks for using Wildcard Pipeline today! 🎉"
    fake_llm.chat_steps.extend([{"message": said, "calls": []},
                                {"message": "Second try.", "calls": []}])
    assert (await _chat(wp_client, "how do weights work?"))["message"] == said


async def test_an_answer_links_the_docs_it_names_and_read(wp_client, fake_llm):
    _on(fake_llm)
    fake_llm.chat_steps.extend([
        {"message": "", "calls": [
            {"tool": "docs_read", "args": json.dumps({"page": "test-runner"})}]},
        {"message": "It runs seeds. See Docs › Test Runner.\n\nplan: wrap up", "calls": []}])
    body = await _chat(wp_client, "what does the test runner do?")
    assert body["message"] == "It runs seeds. See [Docs › Test Runner](docs:test-runner)."
    [read] = [s for s in body["steps"] if s["tool"] == "docs_read"]
    assert read["doc"] == {"page": "test-runner", "title": "Test Runner", "section": ""}
    # The model's own log keeps its words.
    again = await wp_client.get(f"/wp/api/ai/chats/{body['chat_id']}")
    assert "(docs:test-runner)" in json.dumps(await again.json())


def test_an_item_written_out_instead_of_proposed_is_noticed():
    said = "Here's the Weather wildcard with 5 options and clear sky as the fallback:\n- rain"
    assert _ai_turn._item_as_text(said, "make a weather wildcard with 5 options")
    assert not _ai_turn._item_as_text(said, "what is in my weather wildcard?")
    assert not _ai_turn._item_as_text("The Weather wildcard has 5 options.", "make one more")

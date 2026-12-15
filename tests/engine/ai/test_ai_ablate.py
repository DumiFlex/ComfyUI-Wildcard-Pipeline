"""Eval switches that turn small-model features off one at a time (C2)."""
from __future__ import annotations

from collections.abc import Iterator

import pytest

from engine.ai import budget, narrow, request_check


@pytest.fixture(autouse=True)
def _clean() -> Iterator[None]:
    budget.ABLATE.clear()
    yield
    budget.ABLATE.clear()


def test_everything_is_on_in_the_app() -> None:
    assert all(budget.on(f) for f in budget.FEATURES)
    prof = budget.profile({"local": True, "model": "qwen-9b"})
    assert prof["slim"] and prof["scoped"] and prof["split"]


def test_profile_switches_turn_off() -> None:
    budget.ABLATE.update({"split", "slim"})
    prof = budget.profile({"local": True, "model": "qwen-9b"})
    assert prof["split"] is False and prof["slim"] is False and prof["scoped"]
    assert budget.PROFILES["small"]["split"] is True  # the table itself is untouched


def test_request_check_off_finds_no_gaps() -> None:
    card = [{"tool": "create_wildcard", "op": {"body": {"payload": {"options": [
        {"value": "sword"}]}}}}]
    ask = "a weapons wildcard"
    assert request_check.gaps(ask, card, wants=["negatives"]) == ["negatives"]
    budget.ABLATE.add("request_check")
    assert request_check.gaps(ask, card, wants=["negatives"]) == []


def test_next_tools_off_offers_nothing_more() -> None:
    called = {"create_wildcard"}
    budget.ABLATE.add("next_tools")
    assert narrow.next_tools(called, set()) == set()


def test_narrow_off_keeps_the_offer() -> None:
    budget.ABLATE.add("narrow")
    offer: list = []
    assert narrow.narrow(offer, object()) is offer

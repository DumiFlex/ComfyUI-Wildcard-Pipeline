"""``guess.OFF`` switches off the Pack builder's guessing layer (evals only)."""
import pytest

from engine.ai import pack_tidy
from engine.ai.pack import graph as pack_graph
from engine.ai.pack import guess


@pytest.fixture(autouse=True)
def _reset():
    guess.OFF.clear()
    yield
    guess.OFF.clear()


def test_groups_and_on():
    assert set(guess.GROUPS) == {"request", "tidy", "text"}
    assert guess.on("tidy")
    guess.OFF.add("tidy")
    assert not guess.on("tidy") and guess.on("text")


def test_tidy_off_changes_nothing():
    guess.OFF.add("tidy")
    built = {"a": {"payload": {}}}
    assert pack_tidy.tidy({"items": []}, built) == (built, {})


def test_request_off_skips_request_edits(monkeypatch):
    calls = []
    for name in ("apply_picks", "apply_request_slots", "trim_model", "loop_run"):
        monkeypatch.setattr(pack_graph, name,
                            lambda *a, _n=name, **k: calls.append(_n) or [])
    from engine.ai.pack import request_needs
    monkeypatch.setattr(request_needs, "apply_request_needs",
                        lambda *a, **k: calls.append("apply_request_needs") or [])
    raw = {"slots": [{"name": "Hat", "var": "hat", "show": "prompt", "what": "a hat"}],
           "relations": [], "template": {"lead": "", "order": ["hat"]}}
    guess.OFF.add("request")
    pack_graph.compile_graph_plan(raw, request="a hat")
    assert calls == []
    guess.OFF.clear()
    pack_graph.compile_graph_plan(raw, request="a hat")
    assert {"apply_picks", "apply_request_slots", "apply_request_needs", "trim_model",
            "loop_run"} <= set(calls)

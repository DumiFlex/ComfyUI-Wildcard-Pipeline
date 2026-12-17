"""engine/ai/describe.py — a request for only a description or only tags."""
from __future__ import annotations

import pytest

from engine.ai import describe


@pytest.mark.parametrize("request_, fields", [
    ("", ("description", "tags")),
    ("describe it", ("description", "tags")),
    ("shorter", ("description", "tags")),
    ("just a description", ("description",)),
    ("retag it", ("tags",)),
    ("add #anime", ("tags",)),
    ("write a description, no tags", ("description",)),
    ("keep the tags, rewrite it", ("description",)),
])
def test_scope_reads_what_the_request_asks_for(request_, fields):
    assert describe.scope(request_) == fields


def test_a_description_request_gets_no_tags():
    fields = describe.scope("just a description")
    schema = describe.schema_for(fields)
    assert set(schema["properties"]) == {"description"} and schema["required"] == ["description"]
    text = describe.build_prompt(kind="wildcard", name="Hair", description="", tags=[],
                                 summary="red hair", library=[], hint="just a description",
                                 fields=fields)
    assert "Write only the description" in text
    out = describe.compile_answer({"description": "Hair colours.", "tags": ["hair"]},
                                  current=[], library=[], fields=fields)
    assert out == {"description": "Hair colours.", "tags": []}


def test_a_tags_request_keeps_the_old_description():
    out = describe.compile_answer({"description": "New words.", "tags": ["hair"]},
                                  current=[], library=["hair"], fields=("tags",))
    assert out["description"] == ""
    assert out["tags"] == [{"tag": "hair", "new": False, "has": False}]
    assert describe.schema_for(describe.FIELDS) is describe.SCHEMA


def test_a_request_in_any_language_narrows_by_the_models_own_change_pick():
    assert describe.scope("nur eine Beschreibung") == describe.FIELDS
    assert list(describe.SCHEMA["properties"])[0] == "change"
    out = describe.compile_answer({"change": ["description"], "description": "Haarfarben.",
                                   "tags": ["hair"]}, current=[], library=[])
    assert out == {"description": "Haarfarben.", "tags": []}


def test_with_no_request_the_models_change_pick_is_ignored():
    raw = {"change": ["tags"], "description": "Weather for outdoor scenes.", "tags": ["weather"]}
    out = describe.compile_answer(raw, current=[], library=[], request="")
    assert out["description"] == "Weather for outdoor scenes."
    assert describe.compile_answer(raw, current=[], library=[], request="nur Tags")[
        "description"] == ""

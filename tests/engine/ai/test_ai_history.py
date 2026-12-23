"""The chat's `versions` and `restore_version` tools."""
from __future__ import annotations

import pytest

from engine.ai import chat as ai_chat
from engine.ai.tools import catalog


def _opt(i: str, value: str, **kw) -> dict:
    return {"id": i, "value": value, "weight": 1, "sub_categories": [], **kw}


def _version(at: str, options: list[dict], **kw) -> dict:
    return {"saved_at": at, "name": "Outfit", "description": "", "category_id": None, "tags": [],
            "payload": {"var_binding": "outfit", "options": options}, **kw}


OLD = [_opt("a", "wool coat"), _opt("b", "red dress"), _opt("c", "jeans")]
MID = [_opt("a", "wool coat", weight=3), _opt("b", "red dress"), _opt("c", "jeans")]
NOW = [_opt("a", "long wool coat", weight=3), _opt("c", "jeans"), _opt("d", "suit")]


def _outfit() -> dict:
    return {"id": "aaaaaaaa", "type": "wildcard", "name": "Outfit", "description": "Clothes",
            "tags": ["x"], "category_id": None, "payload": {
                "var_binding": "outfit", "options": NOW,
                "history": [_version("2026-12-20T10:00:00.000Z", OLD),
                            _version("2026-12-22T10:00:00.000Z", MID)]}}


def _lib(*mods: dict, bundles: list[dict] | None = None) -> ai_chat.Library:
    return ai_chat.Library(list(mods), bundles or [], [], [])


def test_versions_say_what_changed_newest_first():
    out = _lib(_outfit()).run("versions", {"id": "Outfit"})
    assert isinstance(out, str)
    one, two = out.split("Version 2")
    assert "2026-12-22 10:00" in one and "2026-12-20 10:00" in two
    assert 'added option "suit"' in one and 'removed option "red dress"' in one
    assert 'changed option "wool coat  [×3]" → option "long wool coat  [×3]"' in one
    assert 'changed option "wool coat" → option "long wool coat  [×3]"' in two
    assert 'changed description "" → "Clothes"' in one and "changed tags (none) → x" in one
    assert "jeans" not in out


def test_restore_puts_back_content_details_or_both():
    lib = _lib(_outfit())
    p = lib.run("restore_version", {"id": "aaaaaaaa", "n": 2})
    assert isinstance(p, dict)
    op = p["op"]
    assert op["body"]["payload"]["options"] == OLD
    assert len(op["body"]["payload"]["history"]) == 2, "the versions stay"
    assert op["before"]["payload"]["options"] == NOW
    assert op["body"]["description"] == "" and op["body"]["tags"] == []
    assert "name" not in op["body"]
    assert 'added option "red dress"' in p["preview"]

    content = _lib(_outfit()).restore_version({"id": "aaaaaaaa", "n": 1, "only": "content"})
    assert set(content["op"]["body"]) == {"payload"}
    details = _lib(_outfit()).restore_version({"id": "aaaaaaaa", "n": 1, "only": "details"})
    assert set(details["op"]["body"]) == {"description", "tags"}


def test_restore_refuses_what_it_cannot_do():
    same = _outfit()
    same["payload"]["history"] = [_version("2026-12-22T10:00:00Z", NOW, description="Clothes",
                                           tags=["x"])]
    fresh = _outfit()
    del fresh["payload"]["history"]
    bundle = {"id": "bbbbbbbb", "name": "Look", "children": []}
    for lib, args, why in (
        (_lib(_outfit()), {"id": "Outfit", "n": 3}, "2 earlier"),
        (_lib(_outfit()), {"id": "Outfit", "n": 1, "only": "tags"}, "only is"),
        (_lib(same), {"id": "Outfit", "n": 1}, "same as it is now"),
        (_lib(fresh), {"id": "Outfit", "n": 1}, "no earlier versions"),
        (_lib(bundles=[bundle]), {"id": "bbbbbbbb", "n": 1}, "bundles keep no"),
    ):
        with pytest.raises(ValueError, match=why):
            lib.run("restore_version", args)
    assert "no earlier versions" in _lib(fresh).run("versions", {"id": "Outfit"})


@pytest.mark.parametrize("kind,was,now,want", [
    ("fixed_values", {"values": [{"id": "1", "name": "q", "value": "best"}]},
     {"values": [{"id": "1", "name": "q", "value": "good"}]}, "changed $q = best → $q = good"),
    ("combine", {"template": "$a", "output_var": "x"}, {"template": "$a $b", "output_var": "x"},
     "changed Sets $x = $a → Sets $x = $a $b"),
    ("derivation", {"rules": []}, {"rules": [{"id": "r", "branches": [], "else": {
        "action": {"target_var": "x", "mode": "replace", "value": "y"}}}]}, "added rule"),
    ("constraint",
     {"source_wildcard_id": "1", "target_wildcard_id": "2", "matrix": {}, "exceptions": [
         {"source": "a", "target": "b", "mode": "exclude"}]},
     {"source_wildcard_id": "1", "target_wildcard_id": "2", "matrix": {}, "exceptions": []},
     "removed rule a → b"),
])
def test_every_module_type_reads(kind, was, now, want):
    row = {"id": "cccccccc", "type": kind, "name": "It", "tags": [], "payload": {
        **now, "history": [{"saved_at": "2026-12-22T10:00:00Z", "name": "It", "payload": was}]}}
    assert want in _lib(row).run("versions", {"id": "It"})


def test_words_load_the_tools():
    for text in ("what did I change in Outfit?", "put yesterday's version of Outfit back",
                 "restore the old Outfit", "show me the history of Outfit"):
        assert "history" in catalog.groups_for(text), text
    for text in ("make a winter version of this bundle", "add 5 options to Weather"):
        assert "history" not in catalog.groups_for(text), text
    assert catalog.looks("versions") and not catalog.looks("restore_version")

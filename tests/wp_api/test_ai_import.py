"""/wp/api/ai/import/*: Check with AI on a wildcard pack's review."""
from __future__ import annotations

import pytest

from engine.ai import config as ai_config
from engine.ai import import_check as check

COLORS = {"id": "aaaa0001", "name": "Colors", "tags": ["warm"]}
HATS = {"id": "aaaa0002", "name": "hats", "tags": []}


def _line(n, source, value=None, kind="unresolved_reference"):
    return {"option": f"o{n}", "wildcard": HATS["id"], "name": "hats", "source": source,
            "value": value or source, "notes": [{"kind": kind, "detail": source}]}


@pytest.fixture(autouse=True)
def _on(fake_llm):
    ai_config.update({"enabled": True, "provider": "lmstudio",
                      "base_url": str(fake_llm.make_url("/v1")), "model": "m1"})


async def _post(client, step, body, status=200):
    resp = await client.post(f"/wp/api/ai/import/{step}", json=body)
    got = await resp.json()
    assert resp.status == status, got
    return got.get("data", got)


async def test_lines_are_repaired_and_a_bad_one_is_asked_again(wp_client, fake_llm):
    fake_llm.overrides["import_lines"] = [
        {"lines": [{"id": "1", "do": "fix", "text": "a @{Colors:warm} felt hat"},
                   {"id": "2", "do": "fix", "text": "cap with ${logo}"},
                   {"id": "3", "do": "remove", "text": ""},
                   {"id": "4", "do": "keep", "text": ""}]},
        {"lines": [{"id": "2", "do": "fix", "text": "cap with a logo"}]}]
    got = await _post(wp_client, "lines", {"wildcards": [COLORS, HATS], "lines": [
        _line(1, "a __colour__ felt hat"), _line(2, "cap with ${logo}"),
        _line(3, "<ppp:foo>"), _line(4, "straw hat", kind="condition_dropped")]})
    assert [(f["option"], f["text"]) for f in got["fixes"]] == [
        ("o1", "a @{aaaa0001#Colors:warm} felt hat"), ("o3", None), ("o2", "cap with a logo")]
    assert got["fixes"][0]["after"] == "a @{Colors:warm} felt hat" and got["left"] == []
    first, second = (s["body"]["messages"][-1]["content"] for s in fake_llm.seen[-2:])
    assert "Wildcards you may point at: Colors" in first
    assert "another tool's syntax" in second


@pytest.mark.parametrize(("text", "why"), [
    ("a __colour__ felt hat", "another tool"), ("a $color felt hat", "another tool"),
    ("@{Shoes} felt hat", ""), ("hat", "dropped words"),
    ("a felt hat with ribbon on a wooden table beside an open window", "added words"),
])
def test_repairs_that_are_refused(text, why):
    pack = check.Pack([COLORS, HATS])
    stored, problem = check.fix_problem(
        {**_line(1, "a __colour__ felt hat with ribbon"), "value": "x"}, text, pack)
    assert stored == "" and problem and why in problem


def test_a_repair_keeps_the_references_the_line_has():
    row = _line(1, "__Colors__ hat ${x}", "@{aaaa0001#Colors} hat ${x}")
    assert "it lost @{Colors}" in check.fix_problem(row, "a hat", check.Pack([COLORS]))[1]


async def test_plan_suggests_names_groups_joins_and_apart(wp_client, fake_llm):
    fake_llm.overrides["import_plan"] = {
        "names": [{"id": "1", "name": "Tops"}, {"id": "2", "name": "Colors"},
                  {"id": "3", "name": "Red hair"}],
        "groups": [{"id": "1", "group": "clothes (2)", "name": "Era!"},
                   {"id": "1", "group": "made up", "name": "x"}],
        "join": [{"name": "Hair", "group": "Hair color", "why": "one list in parts", "members": [
            {"id": "3", "tag": "red"}, {"id": "4", "tag": "ash blonde"}, {"id": "1", "tag": "x"}]}],
        "apart": [{"id": "1", "why": "tops and cars"}, {"id": "3", "why": "single"}]}
    rows = [{"id": "w1", "name": "clothes/top_v2", "options": 9, "samples": ["tee"],
             "lists": ["a", "b"], "groups": [{"name": "clothes (2)", "tags": ["1920s"]}]},
            {"id": "w2", "name": "clrs", "options": 2, "samples": ["red"], "single": True},
            {"id": "w3", "name": "hair_red", "options": 2, "single": True,
             "samples": ["@{aaaa0001#Colors:warm} auburn"]},
            {"id": "w4", "name": "hair_blonde", "options": 2, "samples": ["ash"], "single": True}]
    got = await _post(wp_client, "plan", {"pack": "Mega", "rows": rows,
                                          "taken": [r["name"] for r in rows] + ["colors"]})
    assert "@{Colors:warm} auburn" in fake_llm.seen[-1]["body"]["messages"][-1]["content"]
    assert got["names"] == [{"id": "w1", "before": "clothes/top_v2", "after": "Tops"}]
    assert [(g["before"], g["after"]) for g in got["groups"]] == [("clothes (2)", "era")]
    assert got["joins"][0]["members"] == {"w3": "red", "w4": "ash_blonde"}
    assert got["joins"][0]["group"] == "hair_color"
    assert [a["id"] for a in got["apart"]] == ["w1"]


async def test_summary_names_where_to_start(wp_client, fake_llm):
    fake_llm.overrides["import_summary"] = {"text": "Street portraits.", "start": ["2", "9", "2"]}
    got = await _post(wp_client, "summary", {"pack": "Mega", "counts": "4 wildcards", "rows": [
        {"id": "w1", "name": "Tops", "role": "vocabulary", "samples": ["tee"]},
        {"id": "w2", "name": "Main", "role": "entry", "samples": ["a woman in a tee"]}],
        "lost": ["Wrap commands"]})
    assert (got["text"], got["start"]) == ("Street portraits.", ["w2"])


async def test_empty_requests_are_refused(wp_client):
    for step in ("lines", "plan", "summary"):
        await _post(wp_client, step, {}, 400)

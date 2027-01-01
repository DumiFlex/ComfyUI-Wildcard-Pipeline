"""What an agent can read and how: the whole guide, the library's contents,
mistakes in the prompts, pictures that hold a workflow, and the server's
answers to a wrong call."""

from __future__ import annotations

import json
import os
import shutil
import struct
import zlib
from pathlib import Path
from typing import Any

import pytest

from wp_agent import guide, picture, prompt_check
from wp_agent.runner import RunResult
from wp_agent.tools import Agent, ToolProblem

from .test_repair import flow, sky, wear, wild

# ── the guide ────────────────────────────────────────────────────────────


def test_every_section_of_every_page_can_be_read_whole():
    a = Agent()
    for pid, p in guide._docs().items():
        whole = a.guide(page=pid)
        assert len(whole["text"]) <= guide.PAGE_CHARS + 2000 or len(p["sections"]) == 1 \
            or not whole["text"].count("\n## "), pid
        for s in p["sections"]:
            if s["title"] in whole.get("not_shown", []):
                part = a.guide(page=pid, section=s["title"])
                assert s["text"] in part["text"] and "cut" not in part, (pid, s["title"])
            else:
                assert s["text"] in whole["text"], (pid, s["title"])


def test_a_long_page_says_what_else_it_holds():
    got = Agent().guide(page="pack-structure")
    assert "Anti-patterns" in got["not_shown"] and "section=" in got["next"]
    assert "Anti-patterns" in Agent().guide(page="pack-structure", section="anti")["text"]
    assert Agent().guide(page="pack-structure#Anti-patterns")["section"] == "Anti-patterns"
    with pytest.raises(ToolProblem, match="Anti-patterns"):
        Agent().guide(page="pack-structure", section="nonsense")


def test_search_shows_the_place_that_matches():
    hit = Agent().guide(search="multiple toggles one always on")["results"][0]
    assert hit["page"] == "wp-toggles" and "lways" in hit["snippet"]
    only = Agent().guide(search="weights", page="prompt-writing")["results"]
    assert only and {r["page"] for r in only} == {"prompt-writing"}
    none = Agent().guide(search="qqqzzz")
    assert none["results"] == [] and "page" in none["next"]


def test_the_docs_card_lists_every_page():
    text = Agent().guide("docs")["text"]
    assert all(pid in text for pid in guide._docs())


@pytest.mark.parametrize(("topic", "words"), [
    ("negatives", ["$negatives", ".neg", "negative_replace"]),
    ("switches", ["needs", "set_mode", ".bool"]),
    ("syntax", ["{a|b", ".num", ".prev", "{= "]),
    ("models", ["Pony", "Flux", "Danbooru"]),
])
def test_new_cards(topic, words):
    text = Agent().guide(topic)["text"]
    assert [w for w in words if w not in text] == []


# ── mistakes in the prompts ──────────────────────────────────────────────


def said(text: str, negative: str = "", family: str = "", **kw: Any) -> list[str]:
    res = RunResult(outputs=[{"node": "Out #2", "frames": [
        {"frame": 0, "positive": text, "negative": negative}], **kw}])
    return [h["problem"] for h in prompt_check.hints([res], family)]


@pytest.mark.parametrize(("text", "word"), [
    ("a cat in the the rain", "the the"),
    ("a an umbrella", "a an"),
    ("a old house", "a old"),
    ("an red car", "an red"),
    ("a cat, (red hair:1.2, blue eyes", "("),
    ("a cat] in rain", "]"),
    ("portrait of $subject", "$subject"),
    ("portrait of @{abcd1234}", "@{"),
    ("a {red|blue} cat", "{red|blue}"),
    ("a __colors__ cat", "__colors__"),
    ("", "empty"),
    ("a woman wearing , rain", "wearing"),
    ("a cat, rain, red hair, Rain", "rain"),
])
def test_finds_mistakes(text, word):
    got = said(text)
    assert len(got) == 1 and word in got[0], got


@pytest.mark.parametrize("text", [
    "she had had enough, a very very long road, that that is",
    r"fate \(series\), smile :), :(, ;), >:(, (red hair:1.2), [blue], a $5 note",
    "a unicorn, a European city, an hour, a one-eyed cat, a used car, an SUV, a UFO",
    "1girl, BREAK, 1girl, red hair, BREAK, red hair",
    '{"scene": {"place": "a {quiet} harbour"}, "list": ["a", "b"]}',
    "shirt tucked in, lights on",
    "a 80s poster, type a, blood type a",
])
def test_leaves_good_prompts_alone(text):
    assert said(text) == []


def test_says_when_text_does_not_suit_the_model():
    assert "Pony" in said("score_9, a cat", family="illustrious")[0]
    assert said("score_9, a cat", family="pony") == []
    assert said("masterpiece, score_7, a cat", family="anima") == []
    assert said("score_9, a cat") == []
    assert "negative" in said("A cat sleeps on a sofa.", "blurry", family="flux")[0]
    assert "masterpiece" in said("masterpiece, a cat on a sofa", family="flux")[0]
    assert "weight" in said("A cat with (red eyes:1.3).", family="zimage")[0]
    assert "negative" in said("blurry, a cat", "blurry, lowres")[0]


def test_counts_over_runs_and_skips_cleaned_text():
    res = RunResult(outputs=[
        {"node": "A", "cleaned": True, "frames": [{"frame": 0, "positive": "the the"}]},
        {"node": "B", "frames": [{"frame": 0, "positive": "the the cat"},
                                 {"frame": 1, "positive": "a cat"}]}])
    got = prompt_check.hints([res, res])
    assert len(got) == 1
    assert got[0]["prompts"] == 2 and got[0]["of"] == 4 and "the the cat" in got[0]["example"]


def test_a_run_points_mistakes_out_and_a_comparison_only_new_ones(tmp_path):
    wf = tmp_path / "w.json"
    wf.write_text(json.dumps(flow([sky("r1"), wear("r2")], template="a old $sky, $wear")))
    a = Agent()
    assert "a old" in json.dumps(a.run(str(wf), runs=3)["look_at"])
    done = a.edit(str(wf), [{"op": "set_widget", "node": "Out", "widget": "template",
                             "value": "a old $sky, (wearing $wear"}])
    res = a.run(done["written"], runs=3, against="original")
    told = json.dumps([h["problem"] for h in res["look_at"]])
    assert "without its" in told and "a old" not in told


# ── the library by content ───────────────────────────────────────────────


@pytest.fixture()
def lib(tmp_path, monkeypatch) -> Agent:
    from engine.db.connection import get_connection
    from engine.db.migrations import migrate
    from engine.db.repositories import BundleRepository, ModuleRepository

    path = tmp_path / "library.db"
    monkeypatch.setenv("WP_DB_PATH", os.fspath(path))
    conn = get_connection(path)
    migrate(conn)
    repo = ModuleRepository(conn)
    made = {}
    for name, tags, m in (
        ("Headwear", ["clothing"], wild("aaaa0001", "r", "hat", "straw hat", "knitted beanie",
                                        tags={"straw hat": ["summer"]})),
        ("Beanie colours", [], wild("aaaa0002", "r", "beanie_colour", "red", "blue")),
        ("Weather", [], wild("aaaa0003", "r", "weather", "rain", "@{deadbeef}")),
    ):
        made[name] = repo.create(type="wildcard", name=name, description="", category_id=None,
                                 tags=tags, payload=m["payload"])["id"]
    repo.create(type="fixed_values", name="Style", description="", category_id=None, tags=[],
                payload={"values": [{"id": "v1", "name": "style", "value": "oil painting"}]})
    repo.create(type="combine", name="Line", description="", category_id=None, tags=[],
                payload={"template": "a $hat at dusk", "output_var": "line",
                         "input_vars": ["hat"]})
    BundleRepository(conn).create(name="Winter", description="", children=[])
    conn.commit()
    conn.close()
    return Agent(library_path=os.fspath(path))


def names(a: Agent, query: str, **kw: Any) -> list[str]:
    return [i["name"] for i in a.library("search", query, **kw)["items"]]


def test_search_looks_inside_and_ranks_names_first(lib):
    assert names(lib, "beanie") == ["Beanie colours", "Headwear"]
    hit = lib.library("search", "beanie")["items"][1]
    assert "knitted beanie" in json.dumps(hit["found_in"])
    assert names(lib, "oil painting") == ["Style"] and names(lib, "dusk") == ["Line"]
    assert names(lib, "summer") == ["Headwear"] and names(lib, "clothing") == ["Headwear"]
    assert names(lib, "$hat")[0] == "Headwear"


def test_search_takes_words_in_any_order(lib):
    assert names(lib, "beanie knitted") == ["Headwear"]
    assert names(lib, "colours beanie") == ["Beanie colours"]
    some = lib.library("search", "beanie rocket")
    assert some["items"] and "every word" in some["note"]
    assert lib.library("search", "zzz")["items"] == []


def test_health_says_what_is_wrong_with_the_library(lib):
    res = lib.library("health")
    found = {c["check"]: c for c in res["checks"]}
    assert "Weather" in json.dumps(found["missing_ref"]) and found["missing_ref"]["count"] == 1
    assert "empty_bundle" in found
    assert res["checks"][0]["severity"] == "problem"


# ── a picture that holds its workflow ────────────────────────────────────


def png(path: Path, *chunks: tuple[bytes, bytes]) -> Path:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(
            ">I", zlib.crc32(kind + data))

    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0,
                                                                       0, 0))
                     + b"".join(chunk(k, d) for k, d in chunks)
                     + chunk(b"IDAT", zlib.compress(b"\0\0\0\0")) + chunk(b"IEND", b""))
    return path


def test_a_comfyui_picture_opens_as_its_workflow(tmp_path):
    flow_json = json.dumps(flow([sky("r1"), wear("r2")])).encode()
    for i, (kind, data) in enumerate((
        (b"tEXt", b"workflow\0" + flow_json),
        (b"iTXt", b"workflow\0\0\0\0\0" + flow_json),
        (b"iTXt", b"workflow\0\1\0\0\0" + zlib.compress(flow_json)),
        (b"zTXt", b"workflow\0\0" + zlib.compress(flow_json)),
    )):
        pic = png(tmp_path / f"p{i}.png", (b"tEXt", b"prompt\0{}"), (kind, data))
        a = Agent()
        assert a.inspect(str(pic))["nodes"]
        before = pic.read_bytes()
        res = a.edit(str(pic), [{"op": "set_title", "node": "Out", "title": "Print"}])
        assert res["written"].endswith(f"p{i}.edited.json") and pic.read_bytes() == before
        assert a.check(res["written"])["compared_with"] == str(pic)
        assert "verdict" in a.run(res["written"], runs=2, against="original")
        a.undo(res["written"])


def test_a_picture_without_a_workflow_says_so(tmp_path):
    with pytest.raises(ToolProblem, match="no workflow"):
        Agent().inspect(str(png(tmp_path / "a.png", (b"tEXt", b"prompt\0{}"))))
    (tmp_path / "b.png").write_bytes(b"not a picture")
    with pytest.raises(ToolProblem, match="PNG"):
        Agent().inspect(str(tmp_path / "b.png"))
    bomb = b"workflow\0\0" + zlib.compress(b"a" * (picture.MAX_TEXT + 10))
    with pytest.raises(ToolProblem, match="large"):
        Agent().inspect(str(png(tmp_path / "c.png", (b"zTXt", bomb))))
    with pytest.raises(ToolProblem, match="json"):
        Agent().edit(str(png(tmp_path / "d.png", (
            b"tEXt", b"workflow\0" + json.dumps(flow([sky("r1")])).encode()))),
            [{"op": "set_title", "node": "Out", "title": "x"}], replace=True,
            out=str(tmp_path / "d.png"))


# ── the server ───────────────────────────────────────────────────────────


def _call(agent: Agent, *calls: tuple[str, dict[str, Any]]) -> tuple[list[Any], list[Any]]:
    import asyncio

    pytest.importorskip("mcp")
    from mcp import Client

    from wp_agent.server import build

    async def go() -> tuple[list[Any], list[Any]]:
        async with Client(build(agent)) as client:
            tools = (await client.list_tools()).tools
            return tools, [await client.call_tool(n, a) for n, a in calls]

    return asyncio.run(go())


def test_reading_tools_are_marked_read_only():
    tools, _ = _call(Agent())
    marks = {t.name: t.annotations for t in tools}
    reads = {n for n, m in marks.items() if m and m.read_only_hint}
    assert {t.name for t in tools} - reads == {
        "wp_workflow_edit", "wp_workflow_undo", "wp_library_write"}
    assert all(m.open_world_hint is False for m in marks.values())
    assert marks["wp_workflow_edit"].destructive_hint is False


def test_a_wrong_call_gets_a_useful_answer(tmp_path):
    wf = tmp_path / "w.json"
    wf.write_text(json.dumps(flow([sky("r1"), wear("r2")])))
    shutil.copy(wf, tmp_path / "x.json")
    _, got = _call(
        Agent(),
        ("wp_guide", {"topic": "swiches"}),
        ("wp_guide", {"topic": "Constraints"}),
        ("wp_workflow_run", {"workflow": str(wf), "runs": 9999, "show": "sky"}),
        ("wp_workflow_edit", {"workflow": str(wf), "ops": {
            "op": "set_title", "node": "Out", "title": "Print"}}),
        ("wp_library", {"action": "find"}),
    )
    texts = [g.content[0].text for g in got]
    assert got[0].is_error and "switches" in texts[0] and "validation" not in texts[0]
    assert not got[1].is_error and '"constraint"' in texts[1].replace("'", '"')
    assert not got[2].is_error and "500" in texts[2] and "asked" in texts[2]
    assert not got[3].is_error
    assert got[4].is_error and "search, read" in texts[4] and "validation" not in texts[4]


def test_the_command_line_reads_pictures_and_points_mistakes_out(tmp_path, capsys):
    from wp_agent.__main__ import main

    data = flow([sky("r1"), wear("r2")], template="a old $sky, $wear")
    pic = png(tmp_path / "p.png", (b"tEXt", b"workflow\0" + json.dumps(data).encode()))
    assert main(["run", str(pic)]) == 0
    assert "Look at:" in capsys.readouterr().out


def test_the_example_workflows_have_nothing_to_point_out():
    for wf in sorted((Path(__file__).resolve().parents[2] / "example_workflows").glob("*.json")):
        assert Agent().run(str(wf), runs=5).get("look_at") is None, wf.name

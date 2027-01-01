"""Agent tools (`wp_agent.tools` / `edit` / `explain` / `guide` / `library`)
and the MCP server that wraps them."""

from __future__ import annotations

import asyncio
import copy
import json
import os
import re
import shutil
import sys
from pathlib import Path
from typing import Any

import pytest

from wp_agent import edit as edit_mod
from wp_agent.checks import render_findings, structure_findings
from wp_agent.guide import CARDS, EXAMPLES
from wp_agent.runner import run_workflow
from wp_agent.tools import Agent, ToolProblem
from wp_agent.workflow import load_workflow, load_workflow_file

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts" / "example_workflows"))
from graph import TEMPLATES, Workflow  # noqa: E402
from packs import context_value, fixed  # noqa: E402

UID12 = re.compile(r"^[0-9a-f]{12}$")


# ── fixtures ─────────────────────────────────────────────────────────────


def _module(repo: Any, kind: str, name: str, payload: dict[str, Any]) -> str:
    return repo.create(
        type=kind, name=name, description="", category_id=None, tags=[], payload=payload
    )["id"]


@pytest.fixture()
def lib_path(tmp_path, monkeypatch) -> Path:
    from engine.db.connection import get_connection
    from engine.db.migrations import migrate
    from engine.db.repositories import BundleRepository, ModuleRepository

    path = tmp_path / "library.db"
    monkeypatch.setenv("WP_DB_PATH", os.fspath(path))
    conn = get_connection(path)
    migrate(conn)
    mods, bundles = ModuleRepository(conn), BundleRepository(conn)
    ids = {
        "hair": _module(
            mods,
            "wildcard",
            "Hair",
            {
                "var_binding": "hair",
                "sub_categories": [],
                "options": [
                    {"id": "h1", "value": "red hair", "weight": 1},
                    {"id": "h2", "value": "black hair", "weight": 1},
                ],
            },
        ),
        "mood": _module(
            mods,
            "wildcard",
            "Mood",
            {
                "var_binding": "mood",
                "sub_categories": ["soft", "bold"],
                "options": [
                    {"id": "m1", "value": "calm", "weight": 1, "sub_categories": ["soft"]},
                    {"id": "m2", "value": "furious", "weight": 1, "sub_categories": ["bold"]},
                ],
            },
        ),
        "weather": _module(
            mods,
            "wildcard",
            "Weather",
            {
                "var_binding": "weather",
                "sub_categories": ["wet", "dry"],
                "options": [
                    {"id": "w1", "value": "rain", "weight": 1, "sub_categories": ["wet"]},
                    {"id": "w2", "value": "sun", "weight": 1, "sub_categories": ["dry"]},
                ],
            },
        ),
    }
    ids["rule"] = _module(
        mods,
        "constraint",
        "Mood → Weather",
        {
            "source_wildcard_id": ids["mood"],
            "target_wildcard_id": ids["weather"],
            "exceptions": [],
            "matrix": {"bold": {"dry": {"mode": "exclude", "factor": 0}}},
        },
    )
    ids["scene"] = _module(
        mods,
        "combine",
        "Scene",
        {"template": "$mood, $hair", "output_var": "scene", "input_vars": ["mood", "hair"]},
    )
    full = {k: mods.get(v) for k, v in ids.items()}

    def child(k: str) -> dict[str, Any]:
        m = full[k]
        return {
            "id": m["id"],
            "type": m["type"],
            "enabled": True,
            "meta": {"name": m["name"], "library_name": m["name"]},
            "entries": [],
            "payload": m["payload"],
        }

    feel = bundles.create(name="Feel", children=[child("mood"), child("rule"), child("weather")])
    look = bundles.create(
        name="Look", children=[child("hair"), {"id": feel["id"], "type": "bundle", "name": "Feel"}]
    )
    ids["feel"], ids["look"] = feel["id"], look["id"]
    conn.close()
    (tmp_path / "ids.json").write_text(json.dumps(ids))
    return path


@pytest.fixture()
def ids(lib_path) -> dict[str, str]:
    return json.loads((lib_path.parent / "ids.json").read_text())


def _workflow(tmp_path: Path, body: str = "", template: str = "$scene") -> Path:
    wf = Workflow("t")
    ctx = wf.add(
        "WP_Context",
        (0, 0),
        (400, 300),
        title="Main",
        widgets={"seed": 1, "wp_modules": body or json.dumps({"version": 1, "modules": []})},
    )
    asm = wf.add(
        "WP_PromptAssembler",
        (500, 0),
        title="Out",
        widgets={"template": template, "negative_template": ""},
    )
    wf.link(ctx, "context", asm, "context")
    path = tmp_path / "wf.json"
    wf.save(path, (1, 0, 0))
    return path


def _body(data: dict[str, Any], node: str = "Main") -> dict[str, Any]:
    n = edit_mod.find_node(data, node)
    return edit_mod.Body(n).data


def _read(path: str | Path) -> dict[str, Any]:
    return json.loads(Path(path).read_text())


def _errors(data: dict[str, Any]) -> list[Any]:
    return [f for f in structure_findings(load_workflow(data)) if f.severity == "error"]


def _agent(lib_path: Path, **kw: Any) -> Agent:
    return Agent(library_path=os.fspath(lib_path), **kw)


# ── guide + library ──────────────────────────────────────────────────────


def test_card_examples_pass_the_engine():
    import engine.modules  # noqa: F401
    from engine.modules.dispatcher import get_handler

    for kind, payload in EXAMPLES.items():
        filled = copy.deepcopy(payload)
        edit_mod.fill_ids(kind, filled)
        get_handler(kind).validate_payload(filled)
    assert set(EXAMPLES) <= set(CARDS) and "payloads" in CARDS
    for kind in EXAMPLES:
        assert json.dumps(EXAMPLES[kind]) in CARDS["payloads"]["text"]


def test_tools_fill_missing_ids_and_read_workflow_rows(lib_path, ids, tmp_path):
    wf = _workflow(tmp_path)
    a = _agent(lib_path)
    payload = {"var_binding": "angle", "options": [{"value": "low angle"}, {"value": "high angle"}]}
    out = a.edit(str(wf), [{"op": "add_module", "node": "Main", "kind": "wildcard",
                            "name": "Angle", "payload": payload, "position": "end"}])
    edited = _read(out["written"])
    row = next(m for m in _body(edited)["modules"] if (m.get("meta") or {}).get("name") == "Angle")
    opt_ids = [o["id"] for o in row["payload"]["options"]]
    assert len(set(opt_ids)) == 2 and all(re.match(r"^[0-9a-f]{8}$", i) for i in opt_ids)
    found = a.library("read", item_id=row["_uid"], workflow=out["written"])
    assert found["rows"][0]["name"] == "Angle" and found["rows"][0]["payload"]["options"]
    with pytest.raises(ToolProblem, match="workflow=<file>"):
        a.library("read", item_id="ffffffff")
    assert a.guide(page="ids")["topic"] == "ids"


def test_guide_cards_pages_and_search(lib_path):
    a = _agent(lib_path)
    start = a.guide()
    assert start["topic"] == "start" and set(start["topics"]) == {*CARDS, "docs"}
    assert "topic=payloads" in start["next"]
    for topic, c in CARDS.items():
        for pid in c["docs"]:
            assert a.guide(page=pid)["text"], (topic, pid)
    assert a.guide(search="constraint target reach")["results"]
    with pytest.raises(ToolProblem, match="Topics"):
        a.guide("nope")


def test_library_search_read_vars(lib_path, ids):
    a = _agent(lib_path)
    found = a.library("search", "hair")
    assert [i["name"] for i in found["items"]][:1] == ["Hair"]
    rule = a.library("read", item_id=ids["rule"])
    assert rule["source"].startswith("Mood") and rule["target"].startswith("Weather")
    assert a.library("read", item_id=ids["look"])["children"][1]["kind"] == "bundle"
    v = a.library("vars", var="$hair")["vars"]["hair"]
    assert any("Hair" in w for w in v["writers"]) and any("Scene" in r for r in v["readers"])
    with pytest.raises(ToolProblem, match="search"):
        a.library("read", item_id="ffffffff")


def test_missing_library_says_how_to_fix(tmp_path):
    with pytest.raises(ToolProblem, match="WP_DB_PATH"):
        Agent(library_path=os.fspath(tmp_path / "none.db")).library("search")


# ── edits ────────────────────────────────────────────────────────────────


def test_add_module_writes_a_new_file(lib_path, ids, tmp_path):
    wf = _workflow(tmp_path)
    before = wf.read_text()
    a = _agent(lib_path)
    res = a.edit(
        os.fspath(wf),
        [
            {"op": "add_module", "node": "Main", "id": ids["mood"]},
            {"op": "add_module", "node": "Main", "id": ids["hair"]},
            {"op": "add_module", "node": "Main", "id": ids["scene"]},
        ],
    )
    assert wf.read_text() == before  # the input is never touched
    assert res["applied"] == 3 and res["written"].endswith("wf.edited.json")
    rows = _body(_read(res["written"]))["modules"]
    assert [r["meta"]["name"] for r in rows] == ["Mood", "Hair", "Scene"]
    assert all(UID12.match(r["_uid"]) for r in rows) and len({r["_uid"] for r in rows}) == 3
    assert rows[0]["payload"]["var_binding"] == "mood" and rows[0]["payload_hash"]
    out = run_workflow(load_workflow_file(res["written"]))
    assert not out.errors
    again = a.edit(
        res["written"], [{"op": "add_module", "node": "Main", "id": ids["mood"]}]
    )
    assert again["written"] == res["written"]  # chained edits keep one copy
    assert len(_body(_read(res["written"]))["modules"]) == 4
    assert not (tmp_path / "wf.edited.edited.json").exists() and wf.read_text() == before


def test_second_copy_gets_its_own_binding(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    res = a.edit(
        os.fspath(_workflow(tmp_path, template="$hair $hair_2")),
        [
            {"op": "add_module", "node": "Main", "id": ids["hair"]},
            {"op": "add_module", "node": "Main", "id": ids["hair"]},
        ],
    )
    rows = _body(_read(res["written"]))["modules"]
    assert rows[1]["instance"]["variable_binding"] == "hair_2"
    assert "hair_2" in res["done"][1]


# The order mistake is a canvas warning (Node checks); CI's frontend job builds
# them and runs this with WP_AGENT_REQUIRE_NODE so it can't skip there.
@pytest.mark.skipif(
    not (shutil.which("node") and (ROOT / "wp_agent" / "checks.mjs").is_file())
    and not os.environ.get("WP_AGENT_REQUIRE_NODE"),
    reason="needs node + wp_agent/checks.mjs (pnpm build:agent)",
)
def test_edit_that_breaks_order_is_refused(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    wf = os.fspath(_workflow(tmp_path))
    first = a.edit(
        wf,
        [
            {"op": "add_module", "node": "Main", "id": i}
            for i in (ids["mood"], ids["hair"], ids["scene"])
        ],
    )
    with pytest.raises(ToolProblem, match="would add problems") as exc:
        a.edit(
            first["written"],
            [{"op": "move_module", "node": "Main", "row": "Scene", "position": "start"}],
            out=os.fspath(tmp_path / "bad.json"),
        )
    assert "Nothing was changed" not in str(exc.value)  # the ops ran; the result was refused
    assert not (tmp_path / "bad.json").exists()
    forced = a.edit(
        first["written"],
        [{"op": "move_module", "node": "Main", "row": "Scene", "position": "start"}],
        force=True,
        out=os.fspath(tmp_path / "forced.json"),
    )
    assert forced["new_problems_forced"]


def test_bad_op_names_the_fix(lib_path, tmp_path):
    a = _agent(lib_path)
    with pytest.raises(ToolProblem, match="op 1 .*No row"):
        a.edit(
            os.fspath(_workflow(tmp_path)), [{"op": "remove_module", "node": "Main", "row": "x"}]
        )
    with pytest.raises(ToolProblem, match="must be one of"):
        a.edit(os.fspath(_workflow(tmp_path)), [{"op": "explode"}])
    with pytest.raises(ToolProblem, match="replace=true"):
        wf = _workflow(tmp_path)
        a.edit(
            os.fspath(wf),
            [{"op": "set_widget", "node": "Main", "widget": "seed", "value": 3}],
            out=os.fspath(wf),
        )


def test_inline_module_gets_a_fresh_id_and_is_engine_checked(lib_path, tmp_path):
    a = _agent(lib_path)
    res = a.edit(
        os.fspath(_workflow(tmp_path, template="$style")),
        [
            {
                "op": "add_module",
                "node": "Main",
                "kind": "fixed_values",
                "name": "Style",
                "payload": EXAMPLES["fixed_values"],
            }
        ],
    )
    row = _body(_read(res["written"]))["modules"][0]
    assert re.match(r"^[0-9a-f]{8}$", row["id"]) and row["entries"][0]["variable_name"] == "style"
    with pytest.raises(ToolProblem, match="engine refuses"):
        a.edit(
            os.fspath(_workflow(tmp_path)),
            [{"op": "add_module", "node": "Main", "kind": "combine", "name": "x", "payload": {}}],
        )


def test_add_bundle_with_sub_bundle(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    res = a.edit(
        os.fspath(_workflow(tmp_path, template="$weather $hair")),
        [{"op": "add_bundle", "node": "Main", "id": ids["look"]}],
    )
    data = _read(res["written"])
    body = _body(data)
    names = [r["meta"]["name"] for r in body["modules"]]
    assert names == ["Hair", "Mood", "Mood → Weather", "Weather"]
    outer, inner = body["bundles"]
    assert (outer["start_idx"], outer["end_idx"]) == (0, 3)
    assert (inner["start_idx"], inner["end_idx"]) == (1, 3) and inner["parent_uid"] == outer["_uid"]
    assert inner["_uid"] != outer["_uid"] and inner["library_id"] == ids["feel"]
    assert body["modules"][0]["bundle_origin"] == outer["_uid"]
    assert {r["bundle_origin"] for r in body["modules"][1:]} == {inner["_uid"]}
    assert not _errors(data)
    assert not run_workflow(load_workflow(data)).errors


def test_bundles_stay_whole(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    base = a.edit(
        os.fspath(_workflow(tmp_path, template="$weather $hair")),
        [
            {"op": "add_module", "node": "Main", "id": ids["scene"]},
            {"op": "add_bundle", "node": "Main", "id": ids["look"], "position": "start"},
        ],
        force=True,
    )
    path = base["written"]
    # a row of the sub-bundle can move inside it
    moved = a.edit(
        path,
        [{"op": "move_module", "node": "Main", "row": "Weather", "before": "Mood"}],
        out=os.fspath(tmp_path / "m.json"),
        force=True,
    )
    body = _body(_read(moved["written"]))
    assert [r["meta"]["name"] for r in body["modules"]][:4] == [
        "Hair",
        "Weather",
        "Mood",
        "Mood → Weather",
    ]
    assert not _errors(_read(moved["written"]))
    # a loose row dropped beside a bundle row joins that bundle
    joined = a.edit(
        path,
        [{"op": "move_module", "node": "Main", "row": "Scene", "after": "Hair"}],
        out=os.fspath(tmp_path / "j.json"),
        force=True,
    )
    jb = _body(_read(joined["written"]))
    assert jb["modules"][1]["bundle_origin"] == jb["bundles"][0]["_uid"]
    assert (jb["bundles"][0]["start_idx"], jb["bundles"][0]["end_idx"]) == (0, 4)
    # the whole bundle moves and goes
    mb = a.edit(
        path,
        [{"op": "move_bundle", "node": "Main", "bundle": "Look", "position": "end"}],
        out=os.fspath(tmp_path / "b.json"),
        force=True,
    )
    bb = _body(_read(mb["written"]))
    assert bb["modules"][0]["meta"]["name"] == "Scene" and bb["bundles"][0]["start_idx"] == 1
    assert not _errors(_read(mb["written"]))
    gone = a.edit(
        path,
        [{"op": "remove_bundle", "node": "Main", "bundle": "Look"}],
        out=os.fspath(tmp_path / "g.json"),
        force=True,
    )
    gb = _body(_read(gone["written"]))
    assert [r["meta"]["name"] for r in gb["modules"]] == ["Scene"] and gb["bundles"] == []


def test_a_split_bundle_is_refused(lib_path, ids, tmp_path):
    body = context_value(fixed("A", [("a", "1")]), fixed("B", [("b", "2")]))
    data = json.loads(body)
    data["bundles"] = [
        {
            "_uid": "aaaaaaaaaaaa",
            "library_id": "",
            "start_idx": 0,
            "end_idx": 1,
            "enabled": True,
            "name": "Pair",
        }
    ]
    for m in data["modules"]:
        m["bundle_origin"] = "aaaaaaaaaaaa"
    wf = _workflow(tmp_path, json.dumps(data), template="$a $b")
    a = _agent(lib_path)
    res = a.edit(
        os.fspath(wf),
        [
            {"op": "add_module", "node": "Main", "id": ids["hair"], "position": "end"},
            {"op": "move_module", "node": "Main", "row": "Hair", "after": "A"},
        ],
        force=True,
    )
    pair = _body(_read(res["written"]))["bundles"][0]
    assert (pair["start_idx"], pair["end_idx"]) == (0, 2)  # Hair joined the bundle
    b = edit_mod.Body(edit_mod.find_node(_read(res["written"]), "Main"))
    b.modules.insert(1, b.modules.pop(2))  # B between A and Hair is fine; now pull A out
    b.members["aaaaaaaaaaaa"].remove(b.modules[1]["_uid"])
    with pytest.raises(edit_mod.EditError, match="split bundle"):
        b.write()


def test_add_node_goes_into_the_chain(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    wf = os.fspath(_workflow(tmp_path, template="$hair"))
    res = a.edit(
        wf,
        [
            {"op": "add_node", "type": "WP_Context", "after": "Main", "title": "Second"},
            {"op": "add_module", "node": "Second", "id": ids["hair"]},
        ],
    )
    data = _read(res["written"])
    second = edit_mod.find_node(data, "Second")
    asm = edit_mod.find_node(data, "Out")
    feeds = {(lk[1], lk[3]) for lk in data["links"]}
    assert (1, second["id"]) in feeds and (second["id"], asm["id"]) in feeds
    assert (1, asm["id"]) not in feeds
    main = edit_mod.find_node(data, "Main")
    overlap = not (
        second["pos"][0] >= main["pos"][0] + main["size"][0]
        or second["pos"][1] >= main["pos"][1] + main["size"][1]
    )
    assert not overlap
    result = run_workflow(load_workflow(data))
    assert not result.errors
    assert any(p in ("red hair", "black hair") for p in json.dumps(result.as_dict()).split('"'))


def test_new_nodes_match_what_comfyui_saves():
    for node_type in edit_mod.ADDABLE:
        if node_type not in TEMPLATES:
            continue
        inputs, outputs, values = edit_mod._defaults(node_type)
        real = TEMPLATES[node_type]
        assert [o["name"] for o in outputs] == [o["name"] for o in real["outputs"]], node_type
        sockets = [i["name"] for i in real["inputs"] if "widget" not in i]
        assert [i["name"] for i in inputs] == sockets[: len(inputs)], node_type
        assert len(values) == len(real["widgets_values"]), node_type


def test_set_widget_updates_both_places(lib_path, tmp_path):
    wf = _workflow(tmp_path)
    data = _read(wf)
    node = edit_mod.find_node(data, "Main")
    node["widgets_values_named"] = {"seed": 1}
    wf.write_text(json.dumps(data))
    res = _agent(lib_path).edit(
        os.fspath(wf), [{"op": "set_widget", "node": "Main", "widget": "seed", "value": 9}]
    )
    n = edit_mod.find_node(_read(res["written"]), "Main")
    assert n["widgets_values"][0] == 9 and n["widgets_values_named"]["seed"] == 9


# ── explain + run + test ─────────────────────────────────────────────────


def test_inspect_and_order_explain(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    res = a.edit(
        os.fspath(_workflow(tmp_path, template="$weather")),
        [
            {"op": "add_module", "node": "Main", "id": i}
            for i in (ids["rule"], ids["mood"], ids["weather"])
        ],
        force=True,
    )
    view = a.inspect(res["written"])
    main = next(n for n in view["nodes"] if n["title"] == "Main")
    assert [r["name"] for r in main["rows"]] == ["Mood → Weather", "Mood", "Weather"]
    why = a.order_explain(res["written"], "Main", "Mood → Weather")
    assert why["constraint"]["source"]["used_at"][0]["where"] == "later in this node"
    assert any("source" in p for p in why["problems"])
    good = a.order_explain(res["written"], "Main", "Weather")
    assert good["writes"][0]["read_by"][0]["where"] == "downstream node"


def test_run_tool(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    res = a.edit(
        os.fspath(_workflow(tmp_path, template="$hair")),
        [{"op": "add_module", "node": "Main", "id": ids["hair"]}],
    )
    out = a.run(res["written"], runs=3)
    assert out["runs"] == 3 and "hair" in out["text"]
    assert a.run(res["written"], runs=999)["runs"] == 500  # capped, and says so
    assert a.check(res["written"])["errors"] == 0


def test_test_tool_with_standins(lib_path, ids):
    a = _agent(lib_path)
    out = a.test([ids["mood"], ids["rule"], ids["weather"]], seeds=60, show=["mood", "weather"])
    assert out["runs"] == 60 and set(out["variables"]) == {"mood", "weather"}
    furious = [s for s in out["samples"] if s["vars"]["mood"] == "furious"]
    assert all(s["vars"]["weather"] == "rain" for s in furious)
    looped = a.test([{"bundle": ids["feel"]}], seeds=5, standins=[{"kind": "loop", "count": 2}])
    assert looped["frames"] == 2 and looped["runs"] == 10
    with pytest.raises(ToolProblem, match="Not in the library"):
        a.test(["ffffffff"])
    with pytest.raises(ToolProblem, match="standins"):
        a.test([ids["mood"]], standins=[{"kind": "toggles"}, {"kind": "loop"}])


def test_library_write_is_gated(lib_path, ids):
    with pytest.raises(ToolProblem, match="allow-write"):
        _agent(lib_path).library_write(
            "create_module", "x", "fixed_values", EXAMPLES["fixed_values"]
        )
    a = _agent(lib_path, allow_write=True)
    made = a.library_write("create_module", "Style", "fixed_values", EXAMPLES["fixed_values"])
    assert re.match(r"^[0-9a-f]{8}$", made["id"]) and made["writes"] == ["style"]
    with pytest.raises(ToolProblem, match="engine refuses"):
        a.library_write("create_module", "Bad", "combine", {"template": 3})
    b = a.library_write("create_bundle", "Both", children=[made["id"], ids["feel"]])
    assert b["children"] == 2
    with pytest.raises(ToolProblem, match="one level"):
        a.library_write("create_bundle", "Deep", children=[ids["look"]])


# ── the MCP server ───────────────────────────────────────────────────────


def test_mcp_server_lists_and_calls_tools(lib_path):
    pytest.importorskip("mcp")
    from mcp import Client

    from wp_agent.server import build

    server = build(_agent(lib_path))

    async def go() -> tuple[set[str], Any, Any]:
        async with Client(server) as client:
            tools = {t.name for t in (await client.list_tools()).tools}
            ok = await client.call_tool("wp_guide", {"topic": "order"})
            bad = await client.call_tool("wp_library", {"action": "read", "id": "ffffffff"})
            return tools, ok, bad

    tools, ok, bad = asyncio.run(go())
    assert tools == {
        "wp_guide",
        "wp_library",
        "wp_workflow_inspect",
        "wp_workflow_check",
        "wp_workflow_run",
        "wp_order_explain",
        "wp_workflow_edit",
        "wp_workflow_undo",
        "wp_test",
        "wp_library_write",
    }
    assert not ok.is_error and "one pass" in json.dumps(ok.structured_content)
    assert bad.is_error and "wp_library search" in bad.content[0].text



def test_test_tool_runs_a_standin_between_modules(lib_path, ids):
    a = _agent(lib_path)
    calm = {"standin": {"kind": "values", "values": {"mood": "calm"}}}
    out = a.test([ids["mood"], calm], seeds=20, show=["mood"])
    assert out["runs"] == 20 and set(out["variables"]["mood"]["top"]) == {"calm"}
    assert "standin" in out["stack"][1]
    with pytest.raises(ToolProblem, match="Loop"):
        a.test([ids["mood"], {"standin": {"kind": "loop", "count": 2}}], seeds=2)
    with pytest.raises(ToolProblem, match="module or bundle"):
        a.test([calm])


def test_numbers_in_a_rule_become_the_text_the_engine_stores():
    payload = {"rules": [{"branches": [{
        "condition": {"var": "mood", "op": "equals", "value": 0.5},
        "action": {"target_var": "face", "mode": "replace", "value": 3}}],
        "else": {"action": {"target_var": "face", "mode": "replace", "value": True}}}]}
    edit_mod.fill_ids("derivation", payload)
    rule = payload["rules"][0]
    assert rule["branches"][0]["condition"]["value"] == "0.5"
    assert rule["branches"][0]["action"]["value"] == "3"
    assert rule["else"]["action"]["value"] == "true"
    edit_mod._check_payload("derivation", payload)


def test_plain_text_options_become_options_and_rules_say_their_shape():
    payload = {"options": ["red", "blue", 7]}
    filled = edit_mod.fill_ids("wildcard", payload)
    assert [o["value"] for o in payload["options"]] == ["red", "blue", "7"]
    assert len(filled) == 3
    edit_mod._check_payload("wildcard", payload)
    rules = {"rules": ["if mood is calm set face to soft"]}
    edit_mod.fill_ids("derivation", rules)
    with pytest.raises(edit_mod.EditError, match="target_var"):
        edit_mod._check_payload("derivation", rules)


def test_plain_fixed_values_become_values():
    payload = {"values": ["mood=calm", "$light: soft rim", {"era": 1920}, "no name here"]}
    edit_mod.fill_ids("fixed_values", payload)
    named = [(v.get("name"), v.get("value")) for v in payload["values"][:3]]
    assert named == [("mood", "calm"), ("light", "soft rim"), ("era", "1920")]
    assert all(v.get("id") for v in payload["values"][:3])
    with pytest.raises(edit_mod.EditError, match="must be an object"):
        edit_mod._check_payload("fixed_values", payload)
    whole = {"values": {"mood": "calm", "light": "soft"}}
    edit_mod.fill_ids("fixed_values", whole)
    edit_mod._check_payload("fixed_values", whole)
    assert [v["name"] for v in whole["values"]] == ["mood", "light"]


def test_set_title_renames_a_node(lib_path, tmp_path):
    wf = os.fspath(_workflow(tmp_path))
    res = _agent(lib_path).edit(wf, [
        {"op": "set_title", "node": "Out", "title": "Main prompt"},
        {"op": "set_widget", "node": "Main", "widget": "title", "value": "Scene"},
    ])
    data = _read(res["written"])
    assert edit_mod.find_node(data, "Main prompt")["type"] == "WP_PromptAssembler"
    assert edit_mod.find_node(data, "Scene")["type"] == "WP_Context"


def test_add_render_gives_the_workflow_its_image_half(lib_path, tmp_path):
    wf = os.fspath(_workflow(tmp_path, template="$hair"))
    data = _read(wf)
    before = {f.check: f.severity for f in render_findings(load_workflow(copy.deepcopy(data)))}
    # A warning, not info: agents moved on past an info note (dev run 16/12).
    assert before.get("no_image") == "warning"
    res = _agent(lib_path).edit(wf, [
        {"op": "add_node", "type": "WP_ModelInfo", "title": "Model"},
        {"op": "add_render", "checkpoint": "sdxl.safetensors"},
    ])
    data = _read(res["written"])
    by_type = {n["type"]: n for n in data["nodes"]}
    for t in ("CheckpointLoaderSimple", "CLIPTextEncode", "EmptyLatentImage", "KSampler",
              "VAEDecode", "SaveImage"):
        assert t in by_type, t
    kinds = {(lk[1], lk[3], lk[5]) for lk in data["links"]}
    asm, ckpt = edit_mod.find_node(data, "Out"), by_type["CheckpointLoaderSimple"]
    info = edit_mod.find_node(data, "Model")
    assert (ckpt["id"], info["id"], "MODEL") in kinds
    assert sum(1 for lk in data["links"] if lk[1] == asm["id"] and lk[5] == "STRING") == 2
    after = {f.check for f in render_findings(load_workflow(copy.deepcopy(data)))}
    assert "no_image" not in after and "model_unwired" not in after
    assert not run_workflow(load_workflow(data)).errors
    with pytest.raises(ToolProblem, match="already wired"):
        _agent(lib_path).edit(res["written"], [{"op": "add_render"}])


def test_new_nodes_get_their_drawn_size(lib_path, tmp_path):
    res = _agent(lib_path).edit(os.fspath(_workflow(tmp_path)), [
        {"op": "add_node", "type": "WP_Debug", "title": "Big"}])
    assert edit_mod.find_node(_read(res["written"]), "Big")["size"] == [1080, 320]


# ── the agent runs of 16/12: refused in-between states ────────────────────


def test_a_step_by_step_build_is_not_refused_for_being_unfinished(lib_path, tmp_path):
    wf = os.fspath(_workflow(tmp_path, template="$hair"))
    a = _agent(lib_path)
    # A Context with nothing reading it yet, and no image half: both only
    # say the workflow isn't finished, so the batch goes through.
    res = a.edit(wf, [{"op": "add_node", "type": "WP_Context", "title": "Extra"}])
    assert res["applied"] == 1
    still = " ".join(res["still_to_do"])
    assert "no_image" in still and "add_render" in res["next"]
    done = a.edit(res["written"], [{"op": "add_render"}])
    assert not any("no_image" in s for s in done.get("still_to_do") or [])


def test_toggle_rows_written_as_a_bare_list_set_their_var(lib_path, tmp_path):
    wf = os.fspath(_workflow(tmp_path, template="$scene, $night"))
    res = _agent(lib_path).edit(wf, [
        {"op": "add_node", "type": "WP_Toggles", "title": "Day-Night Switch"},
        {"op": "set_widget", "node": "Day-Night Switch", "widget": "wp_toggles",
         "value": [{"name": "Night time", "var": "night", "on": False}]},
    ])
    node = edit_mod.find_node(_read(res["written"]), "Day-Night Switch")
    cfg = json.loads(edit_mod.widget_get(node, "wp_toggles"))
    row = cfg["rows"][0]
    assert cfg["mode"] == "any" and row["kind"] == "toggle" and len(row["id"]) == 8
    assert row["var"] == "night" and row["on"] is False
    with pytest.raises(ToolProblem, match="needs a var"):
        _agent(lib_path).edit(wf, [
            {"op": "add_node", "type": "WP_Toggles", "title": "T"},
            {"op": "set_widget", "node": "T", "widget": "wp_toggles",
             "value": {"rows": [{"name": "Rain"}]}}])


def test_a_null_kind_is_read_off_the_payload(lib_path):
    a = _agent(lib_path, allow_write=True)
    made = a.library_write("create_module", "Style", None, EXAMPLES["fixed_values"])
    assert made["writes"] == ["style"]
    assert edit_mod.infer_kind(None, {"options": []}) == "wildcard"
    assert edit_mod.infer_kind("", {"rules": []}) == "derivation"
    assert edit_mod.infer_kind("combine", {"options": []}) == "combine"


def test_a_standin_without_its_wrapper_still_runs(lib_path, ids):
    a = _agent(lib_path)
    out = a.test([ids["mood"], {"kind": "values", "values": {"mood": "calm"}}],
                 seeds=10, show=["mood"])
    assert set(out["variables"]["mood"]["top"]) == {"calm"}
    with pytest.raises(ToolProblem, match="isn't saved yet"):
        a.test([ids["mood"], {"rules": []}])


def test_roots_keep_the_workflow_tools_inside_their_folders(lib_path, tmp_path):
    inside = tmp_path / "task"
    inside.mkdir()
    wf = _workflow(inside)
    outside = _workflow(tmp_path)
    a = Agent(library_path=os.fspath(lib_path), roots=(os.fspath(inside),))
    assert a.inspect(os.fspath(wf))
    with pytest.raises(ToolProblem, match="outside the folders"):
        a.inspect(os.fspath(outside))
    with pytest.raises(ToolProblem, match="outside the folders"):
        a.edit(os.fspath(wf), [{"op": "add_render"}], out=os.fspath(tmp_path / "x.json"))


def test_guessed_names_resolve_or_say_what_is_there(lib_path, ids, tmp_path):
    # 16/12 agent runs: a bare row number, a node type used as a title and a
    # wire into a chain start all failed with errors that named nothing.
    a = _agent(lib_path)
    wf = os.fspath(_workflow(tmp_path, template="$mood $hair"))
    res = a.edit(wf, [
        {"op": "add_module", "node": "Main", "id": ids["mood"]},
        {"op": "add_module", "node": "Main", "id": ids["hair"]},
        {"op": "set_enabled", "node": "Main", "row": "2", "enabled": False},
    ])
    rows = _body(_read(res["written"]))["modules"]
    assert rows[1]["enabled"] is False
    with pytest.raises(ToolProblem, match=r"#1 Mood, #2 Hair"):
        a.edit(res["written"], [{"op": "set_enabled", "node": "Main", "row": "Nope",
                                 "enabled": True}])
    with pytest.raises(ToolProblem, match=r"Main #"):
        a.edit(res["written"], [{"op": "add_module", "node": "Nowhere", "id": ids["mood"]}])
    loop = a.edit(res["written"], [{"op": "add_node", "type": "WP_ContextLoop", "title": "L"}])
    assert edit_mod.find_node(_read(loop["written"]), "wp_contextloop")["type"] == "WP_ContextLoop"
    with pytest.raises(ToolProblem, match="starts a chain"):
        a.edit(loop["written"], [{"op": "wire", "from": "Main", "to": "L"}])


@pytest.mark.skipif(
    not (shutil.which("node") and (ROOT / "wp_agent" / "checks.mjs").is_file())
    and not os.environ.get("WP_AGENT_REQUIRE_NODE"),
    reason="missing_template_variable is a canvas check: needs node + wp_agent/checks.mjs",
)
def test_a_template_ahead_of_its_rows_is_still_to_do(lib_path, ids, tmp_path):
    a = _agent(lib_path)
    wf = os.fspath(_workflow(tmp_path, template="$mood"))
    res = a.edit(wf, [
        {"op": "add_module", "node": "Main", "id": ids["mood"]},
        {"op": "set_widget", "node": "Out", "widget": "template", "value": "$mood, $weather"},
    ])
    assert any("weather" in s for s in res["still_to_do"])


def test_hold_goes_on_the_instance_not_the_payload(lib_path, ids, tmp_path):
    # Agent run of 16/12: seed_scope "hold" written into the payload, where the
    # engine never reads it, so the "held" knight re-rolled every frame.
    a = _agent(lib_path)
    wf = os.fspath(_workflow(tmp_path, template="$hair $look"))
    payload = {**copy.deepcopy(EXAMPLES["wildcard"]), "var_binding": "look",
               "seed_scope": "hold"}
    res = a.edit(wf, [
        {"op": "add_module", "node": "Main", "kind": "wildcard", "name": "Look",
         "payload": payload},
        {"op": "add_module", "node": "Main", "id": ids["hair"],
         "instance": {"seed_scope": "hold"}},
    ])
    rows = _body(_read(res["written"]))["modules"]
    assert "seed_scope" not in rows[0]["payload"]
    assert rows[0]["instance"]["seed_scope"] == "hold" and "moved seed_scope" in res["done"][0]
    assert rows[1]["instance"] == {"seed_scope": "hold"}
    again = a.edit(res["written"], [
        {"op": "set_instance", "node": "Main", "row": "Hair", "fields": {"seed_scope": None}},
    ])
    assert "seed_scope" not in (_body(_read(again["written"]))["modules"][1].get("instance") or {})
    with pytest.raises(ToolProblem, match='"hold"'):
        a.edit(wf, [{"op": "add_module", "node": "Main", "id": ids["hair"],
                     "instance": {"seed_scope": "always"}}])
    with pytest.raises(ToolProblem, match="instance fields"):
        a.edit(wf, [{"op": "add_module", "node": "Main", "id": ids["hair"],
                     "instance": {"hold": True}}])

"""POST /wp/api/test/run — scenario runs against the live library."""
from __future__ import annotations

import json

import pytest

from engine.db.connection import get_connection
from engine.db.repositories import BundleRepository, ModuleRepository


def _seed_library():
    """color ← outfit (nested @ref), plus a bundle holding both."""
    conn = get_connection()
    try:
        repo = ModuleRepository(conn)
        color = repo.create(
            type="wildcard", name="color", description="", category_id=None, tags=[],
            payload={"var_binding": "color", "options": [
                {"id": "o_red", "value": "red", "weight": 1},
                {"id": "o_blue", "value": "blue", "weight": 1},
            ]},
        )
        outfit = repo.create(
            type="wildcard", name="outfit", description="", category_id=None, tags=[],
            payload={"var_binding": "outfit", "options": [
                {"id": "o_dress", "value": f"@{{{color['id']}}} dress", "weight": 1},
            ]},
        )
        phrase = repo.create(
            type="combine", name="phrase", description="", category_id=None, tags=[],
            payload={"template": "$who wearing $outfit", "output_var": "phrase"},
        )
        bundle = BundleRepository(conn).create(
            name="look",
            children=[
                {"id": outfit["id"], "type": "wildcard", "enabled": True,
                 "meta": {"name": "outfit"}, "payload": outfit["payload"], "instance": {}},
                {"id": phrase["id"], "type": "combine", "enabled": True,
                 "meta": {"name": "phrase"}, "payload": phrase["payload"], "instance": {}},
            ],
        )
        return color, outfit, phrase, bundle
    finally:
        conn.close()


async def test_nested_refs_resolve_from_the_library(wp_client):
    _, outfit, _, _ = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"module": outfit["id"]}],
        "seeds": {"from": 0, "count": 40},
    })
    assert resp.status == 200
    body = await resp.json()
    counts = body["variables"]["outfit"]["counts"]
    assert set(counts) == {"red dress", "blue dress"}
    assert sum(counts.values()) == 40
    assert body["stack"] == [{
        "index": 0, "kind": "module", "id": outfit["id"], "name": "outfit",
        "type": "wildcard", "uids": ["s0"],
    }]


async def test_same_seeds_give_the_same_result(wp_client):
    """Unlike the old /wp/api/test, every sample runs on its own seed and a
    seed always reproduces."""
    color, *_ = _seed_library()
    req = {"stack": [{"module": color["id"]}], "seeds": {"from": 100, "count": 50}}
    a = await (await wp_client.post("/wp/api/test/run", json=req)).json()
    b = await (await wp_client.post("/wp/api/test/run", json=req)).json()
    assert a["variables"] == b["variables"]
    assert len(a["variables"]["color"]["counts"]) == 2


async def test_bundle_expands_with_origin_and_pins(wp_client):
    _, _, _, bundle = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"bundle": bundle["id"]}],
        "pins": {"$who": "a fox"},
        "seeds": {"list": [1, 2, 3]},
    })
    body = await resp.json()
    assert body["pins"] == {"who": "a fox"}
    assert body["stack"][0]["uids"] == ["s0.0", "s0.1"]
    phrases = body["variables"]["phrase"]["counts"]
    assert all(p.startswith("a fox wearing ") and p.endswith(" dress") for p in phrases)
    trace = body["samples"][0]["trace"]
    assert [r["_uid"] for r in trace] == ["s0.0", "s0.1"]
    assert [r["name"] for r in trace] == ["outfit", "phrase"]


async def test_nested_bundle_expands_inline(wp_client):
    """A bundle child that references another bundle runs that bundle's
    modules, the way inserting it on the canvas does."""
    color, _, _, inner = _seed_library()
    conn = get_connection()
    try:
        outer = BundleRepository(conn).create(name="outer", children=[
            {"id": color["id"], "type": "wildcard", "enabled": True,
             "meta": {"name": "color"}, "payload": color["payload"], "instance": {}},
            {"id": inner["id"], "type": "bundle", "name": "look"},
            {"id": "0badf00d", "type": "bundle", "name": "gone"},
        ])
    finally:
        conn.close()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"bundle": outer["id"]}],
        "pins": {"who": "a fox"},
        "seeds": {"from": 0, "count": 3},
    })
    body = await resp.json()
    assert body["stack"][0]["uids"] == ["s0.0", "s0.1.0", "s0.1.1"]
    trace = body["samples"][0]["trace"]
    assert [r["name"] for r in trace] == ["color", "outfit", "phrase"]
    assert all(p.startswith("a fox wearing ") for p in body["variables"]["phrase"]["counts"])


async def test_disabled_items_are_skipped(wp_client):
    color, outfit, *_ = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"module": color["id"], "enabled": False}, {"module": outfit["id"]}],
        "seeds": {"from": 0, "count": 5},
    })
    body = await resp.json()
    assert "color" not in body["variables"]
    assert body["samples"][0]["trace"][0]["status"] == "skipped_disabled"


async def test_missing_modules_are_reported_not_fatal(wp_client):
    color, *_ = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"module": "deadbeef"}, {"bundle": "0badf00d"}, {"module": color["id"]}],
        "seeds": {"from": 0, "count": 3},
    })
    assert resp.status == 200
    body = await resp.json()
    assert body["missing"] == [
        {"kind": "module", "id": "deadbeef"},
        {"kind": "bundle", "id": "0badf00d"},
    ]
    assert body["stack"][0]["uids"] == ["s2"]
    assert body["runs"] == 3


async def test_bad_requests_are_400(wp_client):
    color, *_ = _seed_library()
    good = {"module": color["id"]}
    for body in (
        [],
        {"stack": []},
        {"stack": [{"nope": 1}]},
        {"stack": [good], "seeds": {"count": 0}},
        {"stack": [good], "pins": ["x"]},
        {"stack": [good], "sample_limit": -1},
        {"stack": [good], "value_limit": "many"},
    ):
        resp = await wp_client.post("/wp/api/test/run", json=body)
        assert resp.status == 400, body
        assert "error" in await resp.json()


async def test_default_seeds_are_random(wp_client):
    color, *_ = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={"stack": [{"module": color["id"]}]})
    body = await resp.json()
    assert body["runs"] == 100
    assert len({s["seed"] for s in body["samples"]}) == 100


async def test_track_returns_per_seed_values(wp_client):
    color, *_ = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"module": color["id"]}],
        "seeds": {"from": 0, "count": 4},
        "track": ["color"], "track_limit": 2,
    })
    body = await resp.json()
    assert body["tracked"]["seeds"] == [0, 1]
    assert all(v in ("red", "blue") for v in body["tracked"]["values"]["color"])


async def test_bad_track_is_rejected(wp_client):
    color, *_ = _seed_library()
    for bad in ({"track": "color"}, {"track": [""]}, {"track": ["a"] * 9}, {"track_limit": 5000}):
        resp = await wp_client.post("/wp/api/test/run", json={
            "stack": [{"module": color["id"]}], "seeds": {"from": 0, "count": 1}, **bad,
        })
        assert resp.status == 400


async def test_standins_run_every_frame(wp_client):
    color, *_ = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"module": color["id"]}],
        "seeds": {"from": 0, "count": 5},
        "standins": [
            {"kind": "loop", "count": 3},
            {"kind": "toggles", "rows": [{"var": "rain", "on": True}]},
        ],
    })
    assert resp.status == 200
    body = await resp.json()
    assert body["runs"] == 15 and body["frames"] == 3
    assert body["variables"]["rain"]["counts"] == {"true": 15}
    assert body["variables"]["iteration"]["counts"] == {"1": 5, "2": 5, "3": 5}
    assert [s["frame"] for s in body["samples"][:3]] == [0, 1, 2]
    assert body["standins"][0]["kind"] == "loop"


async def test_bad_standin_is_a_400(wp_client):
    color, *_ = _seed_library()
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"module": color["id"]}], "standins": [{"kind": "toggles"}, {"kind": "loop"}],
    })
    assert resp.status == 400
    assert "must come first" in (await resp.json())["error"]


async def test_seeds_standin_use_sets_seed_from(wp_client):
    color, *_ = _seed_library()
    req = {
        "stack": [{"module": color["id"]}],
        "seeds": {"from": 0, "count": 20},
        "standins": [{"kind": "seeds", "rows": [{"name": "pose", "seed": 7}], "use": "pose"}],
    }
    body = await (await wp_client.post("/wp/api/test/run", json=req)).json()
    # Every seed runs on the row's seed, so every run picks the same color.
    assert len(body["variables"]["color"]["counts"]) == 1


async def test_scenarios_save_standins_in_the_stack(wp_client):
    stack = [{"standin": {"kind": "loop", "count": 2}},
             {"standin": {"kind": "toggles", "rows": [{"var": "rain"}]}}]
    resp = await wp_client.post("/wp/api/test/scenarios", json={
        "name": "with stand-ins", "stack": stack,
    })
    assert resp.status in (200, 201)
    got = await resp.json()
    created = got.get("data", got)
    assert created["stack"] == stack
    for bad_stack in (
        [{"standin": {"kind": "loop", "count": 0}}],
        [{"standin": {"kind": "values", "values": {}}}, {"standin": {"kind": "loop"}}],
    ):
        bad = await wp_client.post("/wp/api/test/scenarios",
                                   json={"name": "bad", "stack": bad_stack})
        assert bad.status == 400


def _fixed(name: str, var: str, value: str):
    conn = get_connection()
    try:
        return ModuleRepository(conn).create(
            type="fixed_values", name=name, description="", category_id=None, tags=[],
            payload={"values": [{"id": f"v_{var}", "name": var, "value": value}]},
        )
    finally:
        conn.close()


def _combine(name: str, template: str, out: str):
    conn = get_connection()
    try:
        return ModuleRepository(conn).create(
            type="combine", name=name, description="", category_id=None, tags=[],
            payload={"template": template, "output_var": out},
        )
    finally:
        conn.close()


async def test_a_standin_between_modules_runs_in_order(wp_client):
    mood = _fixed("mood", "mood", "calm")
    line = _combine("line", "a $mood day", "line")
    early = _combine("early", "felt $mood", "early")
    body = await (await wp_client.post("/wp/api/test/run", json={
        "stack": [
            {"module": mood["id"]},
            {"module": early["id"]},
            # overwrites what the module above wrote, before `line` reads it
            {"standin": {"kind": "values", "values": {"mood": "stormy"}}},
            {"module": line["id"]},
        ],
        "seeds": {"from": 0, "count": 3},
    })).json()
    assert body["variables"]["early"]["counts"] == {"felt calm": 3}
    assert body["variables"]["line"]["counts"] == {"a stormy day": 3}
    assert [r["kind"] for r in body["stack"]] == ["module", "module", "standin", "module"]
    # the trace covers both parts of the stack
    trace_ids = [t["id"] for t in body["samples"][0]["trace"]][:3]
    assert trace_ids == [mood["id"], early["id"], line["id"]]


async def test_a_module_after_a_standin_overwrites_it(wp_client):
    mood = _fixed("mood", "mood", "calm")
    body = await (await wp_client.post("/wp/api/test/run", json={
        "stack": [{"standin": {"kind": "toggles", "rows": [{"var": "mood", "on": True}]}},
                  {"module": mood["id"]}],
        "seeds": {"from": 0, "count": 2},
    })).json()
    assert body["variables"]["mood"]["counts"] == {"calm": 2}


async def test_injector_standin_between_modules_with_template_and_negative(wp_client):
    line = _combine("line", "$subject on a hill", "line")
    rows = {"version": 1, "rows": [{
        "id": "r1", "kind": "socket", "slot_name": "input_0", "binding": "subject",
        "enabled": True, "template": "a $input_0", "negative": "blurry $input_0",
    }]}
    body = await (await wp_client.post("/wp/api/test/run", json={
        "stack": [
            {"standin": {"kind": "injector", "config": rows, "inputs": {"input_0": "fox"}}},
            {"module": line["id"]},
        ],
        "seeds": {"from": 0, "count": 1},
    })).json()
    assert body["variables"]["subject"]["counts"] == {"a fox": 1}
    assert body["variables"]["line"]["counts"] == {"a fox on a hill": 1}
    assert "blurry fox" in json.dumps(body["samples"][0]["negatives"])


async def test_loop_frames_reach_a_standin_between_modules(wp_client):
    mood = _fixed("mood", "mood", "calm")
    line = _combine("line", "$mood $speed", "line")
    toggles = {"mode": "any", "rows": [{
        "kind": "slider", "id": "s1", "var": "speed", "value": 1, "min": 0, "max": 9,
        "decimals": 0, "frames": {"1": 5},
    }]}
    body = await (await wp_client.post("/wp/api/test/run", json={
        "stack": [
            {"standin": {"kind": "loop", "count": 2}},
            {"module": mood["id"]},
            {"standin": {"kind": "slider", "config": toggles}},
            {"module": line["id"]},
        ],
        "seeds": {"from": 0, "count": 2},
    })).json()
    assert body["variables"]["line"]["counts"] == {"calm 1": 2, "calm 5": 2}


async def test_a_loop_standin_must_be_first(wp_client):
    mood = _fixed("mood", "mood", "calm")
    resp = await wp_client.post("/wp/api/test/run", json={
        "stack": [{"module": mood["id"]}, {"standin": {"kind": "loop", "count": 2}}],
    })
    assert resp.status == 400


async def test_import_standins_from_a_workflow(wp_client):
    toggles = {"mode": "any", "rows": [{"kind": "toggle", "id": "t1", "var": "rain", "on": True,
                                        "negative": "sunny"}]}
    rows = {"version": 1, "rows": [{"id": "r1", "kind": "socket", "slot_name": "input_0",
                                    "binding": "subject", "enabled": True}]}
    workflow = {
        "nodes": [
            {"id": 1, "type": "WP_Toggles", "title": "Weather", "mode": 0,
             "inputs": [{"name": "upstream", "type": "PIPELINE_CONTEXT", "link": None}],
             "outputs": [], "widgets_values": [json.dumps(toggles)]},
            {"id": 2, "type": "PrimitiveStringMultiline", "mode": 0, "inputs": [],
             "outputs": [{"name": "STRING", "type": "STRING", "links": [1]}],
             "widgets_values": ["a fox"]},
            {"id": 3, "type": "WP_ContextInjector", "mode": 4,
             "inputs": [{"name": "upstream", "type": "PIPELINE_CONTEXT", "link": None},
                        {"name": "input_0", "type": "*", "link": 1}],
             "outputs": [], "widgets_values": [json.dumps(rows)]},
            {"id": 4, "type": "WP_Context", "mode": 0, "inputs": [], "outputs": [],
             "widgets_values": [0, "fixed", "{}"]},
        ],
        "links": [[1, 2, 0, 3, 1, "STRING"]],
    }
    resp = await wp_client.post("/wp/api/test/standins/import", json={"workflow": workflow})
    assert resp.status == 200
    got = await resp.json()
    nodes = got.get("data", got)["nodes"]
    assert [n["kind"] for n in nodes] == ["toggles", "injector"]
    assert nodes[0]["spec"]["config"] == toggles and nodes[0]["title"] == "Weather"
    assert nodes[1]["spec"]["inputs"] == {"input_0": "a fox"} and nodes[1]["off"] is True
    # the imported specs run as they are
    line = _combine("line", "$subject in the $rain", "line")
    body = await (await wp_client.post("/wp/api/test/run", json={
        "stack": [{"standin": n["spec"]} for n in nodes] + [{"module": line["id"]}],
        "seeds": {"from": 0, "count": 1},
    })).json()
    assert body["variables"]["line"]["counts"] == {"a fox in the true": 1}
    bad = await wp_client.post("/wp/api/test/standins/import", json={"workflow": {"x": 1}})
    assert bad.status == 400


async def test_standins_import_never_opens_a_file(wp_client, tmp_path):
    """A string used to be opened as a path: any caller could read workflows
    off the disk and learn which files exist."""
    secret = tmp_path / "secret.json"
    secret.write_text(json.dumps({"nodes": [
        {"id": 1, "type": "WP_Toggles", "inputs": [], "outputs": [],
         "widgets_values": [json.dumps({"rows": [{"var": "secret", "on": True}]})]},
    ], "links": []}), encoding="utf-8")
    answers = set()
    for sent in (str(secret), str(tmp_path / "missing.json"), str(tmp_path), "/etc/passwd",
                 r"\\somewhere\share\x.json", secret.read_text(encoding="utf-8"), [str(secret)]):
        resp = await wp_client.post("/wp/api/test/standins/import", json={"workflow": sent})
        assert resp.status == 400
        answers.add(await resp.text())
    assert len(answers) == 1  # nothing tells a file that is there from one that isn't


def test_load_workflow_takes_no_path(tmp_path):
    from wp_agent.workflow import WorkflowError, load_workflow

    path = tmp_path / "wf.json"
    path.write_text('{"nodes": [], "links": []}', encoding="utf-8")
    for given in (path, str(path)):
        with pytest.raises(WorkflowError):
            load_workflow(given)

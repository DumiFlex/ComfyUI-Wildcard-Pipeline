"""POST /wp/api/test/run — scenario runs against the live library."""
from __future__ import annotations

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


async def test_scenarios_save_their_standins(wp_client):
    standins = [{"kind": "loop", "count": 2}, {"kind": "toggles", "rows": [{"var": "rain"}]}]
    resp = await wp_client.post("/wp/api/test/scenarios", json={
        "name": "with stand-ins", "standins": standins,
    })
    assert resp.status in (200, 201)
    created = (await resp.json())["data"] if "data" in await resp.json() else await resp.json()
    assert created["standins"] == standins
    bad = await wp_client.post("/wp/api/test/scenarios", json={
        "name": "bad", "standins": [{"kind": "loop", "count": 0}],
    })
    assert bad.status == 400

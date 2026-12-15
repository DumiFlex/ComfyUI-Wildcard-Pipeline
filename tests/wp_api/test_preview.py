"""Tests for /wp/api/preview/resolve — RNG-faithful chain preview."""


async def test_preview_empty_chain_returns_empty(wp_client):
    resp = await wp_client.post("/wp/api/preview/resolve", json={"chain": []})
    assert resp.status == 200
    body = await resp.json()
    assert body == {"resolved": {}, "axes": {}, "negatives": {}}


async def test_preview_resolves_fixed_values_module(wp_client):
    """A fixed_values module's entries surface as resolved bindings."""
    chain = [[
        {
            "id": "abcdef00",
            "type": "fixed_values",
            "enabled": True,
            "meta": {"name": "stub"},
            "entries": [],
            "payload": {
                "values": [
                    {"id": "v0", "name": "style", "value": "noir"},
                    {"id": "v1", "name": "subject", "value": "fox"},
                ],
            },
        },
    ]]
    resp = await wp_client.post(
        "/wp/api/preview/resolve",
        json={"chain": chain, "seed": 42},
    )
    assert resp.status == 200
    body = await resp.json()
    assert body["resolved"]["style"] == "noir"
    assert body["resolved"]["subject"] == "fox"


async def test_preview_seed_42_is_deterministic_across_calls(wp_client):
    """Same seed + same chain → identical resolved map every call."""
    chain = [[
        {
            "id": "abcdef00",
            "type": "wildcard",
            "enabled": True,
            "meta": {"name": "color"},
            "entries": [],
            "payload": {
                "var_binding": "color",
                "options": [
                    {"id": "o1", "value": "red",   "weight": 1},
                    {"id": "o2", "value": "blue",  "weight": 1},
                    {"id": "o3", "value": "green", "weight": 1},
                ],
            },
        },
    ]]
    r1 = await wp_client.post("/wp/api/preview/resolve", json={"chain": chain, "seed": 42})
    r2 = await wp_client.post("/wp/api/preview/resolve", json={"chain": chain, "seed": 42})
    body1, body2 = await r1.json(), await r2.json()
    assert body1["resolved"] == body2["resolved"]
    assert body1["resolved"]["color"] in {"red", "blue", "green"}


async def test_preview_chains_upstream_to_downstream(wp_client):
    """Earlier chain step's bindings feed into later steps' ctx."""
    chain = [
        # Step 1: writes $base
        [{
            "id": "11111111",
            "type": "fixed_values",
            "enabled": True,
            "meta": {"name": "s1"},
            "entries": [],
            "payload": {"values": [{"id": "v0", "name": "base", "value": "wide"}]},
        }],
        # Step 2: writes $combo from $base via combine module
        [{
            "id": "22222222",
            "type": "combine",
            "enabled": True,
            "meta": {"name": "s2"},
            "entries": [],
            "payload": {"output_var": "combo", "template": "$base shot", "input_vars": ["base"]},
        }],
    ]
    resp = await wp_client.post("/wp/api/preview/resolve", json={"chain": chain, "seed": 42})
    body = await resp.json()
    assert body["resolved"]["base"] == "wide"
    assert body["resolved"]["combo"] == "wide shot"


async def test_preview_invalid_body_400(wp_client):
    resp = await wp_client.post("/wp/api/preview/resolve", data="not json")
    assert resp.status == 400


async def test_preview_chain_must_be_list(wp_client):
    resp = await wp_client.post("/wp/api/preview/resolve", json={"chain": "nope"})
    assert resp.status == 400


async def test_preview_multi_pick_returns_listvar_shape(wp_client):
    """SP2a: a multi-pick wildcard binds a ListVar. The endpoint must NOT 500
    on the dataclass — it serialises it as {"items": [...], "sep": ...} so the
    TS preview can join (bare $name) or index ($name.K) it like the engine."""
    chain = [[
        {
            "id": "abcdef00",
            "type": "wildcard",
            "enabled": True,
            "meta": {"name": "color"},
            "entries": [],
            "instance": {"pick_min": 2, "pick_max": 2, "pick_separator": ", "},
            "payload": {
                "var_binding": "color",
                "options": [
                    {"id": "o1", "value": "red", "weight": 1},
                    {"id": "o2", "value": "blue", "weight": 1},
                    {"id": "o3", "value": "green", "weight": 1},
                ],
            },
        },
    ]]
    resp = await wp_client.post("/wp/api/preview/resolve", json={"chain": chain, "seed": 42})
    assert resp.status == 200
    body = await resp.json()
    val = body["resolved"]["color"]
    assert isinstance(val, dict)
    assert val["sep"] == ", "
    assert len(val["items"]) == 2
    assert set(val["items"]).issubset({"red", "blue", "green"})


async def test_preview_internals_stripped(wp_client):
    """Engine ctx grows __wp_* internals; the response must not leak them."""
    chain = [[
        {
            "id": "abcdef00",
            "type": "fixed_values",
            "enabled": True,
            "meta": {"name": "stub"},
            "entries": [],
            "payload": {"values": [{"id": "v0", "name": "x", "value": "y"}]},
        },
    ]]
    resp = await wp_client.post("/wp/api/preview/resolve", json={"chain": chain, "seed": 42})
    body = await resp.json()
    assert all(not k.startswith("__") for k in body["resolved"])


async def test_preview_returns_the_rolled_accepts_axes(wp_client):
    """`$var.AXIS` in the assembler preview has to read the tag the preview
    run actually rolled, so the axes table rides beside the values. An option
    with no tag on the axis rolls nothing, which is what renders empty."""
    chain = [[
        {
            "id": "abcdef01",
            "type": "wildcard",
            "enabled": True,
            "meta": {"name": "outfit"},
            "entries": [],
            "payload": {
                "var_binding": "outfit",
                "sub_categories": ["sandals", "boots"],
                "tag_groups": {"SHOES": ["sandals", "boots"]},
                "tag_group_kinds": {"SHOES": "accepts"},
                "options": [
                    {"id": "o1", "value": "jeans", "weight": 1,
                     "sub_categories": ["boots"]},
                ],
            },
        },
        {
            "id": "abcdef02",
            "type": "wildcard",
            "enabled": True,
            "meta": {"name": "hat"},
            "entries": [],
            "payload": {
                "var_binding": "hat",
                "sub_categories": ["sandals"],
                "tag_groups": {"SHOES": ["sandals"]},
                "tag_group_kinds": {"SHOES": "accepts"},
                "options": [{"id": "o1", "value": "cap", "weight": 1}],
            },
        },
    ]]
    resp = await wp_client.post(
        "/wp/api/preview/resolve", json={"chain": chain, "seed": 42},
    )
    body = await resp.json()
    assert body["resolved"]["outfit"] == "jeans"
    assert body["axes"]["outfit"] == {"SHOES": "boots"}
    assert body["axes"]["hat"] == {}


async def test_preview_returns_each_variables_negatives(wp_client):
    """Send-to-negative: the Assembler builds its negative preview locally
    from the variables its template uses, so the table rides along."""
    chain = [[{
        "id": "abcdef03",
        "type": "wildcard",
        "enabled": True,
        "meta": {"name": "hair"},
        "entries": [],
        "payload": {
            "var_binding": "hair",
            "options": [{"id": "o1", "value": "red hair", "weight": 1,
                         "negative": "blonde"}],
        },
    }]]
    resp = await wp_client.post(
        "/wp/api/preview/resolve", json={"chain": chain, "seed": 42},
    )
    body = await resp.json()
    assert body["negatives"]["hair"] == [
        {"text": "blonde", "pick": None, "source": "hair"},
    ]


def _many_colors_chain(binding: str = "color") -> list:
    return [[{
        "id": "abcdef01",
        "type": "wildcard",
        "enabled": True,
        "meta": {"name": binding},
        "entries": [],
        "payload": {
            "var_binding": binding,
            "options": [{"id": f"o{i}", "value": f"c{i}", "weight": 1} for i in range(40)],
        },
    }]]


async def _resolve(wp_client, body):
    resp = await wp_client.post("/wp/api/preview/resolve", json=body)
    assert resp.status == 200
    return (await resp.json())["resolved"]


async def test_preview_step_seeds_follow_each_context(wp_client):
    """`seeds[i]` rolls step i on its own seed: the same as `seed` alone with
    that value, and different seeds give different picks."""
    chain = _many_colors_chain()
    picks = set()
    for s in range(1, 9):
        via_list = await _resolve(wp_client, {"chain": chain, "seed": 42, "seeds": [s]})
        via_seed = await _resolve(wp_client, {"chain": chain, "seed": s})
        assert via_list == via_seed
        picks.add(via_list["color"])
    assert len(picks) > 1


async def test_preview_null_or_missing_step_seed_uses_seed(wp_client):
    chain = _many_colors_chain()
    base = await _resolve(wp_client, {"chain": chain, "seed": 7})
    assert await _resolve(wp_client, {"chain": chain, "seed": 7, "seeds": [None]}) == base
    assert await _resolve(wp_client, {"chain": chain, "seed": 7, "seeds": []}) == base
    assert await _resolve(wp_client, {"chain": chain, "seed": 7, "seeds": ["x", True]}) == base


def _color_step(mid: str, var: str) -> list:
    return [{
        "id": mid, "type": "wildcard", "enabled": True, "meta": {"name": var}, "entries": [],
        "payload": {"var_binding": var, "options": [
            {"id": "o1", "value": "red", "weight": 1}, {"id": "o2", "value": "blue", "weight": 1},
        ]},
    }]


async def test_preview_opens_one_connection_and_migrates_once(wp_client, monkeypatch):
    """One library connection per request (not per chain step), and no full
    `migrate` once the process has migrated the file."""
    from engine.db import migrations
    from wp_api import preview

    opened: list[int] = []
    real_get = preview.get_connection

    def counting_get(*a, **k):
        opened.append(1)
        return real_get(*a, **k)

    migrated: list[int] = []
    real_migrate = migrations.migrate
    monkeypatch.setattr(preview, "get_connection", counting_get)
    monkeypatch.setattr(migrations, "migrate", lambda c: (migrated.append(1), real_migrate(c)))
    chain = [_color_step(f"abcdef0{i}", f"c{i}") for i in range(3)]
    for _ in range(2):
        resp = await wp_client.post("/wp/api/preview/resolve", json={"chain": chain})
        assert resp.status == 200
        assert set((await resp.json())["resolved"]) == {"c0", "c1", "c2"}
    assert opened == [1, 1]
    # register_routes already migrated this file in-process.
    assert migrated == []


async def test_preview_frame_starts_from_the_loops_variables(wp_client):
    """`start` puts the Loop's `$iteration` for the frame into the run, so a
    module that reads it changes per frame; an internal one is not shown."""
    chain = [[{
        "id": "33333333", "type": "combine", "enabled": True, "meta": {"name": "c"}, "entries": [],
        "payload": {
            "output_var": "shot", "template": "beat $beat of $beat_total", "input_vars": ["beat"],
        },
    }]]
    start = {"vars": {"beat": "3", "beat_total": "4"}, "internal": ["beat_total"]}
    got = await _resolve(wp_client, {"chain": chain, "seed": 1, "frame": 2, "start": start})
    assert got["shot"] == "beat 3 of 4"
    assert got["beat"] == "3"
    assert "beat_total" not in got
    # A bad `start` is ignored, never a 400.
    bad = await _resolve(wp_client, {"chain": chain, "seed": 1, "frame": 2, "start": ["x"]})
    assert bad["shot"].strip() == "beat  of"


async def test_preview_held_row_keeps_frame_zeros_pick(wp_client):
    """A held wildcard rolls on its hold seed on every frame: frame 3 with
    hold seed H picks what frame 0 picks with seed H, whatever the step seed."""
    step = _many_colors_chain()[0]
    held = [{**m, "instance": {"seed_scope": "hold"}} for m in step]
    frame0 = {}
    for h in range(1, 6):
        frame0[h] = (await _resolve(wp_client, {"chain": [held], "seed": h}))["color"]
    for h in range(1, 6):
        for s in (11, 12):
            got = await _resolve(wp_client, {
                "chain": [held], "seed": 42, "seeds": [s], "frame": 3, "holds": [h],
            })
            assert got["color"] == frame0[h]
    # Without holds the same frame rolls on its own seed (not held).
    free = await _resolve(wp_client, {"chain": [step], "seed": 42, "seeds": [11], "frame": 3})
    assert free["color"] == (await _resolve(wp_client, {"chain": [step], "seed": 11}))["color"]


def _counter_step() -> list:
    """A derivation that keeps `$count` across frames: 1, 2, 3 …"""
    import json
    import sys
    from pathlib import Path

    sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts" / "example_workflows"))
    from packs import Bundle, branch, context_value, derivation, put, rule

    def keep(var: str, value: str) -> dict:
        return {**put(var, value), "keep": True}

    raw = context_value(Bundle("Count", "#888888", [derivation("Counter", [
        rule("count", [branch({"var": "count", "op": "is_set", "value": ""},
                              keep("count", "{= $count + 1}"))], keep("count", "1")),
    ])]))
    return json.loads(raw)["modules"]


async def test_preview_replays_earlier_frames_for_keep_and_prev(wp_client):
    """With `history` (frames 0..k-1) a kept counter shows frame k's value
    and `prev` carries last frame's variables, as the run does."""
    step = _counter_step()
    history = [{"seeds": [1], "start": {"vars": {"iteration": str(k + 1)}}} for k in range(3)]
    resp = await wp_client.post("/wp/api/preview/resolve", json={
        "chain": [step], "seed": 1, "seeds": [1], "frame": 3,
        "start": {"vars": {"iteration": "4"}}, "history": history,
    })
    data = await resp.json()
    assert data["resolved"]["count"] == "4"
    assert data["prev"]["count"] == "3"
    # Without history the frame starts afresh (the old behaviour).
    alone = await _resolve(wp_client, {"chain": [step], "seed": 1, "frame": 3})
    assert alone["count"] == "1"
    # History of the wrong length is ignored, never a 400.
    short = await _resolve(
        wp_client, {"chain": [step], "seed": 1, "frame": 3, "history": history[:1]},
    )
    assert short["count"] == "1"


def _sweep(uid: str, options: list[str], hold: bool = True) -> dict:
    return {
        "enabled": True, "limit": 64, "hold_others": hold,
        "axes": [{"uid": uid, "option_ids": options}],
    }


async def test_preview_pins_the_swept_option_per_frame(wp_client):
    """A Loop sweep pins each frame's option, as the run does."""
    step = [{**m, "_uid": "u1"} for m in _many_colors_chain()[0]]
    sweep = _sweep("u1", ["o3", "o7", "o11"])
    for k, want in enumerate(["c3", "c7", "c11", "c3"]):
        got = await _resolve(wp_client, {"chain": [step], "seed": 9, "frame": k, "sweep": sweep})
        assert got["color"] == want


async def test_preview_sweep_hold_others_rolls_on_frame_zeros_seed(wp_client):
    """With "hold other picks" the rest rolls on the hold seed every frame."""
    swept = [{**m, "_uid": "u1"} for m in _many_colors_chain()[0]]
    other = [{**m, "_uid": "u2", "id": "abcdef02"} for m in _many_colors_chain("tone")[0]]
    sweep = _sweep("u1", ["o1", "o2"])
    base = (await _resolve(wp_client, {"chain": [other], "seed": 5}))["tone"]
    for s in (11, 12, 13):
        got = await _resolve(wp_client, {
            "chain": [swept + other], "seed": 42, "seeds": [s], "holds": [5], "frame": 1,
            "sweep": sweep,
        })
        assert got["tone"] == base and got["color"] == "c2"
    # Without hold the rest rolls on the frame's own seed.
    free = await _resolve(wp_client, {
        "chain": [swept + other], "seed": 42, "seeds": [11], "holds": [5], "frame": 1,
        "sweep": _sweep("u1", ["o1", "o2"], hold=False),
    })
    assert free["tone"] == (await _resolve(wp_client, {"chain": [other], "seed": 11}))["tone"]


async def test_preview_history_frame_can_carry_its_own_chain(wp_client):
    """A frame whose rows differ (switched off per frame) sends its own chain."""
    step = _counter_step()
    history = [
        {"seeds": [1], "start": {"vars": {"iteration": "1"}}},
        {"seeds": [1], "start": {"vars": {"iteration": "2"}}, "chain": [[]]},
    ]
    got = await _resolve(wp_client, {
        "chain": [step], "seed": 1, "frame": 2, "history": history,
    })
    # Frame 2 had no counter, so the kept value only passed through it.
    assert got["count"] == "2"

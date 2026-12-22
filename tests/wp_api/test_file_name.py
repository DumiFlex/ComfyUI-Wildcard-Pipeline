"""Tests for /wp/api/preview/file-name."""


async def test_file_name_preview_uses_the_nodes_own_rules(wp_client):
    resp = await wp_client.post("/wp/api/preview/file-name", json={
        "config": {"template": "$hero/$mood.0_$hat.SHOE_$size.num_$gone-s%seed%", "separator": "_"},
        "vars": {"hero": "a fox", "mood": {"items": ["calm", "dark"], "sep": ", "}, "hat": "x",
                 "size": "big",
                 "__wp_x__": "no"},
        "axes": {"hat": {"SHOE": "boots"}}, "nums": {"size": "0.5"},
        "seed": 9, "frame": None, "count": 1,
    })
    assert resp.status == 200
    body = await resp.json()
    assert body["name"] == "a_fox/calm_boots_0.5-s9"
    assert body["missing"] == ["gone"]


async def test_file_name_preview_survives_a_bad_body(wp_client):
    assert (await wp_client.post("/wp/api/preview/file-name", data="x")).status == 400
    assert (await wp_client.post("/wp/api/preview/file-name", json=[1])).status == 400
    resp = await wp_client.post("/wp/api/preview/file-name", json={"vars": [], "seed": True})
    assert (await resp.json())["name"].endswith("/image")


async def test_resolve_preview_keeps_internal_variables_when_asked(wp_client):
    chain = [[{
        "id": "abcdef00", "type": "fixed_values", "enabled": True,
        "entries": [], "meta": {"name": "s"},
        "instance": {"internal": True},
        "payload": {"values": [{"id": "v0", "name": "style", "value": "noir"}]},
    }], [{
        "id": "abcdef01", "type": "combine", "enabled": True, "entries": [], "meta": {"name": "c"},
        "instance": {"internal": True},
        "payload": {"output_var": "both", "template": "$style fox"},
    }]]
    hidden = await (await wp_client.post("/wp/api/preview/resolve", json={"chain": chain})).json()
    kept = await (await wp_client.post(
        "/wp/api/preview/resolve", json={"chain": chain, "internal": True})).json()
    assert "both" not in hidden["resolved"]
    assert kept["resolved"]["both"] == "noir fox"
    assert not [k for k in kept["resolved"] if k.startswith("__")]

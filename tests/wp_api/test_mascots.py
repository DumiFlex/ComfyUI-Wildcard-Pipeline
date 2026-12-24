"""The mascots' settings and progress, kept with the library."""
from __future__ import annotations

URL = "/wp/api/mascots"


async def _put(client, kind, **body):
    resp = await client.put(f"{URL}/{kind}", json=body)
    assert resp.status == 200, await resp.text()
    return await resp.json()


async def _get(client, query=""):
    return await (await client.get(URL + query)).json()


async def test_keeps_each_kind_and_counts_its_writes(wp_client):
    assert await _get(wp_client) == {}
    assert await _put(wp_client, "on", value=True) == {"saved": True, "rev": 1}
    assert (await _put(wp_client, "save", value={"met": ["rollo"]}, rev=0))["rev"] == 1
    assert await _put(wp_client, "save", value={"met": ["gus"]}, rev=1) == {"saved": True, "rev": 2}
    assert await _get(wp_client) == {
        "on": {"value": True, "rev": 1}, "save": {"value": {"met": ["gus"]}, "rev": 2}}
    assert await _get(wp_client, "?kind=on") == {"on": {"value": True, "rev": 1}}


async def test_a_write_built_on_an_older_one_gets_the_newer_back(wp_client):
    await _put(wp_client, "save", value={"a": 1}, rev=0)
    for old in (0, 7):
        assert await _put(wp_client, "save", value={"b": 1}, rev=old) == {
            "saved": False, "value": {"a": 1}, "rev": 1}
    assert await _put(wp_client, "pages", value={}, rev=3) == {
        "saved": False, "value": None, "rev": 0}
    # Settings name no write: the last one counts.
    assert (await _put(wp_client, "save", value={"b": 1}))["rev"] == 2


async def test_refuses_anything_else(wp_client):
    assert (await wp_client.put(f"{URL}/other", json={"value": {}})).status == 404
    for kind, body in (("save", []), ("save", {}), ("save", {"value": True}), ("on", {"value": {}}),
                       ("on", {"value": 1}), ("save", {"value": {}, "rev": "1"}),
                       ("save", {"value": {}, "rev": True})):
        assert (await wp_client.put(f"{URL}/{kind}", json=body)).status == 400, body
    big = {"value": {"x": "y" * 600_000}}
    assert (await wp_client.put(f"{URL}/save", json=big)).status == 413
    assert await _get(wp_client) == {}

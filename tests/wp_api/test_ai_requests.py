"""Saved requests: the "/" menu's list."""
from __future__ import annotations

URL = "/wp/api/ai/requests"


async def _json(resp, status=200):
    assert resp.status == status, await resp.text()
    return await resp.json()


async def test_save_edit_and_delete(wp_client):
    a = await _json(await wp_client.post(URL, json={
        "name": " /Restyle It! ", "text": "Restyle [item] as [style]\u200b "}))
    assert a["name"] == "restyle-it" and a["text"] == "Restyle [item] as [style]"
    b = await _json(await wp_client.post(URL, json={"name": "tidy", "text": "Tidy my tags"}))
    # A name is one word after "/", so it can be used once.
    await _json(await wp_client.post(URL, json={"name": "TIDY", "text": "x"}), 409)
    mine = f"{URL}/{b['id']}"
    await _json(await wp_client.put(mine, json={"name": "restyle-it", "text": "x"}), 409)
    c = await _json(await wp_client.put(mine, json={"name": "tags", "text": "Sort tags"}))
    assert c["id"] == b["id"]
    got = (await _json(await wp_client.get(URL)))["requests"]
    assert [(r["name"], r["text"]) for r in got] == [
        ("restyle-it", "Restyle [item] as [style]"), ("tags", "Sort tags")]
    await _json(await wp_client.delete(f"{URL}/{a['id']}"))
    assert len((await _json(await wp_client.get(URL)))["requests"]) == 1


async def test_bad_requests_are_refused(wp_client):
    for body in ({"name": "", "text": "x"}, {"name": "!!", "text": "x"}, {"name": "a", "text": " "},
                 {"name": "a", "text": "x" * 7000}, {"name": 3, "text": "x"}):
        await _json(await wp_client.post(URL, json=body), 400)
    await _json(await wp_client.put(f"{URL}/gone", json={"name": "a", "text": "b"}), 404)

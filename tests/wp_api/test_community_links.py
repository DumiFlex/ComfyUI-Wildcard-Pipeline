"""The share links of link-only community posts the library holds."""
from __future__ import annotations

URL = "/wp/api/community/links"
TOKEN = "abcdefghijklmnop_-123456"


async def test_one_link_per_post(wp_client):
    assert (await (await wp_client.get(URL)).json()) == {"links": {}}
    for token in (TOKEN, TOKEN[::-1]):
        resp = await wp_client.put(URL, json={"slug": "ann/secret", "token": token})
        assert resp.status == 200, await resp.text()
    assert (await (await wp_client.get(URL)).json()) == {"links": {"ann/secret": TOKEN[::-1]}}


async def test_refuses_anything_else(wp_client):
    for body in ([], {}, {"slug": "ann", "token": TOKEN}, {"slug": "a/b/c", "token": TOKEN},
                 {"slug": "ann/x", "token": "short"}, {"slug": "ann/x", "token": "x" * 20 + "\r\n"},
                 {"slug": "ann/x", "token": None}):
        assert (await wp_client.put(URL, json=body)).status == 400, body
    assert (await (await wp_client.get(URL)).json()) == {"links": {}}

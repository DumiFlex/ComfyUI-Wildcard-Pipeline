"""/wp/api/ai/version/*: plan, write, check, compare and save a version."""
from __future__ import annotations

import json

import pytest

from engine.ai import config as ai_config

OUTFIT = {"var_binding": "outfit", "sub_categories": [], "options": [
    {"id": "o1", "value": "leather jacket", "weight": 1, "sub_categories": []},
    {"id": "o2", "value": "raincoat", "weight": 1, "sub_categories": []}]}
RULE = {"rules": [{"id": "r1", "branches": [{
    "condition": {"var": "outfit", "op": "equals", "value": "raincoat"},
    "action": {"target_var": "light", "mode": "replace", "value": "wet light"}}]}]}


def _on(fake_llm):
    ai_config.update({"enabled": True, "provider": "lmstudio",
                      "base_url": str(fake_llm.make_url("/v1")), "model": "m1"})


async def _data(resp, status=200):
    body = await resp.json()
    assert resp.status == status, body
    return body.get("data", body)


@pytest.fixture
async def bundle(wp_client):
    kids = []
    for kind, name, payload in (("wildcard", "Outfit", OUTFIT), ("derivation", "Light", RULE)):
        row = await _data(await wp_client.post("/wp/api/modules", json={
            "type": kind, "name": name, "payload": payload}), 201)
        kids.append({"id": row["id"], "type": kind, "enabled": True, "collapsed": False,
                     "meta": {"name": name}, "payload": payload,
                     "payload_hash": row["payload_hash"], "instance": {}, "entries": []})
    row = await _data(await wp_client.post("/wp/api/bundles", json={
        "name": "Street", "children": kids}), 201)
    return {"id": row["id"], "outfit": kids[0]["id"], "light": kids[1]["id"]}


async def test_plan_write_check_and_save(wp_client, fake_llm, bundle):
    _on(fake_llm)
    ai_config.update({"library_note": "I use Flux."})
    fake_llm.overrides["bundle_version_plan"] = {
        "label": "Winter", "guide": "Warm clothes.", "items": [
            {"id": "1", "change": True, "how": "warm clothes"},
            {"id": "2", "change": False, "how": ""}]}
    plan = await _data(await wp_client.post("/wp/api/ai/version/plan", json={
        "id": bundle["id"], "instruction": "make it all winter"}))
    assert plan["label"] == "Winter"
    assert [(i["name"], i["change"], i["texts"], i["calls"]) for i in plan["items"]] == [
        ("Outfit", True, 2, 1), ("Light", False, 1, 1)]

    # The second text comes back unusable once: only that one is asked again.
    fake_llm.overrides["bundle_version_item"] = [
        {"texts": [{"id": "1", "text": "padded parka"}, {"id": "2", "text": "$coat"}]},
        {"texts": [{"id": "2", "text": "snow suit"}]}]
    item = await _data(await wp_client.post("/wp/api/ai/version/item", json={
        "id": bundle["id"], "key": bundle["outfit"], "at": 0, "instruction": "make it all winter",
        "guide": plan["guide"], "how": "warm clothes", "note": "shorter"}))
    assert [r["after"] for r in item["rows"]] == ["padded parka", "snow suit"]
    assert item["kept"] == []
    asked = fake_llm.seen[-1]["body"]["messages"]
    assert "I use Flux." in asked[0]["content"]
    assert "Warm clothes." in asked[-1]["content"] and "shorter" in asked[-1]["content"]
    assert "2. raincoat (it added $coat)" in asked[-1]["content"]

    body = {"id": bundle["id"], "texts": {bundle["outfit"]: {
        r["slot"]: r["text"] for r in item["rows"]}}}
    check = await _data(await wp_client.post("/wp/api/ai/version/check", json=body))
    assert check["test"] == {"runs": 60, "same": 60, "failed": 0, "anew": 0, "problems": []}
    assert check["rules"]["changes"][0]["after"] == 'equals "snow suit"'
    assert (check["copies"], check["shared"]) == (2, 0)
    seen = await _data(await wp_client.post("/wp/api/ai/version/prompt", json=body))
    assert not seen["same"] and seen["now"]["prompt"] != seen["with"]["prompt"]
    assert seen["with"]["prompt"].split(", ")[-1] in ("padded parka", "snow suit")

    saved = await _data(await wp_client.post("/wp/api/ai/version/save", json={
        **body, "mode": "copy", "label": "Winter", "name": "Street in winter"}))
    copy = await _data(await wp_client.get(f"/wp/api/bundles/{saved['bundle_id']}"))
    assert copy["name"] == "Street in winter"
    assert [c["meta"]["name"] for c in copy["children"]] == ["Outfit (Winter)", "Light (Winter)"]
    old = await _data(await wp_client.get(f"/wp/api/modules/{bundle['outfit']}"))
    assert old["payload"] == OUTFIT
    # One undo takes the whole copy away.
    await _data(await wp_client.post("/wp/api/import/undo", json={
        "undo_entry_id": saved["undo_entry_id"]}))
    assert (await wp_client.get(f"/wp/api/bundles/{saved['bundle_id']}")).status == 404


async def test_changing_the_bundle_itself(wp_client, fake_llm, bundle):
    body = {"id": bundle["id"], "mode": "replace",
            "texts": {bundle["outfit"]: {"o:o2": "snow suit"}}}
    saved = await _data(await wp_client.post("/wp/api/ai/version/save", json=body))
    assert saved["bundle_id"] == bundle["id"] and saved["copied"] == 2
    row = await _data(await wp_client.get(f"/wp/api/bundles/{bundle['id']}"))
    assert row["name"] == "Street"
    assert "snow suit" in json.dumps(row["children"]) and "raincoat" not in json.dumps(
        row["children"])


async def test_what_is_refused(wp_client, fake_llm, bundle):
    ask = {"id": bundle["id"], "instruction": "winter"}
    ai_config.update({"enabled": False})
    assert (await wp_client.post("/wp/api/ai/version/plan", json=ask)).status in (403, 409)
    _on(fake_llm)
    assert (await wp_client.post("/wp/api/ai/version/plan", json={"id": bundle["id"]})).status \
        == 400
    assert (await wp_client.post("/wp/api/ai/version/plan", json={
        **ask, "id": "ffffffff"})).status == 422
    for at in (1, -1, True, "0"):
        assert (await wp_client.post("/wp/api/ai/version/item", json={
            **ask, "key": bundle["outfit"], "at": at})).status == 409
    fake_llm.overrides["bundle_version_item"] = {"nope": 1}
    assert (await wp_client.post("/wp/api/ai/version/item", json={
        **ask, "key": bundle["outfit"], "at": 0})).status == 502
    empty = await _data(await wp_client.post("/wp/api/ai/version/save", json={
        "id": bundle["id"], "texts": {}}), 422)
    assert "nothing would change" in empty["error"]
    assert (await wp_client.post("/wp/api/ai/version/save", json={
        "id": bundle["id"], "texts": {}, "mode": "x"})).status == 400
    assert (await wp_client.post("/wp/api/ai/version/prompt", json={
        "id": bundle["id"], "texts": {}, "seed": 0})).status == 400

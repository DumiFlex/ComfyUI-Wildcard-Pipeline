"""The mascots people add as files, kept in our data folder."""
from __future__ import annotations

import pytest

from wp_api import mascot_files

URL = "/wp/api/mascots/files"
OURS = {"X-Pixel-Mascots": "1"}
FILE = b"PK\x03\x04" + b"morel" * 10


@pytest.fixture
def root(tmp_path, monkeypatch):
    monkeypatch.setattr(mascot_files, "folder", lambda: tmp_path / "mascots")
    return tmp_path / "mascots"


async def _names(client):
    return (await (await client.get(URL, headers=OURS)).json())["files"]


async def test_keeps_gives_back_replaces_and_removes(wp_client, root):
    assert await _names(wp_client) == []
    assert not root.exists()
    for data in (FILE, FILE + b"new"):
        assert (await wp_client.put(f"{URL}/morel.mascot", data=data, headers=OURS)).status == 200
        got = await wp_client.get(f"{URL}/morel.mascot", headers=OURS)
        assert await got.read() == data
        assert got.headers["Content-Disposition"] == "attachment"
        assert got.headers["X-Content-Type-Options"] == "nosniff"
    assert [p.name for p in root.iterdir()] == ["morel.mascot"]
    for _ in range(2):  # taking out what is gone already is fine
        assert (await wp_client.delete(f"{URL}/morel.mascot", headers=OURS)).status == 200
    assert await _names(wp_client) == []
    assert (await wp_client.get(f"{URL}/morel.mascot", headers=OURS)).status == 404


async def test_lists_what_was_put_there_by_hand(wp_client, root):
    root.mkdir()
    for name in ("bee.mascot", "notes.txt", ".half.mascot", "nul.mascot"):
        (root / name).write_bytes(FILE)
    (root / "folder.mascot").mkdir()
    assert await _names(wp_client) == ["bee.mascot"]


@pytest.mark.parametrize("name", [
    "..%2Fmorel.mascot", "..%5Cmorel.mascot", "a%2Fb.mascot", "morel.zip", ".mascot", "CON.mascot",
    "com1.mascot", "morel.mascot%0A", "morel.mascot%00", "a" * 42 + ".mascot", "C:morel.mascot",
])
async def test_refuses_names_that_lead_anywhere_else(wp_client, root, name):
    for call in (wp_client.get, wp_client.delete):
        assert (await call(f"{URL}/{name}", headers=OURS)).status == 400
    assert (await wp_client.put(f"{URL}/{name}", data=FILE, headers=OURS)).status == 400
    assert not root.exists()


async def test_refuses_other_pages(wp_client, root):
    file = f"{URL}/morel.mascot"
    for headers in ({}, *({**OURS, "Sec-Fetch-Site": s} for s in ("cross-site", "same-site"))):
        assert (await wp_client.get(URL, headers=headers)).status == 403
        assert (await wp_client.put(file, data=FILE, headers=headers)).status == 403
        assert (await wp_client.delete(file, headers=headers)).status == 403
    assert not root.exists()


async def test_refuses_what_is_no_mascot_or_too_much(wp_client, root, monkeypatch):
    assert (await wp_client.put(f"{URL}/a.mascot", data=b"<html>", headers=OURS)).status == 400
    monkeypatch.setattr(mascot_files, "MAX_BYTES", 100)

    async def unsized():
        for _ in range(5):
            yield FILE

    for data in (FILE * 3, unsized()):
        assert (await wp_client.put(f"{URL}/a.mascot", data=data, headers=OURS)).status == 413
    monkeypatch.setattr(mascot_files, "MAX_FILES", 1)
    # A full shelf still takes a new one for what is on it.
    for name, status in (("a", 200), ("b", 409), ("a", 200)):
        kept = await wp_client.put(f"{URL}/{name}.mascot", data=FILE, headers=OURS)
        assert kept.status == status
    (root / "a.mascot").write_bytes(FILE * 3)  # grown by hand
    assert (await wp_client.get(f"{URL}/a.mascot", headers=OURS)).status == 413


def test_sits_in_our_folder_or_beside_a_library_of_its_own(tmp_path, monkeypatch):
    monkeypatch.setenv("WP_DB_PATH", str(tmp_path / "x" / "library.db"))
    assert mascot_files.folder() == tmp_path / "x" / "mascots"
    monkeypatch.delenv("WP_DB_PATH")
    monkeypatch.setattr("engine.db.connection.wp_data_dir", lambda: tmp_path / "ours")
    assert mascot_files.folder() == tmp_path / "ours" / "mascots"

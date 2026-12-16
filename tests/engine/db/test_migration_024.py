"""Migration 024: bundles keep their run-time needs (``requires``)."""
from __future__ import annotations

from engine.db.connection import get_connection
from engine.db.migrations import migrate
from engine.db.repositories import BundleRepository, clean_requires

NEED = {"var": "rain", "source": "toggle", "about": "rain on/off"}


def test_bundles_keep_requires(tmp_path):
    conn = get_connection(tmp_path / "r.db")
    migrate(conn)
    migrate(conn)  # idempotent
    repo = BundleRepository(conn)
    plain = repo.create(name="plain")
    assert plain["requires"] == []
    row = repo.create(name="rainy", requires=[NEED, {"var": "x", "source": "nope"}])
    assert row["requires"] == [NEED]
    assert repo.update(row["id"], name="rainy 2")["requires"] == [NEED]
    assert repo.update(row["id"], requires=[])["requires"] == []
    conn.close()


def test_clean_requires_drops_what_is_malformed():
    assert clean_requires([{"var": "$age", "source": "slider"}, "x", {"var": "a b",
                           "source": "toggle"}, {"var": "age", "source": "slider"}]) == [
        {"var": "age", "source": "slider", "about": ""}]

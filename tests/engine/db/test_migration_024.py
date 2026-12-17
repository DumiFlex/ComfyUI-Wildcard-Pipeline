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


def test_requires_survives_export_and_import(tmp_path):
    from engine.exporter import build_export_payload
    from engine.importer import commit_import
    from engine.migrations import REQUIRES_SCHEMA_VERSION

    src = get_connection(tmp_path / "a.db")
    migrate(src)
    row = BundleRepository(src).create(name="rainy", requires=[NEED])
    env = build_export_payload(
        src, bundle_uuids=[row["id"]], wildcard_uuids=[], fixed_values_uuids=[],
        combine_uuids=[], derivation_uuids=[], constraint_uuids=[], category_uuids=[],
        template_uuids=[])
    assert env["schema_version"] == REQUIRES_SCHEMA_VERSION
    dst = get_connection(tmp_path / "b.db")
    migrate(dst)
    entity = env["bundles"][0]
    out = commit_import(dst, {"adds": [{"kind": "bundle", "entity": entity}]})
    assert out["ok"], out
    assert BundleRepository(dst).get(row["id"])["requires"] == [NEED]
    # Replacing it with content that names no needs keeps the row's own.
    entity = {k: v for k, v in entity.items() if k != "requires"}
    out = commit_import(dst, {"replaces": [
        {"kind": "bundle", "id": row["id"], "new_content": entity}]})
    assert out["ok"], out
    assert BundleRepository(dst).get(row["id"])["requires"] == [NEED]

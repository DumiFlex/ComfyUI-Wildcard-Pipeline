"""Migration 024 -- saved Test Runner scenarios keep their node stand-ins.

``test_scenarios.standins`` is a JSON list of stand-in specs (a Context Loop,
WP Toggles, Sliders, WP Seeds, Model Info, plain values;
``wp_nodes/standins.py``) that run upstream of the scenario's stack. Existing
scenarios get ``[]``: none, as before.

Row data, not a payload shape: no ``schema_version`` bump. Idempotent.
"""
from __future__ import annotations

import sqlite3


def _has_column(conn: sqlite3.Connection, table: str, column: str) -> bool:
    cur = conn.execute(f"PRAGMA table_info({table});")
    return any(row[1] == column for row in cur.fetchall())


def up(conn: sqlite3.Connection) -> None:
    if _has_column(conn, "test_scenarios", "standins"):
        return
    with conn:
        conn.execute(
            "ALTER TABLE test_scenarios ADD COLUMN standins TEXT NOT NULL DEFAULT '[]';"
        )

"""Migration 024 -- bundles keep their run-time needs (``requires``).

A pack built with Pack settings › Your canvas › Use my canvas reads
variables a canvas node sets at run time (a WP Toggles switch, a WP Slider,
an Injector row). The bundle keeps them as a JSON list
``[{"var", "source", "about"}]`` so the install card, the canvas check and
the community page can say what the bundle needs.

A row-level column: the payload's ``schema_version`` 16 marks a published
bundle that carries it (additive).

Idempotent: the column is added only once.
"""
from __future__ import annotations

import sqlite3


def _has_column(conn: sqlite3.Connection, table: str, column: str) -> bool:
    cur = conn.execute(f"PRAGMA table_info({table});")
    return any(row[1] == column for row in cur.fetchall())


def up(conn: sqlite3.Connection) -> None:
    if _has_column(conn, "bundles", "requires"):
        return
    with conn:
        conn.execute("ALTER TABLE bundles ADD COLUMN requires TEXT NOT NULL DEFAULT '[]';")

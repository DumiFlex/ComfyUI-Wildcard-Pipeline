"""Migration 024 -- saved scenarios keep their node stand-ins."""
import importlib
import json

from engine.db.connection import get_connection
from engine.db.migrations import migrate

m024 = importlib.import_module("engine.db.migrations_sql.024_scenario_standins")


def test_column_exists_with_empty_default(tmp_path):
    conn = get_connection(tmp_path / "s.db")
    migrate(conn)
    with conn:
        conn.execute(
            "INSERT INTO test_scenarios(id, name, created_at, updated_at) "
            "VALUES ('abcd1234', 'x', 't', 't');"
        )
    row = conn.execute("SELECT standins FROM test_scenarios;").fetchone()
    assert json.loads(row["standins"]) == []
    conn.close()


def test_rerun_is_idempotent(tmp_path):
    conn = get_connection(tmp_path / "r.db")
    migrate(conn)
    m024.up(conn)
    m024.up(conn)
    cols = [r[1] for r in conn.execute("PRAGMA table_info(test_scenarios);")]
    assert cols.count("standins") == 1
    conn.close()


def test_stores_a_standin_list(tmp_path):
    conn = get_connection(tmp_path / "v.db")
    migrate(conn)
    spec = [{"kind": "loop", "count": 3}]
    with conn:
        conn.execute(
            "INSERT INTO test_scenarios(id, name, standins, created_at, updated_at) "
            "VALUES ('abcd1234', 'x', ?, 't', 't');",
            (json.dumps(spec),),
        )
    row = conn.execute("SELECT standins FROM test_scenarios;").fetchone()
    assert json.loads(row["standins"]) == spec
    conn.close()

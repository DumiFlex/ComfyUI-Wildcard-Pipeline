-- What the manager's mascots have done and how they are set: one JSON value
-- per kind (on, settings, save, pages). Kept here and not only in the browser,
-- so clearing its data or opening another one loses nothing.
--
-- rev counts the writes. A write names the one it was built on, so two tabs
-- never overwrite what the other one just saved.
--
-- NOTE: the migration runner splits on the semicolon char, so comments
-- must avoid it.

CREATE TABLE IF NOT EXISTS mascots (
  kind       TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  rev        INTEGER NOT NULL,
  updated_at TEXT NOT NULL
);

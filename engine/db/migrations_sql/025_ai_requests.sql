-- The AI assistant's saved requests: messages the user keeps under a short
-- name and picks again with "/" in the chat and the AI panels. The text may
-- hold blanks in square brackets to fill in ("Restyle [item] as [style]").
-- Local only, never exported or published.
--
-- NOTE: the migration runner splits on the semicolon char, so comments
-- must avoid it.

CREATE TABLE IF NOT EXISTS ai_requests (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Share links of community posts that only people with the link can open,
-- kept when such a post is installed or shared from here, so its items can
-- still look for updates. Kept apart from the items on purpose: an exported
-- item must not carry the link along.
--
-- NOTE: the migration runner splits on the semicolon char, so comments
-- must avoid it.

CREATE TABLE IF NOT EXISTS community_links (
  slug       TEXT PRIMARY KEY,
  token      TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

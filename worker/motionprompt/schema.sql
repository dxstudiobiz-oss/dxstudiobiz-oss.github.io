-- Anonymous engagement, independent of Google Analytics and local bookmarks.
CREATE TABLE IF NOT EXISTS mp_copies (
  prompt_id TEXT NOT NULL, visitor TEXT NOT NULL, day INTEGER NOT NULL,
  created_at INTEGER NOT NULL, PRIMARY KEY(prompt_id,visitor,day)
);
CREATE INDEX IF NOT EXISTS mp_copies_visitor_day ON mp_copies(visitor,day);
CREATE INDEX IF NOT EXISTS mp_copies_time ON mp_copies(created_at,prompt_id);
CREATE TABLE IF NOT EXISTS mp_likes (
  prompt_id TEXT NOT NULL, visitor TEXT NOT NULL, created_at INTEGER NOT NULL,
  PRIMARY KEY(prompt_id,visitor)
);
CREATE INDEX IF NOT EXISTS mp_likes_visitor ON mp_likes(visitor);
CREATE INDEX IF NOT EXISTS mp_likes_time ON mp_likes(created_at,prompt_id);

CREATE TABLE IF NOT EXISTS mp_bookmarks (visitor TEXT NOT NULL,prompt_id TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(visitor,prompt_id));

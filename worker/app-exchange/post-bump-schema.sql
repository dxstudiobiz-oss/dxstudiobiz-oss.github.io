-- Optional sort time, kept separate to preserve the original post timestamp.
CREATE TABLE IF NOT EXISTS post_bumps (
  post TEXT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  bumped_at INTEGER NOT NULL CHECK(bumped_at>0)
);

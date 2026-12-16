-- DX STUDIO mini game arcade TOP 10 ranking
-- One table; only the current TOP 10 per game is kept.
CREATE TABLE IF NOT EXISTS arcade_scores (
  id TEXT PRIMARY KEY,
  game TEXT NOT NULL,
  nickname TEXT NOT NULL,  link TEXT,
  score REAL NOT NULL,
  cid TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_arcade_scores_game_rank
  ON arcade_scores (game, score, created_at, id);

CREATE INDEX IF NOT EXISTS idx_arcade_scores_dedupe
  ON arcade_scores (game, cid, score);

-- Anonymous engagement, independent of Google Analytics and local bookmarks.
CREATE TABLE IF NOT EXISTS mp_copies (
  prompt_id TEXT NOT NULL, visitor TEXT NOT NULL, day INTEGER NOT NULL,
  created_at INTEGER NOT NULL, PRIMARY KEY(prompt_id,visitor,day)
);
CREATE INDEX IF NOT EXISTS mp_copies_visitor_day ON mp_copies(visitor,day);
CREATE INDEX IF NOT EXISTS mp_copies_time ON mp_copies(created_at,prompt_id);
CREATE INDEX IF NOT EXISTS mp_copies_prompt_time ON mp_copies(prompt_id,created_at);
CREATE TABLE IF NOT EXISTS mp_likes (
  prompt_id TEXT NOT NULL, visitor TEXT NOT NULL, created_at INTEGER NOT NULL,
  PRIMARY KEY(prompt_id,visitor)
);
CREATE INDEX IF NOT EXISTS mp_likes_visitor ON mp_likes(visitor);
CREATE INDEX IF NOT EXISTS mp_likes_time ON mp_likes(created_at,prompt_id);
CREATE INDEX IF NOT EXISTS mp_likes_prompt_time ON mp_likes(prompt_id,created_at);

CREATE TABLE IF NOT EXISTS mp_bookmarks (visitor TEXT NOT NULL,prompt_id TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(visitor,prompt_id));

-- Summary counters for the global popularity board. Triggers keep them exact on every
-- write so GET /stats reads a few hundred summary rows instead of scanning every event.
CREATE TABLE IF NOT EXISTS mp_totals (
  prompt_id TEXT PRIMARY KEY,
  copies INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS mp_daily (
  day INTEGER NOT NULL,
  prompt_id TEXT NOT NULL,
  copies INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(day,prompt_id)
);
CREATE INDEX IF NOT EXISTS mp_daily_board ON mp_daily(day,prompt_id,copies,likes);
CREATE TABLE IF NOT EXISTS mp_snapshot (
  id INTEGER PRIMARY KEY CHECK(id=1),
  at INTEGER NOT NULL,
  data TEXT NOT NULL
);

CREATE TRIGGER IF NOT EXISTS mp_copies_summary AFTER INSERT ON mp_copies BEGIN
  INSERT INTO mp_totals(prompt_id,copies,likes) VALUES (NEW.prompt_id,1,0)
    ON CONFLICT(prompt_id) DO UPDATE SET copies=copies+1;
  INSERT INTO mp_daily(day,prompt_id,copies,likes) VALUES (NEW.day,NEW.prompt_id,1,0)
    ON CONFLICT(day,prompt_id) DO UPDATE SET copies=copies+1;
END;
CREATE TRIGGER IF NOT EXISTS mp_likes_summary_ins AFTER INSERT ON mp_likes BEGIN
  INSERT INTO mp_totals(prompt_id,copies,likes) VALUES (NEW.prompt_id,0,1)
    ON CONFLICT(prompt_id) DO UPDATE SET likes=likes+1;
  INSERT INTO mp_daily(day,prompt_id,copies,likes) VALUES (CAST(NEW.created_at/86400 AS INTEGER),NEW.prompt_id,0,1)
    ON CONFLICT(day,prompt_id) DO UPDATE SET likes=likes+1;
END;
CREATE TRIGGER IF NOT EXISTS mp_likes_summary_del AFTER DELETE ON mp_likes BEGIN
  UPDATE mp_totals SET likes=MAX(likes-1,0) WHERE prompt_id=OLD.prompt_id;
  UPDATE mp_daily SET likes=MAX(likes-1,0) WHERE day=CAST(OLD.created_at/86400 AS INTEGER) AND prompt_id=OLD.prompt_id;
END;

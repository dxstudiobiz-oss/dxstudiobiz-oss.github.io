-- Summary counters for the MotionPrompt popularity API (one-time migration for an existing DB).
-- schema.sql already contains the same objects for new databases.
-- Statements are separated by a "-- @@" line so a runner can send them one by one to D1.
CREATE TABLE IF NOT EXISTS mp_totals (
  prompt_id TEXT PRIMARY KEY,
  copies INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0
);
-- @@
CREATE TABLE IF NOT EXISTS mp_daily (
  day INTEGER NOT NULL,
  prompt_id TEXT NOT NULL,
  copies INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(day,prompt_id)
);
-- @@
CREATE INDEX IF NOT EXISTS mp_daily_board ON mp_daily(day,prompt_id,copies,likes);
-- @@
CREATE TABLE IF NOT EXISTS mp_snapshot (
  id INTEGER PRIMARY KEY CHECK(id=1),
  at INTEGER NOT NULL,
  data TEXT NOT NULL
);
-- @@
CREATE INDEX IF NOT EXISTS mp_copies_prompt_time ON mp_copies(prompt_id,created_at);
-- @@
CREATE INDEX IF NOT EXISTS mp_likes_prompt_time ON mp_likes(prompt_id,created_at);
-- @@
CREATE TRIGGER IF NOT EXISTS mp_copies_summary AFTER INSERT ON mp_copies BEGIN
  INSERT INTO mp_totals(prompt_id,copies,likes) VALUES (NEW.prompt_id,1,0)
    ON CONFLICT(prompt_id) DO UPDATE SET copies=copies+1;
  INSERT INTO mp_daily(day,prompt_id,copies,likes) VALUES (NEW.day,NEW.prompt_id,1,0)
    ON CONFLICT(day,prompt_id) DO UPDATE SET copies=copies+1;
END;
-- @@
CREATE TRIGGER IF NOT EXISTS mp_likes_summary_ins AFTER INSERT ON mp_likes BEGIN
  INSERT INTO mp_totals(prompt_id,copies,likes) VALUES (NEW.prompt_id,0,1)
    ON CONFLICT(prompt_id) DO UPDATE SET likes=likes+1;
  INSERT INTO mp_daily(day,prompt_id,copies,likes) VALUES (CAST(NEW.created_at/86400 AS INTEGER),NEW.prompt_id,0,1)
    ON CONFLICT(day,prompt_id) DO UPDATE SET likes=likes+1;
END;
-- @@
CREATE TRIGGER IF NOT EXISTS mp_likes_summary_del AFTER DELETE ON mp_likes BEGIN
  UPDATE mp_totals SET likes=MAX(likes-1,0) WHERE prompt_id=OLD.prompt_id;
  UPDATE mp_daily SET likes=MAX(likes-1,0) WHERE day=CAST(OLD.created_at/86400 AS INTEGER) AND prompt_id=OLD.prompt_id;
END;
-- @@
INSERT INTO mp_totals(prompt_id,copies,likes) SELECT prompt_id,COUNT(*),0 FROM mp_copies WHERE true GROUP BY prompt_id ON CONFLICT(prompt_id) DO UPDATE SET copies=excluded.copies;
-- @@
INSERT INTO mp_totals(prompt_id,copies,likes) SELECT prompt_id,0,COUNT(*) FROM mp_likes WHERE true GROUP BY prompt_id ON CONFLICT(prompt_id) DO UPDATE SET likes=excluded.likes;
-- @@
INSERT INTO mp_daily(day,prompt_id,copies,likes) SELECT day,prompt_id,COUNT(*),0 FROM mp_copies WHERE true GROUP BY day,prompt_id ON CONFLICT(day,prompt_id) DO UPDATE SET copies=excluded.copies;
-- @@
INSERT INTO mp_daily(day,prompt_id,copies,likes) SELECT CAST(created_at/86400 AS INTEGER),prompt_id,0,COUNT(*) FROM mp_likes WHERE true GROUP BY 1,2 ON CONFLICT(day,prompt_id) DO UPDATE SET likes=excluded.likes;

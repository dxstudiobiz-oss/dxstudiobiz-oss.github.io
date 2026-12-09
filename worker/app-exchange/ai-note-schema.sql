CREATE TABLE IF NOT EXISTS ai_app_notes (
  post TEXT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  ios_key TEXT UNIQUE,
  play_key TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','running','ready','skipped')),
  attempts INTEGER NOT NULL DEFAULT 0,
  due INTEGER NOT NULL DEFAULT (unixepoch()),
  strength TEXT,
  suggestion TEXT,
  basis TEXT CHECK(basis IN ('listing','screenshot','post')),
  diagnosis TEXT,
  source_text TEXT,
  refreshed_at INTEGER,
  refresh_day INTEGER,
  refresh_count INTEGER NOT NULL DEFAULT 0,
  CHECK(ios_key IS NOT NULL OR play_key IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS ai_app_notes_due ON ai_app_notes(status,due,attempts);
CREATE TABLE IF NOT EXISTS ai_app_day (day INTEGER PRIMARY KEY, used INTEGER NOT NULL);

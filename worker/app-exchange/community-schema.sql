CREATE TABLE IF NOT EXISTS community_feedback (
  comment TEXT PRIMARY KEY REFERENCES comments(id) ON DELETE CASCADE,
  rating INTEGER CHECK(rating IS NULL OR (typeof(rating)='integer' AND rating BETWEEN 1 AND 5)),
  helpful_at INTEGER
);
CREATE INDEX IF NOT EXISTS community_feedback_earned ON community_feedback(helpful_at) WHERE helpful_at IS NOT NULL;
CREATE TABLE IF NOT EXISTS closed_test_posts (
  id TEXT PRIMARY KEY,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  url TEXT NOT NULL,
  goal INTEGER NOT NULL CHECK(goal BETWEEN 1 AND 500),
  created INTEGER NOT NULL,
  closed INTEGER NOT NULL DEFAULT 0 CHECK(closed IN (0,1)),
  UNIQUE(person,url)
);
CREATE INDEX IF NOT EXISTS closed_test_posts_order ON closed_test_posts(closed,created DESC,id DESC);

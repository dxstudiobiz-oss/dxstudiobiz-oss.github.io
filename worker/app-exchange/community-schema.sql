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
CREATE TABLE IF NOT EXISTS closed_test_applications (
  id TEXT PRIMARY KEY,
  post TEXT NOT NULL REFERENCES closed_test_posts(id) ON DELETE CASCADE,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  body TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved')),
  approved_at INTEGER,
  created INTEGER NOT NULL,
  UNIQUE(person, post)
);
CREATE INDEX IF NOT EXISTS closed_test_applications_post ON closed_test_applications(post, status, created DESC);
CREATE INDEX IF NOT EXISTS closed_test_applications_person ON closed_test_applications(person, created DESC);
CREATE TABLE IF NOT EXISTS closed_test_checkins (
  id TEXT PRIMARY KEY,
  post TEXT NOT NULL REFERENCES closed_test_posts(id) ON DELETE CASCADE,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  day INTEGER NOT NULL,
  body TEXT NOT NULL,
  created INTEGER NOT NULL,
  helpful_at INTEGER,
  UNIQUE(person, post, day)
);
CREATE INDEX IF NOT EXISTS closed_test_checkins_post ON closed_test_checkins(post, day DESC, created DESC);
CREATE TABLE IF NOT EXISTS closed_test_point_awards (
  id TEXT PRIMARY KEY,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  post TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('join','daily')),
  day INTEGER NOT NULL DEFAULT 0,
  awarded_at INTEGER NOT NULL,
  UNIQUE(person, post, kind, day)
);
CREATE INDEX IF NOT EXISTS closed_test_point_awards_person_day ON closed_test_point_awards(person, kind, day);
CREATE INDEX IF NOT EXISTS closed_test_point_awards_month ON closed_test_point_awards(awarded_at);

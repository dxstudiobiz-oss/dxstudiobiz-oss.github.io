-- Apply once to an existing database before deploying the closed-test tester
-- Worker. Additive only: existing posts, comments, points and rankings are not
-- modified.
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

-- Earned points have no foreign key to the recruitment post on purpose: deleting
-- a recruitment post must not take back points a tester already earned. Deleting
-- the person still cascades.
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

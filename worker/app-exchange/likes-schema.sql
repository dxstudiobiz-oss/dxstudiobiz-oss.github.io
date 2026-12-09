-- Additive. Apply to D1 before deploying a Worker that reads app likes.
CREATE TABLE IF NOT EXISTS app_likes (
  post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  created INTEGER NOT NULL,
  PRIMARY KEY(post,person)
);
CREATE TABLE IF NOT EXISTS ranking_member_launch_bonus (
  month TEXT NOT NULL,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  points INTEGER NOT NULL CHECK(typeof(points)='integer' AND points BETWEEN 1 AND 100),
  PRIMARY KEY(month,person)
);
CREATE TABLE IF NOT EXISTS ranking_app_launch_bonus (
  month TEXT NOT NULL,
  post TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  points INTEGER NOT NULL CHECK(typeof(points)='integer' AND points BETWEEN 1 AND 100),
  PRIMARY KEY(month,post)
);

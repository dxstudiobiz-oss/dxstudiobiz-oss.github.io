PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS people (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE,
  salt TEXT NOT NULL, verifier TEXT NOT NULL, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS auth_attempts (key TEXT NOT NULL,tick INTEGER NOT NULL,hits INTEGER NOT NULL,expires INTEGER NOT NULL,PRIMARY KEY(key,tick));
CREATE TABLE IF NOT EXISTS sessions (
  secret TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id), expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id),
  title TEXT NOT NULL, body TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('review','feedback')),
  ios TEXT, play TEXT, icon TEXT, created INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','live','hidden'))
);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id), post TEXT NOT NULL REFERENCES posts(id),
  body TEXT NOT NULL, created INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','live','hidden')),
  UNIQUE(person,post)
);
CREATE INDEX IF NOT EXISTS posts_status_date ON posts(status,created DESC);
CREATE INDEX IF NOT EXISTS comments_post_status ON comments(post,status);
CREATE INDEX IF NOT EXISTS comments_status_date ON comments(status,created);
CREATE TABLE IF NOT EXISTS proofs (
  id TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id), post TEXT NOT NULL REFERENCES posts(id),
  store TEXT NOT NULL CHECK(store IN ('ios','play')), store_key TEXT NOT NULL,
  image TEXT, digest TEXT NOT NULL UNIQUE, created INTEGER NOT NULL, decided INTEGER,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','rejected','expired')),
  UNIQUE(person,store_key)
);
CREATE INDEX IF NOT EXISTS proofs_post_status ON proofs(post,status);
CREATE INDEX IF NOT EXISTS proofs_status_decided ON proofs(status,decided);

CREATE TABLE IF NOT EXISTS proof_bonus (
  person TEXT NOT NULL REFERENCES people(id), ios_key TEXT NOT NULL, play_key TEXT NOT NULL,
  earned INTEGER NOT NULL, UNIQUE(person,ios_key), UNIQUE(person,play_key)
);
CREATE INDEX IF NOT EXISTS proof_bonus_earned ON proof_bonus(earned,person);

CREATE TABLE IF NOT EXISTS store_catalog (
  store_key TEXT PRIMARY KEY, title TEXT, icon TEXT, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS catalog_quota (
  person TEXT NOT NULL REFERENCES people(id), hour INTEGER NOT NULL, hits INTEGER NOT NULL,
  PRIMARY KEY(person,hour)
);
CREATE TABLE IF NOT EXISTS account_emails (
  person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
  verified TEXT UNIQUE, pending TEXT, verified_at INTEGER
);
CREATE TABLE IF NOT EXISTS account_tokens (
  digest TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK(kind IN ('verify','reset')), email TEXT NOT NULL, expires INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS account_tokens_person_kind ON account_tokens(person,kind);
CREATE INDEX IF NOT EXISTS account_tokens_expires ON account_tokens(expires);

-- Apply after accounts-schema.sql. No historical signup is attributed.
CREATE TABLE IF NOT EXISTS referral_links (
  person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE CHECK(length(slug)=64)
);
CREATE TABLE IF NOT EXISTS referrals (
  invitee TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
  inviter TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  earned_at INTEGER,
  CHECK(invitee <> inviter)
);
CREATE INDEX IF NOT EXISTS referrals_inviter_reward ON referrals(inviter,earned_at);
CREATE INDEX IF NOT EXISTS referral_posts_person_status ON posts(person,status);
CREATE INDEX IF NOT EXISTS referral_comments_person_status ON comments(person,status);

CREATE TRIGGER IF NOT EXISTS referral_after_email_update
AFTER UPDATE OF verified ON account_emails WHEN NEW.verified IS NOT NULL
BEGIN
  UPDATE referrals SET earned_at=unixepoch()
  WHERE invitee=NEW.person AND earned_at IS NULL AND (
    EXISTS (SELECT 1 FROM posts WHERE person=NEW.person AND status='live')
    OR EXISTS (SELECT 1 FROM comments WHERE person=NEW.person AND status='live')
  );
END;
CREATE TRIGGER IF NOT EXISTS referral_after_email_insert
AFTER INSERT ON account_emails WHEN NEW.verified IS NOT NULL
BEGIN
  UPDATE referrals SET earned_at=unixepoch()
  WHERE invitee=NEW.person AND earned_at IS NULL AND (
    EXISTS (SELECT 1 FROM posts WHERE person=NEW.person AND status='live')
    OR EXISTS (SELECT 1 FROM comments WHERE person=NEW.person AND status='live')
  );
END;
CREATE TRIGGER IF NOT EXISTS referral_after_post_approval
AFTER UPDATE OF status ON posts WHEN NEW.status='live' AND OLD.status<>'live'
BEGIN
  UPDATE referrals SET earned_at=unixepoch()
  WHERE invitee=NEW.person AND earned_at IS NULL AND EXISTS (
    SELECT 1 FROM account_emails WHERE person=NEW.person AND verified IS NOT NULL
  );
END;
CREATE TRIGGER IF NOT EXISTS referral_after_comment_approval
AFTER UPDATE OF status ON comments WHEN NEW.status='live' AND OLD.status<>'live'
BEGIN
  UPDATE referrals SET earned_at=unixepoch()
  WHERE invitee=NEW.person AND earned_at IS NULL AND EXISTS (
    SELECT 1 FROM account_emails WHERE person=NEW.person AND verified IS NOT NULL
  );
END;

-- Apply after referral-schema.sql. Configure exactly one representative account separately.
CREATE TABLE IF NOT EXISTS studio_invite_sponsor (
  slot INTEGER PRIMARY KEY CHECK(slot=1),
  person TEXT NOT NULL UNIQUE REFERENCES people(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS invite_join_awards (
  person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
  points INTEGER NOT NULL CHECK(points IN (1,10)),
  granted_at INTEGER
);
CREATE TRIGGER IF NOT EXISTS invite_join_award_assigned AFTER INSERT ON referrals
BEGIN
  INSERT OR IGNORE INTO invite_join_awards(person,points)
    VALUES(NEW.invitee,CASE WHEN EXISTS(SELECT 1 FROM studio_invite_sponsor WHERE person=NEW.inviter) THEN 10 ELSE 1 END);
END;
CREATE TRIGGER IF NOT EXISTS invite_join_award_verified AFTER UPDATE OF verified ON account_emails
WHEN NEW.verified IS NOT NULL
BEGIN
  UPDATE invite_join_awards SET granted_at=unixepoch() WHERE person=NEW.person AND granted_at IS NULL;
  UPDATE referrals SET earned_at=unixepoch() WHERE invitee=NEW.person AND earned_at IS NULL;
END;
CREATE TRIGGER IF NOT EXISTS invite_join_award_verified_insert AFTER INSERT ON account_emails
WHEN NEW.verified IS NOT NULL
BEGIN
  UPDATE invite_join_awards SET granted_at=unixepoch() WHERE person=NEW.person AND granted_at IS NULL;
  UPDATE referrals SET earned_at=unixepoch() WHERE invitee=NEW.person AND earned_at IS NULL;
END;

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
CREATE TABLE IF NOT EXISTS member_avatars (
  person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
  public_key TEXT NOT NULL UNIQUE CHECK(length(public_key)=64),
  jpeg TEXT NOT NULL CHECK(length(jpeg)<=64000)
);
-- Optional sort time, kept separate to preserve the original post timestamp.
CREATE TABLE IF NOT EXISTS post_bumps (
  post TEXT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  bumped_at INTEGER NOT NULL CHECK(bumped_at>0)
);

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
-- Tester applications and daily check-ins for a recruitment post. The email is
-- a contact address shared only with the post owner, never with the public feed.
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
-- No foreign key to the post: a deleted recruitment post keeps earned points.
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
-- A text-free quota ledger preserves the rolling limit after a post is deleted.
CREATE TABLE IF NOT EXISTS closed_test_deleted_quota (
  id TEXT PRIMARY KEY,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS closed_test_deleted_quota_person_created ON closed_test_deleted_quota(person,created);
CREATE INDEX IF NOT EXISTS closed_test_deleted_quota_expiry ON closed_test_deleted_quota(created);

CREATE TABLE IF NOT EXISTS dx_links (
 person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
 subject TEXT NOT NULL UNIQUE, email TEXT NOT NULL, created INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dx_operator (slot INTEGER PRIMARY KEY CHECK(slot=1), person TEXT NOT NULL UNIQUE REFERENCES people(id) ON DELETE CASCADE);

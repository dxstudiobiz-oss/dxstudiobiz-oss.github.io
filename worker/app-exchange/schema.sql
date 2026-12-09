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

PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS people (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, secret TEXT NOT NULL UNIQUE, created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS invites (secret TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (
  secret TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id), expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, person TEXT NOT NULL REFERENCES people(id),
  title TEXT NOT NULL, body TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('review','feedback')),
  ios TEXT, play TEXT, created INTEGER NOT NULL,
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
  image TEXT, digest TEXT NOT NULL UNIQUE, created INTEGER NOT NULL, decided INTEGER,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','rejected','expired')),
  UNIQUE(person,post)
);
CREATE INDEX IF NOT EXISTS proofs_post_status ON proofs(post,status);
CREATE INDEX IF NOT EXISTS proofs_status_decided ON proofs(status,decided);

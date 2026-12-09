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

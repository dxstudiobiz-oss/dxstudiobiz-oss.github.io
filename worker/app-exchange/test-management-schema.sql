-- A text-free quota ledger preserves the rolling limit after a post is deleted.
CREATE TABLE IF NOT EXISTS closed_test_deleted_quota (
  id TEXT PRIMARY KEY,
  person TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS closed_test_deleted_quota_person_created ON closed_test_deleted_quota(person,created);
CREATE INDEX IF NOT EXISTS closed_test_deleted_quota_expiry ON closed_test_deleted_quota(created);

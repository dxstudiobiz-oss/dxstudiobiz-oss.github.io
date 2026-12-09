-- One non-ranking welcome award for a verified invited member.
CREATE TABLE IF NOT EXISTS welcome_awards (
  person TEXT PRIMARY KEY REFERENCES people(id) ON DELETE CASCADE,
  points INTEGER NOT NULL DEFAULT 10 CHECK(points=10),
  granted_at INTEGER NOT NULL
);
CREATE TRIGGER IF NOT EXISTS welcome_after_email_update
AFTER UPDATE OF verified ON account_emails WHEN NEW.verified IS NOT NULL
BEGIN
  INSERT OR IGNORE INTO welcome_awards(person,granted_at)
    SELECT NEW.person,unixepoch() WHERE EXISTS (SELECT 1 FROM referrals WHERE invitee=NEW.person);
END;
CREATE TRIGGER IF NOT EXISTS welcome_after_email_insert
AFTER INSERT ON account_emails WHEN NEW.verified IS NOT NULL
BEGIN
  INSERT OR IGNORE INTO welcome_awards(person,granted_at)
    SELECT NEW.person,unixepoch() WHERE EXISTS (SELECT 1 FROM referrals WHERE invitee=NEW.person);
END;
INSERT OR IGNORE INTO welcome_awards(person,granted_at)
  SELECT r.invitee,unixepoch() FROM referrals r JOIN account_emails e ON e.person=r.invitee WHERE e.verified IS NOT NULL;

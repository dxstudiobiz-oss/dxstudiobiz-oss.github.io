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

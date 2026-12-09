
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

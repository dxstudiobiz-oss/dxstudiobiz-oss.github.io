-- Run only after configuring the representative account. Safe to repeat.
INSERT OR IGNORE INTO invite_join_awards(person,points,granted_at)
SELECT r.invitee,CASE WHEN s.person IS NULL THEN 1 ELSE 10 END,
  CASE WHEN e.verified IS NOT NULL THEN COALESCE(e.verified_at,unixepoch()) END
FROM referrals r LEFT JOIN studio_invite_sponsor s ON s.person=r.inviter
LEFT JOIN account_emails e ON e.person=r.invitee;
UPDATE referrals SET earned_at=COALESCE((SELECT granted_at FROM invite_join_awards w WHERE w.person=referrals.invitee),unixepoch())
WHERE earned_at IS NULL AND EXISTS(SELECT 1 FROM account_emails e WHERE e.person=referrals.invitee AND e.verified IS NOT NULL);

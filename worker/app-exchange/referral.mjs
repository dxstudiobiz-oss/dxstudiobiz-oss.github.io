const isSlug=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);

export function attribution(db,person,ref){
  if(!isSlug(ref))return null;
  // Included in the signup batch. A rejected duplicate signup did not make this person.
  return db.prepare(`INSERT OR IGNORE INTO referrals(invitee,inviter)
    SELECT ?,l.person FROM referral_links l JOIN people p ON p.id=?
    WHERE l.slug=? AND l.person<>?`).bind(person,person,ref,person);
}

export async function invitation(db,person,generate){
  let row=await db.prepare('SELECT slug FROM referral_links WHERE person=?').bind(person).first();
  if(!row){
    await db.prepare('INSERT OR IGNORE INTO referral_links(person,slug) VALUES(?,?)').bind(person,generate()).run();
    row=await db.prepare('SELECT slug FROM referral_links WHERE person=?').bind(person).first();
  }
  if(!row)throw Error('Could not create an invitation');
  const result=await db.prepare(`SELECT
    (SELECT COUNT(*) FROM referrals WHERE inviter=? AND earned_at IS NOT NULL) AS points,
    (SELECT points FROM invite_join_awards WHERE person=? AND granted_at IS NOT NULL) AS welcomePoints,
    (SELECT points FROM invite_join_awards WHERE person=? AND granted_at IS NULL) AS welcomePending,
    EXISTS(SELECT 1 FROM studio_invite_sponsor WHERE person=?) AS studio`).bind(person,person,person,person).first();
  return {slug:row.slug,points:result.points,welcomePoints:result.welcomePoints||0,
    welcomePending:result.welcomePending||0,inviteeReward:result.studio?10:1};
}
export async function invitationPreview(db,ref){
  if(!isSlug(ref))return {points:0};
  const row=await db.prepare(`SELECT CASE WHEN s.person IS NULL THEN 1 ELSE 10 END AS points
    FROM referral_links l LEFT JOIN studio_invite_sponsor s ON s.person=l.person WHERE slug=?`).bind(ref).first();
  return {points:row?.points||0};
}

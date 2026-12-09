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
  const score=await db.prepare(`SELECT
    (SELECT COUNT(*) FROM referrals WHERE inviter=? AND earned_at IS NOT NULL) AS points,
    COALESCE((SELECT points FROM welcome_awards WHERE person=?),0) AS welcomePoints,
    EXISTS(SELECT 1 FROM referrals WHERE invitee=?) AS invited`).bind(person,person,person).first();
  return {slug:row.slug,points:score.points,welcomePoints:score.welcomePoints,
    welcomePending:Boolean(score.invited&&!score.welcomePoints)};
}

const day=24*60*60*1000;
export async function bumpPost(db,post,person,time=Date.now()){
  // Ownership, live visibility and the rolling cooldown all gate the same write.
  const row=await db.prepare(`INSERT INTO post_bumps(post,bumped_at)
    SELECT id,? FROM posts WHERE id=? AND person=? AND status='live'
    ON CONFLICT(post) DO UPDATE SET bumped_at=excluded.bumped_at
      WHERE post_bumps.bumped_at<=?
    RETURNING bumped_at`).bind(time,post,person,time-day).first();
  if(row)return {status:200,data:{ok:true,bumpedAt:row.bumped_at,nextBumpAt:row.bumped_at+day}};
  const last=await db.prepare(`SELECT pb.bumped_at FROM posts p LEFT JOIN post_bumps pb ON pb.post=p.id
    WHERE p.id=? AND p.person=? AND p.status='live'`).bind(post,person).first();
  if(!last)return {status:404,data:{error:'끌어올릴 수 있는 내 게시글을 찾지 못했어요.'}};
  return {status:429,data:{error:'같은 글은 마지막으로 끌어올린 뒤 24시간이 지나야 다시 올릴 수 있어요.',nextBumpAt:last.bumped_at+day}};
}

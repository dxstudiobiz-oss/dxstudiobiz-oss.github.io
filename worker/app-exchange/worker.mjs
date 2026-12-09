import {attribution,invitation,invitationPreview} from './referral.mjs';
import {queueAiNote,runAiNote} from './ai-note.mjs';
import {address,mailReady,pendingEmail,issueMail,profile,accountAction} from './account.mjs';
import {nick,validPassword,secretReady,credentials,correct,admit,validNewPassword} from './auth.mjs';
import {fetchListing,validIcon} from './catalog.mjs';
import {avatarAction,maxAvatar64,ownAvatar,serveAvatar} from './avatar.mjs';
import {bumpPost} from './post-bump.mjs';
const base = '/api/app-exchange/';
const cookieName = '__Secure-dx_pilot';
const ttl = 86400 * 30;
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join('');
const hash = async s => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), x => x.toString(16).padStart(2, '0')).join('');
const now = () => Math.floor(Date.now() / 1000);
const isToken = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const isId = x => typeof x === 'string' && /^[a-f0-9-]{36}$/.test(x);
const str = (x, min, max) => typeof x === 'string' && x.trim().length >= min && x.trim().length <= max ? x.trim() : null;
function json(data, status = 200, extra = {}) {
  return Response.json(data, {status, headers: {'cache-control':'no-store','x-content-type-options':'nosniff',...extra}});
}
const error = (message, status = 400) => json({error:message}, status);
const cookie = (value, age) => cookieName+'='+value+'; Path='+base+'; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;
function storeLink(raw, type) {
  if (!raw) return null;
  if (typeof raw !== 'string' || raw.length > 500) return false;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return false;
    if (type === 'play' && u.hostname === 'play.google.com' && u.pathname === '/store/apps/details') {
      const id = u.searchParams.get('id');
      if (id && /^[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+$/.test(id)) return 'https://play.google.com/store/apps/details?id='+id;
    }
    if (type === 'ios' && u.hostname === 'apps.apple.com' && /^\/[a-z]{2}\/app(?:\/[^/]+)?\/id\d+\/?$/.test(u.pathname)) return 'https://apps.apple.com'+u.pathname;
  } catch {}
  return false;
}
function storeKey(url,kind) {
  if(!url)return null;
  const u=new URL(url);
  return kind==='play'?'play:'+u.searchParams.get('id'):'ios:'+u.pathname.match(/id(\d+)\/?$/)?.[1];
}
function monthBounds(date = new Date()) {
  const shift = 9*3600*1000;
  const local = new Date(date.getTime()+shift);
  const y = local.getUTCFullYear(), m = local.getUTCMonth();
  return {label:y+'-'+String(m+1).padStart(2,'0'), start:(Date.UTC(y,m,1)-shift)/1000, end:(Date.UTC(y,m+1,1)-shift)/1000};
}
async function current(request, db) {
  const val = request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  if (!isToken(val)) return null;
  return db.prepare('SELECT p.id,p.name,s.secret session FROM sessions s JOIN people p ON p.id=s.person WHERE s.secret=? AND s.expires>?').bind(await hash(val),now()).first();
}
const expireProofs = db => db.prepare("UPDATE proofs SET image=NULL,status='expired' WHERE status='pending' AND created<=?").bind(now()-7*86400).run();
// Scheduled runs remain preferred; ordinary visits can also wake one eligible job
// without making the feed wait for the AI service. D1 claims and quota guard all runs.
const pruneTestQuota = db => db.prepare('DELETE FROM closed_test_deleted_quota WHERE created<=?').bind(now()-86400).run();
let nextAiWake=0, nextProofSweep=0;
function wakeBoardJobs(env,ctx,hasPending) {
  if(!ctx?.waitUntil)return;
  const stamp=now();
  if(hasPending&&env.AI?.run&&stamp>=nextAiWake){
    nextAiWake=stamp+40;
    ctx.waitUntil(runAiNote(env).catch(()=>console.warn('dx_ai_board_wake')));
  }
  if(stamp>=nextProofSweep){
    nextProofSweep=stamp+3600;
    ctx.waitUntil(Promise.all([expireProofs(env.DB),pruneTestQuota(env.DB)]).catch(()=>console.warn('dx_board_retention_wake')));
  }
}
function testLink(raw) {
  if (typeof raw!=='string' || raw.length>500) return null;
  try {
    const u=new URL(raw.trim());
    if (u.origin!=='https://play.google.com' || u.username || u.password) return null;
    if (/^\/apps\/testing\/[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+\/?$/.test(u.pathname))
      return 'https://play.google.com'+u.pathname.replace(/\/$/,'');
    return storeLink(u.href,'play')||null;
  } catch {return null;}
}
async function readJson(request,limit=12000) {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '') || !request.body) return null;
  let length=0, chunks=[];
  const reader=request.body.getReader();
  while(true) {
    const {done,value}=await reader.read();
    if(done) break;
    length+=value.byteLength;
    if(length>limit) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  try { const raw=JSON.parse(await new Blob(chunks).text()); return raw && typeof raw==='object' && !Array.isArray(raw) ? raw : null; } catch { return null; }
}
export {storeLink,monthBounds,storeKey,validIcon};
export default {
async scheduled(event,env){
 if(event?.cron==='*/5 * * * *'){await runAiNote(env);return;}
 await Promise.all([expireProofs(env.DB),pruneTestQuota(env.DB)]);
 await env.DB.prepare('DELETE FROM auth_attempts WHERE expires<=?').bind(now()).run();
 await env.DB.prepare('DELETE FROM account_tokens WHERE expires<=?').bind(now()).run();
 await env.DB.prepare('DELETE FROM catalog_quota WHERE hour<?').bind(Math.floor(now()/3600)-2).run();
 await env.DB.prepare('DELETE FROM ai_app_day WHERE day<?').bind(Math.floor(now()/86400)-7).run();
},
async fetch(req, env, ctx){
  try {
    const u=new URL(req.url);
    if (!u.pathname.startsWith(base)) return error('찾을 수 없습니다.',404);
    const route=u.pathname.slice(base.length), db=env.DB;
    if (['proofs','proof-image','proof-decision'].includes(route))
      return error('스토어 후기 인증은 종료됐어요. 게시판에 사용 경험을 남겨 주세요.',410);
    if (req.method==='GET' && route==='tests') {
      const value=u.searchParams.get('page')||'1';
      const page=/^\d{1,3}$/.test(value)?Number(value):0;
      if(page<1||page>100)return error('페이지를 확인해 주세요.');
      const viewer=await current(req,db);
      const {results}=await db.prepare(`SELECT t.id,t.title,t.body,t.url,t.goal,t.created,n.name,t.closed,
        CASE WHEN t.person=? THEN 1 ELSE 0 END AS mine FROM closed_test_posts t JOIN people n ON n.id=t.person
        ORDER BY t.closed,t.created DESC,t.id DESC LIMIT 13 OFFSET ?`).bind(viewer?.id||null,(page-1)*12).all();
      return json({posts:results.slice(0,12),more:results.length>12&&page<100});
    }
    if(req.method==='GET'&&route==='avatar-image')return await serveAvatar(db,u.searchParams.get('key'),error);
    if (req.method==='GET' && route==='ranking') {
      const month=monthBounds();
      const {results}=await db.prepare(`
        WITH earned AS (
          SELECT c.person FROM community_feedback f JOIN comments c ON c.id=f.comment
          JOIN posts p ON p.id=c.post WHERE p.status='live' AND c.status='live' AND f.helpful_at>=? AND f.helpful_at<?
        ), member_scores AS (
          SELECT person,COUNT(*) AS member_earned FROM earned GROUP BY person
        ), invite_events AS (
          SELECT inviter AS person,1 AS points FROM referrals WHERE earned_at>=? AND earned_at<?
          UNION ALL
          SELECT person,points FROM invite_join_awards WHERE granted_at>=? AND granted_at<?
        ), invite_scores AS (
          SELECT person,SUM(points) AS invite_score FROM invite_events GROUP BY person
        ), app_scores AS (
          SELECT a.id,a.title,a.ios,a.play,a.icon,n.name,a.created,
            COALESCE(m.member_earned,0) AS member_earned,
            COALESCE(i.invite_score,0) AS invite_score,
            COALESCE(mb.points,0) AS member_launch_bonus,
            COALESCE(ab.points,0) AS app_launch_bonus,
            (SELECT COUNT(*) FROM app_likes l WHERE l.post=a.id) AS likes
          FROM posts a JOIN people n ON n.id=a.person
          LEFT JOIN member_scores m ON m.person=a.person
          LEFT JOIN invite_scores i ON i.person=a.person
          LEFT JOIN ranking_member_launch_bonus mb ON mb.person=a.person AND mb.month=?
          LEFT JOIN ranking_app_launch_bonus ab ON ab.post=a.id AND ab.month=?
          WHERE a.status='live'
        ), totals AS (
          SELECT *, member_earned+invite_score+member_launch_bonus AS member_score,
            member_earned+invite_score+member_launch_bonus+likes+app_launch_bonus AS score FROM app_scores
        )
        SELECT id,title,ios,play,icon,name,member_score,member_earned,invite_score,likes,member_launch_bonus,app_launch_bonus,score
        FROM totals WHERE score>0 ORDER BY score DESC,created DESC,id DESC LIMIT 3
      `).bind(month.start,month.end,month.start,month.end,month.start,month.end,month.label,month.label).all();
      return json({month:month.label,entries:results});
    }
    if (req.method==='GET' && route==='posts') {
      const post=u.searchParams.get('id');
      if (post!==null && !isId(post)) return error('게시글을 확인해 주세요.');
      const kind=post===null?u.searchParams.get('kind')||null:null;
      if (kind && !['review','feedback'].includes(kind)) return error('분류를 확인해 주세요.');
      const pageText=post===null?(u.searchParams.get('page')||'1'):'1';
      const page=/^\d{1,3}$/.test(pageText)? Number(pageText):0;
      if(page<1 || page>100) return error('페이지를 확인해 주세요.');
      const viewer=await current(req,db);
      const {results}=await db.prepare(`
        SELECT p.id,p.title,p.body,p.kind,p.ios,p.play,p.icon,p.created,n.name,
        pb.bumped_at,CASE WHEN p.person=? THEN 1 ELSE 0 END AS mine,
        (SELECT public_key FROM member_avatars WHERE person=p.person) AS avatar,
        (SELECT COUNT(*) FROM comments c WHERE c.post=p.id AND c.status='live') replies,
        (SELECT COUNT(*) FROM app_likes l WHERE l.post=p.id) AS likes,
        EXISTS(SELECT 1 FROM app_likes l WHERE l.post=p.id AND l.person=?) AS liked,
        CASE WHEN ai.status='ready' THEN ai.strength END AS ai_strength,
        CASE WHEN ai.status='ready' THEN ai.suggestion END AS ai_suggestion,
        CASE WHEN ai.status='ready' THEN ai.basis END AS ai_basis,
        CASE WHEN ai.status='ready' THEN ai.diagnosis END AS ai_diagnosis,
        CASE WHEN ai.status='skipped' OR (ai.status='running' AND ai.attempts>=3 AND ai.due<=unixepoch()) THEN 1 ELSE 0 END AS ai_failed,
        CASE WHEN (ai.status IN ('queued','running') AND ai.attempts<3) OR (ai.status='running' AND ai.due>unixepoch()) THEN 1 ELSE 0 END AS ai_pending
        FROM posts p JOIN people n ON n.id=p.person LEFT JOIN ai_app_notes ai ON ai.post=p.id LEFT JOIN post_bumps pb ON pb.post=p.id
        WHERE p.status='live' AND ${post===null?'(? IS NULL OR p.kind=?)':'p.id=?'}
        ${post===null?'ORDER BY COALESCE(pb.bumped_at,p.created*1000) DESC,(pb.bumped_at IS NOT NULL) DESC,p.id DESC LIMIT 13 OFFSET ?':'LIMIT 1'}
      `).bind(viewer?.id||null,viewer?.id||null,...(post===null?[kind,kind,(page-1)*12]:[post])).all();
      wakeBoardJobs(env,ctx,results.some(item=>item.ai_pending));
      if(post!==null){
        const found=results[0];
        return found?json({post:{...found,liked:!!found.liked}}):error('공개된 게시글을 찾지 못했어요.',404);
      }
      return json({posts:results.slice(0,12).map(post=>({...post,liked:!!post.liked})),more:results.length>12&&page<100});
    }
    if (req.method==='GET' && route==='comments') {
      const id=u.searchParams.get('post');
      if (!isId(id)) return error('게시글을 확인해 주세요.');
      const viewer=await current(req,db);
      const {results}=await db.prepare(`SELECT c.id,c.body,c.created,n.name,f.rating,
        (f.helpful_at IS NOT NULL) AS helpful,
        CASE WHEN p.person=? AND c.person<>p.person AND f.helpful_at IS NULL AND EXISTS (
          SELECT 1 FROM account_emails e WHERE e.person=c.person AND e.verified IS NOT NULL
        ) THEN 1 ELSE 0 END AS canConfirm,
        (SELECT public_key FROM member_avatars WHERE person=c.person) AS avatar FROM comments c JOIN people n ON n.id=c.person
        JOIN posts p ON p.id=c.post LEFT JOIN community_feedback f ON f.comment=c.id
        WHERE p.status='live' AND c.status='live' AND c.post=? ORDER BY c.created DESC,c.id DESC LIMIT 50`)
        .bind(viewer?.id||null,id).all();
      return json({comments:results});
    }
    if(req.method==='GET'&&route==='catalog'){
      const account=await current(req,db);
      if(!account)return error('로그인 후 이용해 주세요.',401);
      const input=u.searchParams.get('url'), ios=storeLink(input,'ios'),play=storeLink(input,'play');
      if(!ios&&!play)return error('공식 스토어 앱 링크를 넣어 주세요.');
      const kind=ios?'ios':'play',key=storeKey(ios||play,kind),stamp=now();
      const hit=await db.prepare('SELECT title,icon FROM store_catalog WHERE store_key=? AND expires>?').bind(key,stamp).first();
      if(hit?.title&&validIcon(hit.icon))return json(hit);
      const limit=await db.prepare(`INSERT INTO catalog_quota(person,hour,hits) VALUES(?,?,1)
        ON CONFLICT(person,hour) DO UPDATE SET hits=hits+1 WHERE hits<30`).bind(account.id,Math.floor(stamp/3600)).run();
      if(!limit.meta.changes)return error('링크 조회 횟수를 초과했어요. 조금 뒤 다시 시도해 주세요.',429);
      const found=await fetchListing(kind,key);
      if(!found?.title||!validIcon(found.icon))return error('스토어에서 앱과 아이콘을 확인하지 못했어요. 공개된 앱 링크인지 확인하고 다시 시도해 주세요.',422);
      const data=found;
      await db.prepare(`INSERT INTO store_catalog(store_key,title,icon,expires) VALUES(?,?,?,?)
        ON CONFLICT(store_key) DO UPDATE SET title=excluded.title,icon=excluded.icon,expires=excluded.expires`)
        .bind(key,data.title,data.icon,stamp+(found?86400:600)).run();
      return json(data);
    }
    if(req.method==='GET' && route==='points'){
      const account=await current(req,db);
      if(!account)return error('로그인 후 이용해 주세요.',401);
      const useful=`FROM community_feedback f JOIN comments c ON c.id=f.comment JOIN posts p ON p.id=c.post
        WHERE c.person=? AND c.status='live' AND p.status='live' AND f.helpful_at IS NOT NULL`;
      const total=await db.prepare('SELECT COUNT(*) AS points '+useful).bind(account.id).first();
      const {results}=await db.prepare(`SELECT strftime('%Y-%m',datetime(f.helpful_at,'unixepoch','+9 hours')) AS month,
        COUNT(*) AS points ${useful} GROUP BY month ORDER BY month DESC LIMIT 12`).bind(account.id).all();
      const month=monthBounds();
      const extra=await db.prepare(`SELECT
        (SELECT COUNT(*) FROM referrals WHERE inviter=? AND earned_at>=? AND earned_at<?) AS invite,
        (SELECT points FROM invite_join_awards WHERE person=? AND granted_at>=? AND granted_at<?) AS welcome,
        (SELECT points FROM ranking_member_launch_bonus WHERE person=? AND month=?) AS launch`)
        .bind(account.id,month.start,month.end,account.id,month.start,month.end,account.id,month.label).first();
      const currentPoints=results.find(x=>x.month===month.label)?.points||0;
      const monthInvite=extra?.invite||0,monthWelcome=extra?.welcome||0,launchBonus=extra?.launch||0;
      return json({month:month.label,current:currentPoints,cumulative:total?.points||0,months:results,
        monthInvite,monthWelcome,launchBonus,rankingPoints:currentPoints+monthInvite+monthWelcome+launchBonus});
    }
    if(req.method==='GET' && route==='my-apps'){
      const account=await current(req,db);
      if(!account)return error('로그인 후 이용해 주세요.',401);
      const {results}=await db.prepare(`SELECT title,ios,play,icon FROM posts WHERE person=? AND status<>'hidden'
        GROUP BY title,ios,play,icon ORDER BY MAX(created) DESC LIMIT 20`).bind(account.id).all();
      return json({apps:results});
    }
    if(req.method==='GET'&&route==='referral-preview'){
      return json(await invitationPreview(db,u.searchParams.get('ref')));
    }
    if(req.method==='GET'&&route==='referral'){
      const account=await current(req,db);
      if(!account)return error('로그인 후 이용해 주세요.',401);
      const {slug,...reward}=await invitation(db,account.id,token);
      return json({url:`${env.SITE_ORIGIN}/app-exchange/?ref=${slug}#sign-up`,...reward},200,{'cache-control':'no-store'});
    }
    if(req.method==='GET'&&route==='account'){
      const account=await current(req,db);
      if(!account)return error('로그인 후 이용해 주세요.',401);
      return json({name:account.name,avatar:await ownAvatar(db,account.id),...await profile(env,account.id)});
    }
    if (req.method==='GET' && route==='me') {
      const account=await current(req,db);
      return json({account:account?{name:account.name}:null,mailEnabled:mailReady(env)});
    }
    if (req.method!=='POST') return error('찾을 수 없습니다.',404);
    if (req.headers.get('origin')!==env.SITE_ORIGIN) return error('이 사이트에서만 요청할 수 있어요.',403);
    const body=await readJson(req,route==='account/avatar'?maxAvatar64+500:12000);
    if (!body) return error('입력 내용을 확인해 주세요.');
    if (route==='join' || route==='login') {
      if(!secretReady(env))return error('회원 기능을 아직 열지 않았어요.',503);
      const n=nick(body.name);
      const joining=route==='join', email=joining?address(body.email):null;
      if(joining&&mailReady(env)&&!email)return error('이메일 주소를 확인해 주세요.');
      if(!n||!(joining?validNewPassword(body.password):validPassword(body.password)))return route==='login'
        ?error('닉네임이나 비밀번호를 확인해 주세요.',403)
        :error('닉네임은 2–24자, 비밀번호는 4~20자로 입력해 주세요.');
      if(!await admit(db,env,req,n.key,route,now()))return error('시도가 너무 많아요. 잠시 후 다시 시도해 주세요.',429);
      let person, verifySent=false;
      if(route==='join'){
        person=crypto.randomUUID();
        const {salt,verifier}=await credentials(env.AUTH_PEPPER,body.password);
        const add=db.prepare('INSERT OR IGNORE INTO people(id,name,name_key,salt,verifier,created) VALUES(?,?,?,?,?,?)')
          .bind(person,n.name,n.key,salt,verifier,now());
        const ref=body.ref&&!await current(req,db)?attribution(db,person,body.ref):null;
        const result=ref?(await db.batch([add,ref]))[0]:await add.run();
        if(!result.meta.changes)return error('이미 사용 중인 닉네임이에요.',409);
        if(email&&mailReady(env)&&await admit(db,env,req,email,'mail:verify',now())&&await pendingEmail(db,person,email)){
          verifySent=await issueMail(env,'verify',person,email);
        }
      }else{
        const member=await db.prepare('SELECT id,salt,verifier FROM people WHERE name_key=?').bind(n.key).first();
        if(!await correct(env.AUTH_PEPPER,body.password,member))return error('닉네임이나 비밀번호를 확인해 주세요.',403);
        person=member.id;
      }
      const sess=token();
      await db.batch([
        db.prepare('DELETE FROM sessions WHERE expires<=?').bind(now()),
        db.prepare('INSERT INTO sessions VALUES (?,?,?)').bind(await hash(sess),person,now()+ttl)
      ]);
      return json({ok:true,verifySent},route==='join'?201:200,{'set-cookie':cookie(sess,ttl)});
    }
    const account=await current(req,db);
    if(route==='account/avatar'){
      if(!account)return error('로그인 후 이용해 주세요.',401);
      if(body.image!==null&&!await admit(db,env,req,account.id,'avatar',now()))
        return error('사진을 너무 자주 바꿨어요. 잠시 뒤 다시 시도해 주세요.',429);
      return await avatarAction({db,person:account.id,body,key:token(),json,error});
    }
    if(route.startsWith('account/'))return accountAction({req,env,ctx,route,body,user:account,json,error,expireSession:cookie('',0)});
    if (!account) return error('로그인 후 이용해 주세요.',401);
    if (route==='logout') {
      await db.prepare('DELETE FROM sessions WHERE secret=?').bind(account.session).run();
      return json({ok:true},200,{'set-cookie':cookie('',0)});
    }
    if (route==='likes') {
      if(!isId(body.post)||typeof body.liked!=='boolean')return error('게시글과 좋아요 상태를 확인해 주세요.');
      const post=await db.prepare("SELECT person FROM posts WHERE id=? AND status='live'").bind(body.post).first();
      if(!post)return error('공개된 게시글을 찾지 못했어요.',404);
      if(post.person===account.id)return error('내 앱에는 좋아요를 누를 수 없어요.',403);
      if(body.liked){
        const verified=await db.prepare('SELECT 1 FROM account_emails WHERE person=? AND verified IS NOT NULL').bind(account.id).first();
        if(!verified)return error('마이페이지에서 이메일을 확인한 뒤 좋아요를 눌러 주세요.',403);
        await db.prepare(`INSERT OR IGNORE INTO app_likes(post,person,created)
          SELECT p.id,e.person,? FROM posts p JOIN account_emails e ON e.person=?
          WHERE p.id=? AND p.status='live' AND p.person<>e.person AND e.verified IS NOT NULL`)
          .bind(now(),account.id,body.post).run();
      }else{
        await db.prepare('DELETE FROM app_likes WHERE post=? AND person=?').bind(body.post,account.id).run();
      }
      const state=await db.prepare(`SELECT COUNT(*) AS likes,
        EXISTS(SELECT 1 FROM app_likes WHERE post=? AND person=?) AS liked FROM app_likes WHERE post=?`)
        .bind(body.post,account.id,body.post).first();
      return json({likes:state.likes,liked:!!state.liked});
    }
    if (route==='post-bump') {
      if (!isId(body.post)) return error('게시글을 확인해 주세요.');
      const result=await bumpPost(db,body.post,account.id);
      return json(result.data,result.status);
    }
    if (route==='posts') {
      const title=str(body.title,2,70), description=str(body.body,10,800);
      const ios=storeLink(body.ios,'ios'), play=storeLink(body.play,'play');
      if (!title || !description || !['review','feedback'].includes(body.kind) || ios===false || play===false || !(ios||play)) return error('앱 이름, 소개, 분류와 공식 스토어 링크를 확인해 주세요.');
      const {results:verified}=await db.prepare(`SELECT store_key,title,icon FROM store_catalog WHERE store_key IN (?,?) AND expires>?
        ORDER BY (store_key LIKE 'ios:%') DESC`).bind(storeKey(ios,'ios'),storeKey(play,'play'),now()).all();
      if(verified.filter(v=>v.title&&validIcon(v.icon)).length!==Number(!!ios)+Number(!!play))
        return error('게시하기 전에 링크·아이콘 확인을 완료해 주세요.',422);
      const cache=verified.find(v=>v.title&&validIcon(v.icon));
      const id=crypto.randomUUID(), t=now();
      const same=`person=? AND status='live' AND title=? AND body=? AND kind=? AND ios IS ? AND play IS ?`;
      const identity=[account.id,title,description,body.kind,ios,play];
      // Keep the live transition in the same transaction so the referral trigger still runs.
      const [inserted,published]=await db.batch([
        db.prepare(`INSERT INTO posts (id,person,title,body,kind,ios,play,icon,created)
          SELECT ?,?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM posts WHERE person=? AND created>?)<3
            AND NOT EXISTS (SELECT 1 FROM posts WHERE ${same})`)
          .bind(id,...identity,validIcon(cache?.icon),t,account.id,t-86400,...identity),
        db.prepare("UPDATE posts SET status='live' WHERE id=? AND person=? AND status='pending'").bind(id,account.id),
        queueAiNote(db,id,storeKey(ios,'ios'),storeKey(play,'play'))
      ]);
      if(inserted.meta.changes && published.meta.changes){
        if(ctx?.waitUntil&&env.AI?.run)ctx.waitUntil(runAiNote(env,id).catch(()=>console.warn('dx_ai_cat_note_background')));
        return json({ok:true,id,status:'live'},201);
      }
      const duplicate=await db.prepare(`SELECT id FROM posts WHERE ${same} ORDER BY created DESC,id DESC LIMIT 1`).bind(...identity).first();
      if(duplicate)return json({ok:true,id:duplicate.id,status:'live',duplicate:true});
      return error('하루에 3개까지만 등록할 수 있어요.',429);
    }
    if (route==='tests' || route==='test-edit') {
      const editing=route==='test-edit';
      if(editing&&!isId(body.id))return error('모집 글을 확인해 주세요.');
      const title=str(body.title,2,70), description=str(body.body,10,800), url=testLink(body.url), goal=body.goal;
      if(!title||!description||!url||!Number.isInteger(goal)||goal<1||goal>500)
        return error('테스트 제목, 설명, 목표 인원과 Google Play 링크를 확인해 주세요.');
      if(editing){
        const saved=await db.prepare(`UPDATE closed_test_posts SET title=?,body=?,url=?,goal=?
          WHERE id=? AND person=? AND NOT EXISTS (
            SELECT 1 FROM closed_test_posts WHERE person=? AND url=? AND id<>?
          )`).bind(title,description,url,goal,body.id,account.id,account.id,url,body.id).run();
        if(saved.meta.changes)return json({ok:true});
        const owned=await db.prepare('SELECT 1 FROM closed_test_posts WHERE id=? AND person=?').bind(body.id,account.id).first();
        return owned?error('같은 링크의 모집 글이 이미 있어요.',409):error('내 모집 글만 수정할 수 있어요.',404);
      }
      const verified=await db.prepare('SELECT 1 FROM account_emails WHERE person=? AND verified IS NOT NULL').bind(account.id).first();
      if(!verified)return error('마이페이지에서 이메일을 확인한 뒤 모집 글을 올려 주세요.',403);
      const id=crypto.randomUUID(), stamp=now();
      const result=await db.prepare(`INSERT OR IGNORE INTO closed_test_posts (id,person,title,body,url,goal,created)
        SELECT ?,?,?,?,?,?,? WHERE
          (SELECT COUNT(*) FROM closed_test_posts WHERE person=? AND created>?)
          +(SELECT COUNT(*) FROM closed_test_deleted_quota WHERE person=? AND created>?)<3`)
        .bind(id,account.id,title,description,url,goal,stamp,account.id,stamp-86400,account.id,stamp-86400).run();
      if(result.meta.changes)return json({ok:true,id},201);
      const old=await db.prepare('SELECT id,closed FROM closed_test_posts WHERE person=? AND url=?').bind(account.id,url).first();
      if(old)return json({ok:true,id:old.id,duplicate:true,closed:!!old.closed});
      return error('하루에 3개까지만 모집 글을 올릴 수 있어요.',429);
    }
    if (route==='test-delete') {
      if(!isId(body.id))return error('모집 글을 확인해 주세요.');
      const [,removed]=await db.batch([
        db.prepare(`INSERT OR IGNORE INTO closed_test_deleted_quota(id,person,created)
          SELECT id,person,created FROM closed_test_posts WHERE id=? AND person=? AND created>?`)
          .bind(body.id,account.id,now()-86400),
        db.prepare('DELETE FROM closed_test_posts WHERE id=? AND person=?').bind(body.id,account.id)
      ]);
      return removed.meta.changes?json({ok:true}):error('내 모집 글만 삭제할 수 있어요.',404);
    }
    if (route==='test-close') {
      if(!isId(body.id)||typeof body.closed!=='boolean')return error('모집 글을 확인해 주세요.');
      const r=await db.prepare('UPDATE closed_test_posts SET closed=? WHERE id=? AND person=?')
        .bind(Number(body.closed),body.id,account.id).run();
      return r.meta.changes?json({ok:true}):error('내 모집 글만 변경할 수 있어요.',404);
    }
    if (route==='comment-helpful') {
      if(!isId(body.id))return error('댓글을 확인해 주세요.');
      const result=await db.prepare(`INSERT INTO community_feedback (comment,helpful_at)
        SELECT c.id,? FROM comments c JOIN posts p ON p.id=c.post
        JOIN account_emails e ON e.person=c.person AND e.verified IS NOT NULL
        WHERE c.id=? AND c.status='live' AND p.status='live' AND p.person=? AND c.person<>p.person
        ON CONFLICT(comment) DO UPDATE SET helpful_at=excluded.helpful_at WHERE community_feedback.helpful_at IS NULL`)
        .bind(now(),body.id,account.id).run();
      if(result.meta.changes)return json({ok:true,helpful:true});
      const prior=await db.prepare(`SELECT 1 FROM community_feedback f JOIN comments c ON c.id=f.comment
        JOIN posts p ON p.id=c.post WHERE c.id=? AND c.status='live' AND p.status='live' AND p.person=?
        AND f.helpful_at IS NOT NULL`).bind(body.id,account.id).first();
      return prior?json({ok:true,helpful:true}):error('내 게시글의 이메일 확인을 마친 회원 댓글만 확인할 수 있어요.',404);
    }
    if (route==='comments') {
      const message=str(body.body,10,500);
      if (!message || !isId(body.post)) return error('댓글을 10자 이상 입력해 주세요.');
      const post=await db.prepare("SELECT person FROM posts WHERE id=? AND status='live'").bind(body.post).first();
      if (!post || post.person===account.id) return error('다른 사람의 공개 글에만 참여할 수 있어요.',403);
      const rating=body.rating??null;
      if(rating!==null&&(!Number.isInteger(rating)||rating<1||rating>5))return error('게시판 평가는 1~5점 중에서 골라 주세요.');
      const id=crypto.randomUUID(),stamp=now();
      const insert=db.prepare(`INSERT OR IGNORE INTO comments (id,person,post,body,created,status)
        SELECT ?,?,?,?,?,'live' WHERE (SELECT COUNT(*) FROM comments WHERE person=? AND created>?)<10
        AND NOT EXISTS(SELECT 1 FROM comments WHERE person=? AND body=?)`)
        .bind(id,account.id,body.post,message,stamp,account.id,stamp-86400,account.id,message);
      const [r]=rating===null?[await insert.run()]:await db.batch([insert,
        db.prepare('INSERT INTO community_feedback(comment,rating) SELECT id,? FROM comments WHERE id=?').bind(rating,id)
      ]);
      return r.meta.changes ? json({ok:true,status:'live'},201) : error('같은 글에 이미 참여했거나, 같은 댓글을 썼거나, 일일 한도에 도달했어요.',409);
    }
    return error('찾을 수 없습니다.',404);
  } catch { return error('게시판에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.',503); }
}};

const SITE='https://dxstudio.dev', BASE='/api/motionprompt/', DAY=86400;
const COOKIE='mp_v1';
let catalog, catalogAt=0, catalogPromise;
const json=(value,status=200,cookie)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...(cookie?{'Set-Cookie':cookie}:{})}});
const getVisitor=req=>req.headers.get('Cookie')?.match(/(?:^|;\s*)mp_v1=([a-f0-9]{32})(?:;|$)/)?.[1];
function newVisitor(){return crypto.randomUUID().replace(/-/g,'')}
function cookie(v){return COOKIE+'='+v+'; Path='+BASE+'; Max-Age=31536000; Secure; HttpOnly; SameSite=Strict'}
async function validId(id){
 if(typeof id!=='string'||id.length>120||!/^[-\w.]+$/.test(id))return false;
 if(!catalog||Date.now()-catalogAt>300000){
   if(!catalogPromise)catalogPromise=(async()=>{const res=await fetch(SITE+'/prompts/data/popularity-ids.json',{cf:{cacheTtl:300}});if(!res.ok)throw Error('Catalog unavailable');const ids=await res.json();if(!Array.isArray(ids)||ids.length<1000||ids.some(x=>typeof x!=='string'))throw Error('Invalid catalog');catalog=new Set(ids);catalogAt=Date.now()})().finally(()=>{catalogPromise=null});
   try{await catalogPromise}catch(e){if(!catalog)throw e}
 }
 return catalog.has(id);
}
function merge(copies,likes){
 const map=Object.create(null);
 for(const r of copies)map[r.prompt_id]={copies:r.total,likes:0,day:r.day,week:r.week};
 for(const r of likes){const v=map[r.prompt_id]??={copies:0,likes:0,day:0,week:0};v.likes=r.total;v.day+=r.day*2;v.week+=r.week*2}
 return map;
}
const copyQuery='SELECT prompt_id,COUNT(*) AS total,SUM(created_at>=?) AS day,SUM(created_at>=?) AS week FROM mp_copies';
const likeQuery='SELECT prompt_id,COUNT(*) AS total,SUM(created_at>=?) AS day,SUM(created_at>=?) AS week FROM mp_likes';
async function stats(db,v,now,id){
 const where=id?' WHERE prompt_id=?':'',group=' GROUP BY prompt_id', args=[now-DAY,now-7*DAY,...(id?[id]:[])];
 const [c,l,m]=await db.batch([db.prepare(copyQuery+where+group).bind(...args),db.prepare(likeQuery+where+group).bind(...args),db.prepare('SELECT prompt_id FROM mp_likes WHERE visitor=?'+(id?' AND prompt_id=?':'')).bind(v,...(id?[id]:[]))]);
 return {counts:merge(c.results,l.results),liked:m.results.map(x=>x.prompt_id)};
}
// Global board: mp_totals/mp_daily are kept current by triggers on mp_copies/mp_likes,
// so a page view never scans the raw event tables. The snapshot is memoised in the isolate
// and cached at the edge for COUNTS_TTL seconds; the 24h/7d windows follow UTC day buckets
// (today+yesterday for day, the last 7 buckets for the week).
const COUNTS_TTL=300, COUNTS_MEMO=30, COUNTS_KEY='https://dxstudio.dev/__motionprompt_counts_v2';
let countsMemo=null;
const globalQueries={
 totals:'SELECT prompt_id,copies,likes FROM mp_totals',
 daily:'SELECT prompt_id,SUM(CASE WHEN day>=? THEN copies ELSE 0 END) AS day_copies,SUM(copies) AS week_copies,SUM(CASE WHEN day>=? THEN likes ELSE 0 END) AS day_likes,SUM(likes) AS week_likes FROM mp_daily WHERE day>=? GROUP BY prompt_id'
};
function buildGlobal(totals,daily){
 const map=Object.create(null);
 for(const r of totals)map[r.prompt_id]={copies:r.copies||0,likes:r.likes||0,day:0,week:0};
 for(const r of daily){const v=map[r.prompt_id];if(!v)continue;v.day=(r.day_copies||0)+2*(r.day_likes||0);v.week=(r.week_copies||0)+2*(r.week_likes||0)}
 return map;
}
async function globalCounts(db,ctx,now){
 if(countsMemo&&now-countsMemo.at<COUNTS_MEMO)return countsMemo.value;
 const cache=typeof caches!=='undefined'&&caches.default?caches.default:null;
 if(cache){try{const hit=await cache.match(COUNTS_KEY);if(hit){const value=await hit.json();countsMemo={at:now,value};return value}}catch{}}
 const today=Math.floor(now/DAY);
 const [t,d]=await db.batch([
  db.prepare(globalQueries.totals).bind(),
  db.prepare(globalQueries.daily).bind(today-1,today-1,today-6)
 ]);
 const value=buildGlobal(t.results,d.results);
 if(cache){
  const write=cache.put(COUNTS_KEY,new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age='+COUNTS_TTL}})).catch(()=>{});
  if(ctx?.waitUntil)ctx.waitUntil(write);else await write;
 }
 countsMemo={at:now,value};
 return value;
}
export default {async fetch(req,env,ctx){
 const url=new URL(req.url),route=url.pathname.slice(BASE.length);
 if(url.origin!==SITE||!url.pathname.startsWith(BASE))return json({error:'Not found'},404);
 if(!env.DB)return json({error:'D1 unavailable'},503);
 const now=Math.floor(Date.now()/1000);
 try{
  let member=null;
  if(req.headers.has('Authorization')){
    const bearer=req.headers.get('Authorization');
    if(!/^Bearer [\w.\-]{20,8192}$/.test(bearer))return json({error:'Invalid session'},401);
    const response=await fetch('https://czloroteotthrhzhgzuj.supabase.co/auth/v1/user',{redirect:'error',signal:AbortSignal.timeout(6000),
      headers:{apikey:env.DX_SUPABASE_PUBLIC_KEY||'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs',Authorization:bearer}});
    if(!response.ok)return json({error:'Sign in again'},401);
    const u=await response.json();
    if(!u.email_confirmed_at||u.is_anonymous||!/^[a-f0-9-]{36}$/.test(u.id))return json({error:'Confirm email'},403);
    member='user:'+u.id;
  }
  if(route==='bookmarks'){
    if(!member)return json({error:'Sign in required'},401);
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS mp_bookmarks (visitor TEXT NOT NULL,prompt_id TEXT NOT NULL,created_at INTEGER NOT NULL,PRIMARY KEY(visitor,prompt_id))').run();
    if(req.method==='POST'){
      if(req.headers.get('Origin')!==SITE||!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Invalid request'},403);
      const {id,saved}=await req.json();
      if(typeof saved!=='boolean'||!await validId(id))return json({error:'Invalid bookmark'},400);
      if(saved)await env.DB.prepare('INSERT OR IGNORE INTO mp_bookmarks(visitor,prompt_id,created_at) VALUES(?,?,?)').bind(member,id,now).run();
      else await env.DB.prepare('DELETE FROM mp_bookmarks WHERE visitor=? AND prompt_id=?').bind(member,id).run();
      return json({ok:true});
    }
    if(req.method==='GET'){
      const r=await env.DB.prepare('SELECT prompt_id FROM mp_bookmarks WHERE visitor=? ORDER BY created_at DESC').bind(member).all();
      return json({saved:r.results.map(x=>x.prompt_id)});
    }
  }
  if(req.method==='GET'&&route==='stats'){
   const v=member||getVisitor(req)||newVisitor();
   const [counts,liked]=await Promise.all([
    globalCounts(env.DB,ctx,now),
    env.DB.prepare('SELECT prompt_id FROM mp_likes WHERE visitor=?').bind(v).all()
   ]);
   return json({counts,liked:liked.results.map(x=>x.prompt_id)},200,member||getVisitor(req)?undefined:cookie(v));
  }
  if(req.method==='POST'&&route==='event'){
   if(req.headers.get('Origin')!==SITE||req.headers.get('Sec-Fetch-Site')==='cross-site')return json({error:'Same-origin requests only'},403);
   const v=member||getVisitor(req);if(!v)return json({error:'Load stats first'},409);
   if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required'},415);
   const s=await req.text();if(s.length>1024)return json({error:'Request too large'},413);
   let body;try{body=JSON.parse(s)}catch{return json({error:'Invalid JSON'},400)}
   const {id,action,liked}=body||{};
   if(!['copy','like'].includes(action)||!(await validId(id))||action==='like'&&typeof liked!=='boolean')return json({error:'Invalid event'},400);
   // Unique per visitor/prompt/day, and a cap on distinct daily copies.
   if(action==='copy'){
    const day=Math.floor(now/DAY);
    await env.DB.prepare('INSERT OR IGNORE INTO mp_copies (prompt_id,visitor,day,created_at) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM mp_copies WHERE visitor=? AND day=?)<120').bind(id,v,day,now,v,day).run();
   }else if(liked){
    await env.DB.prepare('INSERT OR IGNORE INTO mp_likes(prompt_id,visitor,created_at) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM mp_likes WHERE visitor=?)<5000').bind(id,v,now,v).run();
   }else{
    await env.DB.prepare('DELETE FROM mp_likes WHERE prompt_id=? AND visitor=?').bind(id,v).run();
   }
   return json(await stats(env.DB,v,now,id));
  }
  return json({error:'Not found'},404);
 }catch(e){console.error('MotionPrompt API error',String(e?.message||e));return json({error:'Temporarily unavailable'},503)}
}};

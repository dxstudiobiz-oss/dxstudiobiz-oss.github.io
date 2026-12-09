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
async function readJson(request) {
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '') || !request.body) return null;
  let length=0, chunks=[];
  const reader=request.body.getReader();
  while(true) {
    const {done,value}=await reader.read();
    if(done) break;
    length+=value.byteLength;
    if(length>12000) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  try { const raw=JSON.parse(await new Blob(chunks).text()); return raw && typeof raw==='object' && !Array.isArray(raw) ? raw : null; } catch { return null; }
}
export {storeLink,monthBounds};
export default {async fetch(req, env){
  try {
    const u=new URL(req.url);
    if (!u.pathname.startsWith(base)) return error('찾을 수 없습니다.',404);
    const route=u.pathname.slice(base.length), db=env.DB;
    if (req.method==='GET' && route==='ranking') {
      const month=monthBounds();
      const {results}=await db.prepare(`
        WITH scores AS (
          SELECT c.person,COUNT(DISTINCT p.person) AS score
          FROM comments c JOIN posts p ON p.id=c.post
          WHERE c.status='live' AND p.status='live' AND c.created>=? AND c.created<? AND p.person<>c.person
          GROUP BY c.person
        )
        SELECT a.id,a.title,a.ios,a.play,n.name,s.score
        FROM scores s JOIN people n ON n.id=s.person
        JOIN posts a ON a.id=(SELECT id FROM posts WHERE person=s.person AND status='live' ORDER BY created DESC,id DESC LIMIT 1)
        ORDER BY s.score DESC,n.name COLLATE NOCASE,n.id LIMIT 3
      `).bind(month.start,month.end).all();
      return json({month:month.label,entries:results});
    }
    if (req.method==='GET' && route==='posts') {
      const kind=u.searchParams.get('kind');
      if (kind && !['review','feedback'].includes(kind)) return error('분류를 확인해 주세요.');
      const pageText=u.searchParams.get('page')||'1';
      const page=/^\d{1,3}$/.test(pageText)? Number(pageText):0;
      if(page<1 || page>100) return error('페이지를 확인해 주세요.');
      const {results}=await db.prepare(`
        SELECT p.id,p.title,p.body,p.kind,p.ios,p.play,p.created,n.name,
        (SELECT COUNT(*) FROM comments c WHERE c.post=p.id AND c.status='live') replies
        FROM posts p JOIN people n ON n.id=p.person
        WHERE p.status='live' AND (? IS NULL OR p.kind=?)
        ORDER BY p.created DESC,p.id DESC LIMIT 13 OFFSET ?
      `).bind(kind,kind,(page-1)*12).all();
      return json({posts:results.slice(0,12),more:results.length>12&&page<100});
    }
    if (req.method==='GET' && route==='comments') {
      const id=u.searchParams.get('post');
      if (!isId(id)) return error('게시글을 확인해 주세요.');
      const {results}=await db.prepare(`SELECT c.body,c.created,n.name FROM comments c JOIN people n ON n.id=c.person
        JOIN posts p ON p.id=c.post WHERE p.status='live' AND c.status='live' AND c.post=?
        ORDER BY c.created DESC LIMIT 50`).bind(id).all();
      return json({comments:results});
    }
    if (req.method==='GET' && route==='me') {
      const account=await current(req,db);
      return json({account:account?{name:account.name}:null});
    }
    if (req.method!=='POST') return error('찾을 수 없습니다.',404);
    if (req.headers.get('origin')!==env.SITE_ORIGIN) return error('이 사이트에서만 요청할 수 있어요.',403);
    const body=await readJson(req);
    if (!body) return error('입력 내용을 확인해 주세요.');
    if (route==='join' || route==='login') {
      const access=token();
      let person;
      if (route==='join') {
        const name=str(body.name,2,30);
        if (!name || !isToken(body.invite)) return error('닉네임과 초대 코드를 확인해 주세요.');
        person=crypto.randomUUID();
        const inviteHash=await hash(body.invite);
        const r=await db.batch([
          db.prepare('INSERT INTO people SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM invites WHERE secret=? AND expires>?)').bind(person,name,await hash(access),now(),inviteHash,now()),
          db.prepare('DELETE FROM invites WHERE secret=? AND EXISTS(SELECT 1 FROM people WHERE id=?)').bind(inviteHash,person)
        ]);
        if (!r[0].meta.changes) return error('사용할 수 없는 초대 코드예요.',403);
      } else {
        if (!isToken(body.access)) return error('접속 키를 확인해 주세요.',403);
        const member=await db.prepare('SELECT id FROM people WHERE secret=?').bind(await hash(body.access)).first();
        if (!member) return error('접속 키를 확인해 주세요.',403);
        person=member.id;
      }
      const sess=token();
      await db.batch([
        db.prepare('DELETE FROM sessions WHERE expires<=?').bind(now()),
        db.prepare('INSERT INTO sessions VALUES (?,?,?)').bind(await hash(sess),person,now()+ttl)
      ]);
      return json(route==='join'?{access}:{ok:true},200,{'set-cookie':cookie(sess,ttl)});
    }
    const account=await current(req,db);
    if (!account) return error('로그인 후 이용해 주세요.',401);
    if (route==='logout') {
      await db.prepare('DELETE FROM sessions WHERE secret=?').bind(account.session).run();
      return json({ok:true},200,{'set-cookie':cookie('',0)});
    }
    if (route==='posts') {
      const title=str(body.title,2,70), description=str(body.body,10,800);
      const ios=storeLink(body.ios,'ios'), play=storeLink(body.play,'play');
      if (!title || !description || !['review','feedback'].includes(body.kind) || ios===false || play===false || !(ios||play)) return error('앱 이름, 소개, 분류와 공식 스토어 링크를 확인해 주세요.');
      const r=await db.prepare(`INSERT INTO posts (id,person,title,body,kind,ios,play,created)
        SELECT ?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM posts WHERE person=? AND created>?)<3`)
        .bind(crypto.randomUUID(),account.id,title,description,body.kind,ios,play,now(),account.id,now()-86400).run();
      return r.meta.changes ? json({ok:true},201) : error('하루에 3개까지만 등록할 수 있어요.',429);
    }
    if (route==='comments') {
      const message=str(body.body,10,500);
      if (!message || !isId(body.post)) return error('댓글을 10자 이상 입력해 주세요.');
      const post=await db.prepare("SELECT person FROM posts WHERE id=? AND status='live'").bind(body.post).first();
      if (!post || post.person===account.id) return error('다른 사람의 공개 글에만 참여할 수 있어요.',403);
      const r=await db.prepare(`INSERT OR IGNORE INTO comments (id,person,post,body,created)
        SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM comments WHERE person=? AND created>?)<10
        AND NOT EXISTS(SELECT 1 FROM comments WHERE person=? AND body=?)`)
        .bind(crypto.randomUUID(),account.id,body.post,message,now(),account.id,now()-86400,account.id,message).run();
      return r.meta.changes ? json({ok:true},201) : error('같은 글에 이미 참여했거나, 같은 댓글을 썼거나, 일일 한도에 도달했어요.',409);
    }
    return error('찾을 수 없습니다.',404);
  } catch { return error('게시판에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.',503); }
}};

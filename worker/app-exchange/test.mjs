import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {fetchListing} from './catalog.mjs';
import {validPassword,validNewPassword} from './auth.mjs';
import worker,{monthBounds,storeLink,storeKey} from './worker.mjs';

const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const D1={prepare(sql){
  const stmt=db.prepare(sql);
  const bound=(args=[])=>({
    bind(...params){return bound(params);},async first(){return stmt.get(...args)||null;},
    async all(){return {results:stmt.all(...args)};},
    async run(){return {meta:stmt.run(...args)};}
  });return bound();
},async batch(statements){
  db.exec('BEGIN');try{
    const result=[];for(const s of statements)result.push(await s.run());
    db.exec('COMMIT');return result;
  }catch(e){db.exec('ROLLBACK');throw e;}
}};
const origin='https://dxstudio.dev',root=origin+'/api/app-exchange/';
const env={DB:D1,SITE_ORIGIN:origin,AUTH_PEPPER:'3a'.repeat(32)};
async function req(path,body,session,from=origin,ip){
  const headers=new Headers();
  if(ip)headers.set('CF-Connecting-IP',ip);
  if(session)headers.set('Cookie',session);
  if(body!==undefined){headers.set('Content-Type','application/json');headers.set('Origin',from);}
  const r=await worker.fetch(new Request(root+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
  const setCookie=r.headers.get('set-cookie');
  return {status:r.status,data:await r.json(),session:setCookie?.split(';')[0],setCookie};
}
const password='correct test phrase';
assert.deepEqual(monthBounds(new Date('2026-12-31T15:00:00Z')).label,'2027-01');
assert.equal(monthBounds(new Date('2026-12-31T14:59:59Z')).label,'2026-12');
assert.equal(storeLink('https://play.google.com/store/apps/details?id=com.demo.app&referrer=a','play'),'https://play.google.com/store/apps/details?id=com.demo.app');
assert.equal(storeLink('https://apps.apple.com/kr/app/my-app/id12345?x=1','ios'),'https://apps.apple.com/kr/app/my-app/id12345');
assert.equal(storeLink('https://play.google.com.evil.example/store/apps/details?id=com.demo.app','play'),false);
assert.deepEqual((await req('ranking')).data.entries,[]);
const a=await req('join',{name:'A 개발자',password});
assert.equal(a.status,201);
assert.match(a.setCookie,/HttpOnly; Secure; SameSite=Strict/);
assert.equal((await req('join',{name:'a 개발자',password})).status,409);
assert.equal((await req('join',{name:'짧음',password:'abc'})).status,400);
const b=await req('join',{name:'B 개발자',password});
const x=await req('join',{name:'C 개발자',password});
assert.equal((await req('me',undefined,a.session)).data.account.name,'A 개발자');
assert.equal((await req('login',{name:'a 개발자',password})).status,200);
assert.equal((await req('login',{name:'A 개발자',password:'different test passphrase'})).status,403);
assert.equal((await req('login',{name:'Unknown name',password})).status,403);
assert.equal((await req('login',{name:'a 개발자',password},null,'https://evil.example')).status,403);
const privateRow=db.prepare("SELECT salt,verifier FROM people WHERE name_key='a 개발자'").get();
assert.match(privateRow.salt,/^[a-f0-9]{32}$/);
assert.match(privateRow.verifier,/^[a-f0-9]{64}$/);
assert.notEqual(privateRow.verifier,db.prepare("SELECT verifier FROM people WHERE name_key='b 개발자'").get().verifier);
const identifier={'앱 A':'a','앱 B':'b','앱 B2':'b2','앱 C':'c'};
const post=(title,kind='review')=>({title,body:'앱을 직접 써보신 뒤 솔직한 의견을 남겨주세요.',kind,play:'https://play.google.com/store/apps/details?id=com.demo.'+identifier[title],ios:title==='앱 B2'?'https://apps.apple.com/kr/app/id12345':null});
assert.equal((await req('posts',post('앱 A'),a.session,'https://evil.example')).status,403);
assert.equal((await req('posts',post('앱 A'))).status,401);
assert.equal((await req('posts',{...post('앱 A'),play:null},a.session)).status,400);
assert.equal((await req('posts',post('앱 A'),a.session)).status,422);
const cacheApp=(key)=>db.prepare('INSERT OR REPLACE INTO store_catalog VALUES (?,?,?,?)').run(key,'실제 조회를 모사한 앱','https://play-lh.googleusercontent.com/qa-icon',Math.floor(Date.now()/1000)+3600);
for(const key of ['play:com.demo.a','play:com.demo.b','play:com.demo.b2','play:com.demo.c','ios:12345','ios:98765','play:com.demo.invite'])cacheApp(key);
const firstPost=await req('posts',post('앱 A'),a.session);
assert.equal(firstPost.status,201); assert.equal(firstPost.data.status,'live');
const repeatPost=await req('posts',post('앱 A'),a.session);
assert.equal(repeatPost.status,200);assert.equal(repeatPost.data.duplicate,true);assert.equal(repeatPost.data.id,firstPost.data.id);
assert.equal((await req('posts',{...post('앱 A'),title:'iOS 전용 예시',ios:'https://apps.apple.com/kr/app/id98765',play:null},x.session)).status,201);
db.prepare('DELETE FROM posts WHERE title=?').run('iOS 전용 예시');
assert.equal((await req('posts',post('앱 B','feedback'),b.session)).status,201);
assert.equal((await req('posts',post('앱 B2'),b.session)).status,201);
assert.equal((await req('posts',post('앱 C'),x.session)).status,201);
assert.equal((await req('posts')).data.posts.length,4);
assert.equal((await req('posts?page=1&kind=')).data.posts.length,4);
assert.equal((await req('my-apps')).status,401);
assert.deepEqual((await req('my-apps',undefined,a.session)).data.apps.map(x=>x.title),['앱 A']);
assert.deepEqual((await req('my-apps',undefined,b.session)).data.apps.map(x=>x.title).sort(),['앱 B','앱 B2']);
assert.equal((await req('posts?page=1&kind=review')).data.posts.length,3);
const {posts}= (await req('posts')).data;
const byTitle=t=>posts.find(p=>p.title===t).id;
const comment=(t,body='설정 화면을 보니 알림 스위치 설명이 필요해요.')=>({store:'play',post:byTitle(t),body});
assert.equal((await req('comments',comment('앱 A'),a.session)).status,403);
assert.equal((await req('comments',comment('앱 B'),a.session)).status,201);
assert.equal((await req('comments',comment('앱 B'),a.session)).status,409);
assert.equal((await req('comments',comment('앱 B2'),a.session)).status,409);
assert.equal((await req('comments',comment('앱 B2','홈에서 버튼이 작아 글자 크기를 키우면 좋겠어요.'),a.session)).status,201);
assert.equal((await req('comments',comment('앱 C','시작 화면에서 계정없이 둘러볼 수 있었으면 해요.'),a.session)).status,201);
assert.equal((await req('comments',comment('앱 A'),x.session)).status,201);
assert.equal((await req('comments?post='+byTitle('앱 B'))).data.comments.length,0);
assert.deepEqual((await req('ranking')).data.entries,[]);
db.exec("UPDATE comments SET status='live'");
assert.deepEqual((await req('ranking')).data.entries,[]); // 댓글은 순위에 포함되지 않음.
const sample=(n)=>Buffer.concat([Buffer.from([255,216,255]),Buffer.alloc(20,n),Buffer.from([255,217])]).toString('base64');
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 A'),image:sample(1)},a.session)).status,403);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B'),image:sample(1)},a.session)).status,403);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B2'),image:'not-jpeg'},a.session)).status,400);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B2'),image:sample(1)},a.session)).status,201);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 C'),image:sample(1)},a.session)).status,409);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 C'),image:sample(2)},a.session)).status,201);
assert.equal((await req('proofs',{store:'ios',post:byTitle('앱 B2'),image:sample(5)},a.session)).status,201);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 A'),image:sample(3)},x.session)).status,201);
assert.equal((await req('proofs?post='+byTitle('앱 B2'))).status,401);
assert.deepEqual((await req('proofs?post='+byTitle('앱 B2'),undefined,x.session)).data.proofs,[]);
const item=(await req('proofs?post='+byTitle('앱 B2'),undefined,b.session)).data.proofs.find(p=>p.store==='play');
assert.equal(item.status,'pending');
assert.equal('image' in item,false);
async function image(session,id){
  return worker.fetch(new Request(root+'proof-image?id='+id,{headers:session?{Cookie:session}:{}}),env);
}
assert.equal((await image(null,item.id)).status,401);
assert.equal((await image(x.session,item.id)).status,404);
assert.equal((await image(a.session,item.id)).status,404); // Uploader can check status, not retrieve the original.
assert.equal((await req('proofs?post='+byTitle('앱 B2'),undefined,a.session)).data.proofs.find(x=>x.id===item.id).status,'pending');
assert.equal((await image(b.session,item.id)).status,200);
assert.equal((await image(b.session,item.id)).headers.get('cache-control'),'no-store');
assert.equal((await req('proof-decision',{id:item.id,decision:'confirmed'},x.session)).status,404);
assert.deepEqual((await req('ranking')).data.entries,[]);
assert.equal((await req('proof-decision',{id:item.id,decision:'confirmed'},b.session)).status,200);
assert.equal((await req('proof-decision',{id:item.id,decision:'confirmed'},b.session)).status,404);
assert.equal((await image(b.session,item.id)).status,404);
assert.equal(db.prepare('SELECT image FROM proofs WHERE id=?').get(item.id).image,null);
assert.deepEqual((await req('points',undefined,a.session)).data.cumulative,1);
const apple=(await req('proofs?post='+byTitle('앱 B2'),undefined,b.session)).data.proofs.find(p=>p.store==='ios');
assert.equal((await req('proof-decision',{id:apple.id,decision:'confirmed'},b.session)).status,200);
assert.equal((await req('proof-decision',{id:apple.id,decision:'confirmed'},b.session)).status,404);
assert.equal((await req('points',undefined,a.session)).data.cumulative,3);
assert.equal((await req('points')).status,401);
const proofC=(await req('proofs?post='+byTitle('앱 C'),undefined,x.session)).data.proofs[0];
await req('proof-decision',{id:proofC.id,decision:'confirmed'},x.session);
const proofA=(await req('proofs?post='+byTitle('앱 A'),undefined,a.session)).data.proofs[0];
await req('proof-decision',{id:proofA.id,decision:'confirmed'},a.session);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B2'),image:sample(4)},x.session)).status,201);
const expire=(await req('proofs?post='+byTitle('앱 B2'),undefined,b.session)).data.proofs.find(p=>p.status==='pending');
db.prepare('UPDATE proofs SET created=0 WHERE id=?').run(expire.id);
await worker.scheduled(null,env);
assert.equal(db.prepare('SELECT status FROM proofs WHERE id=?').get(expire.id).status,'expired');
assert.equal((await image(b.session,expire.id)).status,404);
const entries=(await req('ranking')).data.entries;
assert.deepEqual(entries.map(x=>[x.title,x.score]),[['앱 A',4],['앱 C',1]]);
assert.equal((await req('posts')).data.posts.find(x=>x.title==='앱 B2').confirmed,2);
assert.equal((await req('comments?post='+byTitle('앱 B'))).data.comments.length,1);
assert.equal((await req('logout',{},a.session)).status,200);
assert.equal((await req('me',undefined,a.session)).data.account,null);
const icon='https://play-lh.googleusercontent.com/example=s512';
assert.equal(storeKey('https://apps.apple.com/us/app/renamed/id12345','ios'),storeKey('https://apps.apple.com/kr/app/id12345','ios'));
const play=await fetchListing('play','play:com.demo.a',async(url)=>new Response('<meta content="진짜 앱 - Google Play 앱" property="og:title"><meta content="'+icon+'" property="og:image">'));
assert.deepEqual(play,{title:'진짜 앱',icon});
assert.equal(await fetchListing('play','play:faked',async()=>{throw Error('invalid request');}),null);
const ios=await fetchListing('ios','ios:12345',async()=>Response.json({results:[{trackId:12345,trackName:'진짜 앱',artworkUrl100:'https://is1-ssl.mzstatic.com/image/demo.jpg'}]}));
assert.equal(ios.title,'진짜 앱');
db.prepare('INSERT OR REPLACE INTO store_catalog VALUES (?,?,?,?)').run('play:com.demo.a','앱 A',icon,Math.floor(Date.now()/1000)+100);
assert.equal((await req('catalog?url='+encodeURIComponent(post('앱 A').play),undefined,b.session)).data.icon,icon);
assert.equal((await req('catalog?url='+encodeURIComponent('https://example.invalid/store/apps/details?id=a.b'),undefined,b.session)).status,400);
assert.equal(validPassword('x'.repeat(100)),true);  // legacy login compatibility
assert.equal(validNewPassword('x'.repeat(21)),false);
assert.equal(validNewPassword('1234'),true);
assert.equal((await req('account')).status,401);
assert.equal((await req('account/reset-request',{email:'test@example.com'})).status,503);
assert.equal((await req('account/nickname',{name:'한글집사'},b.session)).status,200);
assert.equal((await req('me',undefined,b.session)).data.account.name,'한글집사');
assert.deepEqual((await req('my-apps',undefined,b.session)).data.apps.map(x=>x.title).sort(),['앱 B','앱 B2']);
assert.equal((await req('account/password',{currentPassword:'wrong',password:'5678'},b.session)).status,403);
assert.equal((await req('account/password',{currentPassword:password,password:'5678'},b.session)).status,200);
assert.equal((await req('me',undefined,b.session)).data.account,null);
const updated=await req('login',{name:'한글집사',password:'5678'});
assert.equal(updated.status,200);
const messages=[];
const realFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{
  assert.equal(url,'https://api.resend.com/emails');
  messages.push(JSON.parse(options.body));
  return Response.json({id:'mock-message'});
};
try{
  env.RESEND_API_KEY='re_test_placeholder';
  env.MAIL_FROM='notice@notify.example.com';
  assert.equal((await req('account/email',{email:'Cat@Example.com',currentPassword:'5678'},updated.session)).status,200);
  assert.equal((await req('account',undefined,updated.session)).data.pendingEmail,'cat@example.com');
  assert.equal((await req('account/reset-request',{email:'cat@example.com'})).status,200);
  assert.equal(messages.length,1); // pending email is not used for recovery.
  const verify=messages[0].text.match(/#email-verify=([a-f0-9]{64})/)[1];
  assert.equal((await req('account/verify',{token:verify})).status,200);
  assert.equal((await req('account/verify',{token:verify})).status,400);
  assert.equal((await req('account',undefined,updated.session)).data.email,'cat@example.com');
  assert.equal((await req('account/reset-request',{email:'cat@example.com'})).status,200);
  assert.equal(messages.length,2);
  const reset=messages[1].text.match(/#password-reset=([a-f0-9]{64})/)[1];
  assert.equal((await req('account/reset',{token:reset,password:'6248'})).status,200);
  assert.equal((await req('account/reset',{token:reset,password:'5678'})).status,400);
  assert.equal((await req('me',undefined,updated.session)).data.account,null);
  assert.equal((await req('login',{name:'한글집사',password:'6248'})).status,200);
  const owner=await req('login',{name:'한글집사',password:'6248'});
  assert.equal((await req('referral')).status,401);
  db.prepare("INSERT INTO studio_invite_sponsor(slot,person) SELECT 1,id FROM people WHERE name='한글집사'").run();
  const invitation=(await req('referral',undefined,owner.session)).data;
  assert.equal(invitation.inviteeReward,10);
  assert.deepEqual(Object.keys(invitation).sort(),['inviteeReward','points','url','welcomePending','welcomePoints']);
  assert.equal(invitation.points,0);
  const link=new URL(invitation.url);
  const ref=link.searchParams.get('ref');
  assert.equal(link.origin,origin);
  assert.equal(link.pathname,'/app-exchange/');
  assert.equal(link.hash,'#sign-up');
  assert.match(ref,/^[a-f0-9]{64}$/);
  assert.deepEqual((await req('referral-preview?ref='+ref)).data,{points:10});
  assert.equal((await req('referral',undefined,owner.session)).data.url,invitation.url);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM referrals').get().n,0);
  assert.equal((await req('join',{name:'한글집사',password,email:'duplicate@example.com',ref})).status,409);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM referrals').get().n,0);
  const ownerPoints=async()=> (await req('referral',undefined,owner.session)).data.points;
  async function joinInvite(i,slug=ref,session){
    const result=await req('join',{name:'새 참가자 '+i,password,email:`guest${i}@example.com`,ref:slug},session,origin,'192.0.2.'+i);
    assert.equal(result.status,201);
    const token=messages.at(-1).text.match(/#email-verify=([a-f0-9]{64})/)[1];
    return {...result,token};
  }
  async function verifyInvite(t){
    assert.equal((await req('account/verify',{token:t})).status,200);
  }
  const refRanking=await req('ranking');
  const refActivity=await req('points',undefined,owner.session);
  const guest1=await joinInvite(1);
  const score=async session=>(await req('referral',undefined,session)).data;
  assert.equal((await score(guest1.session)).welcomePending,10);
  assert.equal((await score(guest1.session)).welcomePoints,0);
  const invitedPost={title:'초대 앱 1',body:'첫 화면과 검색 접근성을 확인해 주세요.',kind:'feedback',play:'https://play.google.com/store/apps/details?id=com.demo.invite'};
  assert.equal(await ownerPoints(),0);
  assert.equal((await req('posts',invitedPost,guest1.session)).status,201);
  assert.equal(await ownerPoints(),0); // Public, but no verified email.
  await verifyInvite(guest1.token);
  assert.equal((await score(guest1.session)).welcomePoints,10);
  assert.equal((await req('account/verify',{token:guest1.token})).status,400);
  assert.equal(await ownerPoints(),1);
  db.prepare("UPDATE posts SET status='hidden' WHERE title=?").run(invitedPost.title);
  db.prepare("UPDATE posts SET status='live' WHERE title=?").run(invitedPost.title);
  assert.equal(await ownerPoints(),1); // Approval repeated; no second point.
  const guest2=await joinInvite(2);
  await verifyInvite(guest2.token);
  assert.equal(await ownerPoints(),2);
  assert.equal((await req('comments',comment('앱 A','첫 화면에서 리플레이 메뉴를 찾기 쉬웠어요.'),guest2.session)).status,201);
  assert.equal(await ownerPoints(),2);
  db.prepare("UPDATE comments SET status='live' WHERE person=(SELECT id FROM people WHERE name=?)").run('새 참가자 2');
  assert.equal(await ownerPoints(),2);
  const guest3=await joinInvite(3);
  await verifyInvite(guest3.token);
  assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B'),image:sample(6)},guest3.session)).status,403);
  assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B2'),image:sample(6)},guest3.session)).status,201);
  const guest3Proof=(await req('proofs?post='+byTitle('앱 B2'),undefined,owner.session)).data.proofs.find(p=>p.status==='pending');
  assert.equal((await req('proof-decision',{id:guest3Proof.id,decision:'confirmed'},owner.session)).status,200);
  assert.equal(await ownerPoints(),3); // Store proof never changes invite points.
  assert.equal((await req('login',{name:'새 참가자 3',password,ref:'f'.repeat(64)})).status,200);
  const otherInvite=(await req('referral',undefined,x.session)).data;
  const otherRef=new URL(otherInvite.url).searchParams.get('ref');
  assert.equal((await req('login',{name:'새 참가자 3',password,ref:otherRef})).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM referrals WHERE inviter=(SELECT id FROM people WHERE name=?)').get('C 개발자').n,0);
  assert.deepEqual((await req('referral-preview?ref='+otherRef)).data,{points:1});
  const ordinary=await joinInvite(6,otherRef);
  assert.equal((await score(ordinary.session)).welcomePending,1);
  await verifyInvite(ordinary.token);
  assert.equal((await score(ordinary.session)).welcomePoints,1);
  assert.equal((await score(x.session)).points,1);
  assert.deepEqual((await req('referral-preview?ref='+'f'.repeat(64))).data,{points:0});
  const unknown=await joinInvite(4,'f'.repeat(64));
  await verifyInvite(unknown.token);
  assert.equal((await score(unknown.session)).welcomePoints,0);
  const ownSession=await joinInvite(5,ref,owner.session);
  await verifyInvite(ownSession.token);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM referrals').get().n,4);
  db.exec(readFileSync(new URL('./referral-tier-backfill.sql',import.meta.url),'utf8'));
  assert.equal((await score(ordinary.session)).welcomePoints,1);
  assert.equal((await score(guest1.session)).welcomePoints,10);
  assert.deepEqual((await req('ranking')).data,refRanking.data);
  assert.deepEqual((await req('points',undefined,owner.session)).data,refActivity.data);
} finally {globalThis.fetch=realFetch;}
console.log('PASS: private invite links, representative +10 / regular +1 with verified email, no raw-click/store-proof/duplicate awards, separate rankings');
console.log('PASS: Korean nickname change, password change/session invalidation, verified-email-only recovery, single-use reset');
console.log('PASS: Korea month, links, nickname/password/session, authorization, moderation, duplicates, restricted proof access, confirmation, image deletion, expiry, ranking, logout');

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {fetchListing} from './catalog.mjs';
import {runAiNote,snapshot} from './ai-note.mjs';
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
async function req(path,body,session,from=origin,ip,ctx){
  const headers=new Headers();
  if(ip)headers.set('CF-Connecting-IP',ip);
  if(session)headers.set('Cookie',session);
  if(body!==undefined){headers.set('Content-Type','application/json');headers.set('Origin',from);}
  const r=await worker.fetch(new Request(root+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env,ctx);
  const setCookie=r.headers.get('set-cookie');
  return {status:r.status,data:await r.json(),session:setCookie?.split(';')[0],setCookie};
}
const password='correct test phrase';
assert.deepEqual(monthBounds(new Date('2026-12-31T15:00:00Z')).label,'2027-01');
assert.equal(monthBounds(new Date('2026-12-31T14:59:59Z')).label,'2026-12');
assert.equal(storeLink('https://play.google.com/store/apps/details?id=com.demo.app&referrer=a','play'),'https://play.google.com/store/apps/details?id=com.demo.app');
assert.equal(storeLink('https://play.google.com/intl/ko/store/apps/details?id=com.demo.app&hl=ko','play'),'https://play.google.com/store/apps/details?id=com.demo.app');
assert.equal(storeLink('https://apps.apple.com/kr/app/my-app/id12345?x=1','ios'),'https://apps.apple.com/kr/app/my-app/id12345');
assert.equal(storeLink('https://apps.apple.com/app/id12345?l=ko','ios'),'https://apps.apple.com/app/id12345');
assert.equal(storeLink('https://itunes.apple.com/kr/app/demo/id12345?mt=8','ios'),'https://apps.apple.com/kr/app/demo/id12345');
assert.equal(storeLink('https://apps.apple.com.evil.example/app/id12345','ios'),false);
assert.equal(storeLink('https://itunes.apple.com.evil.example/app/id12345','ios'),false);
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
{
  // Without a cached catalog row the server looks the listing up itself; an unreachable or invalid listing still fails clearly.
  const beforeFetch=globalThis.fetch;
  try{
    globalThis.fetch=async()=>new Response('not found',{status:404});
    const failed=await req('posts',post('앱 A'),a.session);
    assert.equal(failed.status,422);
    assert.match(failed.data.error,/Google Play에서 앱과 아이콘을 확인하지 못했어요/);
  }finally{globalThis.fetch=beforeFetch;}
}
const cacheApp=(key)=>db.prepare('INSERT OR REPLACE INTO store_catalog VALUES (?,?,?,?)').run(key,'실제 조회를 모사한 앱','https://play-lh.googleusercontent.com/qa-icon',Math.floor(Date.now()/1000)+3600);
for(const key of ['play:com.demo.a','play:com.demo.b','play:com.demo.b2','play:com.demo.c','ios:12345','ios:98765','play:com.demo.invite'])cacheApp(key);
const firstPost=await req('posts',post('앱 A'),a.session);
assert.equal(firstPost.status,201); assert.equal(firstPost.data.status,'live');
const repeatPost=await req('posts',post('앱 A'),a.session);
assert.equal(repeatPost.status,200);assert.equal(repeatPost.data.duplicate,true);assert.equal(repeatPost.data.id,firstPost.data.id);
assert.equal((await req('posts',{...post('앱 A'),title:'iOS 전용 예시',ios:'https://apps.apple.com/kr/app/id98765',play:null},x.session)).status,201);
db.prepare('DELETE FROM posts WHERE title=?').run('iOS 전용 예시');
{
  // A storefront-less App Store link that is missing from store_catalog is fetched and cached during POST /posts.
  const beforeFetch=globalThis.fetch;
  try{
    globalThis.fetch=async(url)=>{
      assert.match(String(url),/itunes\.apple\.com\/lookup\?.*id=55555/);
      return Response.json({results:[{trackId:55555,trackName:'자동 조회 앱',artworkUrl100:'https://is1-ssl.mzstatic.com/image/demo.jpg'}]});
    };
    const lookedUp=await req('posts',{...post('앱 A'),title:'iOS 자동 조회 예시',ios:'https://apps.apple.com/app/id55555',play:null},x.session);
    assert.equal(lookedUp.status,201);
    assert.equal(db.prepare('SELECT icon FROM posts WHERE id=?').get(lookedUp.data.id).icon,'https://is1-ssl.mzstatic.com/image/demo.jpg');
    assert.ok(db.prepare("SELECT 1 AS hit FROM store_catalog WHERE store_key='ios:55555' AND expires>?").get(Math.floor(Date.now()/1000)));
    db.prepare('DELETE FROM posts WHERE id=?').run(lookedUp.data.id);
    db.prepare("DELETE FROM store_catalog WHERE store_key='ios:55555'").run();
  }finally{globalThis.fetch=beforeFetch;}
}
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
const directA=await req('posts?id='+byTitle('앱 A')+'&page=100&kind=feedback',undefined,a.session);
assert.equal(directA.status,200);assert.equal(directA.data.post.title,'앱 A');assert.equal(directA.data.post.mine,1);
assert.equal((await req('posts?id='+byTitle('앱 A'))).data.post.mine,0);
assert.equal((await req('posts?id=bad')).status,400);
assert.equal((await req('posts?id='+crypto.randomUUID())).status,404);

// Owner-only bump sorts public lists but does not modify the post or points.
const bump={post:byTitle('앱 A')};
const originalA=db.prepare('SELECT * FROM posts WHERE id=?').get(bump.post);
db.prepare('UPDATE posts SET created=created-1 WHERE id=?').run(bump.post);
const earlierA=db.prepare('SELECT * FROM posts WHERE id=?').get(bump.post);
assert.notEqual((await req('posts')).data.posts[0].id,bump.post);
assert.equal((await req('posts',undefined,a.session)).data.posts.find(p=>p.id===bump.post).mine,1);
assert.equal((await req('posts',undefined,b.session)).data.posts.find(p=>p.id===bump.post).mine,0);
assert.equal((await req('posts')).data.posts.find(p=>p.id===bump.post).mine,0);
assert.equal((await req('post-bump',bump)).status,401);
assert.equal((await req('post-bump',bump,b.session)).status,404);
assert.equal((await req('post-bump',{post:'bad'},a.session)).status,400);
assert.equal((await req('post-bump',bump,a.session,'https://evil.example')).status,403);
const simultaneously=await Promise.all([req('post-bump',bump,a.session),req('post-bump',bump,a.session)]);
assert.deepEqual(simultaneously.map(x=>x.status).sort(),[200,429]);
const firstBump=simultaneously.find(x=>x.status===200).data;
assert.equal(firstBump.nextBumpAt-firstBump.bumpedAt,86400000);
assert.equal((await req('posts')).data.posts[0].id,bump.post);
assert.equal((await req('posts?page=1&kind=review')).data.posts[0].bumped_at,firstBump.bumpedAt);
assert.deepEqual(db.prepare('SELECT * FROM posts WHERE id=?').get(bump.post),earlierA);
assert.equal((await req('points',undefined,a.session)).data.cumulative,0);
assert.deepEqual((await req('ranking')).data.entries,[]);
db.prepare('UPDATE post_bumps SET bumped_at=? WHERE post=?').run(Date.now()-86400000,bump.post);
assert.equal((await req('post-bump',bump,a.session)).status,200);
db.prepare("UPDATE posts SET status='hidden' WHERE id=?").run(bump.post);
assert.equal((await req('post-bump',bump,a.session)).status,404);
assert.equal((await req('posts')).data.posts.some(p=>p.id===bump.post),false);
assert.equal((await req('posts?id='+bump.post,undefined,a.session)).status,404);
db.prepare("UPDATE posts SET status='live',created=? WHERE id=?").run(originalA.created,bump.post);
console.log('PASS: owner-only bump, atomic 24h cooldown, order, unchanged original, no rank/point changes.');
const comment=(t,body='설정 화면을 보니 알림 스위치 설명이 필요해요.')=>({store:'play',post:byTitle(t),body});
assert.equal((await req('comments',comment('앱 A'),a.session)).status,403);
const newComment=await req('comments',comment('앱 B'),a.session);
assert.equal(newComment.status,201);assert.equal(newComment.data.status,'live');
assert.equal((await req('comments',comment('앱 B'),a.session)).status,409);
assert.equal((await req('comments',comment('앱 B2'),a.session)).status,409);
assert.equal((await req('comments',comment('앱 B2','홈에서 버튼이 작아 글자 크기를 키우면 좋겠어요.'),a.session)).status,201);
assert.equal((await req('comments',comment('앱 C','시작 화면에서 계정없이 둘러볼 수 있었으면 해요.'),a.session)).status,201);
assert.equal((await req('comments',comment('앱 A'),x.session)).status,201);
const publicComments=(await req('comments?post='+byTitle('앱 B'))).data.comments;
assert.equal(publicComments.length,1);assert.equal(publicComments[0].body,comment('앱 B').body);
assert.equal((await req('posts?id='+byTitle('앱 B'))).data.post.replies,1);
const historical=crypto.randomUUID();
db.prepare("INSERT INTO comments(id,person,post,body,created,status) SELECT ?,person,?,?,unixepoch(),'pending' FROM posts WHERE id=?")
  .run(historical,byTitle('앱 B'),'기존 공개 대기 상태로 등록된 과거 댓글입니다.',byTitle('앱 C'));
assert.equal((await req('comments?post='+byTitle('앱 B'))).data.comments.length,1);
db.prepare("DELETE FROM comments WHERE id=?").run(historical);
// 받은 댓글도 앱 순위 점수에 들어간다. 다른 회원이 남긴 공개 댓글 1개당 1점.
{
  const ranked=(await req('ranking')).data.entries;
  assert.equal(ranked.length,4);
  for(const title of ['앱 A','앱 B','앱 B2','앱 C']){
    const row=ranked.find(entry=>entry.id===byTitle(title));
    assert.ok(row,title+' should be ranked by its received comment');
    assert.equal(row.comments,1);
    assert.equal(row.likes,0);
    assert.equal(row.score,1);
  }
  // 숨긴 댓글, 대기 중 댓글, 글쓴이 본인 댓글은 받은 댓글로 세지 않는다.
  const pendingComment=crypto.randomUUID(), ownerComment=crypto.randomUUID();
  db.prepare("INSERT INTO comments(id,person,post,body,created,status) SELECT ?,id,?,?,unixepoch(),'pending' FROM people WHERE name='B 개발자'")
    .run(pendingComment,byTitle('앱 A'),'아직 공개되지 않은 댓글입니다.');
  db.prepare("INSERT INTO comments(id,person,post,body,created,status) SELECT ?,person,?,?,unixepoch(),'live' FROM posts WHERE id=?")
    .run(ownerComment,byTitle('앱 A'),'글쓴이가 직접 남긴 메모입니다.',byTitle('앱 A'));
  assert.equal((await req('ranking')).data.entries.find(entry=>entry.id===byTitle('앱 A')).comments,1);
  db.prepare('DELETE FROM comments WHERE id IN (?,?)').run(pendingComment,ownerComment);
}
const sample=(n)=>Buffer.concat([Buffer.from([255,216,255]),Buffer.alloc(20,n),Buffer.from([255,217])]).toString('base64');
const avatarFixture='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAYABgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwBtFFFeoAUUUUAFFFFABRRRQB//2Q==';
assert.equal((await req('account/avatar',{image:avatarFixture})).status,401);
assert.equal((await req('account/avatar',{image:avatarFixture},b.session,'https://other.example')).status,403);
assert.equal((await req('account/avatar',{image:sample(1)},b.session)).status,400);
const avatarData=Buffer.from(avatarFixture,'base64');
const withExif=Buffer.concat([avatarData.subarray(0,2),Buffer.from([255,225,0,6,69,88,73,70]),avatarData.subarray(2)]).toString('base64');
assert.equal((await req('account/avatar',{image:withExif},b.session)).status,400);
const avatar=await req('account/avatar',{image:avatarFixture},b.session);
assert.equal(avatar.status,200);assert.match(avatar.data.avatar,/^[a-f0-9]{64}$/);
const avatarLink='avatar-image?key='+avatar.data.avatar;
const publicPhoto=await worker.fetch(new Request(root+avatarLink),env);
assert.equal(publicPhoto.status,200);assert.equal(publicPhoto.headers.get('content-type'),'image/jpeg');
assert.equal(publicPhoto.headers.get('cache-control'),'no-store');
assert.equal((await req('account',undefined,b.session)).data.avatar,avatar.data.avatar);
assert.equal((await req('account',undefined,a.session)).data.avatar,null);
const publicApp=(await req('posts')).data.posts.find(p=>p.title==='앱 B2');
assert.equal(publicApp.avatar,avatar.data.avatar);assert.equal('jpeg' in publicApp,false);
assert.equal((await req('account/avatar',{image:null},a.session)).status,200);
assert.equal((await req('account',undefined,b.session)).data.avatar,avatar.data.avatar);
const changed=await req('account/avatar',{image:avatarFixture},b.session);
assert.notEqual(changed.data.avatar,avatar.data.avatar);assert.equal((await req(avatarLink)).status,404);
assert.equal((await req('account/avatar',{image:null},b.session)).status,200);
assert.equal((await req('avatar-image?key='+changed.data.avatar)).status,404);
// A legacy store proof never contributes to activity/ranking and is inaccessible.
const beforeProofRank=(await req('ranking')).data;
const legacy=crypto.randomUUID();
const stamp=Math.floor(Date.now()/1000);
const userA=db.prepare("SELECT id FROM people WHERE name_key='a 개발자'").get().id;
const setVerified=db.prepare('INSERT INTO account_emails(person,verified,verified_at) VALUES(?,?,?)');
db.prepare(`INSERT INTO proofs (id,person,post,store,store_key,image,digest,created,decided,status)
  VALUES(?,?,?,?,?,NULL,?,?,?,'confirmed')`).run(legacy,userA,byTitle('앱 B2'),'play','play:com.demo.b2','synthetic-confirmed',stamp,stamp);
db.prepare('INSERT INTO proof_bonus VALUES(?,?,?,?)').run(userA,'ios:12345','play:com.demo.b2',stamp);
assert.equal((await req('proofs?post='+byTitle('앱 B2'),undefined,b.session)).status,410);
assert.equal((await req('proof-image?id='+legacy,undefined,b.session)).status,410);
assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B2'),image:sample(1)},a.session)).status,410);
assert.equal((await req('proof-decision',{id:legacy,decision:'confirmed'},b.session)).status,410);
assert.deepEqual((await req('ranking')).data,beforeProofRank);
assert.equal((await req('points',undefined,a.session)).data.cumulative,0);
assert.equal((await req('points')).status,401);
const commentId=publicComments[0].id;
const helpful=(id,session)=>req('comment-helpful',{id},session);
assert.equal((await helpful(commentId,b.session)).status,404); // Author has not verified recovery email.
setVerified.run(userA,'feedback-a@example.com',stamp);
assert.equal((await helpful(commentId)).status,401);
assert.equal((await helpful(commentId,a.session)).status,404);
assert.equal((await helpful(commentId,x.session)).status,404);
assert.equal((await helpful(commentId,b.session)).status,200);
assert.equal((await helpful(commentId,b.session)).status,200);
assert.equal((await req('points',undefined,a.session)).data.cumulative,1);
const afterHelpful=(await req('ranking')).data.entries.find(e=>e.id===byTitle('앱 A'));
assert.equal(afterHelpful.member_earned,1);
assert.equal(afterHelpful.comments,1);
assert.equal(afterHelpful.score,2);
assert.equal((await req('comments?post='+byTitle('앱 B'))).data.comments[0].helpful,1);
const evaluation={...comment('앱 A','화면 스크롤은 부드럽지만 정렬 기준이 잘 안 보여요.'),rating:2};
assert.equal((await req('comments',{...evaluation,rating:6},b.session)).status,400);
assert.equal((await req('comments',evaluation,b.session)).status,201);
const cmt=(await req('comments?post='+byTitle('앱 A'),undefined,a.session)).data.comments.find(it=>it.rating===2);
assert.equal(cmt.body,evaluation.body);
assert.equal(cmt.canConfirm,0);
assert.equal((await req('comments?post='+byTitle('앱 A'))).data.comments.find(it=>it.rating===2).canConfirm,0);
assert.equal((await req('points',undefined,b.session)).data.cumulative,0);
const recruitment={title:'앱 모집 테스트',body:'장바구니 항목을 추가해 보시고 오류를 알려주세요.',url:'https://play.google.com/apps/testing/com.demo.a?tracking=abc',goal:12};
assert.equal((await req('tests')).data.posts.length,0);
assert.equal((await req('tests',recruitment)).status,401);
assert.equal((await req('tests',recruitment,b.session)).status,403);
assert.equal((await req('tests',{...recruitment,url:'https://example.com/test'},a.session)).status,400);
assert.equal((await req('tests',{...recruitment,goal:0},a.session)).status,400);
const recruitmentPost=await req('tests',recruitment,a.session);
assert.equal(recruitmentPost.status,201);
const testId=recruitmentPost.data.id;
assert.equal((await req('tests',recruitment,a.session)).data.id,testId);
const tests=(await req('tests')).data.posts;
assert.equal(tests.length,1);
assert.equal(tests[0].url,'https://play.google.com/apps/testing/com.demo.a');
assert.deepEqual(Object.keys(tests[0]).sort(),['applicants','approved','body','checkins','closed','created','goal','id','mine','my_application','my_application_email','name','title','url']);
assert.equal(tests[0].mine,0);
assert.equal((await req('tests',undefined,a.session)).data.posts[0].mine,1);
assert.equal((await req('test-close',{id:testId,closed:true},b.session)).status,404);
assert.equal((await req('test-close',{id:testId,closed:true},a.session)).status,200);
assert.equal((await req('tests')).data.posts[0].closed,1);
assert.equal((await req('test-close',{id:testId,closed:false},a.session)).status,200);
assert.equal((await req('tests')).data.posts[0].closed,0);
const edit={id:testId,title:'수정한 앱 테스트',body:'온보딩 화면을 이용한 뒤 가독성을 알려주세요.',url:'https://play.google.com/apps/testing/com.demo.b?tracking=ignore',goal:15};
assert.equal((await req('test-edit',edit)).status,401);
assert.equal((await req('test-edit',edit,b.session)).status,404);
assert.equal((await req('test-edit',{...edit,url:'https://example.com'},a.session)).status,400);
assert.equal((await req('test-edit',{...edit,goal:501},a.session)).status,400);
assert.equal((await req('test-close',{id:testId,closed:true},a.session)).status,200);
assert.equal((await req('test-edit',edit,a.session)).status,200);
const edited=(await req('tests')).data.posts[0];
assert.equal(edited.id,testId);
assert.equal(edited.created,tests[0].created);
assert.equal(edited.title,edit.title);
assert.equal(edited.body,edit.body);
assert.equal(edited.url,'https://play.google.com/apps/testing/com.demo.b');
assert.equal(edited.goal,15);
assert.equal(edited.closed,1);
const other=(await req('tests',{...recruitment,url:'https://play.google.com/apps/testing/com.demo.c'},a.session));
assert.equal(other.status,201);
assert.equal((await req('test-edit',{...edit,url:'https://play.google.com/apps/testing/com.demo.c'},a.session)).status,409);
assert.equal((await req('test-delete',{id:testId})).status,401);
assert.equal((await req('test-delete',{id:testId},a.session,'https://different.example')).status,403);
assert.equal((await req('test-delete',{id:testId},b.session)).status,404);
assert.equal((await req('test-delete',{id:testId},a.session)).status,200);
assert.equal((await req('test-delete',{id:testId},a.session)).status,404);
assert.equal((await req('test-edit',edit,a.session)).status,404);
assert.equal((await req('tests')).data.posts.some(p=>p.id===testId),false);
assert.equal(db.prepare('SELECT 1 FROM closed_test_posts WHERE id=?').get(testId),undefined);
assert.equal((await req('tests',edit,a.session)).status,201); // Same URL can be posted again.
assert.equal((await req('tests',{...recruitment,url:'https://play.google.com/apps/testing/com.demo.limit'},a.session)).status,429);
assert.equal((await req('points',undefined,a.session)).data.cumulative,1);
console.log('PASS: recruitment owner-only edit, delete, duplicate link protection, public removal and rolling quota');
// Testers leave a Google Play address under a recruitment post. Only the post owner
// (and the tester herself) ever receives that address, and confirming a tester grants
// one activity point. A daily check-in confirmed by the owner grants one point per
// KST day, on top of the same monthly activity score used by the app ranking.
{
  const openPosts=(await req('tests')).data.posts;
  const recruitB=openPosts.find(p=>p.url==='https://play.google.com/apps/testing/com.demo.b');
  const recruitC=openPosts.find(p=>p.url==='https://play.google.com/apps/testing/com.demo.c');
  assert.ok(recruitB&&recruitC);
  assert.equal(recruitB.applicants,0);
  const tester=await req('join',{name:'D 테스터',password});
  assert.equal(tester.status,201);
  const testerMail='D.Tester@Example.com';
  const testerAddress='d.tester@example.com';
  assert.equal((await req('test-applications?post='+recruitB.id)).data.applications.length,0);
  assert.equal((await req('test-applications?post=bad')).status,400);
  assert.equal((await req('test-applications?post='+crypto.randomUUID())).status,404);
  assert.equal((await req('test-apply',{post:recruitB.id,email:testerMail})).status,401);
  assert.equal((await req('test-apply',{post:recruitB.id,email:testerMail},a.session)).status,403);
  assert.equal((await req('test-apply',{post:crypto.randomUUID(),email:testerMail},tester.session)).status,404);
  assert.equal((await req('test-apply',{post:recruitB.id,email:'not-an-address'},tester.session)).status,400);
  assert.equal((await req('test-apply',{post:recruitB.id,email:testerMail,body:'가'.repeat(301)},tester.session)).status,400);
  const applied=await req('test-apply',{post:recruitB.id,email:testerMail,body:'알림 기능을 써보고 싶어요.'},tester.session);
  assert.equal(applied.status,201);
  assert.equal(applied.data.status,'pending');
  const applicationId=applied.data.id;
  // Re-submitting fixes the address instead of failing as a duplicate.
  const corrected=await req('test-apply',{post:recruitB.id,email:'d.tester@gmail.com',body:'알림 기능을 써보고 싶어요.'},tester.session);
  assert.equal(corrected.status,200);
  assert.equal(corrected.data.id,applicationId);
  assert.equal(corrected.data.updated,true);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM closed_test_applications').get().n,1);
  assert.equal(db.prepare('SELECT email FROM closed_test_applications WHERE id=?').get(applicationId).email,'d.tester@gmail.com');
  const mineRow=(await req('tests',undefined,tester.session)).data.posts.find(p=>p.id===recruitB.id);
  assert.equal(mineRow.applicants,1);
  assert.equal(mineRow.my_application,'pending');
  assert.equal(mineRow.my_application_email,'d.tester@gmail.com');
  assert.equal((await req('tests')).data.posts.find(p=>p.id===recruitB.id).my_application,null);
  // The contact address is never public: not to visitors, not to other members.
  const publicView=(await req('test-applications?post='+recruitB.id)).data;
  const memberView=(await req('test-applications?post='+recruitB.id,undefined,b.session)).data;
  const ownView=(await req('test-applications?post='+recruitB.id,undefined,tester.session)).data;
  const ownerView=(await req('test-applications?post='+recruitB.id,undefined,a.session)).data;
  assert.equal(publicView.owner,false);
  assert.equal(publicView.applicants,1);
  assert.equal(publicView.approved,0);
  assert.equal(publicView.applications[0].email,null);
  assert.equal(memberView.applications[0].email,null);
  assert.equal(JSON.stringify(publicView).includes('d.tester@gmail.com'),false);
  assert.equal(JSON.stringify(memberView).includes('d.tester@gmail.com'),false);
  assert.equal(ownView.applications[0].email,'d.tester@gmail.com');
  assert.equal(ownView.applications[0].mine,true);
  assert.equal(ownerView.owner,true);
  assert.equal(ownerView.applications[0].email,'d.tester@gmail.com');
  assert.equal(ownerView.applications[0].mine,false);
  assert.equal(ownerView.applications[0].body,'알림 기능을 써보고 싶어요.');
  assert.equal(publicView.applications[0].body,'알림 기능을 써보고 싶어요.');
  // Only the owner of that recruitment post can confirm a tester.
  assert.equal((await req('test-approve',{id:applicationId})).status,401);
  assert.equal((await req('test-approve',{id:applicationId},b.session)).status,404);
  assert.equal((await req('test-approve',{id:applicationId},tester.session)).status,404);
  assert.equal((await req('test-approve',{id:applicationId},a.session,'https://evil.example')).status,403);
  const approved=await req('test-approve',{id:applicationId},a.session);
  assert.equal(approved.status,200);
  assert.equal(approved.data.points,1);
  const repeated=await req('test-approve',{id:applicationId},a.session);
  assert.equal(repeated.data.points,0);
  assert.equal(repeated.data.changed,false);
  assert.equal((await req('points',undefined,tester.session)).data.current,1);
  assert.equal((await req('points',undefined,tester.session)).data.cumulative,1);
  assert.equal((await req('tests',undefined,tester.session)).data.posts.find(p=>p.id===recruitB.id).my_application,'approved');
  assert.equal((await req('test-applications?post='+recruitB.id,undefined,a.session)).data.approved,1);
  // A testers-only daily check-in: 15 characters, once per KST day, and only after
  // the owner confirmed the tester on that recruitment post.
  assert.equal((await req('test-checkin',{post:recruitC.id,body:'온보딩에서 뒤로가기가 막혀요.'},tester.session)).status,403);
  assert.equal((await req('test-checkin',{post:recruitB.id,body:'짧아요'},tester.session)).status,400);
  const secondApp=await req('test-apply',{post:recruitC.id,email:'d.tester@gmail.com',body:'온보딩도 확인하고 싶어요.'},tester.session);
  assert.equal(secondApp.status,201);
  assert.equal((await req('test-approve',{id:secondApp.data.id},a.session)).data.points,1);
  assert.equal((await req('points',undefined,tester.session)).data.current,2);
  const firstCheckin=await req('test-checkin',{post:recruitB.id,body:'첫 화면에서 알림 설정을 켜 봤어요. 알림은 정상이고 진동이 없어요.'},tester.session);
  assert.equal(firstCheckin.status,201);
  assert.equal((await req('test-checkin',{post:recruitB.id,body:'오늘 두 번째로 남기는 다른 내용의 체크인입니다.'},tester.session)).status,409);
  assert.equal((await req('test-checkin',{post:recruitC.id,body:'첫 화면에서 알림 설정을 켜 봤어요. 알림은 정상이고 진동이 없어요.'},tester.session)).status,409);
  const secondCheckin=await req('test-checkin',{post:recruitC.id,body:'온보딩에서 로그인 없이 둘러보기가 되면 좋겠어요.'},tester.session);
  assert.equal(secondCheckin.status,201);
  const viewable=(await req('test-checkins?post='+recruitB.id)).data;
  assert.equal(viewable.checkins.length,1);
  assert.equal(viewable.count,1);
  assert.equal(viewable.checkins[0].helpful,false);
  assert.equal(viewable.checkins[0].body,'첫 화면에서 알림 설정을 켜 봤어요. 알림은 정상이고 진동이 없어요.');
  assert.equal((await req('test-checkins?post=bad')).status,400);
  assert.equal((await req('test-checkins?post='+crypto.randomUUID())).status,404);
  // Confirming is owner-only and caps at one daily point per tester per KST day.
  assert.equal((await req('test-checkin-confirm',{id:firstCheckin.data.id})).status,401);
  assert.equal((await req('test-checkin-confirm',{id:firstCheckin.data.id},b.session)).status,404);
  assert.equal((await req('test-checkin-confirm',{id:firstCheckin.data.id},tester.session)).status,404);
  const confirmed=await req('test-checkin-confirm',{id:firstCheckin.data.id},a.session);
  assert.equal(confirmed.data.helpful,true);
  assert.equal(confirmed.data.points,1);
  const sameDay=await req('test-checkin-confirm',{id:secondCheckin.data.id},a.session);
  assert.equal(sameDay.data.helpful,true);
  assert.equal(sameDay.data.points,0);
  assert.equal((await req('test-checkin-confirm',{id:firstCheckin.data.id},a.session)).data.points,0);
  assert.equal((await req('points',undefined,tester.session)).data.current,3);
  assert.equal((await req('points',undefined,tester.session)).data.cumulative,3);
  assert.equal((await req('test-checkins?post='+recruitB.id)).data.checkins[0].helpful,true);
  // The monthly activity score that ranks apps includes these points.
  const testerApp=crypto.randomUUID(), testerRow=db.prepare("SELECT id FROM people WHERE name='D 테스터'").get().id;
  db.prepare("INSERT INTO posts(id,person,title,body,kind,play,created,status) VALUES(?,?,?,?,?,?,unixepoch(),'live')")
    .run(testerApp,testerRow,'테스터가 만든 앱','테스트 참여 점수가 순위에 반영되는지 보는 앱이에요.','feedback','https://play.google.com/store/apps/details?id=com.demo.tester');
  const ranked=(await req('ranking')).data.entries.find(entry=>entry.id===testerApp);
  assert.ok(ranked);
  assert.equal(ranked.member_earned,3);
  assert.equal(ranked.comments,0);
  assert.equal(ranked.score,3);
  // Closing a recruitment stops new sign-ups, check-ins and confirmations.
  assert.equal((await req('test-close',{id:recruitC.id,closed:true},a.session)).status,200);
  assert.equal((await req('test-apply',{post:recruitC.id,email:'d.tester@gmail.com'},b.session)).status,409);
  assert.equal((await req('test-checkin',{post:recruitC.id,body:'마감 뒤에도 체크인을 남겨 볼 수 있는지 확인합니다.'},tester.session)).status,409);
  assert.equal((await req('test-checkin-confirm',{id:secondCheckin.data.id},a.session)).status,409);
  assert.equal((await req('test-approve',{id:secondApp.data.id},a.session)).status,409);
  assert.equal((await req('test-close',{id:recruitC.id,closed:false},a.session)).status,200);
  // Check-in credit ends 14 days after the tester was approved.
  db.prepare('UPDATE closed_test_applications SET approved_at=? WHERE id=?').run(Math.floor(Date.now()/1000)-15*86400,applicationId);
  assert.equal((await req('test-checkin',{post:recruitB.id,body:'등록일로부터 14일이 지난 뒤의 체크인 시도입니다.'},tester.session)).status,409);
  db.prepare('UPDATE closed_test_applications SET approved_at=? WHERE id=?').run(Math.floor(Date.now()/1000),applicationId);
  // Either side can clear an application; nobody else can.
  assert.equal((await req('test-application-delete',{id:secondApp.data.id})).status,401);
  assert.equal((await req('test-application-delete',{id:secondApp.data.id},b.session)).status,404);
  assert.equal((await req('test-application-delete',{id:secondApp.data.id},tester.session)).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM closed_test_checkins WHERE post=?').get(recruitC.id).n,0);
  assert.equal((await req('test-application-delete',{id:applicationId},a.session)).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM closed_test_applications').get().n,0);
  // Points already earned stay after the application and its post are gone.
  assert.equal((await req('points',undefined,tester.session)).data.cumulative,3);
  db.exec('DELETE FROM closed_test_point_awards; DELETE FROM closed_test_checkins;');
  db.prepare('DELETE FROM posts WHERE id=?').run(testerApp);
}
console.log('PASS: tester sign-up email stays private, owner-approved join point, daily check-in point once per KST day, closed and 14-day limits, monthly ranking integration');
// Likes persist per verified member/post, cannot impersonate store reviews or activity points.
const aId=db.prepare("SELECT id FROM people WHERE name_key='a 개발자'").get().id;
const bId=db.prepare("SELECT id FROM people WHERE name_key='b 개발자'").get().id;
const postA=byTitle('앱 A'), postC=byTitle('앱 C');
const vote=(post,liked,who,from=origin)=>req('likes',{post,liked},who,from);
assert.equal((await vote(postA,true)).status,401);
assert.equal((await vote(postA,true,b.session,'https://evil.example')).status,403);
assert.equal((await vote(postA,true,a.session)).status,403);
assert.equal((await vote(postA,true,b.session)).status,403);
assert.equal((await vote(postA,1,b.session)).status,400);
assert.equal((await vote(crypto.randomUUID(),true,b.session)).status,404);
const confirmMail=db.prepare('INSERT INTO account_emails(person,verified,verified_at) VALUES(?,?,?)');
confirmMail.run(bId,'rank-test@example.com',Math.floor(Date.now()/1000));
assert.deepEqual((await vote(postA,true,b.session)).data,{likes:1,liked:true});
assert.deepEqual((await vote(postA,true,b.session)).data,{likes:1,liked:true});
const listA=async who=>(await req('posts',undefined,who)).data.posts.find(p=>p.id===postA);
assert.equal((await listA(b.session)).likes,1);
assert.equal((await listA(b.session)).liked,true);
assert.equal((await listA(a.session)).liked,false);
assert.equal((await listA()).liked,false);
assert.deepEqual((await vote(postA,false,b.session)).data,{likes:0,liked:false});
assert.deepEqual((await vote(postA,false,b.session)).data,{likes:0,liked:false});
assert.equal((await vote(postA,true,b.session)).status,200);
assert.equal((await req('points',undefined,b.session)).data.current,0);
const likedA=(await req('ranking')).data.entries.find(a=>a.id===postA);
assert.equal(likedA.member_earned,1);
assert.equal(likedA.likes,1);
assert.equal(likedA.comments,2);
assert.equal(likedA.score,4);
const rankMonth=monthBounds().label;
const insertApp=db.prepare('INSERT INTO posts(id,person,title,body,kind,play,created,status) VALUES(?,?,?,?,?,?,?,?)');
const second=crypto.randomUUID(), third=crypto.randomUUID(), hidden=crypto.randomUUID();
for(const [id,title,create,status] of [[second,'같은 개발자 둘째 앱',10,'live'],[third,'같은 개발자 셋째 앱',20,'live'],[hidden,'숨긴 앱',30,'hidden']]){
  insertApp.run(id,aId,title,'랭킹 테스트 설명','feedback','https://play.google.com/store/apps/details?id=com.demo.rank',create,status);
}
const memberBonus=db.prepare('INSERT INTO ranking_member_launch_bonus(month,person,points) VALUES(?,?,?)');
const appBonus=db.prepare('INSERT INTO ranking_app_launch_bonus(month,post,points) VALUES(?,?,?)');
memberBonus.run(rankMonth,aId,10);
memberBonus.run('2000-01',aId,99);
appBonus.run(rankMonth,postA,2);
appBonus.run(rankMonth,second,1);
appBonus.run(rankMonth,hidden,99);
appBonus.run('2000-01',third,99);
assert.equal((await vote(hidden,true,b.session)).status,404);
const rankedEntries=(await req('ranking')).data.entries;
assert.deepEqual(rankedEntries.slice(0,3).map(r=>[r.id,r.score,r.member_score,r.member_earned,r.likes,r.comments,r.member_launch_bonus,r.app_launch_bonus]),[
  [postA,16,11,1,1,2,10,2],[second,12,11,1,0,0,10,1],[third,11,11,1,0,0,10,0]
]);
assert.deepEqual(rankedEntries.slice(3).map(r=>[r.score,r.member_earned,r.likes,r.comments,r.member_launch_bonus,r.app_launch_bonus]),
  [[1,0,0,1,0,0],[1,0,0,1,0,0],[1,0,0,1,0,0]]);
// TOP 3 밖의 외부 참여자 앱도 받은 댓글·좋아요 점수로 빠짐없이 정렬된다.
{
  const fullRank=(await req('ranking')).data.entries;
  assert.equal(fullRank.length,6);
  const rankB=fullRank.find(r=>r.id===byTitle('앱 B'));
  assert.equal(rankB.name,'B 개발자');
  assert.equal(rankB.comments,1);
  assert.equal(rankB.likes,0);
  assert.equal(rankB.score,1);
  assert.equal(fullRank.findIndex(r=>r.id===byTitle('앱 B'))>2,true);
  assert.deepEqual((await vote(byTitle('앱 B'),true,a.session)).data,{likes:1,liked:true});
  const likedB=(await req('ranking')).data.entries.find(r=>r.id===byTitle('앱 B'));
  assert.equal(likedB.comments,1);
  assert.equal(likedB.likes,1);
  assert.equal(likedB.score,2);
  db.exec('DELETE FROM app_likes;');
}
assert.equal((await req('points',undefined,a.session)).data.launchBonus,10);
assert.equal((await req('points',undefined,a.session)).data.current,1);
db.exec('DELETE FROM ranking_app_launch_bonus; DELETE FROM ranking_member_launch_bonus; DELETE FROM app_likes;');
db.prepare('DELETE FROM account_emails WHERE person=?').run(bId);
db.prepare('DELETE FROM posts WHERE id IN (?,?,?)').run(second,third,hidden);
assert.equal('confirmed' in (await req('posts')).data.posts.find(x=>x.title==='앱 B2'),false);
assert.equal((await req('comments?post='+byTitle('앱 B'))).data.comments.length,1);
// Owners can revise their app introduction. A changed introduction re-queues the AI
// note; a short cooldown and a per-post daily cap stop edit spam from draining the
// shared Workers AI quota.
{
  const appA=byTitle('앱 A');
  const original=db.prepare('SELECT * FROM posts WHERE id=?').get(appA);
  const note=()=>db.prepare('SELECT * FROM ai_app_notes WHERE post=?').get(appA);
  const kstDay=()=>Math.floor((Math.floor(Date.now()/1000)+9*3600)/86400);
  const body1='아이 숙제를 부모가 한눈에 보는 앱이에요. 첫 화면의 오늘의 숙제 탭을 누르면 남은 숙제가 나와요.';
  const body2='가족 장보기 목록을 함께 쓰는 앱이에요. 첫 화면의 목록 만들기 버튼을 누르면 새 목록이 열려요.';
  const body3='동네 산책 코스를 기록하는 앱이에요. 첫 화면의 기록 시작 버튼을 누르면 산책이 시작돼요.';
  assert.equal((await req('post-edit',{id:appA,title:'앱 A',body:body1})).status,401);
  assert.equal((await req('post-edit',{id:appA,title:'앱 A',body:body1},b.session)).status,404);
  assert.equal((await req('post-edit',{id:appA,title:'앱 A',body:body1},a.session,'https://evil.example')).status,403);
  assert.equal((await req('post-edit',{id:'bad',title:'앱 A',body:body1},a.session)).status,400);
  assert.equal((await req('post-edit',{id:appA,title:'A',body:body1},a.session)).status,400);
  assert.equal((await req('post-edit',{id:appA,title:'앱 A',body:'짧음'},a.session)).status,400);
  assert.equal((await req('post-diagnose',{id:appA})).status,401);
  // The first diagnosis is still queued, so that run will read the new text as is.
  assert.equal(note().status,'queued');
  const firstEdit=await req('post-edit',{id:appA,title:'앱 A 수정',body:body1},a.session);
  assert.equal(firstEdit.status,200);
  assert.equal(firstEdit.data.rediagnosis,'pending');
  assert.equal(firstEdit.data.post.title,'앱 A 수정');
  assert.equal(firstEdit.data.post.body,body1);
  assert.equal(firstEdit.data.post.mine,1);
  assert.equal((await req('posts?id='+appA)).data.post.body,body1);
  assert.equal((await req('posts?id='+appA)).data.post.mine,0);
  const revised=db.prepare('SELECT * FROM posts WHERE id=?').get(appA);
  assert.equal(revised.created,original.created);
  assert.equal(revised.person,original.person);
  assert.equal(revised.play,original.play);
  // Saving an unchanged introduction leaves the finished diagnosis untouched.
  db.prepare("UPDATE ai_app_notes SET status='ready',source_text=?,refreshed_at=NULL,refresh_day=NULL,refresh_count=0 WHERE post=?")
    .run(snapshot('앱 A 수정',body1),appA);
  assert.equal((await req('post-edit',{id:appA,title:'앱 A 수정',body:body1},a.session)).data.rediagnosis,'unchanged');
  assert.equal(note().status,'ready');
  // A changed introduction queues a fresh run for the owner who just edited.
  const queued=await req('post-edit',{id:appA,title:'앱 A 수정',body:body2},a.session);
  assert.equal(queued.data.rediagnosis,'queued');
  assert.match(queued.data.message,/다시 진단/);
  assert.equal(note().status,'queued');
  assert.equal(note().attempts,0);
  assert.equal(note().refresh_count,1);
  assert.equal(note().refresh_day,kstDay());
  assert.equal(note().source_text,snapshot('앱 A 수정',body1));
  // Once that run finishes, an edit inside the cooldown saves the text but does not queue again.
  db.prepare("UPDATE ai_app_notes SET status='ready',source_text=?,attempts=0 WHERE post=?").run(snapshot('앱 A 수정',body2),appA);
  const limited=await req('post-edit',{id:appA,title:'앱 A 수정',body:body1},a.session);
  assert.equal(limited.data.rediagnosis,'limited');
  assert.match(limited.data.message,/10분에 한 번/);
  assert.equal(limited.data.post.body,body1);
  assert.equal(note().refresh_count,1);
  assert.equal((await req('post-diagnose',{id:appA},a.session)).data.rediagnosis,'limited');
  // The daily cap counts per KST day and resets on the next day.
  db.prepare('UPDATE ai_app_notes SET refreshed_at=NULL,refresh_day=?,refresh_count=3 WHERE post=?').run(kstDay(),appA);
  assert.equal((await req('post-edit',{id:appA,title:'앱 A 수정',body:body3},a.session)).data.rediagnosis,'limited');
  db.prepare('UPDATE ai_app_notes SET refreshed_at=NULL,refresh_day=?,refresh_count=3 WHERE post=?').run(kstDay()-1,appA);
  const nextDay=await req('post-edit',{id:appA,title:'앱 A 수정',body:body1},a.session);
  assert.equal(nextDay.data.rediagnosis,'queued');
  assert.equal(note().refresh_count,1);
  // A manual retry after a failed run is owner-only and uses the same guard.
  db.prepare("UPDATE ai_app_notes SET status='skipped',attempts=3,refreshed_at=NULL WHERE post=?").run(appA);
  const retry=await req('post-diagnose',{id:appA},a.session);
  assert.equal(retry.data.rediagnosis,'queued');
  assert.equal(note().status,'queued');
  assert.equal(note().attempts,0);
  // Hidden posts cannot be edited, and a post without a store link keeps its text fix.
  db.prepare("UPDATE posts SET status='hidden' WHERE id=?").run(appA);
  assert.equal((await req('post-edit',{id:appA,title:'앱 A 수정',body:body2},a.session)).status,404);
  assert.equal((await req('post-diagnose',{id:appA},a.session)).status,404);
  db.prepare("UPDATE posts SET status='live' WHERE id=?").run(appA);
  const noLink=crypto.randomUUID();
  db.prepare("INSERT INTO posts(id,person,title,body,kind,created,status) VALUES(?,?,?,?,?,unixepoch(),'live')")
    .run(noLink,userA,'링크 없는 예전 글','스토어 링크 없이 남아 있던 예전 글입니다.','feedback');
  const noLinkEdit=await req('post-edit',{id:noLink,title:'링크 없는 예전 글',body:'스토어 링크 없이 남아 있던 예전 글을 고칩니다.'},a.session);
  assert.equal(noLinkEdit.status,200);
  assert.equal(noLinkEdit.data.rediagnosis,'missing');
  assert.equal(noLinkEdit.data.post.body,'스토어 링크 없이 남아 있던 예전 글을 고칩니다.');
  db.prepare('DELETE FROM posts WHERE id=?').run(noLink);
  // The worker wakes the run for the edited post and stores it against the new text.
  const pendingWork=[], priorAI=env.AI, priorFetchAI=globalThis.fetch;
  env.AI={async run(){return {response:{kind:'app',core:{score:3,comment:'앱의 핵심 기능을 소개에서 확인했어요.'},
    description:{score:4,comment:'첫 화면에서 시작할 기능이 소개에 적혀 있어요.'},
    impression:{score:3,comment:'앱을 쓰는 상황을 한 줄 더 넣으면 좋아요.'}}}}};
  globalThis.fetch=async()=>new Response('',{status:404});
  try{
    db.prepare("UPDATE ai_app_notes SET status='ready',source_text=?,attempts=0,refreshed_at=NULL,refresh_day=?,refresh_count=0 WHERE post=?")
      .run(snapshot('앱 A 수정',body1),kstDay()-1,appA);
    const edited=await req('post-edit',{id:appA,title:'앱 A 수정',body:body2},a.session,origin,undefined,{waitUntil(p){pendingWork.push(p);}});
    assert.equal(edited.data.rediagnosis,'queued');
    assert.equal(pendingWork.length,1);
    await Promise.all(pendingWork);
    const done=note();
    assert.equal(done.status,'ready');
    assert.equal(done.source_text,snapshot('앱 A 수정',body2));
    assert.match(done.diagnosis,/"v":2,"kind":"app"/);
  }finally{globalThis.fetch=priorFetchAI;env.AI=priorAI;}
  // Leave the shared feed test below with no finished note of its own.
  db.prepare("UPDATE ai_app_notes SET status='skipped',attempts=3 WHERE post=?").run(appA);
}
console.log('PASS: owner-only introduction edit, re-diagnosis only on a changed text, cooldown and daily cap, manual retry, no-link and hidden posts');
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
assert.equal((await req('account/nickname-request',{email:'test@example.com'})).status,503);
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
  const nicknameRequest=(email,ip='198.51.100.21',ctx,from=origin)=>req('account/nickname-request',{email},undefined,from,ip,ctx);
  assert.deepEqual((await nicknameRequest('cat@example.com')).data,{ok:true});
  assert.deepEqual((await nicknameRequest('unregistered@example.com')).data,{ok:true});
  assert.equal(messages.length,1);
  assert.equal((await nicknameRequest('invalid-address')).status,400);
  assert.equal((await nicknameRequest('cat@example.com','198.51.100.21',undefined,'https://evil.example')).status,403);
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
  const pending=[];
  const credentialsBefore=db.prepare('SELECT salt,verifier FROM people WHERE name=?').get('한글집사');
  const tokensBefore=db.prepare('SELECT count(*) AS total FROM account_tokens').get().total;
  const recovered=await nicknameRequest(' Cat@Example.com ','198.51.100.22',{waitUntil(p){pending.push(p);}});
  assert.equal(recovered.status,200);
  assert.deepEqual(recovered.data,{ok:true});
  assert.equal(pending.length,1);
  await Promise.all(pending);
  assert.deepEqual(messages.at(-1).to,['cat@example.com']);
  assert.match(messages.at(-1).text,/한글집사/);
  assert.match(messages.at(-1).text,/https:\/\/dxstudio\.dev\/app-exchange\/#sign-in/);
  const sentBefore=messages.length;
  // Address limit persists across source IPs, and cannot be used to confirm existence.
  assert.deepEqual((await nicknameRequest('cat@example.com','198.51.100.23')).data,{ok:true});
  assert.equal(messages.length,sentBefore);
  assert.deepEqual(db.prepare('SELECT salt,verifier FROM people WHERE name=?').get('한글집사'),credentialsBefore);
  assert.equal(db.prepare('SELECT count(*) AS total FROM account_tokens').get().total,tokensBefore);
  assert.equal((await req('me',undefined,owner.session)).data.account.name,'한글집사');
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
  const refApp=await req('posts',{title:'초대한 개발자의 앱',body:'이용 방법을 의견으로 제안해 주세요.',kind:'feedback',play:'https://play.google.com/store/apps/details?id=com.demo.invite'},owner.session);
  assert.equal(refApp.status,201);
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
  assert.deepEqual((await req('ranking')).data,refRanking.data);
  assert.equal((await req('points',undefined,guest1.session)).data.monthWelcome,0);
  await verifyInvite(guest1.token);
  for(let i=0;i<6;i++)assert.deepEqual((await nicknameRequest('never'+i+'@example.com','198.51.100.24')).data,{ok:true});
  const ipLimited=messages.length;
  assert.deepEqual((await nicknameRequest('guest1@example.com','198.51.100.24')).data,{ok:true});
  assert.equal(messages.length,ipLimited);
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
  assert.equal((await req('proofs',{store:'play',post:byTitle('앱 B2'),image:sample(6)},guest3.session)).status,410);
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
  const direct=await joinInvite(7,'');
  await verifyInvite(direct.token);
  assert.equal((await score(direct.session)).welcomePoints,0);
  const ownSession=await joinInvite(5,ref,owner.session);
  await verifyInvite(ownSession.token);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM referrals').get().n,4);
  db.exec(readFileSync(new URL('./referral-tier-backfill.sql',import.meta.url),'utf8'));
  assert.equal((await score(ordinary.session)).welcomePoints,1);
  assert.equal((await score(guest1.session)).welcomePoints,10);
  const afterRank=(await req('ranking')).data.entries;
  const findScore=title=>afterRank.find(p=>p.title===title);
  assert.equal(findScore('초대 앱 1').score,10);
  assert.equal(findScore('초대 앱 1').invite_score,10);
  assert.equal(findScore('초대 앱 1').member_earned,0);
  assert.equal(findScore('초대한 개발자의 앱').score,3);
  assert.equal(findScore('초대한 개발자의 앱').invite_score,3);
  assert.equal('inviter' in findScore('초대 앱 1'),false);
  assert.equal('email' in findScore('초대 앱 1'),false);
  const studioMonth=(await req('points',undefined,owner.session)).data;
  assert.equal(studioMonth.current,refActivity.data.current);
  assert.equal(studioMonth.cumulative,refActivity.data.cumulative);
  assert.equal(studioMonth.monthInvite,3);
  assert.equal(studioMonth.monthWelcome,0);
  assert.equal(studioMonth.rankingPoints,3);
  assert.equal((await req('points',undefined,guest1.session)).data.monthWelcome,10);
  assert.equal((await req('points',undefined,ordinary.session)).data.monthWelcome,1);
  assert.equal((await req('points',undefined,unknown.session)).data.monthWelcome,0);
  assert.equal((await req('points',undefined,ownSession.session)).data.monthWelcome,0);
  const limits=monthBounds();
  const user1=db.prepare("SELECT id FROM people WHERE name='새 참가자 1'").get().id;
  const old=db.prepare('SELECT earned_at FROM referrals WHERE invitee=?').get(user1).earned_at;
  const awardTime=db.prepare('SELECT granted_at FROM invite_join_awards WHERE person=?').get(user1).granted_at;
  const moved=db.prepare('UPDATE referrals SET earned_at=? WHERE invitee=?');
  const movedWelcome=db.prepare('UPDATE invite_join_awards SET granted_at=? WHERE person=?');
  for(const stamp of [limits.start-1,limits.end]){
    moved.run(stamp,user1);movedWelcome.run(stamp,user1);
    assert.equal((await req('points',undefined,owner.session)).data.monthInvite,2);
    assert.equal((await req('points',undefined,guest1.session)).data.monthWelcome,0);
    assert.equal((await req('ranking')).data.entries.some(p=>p.title==='초대 앱 1'),false);
  }
  moved.run(limits.start,user1);movedWelcome.run(limits.start,user1);
  assert.equal((await req('points',undefined,owner.session)).data.monthInvite,3);
  assert.equal((await req('points',undefined,guest1.session)).data.monthWelcome,10);
  moved.run(old,user1);movedWelcome.run(awardTime,user1);
} finally {globalThis.fetch=realFetch;}
console.log('PASS: private invite links, representative +10 / regular +1 with verified email, no raw-click/store-proof/duplicate awards, public points reflect verified signup dates in Korea month');
console.log('PASS: verified-only nickname recovery, generic response, both network and address limits, credentials untouched');
console.log('PASS: Korean nickname change, password change/session invalidation, verified-email-only recovery, single-use reset');
console.log('PASS: Korea month, links, nickname/password/session, authorization, moderation, duplicates, retired proof routes, helpful feedback, closed test recruitment, ranking, logout');

// The public feed may wake existing work if the scheduler is unavailable.
// It still returns live posts immediately, and a second visit in the same
// isolate cannot wake a second AI job or repeat the retention sweep.
{
  const priorFetch=globalThis.fetch, bg=[];
  const oldImage=crypto.randomUUID(), stamp=Math.floor(Date.now()/1000);
  db.prepare(`INSERT INTO proofs (id,person,post,store,store_key,image,digest,created)
    VALUES(?,?,?,'ios','ios:99999','retention fixture',?,?)`)
    .run(oldImage,userA,byTitle('앱 B2'),'retention-fixture',stamp-8*86400);
  let runs=0;
  env.AI={async run(){
    runs++;
    return {response:{kind:'app',core:{score:3,comment:'소개에서 주요 기능을 더 구체적으로 설명하면 좋아요.'},
      description:{score:4,comment:'첫 화면에서 시작할 기능을 명확하게 소개합니다.'},
      impression:{score:3,comment:'앱을 쓰는 구체적인 상황을 예로 들면 좋아요.'}}};
  }};
  globalThis.fetch=async()=>new Response('',{status:404});
  const ctx={waitUntil(work){bg.push(work);}};
  try{
    const first=await req('posts',undefined,null,origin,undefined,ctx);
    assert.equal(first.status,200);
    assert.equal(bg.length,2);
    await Promise.all(bg);
    assert.equal(runs,1);
    assert.equal(db.prepare("SELECT COUNT(*) n FROM ai_app_notes WHERE status='ready'").get().n,1);
    assert.equal(db.prepare('SELECT image FROM proofs WHERE id=?').get(oldImage).image,null);
    assert.equal((await req('posts',undefined,null,origin,undefined,ctx)).status,200);
    assert.equal(bg.length,2);
  }finally{globalThis.fetch=priorFetch;delete env.AI;}
}
console.log('PASS: feed recovers queued diagnosis and old-image retention without blocking or duplicate background work');

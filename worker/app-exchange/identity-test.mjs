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
globalThis.fetch=()=>{throw Error("offline")};
{
 const before=globalThis.fetch;
 const id=crypto.randomUUID(), email='dxlink@example.org', access='mock.token.value';
 const member=await req('join',{name:'DXLinkTest',password,email},null,origin,'192.0.2.81');
 assert.equal(member.status,201);
 const person=db.prepare("SELECT id FROM people WHERE name='DXLinkTest'").get().id;
 db.prepare('INSERT OR REPLACE INTO account_emails(person,verified,verified_at) VALUES(?,?,?)').run(person,email,1234);
 const call=(route,body)=>req(route,body,member.session,origin,'192.0.2.82');
 assert.equal((await call('dashboard')).status,403);
 assert.equal((await req('dashboard')).status,403);
 env.DX_SUPABASE_PUBLIC_KEY='public';
 let identity={id,email,email_confirmed_at:'2026-12-19'};
 globalThis.fetch=async (url,opt)=>{
   assert.ok([undefined,'follow','manual'].includes(opt.redirect),'Workers fetch rejects redirect:'+opt.redirect);
   assert.equal(url,'https://czloroteotthrhzhgzuj.supabase.co/auth/v1/user');
   return opt.headers.Authorization==='Bearer '+access?Response.json(identity):new Response('',{status:401});
 };
 try{
   assert.equal((await call('link',{password:'wrong',access})).status,403);
   identity.email='other@example.org';
   assert.equal((await call('link',{password,access})).status,409);
   identity.email=email;
   assert.equal((await call('link',{password,access})).status,200);
   assert.equal((await call('identity')).data.linked,true);
   assert.equal((await req('sso',{access:'bad'})).status,401);
   const signed=await req('sso',{access});
   assert.equal(signed.status,200);
   assert.equal((await req('me',undefined,signed.session)).data.account.name,'DXLinkTest');
   env.DX_ADMIN_PERSON=person;
   assert.equal((await call('dashboard')).status,200);
   assert.equal((await req('sso',{access})).status,403);
   delete env.DX_ADMIN_PERSON;
   assert.equal((await call('unlink',{password})).status,200);
   assert.equal((await req('me',undefined,signed.session)).data.account,null);
   assert.equal((await req('sso',{access})).status,403);
   assert.equal((await req('unified',{access})).data.step,'verify');
   assert.equal((await req('unified',{access,password:'bad!'})).status,403);
   env.DX_ADMIN_PERSON=person;
   const linked=await req('unified',{access,password});
   assert.equal(linked.data.admin,true);
   assert.equal((await req('dashboard',undefined,linked.session)).status,200);
   identity={id:crypto.randomUUID(),email:'new@example.org',email_confirmed_at:'2026-12-19'};
   const first=await req('unified',{access,name:'NewMember'},linked.session);
   assert.equal(first.data.step,'ready');assert.equal(first.data.admin,false);
   assert.equal((await req('dashboard',undefined,linked.session)).status,403);
   assert.equal((await req('dashboard',undefined,first.session)).status,403);
   const again=await req('unified',{access,name:'NewMember2'},first.session);
   assert.equal(again.data.name,'NewMember');
   assert.equal((await req('points',undefined,again.session||first.session)).status,200);
   identity.email_confirmed_at=null;
   assert.equal((await req('unified',{access})).status,403);
 }finally{globalThis.fetch=before}
 console.log('PASS: identity binding, verified email, SSO, unlink, revocation and dashboard permissions');
}

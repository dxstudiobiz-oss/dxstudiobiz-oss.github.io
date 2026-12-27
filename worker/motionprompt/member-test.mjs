import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
const DB={prepare(sql){const stmt=db.prepare(sql);let args=[];return {bind(...a){args=a;return this},run(){return stmt.run(...args)},first(){return stmt.get(...args)||null},all(){return {results:stmt.all(...args)}}}},batch(list){return list.map(x=>x.all())}};
const a=crypto.randomUUID(),b=crypto.randomUUID(),site='https://dxstudio.dev';
globalThis.fetch=async (url,opt)=>{if(url===site+'/prompts/data/popularity-ids.json')return Response.json(Array(1100).fill('clip'));
assert.ok([undefined,'follow','manual'].includes(opt.redirect),'Workers fetch rejects redirect:'+opt.redirect);
assert.equal(url,'https://czloroteotthrhzhgzuj.supabase.co/auth/v1/user');let id=opt.headers.Authorization.slice(7);return [a,b].includes(id)?Response.json({id,email_confirmed_at:'2026-12-19'}):new Response('',{status:401})};
async function request(uid,route,body){
 const res=await worker.fetch(new Request(site+'/api/motionprompt/'+route,{method:body?'POST':'GET',headers:{Origin:site,'Content-Type':'application/json',...(uid?{Authorization:'Bearer '+uid}:{})},body:body?JSON.stringify(body):undefined}),{DB});
 return [res.status,await res.json()]
}
assert.equal((await request(null,'bookmarks'))[0],401);
assert.equal((await request(crypto.randomUUID(),'stats'))[0],401);
for(let i=0;i<2;i++){
 assert.equal((await request(a,'bookmarks',{id:'clip',saved:true}))[0],200);
 assert.equal((await request(a,'event',{id:'clip',action:'like',liked:true}))[0],200)
}
assert.deepEqual((await request(a,'bookmarks'))[1].saved,['clip']);
assert.deepEqual((await request(b,'bookmarks'))[1].saved,[]);
assert.deepEqual((await request(a,'stats'))[1].liked,['clip']);
assert.deepEqual((await request(b,'stats'))[1].liked,[]);
assert.equal((await request(null,'stats'))[1].counts.clip.likes,1);
await request(a,'bookmarks',{id:'clip',saved:false});
assert.deepEqual((await request(a,'bookmarks'))[1].saved,[]);
console.log('PASS: member bookmarks, likes, account isolation, guest and invalid sessions');
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
// The global snapshot is memoised per isolate for COUNTS_MEMO seconds, so each read of the
// global board below uses a freshly loaded module to see the snapshot the next isolate would get.
let worker=(await import('./worker.mjs')).default;
const reload=async()=>{worker=(await import('./worker.mjs?fresh='+Date.now()+'-'+Math.random())).default};
const dir=new URL('../../',import.meta.url).pathname;
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(dir+'worker/motionprompt/schema.sql','utf8'));
const wrap={prepare(q){return {bind(...a){return {run:async()=>db.prepare(q).run(...a),all:async()=>({results:db.prepare(q).all(...a)}),first:async()=>db.prepare(q).get(...a)}}}},batch:async xs=>Promise.all(xs.map(x=>x.all()))};
const ids=JSON.parse(fs.readFileSync(dir+'prompts/data/popularity-ids.json','utf8'));const id=ids.find(x=>x.startsWith('grok-ym-'));
globalThis.fetch=async()=>new Response(JSON.stringify(ids));
const site='https://dxstudio.dev',base=site+'/api/motionprompt/';
const env={DB:wrap,MP_SNAPSHOT_TTL:0};
const get=(cookie='')=>worker.fetch(new Request(base+'stats',{headers:{cookie}}),env);
const post=(cookie,b,origin=site)=>worker.fetch(new Request(base+'event',{method:'POST',headers:{cookie,origin,'Content-Type':'application/json'},body:JSON.stringify(b)}),env);
let r=await get(),cookie=r.headers.get('set-cookie').split(';')[0];assert.equal(r.status,200);assert.deepEqual((await r.json()).counts,{});
r=await post(cookie,{id,action:'copy'});assert.equal((await r.json()).counts[id].copies,1);
r=await post(cookie,{id,action:'copy'});assert.equal((await r.json()).counts[id].copies,1);
r=await post(cookie,{id,action:'like',liked:true});let j=await r.json();assert.equal(j.counts[id].likes,1);assert.equal(j.counts[id].week,3);assert.deepEqual(j.liked,[id]);
r=await post(cookie,{id,action:'like',liked:true});assert.equal((await r.json()).counts[id].likes,1);
await reload();
r=await get();const cookie2=r.headers.get('set-cookie').split(';')[0];j=await r.json();assert.equal(j.counts[id].likes,1);assert.deepEqual(j.liked,[]);
r=await post(cookie2,{id,action:'copy'});assert.equal((await r.json()).counts[id].copies,2);
r=await post(cookie,{id,action:'like',liked:false});j=await r.json();assert.equal(j.counts[id].likes,0);assert.deepEqual(j.liked,[]);
r=await post(cookie,{id:'fake-id',action:'copy'});assert.equal(r.status,400);
r=await post(cookie,{id,action:'copy'},'https://example.com');assert.equal(r.status,403);
console.log('PASS: cross-client totals, copy dedupe, heart toggle/idempotency, weekly ranking, unknown ID and CSRF rejection');

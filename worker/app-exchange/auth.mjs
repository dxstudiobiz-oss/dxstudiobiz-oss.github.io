import {createHmac,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';

const options={N:32768,r:8,p:3,maxmem:48*1024*1024};
const digest=(pepper,value)=>createHmac('sha256',pepper).update(value).digest();
export const secretReady=env=>typeof env.AUTH_PEPPER==='string'&&/^[a-f0-9]{64}$/i.test(env.AUTH_PEPPER);
export function nick(value){
  if(typeof value!=='string')return null;
  const name=value.normalize('NFKC').trim().replace(/ +/g,' ');
  if(!/^[\p{L}\p{N}_-][\p{L}\p{N} _-]{1,23}$/u.test(name))return null;
  return {name,key:name.toLocaleLowerCase('en-US')};
}
export function validPassword(value){
  return typeof value==='string'&&[...value].length>=4&&[...value].length<=128;
}
export const validNewPassword=value=>validPassword(value)&&[...value].length<=20;
function derive(pepper,password,salt){
  return new Promise((resolve,reject)=>scrypt(digest(pepper,'password:'+password),Buffer.from(salt,'hex'),32,options,(e,key)=>e?reject(e):resolve(key)));
}
export async function credentials(pepper,password){
  const salt=randomBytes(16).toString('hex');
  return {salt,verifier:(await derive(pepper,password,salt)).toString('hex')};
}
export async function correct(pepper,password,row){
  const value=await derive(pepper,password,row?.salt||'0'.repeat(32));
  const expected=Buffer.from(row?.verifier||'0'.repeat(64),'hex');
  return timingSafeEqual(value,expected)&&!!row;
}
export async function admit(db,env,req,name,route,now){
  const emailFlow=route.startsWith('mail:');
  const nicknameRecovery=route==='mail:nickname-recovery';
  const hour=Math.floor(now/(route==='join'||emailFlow?3600:900));
  const ip=req.headers.get('CF-Connecting-IP')||'missing';
  function permit(kind,key,limit){
    const fingerprint=digest(env.AUTH_PEPPER,'throttle:'+route+':'+kind+':'+key).toString('hex');
    return db.prepare(`INSERT INTO auth_attempts(key,tick,hits,expires) VALUES (?,?,1,?)
      ON CONFLICT(key,tick) DO UPDATE SET hits=hits+1 WHERE hits<?`).bind(fingerprint,hour,now+7200,limit);
  }
  const ipOk=await permit('network',ip,nicknameRecovery?6:emailFlow?12:route==='join'?6:25).run();
  if(!ipOk.meta.changes)return false;
  const nickOk=await permit('nickname',name,nicknameRecovery?2:emailFlow?3:route==='join'?4:8).run();
  return !!nickOk.meta.changes;
}

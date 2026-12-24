import {createHash,randomBytes} from 'node:crypto';
import {admit,credentials,correct,nick,validNewPassword,validPassword,secretReady} from './auth.mjs';
import {recoverNickname} from './nickname-recovery.mjs';

const epoch=()=>Math.floor(Date.now()/1000);
const hash=x=>createHash('sha256').update(x).digest('hex');
const validToken=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function address(x){
  if(typeof x!=='string')return null;
  const email=x.trim().toLowerCase();
  return /^[^\s@<>]{1,64}@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(email)&&email.length<=254?email:null;
}
export const mailReady=env=>typeof env.RESEND_API_KEY==='string'&&/^re_[A-Za-z0-9_-]+$/.test(env.RESEND_API_KEY.trim())&&!!address(env.MAIL_FROM);
const usedCap=60*20;
export async function issueMail(env,kind,person,email){
  const token=randomBytes(32).toString('hex'), expires=epoch()+usedCap, digest=hash(token);
  const db=env.DB;
  await db.batch([
    db.prepare('UPDATE account_tokens SET used=1 WHERE kind=? AND person=? AND used=0').bind(kind,person),
    db.prepare('INSERT INTO account_tokens(digest,person,kind,email,expires) VALUES(?,?,?,?,?)').bind(digest,person,kind,email,expires)
  ]);
  const verify=kind==='verify', link=new URL('/app-exchange/',env.SITE_ORIGIN);
  link.hash=(verify?'email-verify=':'password-reset=')+token;
  try{
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY.trim(),'content-type':'application/json'},
      body:JSON.stringify({
        from:'DX STUDIO <'+env.MAIL_FROM+'>',to:[email],
        subject:verify?'[DX STUDIO AppConnect] 이메일 확인':'[DX STUDIO AppConnect] 비밀번호 재설정',
        text:(verify?'복구 이메일을 확인하려면':'새 비밀번호를 설정하려면')+' 아래 링크를 열어주세요.\n\n'+link.href+'\n\n링크는 20분 동안 한 번만 쓸 수 있어요. 요청한 적 없다면 이 메일을 무시해 주세요.'
      }),signal:AbortSignal.timeout(6500),redirect:'manual'
    });
    if(response.ok)return true;
    const code=(await response.json().catch(()=>null))?.name;
    console.warn('dx_recovery_mail_error',response.status,typeof code==='string' && /^[a-z_]{1,55}$/.test(code)?code:'non_json');
  }catch(e){console.warn('dx_recovery_mail_error','transport',(/header|byte.?string/i.test(e?.message||'')?'header':/redirect/i.test(e?.message||'')?'redirect':/abort|timeout/i.test(e?.message||'')?'timeout':/connect|network|fetch|socket|tls|internal/i.test(e?.message||'')?'network':e?.name==='TypeError'?'type':'other'));}
  await db.prepare('UPDATE account_tokens SET used=1 WHERE digest=?').bind(digest).run();
  return false;
}
export async function pendingEmail(db,person,email){
  const clash=await db.prepare('SELECT person FROM account_emails WHERE verified=? AND person<>?').bind(email,person).first();
  if(clash)return false;
  await db.prepare(`INSERT INTO account_emails(person,pending) VALUES (?,?)
    ON CONFLICT(person) DO UPDATE SET pending=excluded.pending`).bind(person,email).run();
  return true;
}
export async function profile(env,person){
  const current=await env.DB.prepare('SELECT verified,pending FROM account_emails WHERE person=?').bind(person).first();
  return {email:current?.verified||null,pendingEmail:current?.pending||null,mailEnabled:mailReady(env)};
}
export async function accountAction({req,env,ctx,route,body,user,json,error,expireSession}){
  if(!secretReady(env))return error('회원 기능을 아직 열지 않았어요.',503);
  const db=env.DB, time=epoch();
  if(route==='account/nickname-request'){
    if(!mailReady(env))return error('복구 메일 발송을 아직 열지 않았어요.',503);
    const email=address(body.email);
    if(!email)return error('이메일 주소를 확인해 주세요.');
    // Lookup, throttling and mail delivery all happen off the HTTP response path.
    const send=recoverNickname(env,req,email,time).catch(()=>{});
    if(ctx?.waitUntil)ctx.waitUntil(send);
    else await send;
    return json({ok:true});
  }
  if(route==='account/reset-request'){
    if(!mailReady(env))return error('복구 메일 발송을 아직 열지 않았어요.',503);
    const email=address(body.email);
    if(!email)return error('이메일 주소를 확인해 주세요.');
    const send=async()=>{
      if(!await admit(db,env,req,email,'mail:reset',time))return;
      const row=await db.prepare('SELECT person FROM account_emails WHERE verified=?').bind(email).first();
      if(row)await issueMail(env,'reset',row.person,email);
    };
    if(ctx?.waitUntil)ctx.waitUntil(send().catch(()=>{}));
    else await send();
    return json({ok:true});
  }
  if(route==='account/reset'||route==='account/verify'){
    const kind=route==='account/reset'?'reset':'verify';
    if(!validToken(body.token))return error('유효하지 않거나 만료된 링크예요.',400);
    if(kind==='reset'&&!validNewPassword(body.password))return error('비밀번호는 4~20자로 입력해 주세요.');
    const fingerprint=hash(body.token);
    const row=await db.prepare(`SELECT t.person,t.email FROM account_tokens t JOIN account_emails e ON e.person=t.person
      WHERE t.digest=? AND t.kind=? AND t.expires>? AND t.used=0 AND CASE WHEN ?='reset' THEN e.verified=t.email ELSE e.pending=t.email END`)
      .bind(fingerprint,kind,time,kind).first();
    if(!row)return error('유효하지 않거나 만료된 링크예요.',400);
    if(kind==='verify'){
      const r=await db.batch([
        db.prepare(`UPDATE OR IGNORE account_emails SET verified=pending,pending=NULL,verified_at=?
          WHERE person=? AND pending=? AND EXISTS(SELECT 1 FROM account_tokens WHERE digest=? AND used=0 AND expires>?)`)
          .bind(time,row.person,row.email,fingerprint,time),
        db.prepare(`UPDATE account_tokens SET used=1 WHERE person=? AND EXISTS(SELECT 1 FROM account_emails
          WHERE person=? AND verified=? AND pending IS NULL)`).bind(row.person,row.person,row.email)
      ]);
      return r[0].meta.changes?json({ok:true}):error('이메일을 확인할 수 없어요. 마이페이지에서 다시 요청해 주세요.',409);
    }
    if(!await admit(db,env,req,row.person,'mail:consume',time))return error('잠시 후 다시 시도해 주세요.',429);
    const pass=await credentials(env.AUTH_PEPPER,body.password);
    const r=await db.batch([
      db.prepare(`UPDATE people SET salt=?,verifier=? WHERE id=? AND EXISTS(SELECT 1 FROM account_tokens
        WHERE digest=? AND used=0 AND expires>?) AND EXISTS(SELECT 1 FROM account_emails WHERE person=? AND verified=?)`)
        .bind(pass.salt,pass.verifier,row.person,fingerprint,time,row.person,row.email),
      db.prepare(`DELETE FROM sessions WHERE person=? AND EXISTS(SELECT 1 FROM people WHERE id=? AND verifier=?)`)
        .bind(row.person,row.person,pass.verifier),
      db.prepare(`UPDATE account_tokens SET used=1 WHERE person=? AND kind='reset'
        AND EXISTS(SELECT 1 FROM people WHERE id=? AND verifier=?)`).bind(row.person,row.person,pass.verifier)
    ]);
    return r[0].meta.changes?json({ok:true},200,{'set-cookie':expireSession}):error('이미 쓴 링크예요.',400);
  }
  if(!user)return error('로그인 후 이용해 주세요.',401);
  if(route==='account/nickname'){
    const n=nick(body.name);
    if(!n)return error('닉네임은 한글·영문·숫자 등 2~24자로 입력해 주세요.');
    if(!await admit(db,env,req,user.id,'nickname-change',time))return error('잠시 후 다시 시도해 주세요.',429);
    const r=await db.prepare('UPDATE OR IGNORE people SET name=?, name_key=? WHERE id=?').bind(n.name,n.key,user.id).run();
    return r.meta.changes?json({ok:true,name:n.name}):error('이미 사용 중인 닉네임이에요.',409);
  }
  if(!['account/email','account/password'].includes(route))return error('찾을 수 없습니다.',404);
  if(route==='account/email'&&!mailReady(env))return error('복구 메일 발송을 아직 열지 않았어요.',503);
  if(!validPassword(body.currentPassword))return error('현재 비밀번호를 확인해 주세요.',403);
  if(!await admit(db,env,req,user.id,'account-change',time))return error('잠시 후 다시 시도해 주세요.',429);
  const member=await db.prepare('SELECT id,salt,verifier FROM people WHERE id=?').bind(user.id).first();
  if(!await correct(env.AUTH_PEPPER,body.currentPassword,member))return error('현재 비밀번호를 확인해 주세요.',403);
  if(route==='account/email'){
    const email=address(body.email);
    if(!email)return error('이메일 주소를 확인해 주세요.');
    if(!await admit(db,env,req,email,'mail:verify',time))return error('메일 발송 요청이 너무 많아요.',429);
    if(!await pendingEmail(db,user.id,email))return error('이 주소를 등록할 수 없어요.',409);
    return await issueMail(env,'verify',user.id,email)?json({ok:true}):error('메일 전송에 실패했어요. 잠시 뒤 다시 요청해 주세요.',503);
  }
  if(!validNewPassword(body.password))return error('비밀번호는 4~20자로 입력해 주세요.');
  const pass=await credentials(env.AUTH_PEPPER,body.password);
  const r=await db.batch([
    db.prepare('UPDATE people SET salt=?,verifier=? WHERE id=? AND verifier=?').bind(pass.salt,pass.verifier,user.id,member.verifier),
    db.prepare('DELETE FROM sessions WHERE person=? AND EXISTS(SELECT 1 FROM people WHERE id=? AND verifier=?)').bind(user.id,user.id,pass.verifier),
    db.prepare("UPDATE account_tokens SET used=1 WHERE person=? AND kind='reset' AND EXISTS(SELECT 1 FROM people WHERE id=? AND verifier=?)").bind(user.id,user.id,pass.verifier)
  ]);
  return r[0].meta.changes?json({ok:true},200,{'set-cookie':expireSession}):error('변경하지 못했어요. 다시 로그인한 뒤 시도해 주세요.',409);
}

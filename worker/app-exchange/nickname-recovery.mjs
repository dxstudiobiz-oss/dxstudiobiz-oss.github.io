import {admit} from './auth.mjs';

export async function recoverNickname(env,req,email,time){
  const db=env.DB;
  if(!await admit(db,env,req,email,'mail:nickname-recovery',time))return;
  const member=await db.prepare(`SELECT p.name,e.verified FROM account_emails e
    JOIN people p ON p.id=e.person WHERE e.verified=?`).bind(email).first();
  if(!member)return;
  const response=await fetch('https://api.resend.com/emails',{
    method:'POST',
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY.trim(),'content-type':'application/json'},
    body:JSON.stringify({
      from:'DX STUDIO <'+env.MAIL_FROM+'>',to:[member.verified],
      subject:'[DX STUDIO AppConnect] 닉네임 안내',
      text:'AppConnect에 로그인할 때 쓰는 닉네임은 ‘'+member.name+'’입니다.\n\nAppConnect: '+new URL('/app-exchange/#sign-in',env.SITE_ORIGIN).href
        +'\n\n요청한 적이 없다면 이 메일을 무시해 주세요. 비밀번호는 바뀌지 않았습니다.'
    }),
    signal:AbortSignal.timeout(6500),redirect:'manual'
  });
  if(!response.ok)console.warn('dx_nickname_recovery_mail_status',response.status);
}

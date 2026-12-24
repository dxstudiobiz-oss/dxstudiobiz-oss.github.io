(()=>{
const $=id=>document.getElementById(id),auth=window.DXAuth,params=new URLSearchParams(location.search),notify=t=>$('notice').textContent=t;
const DEST={orders:'/launchdesk/mypage.html',apps:'/app-exchange/',profile:'/app-exchange/mypage/',prompts:'/prompts/'};
// Keep an allowed ?next= across the email verification link so sign-up returns to the right page.
const nextKey=params.get('next'),redirectTo=location.origin+'/account/'+(DEST[nextKey]?'?next='+nextKey:'');
let creating=false,step='',signed=null;
function tab(up){
 creating=up;$('nickRow').hidden=$('signupInfo').hidden=!up;$('nickname').required=up;
 $('pw').autocomplete=up?'new-password':'current-password';$('pw').minLength=up?8:1;
 $('go').textContent=up?'가입하고 인증 메일 받기':'로그인';
 $('upTab').className=up?'dx-button':'dx-outline-button';$('inTab').className=up?'dx-outline-button':'dx-button';notify('')
}
function task(btn,fn){return async e=>{e?.preventDefault();if($(btn).disabled)return;$(btn).disabled=true;notify('확인 중…');try{await fn()}catch(e){notify(e.message||'다시 시도하세요.')}finally{$(btn).disabled=false}}}
function validNick(x){if(!/^[\p{L}\p{N}_-][\p{L}\p{N} _-]{1,23}$/u.test(x.trim()))throw Error('닉네임은 2~24자로 입력하세요.');return x.trim()}
async function summary(){
 const db=await auth.sdk();
 await Promise.allSettled([db.rpc('my_orders',{}).then(({data})=>{if(Array.isArray(data))$('orders').textContent='내 주문 '+data.length+'건'}),
 ...['bookmarks','stats'].map(async route=>{const res=await fetch('/api/motionprompt/'+route,{headers:await auth.headers(),cache:'no-store'});if(!res.ok)return;
 const d=await res.json();if(d.saved)$('bookmarks').textContent='저장한 영상 '+d.saved.length+'개';if(d.liked)$('summary').textContent='MotionPrompt 좋아요 '+d.liked.length+'개'})])
}
async function connect(opts={}){
 const d=await auth.bridge(opts);if(!d)throw Error('다시 로그인하세요.');
 step=d.step;$('activate').hidden=step==='ready';$('admin').hidden=!d.admin;
 if(step==='ready'){
  $('welcome').textContent=d.name+' 님';notify('');localStorage.removeItem('dx-ref');
  auth.api('points').then(v=>$('score').textContent='이번 달 '+v.current+'점 · 누적 '+v.cumulative+'점').catch(()=>{});
  const dest=DEST[params.get('next')];if(typeof dest==='string')location.replace(dest);return
 }
 const existing=step==='verify';
 $('proof').type=existing?'password':'text';$('proof').autocomplete=existing?'current-password':'nickname';$('proof').maxLength=existing?128:24;
 $('fieldTitle').textContent=existing?d.name+' · 기존 AppConnect 비밀번호':'AppConnect 공개 닉네임';
 $('apply').textContent=existing?'기존 계정 연결':'프로필 만들기';
 notify(existing?'기존 활동을 연결하려면 처음 한 번만 비밀번호를 확인해 주세요.':d.taken?'사용 중인 닉네임입니다. 다른 이름을 입력하세요.':'커뮤니티에서 사용할 닉네임을 설정하세요. 기존 미인증 회원은 먼저 기존 계정에서 이메일을 인증하세요.')
}
async function enter(s){
 signed=s;$('guest').hidden=!!s;$('member').hidden=!s;
 if(!s){tab(params.get('mode')==='signup');const old=await auth.api('identity');if(old.name){$('member').hidden=false;$('welcome').textContent=old.name+' · 기존 AppConnect';$('admin').hidden=!old.admin}return}
 $('emailText').textContent=s.user.email;summary().catch(()=>{});
 const meta=s.user.user_metadata||{};await connect({name:meta.dx_nickname,ref:meta.dx_ref||localStorage.getItem('dx-ref')})
}
$('inTab').onclick=()=>tab(false);$('upTab').onclick=()=>tab(true);
$('credentials').onsubmit=task('go',async()=>{
 const db=await auth.sdk(),email=$('mail').value.trim(),password=$('pw').value;
 const r=creating?await db.auth.signUp({email,password,options:{emailRedirectTo:redirectTo,data:{dx_nickname:validNick($('nickname').value),dx_ref:localStorage.getItem('dx-ref')||''}}}):await db.auth.signInWithPassword({email,password});
 $('pw').value='';if(r.error)throw r.error;
 if(!r.data.session){tab(false);return notify('인증 메일을 확인하세요. 이미 가입한 이메일은 기존 비밀번호로 로그인하세요.')}
 await enter(r.data.session)
});
$('magic').onclick=task('magic',async()=>{
 if(!$('mail').reportValidity())return notify('이메일을 입력하세요.');
 const {error}=await (await auth.sdk()).auth.signInWithOtp({email:$('mail').value.trim(),options:{shouldCreateUser:false,emailRedirectTo:redirectTo}});
 if(error)throw error;notify('가입한 이메일에서 로그인 링크를 확인하세요.')
});
$('activate').onsubmit=task('apply',async()=>{const value=$('proof').value;$('proof').value='';await connect(step==='verify'?{password:value}:{name:validNick(value),ref:signed.user.user_metadata?.dx_ref||localStorage.getItem('dx-ref')})});
$('exit').onclick=task('exit',async()=>{await auth.signOut();location.replace('/account/')});
auth.session(true).then(enter).catch(e=>{if(!$('member').hidden)return notify(e.message);$('guest').hidden=false;notify(e.message)});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})();
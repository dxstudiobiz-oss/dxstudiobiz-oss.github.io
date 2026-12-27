import {avatarEditor} from './member-avatar.mjs?v=avatar-crop-1';

const $=id=>document.getElementById(id);
const status=$('mypage-status'), login=$('mypage-login-form');
const validAnchors=new Set(['#my-points','#my-invitation']);
let sessionId=0, account=null, mailEnabled=false, anchorPending=validAnchors.has(location.hash);
async function request(path,data){
  const signal=AbortSignal.timeout(15000);
  let res;
  try{
    res=await fetch('/api/app-exchange/'+path,data===undefined?{signal,credentials:'same-origin',cache:'no-store'}:{
      method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal,
      credentials:'same-origin',cache:'no-store'
    });
  }catch(e){
    throw Error(e.name==='TimeoutError'?'응답이 늦어지고 있어요. 잠시 뒤 다시 시도해 주세요.':'연결이 끊겼어요. 인터넷 연결을 확인해 주세요.');
  }
  let result;
  try{result=await res.json();}catch{throw Error('계정 정보를 불러오지 못했어요.');}
  if(!res.ok)throw Error(result.error||'요청을 처리하지 못했어요.');
  return result;
}
function bind(form,notice,process){
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const button=form.querySelector('button[type=submit],button:not([type])');
    if(button.disabled)return;
    button.disabled=true;notice.textContent='';
    const data=Object.fromEntries(new FormData(form));
    try{await process(data);form.reset();}
    catch(err){
      notice.textContent=err.message;
      for(const field of form.querySelectorAll('input[type=password]'))field.value='';
    }finally{button.disabled=false;}
  });
}
function line(text){
  const li=document.createElement('li');li.textContent=text;return li;
}
function showAnchor(){
  if(!anchorPending||!validAnchors.has(location.hash))return;
  const target=$(location.hash.slice(1));
  if(target?.hidden)return;
  anchorPending=false;
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange',()=>{anchorPending=validAnchors.has(location.hash);showAnchor();});

const avatar=avatarEditor(request);
function renderProfile(profile){
  $('account-name').textContent='로그인한 닉네임: '+profile.name;
  avatar(profile);
  $('nickname-form').elements.name.placeholder=profile.name;
  $('email-form').hidden=!profile.mailEnabled;
  $('email-form').elements.email.placeholder=profile.email||'name@example.com';
  $('email-state').textContent=!profile.mailEnabled?'복구 메일 발송 연결 전입니다.':profile.pendingEmail?'확인 대기: '+profile.pendingEmail:profile.email?'확인된 이메일: '+profile.email:'등록된 복구 이메일이 없어요.';
}
function renderPoints(data){
  $('points-total').textContent='이번 달 활동 '+data.current+'점 · 누적 활동 '+data.cumulative+'점';
  const bonus=$('ranking-bonus'), strong=document.createElement('strong');
  const invite=data.monthInvite??0,welcome=data.monthWelcome??0,launch=data.launchBonus??0;
  strong.textContent='이번 달 내 순위 점수 '+(data.rankingPoints??(data.current+launch))+'점';
  bonus.hidden=false;
  bonus.replaceChildren(strong,document.createElement('br'),document.createTextNode('활동 '+data.current+' · 초대 '+invite+' · 웰컴 '+welcome+' · 오픈 보너스 '+launch),
    document.createElement('br'),document.createTextNode('앱별 댓글·좋아요와 앱 오픈 보너스는 해당 앱의 순위 점수에 더해져요.'));
  const months=Array.isArray(data.months)?data.months:[];
  $('points-history').replaceChildren(...(months.length?months.map(x=>line(x.month+' · '+x.points+'점')):[line('아직 월별 활동 기록이 없어요.')]));
  $('my-points').hidden=false;
}
function renderReferral(data){
  const url=new URL(data.url,location.origin);
  if(url.origin!==location.origin||url.pathname!=='/app-exchange/'||!(/^[a-f0-9]{64}$/.test(url.searchParams.get('ref')||'')))
    throw Error('초대 링크를 확인할 수 없어요.');
  $('referral-url').value=url.href;
  $('referral-points').textContent='누적 초대 점수 '+data.points+'점';
  $('welcome-points').textContent='받은 웰컴 점수 '+(data.welcomePoints??0)+'점';
  $('welcome-pending').hidden=!data.welcomePending;
  $('welcome-pending').textContent=data.welcomePending?'이메일 확인 후 웰컴 '+data.welcomePending+'점이 들어와요.':'';
  $('invitation-terms').textContent='친구가 내 링크를 통해 새로 가입하고 이메일을 확인하면, 친구는 웰컴 '+(data.inviteeReward??1)+'점, 나는 초대 1점을 받아요.';
  $('referral-status').textContent=mailEnabled?'':'이메일 확인 기능이 켜진 뒤부터 초대 점수가 쌓여요.';
  $('my-invitation').hidden=false;
}
async function loadData(expected=sessionId){
  const dataStatus=$('mypage-data-status'), retry=$('mypage-data-retry');
  if(!account)return;
  dataStatus.textContent='내 점수와 설정을 불러오는 중이에요.';retry.hidden=true;
  const jobs=[['account',renderProfile],['points',renderPoints],['referral',renderReferral]];
  const results=await Promise.allSettled(jobs.map(async([path,render])=>{
    const value=await request(path);
    if(expected===sessionId&&account){render(value);showAnchor();}
  }));
  if(expected!==sessionId||!account)return;
  const partial=results.some(result=>result.status==='rejected');
  dataStatus.textContent=partial?'일부 정보를 불러오지 못했어요. 다시 시도해 주세요.':'';
  retry.hidden=!partial;
}
async function checkSession(message=''){
  const id=++sessionId;
  $('mypage-retry').hidden=true;
  if(!message)status.textContent='계정을 확인하고 있어요.';
  try{
    const synced=await window.DXAuth.bridge();
    if(synced&&synced.step!=='ready'){location.replace('/account/?next=profile');return}
    const current=await request('me');
    if(id!==sessionId)return;
    account=current.account||null;mailEnabled=!!current.mailEnabled;
    $('mypage-login').hidden=!!account;
    $('account-page').hidden=!account;
    if(!account){
      $('my-points').hidden=$('my-invitation').hidden=true;
      $('referral-url').value='';$('email-state').textContent='';
      $('profile-status').textContent='';$('account-name').textContent='';
      for(const form of $('account-page').querySelectorAll('form'))form.reset();
      avatar({name:'',avatar:null});
    }else{
      $('account-name').textContent='로그인한 닉네임: '+account.name;
    }
    status.textContent=message;
    if(account)await loadData(id);if(synced){$('edit-email').hidden=true;$('edit-password').hidden=true;}
  }catch(e){
    if(id!==sessionId)return;
    status.textContent=e.message;
    $('mypage-retry').hidden=false;
  }
}
$('mypage-retry').addEventListener('click',()=>checkSession());
$('mypage-data-retry').addEventListener('click',()=>loadData());
bind(login,status,async data=>{
  await request('login',data);await checkSession();
});
const profileStatus=$('profile-status');
bind($('nickname-form'),profileStatus,async data=>{
  const result=await request('account/nickname',data);
  account={...account,name:result.name};
  $('account-name').textContent='로그인한 닉네임: '+result.name;
  $('nickname-form').elements.name.placeholder=result.name;
  profileStatus.textContent='닉네임을 바꿨어요. 다음 로그인부터 새 닉네임을 사용해 주세요.';
  await loadData();
});
bind($('email-form'),profileStatus,async data=>{
  await request('account/email',data);
  profileStatus.textContent='확인 메일을 보냈어요. 링크를 열어야 이메일이 바뀌어요.';
  await loadData();
});
bind($('password-form'),profileStatus,async data=>{
  await request('account/password',data);
  $('account-page').hidden=true;
  await checkSession('비밀번호를 바꿨어요. 새 비밀번호로 다시 로그인해 주세요.');
  if(!account)login.elements.name.focus();
});
$('profile-logout').addEventListener('click',async e=>{
  const button=e.currentTarget;button.disabled=true;profileStatus.textContent='';
  try{
    await window.DXAuth.signOut();
    $('account-page').hidden=true;
    await checkSession('로그아웃했어요.');
    if(!account)login.elements.name.focus();
  }catch(err){profileStatus.textContent=err.message;}
  finally{button.disabled=false;}
});
$('copy-referral').addEventListener('click',async()=>{
  const link=$('referral-url'),notice=$('referral-status');
  if(!link.value)return;
  try{
    await navigator.clipboard.writeText(link.value);notice.textContent='초대 링크를 복사했어요.';
  }catch{
    link.focus();link.select();notice.textContent='선택된 링크를 복사해 주세요.';
  }
});
window.addEventListener('pagehide',()=>{
  ++sessionId;
  $('account-page').hidden=true;
  $('mypage-login').hidden=true;
  for(const field of document.querySelectorAll('input[type=password]'))field.value='';
});
window.addEventListener('pageshow',e=>{if(e.persisted)checkSession();});

checkSession();

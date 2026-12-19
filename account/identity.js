(()=>{
const get=id=>document.getElementById(id);
async function api(route,body){
 const r=await fetch('/api/app-exchange/'+route,{cache:'no-store',signal:AbortSignal.timeout(12000),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const d=await r.json();if(!r.ok)throw Error(d.error||'연결을 확인하세요.');return d;
}
async function setup(){
 const state=await api('identity');
 if(typeof state.linked!=='boolean')return;
 const {name,linked,admin}=state;
 get('dxStatus').textContent='기존 주문과 활동 점수는 각 서비스에 그대로 유지됩니다.';
 get('adminLink').hidden=!admin;
 get('identityName').textContent=name?'AppConnect · '+name:'AppConnect 로그아웃 상태';
 get('identityCard').hidden=false;
 const action=!name?'sso':linked?'unlink':'link';
 get('identityHint').textContent=!name?'이미 연결한 회원은 LaunchDesk 로그인 후 아래 버튼으로 AppConnect에 1시간 동안 로그인할 수 있습니다. 처음 연결할 때는 아래 두 서비스에 각각 로그인해 주세요.':linked?'연결됨 · 해제하면 현재 기기를 제외한 AppConnect 세션도 종료됩니다.':'두 서비스에서 같은 이메일로 인증한 후 연결하세요. 연결하면 LaunchDesk 로그인으로 AppConnect를 이용할 수 있습니다. 연결을 위해 인증 이메일과 회원 식별자를 저장합니다.';
 get('identityAction').textContent={sso:'LaunchDesk로 로그인',link:'동의하고 연결',unlink:'계정 연결 해제'}[action];
 if(admin&&!linked){get('dxLink').hidden=true;get('identityHint').textContent='운영자는 AppConnect 직접 로그인만 사용합니다.'}
 get('dxPass').hidden=!name;get('dxPass').required=!!name;
 const msg=get('identityResult');
 let sdk;
 function client(){
  if(!sdk)sdk=new Promise((resolve,reject)=>{
   const tag=document.createElement('script');tag.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
   tag.onerror=()=>reject(Error('로그인 모듈을 불러오지 못했습니다.'));
   tag.onload=()=>resolve(window.supabase.createClient('https://czloroteotthrhzhgzuj.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs',{auth:{detectSessionInUrl:false,flowType:'pkce'}}));
   document.head.append(tag)
  });return sdk
 }
 get('dxLink').onsubmit=async e=>{
  e.preventDefault();get('identityAction').disabled=true;msg.textContent='확인 중…';
  try{
   const body={};if(name)body.password=get('dxPass').value;get('dxPass').value='';
   if(!linked){
    const {data}=await (await client()).auth.getSession();if(!data?.session)throw Error('아래 LaunchDesk에서 로그인한 뒤 돌아오세요.');
    body.access=data.session.access_token;
   }
   await api(action,body);location.reload()
  }catch(e){msg.textContent=e.message;get('identityAction').disabled=false}
 };
 get('bothOut').onclick=async()=>{
  const out=await Promise.allSettled([name?api('logout',{}):null,client().then(async x=>{const {error}=await x.auth.signOut({scope:'local'});if(error)throw error})]);
  if(out.some(x=>x.status==='rejected'))msg.textContent='일부 로그아웃을 확인하지 못했습니다. 각 서비스에서 확인하세요.';
  else location.reload()
 }
}
setup().catch(()=>{get('dxStatus').textContent='통합 로그인 연결 준비 중입니다. 현재는 아래에서 서비스별로 로그인하세요.'})
})();
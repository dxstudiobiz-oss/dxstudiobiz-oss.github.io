(()=>{
if(window.DXAuth)return;
const key='sb-czloroteotthrhzhgzuj-auth-token';
let client;
function sdk(){
 return client??=new Promise((ok,no)=>{
  const ready=()=>{try{ok(window.supabase.createClient('https://czloroteotthrhzhgzuj.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs',{auth:{detectSessionInUrl:location.pathname.startsWith('/account/'),flowType:'pkce',persistSession:true,autoRefreshToken:true}}))}catch(e){no(e)}};
  if(window.supabase?.createClient)return ready();
  const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';s.onload=ready;s.onerror=()=>no(Error('로그인 모듈을 불러오지 못했어요.'));document.head.append(s)
 })
}
async function session(force=false){
 if(!force&&!localStorage.getItem(key))return null;
 const {data,error}=await (await sdk()).auth.getSession();if(error)throw error;return data.session;
}
async function api(path,body){
 const r=await fetch('/api/app-exchange/'+path,{cache:'no-store',signal:AbortSignal.timeout(14000),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const d=await r.json();if(!r.ok)throw Error(d.error||'계정 연결 실패');return d
}
async function bridge(extra={}){
 const s=await session();if(!s)return null;
 const send=async()=>api('unified',{access:s.access_token,...extra});
 return navigator.locks? navigator.locks.request('dx-profile',send):send()
}
async function headers(){const s=await session();return s?{Authorization:'Bearer '+s.access_token}:{}}
async function signOut(){
 const results=await Promise.allSettled([api('logout',{}).catch(async e=>{if((await api('me')).account)throw e}), (async()=>{if(await session()){const {error}=await (await sdk()).auth.signOut({scope:'local'});if(error)throw error}})()]);
 localStorage.removeItem('launchdesk.token');if(results.some(x=>x.status==='rejected'))throw Error('일부 세션을 종료하지 못했어요. 다시 시도하세요.')
}
window.addEventListener('storage',e=>{if(e.key===key){try{if(JSON.parse(e.oldValue)?.user?.id!==JSON.parse(e.newValue)?.user?.id)location.reload()}catch{location.reload()}}});
window.DXAuth={sdk,api,session,bridge,signOut,headers}
})();
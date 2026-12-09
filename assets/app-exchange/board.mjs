const api='/api/app-exchange/';
const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value)n.textContent=value;if(cls)n.className=cls;return n;};
const $=id=>document.getElementById(id);
const kinds={review:'스토어 후기·별점 요청',feedback:'사용 피드백 요청'};
const date=new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeZone:'Asia/Seoul'});
let account=null, page=1, revision=0;
async function request(path,data) {
  const response=await fetch(api+path,data===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
  let payload;
  try{payload=await response.json();}catch{throw Error('게시판에 연결하지 못했어요.');}
  if(!response.ok)throw Error(payload.error || '요청을 처리하지 못했어요.');
  return payload;
}
const formData=f=>Object.fromEntries(new FormData(f));
function bind(form, status, process) {
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const button=form.querySelector('button[type=submit],button:not([type])');
    button.disabled=true;
    status.textContent='';
    try{await process(formData(form));form.reset();}
    catch(e){status.textContent=e.message;}
    finally{button.disabled=false;}
  });
}
function storeAnchor(type,url){
  if(!url)return null;
  try{
    const u=new URL(url);
    if(u.protocol!=='https:'||u.hostname!==(type==='ios'?'apps.apple.com':'play.google.com'))return null;
    const a=el('a',type==='ios'?'App Store ↗':'Google Play ↗','button');
    a.href=u.href;a.target='_blank';a.rel='noopener noreferrer ugc';return a;
  }catch{return null;}
}
function card(p){
  const a=el('article',null,'card');a.id='app-'+p.id;
  const meta=el('div',null,'meta');
  meta.append(el('span',kinds[p.kind],'chip'),el('span',p.name+' · '+date.format(p.created*1000)));
  const stores=el('div',null,'stores');[storeAnchor('play',p.play),storeAnchor('ios',p.ios)].filter(Boolean).forEach(x=>stores.append(x));
  const thread=el('details'), list=el('div'), message=el('p',null,'muted');
  message.setAttribute('role','status');
  thread.append(el('summary','품앗이 댓글 '+p.replies+'개'),list);
  thread.addEventListener('toggle',async()=>{
    if(!thread.open)return;
    try{
      const {comments}=await request('comments?post='+encodeURIComponent(p.id));
      list.replaceChildren(...comments.map(c=>{
        const item=el('div',null,'comment');
        item.append(el('strong',c.name),el('p',c.body));
        return item;
      }));
      if(!comments.length)list.replaceChildren(el('p','아직 공개된 댓글이 없어요.','muted'));
    }catch(e){list.replaceChildren(el('p',e.message,'muted'));}
  });
  if(account){
    const f=el('form',null,'box'), label=el('label','써본 소감이나 개선 제안'), input=el('textarea'), button=el('button','댓글 검토 요청','primary');
    input.name='body';input.rows=3;input.minLength=10;input.maxLength=500;input.required=true;
    label.append(input);f.append(label,button,message);thread.append(f);
    bind(f,message,async data=>{await request('comments',{...data,post:p.id});message.textContent='댓글을 받았어요. 확인 후 공개합니다.';});
  }
  a.append(meta,el('h3',p.title),el('p',p.body),stores,thread);
  return a;
}
async function load(){
  const build=++revision;
  $('board-status').textContent='글을 불러오는 중이에요.';
  $('prev').hidden=$('next').hidden=true;
  $('page-label').textContent='';
  $('posts').replaceChildren();
  try{
    const result=await request('posts?page='+page+'&kind='+encodeURIComponent($('filter').value));
    if(build!==revision)return;
    $('posts').replaceChildren(...result.posts.map(card));
    $('board-status').textContent=result.posts.length?'':'아직 공개된 글이 없어요.';
    $('prev').hidden=page===1;$('next').hidden=!result.more;
    $('page-label').textContent=page>1||result.more?page+'쪽':'';
    const highlighted=location.hash.length>1?document.getElementById(location.hash.slice(1)):null;
    if(highlighted?.classList.contains('card'))highlighted.scrollIntoView();
  }catch(e){if(build===revision)$('board-status').textContent=e.message;}
}
async function session(){
  try{
    ({account}=await request('me'));
    $('auth').hidden=!!account;$('publish').hidden=!account;$('logout').hidden=!account;
    $('account-status').textContent=account?account.name+' 님으로 로그인했어요.':'';
  }catch(e){$('account-status').textContent=e.message;}
  await load();
}
$('filter').addEventListener('change',()=>{page=1;load();});
$('prev').addEventListener('click',()=>{if(page>1){page--;load();}});
$('next').addEventListener('click',()=>{page++;load();});
bind($('join'),$('form-status'),async data=>{
  const out=await request('join',data);
  $('access-key-value').value=out.access;$('access-key').hidden=false;
  await session();
});
bind($('login'),$('form-status'),async data=>{await request('login',data);await session();});
bind($('publish'),$('form-status'),async data=>{
  await request('posts',data);
  $('form-status').textContent='게시글을 받았어요. 확인 후 공개합니다.';
});
$('logout').addEventListener('click',async()=>{
  try{
    await request('logout',{});
    $('access-key-value').value='';$('access-key').hidden=true;
    $('form-status').textContent='';
    await session();
  }catch(e){$('form-status').textContent=e.message;}
});
session();

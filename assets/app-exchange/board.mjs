import {appIcon,catIcon} from './icons.mjs?v=instant-1';
import {avatarEditor,memberIdentity} from './member-avatar.mjs?v=avatar-1';
import {postBumpControl} from './post-bump.mjs';
const api='/api/app-exchange/';
const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value)n.textContent=value;if(cls)n.className=cls;return n;};
const $=id=>document.getElementById(id);
const boardHash=()=>location.hash||document.documentElement.dataset.entryHash||'';
const wantsAccount=new URLSearchParams(location.search).get('account')==='1';
const entryPost=new URLSearchParams(location.search).get('post');
const postKey=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
let referral=new URLSearchParams(location.search).get('ref')||'';
if(!/^[a-f0-9]{64}$/.test(referral))referral='';
$('join-referral').hidden=true;
export function shouldOpenComposer(search,hash){
  return new URLSearchParams(search).get('compose')==='1'||['#sign-in','#sign-up','#write','#forgot-password','#forgot-nickname'].includes(hash);
}
function composerVisibility(){
  const signed=!!account;
  $('write').hidden=!(shouldOpenComposer(location.search,boardHash())||(wantsAccount&&!signed));
  $('account-page').hidden=!(wantsAccount&&signed);
}
const kinds={review:'스토어 후기·별점 요청',feedback:'사용 피드백 요청'};
const storeNames={ios:'App Store',play:'Google Play'};
const date=new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeZone:'Asia/Seoul'});
let account=null, mailEnabled=false, savedApps=[], page=1, revision=0, filterKind='';
composerVisibility();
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
async function proofImage(file) {
  if(!file || !['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>15_000_000)
    throw Error('15MB 이하 JPG, PNG 또는 WebP를 선택해 주세요.');
  let source;
  try{source=await createImageBitmap(file);}catch{throw Error('이미지를 열 수 없어요.');}
  try {
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,1500/Math.max(source.width,source.height));
    canvas.width=Math.max(1,Math.round(source.width*scale));
    canvas.height=Math.max(1,Math.round(source.height*scale));
    const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(source,0,0,canvas.width,canvas.height);
    for(const quality of [.86,.73,.6,.48]){
      const data=canvas.toDataURL('image/jpeg',quality).split(',')[1];
      if(data?.length<=350000)return data;
    }
    throw Error('가릴 부분을 가리고 필요한 영역만 잘라서 다시 올려주세요.');
  } finally {source.close();}
}
function proofPanel(p){
  const panel=el('details',null,'proof-panel');
  const content=el('div'), status=el('p',null,'muted');
  status.setAttribute('role','status');
  panel.append(el('summary','후기 스크린샷 제출·확인'),status,content);
  async function render(){
    content.replaceChildren();
    try{
      const result=await request('proofs?post='+encodeURIComponent(p.id));
      const state={pending:'확인 대기',confirmed:'게시글 작성자 확인 완료',rejected:'반려',expired:'확인 기간 만료'};
      if(result.owner){
        if(!result.proofs.length)content.append(el('p','아직 제출된 스크린샷이 없어요.','muted'));
        for(const row of result.proofs){
          const item=el('div',null,'box');
          item.append(el('strong',row.name+' · '+(storeNames[row.store]||'')+' · '+(state[row.status]||'')));
          if(row.status==='pending'){
            const view=el('a','스크린샷 열기','button');
            view.href=api+'proof-image?id='+encodeURIComponent(row.id);view.target='_blank';view.rel='noopener noreferrer';
            const yes=el('button','확인 완료','primary'), no=el('button','반려');
            for(const [btn,decision] of [[yes,'confirmed'],[no,'rejected']]){
              btn.type='button';
              btn.addEventListener('click',async()=>{
                yes.disabled=no.disabled=true;
                status.textContent='';
                try{
                  await request('proof-decision',{id:row.id,decision});
                  if(decision==='confirmed'){
                    p.confirmed=(p.confirmed||0)+1;
                    panel.closest('article').querySelector('.proof-count').textContent='확인 완료 '+p.confirmed+'건';
                  }
                  await render();
                  status.textContent='처리했어요. 첨부 이미지는 삭제됐어요.';
                }catch(e){status.textContent=e.message;yes.disabled=no.disabled=false;}
              });
            }
            const actions=el('div',null,'stores');actions.append(view,yes,no);item.append(actions);
          }
          content.append(item);
        }
      } else {
        for(const store of ['ios','play']){
          if(!p[store])continue;
          const row=result.proofs.find(x=>x.store===store);
          const section=el('div',null,'box');
          section.append(el('strong',storeNames[store]+' · 1점'));
          if(row)section.append(el('p',state[row.status]||'','muted'));
          content.append(section);
          if(row&&['pending','confirmed'].includes(row.status))continue;
          const f=el('form'),label=el('label','후기와 별점이 보이는 스크린샷'),input=el('input'),button=el('button','확인 요청','primary');
          input.type='file';input.name='image';input.accept='image/png,image/jpeg,image/webp';input.required=true;
          label.append(input);
          f.append(label,el('p','개인 정보는 가려주세요. 제출한 이미지는 게시글 작성자만 열 수 있어요.','muted'),button);
          section.append(f);
          bind(f,status,async data=>{
            const image=await proofImage(data.image);
            await request('proofs',{post:p.id,store,image});
            await render();
            status.textContent='제출했어요. 글 작성자의 확인을 기다려요.';
          });
        }
        if(p.ios&&p.play)content.append(el('p','두 스토어 모두 확인되면 보너스 1점이 더해져요.','muted'));
      }
    }catch(e){status.textContent=e.message;}
  }
  panel.addEventListener('toggle',()=>{if(panel.open){status.textContent='';render();}});
  return panel;
}
function diagnosisPanel(raw,basis){
  let result;
  try{result=typeof raw==='string'?JSON.parse(raw):raw;}catch{return null;}
  if(!result||!['game','app'].includes(result.kind))return null;
  const rows=[['core',result.kind==='game'?'게임성':'핵심 기능'],['description','설명'],['impression','첫인상']];
  if(!rows.every(([k])=>Number.isInteger(result[k]?.score)&&result[k].score>=1&&result[k].score<=5&&typeof result[k].comment==='string'))return null;
  const block=el('div',null,'app-diagnosis');
  block.append(el('h4','AI 진단 결과','diagnosis-title'));
  const list=el('ul',null,'diagnosis-list');
  for(const [k,label] of rows){
    const {score,comment}=result[k];
    const item=el('li'), head=el('div',null,'diagnosis-row'), stars=el('span',null,'diagnosis-stars');
    stars.setAttribute('role','img');stars.setAttribute('aria-label','5점 만점에 '+score+'점');
    const filled=el('span','★'.repeat(score),'diagnosis-filled'), empty=el('span','☆'.repeat(5-score),'diagnosis-empty');
    filled.setAttribute('aria-hidden','true');empty.setAttribute('aria-hidden','true');
    stars.append(filled,empty);
    head.append(el('strong',label),stars,el('span',score+'/5','diagnosis-score'));
    item.append(head,el('p',comment,'diagnosis-opinion'));list.append(item);
  }
  block.append(list);
  const material={screenshot:'공개 스토어 소개와 스크린샷',listing:'공개 스토어 소개',post:'공개 게시글 소개'};
  block.append(el('p',(material[basis]||material.post)+' 기준입니다. 직접 사용한 후기나 스토어 평점이 아닙니다.','muted diagnosis-basis'));
  return block;
}
function card(p){
  const a=el('details',null,'card post-card');a.id='app-'+p.id;
  const row=el('summary',null,'post-row'), iconBox=el('span',null,'post-icon');
  const icon=appIcon(p.icon||catIcon(p.ios,p.play),40);
  iconBox.setAttribute('aria-hidden','true');
  iconBox.append(el('span',Array.from(p.title||'앱')[0]));
  if(icon)iconBox.append(icon);
  const label=el('span',null,'post-label'), meta=el('span',null,'post-meta');
  const type=el('span',p.kind==='review'?'스토어 후기':'사용 피드백','chip');
  const stamp=el('time',date.format(p.created*1000),'post-date');
  stamp.dateTime=new Date(p.created*1000).toISOString();
  let publicReplies=p.replies||0;
  const count=el('span','댓글 '+publicReplies,'post-replies'), arrow=el('span',null,'post-chevron');
  meta.append(memberIdentity(p.name,p.avatar),stamp,count);
  label.append(type,el('span',p.title,'post-title'),meta);
  arrow.setAttribute('aria-hidden','true');
  row.append(label,iconBox,arrow);
  const body=el('div',null,'post-detail');
  a.append(row,body);
  const stores=el('div',null,'stores');
  for(const store of ['play','ios']){
    const link=storeAnchor(store,p[store]);
    if(link)stores.append(link);
  }
  if(p.kind==='review')stores.append(el('span','확인 완료 '+(p.confirmed||0)+'건','muted'));
  const thread=el('div',null,'post-thread');
  const header=el('div',null,'thread-heading'), list=el('ol',null,'thread-list');
  const state=el('p',null,'muted thread-status'), message=el('p',null,'muted thread-status');
  const heading=el('h4','댓글','thread-title');
  state.setAttribute('role','status');message.setAttribute('role','status');
  const threadCount=el('span',String(publicReplies),'thread-count');
  header.append(heading,threadCount);
  list.setAttribute('aria-label','공개 댓글');
  thread.append(header,state,list);
  let loaded=false,loading=false,commentLoad=0;
  async function loadComments(refresh=false){
    if(!a.open||(!refresh&&(loaded||loading)))return;
    const rev=++commentLoad;
    loading=true;state.textContent='댓글을 불러오는 중입니다.';
    try{
      const {comments}=await request('comments?post='+encodeURIComponent(p.id));
      if(rev!==commentLoad)return;
      list.replaceChildren(...comments.map(c=>{
        const item=el('li',null,'comment'), meta=el('div',null,'thread-byline');
        meta.append(memberIdentity(c.name,c.avatar));
        if(Number.isFinite(c.created)){
          const stamp=el('time',date.format(c.created*1000));
          stamp.dateTime=new Date(c.created*1000).toISOString();meta.append(stamp);
        }
        item.append(meta,el('p',c.body));return item;
      }));
      state.textContent=comments.length?'':'아직 댓글이 없습니다.';
      loaded=true;
    }catch(e){if(rev===commentLoad){loaded=false;state.textContent=e.message;}}
    finally{if(rev===commentLoad)loading=false;}
  }
  a.addEventListener('toggle',()=>loadComments());
  if(account){
    const f=el('form',null,'thread-form'), label=el('label','댓글 쓰기');
    const input=el('textarea'), actions=el('div',null,'thread-actions'), button=el('button','댓글 등록','primary');
    const hint=el('span','10~500자 · 등록 즉시 공개','muted');
    input.name='body';input.rows=3;input.minLength=10;input.maxLength=500;input.required=true;
    input.placeholder='써본 소감이나 개선 제안을 남겨주세요.';
    button.type='submit';
    actions.append(hint,button);label.append(input);f.append(label,actions,message);thread.append(f);
    bind(f,message,async data=>{
      const result=await request('comments',{...data,post:p.id});
      if(result.status!=='live'){
        message.textContent='댓글은 저장됐지만 공개 여부를 확인할 수 없습니다.';
        return;
      }
      publicReplies++;
      count.textContent='댓글 '+publicReplies;threadCount.textContent=String(publicReplies);
      loaded=false;await loadComments(true);
      message.textContent='댓글이 공개되었습니다.';
    });
  }else{
    const login=el('a','로그인하고 댓글 쓰기','thread-login');
    login.href='#sign-in';thread.append(login);
  }
  body.append(el('p',p.body,'post-intro'));
  if(stores.childElementCount)body.append(stores);
  if(Number.isFinite(p.likes)){
    const likeCount=el('span',null,'post-likes-count');
    const likeStatus=el('p',null,'muted post-like-status');
    likeStatus.setAttribute('role','status');
    const paintCount=likes=>{likeCount.textContent='좋아요 '+likes;};
    paintCount(p.likes);meta.append(likeCount);
    const actions=el('div',null,'stores post-reactions');
    if(!p.mine&&!account){
      const link=el('a','로그인하고 좋아요','button');link.href='#sign-in';actions.append(link);
    }else if(!p.mine){
      const button=el('button',null,'like-button');
      button.type='button';
      let liked=!!p.liked || p.liked===1, likes=p.likes;
      const paint=()=>{
        button.textContent=(liked?'♥':'♡')+' 좋아요 '+likes;
        button.setAttribute('aria-pressed',String(liked));
      };
      paint();
      button.addEventListener('click',async()=>{
        button.disabled=true;likeStatus.textContent='';
        try{
          const updated=await request('likes',{post:p.id,liked:!liked});
          liked=!!updated.liked;likes=updated.likes;
          paint();paintCount(likes);
          window.dispatchEvent(new Event('exchange-ranking-change'));
        }catch(e){likeStatus.textContent=e.message;}
        finally{button.disabled=false;}
      });
      actions.append(button,likeStatus);
    }
    if(actions.childElementCount)body.append(actions);
  }
  const diagnosis=diagnosisPanel(p.ai_diagnosis,p.ai_basis);
  if(diagnosis)body.append(diagnosis);
  else if(p.ai_pending)body.append(el('p','AI 진단을 준비 중입니다.','muted diagnosis-wait'));
  else if(p.ai_failed)body.append(el('p','AI 진단을 표시할 수 없습니다.','muted diagnosis-wait'));
  body.append(thread);
  if(p.kind==='review'){
    if(account)body.append(proofPanel(p));
    else {
      const login=el('a','로그인하고 스크린샷 제출');login.href='#sign-in';body.append(login);
    }
  }
  if(p.mine)body.append(postBumpControl(el,p,request,async()=>{
    page=1;
    await load();
    const target=$('app-'+p.id);
    if(target){
      target.querySelector('.post-row').focus({preventScroll:true});
      target.scrollIntoView({block:'nearest'});
      $('board-status').textContent='게시글을 최신 목록 맨 위로 올렸어요.';
    }
  }));
  return a;
}
async function load(){
  const build=++revision;
  $('board-status').textContent='글을 불러오는 중이에요.';
  $('prev').hidden=$('next').hidden=true;
  $('page-label').textContent='';
  $('posts').replaceChildren();
  try{
    const result=await request('posts?page='+page+(filterKind?'&kind='+encodeURIComponent(filterKind):''));
    if(build!==revision)return;
    $('posts').replaceChildren(...result.posts.map(card));
    $('board-status').textContent=result.posts.length?'':'아직 공개된 글이 없어요.';
    $('prev').hidden=page===1;$('next').hidden=!result.more;
    $('page-label').textContent=page>1||result.more?page+'쪽':'';

    openLinkedPost();
  }catch(e){if(build===revision)$('board-status').textContent=e.message;}
}
let lookupVersion=0, checkedLinks=null;
const catalogBox=$('icon-preview'), fields=$('publish').elements;
const checkButton=$('check-store-links'), publishButton=$('publish-submit');
const readStoreLinks=()=>[fields.play.value.trim(),fields.ios.value.trim()];
const URLset=()=>JSON.stringify(readStoreLinks());
function invalidateCheck(){
  lookupVersion++;
  checkedLinks=null;
  checkButton.disabled=false;
  publishButton.disabled=true;
  catalogBox.replaceChildren();
  catalogBox.hidden=true;
  $('form-status').textContent='';
}
function canShowIcon(url){
  return new Promise(resolve=>{
    const probe=new Image(), timer=setTimeout(()=>resolve(false),5000);
    const stop=ok=>{clearTimeout(timer);resolve(ok);};
    probe.referrerPolicy='no-referrer';
    probe.onload=()=>stop(probe.naturalWidth>0);
    probe.onerror=()=>stop(false);
    probe.src=url;
  });
}
async function checkLinks(){
  invalidateCheck();
  const revision=lookupVersion, signature=URLset(), urls=readStoreLinks();
  const entries=urls.map((url,i)=>({url,name:i?'App Store':'Google Play',
      host:i?'apps.apple.com':'play.google.com'})).filter(x=>x.url);
  catalogBox.hidden=false;
  if(!entries.length){catalogBox.append(el('p','스토어 링크를 한 개 이상 넣어 주세요.'));return;}
  checkButton.disabled=true;
  catalogBox.append(el('p','스토어에서 앱 정보와 아이콘을 확인하고 있어요.'));
  const result=await Promise.all(entries.map(async({url,name,host})=>{
    try{
      const u=new URL(url);
      if(u.protocol!=='https:'||u.hostname!==host||u.port||u.username||u.password)
        return {name,error:'이 스토어의 공식 앱 링크를 넣어 주세요.'};
      const item=await request('catalog?url='+encodeURIComponent(url));
      if(!item.title||!appIcon(item.icon))return {name,error:'스토어에서 앱과 아이콘을 확인하지 못했어요.'};
      const loaded=await canShowIcon(item.icon);
      const backup=catIcon(url,url);
      const chosen=loaded?item.icon:backup&&await canShowIcon(backup)?backup:null;
      if(!chosen)return {name,error:'앱 링크는 열리지만 아이콘을 표시하지 못했어요. 잠시 뒤 다시 확인해 주세요.'};
      return {name,title:item.title,icon:appIcon(chosen)};
    }catch(e){return {name,error:e.message==='Invalid URL'?'올바른 스토어 링크를 입력해 주세요.':e.message};}
  }));
  if(revision!==lookupVersion||signature!==URLset())return;
  checkButton.disabled=false;
  catalogBox.replaceChildren();
  for(const r of result){
    const row=el('div',null,'app-exchange-card-heading');
    if(r.icon)row.append(r.icon);
    row.append(el('p',r.name+' · '+(r.error||r.title+' · 확인 완료')));
    catalogBox.append(row);
  }
  if(result.some(r=>r.error))return;
  if(!fields.title.value.trim())fields.title.value=result.find(r=>r.name==='App Store')?.title||result[0].title;
  checkedLinks=signature;
  publishButton.disabled=false;
}
checkButton.addEventListener('click',checkLinks);
for(const f of [fields.ios,fields.play]) f.addEventListener('input',invalidateCheck);
async function points(){
  $('my-points').hidden=true;
  if(!account)return;
  try{
    const data=await request('points');
    $('points-total').textContent='이번 달 '+data.current+'점 · 누적 '+data.cumulative+'점';
    const bonus=$('ranking-bonus');
    bonus.hidden=!(data.launchBonus>0);
    bonus.textContent=bonus.hidden?'':'이번 달 순위 반영 '+(data.current+data.launchBonus)+'점 · 오픈 보너스 '+data.launchBonus+'점 포함';
    $('points-history').replaceChildren(...data.months.map(x=>el('li',x.month+' · '+x.points+'점')));
    $('my-points').hidden=false;
  }catch{}
}
async function myApps(){
  savedApps=[];
  if(account){
    try{({apps:savedApps}=await request('my-apps'));}catch{}
  }
  $('saved-app-select').replaceChildren(new Option('앱 선택',''),...savedApps.map((item,i)=>new Option(item.title,String(i))));
  $('saved-apps').hidden=!savedApps.length;
}
$('apply-saved-app').addEventListener('click',()=>{
  const value=$('saved-app-select').value, item=value!==''?savedApps[Number(value)]:null;
  if(!item)return;
  const fields=$('publish').elements;
  fields.title.value=item.title;
  fields.play.value=item.play||'';
  fields.ios.value=item.ios||'';
  invalidateCheck();
});
async function session(){
  try{
    const result=await request('me');
    ({account,mailEnabled}=result);
    mailEnabled=!!mailEnabled;
    $('auth').hidden=!!account;
    if(!account){
      $('publish-receipt').hidden=true;
      $('publish-receipt-app').textContent='';
    }
    $('publish').hidden=!account||!$('publish-receipt').hidden;
    $('logout').hidden=!account;
    $('nav-join').hidden=$('nav-login').hidden=!!account;
    $('nav-account').hidden=!account;
    composerVisibility();
    setMailUI();
    openAuth();
    $('account-status').textContent=account?account.name+' 님으로 로그인했어요.':'';
  }catch(e){$('account-status').textContent=e.message;}
  await Promise.all([myApps(),points(),load(),showProfile(),showReferral(),showEntryPost()]);
}
const filters=$('filter');
function setFilter(kind){
  filterKind=kind;
  for(const button of filters.querySelectorAll('button[data-kind]')){
    button.setAttribute('aria-pressed',String(button.dataset.kind===kind));
  }
}
filters.addEventListener('click',event=>{
  const button=event.target.closest('button[data-kind]');
  if(!button||button.dataset.kind===filterKind)return;
  setFilter(button.dataset.kind);
  page=1;load();
});
$('prev').addEventListener('click',()=>{if(page>1){page--;load();}});
$('next').addEventListener('click',()=>{page++;load();});
function openAuth(scroll=false) {
  if(account)return;
  const id=boardHash()==='#sign-up'?'sign-up':boardHash()==='#forgot-password'?'forgot-password':boardHash()==='#forgot-nickname'?'forgot-nickname':boardHash()==='#sign-in'||wantsAccount||new URLSearchParams(location.search).get('compose')==='1'?'sign-in':null;
  if(!id)return;
  const target=$(id);
  if(target){
    target.open=true;
    if(scroll)target.scrollIntoView({block:'start'});
  }
}
async function showEntryPost(){
  if(!entryPost||!postKey.test(entryPost))return;
  const panel=$('linked-post-panel'), status=$('linked-post-status'), slot=$('linked-post');
  panel.hidden=false;status.textContent='게시글을 불러오는 중이에요.';
  try{
    const {post}=await request('posts?id='+entryPost);
    const view=card(post);
    view.id='linked-app-'+post.id;view.open=true;
    slot.replaceChildren(view);status.textContent='';
  }catch(e){slot.replaceChildren();status.textContent=e.message;}
}
async function openLinkedPost(scroll=false){
  const id=boardHash().slice(1);
  if(!id.startsWith('app-')||!postKey.test(id.slice(4)))return;
  let target=$(id);
  if(scroll&&!target&&(filterKind||page>1)){
    setFilter('');page=1;
    await load();
    if(boardHash()!=='#'+id)return;
    target=$(id);
  }
  if(!target && (scroll||(!filterKind&&page===1))){
    try{
      const {post}=await request('posts?id='+id.slice(4));
      if(boardHash()!=='#'+id)return;
      target=$(id);
      if(!target){
        target=card(post);
        $('posts').prepend(target);
      }
    }catch(e){if(boardHash()==='#'+id)$('board-status').textContent=e.message;return;}
  }
  if(target?.classList.contains('post-card')){
    target.open=true;
    if(scroll){target.scrollIntoView({block:'start'});target.querySelector('.post-row').focus({preventScroll:true});}
  }
}
window.addEventListener('hashchange',()=>{
  composerVisibility();openAuth(true);openLinkedPost(true);
});
$('exchange-track').addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#app-"]');
  if(link&&link.getAttribute('href')===boardHash()&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
    event.preventDefault();openLinkedPost(true);
  }
});
bind($('join'),$('form-status'),async data=>{
  const result=await request('join',referral?{...data,ref:referral}:data);
  if(referral){
    referral='';
    $('join-referral').hidden=true;
    const url=new URL(location.href);
    url.searchParams.delete('ref');
    history.replaceState(null,'',url);
  }
  await session();
  $('form-status').textContent=result.verifySent?'가입했어요. 이메일 주소 확인 메일을 보냈어요.':mailEnabled?'가입했어요. 주소 확인 메일이 안 왔다면 마이페이지에서 다시 보낼 수 있어요.':'가입했어요. 이제 내 앱을 올릴 수 있어요.';
});
bind($('login'),$('form-status'),async data=>{
  await request('login',data);
  await session();
});
$('publish').addEventListener('submit',async e=>{
  e.preventDefault();
  if(checkedLinks!==URLset()||publishButton.disabled)return;
  publishButton.disabled=true;checkButton.disabled=true;
  const data=formData($('publish'));
  const title=data.title.trim();
  $('form-status').textContent='게시하는 중이에요.';
  try{
    const result=await request('posts',{...data,title});
    if(!result?.ok||result.status!=='live'||!/^[a-f0-9-]{36}$/.test(result.id))throw Error('공개 상태를 확인하지 못했어요. 같은 글을 다시 쓰기 전에 게시판을 확인해 주세요.');
    $('publish').reset();
    invalidateCheck();
    $('publish-receipt-app').textContent=title;
    $('publish-view').href='#app-'+result.id;
    $('publish-receipt').hidden=false;
    $('publish').hidden=true;
    $('publish-receipt-title').focus();
    page=1;
    setFilter('');
    await Promise.all([myApps(),load()]);
  }catch(err){
    $('form-status').textContent=err.message;
    checkButton.disabled=false;
    publishButton.disabled=checkedLinks!==URLset();
  }
});
$('publish-again').addEventListener('click',()=>{
  $('publish-receipt').hidden=true;
  $('publish-receipt-app').textContent='';
  $('publish').hidden=!account;
  if(account)fields.title.focus();
});
async function logout(){
  try{
    await request('logout',{});
    invalidateCheck();
    $('publish').reset();
    await session();
  }catch(e){$('form-status').textContent=e.message;$('profile-status').textContent=e.message;}
}
$('logout').addEventListener('click',logout);
$('profile-logout').addEventListener('click',logout);
function setMailUI(){
  $('join-email-label').hidden=!mailEnabled;
  $('join-recovery-hint').hidden=!mailEnabled;
  $('join').elements.email.required=mailEnabled;
  if($('forgot-nickname-form')){
    $('forgot-nickname-form').hidden=!mailEnabled;
    $('forgot-nickname-status').textContent=mailEnabled?'':'복구 메일 발송은 아직 연결되지 않았어요.';
  }
  $('forgot-form').hidden=!mailEnabled;
  $('forgot-status').textContent=mailEnabled?'':'복구 메일 발송은 아직 연결되지 않았어요.';
}
const updateAvatarEditor=avatarEditor(request);
async function showProfile(){
  if(!account||!wantsAccount)return;
  try{
    const profile=await request('account');
    $('account-name').textContent='로그인한 닉네임: '+profile.name;
    updateAvatarEditor(profile);
    $('nickname-form').elements.name.placeholder=profile.name;
    $('email-form').hidden=!profile.mailEnabled;
    $('email-form').elements.email.placeholder=profile.email||'name@example.com';
    $('email-state').textContent=!profile.mailEnabled?'복구 메일 발송 연결 전입니다.':profile.pendingEmail?'확인 대기: '+profile.pendingEmail:profile.email?'확인된 이메일: '+profile.email:'등록된 복구 이메일이 없어요.';
  }catch(e){$('profile-status').textContent=e.message;}
}
async function showReferral(){
  $('my-invitation').hidden=true;
  if(!account||!wantsAccount)return;
  try{
    const data=await request('referral');
    $('referral-url').value=data.url;
    $('referral-points').textContent='초대 점수 '+data.points+'점';
    $('welcome-points').textContent='웰컴 점수 '+(data.welcomePoints??0)+'점';
    $('welcome-pending').hidden=!data.welcomePending;
    $('welcome-pending').textContent=data.welcomePending?'이메일 확인 후 웰컴 '+data.welcomePending+'점이 들어와요.':'';
    $('invitation-terms').textContent='친구가 내 링크로 가입하고 이메일을 확인하면, 친구는 웰컴 '+(data.inviteeReward??1)+'점, 나는 초대 1점을 받아요.';
    $('referral-status').textContent=mailEnabled?'':'이메일 확인 기능이 켜진 뒤부터 초대 점수가 쌓여요.';
    $('my-invitation').hidden=false;
  }catch{
    // The board and account settings stay usable while the referral API is unavailable.
  }
}
$('copy-referral').addEventListener('click',async ()=>{
  const link=$('referral-url');
  if(!link.value)return;
  try{
    await navigator.clipboard.writeText(link.value);
    $('referral-status').textContent='초대 링크를 복사했어요.';
  }catch{
    link.focus();
    link.select();
    $('referral-status').textContent='선택된 링크를 복사해 주세요.';
  }
});
bind($('nickname-form'),$('profile-status'),async data=>{
  await request('account/nickname',data);await session();$('profile-status').textContent='닉네임을 바꿨어요. 이제 새 닉네임으로 로그인하세요.';
});
bind($('email-form'),$('profile-status'),async data=>{
  await request('account/email',data);await showProfile();$('profile-status').textContent='확인 메일을 보냈어요. 링크를 열어야 이메일이 바뀌어요.';
});
bind($('password-form'),$('profile-status'),async data=>{
  await request('account/password',data);await session();
  $('form-status').textContent='비밀번호를 바꿨어요. 새 비밀번호로 다시 로그인해 주세요.';
});
if($('forgot-nickname-form'))bind($('forgot-nickname-form'),$('forgot-nickname-status'),async data=>{
  await request('account/nickname-request',data);
  $('forgot-nickname-status').textContent='확인한 이메일 주소라면 닉네임 안내 메일이 전송돼요.';
});
bind($('forgot-form'),$('forgot-status'),async data=>{
  await request('account/reset-request',data);$('forgot-status').textContent='확인된 복구 이메일이면 재설정 링크가 전송돼요.';
});
const emailLink=boardHash().match(/^#(email-verify|password-reset)=([a-f0-9]{64})$/);
if(emailLink){
  history.replaceState(null,'',location.pathname+location.search);
  $('account-link').hidden=false;
  const resetting=emailLink[1]==='password-reset', type=resetting?'reset':'verify';
  $('account-link-title').textContent=resetting?'비밀번호 재설정':'이메일 확인';
  const activeForm=$(resetting?'reset-form':'verification-form');
  activeForm.hidden=false;
  bind(activeForm,$('account-link-status'),async data=>{
    await request('account/'+type,{...data,token:emailLink[2]});
    activeForm.hidden=true;
    $('account-link-status').textContent=resetting?'비밀번호를 바꿨어요. 새 비밀번호로 로그인해 주세요.':'복구 이메일을 확인했어요.';
  });
}
session();
if(referral){
  request('referral-preview?ref='+encodeURIComponent(referral)).then(({points})=>{
    if(!referral||![1,10].includes(points))return;
    $('join-referral').textContent=(points===10?'DX STUDIO 대표 초대 링크예요. ':'회원 초대 링크예요. ')+'가입 후 이메일을 확인하면 웰컴 '+points+'점을 받아요.';
    $('join-referral').hidden=false;
  }).catch(()=>{});
}

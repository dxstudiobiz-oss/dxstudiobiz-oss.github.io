import {appIcon,catIcon} from './icons.mjs?v=instant-1';
import {memberIdentity} from './member-avatar.mjs?v=avatar-1';
import {postBumpControl} from './post-bump.mjs';
const api='/api/app-exchange/';
const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value)n.textContent=value;if(cls)n.className=cls;return n;};
const $=id=>document.getElementById(id);
const boardHash=()=>location.hash||document.documentElement.dataset.entryHash||'';
const entryPost=new URLSearchParams(location.search).get('post');
const testView=new URLSearchParams(location.search).get('view')==='tests';
const wantsCompose=new URLSearchParams(location.search).get('compose')==='1';
const postKey=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
let referral=new URLSearchParams(location.search).get('ref')||'';
if(!/^[a-f0-9]{64}$/.test(referral))referral='';
if(referral)try{localStorage.setItem('dx-ref',referral)}catch{}
if(location.hash==='#sign-up')location.replace('/account/?mode=signup&next=apps');
$('join-referral').hidden=true;
export function shouldOpenComposer(search,hash){
  return new URLSearchParams(search).get('compose')==='1'||['#sign-in','#sign-up','#write','#forgot-password','#forgot-nickname'].includes(hash);
}
function composerVisibility(){
  const signed=!!account;
  const authHash=['#sign-in','#sign-up','#forgot-password','#forgot-nickname'].includes(boardHash());
  const showEditor=!testView&&!entryPost&&(wantsCompose||boardHash()==='#write');
  $('write').hidden=!(showEditor||(!signed&&(authHash||(testView&&wantsCompose))));
  $('write-title').textContent=signed?'앱 올리기':testView?'모집 글을 올리려면 로그인하세요':
    entryPost?'참여하려면 로그인하세요':'로그인 또는 회원가입';
}
const date=new Intl.DateTimeFormat('ko-KR',{dateStyle:'medium',timeZone:'Asia/Seoul'});
let account=null, mailEnabled=false, savedApps=[], page=1, revision=0, filterKind='';
composerVisibility();
async function request(path,data) {
  const signal=AbortSignal.timeout(15000);
  let response;
  try{
    response=await fetch(api+path,data===undefined?{signal}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal});
  }catch(e){throw Error(e.name==='TimeoutError'?'응답이 늦어지고 있어요. 잠시 뒤 다시 시도해 주세요.':'연결이 끊겼어요. 인터넷 연결을 확인해 주세요.');}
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
const fixStoreText=v=>typeof v==='string'?v.replaceAll('com.dxstudio.ourstory','com.dxstudio.spotlightlife').replaceAll('id6799349036','id6826975241'):v;
function storeAnchor(type,url){
  url=fixStoreText(url);
  if(!url)return null;
  try{
    const u=new URL(url);
    if(u.protocol!=='https:'||u.port||u.username||u.password||
      (type==='ios'?(u.hostname!=='apps.apple.com'&&u.hostname!=='itunes.apple.com'):u.hostname!=='play.google.com'))return null;
    const a=el('a',type==='ios'?'App Store ↗':'Google Play ↗','button');
    a.href=u.href;a.target='_blank';a.rel='noopener noreferrer ugc';return a;
  }catch{return null;}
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
    const {score,comment,evidence}=result[k];
    const item=el('li'), head=el('div',null,'diagnosis-row'), stars=el('span',null,'diagnosis-stars');
    stars.setAttribute('role','img');stars.setAttribute('aria-label','5점 만점에 '+score+'점');
    const filled=el('span','★'.repeat(score),'diagnosis-filled'), empty=el('span','☆'.repeat(5-score),'diagnosis-empty');
    filled.setAttribute('aria-hidden','true');empty.setAttribute('aria-hidden','true');
    stars.append(filled,empty);
    head.append(el('strong',label),stars,el('span',score+'/5','diagnosis-score'));
    item.append(head,el('p',comment,'diagnosis-opinion'));
    if(typeof evidence==='string'&&evidence.trim()){
      const note=el('p',null,'diagnosis-evidence');
      note.append(el('strong','근거'),document.createTextNode(evidence.trim()));
      item.append(note);
    }
    list.append(item);
  }
  block.append(list);
  const material={screenshot:'AI가 스토어 소개와 스크린샷을 보고 쓴 참고 의견이에요.',listing:'AI가 스토어 소개를 보고 쓴 참고 의견이에요.',post:'AI가 게시글 소개를 보고 쓴 참고 의견이에요.'};
  block.append(el('p',material[basis]||material.post,'muted diagnosis-basis'));
  return block;
}
async function copyText(text){
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true;}}catch{}
  try{
    const area=document.createElement('textarea');
    area.value=text;area.setAttribute('readonly','');area.style.position='fixed';area.style.opacity='0';
    document.body.append(area);area.select();
    const ok=document.execCommand('copy');area.remove();return ok;
  }catch{return false;}
}
function card(p){
  p={...p,body:fixStoreText(p.body),ios:fixStoreText(p.ios),play:fixStoreText(p.play)||(p.title?.includes('썸데이')?'https://play.google.com/store/apps/details?id=com.dxstudio.spotlightlife':p.play)};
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
  const thread=el('div',null,'post-thread');
  const header=el('div',null,'thread-heading'), list=el('ol',null,'thread-list');
  const state=el('p',null,'muted thread-status'), message=el('p',null,'muted thread-status');
  const heading=el('h4','댓글','thread-title');
  state.setAttribute('role','status');message.setAttribute('role','status');
  const threadCount=el('span',String(publicReplies),'thread-count');
  header.append(heading,threadCount);
  list.setAttribute('aria-label','공개 댓글');
  const retry=el('button','댓글 다시 불러오기','thread-retry');retry.type='button';retry.hidden=true;
  thread.append(header,state,retry,list);
  retry.addEventListener('click',()=>loadComments(true));
  let commentForm=null;
  const already=el('p','이미 참여했어요.','muted thread-status');
  already.hidden=true;
  let loaded=false,loading=false,commentLoad=0;
  async function loadComments(refresh=false){
    if(!a.open||(!refresh&&(loaded||loading)))return;
    const rev=++commentLoad;
    loading=true;retry.hidden=true;state.textContent='댓글을 불러오는 중입니다.';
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
        if(Number.isInteger(c.rating)&&c.rating>=1&&c.rating<=5){
          const rating=el('span','게시판 평가 '+c.rating+'/5','thread-rating');
          meta.append(rating);
        }
        if(c.helpful)meta.append(el('span','도움됨','thread-helpful'));
        item.append(meta,el('p',c.body));
        if(c.canConfirm&&!c.helpful&&postKey.test(c.id||'')){
          const confirm=el('button','도움됨','thread-helpful-button');
          confirm.type='button';
          confirm.addEventListener('click',async()=>{
            confirm.disabled=true;message.textContent='';
            try{
              await request('comment-helpful',{id:c.id});
              const updated=await loadComments(true);
              message.textContent=updated?'도움됨으로 표시했어요.':'도움됨 표시는 저장됐어요. 댓글을 다시 불러오면 확인할 수 있어요.';
              window.dispatchEvent(new Event('exchange-ranking-change'));
            }catch(e){message.textContent=e.message;confirm.disabled=false;}
          });
          item.append(confirm);
        }
        return item;
      }));
      const foundOwn=!!account&&comments.some(c=>c.name===account.name);
      if(foundOwn&&commentForm){commentForm.hidden=true;already.hidden=false;}
      state.textContent=comments.length?'':'아직 댓글이 없어요. 첫 의견을 남겨 보세요.';
      loaded=true;return true;
    }catch(e){if(rev===commentLoad){loaded=false;state.textContent=e.message;retry.hidden=false;}}
    finally{if(rev===commentLoad)loading=false;}
  }
  a.addEventListener('toggle',()=>loadComments());
  if(account&&!p.mine){
    const f=el('form',null,'thread-form'), label=el('label','댓글 쓰기');
    commentForm=f;
    const input=el('textarea'), actions=el('div',null,'thread-actions'), button=el('button','댓글 등록','primary');
    const hint=el('span','10~500자 · 등록 즉시 공개','muted');
    input.name='body';input.rows=3;input.minLength=10;input.maxLength=500;input.required=true;
    input.placeholder='어떤 기능을 써봤는지, 개선점이 무엇인지 알려주세요.';
    const ratingLabel=el('label','게시판 앱 평가 (선택)'), ratings=el('select');
    ratings.name='rating';
    const noRating=el('option','별점 없이 댓글 쓰기');noRating.value='';
    ratings.append(noRating);
    for(let n=1;n<=5;n++){
      const option=el('option',n+'점 / 5점');option.value=String(n);ratings.append(option);
    }
    ratingLabel.append(ratings);
    button.type='submit';
    actions.append(hint,button);label.append(input);f.append(label,ratingLabel,actions);thread.append(f,already);
    bind(f,message,async data=>{
      const result=await request('comments',{body:data.body,post:p.id,...(data.rating?{rating:Number(data.rating)}:{})});
      if(result.status!=='live'){
        message.textContent='댓글은 저장됐지만 공개 여부를 확인할 수 없습니다.';
        return;
      }
      publicReplies++;
      count.textContent='댓글 '+publicReplies;threadCount.textContent=String(publicReplies);
      f.hidden=true;already.hidden=false;
      loaded=false;await loadComments(true);
      message.textContent='댓글이 공개됐어요.';
    });
  }else if(!account){
    const login=el('a','로그인하고 댓글 쓰기','thread-login');
    login.href='?post='+encodeURIComponent(p.id)+'#sign-in';thread.append(login);
  }
  thread.append(message);
  body.append(el('p',p.body,'post-intro'));
  if(stores.childElementCount)body.append(stores);
  const share=el('div',null,'stores post-share');
  const shareUrl=location.origin+'/app-exchange/?post='+encodeURIComponent(p.id);
  const copyButton=el('button','링크 복사');copyButton.type='button';
  const shareStatus=el('span',null,'muted post-share-status');shareStatus.setAttribute('role','status');
  copyButton.addEventListener('click',async()=>{
    shareStatus.textContent='';
    const ok=await copyText(shareUrl);
    shareStatus.textContent=ok?'링크를 복사했어요.':'링크를 복사하지 못했어요. 주소창의 링크를 복사해 주세요.';
  });
  const xShare=el('a','X 공유','button');
  xShare.href='https://x.com/intent/post?text='+encodeURIComponent((p.title||'')+' · AppConnect')+'&url='+encodeURIComponent(shareUrl);
  xShare.target='_blank';xShare.rel='noopener noreferrer';
  share.append(copyButton,xShare,shareStatus);
  body.append(share);
  if(Number.isFinite(p.likes)){
    const likeCount=el('span',null,'post-likes-count');
    const likeStatus=el('p',null,'muted post-like-status');
    likeStatus.setAttribute('role','status');
    const paintCount=likes=>{likeCount.textContent='좋아요 '+likes;};
    paintCount(p.likes);meta.append(likeCount);
    const actions=el('div',null,'stores post-reactions');
    if(!p.mine&&!account){
      const link=el('a','로그인하고 좋아요','button');link.href='?post='+encodeURIComponent(p.id)+'#sign-in';actions.append(link);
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
  else if(p.ai_pending){
    const pending=el('div',null,'diagnosis-wait');
    const info=el('p','공개 소개를 바탕으로 AI 진단을 준비 중이에요.','muted');
    info.setAttribute('role','status');
    const refresh=el('button','진단 상태 확인');refresh.type='button';
    refresh.addEventListener('click',async()=>{
      refresh.disabled=true;
      try{
        const {post}=await request('posts?id='+encodeURIComponent(p.id));
        const fresh=diagnosisPanel(post.ai_diagnosis,post.ai_basis);
        if(fresh)pending.replaceWith(fresh);
        else if(post.ai_failed){info.textContent='AI 진단을 완료하지 못했어요.';refresh.remove();}
        else info.textContent='아직 진단 결과가 나오지 않았어요.';
      }catch(e){info.textContent=e.message;}
      finally{refresh.disabled=false;}
    });
    pending.append(info,refresh);body.append(pending);
  }
  else if(p.ai_failed)body.append(el('p','AI 진단을 표시할 수 없습니다.','muted diagnosis-wait'));
  body.append(thread);
  if(p.mine){
    const owner=el('div',null,'stores post-owner-actions');
    const ownerStatus=el('span',null,'muted post-edit-status');
    ownerStatus.setAttribute('role','status');
    const edit=el('button','소개 수정'), again=el('button','AI 재진단');
    edit.type=again.type='button';
    owner.append(edit,again,ownerStatus);
    // Re-render the whole card from the server response so points, likes, the
    // diagnosis state and the edit controls all stay consistent.
    const applyResult=(result,fallback)=>{
      if(!result?.ok||!result.post)throw Error('수정 결과를 확인하지 못했어요. 게시판을 새로 고친 뒤 다시 확인해 주세요.');
      const next=card(result.post);
      const detail=next.querySelector('.post-detail');
      if(result.message){
        const notice=el('p',result.message,'muted post-edit-notice');
        notice.setAttribute('role','status');
        detail.prepend(notice);
      }
      a.replaceWith(next);
      next.open=true;
      next.querySelector('.post-row').focus({preventScroll:true});
      next.scrollIntoView({block:'nearest'});
      $('board-status').textContent=fallback;
    };
    edit.addEventListener('click',()=>{
      const form=el('form',null,'box post-edit-form');
      form.setAttribute('aria-label','내 앱 소개 수정');
      const titleLabel=el('label','앱 이름'), titleInput=el('input');
      titleInput.name='title';titleInput.required=true;titleInput.minLength=2;titleInput.maxLength=70;titleInput.value=p.title;
      titleLabel.append(titleInput);
      const bodyLabel=el('label','앱 소개와 부탁할 내용'), area=el('textarea');
      area.name='body';area.rows=5;area.required=true;area.minLength=10;area.maxLength=800;area.value=p.body;
      bodyLabel.append(area);
      const hint=el('p','저장하면 AI가 다시 진단해요.','muted');
      const actions=el('div',null,'stores post-edit-actions');
      const save=el('button','수정 저장','primary');save.type='submit';
      const cancel=el('button','취소');cancel.type='button';
      const status=el('p',null,'muted post-edit-status');status.setAttribute('role','status');
      actions.append(save,cancel);form.append(titleLabel,bodyLabel,hint,actions,status);
      owner.hidden=true;
      body.insertBefore(form,thread);
      titleInput.focus();
      cancel.addEventListener('click',()=>{form.remove();owner.hidden=false;edit.focus({preventScroll:true});});
      form.addEventListener('submit',async e=>{
        e.preventDefault();
        save.disabled=cancel.disabled=true;status.textContent='저장하는 중이에요.';
        try{
          const data=formData(form);
          applyResult(await request('post-edit',{id:p.id,title:data.title.trim(),body:data.body.trim()}),'내 앱 소개를 수정했어요.');
        }catch(err){status.textContent=err.message;save.disabled=cancel.disabled=false;}
      });
    });
    again.addEventListener('click',async()=>{
      edit.disabled=again.disabled=true;ownerStatus.textContent='AI 재진단을 요청하고 있어요.';
      try{
        applyResult(await request('post-diagnose',{id:p.id}),'AI 재진단을 요청했어요.');
      }catch(e){ownerStatus.textContent=e.message;edit.disabled=again.disabled=false;}
    });
    body.append(owner);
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
  $('board-retry').hidden=true;
  $('prev').disabled=$('next').disabled=true;
  $('posts').setAttribute('aria-busy','true');
  try{
    const result=await request('posts?page='+page+(filterKind?'&kind='+encodeURIComponent(filterKind):''));
    if(build!==revision)return;
    $('posts').replaceChildren(...result.posts.map(card));
    $('board-status').textContent=result.posts.length?'':'아직 공개된 앱이 없어요. 내 앱을 첫 글로 올려 보세요.';
    $('prev').hidden=page===1;$('next').hidden=!result.more;
    $('page-label').textContent=page>1||result.more?page+'쪽':'';

    openLinkedPost();
  }catch(e){if(build===revision){$('board-status').textContent=e.message;$('board-retry').hidden=false;}}
  finally{if(build===revision){$('posts').removeAttribute('aria-busy');$('prev').disabled=$('next').disabled=false;}}
}
$('board-retry').addEventListener('click',()=>load());
let testPage=1,testRev=0;
if(testView){
  $('test-board').hidden=false;
  $('apps-tab').removeAttribute('aria-current');
  $('tests-tab').setAttribute('aria-current','page');
  document.title='비공개 테스트 모집 | DX STUDIO';
  for(const e of [$('board'),document.querySelector('.hero'),$('app-exchange-spotlight'),document.querySelector('.quick-start')]){
    if(e)e.classList.add('hide-in-test-view');
  }
  $('test-board-title').textContent='비공개 테스트 모집';
}
function testLink(raw){
  try{
    const u=new URL(raw);
    if(u.origin!=='https://play.google.com'||u.username||u.password)return null;
    if(/^\/apps\/testing\/[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+\/?$/.test(u.pathname)
      ||(u.pathname==='/store/apps/details'&&/^[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+$/.test(u.searchParams.get('id')||'')))return u.href;
  }catch{}
  return null;
}
function testPostData(form){
  const title=form.title.trim(), body=form.body.trim(),url=testLink(form.url),goal=Number(form.goal);
  if(title.length<2||title.length>70||body.length<10||body.length>800)
    throw Error('앱 이름은 2~70자, 모집 안내는 10~800자로 입력해 주세요.');
  if(!url)throw Error('Google Play 테스트 링크를 확인해 주세요.');
  if(!Number.isInteger(goal)||goal<1||goal>500)throw Error('모집 목표는 1~500명을 입력해 주세요.');
  return {title,body,url,goal};
}
function testEditor(post){
  const form=$('test-publish').cloneNode(true);
  form.removeAttribute('id');
  form.className='test-edit-form box';
  form.setAttribute('aria-label','모집 글 수정');
  for(const key of ['title','body','url','goal'])form.elements[key].value=String(post[key]);
  const submit=form.querySelector('button[type=submit]'), actions=el('div',null,'test-edit-actions');
  const cancel=el('button','수정 취소'), status=el('p',null,'muted test-edit-status');
  submit.textContent='수정 저장';cancel.type='button';status.setAttribute('role','status');
  actions.append(submit,cancel);form.append(actions,status);
  return {form,cancel,status,submit};
}
function testApplicantRow(post, application, status, reload){
  const item=el('li',null,'test-applicant');
  const meta=el('div',null,'test-applicant-meta');
  meta.append(memberIdentity(application.name,application.avatar));
  if(Number.isFinite(application.created)){
    const stamp=el('time',date.format(application.created*1000));
    stamp.dateTime=new Date(application.created*1000).toISOString();meta.append(stamp);
  }
  meta.append(el('span',application.status==='approved'?'테스터 확인':'확인 대기',
    application.status==='approved'?'chip test-approved':'chip'));
  item.append(meta);
  if(application.body)item.append(el('p',application.body,'test-applicant-memo'));
  // Only the recruitment owner and the applicant herself ever receive this address.
  if(application.email){
    const line=el('p',null,'test-applicant-email');
    line.append(el('strong','Google 이메일'),document.createTextNode(application.email));
    item.append(line);
  }
  const actions=el('div',null,'test-applicant-actions');
  if(post.mine&&!post.closed&&application.status!=='approved'){
    const confirm=el('button','테스터 등록 확인','primary');confirm.type='button';
    confirm.addEventListener('click',async()=>{
      confirm.disabled=true;status.textContent='';
      try{
        const result=await request('test-approve',{id:application.id});
        await reload();
        status.textContent=result.points?'테스터로 확인했어요. 1점을 줬어요.':'테스터로 확인했어요.';
        window.dispatchEvent(new Event('exchange-ranking-change'));
      }catch(e){status.textContent=e.message;confirm.disabled=false;}
    });
    actions.append(confirm);
  }
  if(post.mine&&application.email){
    const copy=el('button','이메일 복사');copy.type='button';
    copy.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(application.email);status.textContent='이메일을 복사했어요.';}
      catch{status.textContent='복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.';}
    });
    actions.append(copy);
  }
  if(post.mine||application.mine){
    const remove=el('button',post.mine?'신청 삭제':'신청 취소','test-remove');remove.type='button';
    remove.addEventListener('click',async()=>{
      remove.disabled=true;status.textContent='';
      try{
        await request('test-application-delete',{id:application.id});
        await reload();
        status.textContent=post.mine?'신청을 삭제했어요.':'신청을 취소했어요.';
      }catch(e){status.textContent=e.message;remove.disabled=false;}
    });
    actions.append(remove);
  }
  if(actions.childElementCount)item.append(actions);
  return item;
}
function testTesterPanel(post){
  const box=el('section',null,'test-tester');
  box.setAttribute('aria-label','테스터 참여 신청');
  let applicants=Number(post.applicants)||0, approved=Number(post.approved)||0;
  const head=el('div',null,'test-tester-head'), count=el('span',null,'test-tester-count');
  const bar=el('div',null,'test-progress'), fill=el('span',null,'test-progress-fill');
  bar.append(fill);
  bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');
  bar.setAttribute('aria-valuemax',String(post.goal));
  const paint=()=>{
    count.textContent='신청 '+applicants+'명 · 확인 '+approved+'명 / 목표 '+post.goal+'명';
    bar.setAttribute('aria-valuenow',String(Math.min(approved,post.goal)));
    bar.setAttribute('aria-label','목표 '+post.goal+'명 가운데 '+approved+'명 확인');
    fill.style.width=Math.min(100,Math.round(approved/Math.max(1,post.goal)*100))+'%';
  };
  head.append(el('h4','테스터 참여 신청'),count);
  box.append(head,bar);
  paint();
  const status=el('p',null,'muted test-tester-status');status.setAttribute('role','status');
  const details=el('details',null,'test-list-details'), summary=el('summary');
  const list=el('ol',null,'test-applicant-list');
  list.setAttribute('aria-label','참여 신청 목록');
  const paintSummary=()=>summary.textContent='신청한 테스터 보기 ('+applicants+'명)';
  paintSummary();
  details.append(summary,list);
  let loaded=false,loading=false;
  const reload=refresh=>{
    loaded=false;
    return loadApplicants(!!refresh);
  };
  async function loadApplicants(refresh=false){
    if(!refresh&&(loaded||loading))return;
    loading=true;status.textContent='신청 목록을 불러오는 중이에요.';
    try{
      const result=await request('test-applications?post='+encodeURIComponent(post.id));
      applicants=Number(result.applicants)||result.applications.length;
      approved=Number(result.approved)||result.applications.filter(a=>a.status==='approved').length;
      paint();paintSummary();
      list.replaceChildren(...result.applications.map(a=>testApplicantRow(post,a,status,reload)));
      status.textContent=result.applications.length?'':'아직 참여 신청이 없어요. 첫 테스터로 이메일을 남겨 보세요.';
      loaded=true;
    }catch(e){status.textContent=e.message;loaded=false;}
    finally{loading=false;}
  }
  details.addEventListener('toggle',()=>{if(details.open)loadApplicants();});
  const form=()=>{
    const panel=el('form',null,'test-apply');
    const emailLabel=el('label','Google Play 계정 이메일'), email=el('input');
    email.type='email';email.name='email';email.maxLength=254;email.required=true;email.autocomplete='email';
    email.placeholder='tester@gmail.com';
    if(post.my_application_email)email.value=post.my_application_email;
    emailLabel.append(email);
    const memoLabel=el('label','참여 메모 (선택)'), memo=el('textarea');
    memo.name='body';memo.rows=2;memo.maxLength=300;memo.placeholder='어떤 기능을 써보고 싶은지 적어 주세요.';
    memoLabel.append(memo);
    const actions=el('div',null,'stores'), submit=el('button',post.my_application?'신청 내용 저장':'참여 신청','primary');
    submit.type='submit';actions.append(submit);
    panel.append(emailLabel,memoLabel,actions,
      el('p',post.my_application?'신청했어요. 이메일은 고쳐 저장할 수 있어요.':'이메일은 모집한 사람에게만 보여요.','muted test-privacy'));
    panel.addEventListener('submit',async e=>{
      e.preventDefault();
      submit.disabled=true;status.textContent='신청을 저장하고 있어요.';
      try{
        const result=await request('test-apply',{post:post.id,email:email.value.trim(),body:memo.value.trim()});
        post.my_application=result.status;post.my_application_email=email.value.trim().toLowerCase();
        submit.textContent='신청 내용 저장';
        await reload(true);
        status.textContent=result.status==='approved'
          ?'이미 확인된 테스터예요.'
          :'신청했어요. 모집한 사람이 확인하면 1점이 쌓여요.';
      }catch(err){status.textContent=err.message;}
      finally{submit.disabled=false;}
    });
    return panel;
  };
  if(post.mine)box.append(el('p','신청자 이메일은 나만 볼 수 있어요. Play Console에 추가한 뒤 ‘테스터 등록 확인’을 눌러 주세요.','muted test-privacy'));
  else if(!account){
    const login=el('a','로그인하고 참여 신청하기','button');
    login.href='?view=tests#sign-in';
    box.append(login,el('p','이메일 주소는 모집 글 주인에게만 보여요.','muted test-privacy'));
  }
  else if(post.closed)box.append(el('p','모집이 마감된 글이라 새 신청을 받지 않아요.','muted test-privacy'));
  else box.append(form());
  box.append(details,status);
  return box;
}
function testCheckinPanel(post){
  let total=Number(post.checkins)||0;
  if(!post.mine&&post.my_application!=='approved'&&!total)return null;
  const box=el('section',null,'test-checkins');
  box.setAttribute('aria-label','테스트 일일 체크인');
  const head=el('div',null,'test-tester-head'), tally=el('span',null,'test-tester-count');
  head.append(el('h4','테스트 일일 체크인'),tally);
  const status=el('p',null,'muted test-tester-status');status.setAttribute('role','status');
  box.append(head);
  const details=el('details',null,'test-list-details'), summary=el('summary');
  const list=el('ol',null,'test-checkin-list');
  list.setAttribute('aria-label','체크인 기록');
  const paint=()=>{tally.textContent='체크인 '+total+'개';summary.textContent='체크인 기록 보기 ('+total+'개)';};
  paint();
  details.append(summary,list);
  let loaded=false,loading=false;
  const reload=refresh=>{loaded=false;return loadCheckins(!!refresh);};
  const row=checkin=>{
    const item=el('li',null,'test-checkin'), meta=el('div',null,'test-checkin-meta');
    meta.append(memberIdentity(checkin.name,checkin.avatar));
    if(Number.isFinite(checkin.created)){
      const stamp=el('time',date.format(checkin.created*1000));
      stamp.dateTime=new Date(checkin.created*1000).toISOString();meta.append(stamp);
    }
    if(checkin.helpful)meta.append(el('span','성실 확인','chip test-approved'));
    item.append(meta,el('p',checkin.body));
    if(post.mine&&!post.closed&&!checkin.helpful){
      const actions=el('div',null,'test-checkin-actions'), confirm=el('button','성실 확인','primary');
      confirm.type='button';
      confirm.addEventListener('click',async()=>{
        confirm.disabled=true;status.textContent='';
        try{
          const result=await request('test-checkin-confirm',{id:checkin.id});
          await reload(true);
          status.textContent=result.points
            ?'성실 참여로 확인했어요. 테스터에게 그날 1점을 줬어요.'
            :'성실 확인으로 표시했어요. 오늘 이미 점수를 받은 테스터라 추가 점수는 없어요.';
          window.dispatchEvent(new Event('exchange-ranking-change'));
        }catch(e){status.textContent=e.message;confirm.disabled=false;}
      });
      actions.append(confirm);item.append(actions);
    }
    return item;
  };
  async function loadCheckins(refresh=false){
    if(!refresh&&(loaded||loading))return;
    loading=true;status.textContent='체크인을 불러오는 중이에요.';
    try{
      const result=await request('test-checkins?post='+encodeURIComponent(post.id));
      total=Number.isFinite(result.count)?result.count:result.checkins.length;paint();
      list.replaceChildren(...result.checkins.map(row));
      status.textContent=result.checkins.length?'':'아직 체크인이 없어요.';
      loaded=true;
    }catch(e){status.textContent=e.message;loaded=false;}
    finally{loading=false;}
  }
  details.addEventListener('toggle',()=>{if(details.open)loadCheckins();});
  if(post.my_application==='approved'&&!post.closed){
    const form=el('form',null,'test-checkin-form');
    const label=el('label','오늘의 테스트 체크인 (15자 이상)'), area=el('textarea');
    area.name='body';area.rows=3;area.minLength=15;area.maxLength=300;area.required=true;
    area.placeholder='오늘 써 본 화면, 발견한 버그, 달라졌으면 하는 점을 적어 주세요.';
    label.append(area);
    const actions=el('div',null,'stores'), submit=el('button','오늘 체크인 남기기','primary');
    submit.type='submit';actions.append(submit);
    form.append(label,actions,
      el('p','하루 한 번, 등록일부터 14일 동안 점수가 쌓여요.','muted test-privacy'));
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      submit.disabled=true;status.textContent='체크인을 저장하고 있어요.';
      try{
        await request('test-checkin',{post:post.id,body:area.value.trim()});
        area.value='';
        await reload(true);
        status.textContent='오늘 체크인을 남겼어요. 모집한 사람이 ‘성실 확인’을 누르면 1점이 쌓여요.';
      }catch(err){status.textContent=err.message;}
      finally{submit.disabled=false;}
    });
    box.append(form);
  }else if(post.mine&&!post.closed){
    box.append(el('p','체크인을 읽고 ‘성실 확인’을 누르면 그 테스터에게 1점이 쌓여요.','muted test-privacy'));
  }
  box.append(details,status);
  return box;
}
function testCard(post){
  const card=el('li',null,'card test-card'), meta=el('div',null,'meta');
  card.id='test-'+post.id;
  const closed=!!post.closed;
  if(closed)card.classList.add('is-closed');
  meta.append(el('span',closed?'모집 종료':'모집 중',closed?'chip test-closed':'chip test-open'));
  meta.append(el('span','목표 '+post.goal+'명'),el('span',post.name));
  if(Number.isFinite(post.created)){
    const time=el('time',date.format(post.created*1000));
    time.dateTime=new Date(post.created*1000).toISOString();meta.append(time);
  }
  card.append(el('h3',post.title),meta,el('p',post.body));
  const url=testLink(post.url), actions=el('div',null,'stores test-actions');
  if(url&&!closed){
    const link=el('a',new URL(url).pathname.startsWith('/apps/testing/')?'Google Play 테스트 참여 ↗':'Google Play 앱 보기 ↗','button');
    link.href=url;link.target='_blank';link.rel='noopener noreferrer ugc';actions.append(link);
  }
  if(actions.childElementCount)card.append(actions);
  if(post.mine){
    const controls=el('div',null,'stores test-actions test-owner-actions');
    const button=el('button',closed?'모집 다시 열기':'모집 마감');
    const edit=el('button','수정'), remove=el('button','삭제','test-delete');
    const status=el('p',null,'muted test-edit-status');
    status.setAttribute('role','status');
    for(const control of [button,edit,remove])control.type='button';
    button.addEventListener('click',async()=>{
      button.disabled=edit.disabled=remove.disabled=true;status.textContent='';
      try{
        await request('test-close',{id:post.id,closed:!closed});
        const updated=testCard({...post,closed:!closed});
        card.replaceWith(updated);
        updated.querySelector('.test-owner-actions button').focus({preventScroll:true});
        $('test-write-status').textContent=closed?'모집을 다시 열었어요.':'모집을 마감했어요.';
      }catch(e){status.textContent=e.message;button.disabled=edit.disabled=remove.disabled=false;}
    });
    edit.addEventListener('click',()=>{
      const {form,cancel,status:editStatus,submit}=testEditor(post);
      controls.hidden=true;status.textContent='';card.append(form);
      form.elements.title.focus();
      cancel.addEventListener('click',()=>{
        form.remove();controls.hidden=false;edit.focus({preventScroll:true});
      });
      form.addEventListener('submit',async e=>{
        e.preventDefault();submit.disabled=cancel.disabled=true;editStatus.textContent='';
        try{
          const updated=testPostData(formData(form));
          await request('test-edit',{id:post.id,...updated});
          const next=testCard({...post,...updated});
          card.replaceWith(next);
          next.querySelector('.test-edit-trigger').focus({preventScroll:true});
          $('test-write-status').textContent='모집 글을 수정했어요.';
        }catch(e){editStatus.textContent=e.message;}
        finally{submit.disabled=cancel.disabled=false;}
      });
    });
    edit.classList.add('test-edit-trigger');
    remove.addEventListener('click',()=>{
      const confirm=el('div',null,'box test-delete-confirm');
      const prompt=el('p','이 모집 글을 삭제할까요? 삭제하면 공개 목록에서 사라지고 복구할 수 없어요.');
      const choices=el('div',null,'test-edit-actions'), cancel=el('button','삭제 취소');
      const yes=el('button','모집 글 삭제','test-delete');
      const failure=el('p',null,'muted test-edit-status');
      failure.setAttribute('role','status');
      confirm.setAttribute('role','group');confirm.setAttribute('aria-label','모집 글 삭제 확인');
      cancel.type=yes.type='button';choices.append(cancel,yes);confirm.append(prompt,choices,failure);
      controls.hidden=true;status.textContent='';card.append(confirm);cancel.focus();
      cancel.addEventListener('click',()=>{confirm.remove();controls.hidden=false;remove.focus({preventScroll:true});});
      yes.addEventListener('click',async()=>{
        yes.disabled=cancel.disabled=true;failure.textContent='';
        try{
          await request('test-delete',{id:post.id});
          const sibling=card.nextElementSibling||card.previousElementSibling;
          card.remove();
          if(!sibling&&testPage>1)testPage--;
          await loadTests();
          const focus=sibling&&$(sibling.id)?.querySelector('button,a');
          (focus||$('test-composer').querySelector('summary')).focus({preventScroll:true});
          $('test-write-status').textContent='모집 글을 삭제했어요.';
        }catch(e){failure.textContent=e.message;yes.disabled=cancel.disabled=false;}
      });
    });
    controls.append(button,edit,remove,status);card.append(controls);
  }
  card.append(testTesterPanel(post));
  const checkins=testCheckinPanel(post);
  if(checkins)card.append(checkins);
  return card;
}
async function loadTests(){
  const rev=++testRev;
  $('test-composer').hidden=!account;
  $('test-login').hidden=!!account;
  $('test-footer-write').hidden=!account;
  $('test-footer-login').hidden=!!account;
  $('test-footer-note').textContent=account
    ?'신청한 테스터의 이메일을 Play Console에 추가하면 돼요.'
    :'로그인하면 누구나 모집 글을 올릴 수 있어요.';
  $('test-retry').hidden=true;
  $('test-prev').disabled=$('test-next').disabled=true;
  $('test-posts').setAttribute('aria-busy','true');
  $('test-status').textContent='모집 글을 불러오는 중이에요.';
  try{
    const result=await request('tests?page='+testPage);
    if(rev!==testRev)return;
    $('test-posts').replaceChildren(...result.posts.map(testCard));
    $('test-status').textContent=result.posts.length?'':'아직 테스트 모집 글이 없어요.';
    $('test-prev').hidden=testPage===1;$('test-next').hidden=!result.more;
    $('test-page').textContent=testPage>1||result.more?testPage+'쪽':'';return true;
  }catch(e){if(rev===testRev){
    $('test-status').textContent=e.message;
    $('test-retry').hidden=false;
  }}
  finally{if(rev===testRev){$('test-posts').removeAttribute('aria-busy');$('test-prev').disabled=$('test-next').disabled=false;}}
}
$('test-retry').addEventListener('click',()=>loadTests());
$('test-footer-write').addEventListener('click',()=>{
  const composer=$('test-composer');
  composer.hidden=false;
  composer.open=true;
  composer.scrollIntoView({block:'start'});
  const title=composer.querySelector('input[name=title]');
  if(title)title.focus({preventScroll:true});
  $('test-write-status').textContent='모집 글 내용을 적어 주세요.';
});
$('test-prev').addEventListener('click',()=>{if(testPage>1){testPage--;loadTests();}});
$('test-next').addEventListener('click',()=>{testPage++;loadTests();});
bind($('test-publish'),$('test-write-status'),async form=>{
  const result=await request('tests',testPostData(form));
  testPage=1;const refreshed=await loadTests();
  $('test-write-status').textContent=result.duplicate?(result.closed?'이미 마감한 글이 있어요. 목록에서 모집을 다시 열 수 있어요.':'같은 링크의 모집 글이 이미 있어요.'):refreshed?'모집 글을 등록했어요.':'모집 글은 등록됐어요. 목록을 다시 불러오면 확인할 수 있어요.';
  $('test-composer').open=false;
});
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
      if(u.protocol!=='https:'||u.port||u.username||u.password||
        (host==='apps.apple.com'?(u.hostname!=='apps.apple.com'&&u.hostname!=='itunes.apple.com'):u.hostname!==host))
        return {name,error:'이 스토어의 공식 앱 링크를 넣어 주세요.'};
      // Store metadata and icon problems are warnings only: the post can still go
      // live and the card falls back to its first-letter avatar.
      let item=null;
      try{item=await request('catalog?url='+encodeURIComponent(url));}catch{}
      const title=typeof item?.title==='string'?item.title.trim():'';
      const source=item&&appIcon(item.icon);
      let chosen=null;
      if(source){
        const loaded=await canShowIcon(source);
        const backup=catIcon(url,url);
        chosen=loaded?source:backup&&await canShowIcon(backup)?backup:null;
      }
      if(!title&&!chosen)return {name,warning:'앱 정보를 불러오지 못했어요. 앱 이름을 직접 적어 주세요.'};
      if(!chosen)return {name,title,warning:'아이콘을 표시하지 못했어요. 첫 글자 아이콘으로 보여요.'};
      return {name,title,icon:appIcon(chosen)};
    }catch(e){return {name,error:e.message==='Invalid URL'?'올바른 스토어 링크를 입력해 주세요.':e.message};}
  }));
  if(revision!==lookupVersion||signature!==URLset())return;
  checkButton.disabled=false;
  catalogBox.replaceChildren();
  for(const r of result){
    const row=el('div',null,'app-exchange-card-heading');
    if(r.icon)row.append(r.icon);
    const state=r.error||r.warning||'확인 완료';
    row.append(el('p',r.name+' · '+(r.title?r.title+' · ':'')+state));
    catalogBox.append(row);
  }
  if(result.some(r=>r.error))return;
  const named=result.find(r=>r.name==='App Store'&&r.title)||result.find(r=>r.title);
  if(named&&!fields.title.value.trim())fields.title.value=named.title;
  checkedLinks=signature;
  publishButton.disabled=false;
}
checkButton.addEventListener('click',checkLinks);
const bodyField=fields.body, bodyCount=$('publish-body-count'), guideExample=$('use-guide-example');
const exampleIntroduction='아이 숙제를 부모가 한눈에 확인하는 앱이에요. 첫 화면의 ‘시작하기’ 버튼을 누르면 숙제 확인이 바로 시작돼요. 30초면 오늘 할 일이 정리돼요.';
function paintBodyCount(){bodyCount.textContent=bodyField.value.length+'/800자';}
bodyField.addEventListener('input',paintBodyCount);
$('publish').addEventListener('reset',()=>requestAnimationFrame(paintBodyCount));
paintBodyCount();
guideExample.addEventListener('click',()=>{
  const rest=bodyField.value.trim();
  bodyField.value=(rest?rest+'\n\n'+exampleIntroduction:exampleIntroduction).slice(0,800);
  paintBodyCount();
  bodyField.focus();
  $('form-status').textContent='예시 문구를 넣었어요. 내 앱에 맞게 고쳐 주세요.';
});
for(const f of [fields.ios,fields.play]) f.addEventListener('input',invalidateCheck);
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
    let synced;try{synced=await window.DXAuth.bridge()}catch(e){$('account-status').textContent=e.message;throw e}
    if(synced&&synced.step!=='ready'){location.replace('/account/?next=apps');return}
    const result=await request('me');
    ({account,mailEnabled}=result);
    mailEnabled=!!mailEnabled;
    $('auth').hidden=!!account;
    if(!account){
      $('publish-receipt').hidden=true;
      $('publish-receipt-app').textContent='';
    }
    $('publish').hidden=testView||!!entryPost||!account||!$('publish-receipt').hidden;
    $('logout').hidden=!account;
    $('nav-join').hidden=$('nav-login').hidden=!!account;
    $('nav-account').hidden=!account;
    composerVisibility();
    setMailUI();
    openAuth();
    $('account-status').textContent=account?account.name+' 님으로 로그인했어요.':'';
  }catch(e){$('account-status').textContent=e.message;}
  await Promise.all([
    !testView?load():loadTests(),
    !testView&&!entryPost&&wantsCompose?myApps():null,
    !testView?showEntryPost():null
  ]);
  if(testView&&account&&wantsCompose)$('test-composer').open=true;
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
  const id=boardHash()==='#sign-up'?'sign-up':boardHash()==='#forgot-password'?'forgot-password':boardHash()==='#forgot-nickname'?'forgot-nickname':boardHash()==='#sign-in'||new URLSearchParams(location.search).get('compose')==='1'?'sign-in':null;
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
  if(testView&&wantsCompose)$('test-composer').querySelector('summary').focus();
  else if(entryPost&&postKey.test(entryPost))$('linked-post').querySelector('.post-row')?.focus();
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
    await window.DXAuth.signOut();
    invalidateCheck();
    $('publish').reset();
    await session();
  }catch(e){$('form-status').textContent=e.message;}
}
$('logout').addEventListener('click',logout);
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

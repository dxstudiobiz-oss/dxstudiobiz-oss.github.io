import {appIcon,catIcon} from './icons.mjs?v=instant-1';
import {memberIdentity} from './member-avatar.mjs?v=avatar-1';
const area=document.getElementById('app-exchange-spotlight'),track=document.getElementById('exchange-track');
function text(tag,value,cls){
  const item=document.createElement(tag);
  item.textContent=value;
  if(cls)item.className=cls;
  return item;
}
function boardPostUrl(id,inBoard=false){
  if(typeof id!=='string'||! /^(?:[a-f0-9]{8}-)(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id))return '';
  return inBoard?'#app-'+id:'/app-exchange/?post='+id;
}
function renderRankList(entries,month){
  const period=area.querySelector('#exchange-rank-period');
  period.textContent=Number(month.slice(5))+'월 · TOP 3';
  for(const [i, entry] of entries.entries()){
    const item=text('li','','rank-list-item');
    const href=boardPostUrl(entry.id,true);
    const row=text(href?'a':'div','','rank-list-row');
    if(href)row.href=href;
    const number=text('span',String(i+1),'rank-list-number');
    number.setAttribute('aria-label',(i+1)+'위');
    const iconBox=text('span','','rank-list-icon');
    iconBox.setAttribute('aria-hidden','true');
    iconBox.append(text('span',Array.from(entry.title||'앱')[0]));
    const icon=appIcon(entry.icon||catIcon(entry.ios,entry.play),28);
    if(icon)iconBox.append(icon);
    const score=totalLabel(entry.score,'rank-list-score');
    const label=text('span','','rank-list-label');
    label.append(text('span',entry.title,'rank-list-title'));
    const breakdown=rankingBreakdown(entry);
    if(breakdown)label.append(breakdown);
    row.append(number,iconBox,label,score);
    item.append(row);track.append(item);
  }
  if(!entries.length)track.append(text('li','아직 이번 달 순위가 없습니다. 활동 점수나 앱 좋아요가 쌓이면 여기에 표시됩니다.','rank-list-empty'));
}
function localText(ko,en){
  const e=text('span',ko);
  e.dataset.ko=ko;e.dataset.en=en;
  e.textContent=document.documentElement.dataset.lang==='en'?en:ko;
  return e;
}
// Use the earned field, not member_score (which includes owner launch credit).
export function rankingComponents(entry){
  const {member_earned:earned,likes,member_launch_bonus:memberBonus,app_launch_bonus:appBonus}=entry;
  if(![earned,likes,memberBonus,appBonus].every(Number.isFinite))return null;
  const invite=Number.isFinite(entry.invite_score)?entry.invite_score:0;
  return {earned,likes,invite,bonus:memberBonus+appBonus};
}
function totalLabel(score,cls){
  const label=Number.isFinite(score)?localText('총 '+score+'점','Total '+score+' pts'):text('span','');
  label.className=cls;
  return label;
}
function rankingBreakdown(entry){
  const values=rankingComponents(entry);
  if(!values)return null;
  const box=text('span','','exchange-breakdown');
  const actual=localText('실제 활동 '+values.earned+' · 좋아요 '+values.likes,'Activity '+values.earned+' · Likes '+values.likes);
  actual.className='exchange-earned';
  const bonus=localText('오픈 보너스 +'+values.bonus,'Launch bonus +'+values.bonus);
  bonus.className='exchange-launch-bonus';
  bonus.dataset.positive=String(values.bonus>0);
  const invite=localText('초대·웰컴 '+values.invite,'Invite & welcome '+values.invite);
  invite.className='exchange-earned';
  box.append(actual,invite,bonus);
  return box;
}
async function getJSON(resource,fetcher=fetch){
  const r=await fetcher('/api/app-exchange/'+resource,{signal:AbortSignal.timeout(4500)});
  if(!r.ok)return null;
  return r.json();
}
export function recentData(posts){
  return (Array.isArray(posts)?posts:[]).filter(p=>p&&typeof p.title==='string'
    &&typeof p.id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(p.id))
    .slice(0,3).map(p=>({id:p.id,title:p.title,body:typeof p.body==='string'?p.body:'',kind:p.kind,icon:p.icon,ios:p.ios,play:p.play,name:typeof p.name==='string'?p.name:'',avatar:p.avatar}));
}
async function showRecent(){
  const block=document.getElementById('exchange-home-board'), list=document.getElementById('exchange-recent');
  if(!block||!list)return false;
  try {
    const result=await getJSON('posts?page=1');
    if(!Array.isArray(result?.posts))return false;
    for(const p of recentData(result.posts)){
      const row=text('li','','exchange-recent-card'), link=text('a',''), body=text('div','');
      link.href=boardPostUrl(p.id);
      body.append(text('strong',p.title),text('p',p.body));
      if(p.name)body.append(memberIdentity(p.name,p.avatar));
      const item=text('div','','app-exchange-card-heading'),icon=appIcon(p.icon||catIcon(p.ios,p.play),45);
      if(icon)item.append(icon);
      item.append(body);
      const chip=p.kind==='review'?localText('자율 스토어 후기 (무보상)','Optional store review (no reward)'):localText('사용 피드백','Feedback wanted');
      chip.className='exchange-kind';link.append(item,chip);row.append(link);list.append(row);
    }
    if(!list.children.length) {
      const empty=text('li','','exchange-empty');
      empty.append(localText('첫 품앗이 글을 올려보세요.','Be the first to post.'));
      list.append(empty);
    }
    block.hidden=false;
    return true;
  } catch { return false; }
}
let rankingRevision=0;
async function showRanking(){
  const revision=++rankingRevision;
  try{
    const result=await getJSON('ranking');
    if(!result || !/^\d{4}-\d{2}$/.test(result.month)||!Array.isArray(result.entries))return false;
    if(revision!==rankingRevision)return false;
    const entries=result.entries.slice(0,3);
    track.replaceChildren();
    if(area.hasAttribute('data-rank-list')){
      renderRankList(entries,result.month);
      return true;
    }
    entries.slice(0,3).forEach((entry,i)=>{
      const rank=i+1;
      const href=boardPostUrl(entry.id);
      const card=text(href?'a':'article','','exchange-card');card.dataset.rank=String(rank);
      if(href)card.href=href;
      const top=text('div','','exchange-card-top');
      const badge=localText(rank+'위','#'+rank);badge.className='exchange-rank';top.append(badge);
      if(Number.isFinite(entry.score)){
        top.append(totalLabel(entry.score,'exchange-score'));
      }
      card.append(top);
      const heading=text('div','','exchange-card-heading'),icon=appIcon(entry.icon||catIcon(entry.ios,entry.play),56),info=text('div','');
      if(icon)heading.append(icon);
      else {
        const fallback=text('span',Array.from(entry.title?.trim()||'?')[0],'app-exchange-initial');
        fallback.setAttribute('aria-hidden','true');heading.append(fallback);
      }
      info.append(text('h3',entry.title),text('p',entry.name,'exchange-owner'));
      heading.append(info);card.append(heading);
      const links=text('div','','exchange-card-stores');
      if(href)links.append(localText('게시글 보기 →','View post →'));
      const breakdown=rankingBreakdown(entry);
      if(breakdown)card.append(breakdown);
      card.append(links);track.append(card);
    });
    if(!track.children.length){
      const empty=text('p','','exchange-empty');
      empty.append(localText('아직 이번 달 앱 순위가 없어요.','No apps have ranked this month yet.'));
      track.append(empty);
    } else configureAdvance(Array.from(track.children));
    return true;
  }catch{return false;}
}
export function carouselIndex(current,step,count){
  if(count<1)return 0;
  return ((current+step)%count+count)%count;
}
export function scrollOffset(offset,first,max){return Math.max(0,Math.min(max,offset-first));}
function configureAdvance(cards){
  const controls=area.querySelector('.exchange-controls');
  const prev=document.getElementById('exchange-prev'),next=document.getElementById('exchange-next');
  const pause=document.getElementById('exchange-pause');
  let current=0, manualPause=false, hovered=false, tabFocused=false, visible=false;
  let scrollGuard=0, indicator, interval;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const movement=()=>Math.max(0,track.scrollWidth-track.clientWidth);
  const cardOffset=card=>scrollOffset(card.offsetLeft,cards[0].offsetLeft,movement());
  function highlight(index){
    current=index;
    cards.forEach((card,i)=>card.classList.toggle('is-current',i===current));
  }
  function go(index,{immediate=false,scroll=true}={}){
    highlight(index);
    if(scroll&&movement()>2){
      scrollGuard=Date.now()+550;
      track.scrollTo({left:cardOffset(cards[current]),behavior:immediate||reduced.matches?'instant':'smooth'});
    }
  }
  highlight(0);
  if(cards.length<2||!controls||!prev||!next||!pause)return;
  controls.hidden=false;
  function toggleControls(){
    const overflow=movement()>2;
    prev.hidden=next.hidden=!overflow;
    pause.hidden=reduced.matches;
    controls.hidden=!overflow&&reduced.matches;
  }
  function pauseLabel(){
    const ko=manualPause?'자동 넘김 켜기':'일시정지', en=manualPause?'Play':'Pause';
    pause.dataset.ko=ko;pause.dataset.en=en;
    pause.textContent=document.documentElement.dataset.lang==='en'?en:ko;
    pause.setAttribute('aria-pressed',String(manualPause));
  }
  function restart(){
    clearInterval(interval);
    if(!visible||manualPause||hovered||tabFocused||reduced.matches||document.hidden)return;
    interval=setInterval(()=>{
      const nextIndex=carouselIndex(current,1,cards.length);
      go(nextIndex,{immediate:nextIndex===0});
    },4800);
  }
  function manualStep(delta){
    go(carouselIndex(current,delta,cards.length));restart();
  }
  prev.addEventListener('click',()=>manualStep(-1));next.addEventListener('click',()=>manualStep(1));
  pause.addEventListener('click',()=>{manualPause=!manualPause;pauseLabel();restart();});
  track.addEventListener('keydown',e=>{
    if(e.target!==track||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    if(movement()<=2)return;
    e.preventDefault();manualStep(e.key==='ArrowRight'?1:-1);
  });
  track.addEventListener('scroll',()=>{
    if(Date.now()<scrollGuard)return;
    clearTimeout(indicator);
    indicator=setTimeout(()=>{
      let best=current,gap=Math.abs(cardOffset(cards[current])-track.scrollLeft);
      cards.forEach((card,i)=>{
        const distance=Math.abs(cardOffset(card)-track.scrollLeft);
        if(distance+1<gap){best=i;gap=distance;}
      });
      highlight(best);restart();
    },90);
  },{passive:true});
  area.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;restart();}});
  area.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovered=false;restart();}});
  area.addEventListener('focusin',()=>{tabFocused=true;restart();});
  area.addEventListener('focusout',e=>{tabFocused=area.contains(e.relatedTarget);restart();});
  new ResizeObserver(()=>{toggleControls();go(current,{immediate:true});}).observe(track);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart();},{threshold:.35}).observe(track);
  document.addEventListener('visibilitychange',restart);
  reduced.addEventListener('change',()=>{toggleControls();restart();});
  toggleControls();pauseLabel();
}
async function render(){
  if(!area||!track||(area.hasAttribute('data-rank-list')&&new URLSearchParams(location.search).get('view')==='tests'))return;
  const [ranking, recent]=await Promise.all([showRanking(),showRecent()]);
  if(!ranking&&!recent)return;
  area.hidden=false;
  document.querySelectorAll('[data-exchange-nav]').forEach(a=>{a.hidden=false;});
  if(!area.hasAttribute('data-rank-list')&&location.hash==='#app-exchange-spotlight')area.scrollIntoView();
}
render();
if(area?.hasAttribute('data-rank-list'))window.addEventListener('exchange-ranking-change',showRanking);

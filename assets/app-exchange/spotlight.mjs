import {appIcon,catIcon} from './icons.mjs?v=instant-1';
import {memberIdentity} from './member-avatar.mjs?v=avatar-1';
const area=document.getElementById('app-exchange-spotlight'),track=document.getElementById('exchange-track');
function text(tag,value,cls){
  const item=document.createElement(tag);
  item.textContent=value;
  if(cls)item.className=cls;
  return item;
}
function safeStore(entry){
  for(const [key,host] of [['play','play.google.com'],['ios','apps.apple.com']]){
    if(!entry[key])continue;
    try{
      const url=new URL(entry[key]);
      if(url.protocol==='https:'&&url.hostname===host)return url.href;
    }catch{}
  }
  return '';
}
function renderRankList(entries,example,month){
  const heading=area.querySelector('#spotlight-title');
  const period=area.querySelector('#exchange-rank-period');
  const note=area.querySelector('.exchange-sub');
  if(example){
    heading.textContent='오픈 예시 순위';
    note.textContent='오픈 기념 예시입니다. 실제 활동 점수에는 반영되지 않습니다.';
    track.setAttribute('aria-label','오픈 예시 앱 순위');
  }
  period.textContent=Number(month.slice(5))+'월 · TOP 3';
  for(const [i, entry] of entries.entries()){
    const item=text('li','','rank-list-item');
    const href=example?'#app-'+entry.id:safeStore(entry);
    const row=text(href?'a':'div','','rank-list-row');
    if(href)row.href=href;
    if(href&&!example){row.target='_blank';row.rel='noopener noreferrer ugc';}
    const number=text('span',String(i+1),'rank-list-number');
    number.setAttribute('aria-label',(i+1)+'위');
    const iconBox=text('span','','rank-list-icon');
    iconBox.setAttribute('aria-hidden','true');
    iconBox.append(text('span',Array.from(entry.title||'앱')[0]));
    const icon=appIcon(entry.icon||catIcon(entry.ios,entry.play),28);
    if(icon)iconBox.append(icon);
    const score=text('span',Number.isFinite(entry.score)?entry.score+'점':'','rank-list-score');
    if(example)score.setAttribute('aria-label','예시 '+score.textContent);
    row.append(number,iconBox,text('span',entry.title,'rank-list-title'),score);
    item.append(row);track.append(item);
  }
  if(!entries.length)track.append(text('li','아직 집계된 활동 점수가 없습니다.','rank-list-empty'));
}
function localText(ko,en){
  const e=text('span',ko);
  e.dataset.ko=ko;e.dataset.en=en;
  e.textContent=document.documentElement.dataset.lang==='en'?en:ko;
  return e;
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
      link.href='/app-exchange/#app-'+p.id;
      body.append(text('strong',p.title),text('p',p.body));
      if(p.name)body.append(memberIdentity(p.name,p.avatar));
      const item=text('div','','app-exchange-card-heading'),icon=appIcon(p.icon||catIcon(p.ios,p.play),45);
      if(icon)item.append(icon);
      item.append(body);
      const chip=p.kind==='review'?localText('후기·별점 요청','Store review request'):localText('사용 피드백','Feedback wanted');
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
const launchPicks=[
  {id:'fe03b213-2709-49e3-beaa-070f663beecd',icon:'/assets/cattower_ios.jpg',score:12},
  {id:'abcf23d0-080b-490a-961d-b052729b439a',icon:'/assets/ssumday_ios.jpg',score:11},
  {id:'c9e7a888-2201-4ba1-98f9-174d984ed0ec',icon:'/assets/secondlife.png',score:10}
];
export function rankingCards(actual,posts,preview=false){
  if(Array.isArray(actual)&&actual.length)return {entries:actual.slice(0,3),example:false};
  if(!preview||!Array.isArray(posts))return {entries:[],example:false};
  const byId=new Map(posts.map(p=>[p.id,p]));
  const entries=launchPicks.flatMap(x=>byId.has(x.id)?[{...byId.get(x.id),icon:x.icon,score:x.score}]:[]);
  return {entries,example:entries.length>0};
}
async function showRanking(){
  try{
    const result=await getJSON('ranking');
    if(!result || !/^\d{4}-\d{2}$/.test(result.month)||!Array.isArray(result.entries))return false;
    const preview=area.hasAttribute('data-launch-preview');
    const feed=preview&&!result.entries.length ? await getJSON('posts?page=1') : null;
    const {entries,example}=rankingCards(result.entries,feed?.posts,preview);
    if(area.hasAttribute('data-rank-list')){
      renderRankList(entries,example,result.month);
      return true;
    }
    if(example){
      area.classList.add('has-example-ranking');
      area.querySelector('#spotlight-title').textContent='오픈 예시 순위';
      area.querySelector('.exchange-tag').textContent='DX STUDIO · 오픈 기념';
      area.querySelector('.exchange-sub').textContent='DX STUDIO 앱을 소개하는 예시예요. 실제 활동왕 점수에는 반영되지 않아요.';
      track.setAttribute('aria-label','오픈 예시 순위 앱 세 개');
    }
    entries.slice(0,3).forEach((entry,i)=>{
      const rank=i+1;
      const card=text('article','','exchange-card');card.dataset.rank=String(rank);
      const top=text('div','','exchange-card-top');
      const badge=localText(rank+'위','#'+rank);badge.className='exchange-rank';top.append(badge);
      if(Number.isFinite(entry.score)){
        const score=localText((example?'예시 ':'')+entry.score+'점',(example?'Sample ':'')+entry.score+' pts');score.className='exchange-score';top.append(score);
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
      for(const [key,host,label] of [['play','play.google.com','Google Play'],['ios','apps.apple.com','App Store']]){
        if(!entry[key])continue;
        try {
          const u=new URL(entry[key]);
          if(u.protocol!=='https:'||u.hostname!==host)continue;
          const a=text('a',label);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer ugc';links.append(a);
        }catch{}
      }
      if(example){
        const boardLink=text('a','게시글 보기');
        boardLink.href='#app-'+entry.id;
        links.append(boardLink);
      }
      card.append(links);track.append(card);
    });
    if(!track.children.length){
      const empty=text('p','','exchange-empty');
      empty.append(localText('이번 달 활동왕을 기다리고 있어요.','This month’s standouts are on their way.'));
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
  if(!area||!track)return;
  const [ranking, recent]=await Promise.all([showRanking(),showRecent()]);
  if(!ranking&&!recent)return;
  area.hidden=false;
  document.querySelectorAll('[data-exchange-nav]').forEach(a=>{a.hidden=false;});
  if(!area.hasAttribute('data-launch-preview')&&location.hash==='#app-exchange-spotlight')area.scrollIntoView();
}
render();

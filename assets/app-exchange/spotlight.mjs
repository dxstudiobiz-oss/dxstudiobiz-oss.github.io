import {appIcon} from './icons.mjs';
const area=document.getElementById('app-exchange-spotlight'),track=document.getElementById('exchange-track');
function text(tag,value,cls){
  const item=document.createElement(tag);
  item.textContent=value;
  if(cls)item.className=cls;
  return item;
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
    .slice(0,3).map(p=>({id:p.id,title:p.title,body:typeof p.body==='string'?p.body:'',kind:p.kind,icon:p.icon}));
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
      const item=text('div','','app-exchange-card-heading'),icon=appIcon(p.icon,45);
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
async function showRanking(){
  try{
    const result=await getJSON('ranking');
    if(!result || !/^\d{4}-\d{2}$/.test(result.month)||!Array.isArray(result.entries))return false;
    const {month,entries}=result;
    entries.slice(0,3).forEach((entry,i)=>{
      const card=text('article','','exchange-card');
      const heading=text('div','','app-exchange-card-heading'),icon=appIcon(entry.icon,60), info=text('div','');
      if(icon)heading.append(icon);
      info.append(text('p',month+' · #'+(i+1)),text('h3',entry.title),text('p',entry.name));
      heading.append(info);card.append(heading);
      if(Number.isFinite(entry.score)) card.append(localText(entry.score+'점',entry.score+' pts'));
      for(const [key,host,label] of [['play','play.google.com','Google Play'],['ios','apps.apple.com','App Store']]){
        if(!entry[key])continue;
        try{
          const u=new URL(entry[key]);
          if(u.protocol!=='https:'||u.hostname!==host)continue;
          const a=text('a',label+' ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer ugc';card.append(a);
        }catch{}
      }
      track.append(card);
    });
    if(!track.children.length){
      const empty=text('p','','exchange-empty');
      empty.append(localText('이번 달 활동왕을 기다리고 있어요.','This month’s standouts are on their way.'));
      track.append(empty);
    }
    if(track.children.length>1){
      area.querySelector('.exchange-controls').hidden=false;
      function move(dir){
        const size=track.firstElementChild.getBoundingClientRect().width+14;
        const max=track.scrollWidth-track.clientWidth;
        const target=dir>0&&track.scrollLeft>=max-3?0:dir<0&&track.scrollLeft<=3?max:track.scrollLeft+dir*size;
        track.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }
      document.getElementById('exchange-prev').addEventListener('click',()=>move(-1));
      document.getElementById('exchange-next').addEventListener('click',()=>move(1));
    }
    return true;
  }catch{return false;}
}
async function render(){
  if(!area||!track)return;
  const [ranking, recent]=await Promise.all([showRanking(),showRecent()]);
  if(!ranking&&!recent)return;
  area.hidden=false;
  document.querySelectorAll('[data-exchange-nav]').forEach(a=>{a.hidden=false;});
  if(location.hash==='#app-exchange-spotlight')area.scrollIntoView();
}
render();

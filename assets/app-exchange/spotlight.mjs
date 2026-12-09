const area=document.getElementById('app-exchange-spotlight'),track=document.getElementById('exchange-track');
function text(tag,value){
  const item=document.createElement(tag);
  item.textContent=value;
  return item;
}
async function render(){
  if(!area||!track)return;
  try{
    const r=await fetch('/api/app-exchange/ranking',{signal:AbortSignal.timeout(4500)});
    if(!r.ok)return;
    const {month,entries}=await r.json();
    if(!/^\d{4}-\d{2}$/.test(month)||!Array.isArray(entries))return;
    entries.slice(0,3).forEach((entry,i)=>{
      const card=text('article','');card.className='exchange-card';
      card.append(text('p',month+' · #'+(i+1)),text('h3',entry.title),text('p',entry.name+' · '+entry.score));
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
    area.hidden=false;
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
  }catch{}
}
render();

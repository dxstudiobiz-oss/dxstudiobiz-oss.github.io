export function appIcon(url,size=52){
  try{
    const u=new URL(url,location.href);
    if(u.protocol!=='https:'&&u.origin!==location.origin)return null;
    const own=u.origin===location.origin&&u.pathname.startsWith('/assets/');
    if(!own&&!(u.hostname==='play-lh.googleusercontent.com'||/^is[1-5](-ssl)?\.mzstatic\.com$/.test(u.hostname)))return null;
    if(!url||u.username||u.password)return null;
    const i=document.createElement('img');
    i.src=u.href;i.alt='';i.width=size;i.height=size;i.className='app-exchange-icon';
    i.loading='lazy';i.referrerPolicy='no-referrer';
    i.addEventListener('error',()=>i.remove(),{once:true});
    return i;
  }catch{return null;}
}

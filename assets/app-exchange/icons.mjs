export function catIcon(ios,play){
  try{
    const a=new URL(ios);
    if(a.origin==='https://apps.apple.com' && /\/id6831832085\/?$/.test(a.pathname))return '/assets/cattower_ios.jpg';
  }catch{}
  try{
    const p=new URL(play);
    if(p.origin==='https://play.google.com' && p.pathname==='/store/apps/details' && p.searchParams.get('id')==='com.dxstudio.cattower')return '/assets/cattower.png';
  }catch{}
  return null;
}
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

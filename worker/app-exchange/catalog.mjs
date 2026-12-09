export const validIcon=url=>{
  try{
    if(typeof url!=='string'||url.length>700)return null;
    const u=new URL(url);
    return u.protocol==='https:'&&!u.username&&!u.password&&!u.port
      &&(u.hostname==='play-lh.googleusercontent.com'||/^is[1-5](-ssl)?\.mzstatic\.com$/.test(u.hostname))
      ? u.href:null;
  }catch{return null;}
};
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
  .map(([,key,double,single,plain])=>[key.toLowerCase(),double??single??plain]));
function getMeta(html,name){
  for(const m of html.matchAll(/<meta\b[^>]{0,2000}>/gi)){
    const a=attrs(m[0]);
    if((a.property===name||a.name===name)&&a.content)return a.content.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
  }
  return null;
}
export async function fetchListing(kind,key,fetcher=fetch){
  const safe=key.split(':')[1];
  if(kind==='ios'&&!/^\d+$/.test(safe))return null;
  if(kind==='play'&&!/^[a-zA-Z][\w]*(?:\.[a-zA-Z][\w]*)+$/.test(safe))return null;
  try{
    const url=kind==='ios'?'https://itunes.apple.com/lookup?country=kr&entity=software&id='+safe
      :'https://play.google.com/store/apps/details?id='+safe;
    const r=await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(4200)});
    if(!r.ok||!r.body)return null;
    const reader=r.body.getReader(), decoder=new TextDecoder();
    let data='', bytes=0, title=null, icon=null;
    const cap=kind==='ios'?300000:1650000;
    while(bytes<cap){
      const {done,value}=await reader.read();
      if(done)break;
      const bounded=value.subarray(0,cap-bytes);
      bytes+=bounded.byteLength;
      data=(kind==='ios'?data:data.slice(-2200))+decoder.decode(bounded,{stream:true});
      if(kind==='play'){
        icon ||= validIcon(getMeta(data,'og:image'));
        title ||= getMeta(data,'og:title')?.replace(/\s*-\s*(?:Google Play 앱|Apps on Google Play)\s*$/,'');
        if(icon&&title)break;
        if(/<\/head>/i.test(data))break;
      }
    }
    await reader.cancel().catch(()=>{});
    if(kind==='ios'){
      const x=JSON.parse(data).results?.find(r=>String(r.trackId)===safe);
      if(!x)return null;
      title=x.trackName;icon=validIcon(x.artworkUrl100||x.artworkUrl512);
    }
    return icon?{title:typeof title==='string'?title.slice(0,130):null,icon}:null;
  }catch{return null;}
}

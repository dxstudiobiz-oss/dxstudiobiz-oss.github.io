export const maxAvatar64=64000;
export const avatarKey=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const marker=(s,i)=>s.charCodeAt(i), word=(s,i)=>marker(s,i)*256+marker(s,i+1);
export function jpegAvatar(raw){
  if(typeof raw!=='string'||raw.length>maxAvatar64||!/^[A-Za-z0-9+/]+={0,2}$/.test(raw))return null;
  try{
    const s=atob(raw);
    if(btoa(s)!==raw||s.length<100||!s.startsWith('\xff\xd8')||!s.endsWith('\xff\xd9'))return null;
    let i=2,frames=0,scans=0;
    while(i<s.length-2){
      if(marker(s,i++)!==0xff)return null;
      while(marker(s,i)===0xff)i++;
      const m=marker(s,i++);
      const size=word(s,i), end=i+size;
      if(!Number.isFinite(size)||size<2||end>s.length-2)return null;
      if(m===0xe0){
        // Allow only thumbnail-free JFIF. EXIF, XMP, ICC and comment metadata are rejected.
        if(size!==16||s.slice(i+2,i+7)!=='JFIF\0'||marker(s,end-2)!==0||marker(s,end-1)!==0)return null;
      }else if(m===0xc0||m===0xc2){
        if(++frames!==1||size<11||marker(s,i+2)!==8)return null;
        const h=word(s,i+3), w=word(s,i+5);
        if(w<24||w>192||h<24||h>192||w!==h)return null;
      }else if(m===0xda){
        if(frames!==1||++scans>20)return null;
        i=end;
        while(i<s.length-2){
          if(marker(s,i)!==0xff){i++;continue;}
          const next=marker(s,i+1);
          if(next===0||next>=0xd0&&next<=0xd7){i+=2;continue;}
          break;
        }
        continue;
      }else if(![0xc4,0xdb,0xdd].includes(m))return null;
      i=end;
    }
    return i===s.length-2&&frames===1&&scans>0?s:null;
  }catch{return null;}
}
export async function ownAvatar(db,id){
  return (await db.prepare('SELECT public_key AS avatar FROM member_avatars WHERE person=?').bind(id).first())?.avatar||null;
}
export async function avatarAction({db,person,body,key,json,error}){
  if(body.image===null){
    await db.prepare('DELETE FROM member_avatars WHERE person=?').bind(person).run();
    return json({ok:true,avatar:null});
  }
  if(!jpegAvatar(body.image))return error('올바른 프로필 사진을 선택해 주세요.');
  // Rotate the URL when the member changes the photo. The previous URL stops working immediately.
  await db.prepare(`INSERT INTO member_avatars(person,public_key,jpeg) VALUES(?,?,?)
    ON CONFLICT(person) DO UPDATE SET public_key=excluded.public_key,jpeg=excluded.jpeg`).bind(person,key,body.image).run();
  return json({ok:true,avatar:key});
}
export async function serveAvatar(db,key,error){
  if(!avatarKey(key))return error('프로필 사진을 찾을 수 없어요.',404);
  const result=await db.prepare('SELECT jpeg FROM member_avatars WHERE public_key=?').bind(key).first();
  if(!result?.jpeg)return error('프로필 사진을 찾을 수 없어요.',404);
  return new Response(Uint8Array.from(atob(result.jpeg),x=>x.charCodeAt(0)),{headers:{
    'content-type':'image/jpeg','x-content-type-options':'nosniff','cache-control':'no-store',
    'cross-origin-resource-policy':'same-origin','content-disposition':'inline; filename="avatar.jpg"'
  }});
}

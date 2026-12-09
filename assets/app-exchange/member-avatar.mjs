const originPath='/api/app-exchange/avatar-image?key=';
const keyOk=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
export function memberAvatar(name,key,size=28){
  const outer=document.createElement('span');
  const fallback=document.createElement('span');
  outer.className='member-avatar';outer.style.setProperty('--avatar-size',size+'px');
  outer.setAttribute('aria-hidden','true');
  fallback.className='member-avatar-fallback';
  fallback.textContent=Array.from((name||'').trim())[0]?.toLocaleUpperCase('ko-KR')||'•';
  outer.append(fallback);
  if(keyOk(key)){
    const img=document.createElement('img');
    img.alt='';img.width=size;img.height=size;img.decoding='async';img.loading='lazy';
    img.addEventListener('error',()=>img.remove(),{once:true});img.src=originPath+key;
    outer.append(img);
  }
  return outer;
}
export function memberIdentity(name,key){
  const wrapper=document.createElement('span'), caption=document.createElement('strong');
  wrapper.className='member-identity';caption.textContent=name;
  wrapper.append(memberAvatar(name,key),caption);
  return wrapper;
}
async function prepareAvatar(file){
  if(!file?.size||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10_000_000)
    throw Error('10MB 이하 JPG, PNG 또는 WebP를 선택해 주세요.');
  let bitmap;
  try{bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});}catch{throw Error('사진을 열 수 없어요.');}
  try{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw Error('이 브라우저에서 사진을 편집할 수 없어요.');
    const crop=Math.min(bitmap.width,bitmap.height);
    if(crop<24)throw Error('가로·세로 24픽셀 이상인 사진을 선택해 주세요.');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,192,192);
    ctx.drawImage(bitmap,(bitmap.width-crop)/2,(bitmap.height-crop)/2,crop,crop,0,0,192,192);
    for(const quality of [.86,.72,.58]){
      const data=canvas.toDataURL('image/jpeg',quality).split(',')[1];
      if(data&&data.length<=64000)return data;
    }
    throw Error('사진 크기를 줄여서 다시 선택해 주세요.');
  }finally{bitmap.close();}
}
export function avatarEditor(request){
  const form=document.getElementById('member-avatar-form');
  if(!form)return ()=>{};
  const preview=document.getElementById('member-avatar-preview');
  const input=form.elements.namedItem('photo');
  const save=document.getElementById('member-avatar-save');
  const remove=document.getElementById('member-avatar-remove');
  const status=document.getElementById('member-avatar-status');
  let current={name:'',avatar:null}, busy=false;
  const paint=()=>{
    preview.replaceChildren(memberAvatar(current.name,current.avatar,56));
    remove.disabled=busy||!current.avatar;
    save.disabled=busy;
  };
  const change=async clear=>{
    if(busy)return;
    busy=true;paint();status.textContent='';
    try{
      const {avatar}=await request('account/avatar',{image:clear?null:await prepareAvatar(input.files[0])});
      current={...current,avatar};form.reset();
      status.textContent=clear?'프로필 사진을 지웠어요.':'프로필 사진을 저장했어요.';
    }catch(e){status.textContent=e.message;}
    finally{busy=false;paint();}
  };
  form.addEventListener('submit',e=>{e.preventDefault();change(false);});
  remove.addEventListener('click',()=>change(true));
  return profile=>{current={name:profile.name,avatar:profile.avatar};paint();};
}

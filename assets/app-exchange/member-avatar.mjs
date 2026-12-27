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

/* The Worker (worker/app-exchange/avatar.mjs) only stores a bare JFIF JPEG:
   one square 8-bit frame of 24–192 px, no EXIF/ICC/XMP/COM segment and a base64
   string of at most 64,000 characters. Browsers' canvas.toDataURL('image/jpeg')
   adds an ICC_PROFILE APP2 segment, which the Worker rejects with
   "올바른 프로필 사진을 선택해 주세요.", so every photo is cropped, resized to
   192×192 and stripped of APP/COM metadata here before it is uploaded. */
export const AVATAR_PX=192;
export const MAX_AVATAR_B64=64000;
const MAX_FILE_BYTES=60*1024*1024;
const MAX_ZOOM=4;
const STAGE_PX=480;
const IMAGE_EXT=/\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i;
const QUALITIES=[.9,.82,.74,.66,.58,.5,.42,.34,.26,.2];
const SHRINK_QUALITIES=[.8,.65,.5,.38,.28,.2];

const toBytes=b64=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
function toBase64(bytes){
  let out='';
  for(let i=0;i<bytes.length;i+=0x8000)out+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
  return btoa(out);
}
const isJfif=(b,i,end)=>end-i===16&&b[i+2]===0x4a&&b[i+3]===0x46&&b[i+4]===0x49&&b[i+5]===0x46&&b[i+6]===0&&b[end-2]===0&&b[end-1]===0;

/** Drop every APPn/COM segment except the bare 16-byte JFIF APP0 the Worker allows. */
export function stripJpegMetadata(input){
  if(!(input instanceof Uint8Array)||input.length<4||input[0]!==0xff||input[1]!==0xd8)return null;
  const out=[0xff,0xd8];
  let i=2;
  while(i<input.length){
    if(input[i]!==0xff)return null;
    let j=i;
    while(j<input.length&&input[j]===0xff)j++;
    if(j>=input.length)return null;
    const m=input[j];
    if(m===0xd9)return j+1===input.length?Uint8Array.from(out.concat([0xff,0xd9])):null;
    const start=i, lenPos=j+1;
    if(lenPos+1>=input.length)return null;
    const size=(input[lenPos]<<8)|input[lenPos+1];
    const end=lenPos+size;
    if(!Number.isFinite(size)||size<2||end>input.length)return null;
    if(m===0xda){for(let k=start;k<input.length;k++)out.push(input[k]);return Uint8Array.from(out);}
    const isApp=m>=0xe0&&m<=0xef;
    if(isApp||m===0xfe){
      if(m===0xe0&&isJfif(input,lenPos,end))for(let k=start;k<end;k++)out.push(input[k]);
    }else{
      for(let k=start;k<end;k++)out.push(input[k]);
    }
    i=end;
  }
  return null;
}

/** Same structural check as the Worker's jpegAvatar(), so a bad encode is caught before upload. */
export function validAvatarJpeg(b){
  if(!(b instanceof Uint8Array)||b.length<100||b[0]!==0xff||b[1]!==0xd8||b[b.length-2]!==0xff||b[b.length-1]!==0xd9)return false;
  const word=i=>b[i]*256+b[i+1];
  let i=2,frames=0,scans=0;
  while(i<b.length-2){
    if(b[i++]!==0xff)return false;
    while(b[i]===0xff)i++;
    const m=b[i++];
    const size=word(i),end=i+size;
    if(!Number.isFinite(size)||size<2||end>b.length-2)return false;
    if(m===0xe0){
      if(!isJfif(b,i,end))return false;
    }else if(m===0xc0||m===0xc2){
      if(++frames!==1||size<11||b[i+2]!==8)return false;
      const h=word(i+3),w=word(i+5);
      if(w<24||w>192||h<24||h>192||w!==h)return false;
    }else if(m===0xda){
      if(frames!==1||++scans>20)return false;
      i=end;
      while(i<b.length-2){
        if(b[i]!==0xff){i++;continue;}
        const next=b[i+1];
        if(next===0||(next>=0xd0&&next<=0xd7)){i+=2;continue;}
        break;
      }
      continue;
    }else if(![0xc4,0xdb,0xdd].includes(m))return false;
    i=end;
  }
  return i===b.length-2&&frames===1&&scans>0;
}

function fileProblem(file){
  if(!file)return '사진을 선택해 주세요.';
  const type=(file.type||'').toLowerCase();
  const image=type?type.startsWith('image/'):IMAGE_EXT.test(file.name||'');
  if(!image)return 'JPG·PNG·WebP 사진을 선택해 주세요.';
  if(file.size>MAX_FILE_BYTES)return '60MB 이하 사진을 선택해 주세요.';
  return '';
}

async function decodeImage(file){
  if(typeof createImageBitmap==='function'){
    try{
      const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
      return {img:bitmap,width:bitmap.width,height:bitmap.height,close:()=>bitmap.close?.()};
    }catch{}
  }
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();
    img.decoding='async';img.src=url;
    await img.decode();
    return {img,width:img.naturalWidth,height:img.naturalHeight,close:()=>{}};
  }catch{
    throw Error('이 사진은 브라우저에서 열 수 없어요. JPG·PNG·WebP로 바꿔 주세요.');
  }finally{URL.revokeObjectURL(url);}
}

export function avatarEditor(request){
  const form=document.getElementById('member-avatar-form');
  if(!form)return ()=>{};
  const preview=document.getElementById('member-avatar-preview');
  const input=form.elements.namedItem('photo');
  const save=document.getElementById('member-avatar-save');
  const remove=document.getElementById('member-avatar-remove');
  const status=document.getElementById('member-avatar-status');
  const cropper=document.getElementById('member-avatar-cropper');
  const stage=document.getElementById('member-avatar-stage');
  const zoomInput=document.getElementById('member-avatar-zoom');
  const resetButton=document.getElementById('member-avatar-reset');
  const info=document.getElementById('member-avatar-info');
  const stageCtx=stage?.getContext('2d')||null;
  if(stage){stage.width=STAGE_PX;stage.height=STAGE_PX;}
  let current={name:'',avatar:null},busy=false,crop=null,decodeId=0;

  const paintCurrent=()=>{preview.replaceChildren(memberAvatar(current.name,current.avatar,56));};
  const sizeOf=s=>Math.min(s.w,s.h)/s.zoom;
  const clamp=s=>{
    const half=sizeOf(s)/2;
    s.cx=Math.min(s.w-half,Math.max(half,s.cx));
    s.cy=Math.min(s.h-half,Math.max(half,s.cy));
  };
  const setZoom=(s,z)=>{s.zoom=Math.min(s.maxZoom,Math.max(1,z));clamp(s);};

  function syncControls(){
    const has=!!crop;
    if(cropper)cropper.hidden=!has;
    save.disabled=busy||!has;
    remove.disabled=busy||!current.avatar;
    if(zoomInput){
      zoomInput.disabled=!has||crop.maxZoom<=1;
      zoomInput.max=String(has?crop.maxZoom:MAX_ZOOM);
      zoomInput.value=String(has?crop.zoom:1);
    }
    if(resetButton)resetButton.disabled=!has||busy;
  }
  function stopCrop(){
    if(crop?.close)crop.close();
    crop=null;
    if(info)info.textContent='';
    syncControls();
  }
  function paintStage(){
    if(!crop||!stageCtx)return;
    const px=stage.width,size=sizeOf(crop);
    stageCtx.fillStyle='#fff';stageCtx.fillRect(0,0,px,px);
    stageCtx.imageSmoothingEnabled=true;stageCtx.imageSmoothingQuality='high';
    stageCtx.drawImage(crop.img,crop.cx-size/2,crop.cy-size/2,size,size,0,0,px,px);
  }
  function startCrop(image){
    stopCrop();
    const {width:w,height:h}=image,min=Math.min(w,h);
    crop={img:image.img,close:image.close,w,h,zoom:1,
      maxZoom:Math.max(1,Math.round(Math.min(MAX_ZOOM,min/AVATAR_PX)*100)/100),cx:w/2,cy:h/2};
    paintStage();syncControls();
  }

  function encodeAvatar(s){
    const plans=[[AVATAR_PX,QUALITIES],[160,QUALITIES],[128,SHRINK_QUALITIES],[96,SHRINK_QUALITIES]];
    for(const [px,qualities] of plans){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=px;
      const ctx=canvas.getContext('2d',{alpha:false});
      if(!ctx)throw Error('이 브라우저에서 사진을 편집할 수 없어요.');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,px,px);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      const size=sizeOf(s);
      ctx.drawImage(s.img,s.cx-size/2,s.cy-size/2,size,size,0,0,px,px);
      for(const q of qualities){
        const data=canvas.toDataURL('image/jpeg',q),comma=data.indexOf(',');
        if(comma<0)continue;
        const stripped=stripJpegMetadata(toBytes(data.slice(comma+1)));
        if(!stripped||!validAvatarJpeg(stripped))continue;
        const image=toBase64(stripped);
        if(image.length>MAX_AVATAR_B64)continue;
        return {image,px,bytes:stripped.length};
      }
    }
    throw Error('사진을 압축하지 못했어요. 다른 사진을 선택해 주세요.');
  }

  async function saveCrop(){
    if(busy||!crop)return;
    busy=true;status.textContent='사진을 저장하고 있어요.';syncControls();
    try{
      const out=encodeAvatar(crop);
      const {avatar}=await request('account/avatar',{image:out.image});
      current={...current,avatar};
      if(info)info.textContent='';
      if(crop?.close)crop.close();
      crop=null;
      form.reset();
      status.textContent=`프로필 사진을 저장했어요. (${out.px}×${out.px}, ${Math.max(1,Math.round(out.bytes/1024))}KB)`;
    }catch(e){status.textContent=e.message;}
    finally{busy=false;paintCurrent();syncControls();}
  }

  input.addEventListener('change',async()=>{
    const file=input.files&&input.files[0];
    if(!file||busy)return;
    const id=++decodeId;
    const problem=fileProblem(file);
    if(problem){status.textContent=problem;input.value='';return;}
    stopCrop();
    status.textContent='사진을 불러오는 중이에요.';
    try{
      const image=await decodeImage(file);
      if(id!==decodeId){image.close();return;}
      if(Math.min(image.width,image.height)<24){
        image.close();
        throw Error('가로·세로 24픽셀 이상인 사진을 선택해 주세요.');
      }
      startCrop(image);
      status.textContent='';
      if(info)info.textContent=`원본 ${image.width}×${image.height} · 저장할 때 ${AVATAR_PX}×${AVATAR_PX}로 자동 압축해요.`;
    }catch(e){
      if(id!==decodeId)return;
      stopCrop();
      status.textContent=e.message;
      input.value='';
    }
  });

  const pointers=new Map();
  let drag=null,pinch=null;
  const endPointer=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.delete(e.pointerId);
    try{stage.releasePointerCapture(e.pointerId);}catch{}
    if(pointers.size===0){drag=null;pinch=null;stage.classList.remove('is-dragging');}
    else if(pointers.size===1&&crop){
      const [pid,p]=pointers.entries().next().value;
      drag={id:pid,x:p.x,y:p.y,cx:crop.cx,cy:crop.cy};pinch=null;
    }
  };
  stage?.addEventListener('pointerdown',e=>{
    if(!crop||busy)return;
    e.preventDefault();
    try{stage.setPointerCapture(e.pointerId);}catch{}
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===1){
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:crop.cx,cy:crop.cy};
      stage.classList.add('is-dragging');
    }else if(pointers.size===2){
      drag=null;
      const [a,b]=[...pointers.values()];
      pinch={dist:Math.hypot(a.x-b.x,a.y-b.y)||1,zoom:crop.zoom,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,cx:crop.cx,cy:crop.cy};
    }
  });
  stage?.addEventListener('pointermove',e=>{
    if(!crop||!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const rect=stage.getBoundingClientRect();
    if(!rect.width)return;
    const unit=sizeOf(crop)/rect.width;
    if(pointers.size===1&&drag&&drag.id===e.pointerId){
      e.preventDefault();
      crop.cx=drag.cx-(e.clientX-drag.x)*unit;
      crop.cy=drag.cy-(e.clientY-drag.y)*unit;
      clamp(crop);paintStage();
    }else if(pointers.size===2&&pinch){
      e.preventDefault();
      const [a,b]=[...pointers.values()];
      const dist=Math.hypot(a.x-b.x,a.y-b.y)||1;
      const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
      setZoom(crop,pinch.zoom*dist/pinch.dist);
      const u=sizeOf(crop)/rect.width;
      crop.cx=pinch.cx-(mx-pinch.mx)*u;
      crop.cy=pinch.cy-(my-pinch.my)*u;
      clamp(crop);paintStage();syncControls();
    }
  });
  stage?.addEventListener('pointerup',endPointer);
  stage?.addEventListener('pointercancel',endPointer);
  stage?.addEventListener('wheel',e=>{
    if(!crop||busy||crop.maxZoom<=1)return;
    e.preventDefault();
    setZoom(crop,crop.zoom*(e.deltaY<0?1.1:1/1.1));
    paintStage();syncControls();
  },{passive:false});

  zoomInput?.addEventListener('input',()=>{
    if(!crop||busy)return;
    setZoom(crop,Number(zoomInput.value)||1);
    paintStage();
  });
  resetButton?.addEventListener('click',()=>{
    if(!crop||busy)return;
    crop.zoom=1;crop.cx=crop.w/2;crop.cy=crop.h/2;
    paintStage();syncControls();
  });
  form.addEventListener('submit',e=>{e.preventDefault();saveCrop();});
  remove.addEventListener('click',async()=>{
    if(busy)return;
    busy=true;status.textContent='';syncControls();
    try{
      const {avatar}=await request('account/avatar',{image:null});
      current={...current,avatar};
      status.textContent='프로필 사진을 지웠어요.';
    }catch(e){status.textContent=e.message;}
    finally{busy=false;paintCurrent();syncControls();}
  });
  return profile=>{
    current={name:profile.name||'',avatar:profile.avatar||null};
    paintCurrent();syncControls();
  };
}

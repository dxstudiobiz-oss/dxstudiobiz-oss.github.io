const format=new Intl.DateTimeFormat('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Asia/Seoul'});
const day=24*60*60*1000;
export function postBumpControl(el,post,request,onSuccess){
  const row=el('div',null,'stores');
  const button=el('button','끌어올리기');
  const status=el('span',null,'muted');
  status.setAttribute('role','status');
  status.id='bump-status-'+post.id;
  button.type='button';
  button.setAttribute('aria-describedby',status.id);
  const next=post.bumped_at?post.bumped_at+day:0;
  if(next>Date.now()){
    status.textContent='다시 끌어올리기: '+format.format(next)+' (한국 시간)';
  }else{
    status.textContent='이 글을 최신 목록 맨 위로 올려요. 글마다 24시간에 한 번 가능해요.';
  }
  button.addEventListener('click',async()=>{
    if(next>Date.now()){
      status.textContent='같은 글은 24시간에 한 번만 끌어올릴 수 있어요. '+format.format(next)+' (한국 시간)부터 가능해요.';
      return;
    }
    button.disabled=true;
    try{
      await request('post-bump',{post:post.id});
      await onSuccess();
    }catch(e){status.textContent=e.message;}
    finally{button.disabled=false;}
  });
  row.append(button,status);
  return row;
}

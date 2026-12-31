/* MotionPrompt — 유저 공유(Community) 탭: 유저가 올린 AI 영상 링크 + 프롬프트 피드 (2026-12-31)
   - Supabase(czloroteotthrhzhgzuj) REST + RLS: 승인된 글만 공개, 등록은 status='pending' 고정.
   - anon(publishable) 키만 사용. 로그인 세션은 /account/ 와 공유하는 DXAuth(localStorage) 에서 읽는다. */
(function(){
  'use strict';
  var SB='https://czloroteotthrhzhgzuj.supabase.co';
  var ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN6bG9yb3Rlb3R0aHJoemhnenVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2MzcwNTAsImV4cCI6MjExMjIxMzA1MH0.nlctQfxay0oI9eipzNQr23FgON-WngoHC428mChxdOs';
  var MODELS=['Grok','Seedance','Kling','Muse','HappyHorse','Wan','Hailuo','Veo','Sora','Other'];
  var SELECT='id,author_name,title,video_url,platform,model_tag,prompt_text,note,lang,likes_count,created_at';

  var S={session:null,rows:[],approved:[],liked:{},filter:'all',loaded:false,reportTarget:null,busy:false};

  function $(id){return document.getElementById(id);}
  function lang(){var l=(document.documentElement.lang||'ko').toLowerCase();return l.indexOf('en')===0?'en':l.indexOf('ja')===0?'ja':l.indexOf('zh')===0?'zh':'ko';}
  function T(ko,en,ja,zh){var l=lang();return l==='en'?en:l==='ja'?ja:l==='zh'?zh:ko;}
  function to(ms){try{return AbortSignal.timeout(ms);}catch(e){return undefined;}}
  function hdr(token,extra){var h={'apikey':ANON,'Authorization':'Bearer '+(token||ANON)};if(extra){for(var k in extra)h[k]=extra[k];}return h;}
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function toast(msg){var t=$('toast');if(!t)return;t.textContent=msg;t.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(function(){t.hidden=true;},2400);}
  function modelName(m){return m==='Other'?T('기타','Other','その他','其他'):m;}
  function fmtDate(iso){var d=new Date(iso);if(isNaN(d.getTime()))return '';var p=function(n){return (n<10?'0':'')+n;};return d.getFullYear()+'.'+p(d.getMonth()+1)+'.'+p(d.getDate());}

  /* ---------- URL validation (DB CHECK 와 동일 규칙) ---------- */
  function parseVideo(raw){
    var s=String(raw||'').trim();if(!s||s.length>300)return null;
    var u;try{u=new URL(s);}catch(e){return null;}
    if(u.protocol!=='https:')return null;
    var host=u.hostname.toLowerCase();
    if(host==='youtube.com'||host==='www.youtube.com'||host==='m.youtube.com'){
      if(u.pathname==='/watch'){
        var v=u.searchParams.get('v')||'';
        if(/^[A-Za-z0-9_-]{11}$/.test(v))return {platform:'youtube',id:v,url:'https://www.youtube.com/watch?v='+v};
        return null;
      }
      var m=u.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})$/);
      if(m)return {platform:'youtube',id:m[1],url:'https://www.youtube.com/shorts/'+m[1]};
      return null;
    }
    if(host==='youtu.be'){
      var m2=u.pathname.match(/^\/([A-Za-z0-9_-]{11})$/);
      if(m2)return {platform:'youtube',id:m2[1],url:'https://www.youtube.com/watch?v='+m2[1]};
      return null;
    }
    if(host==='x.com'||host==='www.x.com'||host==='mobile.x.com'||host==='twitter.com'||host==='www.twitter.com'||host==='mobile.twitter.com'){
      var m3=u.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/([0-9]{5,25})$/);
      if(m3)return {platform:'x',url:'https://x.com/'+m3[1]+'/status/'+m3[2]};
      return null;
    }
    if(host==='tiktok.com'||host==='www.tiktok.com'){
      var m4=u.pathname.match(/^\/@([A-Za-z0-9_.]{2,40})\/(video|photo)\/([0-9]{5,25})$/);
      if(m4)return {platform:'tiktok',url:'https://www.tiktok.com/@'+m4[1]+'/'+m4[2]+'/'+m4[3]};
      return null;
    }
    if(host==='vm.tiktok.com'||host==='vt.tiktok.com'){
      var m5=u.pathname.match(/^\/([A-Za-z0-9]{5,16})\/?$/);
      if(m5)return {platform:'tiktok',url:'https://'+host+'/'+m5[1]};
      return null;
    }
    return null;
  }
  function safeRowUrl(row){
    var p=parseVideo(row.video_url);
    if(p)return {platform:p.platform,id:p.id||'',url:p.url};
    return {platform:'x',id:'',url:''};
  }
  function platformLabel(p){return p==='youtube'?'YouTube':p==='tiktok'?'TikTok':'X';}

  /* ---------- session / REST ---------- */
  async function getSession(){
    try{
      if(window.DXAuth&&window.DXAuth.session){var s=await window.DXAuth.session();return s||null;}
    }catch(e){}
    return null;
  }
  async function jfetch(url,opt){
    var r=await fetch(url,opt);
    var d=null;try{d=await r.json();}catch(e){}
    if(!r.ok){var err=new Error((d&&d.error_description)||(d&&d.message)||(d&&d.msg)||('HTTP '+r.status));err.code=(d&&d.code)||'';err.status=r.status;throw err;}
    return d;
  }

  async function load(){
    S.session=await getSession();
    $('pcGrid').replaceChildren();for(var i=0;i<3;i++)$('pcGrid').appendChild(el('div','pc-card pc-skel'));
    $('pcEmpty').hidden=true;
    setStatus(T('불러오는 중…','Loading…','読み込み中…','加载中…'));
    try{
      var approved=await jfetch(SB+'/rest/v1/prompt_shares?select='+SELECT+'&status=eq.approved&order=created_at.desc&limit=100',{headers:hdr(),cache:'no-store',signal:to(14000)});
      S.approved=Array.isArray(approved)?approved:[];
      S.rows=S.approved.slice();
      S.liked={};
      if(S.session){
        var uid=S.session.user&&S.session.user.id;var tok=S.session.access_token;
        if(uid&&tok){
          try{
            var mine=await jfetch(SB+'/rest/v1/prompt_shares?select='+SELECT+',status&user_id=eq.'+encodeURIComponent(uid)+'&status=neq.approved&order=created_at.desc&limit=20',{headers:hdr(tok),cache:'no-store',signal:to(14000)});
            if(Array.isArray(mine)&&mine.length)S.rows=mine.concat(S.approved);
          }catch(e){}
          try{
            var likes=await jfetch(SB+'/rest/v1/prompt_share_likes?select=share_id&user_id=eq.'+encodeURIComponent(uid)+'&limit=1000',{headers:hdr(tok),cache:'no-store',signal:to(14000)});
            if(Array.isArray(likes))likes.forEach(function(x){if(x&&x.share_id)S.liked[x.share_id]=true;});
          }catch(e){}
        }
      }
      S.loaded=true;
      renderFilters();renderCards();
      setStatus('');
    }catch(e){
      $('pcGrid').replaceChildren();
      setStatus(T('목록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.','Could not load the feed. Please try again shortly.','一覧を読み込めませんでした。しばらくしてから再度お試しください。','未能加载列表，请稍后重试。'));
    }
    updateCount();
  }
  function setStatus(msg){var n=$('pcStatus');if(n)n.textContent=msg||'';}
  function updateCount(){var b=$('mpTabCommunityCount');if(b)b.textContent=String(S.approved.length||0);}

  /* ---------- filters ---------- */
  function renderFilters(){
    var box=$('pcFilters');if(!box)return;box.replaceChildren();
    var counts={},total=S.approved.length;
    S.approved.forEach(function(r){counts[r.model_tag]=(counts[r.model_tag]||0)+1;});
    function chip(tag,label,count){
      var b=el('button',(S.filter===tag?'on':''),'');b.type='button';b.setAttribute('data-model',tag);b.setAttribute('aria-pressed',S.filter===tag?'true':'false');
      b.appendChild(document.createTextNode(label));
      var c=el('b',null,String(count));b.appendChild(c);
      b.addEventListener('click',function(){S.filter=tag;renderFilters();renderCards();});
      box.appendChild(b);
    }
    chip('all',T('전체','All','すべて','全部'),total);
    MODELS.forEach(function(m){if(counts[m])chip(m,modelName(m),counts[m]);});
  }

  /* ---------- cards ---------- */
  function renderCards(){
    var grid=$('pcGrid'),empty=$('pcEmpty');if(!grid)return;
    grid.replaceChildren();
    var list=S.rows.filter(function(r){
      var own=r.status&&r.status!=='approved';
      if(own)return true;
      return S.filter==='all'||r.model_tag===S.filter;
    });
    if(!list.length){
      empty.hidden=false;
      var t=$('pcEmptyTitle'),d=$('pcEmptyDesc');
      if(S.filter!=='all'&&S.rows.length){
        t.textContent=T('이 모델의 공유 영상이 아직 없어요','No shared videos for this model yet','このモデルの共有動画はまだありません','该模型还没有分享的视频');
        d.textContent=T('다른 모델을 선택하거나 첫 번째로 공유해 보세요.','Try another model, or be the first to share.','別のモデルを選ぶか、最初の共有者になりましょう。','选择其他模型，或者成为第一个分享者。');
      }else{
        t.textContent=T('아직 공유된 영상이 없어요','No videos shared yet','まだ共有された動画はありません','还没有分享的视频');
        d.textContent=T('첫 번째 크리에이터가 되어 AI 영상과 프롬프트를 공유해 보세요.','Be the first creator — share your AI video and prompt.','最初のクリエイターとしてAI動画とプロンプトを共有しましょう。','成为第一位创作者，分享你的 AI 视频和提示词。');
      }
      return;
    }
    empty.hidden=true;
    list.forEach(function(row){grid.appendChild(buildCard(row));});
  }

  function buildCard(row){
    var own=!!(row.status&&row.status!=='approved');
    var card=el('article','pc-card'+(own?' is-own':''));card.setAttribute('data-id',row.id);
    var v=safeRowUrl(row);
    var media=el('div','pc-media pc-media-'+v.platform);

    if(v.platform==='youtube'&&v.id&&!own){
      var img=document.createElement('img');img.className='pc-thumb';img.src='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
      img.addEventListener('error',function(){img.style.display='none';});
      var play=el('button','pc-play');play.type='button';
      play.setAttribute('aria-label',T('영상 재생','Play video','動画を再生','播放视频'));
      var ico=el('i',null,'▶');play.appendChild(ico);
      play.appendChild(el('span',null,T('클릭해서 재생','Click to play','クリックで再生','点击播放')));
      play.addEventListener('click',function(){ytEmbed(media,v.id);});
      media.appendChild(img);media.appendChild(play);
    }else if(v.url){
      var a=document.createElement('a');a.className='pc-ext';a.href=v.url;a.target='_blank';a.rel='noopener noreferrer nofollow';
      a.setAttribute('aria-label',platformLabel(v.platform)+' '+T('에서 영상 보기','— watch video','で動画を見る','观看视频'));
      a.appendChild(el('b',null,v.platform==='tiktok'?'♪':v.platform==='youtube'?'▶':'𝕏'));
      a.appendChild(el('span',null,platformLabel(v.platform)+' '+T('에서 보기 ↗','— watch ↗','で見る ↗','观看 ↗')));
      a.appendChild(el('small',null,v.url.replace(/^https:\/\//,'').slice(0,48)));
      media.appendChild(a);
    }
    card.appendChild(media);

    var body=el('div','pc-body');
    var badges=el('div','pc-badges');
    badges.appendChild(el('span','pc-model',modelName(row.model_tag)));
    badges.appendChild(el('span','pc-plat',platformLabel(v.platform)));
    if(own)badges.appendChild(el('span','pc-st '+row.status,row.status==='pending'?T('검토 중','In review','審査中','审核中'):T('반려됨','Rejected','却下','未通过')));
    body.appendChild(badges);

    body.appendChild(el('h3','pc-title',row.title||''));
    var meta=el('div','pc-meta');
    meta.appendChild(el('span',null,row.author_name||T('크리에이터','Creator','クリエイター','创作者')));
    meta.appendChild(el('span',null,'·'));
    meta.appendChild(el('span',null,fmtDate(row.created_at)));
    body.appendChild(meta);

    body.appendChild(el('pre','pc-prompt',row.prompt_text||''));
    if(row.note)body.appendChild(el('p','pc-note',row.note));

    var foot=el('div','pc-foot');
    var cp=el('button','pc-copy',T('프롬프트 복사','Copy prompt','プロンプトをコピー','复制提示词'));cp.type='button';
    cp.addEventListener('click',function(){copyText(row.prompt_text,cp);});
    foot.appendChild(cp);

    if(!own){
      var lk=el('button','pc-like');lk.type='button';paintLike(lk,row);
      lk.addEventListener('click',function(){onLike(lk,row);});
      foot.appendChild(lk);
      var rp=el('button','pc-report',T('신고','Report','報告','举报'));rp.type='button';
      rp.addEventListener('click',function(){openReport(row);});
      foot.appendChild(rp);
    }
    body.appendChild(foot);
    card.appendChild(body);
    return card;
  }

  function ytEmbed(media,id){
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0&modestbranding=1';
    f.title='YouTube video';
    f.setAttribute('allow','accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    f.setAttribute('allowfullscreen','');
    f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    f.loading='lazy';
    media.replaceChildren(f);
  }

  function paintLike(btn,row){
    var on=!!S.liked[row.id];var n=row.likes_count|0;
    btn.className='pc-like'+(on?' on':'');btn.setAttribute('aria-pressed',on?'true':'false');
    btn.textContent=(on?'♥ ':'♡ ')+n;
    btn.setAttribute('aria-label',(on?T('좋아요 취소','Unlike','いいねを取消','取消赞'):T('좋아요','Like','いいね','赞'))+' '+n);
  }

  async function copyText(text,btn){
    var ok=false;
    try{await navigator.clipboard.writeText(String(text||''));ok=true;}catch(e){
      try{var ta=document.createElement('textarea');ta.value=String(text||'');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove();}catch(e2){ok=false;}
    }
    if(ok){
      toast(T('프롬프트를 복사했습니다.','Prompt copied.','プロンプトをコピーしました。','已复制提示词。'));
      if(btn){var old=btn.textContent;btn.textContent=T('✓ 복사됨','✓ Copied','✓ コピー済み','✓ 已复制');setTimeout(function(){if(btn.isConnected)btn.textContent=old;},1500);}
      try{window.mpCopyNudge&&window.mpCopyNudge.bump&&window.mpCopyNudge.bump();}catch(e){}
    }else{
      toast(T('복사에 실패했어요. 프롬프트를 길게 눌러 직접 복사해 주세요.','Copy failed. Long-press the prompt to copy it manually.','コピーに失敗しました。プロンプトを長押ししてコピーしてください。','复制失败，请长按提示词手动复制。'));
    }
  }

  /* ---------- like ---------- */
  async function onLike(btn,row){
    if(!S.session){
      toast(T('로그인 후 좋아요를 누를 수 있어요.','Sign in to like a video.','ログイン後にいいねできます。','登录后可以点赞。'));
      return;
    }
    if(btn.disabled)return;btn.disabled=true;
    try{
      var d=await jfetch(SB+'/rest/v1/rpc/toggle_prompt_share_like',{method:'POST',headers:hdr(S.session.access_token,{'Content-Type':'application/json'}),body:JSON.stringify({p_share_id:row.id}),signal:to(12000)});
      if(d&&typeof d.likes_count==='number')row.likes_count=d.likes_count;
      if(d&&d.liked)S.liked[row.id]=true;else delete S.liked[row.id];
      paintLike(btn,row);
    }catch(e){
      if(String(e.message||'').indexOf('auth_required')>=0){
        S.session=null;toast(T('로그인이 만료됐어요. 다시 로그인해 주세요.','Your session expired. Please sign in again.','ログインの有効期限が切れました。再度ログインしてください。','登录已过期，请重新登录。'));
      }else{
        toast(T('좋아요를 저장하지 못했어요. 잠시 후 다시 시도해 주세요.','Could not save your like. Please try again.','いいねを保存できませんでした。しばらくしてから再度お試しください。','无法保存点赞，请稍后重试。'));
      }
    }finally{btn.disabled=false;}
  }

  /* ---------- report dialog ---------- */
  var REASONS=[['spam',['스팸·광고','Spam or ads','スパム・広告','垃圾广告']],['sexual',['성적·부적절한 내용','Sexual or inappropriate','性的・不適切な内容','色情或不当内容']],['violence',['폭력·혐오','Violence or hate','暴力・ヘイト','暴力或仇恨']],['copyright',['저작권·초상권 침해','Copyright or likeness','著作権・肖像権の侵害','侵犯版权或肖像权']],['other',['기타','Other','その他','其他']]];
  function reasonLabel(code){for(var i=0;i<REASONS.length;i++)if(REASONS[i][0]===code){var a=REASONS[i][1];return T(a[0],a[1],a[2],a[3]);}return code;}
  function openReport(row){
    if(!S.session){toast(T('로그인 후 신고할 수 있어요.','Sign in to report a video.','ログイン後に報告できます。','登录后可以举报。'));return;}
    S.reportTarget=row;
    var box=$('pcReasons');box.replaceChildren();
    REASONS.forEach(function(r,i){
      var lb=document.createElement('label');
      var inp=document.createElement('input');inp.type='radio';inp.name='pcReason';inp.value=r[0];if(i===0)inp.checked=true;
      lb.appendChild(inp);lb.appendChild(document.createTextNode(reasonLabel(r[0])));
      box.appendChild(lb);
    });
    $('pcReportErr').textContent='';
    var dlg=$('pcReportDialog');if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
  }
  async function submitReport(){
    var row=S.reportTarget;if(!row)return;
    var picked=document.querySelector('#pcReasons input[name="pcReason"]:checked');
    var reason=picked?picked.value:'other';
    var btn=$('pcReportSubmit');btn.disabled=true;$('pcReportErr').textContent='';
    try{
      S.session=await getSession();
      if(!S.session)throw new Error('auth_required');
      await jfetch(SB+'/rest/v1/rpc/report_prompt_share',{method:'POST',headers:hdr(S.session.access_token,{'Content-Type':'application/json'}),body:JSON.stringify({p_share_id:row.id,p_reason:reason}),signal:to(12000)});
      $('pcReportDialog').close();
      toast(T('신고가 접수됐습니다. 검토 후 조치합니다.','Report received. We will review it.','報告を受け付けました。確認後に対応します。','已收到举报，我们会尽快核实处理。'));
    }catch(e){
      var m=String(e.message||'');
      $('pcReportErr').textContent=m.indexOf('already_reported')>=0?T('이미 신고한 영상이에요.','You already reported this video.','すでに報告済みの動画です。','你已举报过该视频。'):m.indexOf('auth_required')>=0?T('로그인이 필요해요.','Please sign in.','ログインが必要です。','需要登录。'):T('신고를 접수하지 못했어요. 잠시 후 다시 시도해 주세요.','Could not send the report. Please try again.','報告を送信できませんでした。しばらくしてから再度お試しください。','未能提交举报，请稍后重试。');
    }finally{btn.disabled=false;}
  }

  /* ---------- submission dialog ---------- */
  var formBuilt=false;
  async function openSubmit(){
    var dlg=$('pcDialog');
    S.session=await getSession();
    var gate=$('pcGate'),form=$('pcForm');
    if(S.session){gate.hidden=true;form.hidden=false;}else{gate.hidden=false;form.hidden=true;}
    $('pcFormErr').textContent='';
    updateUrlHint();
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
    if(S.session){setTimeout(function(){try{$('pcTitle').focus();}catch(e){}},60);}
  }
  function updateUrlHint(){
    var n=$('pcUrlHint');if(!n)return;
    var raw=$('pcUrl').value;
    if(!raw.trim()){n.className='pc-urlhint';n.textContent=T('X · YouTube(Shorts 포함) · TikTok 영상 링크만 등록할 수 있어요.','Only X · YouTube (incl. Shorts) · TikTok video links are accepted.','X・YouTube（Shorts含む）・TikTok の動画リンクのみ登録できます。','仅支持 X · YouTube（含 Shorts）· TikTok 视频链接。');return;}
    var p=parseVideo(raw);
    if(p){n.className='pc-urlhint ok';n.textContent='✓ '+platformLabel(p.platform)+' · '+p.url;}
    else{n.className='pc-urlhint err';n.textContent=T('지원하지 않는 주소예요. 영상 게시물 주소를 붙여넣어 주세요.','Unsupported URL. Paste a video post link.','対応していないURLです。動画投稿のリンクを貼り付けてください。','不支持的链接，请粘贴视频帖子的地址。');}
  }
  function mapErr(e){
    var m=String((e&&e.message)||e||'');
    if(m.indexOf('rate_limited')>=0)return T('너무 많이 올렸어요. 잠시 후 다시 시도해 주세요.','Too many submissions. Please try again later.','投稿が多すぎます。しばらくしてから再度お試しください。','提交过于频繁，请稍后再试。');
    if(m.indexOf('23505')>=0||m.indexOf('duplicate')>=0)return T('이미 등록한 영상 링크예요.','You already submitted this video link.','すでに登録済みの動画リンクです。','你已经提交过这个视频链接。');
    if(m.indexOf('prompt_shares_video_url_chk')>=0||m.indexOf('invalid_video_url')>=0)return T('영상 링크를 확인해 주세요. X · YouTube · TikTok 주소만 등록할 수 있어요.','Check the video link — only X · YouTube · TikTok URLs are accepted.','動画リンクを確認してください。X・YouTube・TikTok のURLのみ登録できます。','请检查视频链接，仅支持 X · YouTube · TikTok 地址。');
    if(m.indexOf('prompt_shares_title_len_chk')>=0)return T('제목은 2~120자로 입력해 주세요.','Title must be 2–120 characters.','タイトルは2～120文字で入力してください。','标题请输入 2~120 个字符。');
    if(m.indexOf('prompt_shares_prompt_len_chk')>=0)return T('프롬프트는 10~4,000자로 입력해 주세요.','Prompt must be 10–4,000 characters.','プロンプトは10～4,000文字で入力してください。','提示词请输入 10~4,000 个字符。');
    if(m.indexOf('prompt_shares_note_len_chk')>=0)return T('메모는 300자 이내로 입력해 주세요.','Note must be 300 characters or fewer.','メモは300文字以内で入力してください。','备注请控制在 300 字以内。');
    if(m.indexOf('auth_required')>=0||m.indexOf('JWT')>=0)return T('로그인이 필요해요. 다시 로그인해 주세요.','Please sign in again.','再度ログインしてください。','请重新登录。');
    return T('등록하지 못했어요. 잠시 후 다시 시도해 주세요.','Could not submit. Please try again shortly.','登録できませんでした。しばらくしてから再度お試しください。','提交失败，请稍后重试。');
  }
  async function submitForm(ev){
    if(ev)ev.preventDefault();
    if(S.busy)return;
    var errN=$('pcFormErr');errN.textContent='';
    var title=$('pcTitle').value.trim().replace(/\s+/g,' ');
    var rawUrl=$('pcUrl').value.trim();
    var model=$('pcModel').value;
    var promptText=$('pcPrompt').value.trim();
    var note=$('pcNote').value.trim();
    var agree=$('pcAgree').checked;
    if(title.length<2||title.length>120){errN.textContent=T('제목은 2~120자로 입력해 주세요.','Title must be 2–120 characters.','タイトルは2～120文字で入力してください。','标题请输入 2~120 个字符。');$('pcTitle').focus();return;}
    var p=parseVideo(rawUrl);
    if(!p){errN.textContent=T('영상 링크를 확인해 주세요. X · YouTube · TikTok 주소만 등록할 수 있어요.','Check the video link — only X · YouTube · TikTok URLs are accepted.','動画リンクを確認してください。X・YouTube・TikTok のURLのみ登録できます。','请检查视频链接，仅支持 X · YouTube · TikTok 地址。');$('pcUrl').focus();return;}
    if(MODELS.indexOf(model)<0){errN.textContent=T('사용 모델을 선택해 주세요.','Please choose the model you used.','使用モデルを選択してください。','请选择使用的模型。');return;}
    if(promptText.length<10||promptText.length>4000){errN.textContent=T('프롬프트는 10~4,000자로 입력해 주세요.','Prompt must be 10–4,000 characters.','プロンプトは10～4,000文字で入力してください。','提示词请输入 10~4,000 个字符。');$('pcPrompt').focus();return;}
    if(note.length>300){errN.textContent=T('메모는 300자 이내로 입력해 주세요.','Note must be 300 characters or fewer.','メモは300文字以内で入力してください。','备注请控制在 300 字以内。');$('pcNote').focus();return;}
    if(!agree){errN.textContent=T('저작권·초상권 및 건전한 콘텐츠 동의에 체크해 주세요.','Please tick the rights and content confirmation.','著作権・肖像権および健全なコンテンツへの同意にチェックしてください。','请勾选版权、肖像权及内容合规确认。');return;}
    S.session=await getSession();
    if(!S.session){errN.textContent=T('로그인이 필요해요. 다시 로그인해 주세요.','Please sign in again.','再度ログインしてください。','请重新登录。');return;}
    S.busy=true;var btn=$('pcSubmit');btn.disabled=true;btn.textContent=T('등록 중…','Submitting…','登録中…','提交中…');
    try{
      await jfetch(SB+'/rest/v1/prompt_shares',{method:'POST',headers:hdr(S.session.access_token,{'Content-Type':'application/json','Prefer':'return=minimal'}),body:JSON.stringify({title:title,video_url:p.url,model_tag:model,prompt_text:promptText,note:note,lang:lang()}),signal:to(14000)});
      $('pcForm').reset();updateUrlHint();
      $('pcDialog').close();
      toast(T('등록 요청이 접수됐습니다. 관리자 확인 후 공개됩니다.','Submitted. It will be published after review.','登録申請を受け付けました。管理者確認後に公開されます。','已收到提交，管理员审核后将公开。'));
      await load();
    }catch(e){
      errN.textContent=mapErr(e);
    }finally{S.busy=false;btn.disabled=false;btn.textContent=T('등록 요청','Submit for review','登録申請','提交审核');}
  }

  /* ---------- init ---------- */
  function applyAttrs(){
    var l=lang(),k=l==='en'?'phEn':l==='ja'?'phJa':l==='zh'?'phZh':'phKo';
    var ak=l==='en'?'ariaEn':l==='ja'?'ariaJa':l==='zh'?'ariaZh':'ariaKo';
    [].forEach.call(document.querySelectorAll('[data-ph-ko]'),function(n){var v=n.getAttribute('data-'+k.replace(/[A-Z]/g,function(c){return '-'+c.toLowerCase();}));if(v)n.placeholder=v;});
    [].forEach.call(document.querySelectorAll('[data-aria-ko]'),function(n){var v=n.getAttribute('data-'+ak.replace(/[A-Z]/g,function(c){return '-'+c.toLowerCase();}));if(v)n.setAttribute('aria-label',v);});
  }
  function closeDlg(id){var d=$(id);if(!d)return;if(d.close)d.close();else d.removeAttribute('open');}
  function init(){
    if(!$('pcGrid'))return;
    var sel=$('pcModel');
    if(sel){sel.replaceChildren();MODELS.forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=modelName(m);sel.appendChild(o);});}
    $('pcOpenForm').addEventListener('click',openSubmit);
    $('pcEmptyCta').addEventListener('click',openSubmit);
    $('pcClose').addEventListener('click',function(){closeDlg('pcDialog');});
    $('pcCancel').addEventListener('click',function(){closeDlg('pcDialog');});
    $('pcReportClose').addEventListener('click',function(){closeDlg('pcReportDialog');});
    $('pcReportCancel').addEventListener('click',function(){closeDlg('pcReportDialog');});
    $('pcReportSubmit').addEventListener('click',submitReport);
    $('pcForm').addEventListener('submit',submitForm);
    $('pcUrl').addEventListener('input',updateUrlHint);
    $('pcForm').addEventListener('input',function(){var e=$('pcFormErr');if(e&&e.textContent)e.textContent='';});
    applyAttrs();
    ['pcDialog','pcReportDialog'].forEach(function(id){
      var d=$(id);if(!d)return;
      d.addEventListener('click',function(e){if(e.target===d)closeDlg(id);});
    });
    var tab=$('mpTab-community');
    if(tab)tab.addEventListener('click',function(){if(!S.loaded)load();});
    var lastLang=lang();
    if(window.MutationObserver)new MutationObserver(function(){
      if(lang()!==lastLang){lastLang=lang();applyAttrs();renderFilters();renderCards();if(S.loaded)updateCount();}
    }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage',function(e){if(e.key&&e.key.indexOf('sb-')===0&&e.key.indexOf('auth-token')>=0){load();}});
    load();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.DXPromptCommunity={parseVideo:parseVideo,reload:load,state:S};
})();

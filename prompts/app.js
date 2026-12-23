'use strict';
const $=id=>document.getElementById(id);
const KO_TITLE=document.title;
var dxMember=false;
const fmt=n=>Number(n).toLocaleString();
const safe=(s)=>String(s??'');
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const categories={all:['전체','All','すべて'],cinematic:['시네마틱','Cinematic','シネマティック'],animals:['동물','Animals','動物'],ads:['광고·제품','Ads & products','広告・商品'],asmr:['ASMR','ASMR','ASMR'],vlog:['브이로그','Vlog','ブイログ'],portrait:['인물','Portrait','人物'],cooking:['요리','Cooking','料理'],movie_trailer:['영화 예고편','Film trailers','映画予告編'],retro:['레트로','Retro','レトロ'],sports:['스포츠','Sports','スポーツ'],dance:['댄스','Dance','ダンス'],gameplays:['게임','Gaming','ゲーム'],musical_instrument_tutorial:['음악','Music','音楽'],documentary:['다큐멘터리','Documentary','ドキュメンタリー'],news:['뉴스','News','ニュース'],physical_experiment:['물리 실험','Physics','物理実験'],chemical_reaction:['화학 실험','Chemistry','化学実験'],fantasy:['판타지','Fantasy','ファンタジー'],effects:['전환 효과','Transitions','トランジション'],animation:['애니메이션','Animation','アニメーション'],action:['액션','Action','アクション'],horror:['공포·스릴러','Horror & thriller','ホラー・スリラー'],comedy:['코미디','Comedy','コメディ'],music:['뮤직비디오','Music videos','ミュージックビデオ'],education:['교육','Educational','教育'],other:['기타','Other','その他']};
const sources={grokcommunity:{name:'YouMind Grok Imagine',credit:'YouMind OpenLab / original X creators',license:'CC BY 4.0 (curation; original media rights reserved)',url:'https://github.com/YouMind-OpenLab/awesome-grok-imagine-prompts',lic:'https://github.com/YouMind-OpenLab/awesome-grok-imagine-prompts/blob/main/LICENSE'},mofamuse2:{name:'Muse Video 2 · Community',credit:'mofa-si / original creators',license:'Original media and prompts: rights reserved · Curation: MIT',url:'https://github.com/mofa-si/awesome-muse-video-2-videos',lic:'https://github.com/mofa-si/awesome-muse-video-2-videos/blob/main/MEDIA-RIGHTS.md',externalPrompt:true},falofficial:{name:'fal · Muse Video 2',credit:'fal official showcase / Meta Muse Video 2',license:'Official showcase · original rights reserved',url:'https://fal.ai/muse-video-2',lic:'https://fal.ai/muse-video-2',externalPrompt:true},musecommunity:{name:'APIModels Muse Prompts',credit:'apimodels.app / original creators',license:'CC BY 4.0 (curated data; original rights reserved)',url:'https://apimodels.app/muse-video-prompts',lic:'https://github.com/apimodels/muse-video-prompts/blob/main/LICENSE'},muse:{name:'Awesome Muse Prompts',credit:'Muse AI Generator',license:'MIT',url:'https://github.com/museaigen/awesome-muse-prompts',lic:'licenses/muse.txt'},seedance:{name:'YouMind OpenLab',credit:'YouMind OpenLab / community authors',license:'CC BY 4.0',url:'https://github.com/YouMind-OpenLab/awesome-seedance-2-prompts',lic:'licenses/seedance.txt'},av:{name:'Microsoft AVGen-Bench',credit:'Microsoft AVGen-Bench contributors',license:'MIT (dataset)',url:'https://huggingface.co/datasets/microsoft/AVGen-Bench',lic:'https://huggingface.co/datasets/microsoft/AVGen-Bench'},goku:{name:'Goku OpenLab',credit:'Goku OpenLab / original community creators',license:'CC BY 4.0 (dataset)',url:'https://huggingface.co/datasets/GokuScraper/seedance-2-prompts-datasets',lic:'https://creativecommons.org/licenses/by/4.0/',dataset:true},film:{name:'FilmBench',credit:'FilmBench dataset contributors',license:'Apache 2.0',url:'https://huggingface.co/datasets/skylenage/FilmBench',lic:'licenses/filmbench.txt',dataset:true}};
let data=[],filtered=[],page=1,pageSize=24,category='all',collection='',savedOnly=new URLSearchParams(location.search).get('saved')==='1',lang=(()=>{try{const v=localStorage.getItem('dxstudio.lang')||localStorage.getItem('mp-lang');return v==='en'?'en':v==='ja'?'ja':'ko'}catch{return 'ko'}})(),active=null,observer,previewCount=0,queryTimer,toastTimer;
function readLocal(k,def){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(def))}catch{return def}}
function writeLocal(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let favs=readLocal('dx_mp_favs_v1',[]);if(!Array.isArray(favs))favs=[];favs=favs.filter((id,i)=>typeof id==='string'&&favs.indexOf(id)===i);
let recent=readLocal('dx_mp_recent_v1',[]);if(!Array.isArray(recent))recent=[];recent=recent.filter(r=>r&&typeof r.id==='string'&&typeof r.ts==='number').sort((a,b)=>b.ts-a.ts).filter((r,i,a)=>a.findIndex(x=>x.id===r.id)===i).slice(0,20);
let shelfMode=(()=>{const s=new URLSearchParams(location.search).get('shelf');return s==='favs'||s==='recent'?s:''})();
const isFav=id=>favs.includes(id),inRecent=id=>recent.some(r=>r.id===id);
let saved=new Set(readLocal('mp-saved',[])),cache=readLocal('mp-media-meta',{}),activity=readLocal('mp-activity-v1',{});
let viewMode=(()=>{try{return localStorage.getItem('mp-view')==='prompt'?'prompt':'gallery'}catch{return 'gallery'}})();
let homeRank=new Map(),previewQueue=[],previewRunning=0,activePlayed=false;
const isExternal=x=>Boolean(sources[x.source]?.externalPrompt);
const isXEmbed=x=>x?.source==='musecommunity'||x?.source==='mofamuse2'||(x?.source==='grokcommunity'&&/^https:\/\/x\.com\//.test(x.video));
const isImage=x=>x?.model==='Muse Image';
// Global counters are independent of browser-local activity and bookmarks.
let globalCounts=new Map(),globalLikes=new Set(),globalReady=false,globalPending=new Set(),globalJobs=new Map(),sortTouched=false,randomRank=new Map(),randomPool=new Set();
const popularitySorts=new Set(['popular7','popular24','popular','copies','likes']);
const scoreFor=(x,sort)=>{const v=globalCounts.get(x.id)||{};return sort==='copies'?(v.copies||0):sort==='likes'?(v.likes||0):sort==='popular24'?(v.day||0):sort==='popular7'?(v.week||0):(v.copies||0)+2*(v.likes||0)};
function syncPopularityStatus(){const n=$('popularityStatus');n.textContent=globalReady?tr('전체 방문자 집계 · 반복 복사 제외','All visitors · repeat copies filtered'):tr('인기 집계 연결 대기','Popularity unavailable');for(const o of $('sort').options)if(popularitySorts.has(o.value))o.disabled=!globalReady}
function updatePopularity(id){
 const v=globalCounts.get(id)||{},liked=globalLikes.has(id);
 for(const node of document.querySelectorAll('.mp-engagement')){
  if(node.dataset.prompt!==id)continue;
  const c=node.querySelector('.mp-copy-count'),b=node.querySelector('.mp-like');
  c.textContent=tr('복사 ','Copies ')+(globalReady?fmt(v.copies||0):'–');
  b.textContent=(liked?'♥ ':'♡ ')+(globalReady?fmt(v.likes||0):'–');
  b.setAttribute('aria-label',lang==='ja'?(liked?'いいね解除':'いいね')+(globalReady?' '+fmt(v.likes||0):''):tr(liked?'좋아요 취소':'좋아요',liked?'Unlike':'Like')+(globalReady?' '+fmt(v.likes||0):''));
  b.setAttribute('aria-pressed',String(liked));b.classList.toggle('on',liked);
  b.disabled=!globalReady||globalPending.has(id);
 }
}
function engagement(x,detail=false){const row=el('div','mp-engagement'+(detail?' detail-engagement':''));row.dataset.prompt=x.id;
 const c=el('span','mp-copy-count',tr('복사 –','Copies –'));c.title=tr('반복 복사 제외 · 전체 방문자','All visitors · repeat copies filtered');
 const b=el('button','mp-like','♡ –');b.type='button';b.title=tr('공개 좋아요 · 저장과 별개','Public like · separate from bookmarks');b.onclick=()=>submitGlobal(x,'like',!globalLikes.has(x.id));row.append(c,b);return row
}
async function loadPopularity(){
 try{const r=await fetch('/api/motionprompt/stats',{headers:await DXAuth.headers(),credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();const d=await r.json();if(!d.counts||!Array.isArray(d.liked))throw Error();globalCounts=new Map(Object.entries(d.counts));globalLikes=new Set(d.liked);globalReady=true;
 syncPopularityStatus();render();if(active)updatePopularity(active.id)
 }catch{globalReady=false;syncPopularityStatus()}
}
function submitGlobal(x,action,liked){if(!globalReady)return;const prev=globalJobs.get(x.id)||Promise.resolve();globalPending.add(x.id);updatePopularity(x.id);const job=prev.catch(()=>{}).then(async()=>{try{
 const r=await fetch('/api/motionprompt/event',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',...await DXAuth.headers()},body:JSON.stringify({id:x.id,action,liked}),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();const d=await r.json();if(!d.counts||!Array.isArray(d.liked))throw Error();globalCounts.set(x.id,d.counts[x.id]||{});if(d.liked.includes(x.id))globalLikes.add(x.id);else globalLikes.delete(x.id);
 }catch{if(action==='like')showToast(tr('좋아요 집계에 연결하지 못했습니다.','Could not connect to likes.'))}finally{if(globalJobs.get(x.id)===job){globalJobs.delete(x.id);globalPending.delete(x.id)}updatePopularity(x.id)}});globalJobs.set(x.id,job);return job
}
const originalLabel=x=>x.source==='mofamuse2'?tr('공개 원문 ↗','Original prompt ↗'):tr('공식 원문 ↗','Source prompt ↗');
function recordAction(x,action){if(!x||!['open','play','copy'].includes(action))return;const v=activity[x.id]||{open:0,play:0,copy:0,last:0};v[action]=(v[action]||0)+1;v.last=Date.now();activity[x.id]=v;try{const entries=Object.entries(activity).sort((a,b)=>b[1].last-a[1].last).slice(0,1000);activity=Object.fromEntries(entries);localStorage.setItem('mp-activity-v1',JSON.stringify(activity))}catch{};try{window.mpAnalyticsEvent?.('mp_'+(action==='copy'?'prompt_copy':action==='play'?'video_play':'video_open'),x.id,x.model)}catch{}}
const myScore=x=>{const a=activity[x.id]||{};return (a.open||0)+(a.play||0)*2+(a.copy||0)*3+(saved.has(x.id)?2:0)};
let xWidgetPromise=null,xLoadToken=0;let modelCounts=new Map(),byId=new Map(),promptFiles=new Map(),fullPromptIndex=new Map(),allPromptFiles=[],fullSearchPromise=null,fullSearchReady=false,activePrompt=null,activeVariant='en';
const mediaUrl=(root,path)=>path&&path.startsWith('https://')?path:path?root+'/'+path.split('/').map(encodeURIComponent).join('/'):'';
async function unpackGzip(buf){const u=new Uint8Array(buf);if(u[0]===31&&u[1]===139){if(!('DecompressionStream' in window))throw new Error('This browser cannot read the compressed catalog. Update to a recent browser.');return JSON.parse(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}return JSON.parse(new TextDecoder().decode(buf))}
async function getBytes(path){const r=await fetch(path);if(!r.ok)throw Error('Data unavailable');return r.arrayBuffer()}
async function getCatalog(){let manifest;try{manifest=JSON.parse($('catalogManifest').textContent)}catch{const r=await fetch('data/manifest.json');if(!r.ok)throw Error('Catalog manifest unavailable');manifest=await r.json()}homeRank=new Map((manifest.featuredOrder||[]).map((id,i)=>[id,i]));const patchRequest=Promise.all((manifest.patches||[]).map(x=>getBytes('data/'+encodeURIComponent(x)).then(unpackGzip)));const parts=await Promise.all(manifest.catalog.map(x=>getBytes('data/'+encodeURIComponent(x))));const total=parts.reduce((n,b)=>n+b.byteLength,0),joined=new Uint8Array(total);let at=0;for(const b of parts){joined.set(new Uint8Array(b),at);at+=b.byteLength}const payload=await unpackGzip(joined.buffer);const patches=await patchRequest;for(const patch of patches){if(JSON.stringify(payload.fields)!==JSON.stringify(patch.fields))throw Error('Catalog patch format mismatch');const idIndex=payload.fields.indexOf('id');const highlighted=new Set(patch.front||[]);const patchById=new Map(patch.rows.map(row=>[row[idIndex],row]));const priority=(patch.front||[]).map(id=>patchById.get(id)).filter(Boolean);const other=patch.rows.filter(row=>!highlighted.has(row[idIndex]));const first=[];for(let i=0;i<priority.length;i++){first.push(priority[i],...payload.rows.slice(i*2,i*2+2))}payload.rows=[...first,...payload.rows.slice(priority.length*2),...other];Object.assign(payload.previews,patch.previews)}const excluded=new Set(manifest.excludedIds||[]),sourceIndex=payload.fields.indexOf('source'),idIndex=payload.fields.indexOf('id');payload.rows=payload.rows.filter(row=>!excluded.has(row[idIndex])&&!['falofficial','mofamuse2'].includes(row[sourceIndex]));if(payload.rows.length!==manifest.count)throw Error('Published catalog count mismatch');return payload}
function promptPart(file){if(!promptFiles.has(file)){const request=getBytes('data/'+file+'.gz').then(unpackGzip).catch(e=>{promptFiles.delete(file);throw e});promptFiles.set(file,request)}return promptFiles.get(file)}
async function getPrompt(x){if(isExternal(x)||!x.promptFile)throw Error('No copyable original prompt');const d=await promptPart(x.promptFile),p=d[x.promptKey];if(!p||typeof p.en!=='string'||!p.en.trim()||/(?:\.{3}|…)\s*$/.test(p.en.trim()))throw Error('Missing or incomplete prompt');return p}
async function loadFullSearch(){if(!data.length||!allPromptFiles.length)return;if(fullSearchReady){render();return}if(fullSearchPromise)return fullSearchPromise;let idx=0,done=0;const total=allPromptFiles.length;$('fullSearchStatus').textContent=tr('본문 불러오는 중…','Loading full prompts…');fullSearchPromise=(async()=>{try{await Promise.all(Array.from({length:5},async()=>{for(;;){const file=allPromptFiles[idx++];if(!file)break;let d=await promptPart(file);Object.entries(d).forEach(([k,p])=>fullPromptIndex.set(k,((p.en||'')+' '+(p.original||'')).toLowerCase()));done++;if($('fullSearch').checked)$('fullSearchStatus').textContent=lang==='ja'?'本文を読み込み中 '+done+'/'+total:tr('본문 읽는 중 '+done+'/'+total,'Loading '+done+'/'+total)}}));fullSearchReady=true;if($('fullSearch').checked&&$('search').value.trim()){$('fullSearchStatus').textContent=tr('전체 본문 검색 가능','Full prompt search ready');page=1;render()}}catch(e){$('fullSearchStatus').textContent=tr('일부 본문을 불러오지 못했습니다. 다시 선택해 주세요.','Some prompts could not load. Retry.');$('fullSearch').checked=false;render()}finally{fullSearchPromise=null}})();return fullSearchPromise}

const JA={
'전체 방문자 집계 · 반복 복사 제외':'全体訪問者の集計 · 重複コピー除く','인기 집계 연결 대기':'人気集計を接続待ち','복사 ':'コピー ','복사 –':'コピー –','반복 복사 제외 · 전체 방문자':'重複コピー除く · 全体訪問者','공개 좋아요 · 저장과 별개':'公開いいね · 保存とは別','좋아요 집계에 연결하지 못했습니다.':'いいね集計に接続できませんでした。','공개 원문 ↗':'公開原文 ↗','공식 원문 ↗':'公式原文 ↗','본문 불러오는 중…':'本文を読み込み中…','전체 본문 검색 가능':'全文検索が可能です','일부 본문을 불러오지 못했습니다. 다시 선택해 주세요.':'一部の本文を読み込めませんでした。もう一度選択してください。','Muse 컬렉션':'Muse コレクション','원문 기준':'原文基準','AI 모델':'AIモデル','전체 모델':'すべてのモデル','프롬프트 만들기':'プロンプト作成','프롬프트 편집 도구':'プロンプト編集ツール','개인정보처리방침':'プライバシーポリシー','콘텐츠 신고':'コンテンツ報告','편집하기':'編集する','같은 프롬프트 비교':'同じプロンプトを比較','앱 설치':'アプリをインストール','AI 영상 프롬프트':'AI動画プロンプト','장면, 스타일, 모델명으로 프롬프트 검색':'シーン・スタイル・モデル名でプロンプト検索','갤러리':'ギャラリー','프롬프트':'プロンプト','생성 영상':'生成動画','생성 이미지':'生成画像','영상과 프롬프트 검색':'動画とプロンプトを検索','모델별 가이드':'モデル別ガイド','링크 복사':'リンクをコピー','한국어·일본어 대사는 자료 확인 중':'韓国語・日本語のセリフは資料確認中','본문 전체 검색':'本文を全文検索','원문 / 다른 언어':'原文 / 他の言語','최소 초':'最小秒','최대 초':'最大秒','탐색 ':'探索 ','☆ 저장함 ':'☆ 保存 ','미확인':'未確認','필터':'フィルター','결과 보기':'結果を見る','이미지':'画像','출처 ':'出典 ','길이 미확인':'長さ未確認','내 계정':'マイアカウント','로그인':'ログイン','저장함 연결 실패 · 새로고침해 주세요.':'保存の接続に失敗 · 再読み込みしてください。','저장함 연결을 확인하세요.':'保存の接続を確認してください。','저장하지 못했어요. 다시 시도하세요.':'保存できませんでした。もう一度お試しください。','프롬프트를 불러오지 못했습니다.':'プロンプトを読み込めませんでした。','복사에 실패했습니다. 상세 화면에서 직접 선택하세요.':'コピーに失敗しました。詳細画面から直接選択してください。','프롬프트를 복사했습니다.':'プロンプトをコピーしました。','비율 ?':'比率 ?','내 저장함':'保存','계정에 저장':'アカウントに保存','이 브라우저에 저장':'このブラウザに保存','원문 미리보기':'原文プレビュー','전체 프롬프트 보기':'全文プロンプトを見る','프롬프트 상세 보기':'プロンプト詳細を見る','상세 보기':'詳細を見る','원문 보기':'原文を見る','프롬프트 복사':'プロンプトをコピー','복사 중…':'コピー中…','✓ 복사 완료':'✓ コピー完了','페이지 ':'ページ ','이전':'前へ','다음':'次へ','저장한 프롬프트':'保存したプロンプト','프롬프트 탐색':'プロンプトを探索','검색 결과가 없습니다.':'検索結果がありません。','영상과 복사 가능한 원문이 함께 확인된 자료가 아직 없습니다.':'動画とコピー可能な原文が確認された資料はまだありません。','검색어 또는 필터를 변경해 보세요.':'検索語やフィルターを変更してみてください。','초':'秒','비율 미확인':'比率未確認','해상도 미확인':'解像度未確認','제작 방식 미확인':'生成方式未確認','★ 저장됨':'★ 保存済み','☆ 저장':'☆ 保存','장면 요약':'シーン要約','공식 영상 예시':'公式動画サンプル','공개 프롬프트 · 원문 링크에서 확인':'公開プロンプト · 原文リンクで確認','요약 · 원문은 공식 출처에서 확인':'要約 · 原文は公式出典で確認','원문 프롬프트':'原文プロンプト','영어 프롬프트':'英語プロンプト','출처 제공 언어 버전':'出典提供の言語版','공개 자료 원문':'公開資料の原文','X 영상 불러오기':'X動画を読み込む','X 원본 영상':'X元の動画','X 공식 게시물을 불러오면 X에 접속 정보가 전달될 수 있습니다.':'X公式ポストを読み込むと、Xに接続情報が伝わることがあります。','X 원본 게시물 열기':'Xの元ポストを開く','X에서 영상 보기':'Xで動画を見る','이미지 파일':'画像ファイル','영상 파일':'動画ファイル','X 게시물을 불러오는 중…':'Xポストを読み込み中…','이 환경에서 X 임베드가 제한됩니다. 원본 게시물을 열어 확인해 주세요.':'この環境ではXの埋め込みが制限されています。元のポストを開いて確認してください。','공식 모델 사이트에서 이 프롬프트로 생성':'公式モデルサイトでこのプロンプトを使って生成','공개 자료 불러오는 중':'公開資料を読み込み中','프롬프트 불러오는 중…':'プロンプトを読み込み中…','프롬프트를 불러오지 못했습니다. 원본 출처를 확인해 주세요.':'プロンプトを読み込めませんでした。元の出典を確認してください。','영상 링크를 복사했습니다.':'動画リンクをコピーしました。','주소창의 링크를 복사해 주세요.':'アドレスバーのリンクをコピーしてください。','목록에서 제외된 영상입니다.':'リストから除外された動画です。','전체 목록 로딩 실패 · 새로고침해 주세요.':'全体リストの読み込みに失敗 · 再読み込みしてください。','프롬프트를 불러올 수 없습니다.':'プロンプトを読み込めません。','24시간 TOP 10':'24時間 TOP 10','제작자 순위':'クリエイターランキング','최근 본 영상':'最近見た動画','쇼츠 보기':'ショートを見る','작품 제보':'作品を投稿','기록 지우기':'履歴を消去','이 브라우저에서 본 영상이 없습니다.':'このブラウザで見た動画はありません。','인기 집계 연결 대기 중':'人気集計の接続待ち','최근 24시간 · 인기 점수':'直近24時間 · 人気スコア','최근 7일 · 인기 점수':'直近7日 · 人気スコア','이 기간에 집계된 활동이 없습니다.':'この期間に集計された活動はありません。','닫기':'閉じる','상세에서 X 영상 열기':'詳細でX動画を開く','재생 불가 · 원본 확인':'再生不可 · 元を確認','복사 완료':'コピー完了','상세에서 확인':'詳細で確認','저장됨':'保存済み','저장':'保存','상세':'詳細','한글 번역':'日本語に翻訳','영문 원문을 불러온 뒤 다시 시도해 주세요.':'英語の原文を読み込んでから再試行してください。','기기에서 번역 준비 중…':'端末で翻訳を準備中…','기기 번역을 사용할 수 없습니다. 원문을 복사한 뒤 번역기에 붙여넣으세요. ':'端末翻訳は使用できません。原文をコピーして翻訳ツールに貼り付けてください。 ','번역기 열기':'翻訳ツールを開く','공유':'共有','비슷한 영상':'似ている動画','찜':'お気に入り','찜하기':'お気に入りに追加','찜 해제':'お気に入りから外す','찜한 목록':'お気に入り','찜한 프롬프트':'お気に入りプロンプト','최근 복사':'最近コピー','최근 복사한 프롬프트':'最近コピーしたプロンプト','아직 찜한 프롬프트가 없어요':'お気に入りはまだありません','카드의 ♡를 눌러 여기에 모아 보세요.':'カードの ♡ を押すとここに集められます。','최근 복사한 프롬프트가 없어요':'最近コピーしたプロンプトはありません','프롬프트를 복사하면 여기에 최근 20개까지 자동 저장됩니다.':'プロンプトをコピーすると直近20件までここに自動保存されます。','찜한 항목을 저장했습니다.':'お気に入りに保存しました。','찜을 해제했습니다.':'お気に入りから外しました。','프롬프트 커스텀 · Remix':'プロンプトをカスタム · Remix','조합 미리보기':'組み合わせプレビュー','조합본 복사':'組み合わせをコピー','조합본을 복사했습니다.':'組み合わせをコピーしました。','초기화':'リセット','주제 / Subject':'主題 / Subject','카메라 움직임':'カメラワーク','조명':'ライティング','화면 비율':'アスペクト比','분위기/스타일':'雰囲気 / スタイル','그대로 (원본 유지)':'そのまま（原文維持）','조합할 원문을 불러오는 중…':'組み合わせる原文を読み込み中…','복사할 원문이 없습니다. 원문을 확인해 주세요.':'コピーできる原文がありません。原文を確認してください。','조합본을 복사하지 못했습니다.':'組み合わせをコピーできませんでした。'
};
const tr=(ko,en,ja)=>lang==='ja'?(ja!==undefined?ja:(JA[ko]!==undefined?JA[ko]:en)):lang==='en'?en:ko;
const li=a=>Array.isArray(a)?(lang==='ko'?a[0]:lang==='en'?a[1]:(a[2]!==undefined?a[2]:a[1])):a;
const collectionLabels={
 'realistic-women':['실사 여성','Realistic women','実写女性'],
 'girlfriend-pov':['여자친구 POV','Girlfriend POV','彼女POV'],
 'smartphone':['스마트폰 촬영','Smartphone footage','スマホ撮影'],
 'face-closeup':['얼굴 클로즈업','Face close-up','顔アップ'],
 'one-take':['원테이크','Single take','ワンテイク'],
 '30s-one-take':['30초 원테이크','30s single take','30秒ワンテイク'],
 'korean-dialogue':['한국어 대사','Korean dialogue','韓国語セリフ'],
 'japanese-dialogue':['일본어 대사','Japanese dialogue','日本語セリフ'],
 'muse-video-2':['Muse Video 2','Muse Video 2','Muse Video 2']
};
let collectionIndex={},collectionCounts=new Map();
const collectionName=id=>collectionLabels[id]?li(collectionLabels[id])||'':'';
const recommendedMuse=['muse-befe996d5114ee','muse-516e13178b77d0','muse-01101607660782','muse-4e662aaf8b0652','muse-c2b65c56272b3c','muse-56a4495bf2cd57','muse-b5eefa9dea8ca9','muse-ecc89c4d92e522','muse-1ac7e8677fcb1b','muse-22ea54443ef083'];
const museRank=new Map(recommendedMuse.map((id,i)=>[id,i]));
function renderCollections(){
 $('collectionLabel').textContent=tr('Muse 컬렉션','Muse collections');
 $('collectionNote').textContent=tr('원문 기준','Based on source prompts');
 const root=$('collectionQuick');root.replaceChildren();
 for(const id of ['muse-video-2',...Object.keys(collectionLabels).filter(k=>k!=='muse-video-2')]){
  const count=collectionCounts.get(id)||0;if(!count)continue;
  const b=el('button','collection-chip'+(id==='muse-video-2'?' version-chip':''));b.type='button';b.dataset.collection=id;
  b.append(el('span','',collectionName(id)),el('small','',fmt(count)));
  b.onclick=()=>{collection=collection===id?'':id;$('model').value=collection==='muse-video-2'?'Muse Video 2':'';savedOnly=false;category='all';page=1;renderCategories();render();syncModelLink()};root.append(b)
 }
 syncCollections()
}
function syncCollections(){for(const b of $('collectionQuick').querySelectorAll('button')){const on=b.dataset.collection===collection;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))}}

const catName=c=>li(categories[c]||[c,c]);
const langText={
 filterTitle:['상세 검색','Filters','詳細検索'],resetFilters:['초기화','Reset','リセット'],modelLabel:['AI 모델','AI model','AIモデル'],durationLabel:['영상 길이','Duration','動画の長さ'],hintLabel:['프롬프트의 요청 길이 포함','Include requested duration','プロンプトの指定長さを含む'],durationInfo:['실제 길이가 확인되지 않은 영상은 미확인으로 표시됩니다.','Unverified duration is shown as unknown.','実際の長さが確認されていない動画は未確認と表示されます。'],ratioLabel:['화면 비율','Aspect ratio','アスペクト比'],methodLabel:['제작 방식','Generation mode','生成方式'],sourceLabel:['데이터 출처','Data source','データ出典'],resolutionLabel:['해상도','Resolution','解像度'],freeNote:['무료 · 광고 없는 자료 갤러리','Free · Ad-free reference gallery','無料 · 広告なしの資料ギャラリー'],description:['실제 생성 영상과 원본 프롬프트를 한곳에서.','AI video outputs and original prompts in one place.','実際の生成動画と原文プロンプトを一か所に。'],statVideo:['영상','videos','動画'],statModel:['AI 모델','AI models','AIモデル'],statSource:['출처','sources','出典'],sortLabel:['정렬','Sort','並び替え'],emptyTitle:['검색 결과가 없습니다.','No matching videos','検索結果がありません。'],emptyText:['검색어 또는 필터를 변경해 보세요.','Try adjusting the search or filters.','検索語やフィルターを変更してみてください。'],emptyReset:['필터 초기화','Reset filters','フィルターリセット'],aboutBtn:['데이터 안내','Data & credits','データ案内'],footerAbout:['출처 및 라이선스','Sources & licenses','出典とライセンス'],promptLabel:['원본 프롬프트','Original prompt','原文プロンプト'],promptSub:['공개 자료 원문','Original published text','公開資料の原文'],copyBtn:['프롬프트 복사','Copy prompt','プロンプトをコピー'],endQuoteCta:['이 프롬프트로 영상·AI 서비스를 만드시나요? 제작 견적 문의 →','Building a video or AI service? Request a quote →','このプロンプトで動画・AIサービスを作りますか？制作見積もりの相談 →'],footerQuote:['견적 문의','Get a quote','見積もりの相談'],footerLaunch:['LaunchDesk','LaunchDesk','LaunchDesk']
};
function renderModelQuick(){
 const strip=$('modelQuick');strip.replaceChildren();$('quickModelLabel').textContent=tr('AI 모델','AI models');const priority=['Muse Video 2','Muse Video','Muse Image','Seedance 2.0','Grok Imagine Video','Kling 3.0 Omni','Veo 3.1','Sora 2','HappyHorse 1.1','Hailuo 2.3'];const ordered=[...priority.filter(m=>modelCounts.has(m)),...[...modelCounts.keys()].filter(m=>!priority.includes(m)).sort()];
 const btn=(model,label,count)=>{const b=el('button','model-quick'+(model.startsWith('Muse Video')?' muse-highlight':''));b.type='button';b.dataset.model=model;b.setAttribute('aria-label',label+' · '+fmt(count));b.append(el('span','quick-name',label),el('small','quick-count',fmt(count)));b.onclick=()=>{collection='';$('model').value=model;page=1;render();syncModelLink()};strip.append(b)};
 btn('',tr('전체 모델','All models'),data.length);for(const m of ordered)btn(m,m,modelCounts.get(m));syncQuickModels()
}
function syncQuickModels(){const m=$('model').value;$('modelQuick').querySelectorAll('button').forEach(b=>{const on=b.dataset.model===m;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))})}
function syncModelLink(){const u=new URL(location.href);if($('model').value)u.searchParams.set('model',$('model').value);else u.searchParams.delete('model');if(collection)u.searchParams.set('collection',collection);else u.searchParams.delete('collection');if(category!=='all')u.searchParams.set('category',category);else u.searchParams.delete('category');history.replaceState(null,'',u.pathname+u.search+u.hash)}
function setLanguage(){
 document.documentElement.lang=lang;try{localStorage.setItem('mp-lang',lang);localStorage.setItem('dxstudio.lang',lang)}catch{};
 $('studioLink').textContent=tr('프롬프트 만들기','Prompt studio');$('footerStudio').textContent=tr('프롬프트 편집 도구','Prompt studio');$('footerPrivacy').textContent=tr('개인정보처리방침','Privacy');$('reportLink').textContent=tr('콘텐츠 신고','Report content');$('editPrompt').textContent=tr('편집하기','Edit prompt');$('comparePrompt').textContent=tr('같은 프롬프트 비교','Compare same prompt');$('installApp').textContent=tr('앱 설치','Install app');
 Object.entries(langText).forEach(([id,v])=>{$(id).textContent=li(v)});
 $('headline').textContent=tr('AI 영상 프롬프트','AI video prompts');
 $('search').placeholder=tr('장면, 스타일, 모델명으로 프롬프트 검색','Search prompts by scene, style or model');$('galleryView').textContent=tr('갤러리','Gallery');$('promptView').textContent=tr('프롬프트','Prompts');$('videoLabel').textContent=tr('생성 영상','Generated video');$('search').setAttribute('aria-label',tr('영상과 프롬프트 검색','Search videos and prompts'));$('modelGuideLink').textContent=tr('모델별 가이드','Model guides');$('shareDetail').textContent=tr('링크 복사','Copy link');$('sourceLink').textContent=tr('원본 출처','Original source','元の出典');$('pageLink').textContent=tr('자료 페이지','Source page','資料ページ');$('referenceLink').textContent=tr('참조 이미지','Reference image','参照画像');$('detail').setAttribute('aria-label',tr('영상 프롬프트 상세','Video prompt details','動画プロンプト詳細'));$('pendingCollections').textContent=tr('한국어·일본어 대사는 자료 확인 중','Korean and Japanese dialogue sources pending');$('fullSearchLabel').textContent=tr('본문 전체 검색','Search full prompt text');$('variantOriginal').textContent=tr('원문 / 다른 언어','Original / other language');$('openVideo').textContent=tr('원본 영상 열기','Open original video','元の動画を開く');$('xEmbedTitle').textContent=tr('X 원본 영상','Original X video');$('xEmbedLoad').textContent=tr('X 영상 불러오기','Load X video');$('xEmbedOpen').textContent=tr('X 원본 게시물 열기','Open original X post');
 $('minLen').placeholder=tr('최소 초','Min sec');$('maxLen').placeholder=tr('최대 초','Max sec');
 document.querySelectorAll('#langGroup button').forEach(b=>{const on=b.dataset.lang===lang;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 document.title=lang==='ja'?'MotionPrompt — AI動画プロンプト検索 | DX STUDIO':lang==='en'?'MotionPrompt — AI Video Prompt Search | DX STUDIO':KO_TITLE;
 if(active){renderToolOpen(active);updateDetailFav();updateDetailSave()}
 $('dxProfile').textContent=dxMember?tr('내 계정','Account','マイアカウント'):tr('로그인','Sign in','ログイン');
 $('allNav').firstChild.textContent=tr('탐색 ','Explore ');
 $('savedNav').firstChild.textContent=tr('☆ 저장함 ','☆ Saved ');
 $('favsTabLabel').textContent=tr('찜한 목록','Favorites','お気に入り');$('recentTabLabel').textContent=tr('최근 복사','Recent copies','最近コピー');
 $('remixTitle').textContent=tr('프롬프트 커스텀 · Remix','Customize prompt · Remix','プロンプトをカスタム · Remix');
 $('remixSubjectLabel').textContent=tr('주제 / Subject','Subject','主題 / Subject');$('remixCamLabel').textContent=tr('카메라 움직임','Camera movement','カメラワーク');$('remixLightLabel').textContent=tr('조명','Lighting','ライティング');$('remixRatioLabel').textContent=tr('화면 비율','Aspect ratio','アスペクト比');$('remixStyleLabel').textContent=tr('분위기/스타일','Mood / Style','雰囲気 / スタイル');$('remixPreviewLabel').textContent=tr('조합 미리보기','Combined preview','組み合わせプレビュー');$('remixCopy').textContent=tr('조합본 복사','Copy combined prompt','組み合わせをコピー');$('remixReset').textContent=tr('초기화','Reset','リセット');
 for(const id of ['remixCam','remixLight','remixRatio','remixStyle']){const o=$(id).options[0];if(o)o.textContent=tr('그대로 (원본 유지)','Keep original','そのまま（原文維持）')}
 $('remixSubject').placeholder=lang==='ja'?'例: 火星にひとり立つ宇宙飛行士':lang==='en'?'e.g. a lone astronaut on Mars':'예: 화성에 홀로 선 우주비행사';
 const opts={model:['전체 모델','All models','すべてのモデル'],ratio:['전체 비율','All ratios','すべての比率'],method:['전체 방식','All modes','すべての方式'],source:['전체 출처','All sources','すべての出典'],resolution:['전체 해상도','All resolutions','すべての解像度']};
 for(const [id,v] of Object.entries(opts))$(id).options[0].textContent=li(v);
 [...$('ratio').options,...$('method').options,...$('resolution').options].filter(o=>o.value==='unknown').forEach(o=>o.textContent=tr('미확인','Unknown'));
 [['portrait','세로형 전체','All portrait','縦型すべて'],['landscape','가로형 전체','All landscape','横型すべて'],['other','기타 비율','Other ratios','その他の比率']].forEach(([v,ko,en,ja])=>{const o=[...$('ratio').options].find(o=>o.value===v);if(o)o.textContent=tr(ko,en,ja)});
 const methodMap={'text-to-video':['텍스트 → 영상','Text → Video','テキスト → 動画'],'image-to-video':['이미지 → 영상','Image → Video','画像 → 動画'],'video-to-video':['영상 → 영상','Video → Video','動画 → 動画']};
 for(const o of $('method').options){const m=methodMap[o.value];if(m)o.textContent=li(m)}
 const resMap={480:['480p 이하','480p or lower','480p以下'],720:['481–720p','481–720p','481–720p'],1080:['721–1080p','721–1080p','721–1080p'],2160:['1080p 초과','Above 1080p','1080p超']};
 for(const o of $('resolution').options){const m=resMap[o.value];if(m)o.textContent=li(m)}
 const sortNames={random:['랜덤','Random','ランダム'],featured:['추천순','Featured','おすすめ順'],popular7:['최근 7일 인기순','Popular · 7 days','直近7日の人気順'],popular24:['최근 24시간 인기순','Popular · 24 hours','直近24時間の人気順'],popular:['전체 인기순','Popular · all time','全体人気順'],copies:['복사 많은 순','Most copied','コピー数順'],likes:['좋아요 많은 순','Most liked','いいね数順'],latest:['최신순','Newest','新着順'],my:['내 이용순','My activity','自分利用順'],title:['제목순','Title','タイトル順'],short:['짧은 영상순','Shortest','短い動画順'],long:['긴 영상순','Longest','長い動画順']};for(const o of $('sort').options)o.textContent=li(sortNames[o.value]);syncPopularityStatus();
 $('filterMobile').textContent=tr('필터','Filters');$('applyFilters').textContent=tr('결과 보기','Show results');
 const chips=$('durationChips').querySelectorAll('button');['전체','≤ 5초','6–10초','11–15초','16–30초','30초+','길이 미확인'].forEach((t,i)=>chips[i].textContent=li([t,['All','≤ 5s','6–10s','11–15s','16–30s','30s+','Unknown length'][i],['すべて','≤ 5秒','6–10秒','11–15秒','16–30秒','30秒+','長さ未確認'][i]]));
 const confirmed=data.filter(x=>mediaMeta(x).duration!=null&&mediaMeta(x).durationSource!=='source-reported').length;$('durationInfo').textContent=lang==='ja'?'確認済みの長さ '+fmt(confirmed)+'件 · コミュニティ事例は出典の長さを含む。区間は四捨五入した秒基準。':tr('확인된 길이 '+fmt(confirmed)+'개 · 커뮤니티 사례는 출처 길이 포함. 구간은 반올림한 초 기준.',fmt(confirmed)+' known lengths · community entries use listed durations. Presets use rounded seconds.');
 syncShelfTabs();updateRemixPreview();if(lang==='ja')setTimeout(applyJAStatic,0);renderCategories();renderModelQuick();renderCollections();render();
}
function mediaMeta(x){return cache[x.id]?{...x,...cache[x.id]}:x}
function durationLabel(x){if(isImage(x))return tr('이미지','Image');const m=mediaMeta(x);const sec=m.duration!=null?m.duration.toFixed(1).replace(/\.0$/,''):'';return m.duration!=null?(m.durationSource==='source-reported'?tr('출처 ','Listed '):'')+tr(sec+'초',sec+'s',sec+'秒'):m.hint!=null?tr('요청 '+m.hint+'초','Req '+m.hint+'s','指定 '+m.hint+'秒'):tr('길이 미확인','Length ?')}
function durationValue(x,includeHint=true){const m=mediaMeta(x);return m.duration??(includeHint?m.hint:null)}
function ratioFor(w,h){if(!w||!h)return '';const choices=['16:9','9:16','1:1','4:3','3:4','21:9'];return choices.find(v=>{const[a,b]=v.split(':').map(Number);return Math.abs(w/h-a/b)<.03})||w+':'+h}
function saveMeta(x,v){if(!Number.isFinite(v.duration)||!v.videoWidth)return;const m={duration:Math.round(v.duration*100)/100,ratio:ratioFor(v.videoWidth,v.videoHeight),resolution:v.videoWidth+'×'+v.videoHeight,durationVerified:true,durationSource:'playback'};
 cache[x.id]=m;try{localStorage.setItem('mp-media-meta',JSON.stringify(cache))}catch{};const card=document.querySelector('[data-id="'+x.id+'"]');if(card){card.querySelector('.duration').textContent=durationLabel(x);card.querySelector('.ratio').textContent=m.ratio||'—'}
 if(active?.id===x.id){showDetailMeta(x);const [w,h]=m.ratio.split(':').map(Number);$('player').closest('.player-frame').classList.toggle('portrait-player',w<h&&!isXEmbed(x))}
}
let memberShelf=false,shelfReady=false;
const pendingSaves=new Set();
async function loadShelf(){
 try{
 const headers=await DXAuth.headers();memberShelf=!!headers.Authorization;dxMember=memberShelf;
 if(memberShelf){
  saved.clear();
  const r=await fetch('/api/motionprompt/bookmarks',{headers,cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error();saved=new Set((await r.json()).saved);
  $('dxProfile').textContent=tr('내 계정','Account');
 }
 shelfReady=true
 }catch{saved.clear();showToast(tr('저장함 연결 실패 · 새로고침해 주세요.','Refresh to reconnect bookmarks.'))}
}
async function toggleSave(id){
 if(!shelfReady||pendingSaves.has(id))return showToast(tr('저장함 연결을 확인하세요.','Check bookmark connection.'));
 if(memberShelf){
  pendingSaves.add(id);
  try{const r=await fetch('/api/motionprompt/bookmarks',{method:'POST',headers:{'Content-Type':'application/json',...await DXAuth.headers()},body:JSON.stringify({id,saved:!saved.has(id)}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error()}
  catch{showToast(tr('저장하지 못했어요. 다시 시도하세요.','Could not save changes.'));return}
  finally{pendingSaves.delete(id)}
 }
 if(saved.has(id))saved.delete(id);else saved.add(id);if(!memberShelf)try{localStorage.setItem('mp-saved',JSON.stringify([...saved]))}catch{};updateNav();if(savedOnly)render();else{const c=document.querySelector('[data-id="'+id+'"] .heart');if(c){c.classList.toggle('on',saved.has(id));c.textContent=saved.has(id)?'★':'☆';c.setAttribute('aria-pressed',String(saved.has(id)))}}if(active?.id===id)updateDetailSave()}
function updateNav(){const visibleSaved=[...saved].filter(id=>byId.has(id)).length;$('savedCount').textContent=visibleSaved?fmt(visibleSaved):'';$('allNav').classList.toggle('active',!savedOnly);$('savedNav').classList.toggle('active',savedOnly)}
function syncShelfTabs(){
 const tabs=$('shelfTabs');if(!tabs)return;
 tabs.querySelectorAll('.mp-shelf-chip').forEach(b=>{const on=b.dataset.shelf===shelfMode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 $('favCount').textContent=favs.length;$('recentCount').textContent=recent.length;
 $('favsTabLabel').textContent=tr('찜한 목록','Favorites','お気に入り');$('recentTabLabel').textContent=tr('최근 복사','Recent copies','最近コピー');
}
function syncFavButtons(id){
 document.querySelectorAll('.mp-fav[data-fav-id="'+id+'"]').forEach(b=>{const on=isFav(id);b.classList.toggle('on',on);b.textContent=on?'♥':'♡';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?tr('찜 해제','Remove from favorites','お気に入りから外す'):tr('찜하기','Save to favorites','お気に入りに追加'))+' · '+(byId.get(id)?.title||''));b.title=on?tr('찜 해제','Remove from favorites','お気に入りから外す'):tr('찜하기','Save to favorites','お気に入りに追加')});
 if(active?.id===id)updateDetailFav();
}
function toggleFav(id){
 const i=favs.indexOf(id);
 if(i>-1){favs.splice(i,1);showToast(tr('찜을 해제했습니다.','Removed from favorites.','お気に入りから外しました。'))}
 else{favs.unshift(id);showToast(tr('찜한 항목을 저장했습니다.','Saved to favorites.','お気に入りに保存しました。'))}
 writeLocal('dx_mp_favs_v1',favs);syncFavButtons(id);syncShelfTabs();
 if(shelfMode==='favs'){page=1;render()}
}
function updateDetailFav(){if(!$('favDetail')||!active)return;const on=isFav(active.id);$('favDetail').textContent=on?tr('♥ 찜됨','♥ Saved','♥ お気に入り'):tr('♡ 찜','♡ Save','♡ お気に入り');$('favDetail').classList.toggle('on',on);$('favDetail').setAttribute('aria-pressed',String(on))}
function addRecent(id,remix){
 if(!id)return;recent=recent.filter(r=>r.id!==id);recent.unshift(remix?{id,ts:Date.now(),remix:true}:{id,ts:Date.now()});if(recent.length>20)recent=recent.slice(0,20);
 writeLocal('dx_mp_recent_v1',recent);syncShelfTabs();
 if(shelfMode==='recent'){page=1;render()}
}
function showToast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2100)}
async function copyPrompt(x){if(isExternal(x)){window.open(x.pageUrl,'_blank','noopener,noreferrer');return}let txt;try{let p=await getPrompt(x);txt=(active?.id===x.id&&activeVariant==='original'&&p.original)?p.original:p.en;if(!txt)throw Error('No prompt')}catch{showToast(tr('프롬프트를 불러오지 못했습니다.','Could not load prompt.'));return}try{await navigator.clipboard.writeText(txt)}catch{const ta=el('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';(document.querySelector('dialog[open]')||document.body).append(ta);ta.select();try{if(!document.execCommand('copy'))throw Error()}catch{showToast(tr('복사에 실패했습니다. 상세 화면에서 직접 선택하세요.','Copy failed. Select prompt text manually.'));ta.remove();return}ta.remove()}recordAction(x,'copy');submitGlobal(x,'copy');addRecent(x.id);showToast(tr('프롬프트를 복사했습니다.','Prompt copied.'));return true}
function renderCategories(){const ids=new Set(data.map(x=>x.category));$('categories').replaceChildren();Object.keys(categories).filter(c=>c==='all'||ids.has(c)).forEach(c=>{const b=el('button',category===c?'selected':'',catName(c));b.setAttribute('aria-pressed',String(category===c));b.onclick=()=>{category=c;page=1;renderCategories();render();syncModelLink()};$('categories').append(b)})}
function ratioMatches(x,wanted){if(!wanted)return true;if(wanted==='unknown')return !x;if(!x)return false;const [w,h]=x.split(':').map(Number);if(wanted==='portrait')return w<h;if(wanted==='landscape')return w>h;if(wanted==='other')return !['9:16','16:9','1:1','4:3','3:4','21:9','4:5','5:4','3:2','2:3'].includes(x);return x===wanted}
function qualityGroup(m){const n=Number(safe(m.resolution).split('×').map(Number).sort((a,b)=>a-b)[0]);return !n?'unknown':n<=480?'480':n<=720?'720':n<=1080?'1080':'2160'}
function getFilters(){return {q:$('search').value.trim().toLowerCase(),model:$('model').value,min:$('minLen').value,max:$('maxLen').value,ratio:$('ratio').value,method:$('method').value,source:$('source').value,resolution:$('resolution').value,sort:$('sort').value,unknownDur:Boolean($('durationChips').querySelector('button.selected[data-unknown]'))}}
// Shuffle order used only when the visitor picks the explicit "랜덤 / Random" sort option.
// Default first screen stays on 최신순 (latest); built once per page load so paging stays stable.
function shuffleList(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=list[i];list[i]=list[j];list[j]=t}return list}
function buildRandomOrder(){
 const ids=shuffleList(data.map(x=>x.id));randomRank=new Map(ids.map((id,i)=>[id,i]));
 randomPool=new Set(data.filter(x=>{const tags=collectionIndex[x.id]||[];return tags.includes('realistic-women')||tags.includes('girlfriend-pov')||tags.includes('face-closeup')}).map(x=>x.id))
}
function sortFiltered(list,f,hint){
 if(popularitySorts.has(f.sort)&&globalReady)list.sort((a,b)=>scoreFor(b,f.sort)-scoreFor(a,f.sort)||(homeRank.get(a.id)??1000)-(homeRank.get(b.id)??1000)||(b.date||'').localeCompare(a.date||''));if(f.sort==='featured'){const rank=collection&&collection!=='muse-video-2'||f.model==='Muse Video'?museRank:homeRank;list.sort((a,b)=>f.model==='Muse Video 2'?Number(b.source==='mofamuse2')-Number(a.source==='mofamuse2')||(a.source==='mofamuse2'&&b.source==='mofamuse2'?0:(rank.get(a.id)??1000)-(rank.get(b.id)??1000)):(rank.get(a.id)??1000)-(rank.get(b.id)??1000))}if(f.sort==='my')list.sort((a,b)=>myScore(b)-myScore(a)||(activity[b.id]?.last||0)-(activity[a.id]?.last||0));if(f.sort==='title')list.sort((a,b)=>a.title.localeCompare(b.title));else if(f.sort==='latest')list.sort((a,b)=>(b.date||'').localeCompare(a.date||''));else if(f.sort==='short'||f.sort==='long')list.sort((a,b)=>{const av=durationValue(a,hint),bv=durationValue(b,hint);if(av==null)return bv==null?0:1;if(bv==null)return -1;return f.sort==='short'?av-bv:bv-av});
}
function applyFilters(){const f=getFilters(),hint=$('hintLen').checked;const tokens=f.q.split(/\s+/).filter(Boolean),preset=Boolean($('durationChips').querySelector('button.selected')),full=$('fullSearch').checked&&fullSearchReady;
 filtered=data.filter(x=>{if(savedOnly&&!saved.has(x.id))return false;if(shelfMode==='favs'&&!isFav(x.id))return false;if(shelfMode==='recent'&&!inRecent(x.id))return false;if(collection&&!(collectionIndex[x.id]||[]).includes(collection))return false;if(category!=='all'&&x.category!==category)return false;if(f.model&&x.model!==f.model)return false;if(f.source&&x.source!==f.source)return false;const m=mediaMeta(x);if(!ratioMatches(m.ratio,f.ratio))return false;if(f.method&&(f.method==='unknown'?!!x.mode:x.mode!==f.method))return false;if(f.resolution&&qualityGroup(m)!==f.resolution)return false;
 if(f.unknownDur&&m.duration!=null)return false;if(f.min!==''||f.max!==''){const raw=durationValue(x,hint),d=raw==null?null:preset?Math.round(raw):raw;if(d==null||f.min!==''&&d<Number(f.min)||f.max!==''&&d>Number(f.max))return false}
 if(tokens.length){const blob=x.searchBlob,fullBlob=full?(fullPromptIndex.get(x.promptKey)||''):'';return tokens.every(q=>blob.includes(q)||fullBlob.includes(q))}return true});
 if(f.sort==='random')filtered.sort((a,b)=>(randomRank.get(a.id)??1e9)-(randomRank.get(b.id)??1e9));
 else sortFiltered(filtered,f,hint);
 if(shelfMode==='recent'){const rank=new Map(recent.map((r,i)=>[r.id,i]));filtered.sort((a,b)=>(rank.get(a.id)??1e9)-(rank.get(b.id)??1e9))}
}
function setPreview(video,x,preload='metadata'){if(video.dataset.loaded)return;video.dataset.loaded='true';video.preload=preload;video.src=x.video;video.addEventListener('loadedmetadata',()=>saveMeta(x,video),{once:true});video.addEventListener('error',()=>{video.style.visibility='hidden'},{once:true});video.load()}
function queuePreview(video,x,media){
 if(video.dataset.queued||video.dataset.loaded||isXEmbed(x)||navigator.connection?.saveData)return;
 video.dataset.queued='1';previewQueue.push({video,x,media});pumpPreviews();
}
function pumpPreviews(){
 while(previewRunning<3&&previewQueue.length){
  const {video,x,media}=previewQueue.shift();if(!media.isConnected||video.dataset.loaded)continue;
  previewRunning++;let done=false,timer;const finish=()=>{if(done)return;done=true;clearTimeout(timer);previewRunning--;pumpPreviews()};
  video.addEventListener('loadedmetadata',()=>{try{video.currentTime=Math.min(.45,video.duration/3)}catch{}},{once:true});
  video.addEventListener('loadeddata',finish,{once:true});video.addEventListener('error',finish,{once:true});
  timer=setTimeout(()=>{if(video.readyState<2&&!media.matches(':hover')){video.removeAttribute('src');video.load();delete video.dataset.loaded}finish()},6500);
  setPreview(video,x,'metadata');
 }
}
function card(x){let m=mediaMeta(x);const article=el('article','video-card'+(m.ratio&&Number(m.ratio.split(':')[0])<Number(m.ratio.split(':')[1])?' portrait-card':''));article.dataset.id=x.id;
 const media=el('div','media');media.tabIndex=0;media.setAttribute('role','button');media.setAttribute('aria-label',tr(isImage(x)?'이미지 보기: ':'영상 보기: ',isImage(x)?'View image: ':'Watch video: ',isImage(x)?'画像を見る: ':'動画を見る: ')+x.title);media.addEventListener('click',()=>openDetail(x,true));media.addEventListener('keydown',e=>{if(e.target===media&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openDetail(x,true)}});
 const fallback=el('div','media-fallback',x.model);media.append(fallback);
 const image=isImage(x);const video=image?null:el('video');
 if(image){const res=el('img');res.src=x.video;res.alt=x.title;res.loading='lazy';res.decoding='async';res.onerror=()=>{if(x.poster&&res.src!==x.poster)res.src=x.poster;else res.remove()};media.append(res)}
 else{
  video.muted=true;video.playsInline=true;video.preload='none';video.setAttribute('aria-hidden','true');
  if(x.poster){const img=el('img');img.src=x.poster;img.alt='';img.loading='lazy';img.decoding='async';img.onerror=()=>{img.remove();queuePreview(video,x,media)};media.append(img)}
  media.append(video);video.style.visibility='hidden';video.addEventListener('loadeddata',()=>{video.style.visibility='visible';if(!media.matches(':hover'))video.pause()});
  const play=el('span','play-circle','▶');play.setAttribute('aria-hidden','true');media.append(play);
 }
 const info=el('div','media-tags');info.append(el('span','ratio',m.ratio||tr('비율 ?','Ratio ?')),el('span','duration',durationLabel(x)));media.append(info);
 const heart=el('button','heart'+(saved.has(x.id)?' on':''),saved.has(x.id)?'★':'☆');heart.setAttribute('aria-label',tr('내 저장함','Bookmark'));heart.title=memberShelf?tr('계정에 저장','Save to account'):tr('이 브라우저에 저장','Save on this browser');heart.setAttribute('aria-pressed',String(saved.has(x.id)));heart.onclick=e=>{e.stopPropagation();toggleSave(x.id)};media.append(heart);
 const fav=el('button','mp-fav'+(isFav(x.id)?' on':''),isFav(x.id)?'♥':'♡');fav.type='button';fav.dataset.favId=x.id;fav.setAttribute('aria-pressed',String(isFav(x.id)));const favLabel=isFav(x.id)?tr('찜 해제','Remove from favorites','お気に入りから外す'):tr('찜하기','Save to favorites','お気に入りに追加');fav.setAttribute('aria-label',favLabel+' · '+x.title);fav.title=favLabel;fav.onclick=e=>{e.stopPropagation();toggleFav(x.id)};media.append(fav);
 // Remote media are loaded only for visible cards without a poster, or on hover.
 if(video&&!x.poster&&!isXEmbed(x)){media._preview=()=>queuePreview(video,x,media);observer?.observe(media)}
 let hoverTimer;if(video){media.addEventListener('pointerenter',e=>{if(e.pointerType==='touch'||isXEmbed(x)||navigator.connection?.saveData||matchMedia('(prefers-reduced-motion: reduce)').matches)return;hoverTimer=setTimeout(()=>{setPreview(video,x,'metadata');video.play().then(()=>video.style.visibility='visible').catch(()=>{})},420)});media.addEventListener('pointerleave',()=>{clearTimeout(hoverTimer);video.pause();if(x.poster)video.style.visibility='hidden'})}
 const body=el('div','card-info');const title=el('button','card-title',x.title);title.title=x.title;title.onclick=()=>openDetail(x);
 const meta=el('div','card-meta');meta.append(el('span','model-badge',x.model),el('span','',catName(x.category)));body.append(meta,title);
 const excerpt=x.promptPreview||x.prompt||'';if(excerpt){const snippet=el('button','prompt-preview',excerpt);const previewLabel=el('span','prompt-preview-label',tr('원문 미리보기','Prompt preview'));body.append(previewLabel);snippet.type='button';snippet.title=tr('전체 프롬프트 보기','Read full prompt');snippet.onclick=()=>openDetail(x);body.append(snippet)}else{body.append(el('p','prompt-preview empty-preview',tr('프롬프트 상세 보기','View prompt details')))};
 const bottom=el('div','card-bottom');const source=el('span','card-source',sources[x.source]?.name||x.source);source.title=source.textContent;body.append(source,engagement(x));
 const op=el('button','open-card',x.source==='mofamuse2'?tr('상세 보기','View details'):tr('원문 보기','Read prompt'));op.type='button';op.onclick=()=>openDetail(x);const cp=el('button','copy-card',isExternal(x)?originalLabel(x):tr('프롬프트 복사','Copy prompt'));cp.type='button';cp.onclick=async()=>{if(isExternal(x)){copyPrompt(x);return}const label=cp.textContent;cp.disabled=true;cp.textContent=tr('복사 중…','Copying…');try{const ok=await copyPrompt(x);cp.textContent=ok?tr('✓ 복사 완료','✓ Copied'):label;if(ok)setTimeout(()=>{if(cp.isConnected)cp.textContent=label},1800)}finally{cp.disabled=false}};bottom.append(op,cp);body.append(bottom);article.append(media,body);return article
}
function renderPagination(){const p=$('pagination');p.replaceChildren();let last=Math.max(1,Math.ceil(filtered.length/pageSize));if(last<2)return;const make=(label,n,current=false,disabled=false)=>{let b=el('button',current?'current':'',label);b.disabled=disabled;b.setAttribute('aria-label',tr('페이지 ','Page ')+n);if(current)b.setAttribute('aria-current','page');b.onclick=()=>{page=n;render();$('resultsHeading').scrollIntoView({behavior:'smooth',block:'start'})};p.append(b)};make(tr('이전','Prev'),Math.max(1,page-1),false,page===1);
 const ns=[...new Set([1,...Array.from({length:5},(_,i)=>page-2+i).filter(n=>n>1&&n<last),last])].sort((a,b)=>a-b);ns.forEach((n,i)=>{if(i&&n-ns[i-1]>1)p.append(el('span','','…'));make(n,n,n===page)});make(tr('다음','Next'),Math.min(last,page+1),false,page===last)}
function render(){if(!data.length)return;syncQuickModels();syncCollections();applyFilters();const last=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.min(page,last);$('resultsHeading').textContent=shelfMode==='favs'?tr('찜한 프롬프트','Favorite prompts','お気に入りプロンプト'):shelfMode==='recent'?tr('최근 복사한 프롬프트','Recently copied prompts','最近コピーしたプロンプト'):savedOnly?tr('저장한 프롬프트','Saved prompts'):collection?collectionName(collection):category==='all'?tr('프롬프트 탐색','Explore prompts'):catName(category);
 $('matchCount').textContent=lang==='ja'?fmt(filtered.length)+'件の動画 · 全'+fmt(data.length)+'件':tr(fmt(filtered.length)+'개 영상 · 전체 '+fmt(data.length)+'개',fmt(filtered.length)+' videos · '+fmt(data.length)+' total');
 if(shelfMode==='favs'&&!filtered.length&&!favs.length){$('emptyTitle').textContent=tr('아직 찜한 프롬프트가 없어요','No favorite prompts yet','お気に入りはまだありません');$('emptyText').textContent=tr('카드의 ♡를 눌러 여기에 모아 보세요.','Tap ♡ on any card to keep it here.','カードの ♡ を押すとここに集められます。')}else if(shelfMode==='recent'&&!filtered.length&&!recent.length){$('emptyTitle').textContent=tr('최근 복사한 프롬프트가 없어요','No recently copied prompts','最近コピーしたプロンプトはありません');$('emptyText').textContent=tr('프롬프트를 복사하면 여기에 최근 20개까지 자동 저장됩니다.','Copied prompts show up here automatically (last 20).','プロンプトをコピーすると直近20件までここに自動保存されます。')}else{$('emptyTitle').textContent=tr('검색 결과가 없습니다.','No matching videos');$('emptyText').textContent=(collection&&!(collectionCounts.get(collection)||0)||$('model').value==='Muse Video 2'&&!modelCounts.has('Muse Video 2'))?tr('영상과 복사 가능한 원문이 함께 확인된 자료가 아직 없습니다.','No copyable source prompt and video pairs yet.'):tr('검색어 또는 필터를 변경해 보세요.','Try adjusting the search or filters.')}$('emptyGuide').hidden=true;$('empty').hidden=filtered.length>0;$('grid').hidden=filtered.length===0;
 observer?.disconnect();previewQueue=[];previewCount=0;observer='IntersectionObserver'in window?new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target._preview?.();observer.unobserve(e.target)}}),{rootMargin:'100px'}):null;
 const grid=$('grid');grid.classList.toggle('prompt-layout',viewMode==='prompt');$('galleryView').setAttribute('aria-pressed',String(viewMode==='gallery'));$('promptView').setAttribute('aria-pressed',String(viewMode==='prompt'));grid.classList.toggle('portrait-layout',['realistic-women','girlfriend-pov','face-closeup','smartphone'].includes(collection)||['9:16','portrait','3:4','4:5','2:3'].includes($('ratio').value));grid.replaceChildren();const visible=filtered.slice((page-1)*pageSize,page*pageSize);visible.forEach(x=>grid.append(card(x)));for(const x of visible)updatePopularity(x.id);
 const f=getFilters(),ch=$('activeFilters');ch.replaceChildren();const pills=[];if(shelfMode==='favs')pills.push('♡ '+tr('찜한 목록','Favorites','お気に入り'));if(shelfMode==='recent')pills.push('↺ '+tr('최근 복사','Recent copies','最近コピー'));if(f.q)pills.push('“'+f.q+'”');if(f.model)pills.push(f.model);if(f.unknownDur)pills.push(tr('길이 미확인','Unknown length'));if(f.min!==''||f.max!=='')pills.push((f.min||'0')+'–'+(f.max||'∞')+tr('초','s'));if(f.ratio)pills.push($('ratio').selectedOptions[0]?.textContent||f.ratio);if(f.method)pills.push(f.method);if(f.source)pills.push(sources[f.source].name);if(f.resolution)pills.push(f.resolution+('unknown'===f.resolution?'':'p'));if(collection)pills.push(collectionName(collection));if(category!=='all')pills.push(catName(category));pills.forEach(s=>ch.append(el('span','',s)));$('applyFilters').textContent=lang==='ja'?fmt(filtered.length)+'件の結果を見る':tr(fmt(filtered.length)+'개 결과 보기','Show '+fmt(filtered.length)+' results');$('filterMobile').textContent=tr('필터','Filters')+(pills.length?' '+pills.length:'');$('filterMobile').classList.toggle('has-filters',!!pills.length);
 renderPagination();updateNav();syncShelfTabs();mpDraw();
}
function reset(){$('fullSearch').checked=true;$('fullSearchStatus').textContent='';['search','model','minLen','maxLen','ratio','method','source','resolution'].forEach(id=>$(id).value='');$('hintLen').checked=false;sortTouched=false;$('sort').value='latest';$('durationChips').querySelectorAll('button').forEach((e,i)=>e.classList.toggle('selected',i===0));category='all';collection='';shelfMode='';page=1;renderCategories();render();syncModelLink()}
function showDetailMeta(x){const m=mediaMeta(x);$('detailMeta').textContent=[durationLabel(x),m.ratio||tr('비율 미확인','Ratio unknown'),m.resolution||tr('해상도 미확인','Resolution unknown'),catName(x.category),x.mode||tr('제작 방식 미확인','Mode unknown')].join(' · ')}
function updateDetailSave(){$('saveDetail').textContent=saved.has(active.id)?tr('★ 저장됨','★ Saved'):tr('☆ 저장','☆ Save');$('saveDetail').setAttribute('aria-pressed',String(saved.has(active.id)))}
function showPromptVariant(){if(!activePrompt||!active)return;if(activePrompt.external){$('promptLabel').textContent=active.source==='mofamuse2'?tr('장면 요약','Scene summary'):tr('공식 영상 예시','Official clip example');$('promptSub').textContent=active.source==='mofamuse2'?tr('공개 프롬프트 · 원문 링크에서 확인','Published prompt · open the source to read'):tr('요약 · 원문은 공식 출처에서 확인','Summary · exact prompt on official source');$('promptText').textContent=activePrompt.en||'';updateRemixPreview();return}const o=activeVariant==='original'&&activePrompt.original;$('promptText').textContent=o?activePrompt.original:activePrompt.en;$('variantEn').classList.toggle('selected',!o);$('variantOriginal').classList.toggle('selected',!!o);const langNames=lang==='ja'?{'Chinese':'中国語','English':'英語','Japanese':'日本語','Chinese + English':'中国語・英語'}:{'Chinese':'중국어','English':'영어','Japanese':'일본어','Chinese + English':'중국어 · 영어'};$('promptLabel').textContent=activePrompt.language?tr('원문 프롬프트','Original prompt')+' · '+(lang==='ko'||lang==='ja'?langNames[activePrompt.language]||activePrompt.language:activePrompt.language):o?(lang==='ja'&&active.source==='muse'?'中国語版':tr(active.source==='muse'?'중문 버전':'원문 프롬프트',active.source==='muse'?'Chinese version':'Original prompt')):tr('영어 프롬프트','English prompt');$('promptSub').textContent=activePrompt.original?tr('출처 제공 언어 버전','Source-provided language version'):tr('공개 자료 원문','Original published text');updateRemixPreview()}
$('variantEn').onclick=()=>{activeVariant='en';showPromptVariant()};$('variantOriginal').onclick=()=>{activeVariant='original';showPromptVariant()};
function xWidget(){if(window.twttr?.widgets?.createTweet)return Promise.resolve(window.twttr);if(xWidgetPromise)return xWidgetPromise;xWidgetPromise=new Promise((resolve,reject)=>{let script=document.createElement('script');script.src='https://platform.x.com/widgets.js';script.async=true;script.charset='utf-8';let timer=setTimeout(()=>{script.remove();reject(Error('X widget timeout'))},12000);script.onload=()=>{clearTimeout(timer);if(window.twttr?.widgets?.createTweet)resolve(window.twttr);else if(window.twttr?.ready)window.twttr.ready(w=>resolve(w));else reject(Error('X widget unavailable'))};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('X widget could not load'))};document.head.append(script)}).catch(e=>{xWidgetPromise=null;throw e});return xWidgetPromise}
function resetXEmbed(x){
 xLoadToken++;const on=isXEmbed(x),im=isImage(x),wrap=$('xEmbed'),p=$('player'),ip=$('imagePlayer');wrap.hidden=!on;p.hidden=on||im;ip.hidden=!im;if(im){ip.src=x.video;ip.alt=x.title||''}else ip.removeAttribute('src');p.closest('.player-frame').classList.toggle('embed-mode',on);$('xEmbedHost').replaceChildren();$('xEmbedStatus').textContent='';$('xEmbedIntro').hidden=false;$('xEmbedLoad').disabled=false;$('xEmbedLoad').textContent=tr('X 영상 불러오기','Load X video');$('xEmbedTitle').textContent=tr('X 원본 영상','Original X video');$('xEmbedNotice').textContent=tr('X 공식 게시물을 불러오면 X에 접속 정보가 전달될 수 있습니다.','Loading this official X post may share connection information with X.');$('xEmbedOpen').textContent=tr('X 원본 게시물 열기','Open original X post');
 if(on){$('xEmbedOpen').href=x.sourceUrl;$('xEmbedPoster').hidden=!x.poster;if(x.poster)$('xEmbedPoster').src=x.poster;else $('xEmbedPoster').removeAttribute('src');$('xEmbedPoster').onerror=()=>{$('xEmbedPoster').hidden=true};$('directLink').href=x.sourceUrl;$('directLink').textContent=tr('X에서 영상 보기','Watch on X')}else{$('xEmbedPoster').removeAttribute('src');$('directLink').textContent=isImage(x)?tr('이미지 파일','Image file'):tr('영상 파일','Video file')}
}
$('xEmbedLoad').onclick=async()=>{const x=active,id=x?.sourceUrl?.match(/\/status\/(\d+)/)?.[1];if(!x||!id)return;const token=++xLoadToken;$('xEmbedLoad').disabled=true;$('xEmbedStatus').textContent=tr('X 게시물을 불러오는 중…','Loading X post…');const target=el('div','x-embed-target');$('xEmbedHost').replaceChildren(target);try{const w=await xWidget();if(token!==xLoadToken)return;const post=await Promise.race([w.widgets.createTweet(id,target,{theme:'dark',dnt:true,conversation:'none',align:'center',width:550}),new Promise((_,reject)=>setTimeout(()=>reject(Error('X post timeout')),15000))]);if(token!==xLoadToken)return;if(!post)throw Error('X post unavailable');$('xEmbedIntro').hidden=true;$('xEmbedStatus').textContent=''}catch(e){if(token!==xLoadToken)return;$('xEmbedHost').replaceChildren();$('xEmbedLoad').disabled=false;$('xEmbedStatus').textContent=tr('이 환경에서 X 임베드가 제한됩니다. 원본 게시물을 열어 확인해 주세요.','X embeds are unavailable here. Open the original post instead.')}};
/* "Open in <tool>" — reads the single config map in tool-links.js (window.DX_TOOL_LINKS). */
function toolFor(model){const c=window.DX_TOOL_LINKS;if(!c||!c.tools||!c.models)return null;const k=c.models[model],t=k?c.tools[k]:null;return t&&t.url?{id:k,name:t.name||k,url:t.url,affiliate:!!t.affiliate}:null}
function renderToolOpen(x){const a=$('toolOpen');if(!a)return;const t=x?toolFor(x.model):null;if(!t){a.hidden=true;a.removeAttribute('href');a.replaceChildren();return}const k=el('span','mp-tool-open-k');k.append('Open in ',el('b','',t.name),' ↗');a.replaceChildren(k,el('small','mp-tool-open-note',tr('공식 모델 사이트에서 이 프롬프트로 생성','Generate with this prompt on the official site')));a.href=t.url;a.target='_blank';a.rel=t.affiliate?'sponsored nofollow noopener noreferrer':'noopener noreferrer';a.dataset.tool=t.id;a.hidden=false;a.setAttribute('aria-label',lang==='ja'?'Open in '+t.name+' — 公式サイトを新しいタブで開く':tr('Open in '+t.name+' — 공식 사이트 새 창에서 열기','Open in '+t.name+' — opens the official site in a new tab'))}
function openDetail(x,playVideo=false){mpExtras(x);$('comparePrompt').hidden=data.filter(y=>y.promptKey===x.promptKey).length<2;active=x;activePlayed=false;recordAction(x,'open');activePrompt=null;activeVariant='en';const p=$('player');$('detailModel').textContent=x.model;$('detailTitle').textContent=x.title;renderToolOpen(x);$('videoLabel').textContent=isImage(x)?tr('생성 이미지','Generated image'):tr('생성 영상','Generated video');showDetailMeta(x);$('promptLabel').textContent=tr('프롬프트','Prompt');$('promptSub').textContent=tr('공개 자료 불러오는 중','Loading source text');$('promptText').textContent=tr('프롬프트 불러오는 중…','Loading prompt…');$('promptVariants').hidden=true;$('copyBtn').disabled=true;$('copyBtn').textContent=isExternal(x)?originalLabel(x):tr('프롬프트 복사','Copy prompt');$('editPrompt').hidden=isExternal(x);$('promptTags').replaceChildren(...(x.tags||[]).map(t=>el('span','',t)));$('detailSource').textContent=sources[x.source].credit+(x.author?' · '+x.author:'')+' · '+sources[x.source].license;$('sourceLink').href=x.sourceUrl||x.pageUrl;$('pageLink').href=x.pageUrl;$('directLink').href=x.video;$('openVideo').href=x.video;$('referenceLink').hidden=!x.reference;if(x.reference)$('referenceLink').href=x.reference;$('playError').hidden=true;$('copyBtn').onclick=()=>copyPrompt(x);$('saveDetail').onclick=()=>toggleSave(x.id);updateDetailSave();updateDetailFav();resetRemix();$('detailEngagement').replaceChildren(engagement(x,true));updatePopularity(x.id);
 resetXEmbed(x);const ratio=mediaMeta(x).ratio||'';p.closest('.player-frame').classList.toggle('portrait-player',!isXEmbed(x)&&Number(ratio.split(':')[0])<Number(ratio.split(':')[1]));p.pause();if(isXEmbed(x)||isImage(x)){p.removeAttribute('src');p.removeAttribute('poster');p.load()}else{p.poster=x.poster||'';p.src=x.video;p.load()}if(!$('detail').open)$('detail').showModal();if(playVideo&&!isXEmbed(x)&&!isImage(x))p.play().catch(()=>{});history.replaceState(null,'','#video='+encodeURIComponent(x.id));getPrompt(x).then(pt=>{if(active?.id!==x.id)return;activePrompt=pt;$('promptVariants').hidden=!pt.original;$('copyBtn').disabled=false;showPromptVariant()}).catch(()=>{if(active?.id===x.id){$('promptText').textContent=tr('프롬프트를 불러오지 못했습니다. 원본 출처를 확인해 주세요.','Could not load prompt. See original source.');updateRemixPreview()}})
}
$('player').addEventListener('loadedmetadata',()=>{if(active)saveMeta(active,$('player'))});$('player').addEventListener('playing',()=>{if(active&&!activePlayed){activePlayed=true;recordAction(active,'play')}});$('player').addEventListener('error',()=>{if(active&&!isXEmbed(active))$('playError').hidden=false});
const REMIX_CAM={'static':'static camera, locked-off shot','dolly-in':'slow dolly in, push-in shot','pan':'smooth horizontal pan','orbit':'orbiting camera around the subject','crane':'crane shot, rising camera movement','handheld':'handheld camera, natural shake','tracking':'tracking shot, camera follows the subject'};
const REMIX_LIGHT={'golden-hour':'golden hour lighting, warm low sun','neon-cyber':'neon cyber lighting, cyan and magenta glow','studio-soft':'soft studio lighting, gentle diffused light','dramatic-rim':'dramatic rim lighting, strong edge backlight','natural-daylight':'natural daylight, soft daylight'};
const REMIX_STYLE={'cinematic':'cinematic style, filmic look, shallow depth of field','minimal':'minimalist style, clean composition','anime':'anime style, cel-shaded illustration','documentary':'documentary style, candid realistic footage','commercial':'commercial style, polished ad look'};
function remixBase(){
 if(activePrompt)return (activeVariant==='original'&&activePrompt.original?activePrompt.original:activePrompt.en)||'';
 const t=($('promptText').textContent||'').trim();
 const loading=lang==='ja'?'プロンプトを読み込み中…':tr('프롬프트 불러오는 중…','Loading prompt…');
 const failed=lang==='ja'?'プロンプトを読み込めませんでした。元の出典を確認してください。':tr('프롬프트를 불러오지 못했습니다. 원본 출처를 확인해 주세요.','Could not load prompt. See original source.');
 return t&&t!==loading&&t!==failed&&t!==tr('프롬프트','Prompt')?t:'';
}
function remixText(){
 const base=remixBase().trim();
 const subject=$('remixSubject').value.trim().replace(/\.+$/,'');
 const bits=[];
 const cam=REMIX_CAM[$('remixCam').value],light=REMIX_LIGHT[$('remixLight').value],style=REMIX_STYLE[$('remixStyle').value],ratio=$('remixRatio').value;
 if(cam)bits.push('Camera: '+cam);if(light)bits.push('Lighting: '+light);if(style)bits.push('Style: '+style);if(ratio)bits.push('Aspect ratio: '+ratio);
 let out='';if(subject)out+='Subject: '+subject+'. ';
 out+=base;
 if(bits.length)out+=(out?'\n\n':'')+bits.join('. ')+'.';
 return out.trim();
}
function updateRemixPreview(){
 const pv=$('remixPreview');if(!pv)return;
 const txt=remixText();pv.textContent=txt||tr('조합할 원문을 불러오는 중…','Loading the source prompt…','組み合わせる原文を読み込み中…');
 $('remixCopy').disabled=!txt;
}
function resetRemix(){if(!$('remixBox'))return;$('remixSubject').value='';['remixCam','remixLight','remixRatio','remixStyle'].forEach(id=>$(id).value='');updateRemixPreview()}
async function writeClipboard(txt){try{await navigator.clipboard.writeText(txt);return true}catch{const ta=el('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';(document.querySelector('dialog[open]')||document.body).append(ta);ta.select();try{if(!document.execCommand('copy'))throw Error();return true}catch{return false}finally{ta.remove()}}}
function initRemix(){
 const box=$('remixBox');if(!box)return;
 ['remixSubject','remixCam','remixLight','remixRatio','remixStyle'].forEach(id=>{$(id).addEventListener('input',updateRemixPreview);$(id).addEventListener('change',updateRemixPreview)});
 $('remixReset').onclick=()=>resetRemix();
 $('remixCopy').onclick=async()=>{
  const txt=remixText();if(!txt){showToast(tr('복사할 원문이 없습니다. 원문을 확인해 주세요.','No prompt to copy. See the source.','コピーできる原文がありません。原文を確認してください。'));return}
  if(!await writeClipboard(txt)){showToast(tr('조합본을 복사하지 못했습니다.','Could not copy the combined prompt.','組み合わせをコピーできませんでした。'));return}
  if(active){recordAction(active,'copy');submitGlobal(active,'copy');addRecent(active.id,true)}
  showToast(tr('조합본을 복사했습니다.','Combined prompt copied.','組み合わせをコピーしました。'));
 };
}
const JA_DX={"프로젝트":"プロジェクト","AI 프롬프트":"AIプロンプト","서비스 홍보":"サービス宣伝","개발자 커뮤니티":"開発者コミュニティ","게임 · 앱":"ゲーム・アプリ","3D 세계 지도":"3D世界地図","디자인 스타일 · DESIGN.md":"デザインスタイル · DESIGN.md","운영 채널":"運営チャンネル","Apps & Games":"Apps & Games","출시 게임·앱 구경하기":"リリース済みゲーム・アプリを見る","오락실 미니게임 4종":"アーケードミニゲーム4種","설치 없이 브라우저에서 바로":"インストール不要、ブラウザですぐ","글로벌 1,000+ 채널 마케팅":"グローバル1,000+チャンネルへマーケティング","웹 디자인 스타일 752종 · DESIGN.md 복사":"Webデザインスタイル752種 · DESIGN.mdコピー","AI 영상·서비스 만드셨나요?":"AI動画・サービスを作りましたか？","5만 원 랜딩 제작 →":"5万ウォンでランディングページ制作 →","글로벌 1,000+ 채널 마케팅 →":"グローバル1,000+チャンネルへマーケティング →","TOP 50 PDF 팩 ($7) ↗":"TOP 50 PDFパック ($7) ↗","스폰서 자리 비어 있음 · AI 툴 / 앱 / 서비스를 노출하세요 (월 $49 · 1자리 단독)":"スポンサー枠 空きあり · AIツール / アプリ / サービスを掲載しませんか（月$49 · 独占1枠）","광고 문의 →":"広告の問い合わせ →","새 프롬프트 · 신작 웹게임 · 무료 자료만 가끔 보내드려요":"新しいプロンプト・新作Webゲーム・無料素材だけをたまにお届けします","알림 받기":"通知を受け取る","이메일 주소":"メールアドレス"};
const NEWS_JA={"알림 신청 완료! 새 소식이 생기면 가끔만 보내드려요. (해지는 메일 회신으로)":"登録完了！新しいお知らせができたときだけ、たまにお送りします。（配信停止はメールへ返信）","이미 구독 중이에요. 새 소식이 생기면 보내드릴게요.":"すでに登録済みです。新しいお知らせができたらお送りします。","이메일 주소를 확인해 주세요.":"メールアドレスを確認してください。","잠시 후 다시 시도해 주세요.":"しばらくしてからもう一度お試しください。"};
function applyJAStatic(){
 if(lang!=='ja')return;
 document.querySelectorAll('[data-dx-ko][data-dx-en]').forEach(n=>{if(n.id==='mpSponsorStats'&&n.dataset.dxJa){n.textContent=n.dataset.dxJa;return}const j=JA_DX[n.dataset.dxKo];if(j)n.textContent=j});
 const ni=document.querySelector('.dx-news-input');if(ni){ni.setAttribute('placeholder','メールアドレス');ni.setAttribute('aria-label','メールアドレス')}
 document.querySelectorAll('[data-news-msg]').forEach(msg=>{if(msg.textContent&&NEWS_JA[msg.textContent])msg.textContent=NEWS_JA[msg.textContent]});
}
new MutationObserver(()=>{if(lang==='ja')setTimeout(applyJAStatic,0)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
function watchNewsMsg(){document.querySelectorAll('[data-news-msg]').forEach(msg=>{new MutationObserver(()=>{if(lang==='ja'&&msg.textContent&&NEWS_JA[msg.textContent])msg.textContent=NEWS_JA[msg.textContent]}).observe(msg,{childList:true,characterData:true,subtree:true})})}
window.addEventListener('storage',e=>{if(e.key==='dx_mp_favs_v1'){const f=readLocal('dx_mp_favs_v1',[]);favs=Array.isArray(f)?f.filter(id=>typeof id==='string'):[];syncShelfTabs();if(shelfMode==='favs')render()}else if(e.key==='dx_mp_recent_v1'){const r=readLocal('dx_mp_recent_v1',[]);recent=Array.isArray(r)?r.filter(x=>x&&typeof x.id==='string'&&typeof x.ts==='number').sort((a,b)=>b.ts-a.ts).slice(0,20):[];syncShelfTabs();if(shelfMode==='recent')render()}});
function closeDetail(){if($('detail').open)$('detail').close()}
$('detail').addEventListener('close',()=>{resetXEmbed(null);$('player').pause();$('player').removeAttribute('src');$('player').load();active=null;activePrompt=null;history.replaceState(null,'',location.pathname+location.search);if($('minLen').value||$('maxLen').value||$('ratio').value||$('resolution').value)render()});
$('shareDetail').onclick=async()=>{if(!active)return;const link=new URL(mpLink(active));try{await navigator.clipboard.writeText(link.href);showToast(tr('영상 링크를 복사했습니다.','Video link copied.'))}catch{showToast(tr('주소창의 링크를 복사해 주세요.','Copy the link from your address bar.'))}};
$('closeDetail').onclick=closeDetail;$('detail').addEventListener('click',e=>{if(e.target===$('detail'))closeDetail()});
function about(){let d=$('sourceStats');d.replaceChildren();Object.entries(sources).filter(([id])=>data.some(x=>x.source===id)).forEach(([id,s])=>{const row=el('div','source-line'),left=el('div');let name=el('a','',s.name);name.href=s.url;name.target='_blank';name.rel='noopener noreferrer';let l=el('a','',s.license);l.href=s.lic;l.target='_blank';l.rel='noopener noreferrer';let meta=el('small');meta.append(document.createTextNode(s.credit+' · '),l);left.append(name,meta);row.append(left,el('strong','',fmt(data.filter(x=>x.source===id).length)));d.append(row)});$('about').showModal()}
$('aboutBtn').onclick=about;$('footerAbout').onclick=about;$('closeAbout').onclick=$('closeAboutBottom').onclick=()=>$('about').close();
$('allNav').onclick=()=>{savedOnly=false;shelfMode='';page=1;render()};$('savedNav').onclick=()=>{savedOnly=true;shelfMode='';page=1;render()};$('resetFilters').onclick=$('emptyReset').onclick=reset;
document.querySelectorAll('#shelfTabs .mp-shelf-chip').forEach(b=>b.onclick=()=>{shelfMode=shelfMode===b.dataset.shelf?'':b.dataset.shelf;savedOnly=false;page=1;render()});
$('favDetail').onclick=()=>{if(active)toggleFav(active.id)};
$('search').addEventListener('input',()=>{clearTimeout(queryTimer);queryTimer=setTimeout(()=>{page=1;render();if($('fullSearch').checked&&$('search').value.trim())loadFullSearch()},120)});$('fullSearch').addEventListener('change',()=>{page=1;if($('fullSearch').checked&&$('search').value.trim()){loadFullSearch()}else{$('fullSearchStatus').textContent='';render()}});
['model','ratio','method','source','sort','hintLen','resolution'].forEach(id=>$(id).addEventListener('change',()=>{if(id==='model')collection='';if(id==='sort')sortTouched=true;page=1;render();if(id==='model')syncModelLink()}));
['minLen','maxLen'].forEach(id=>$(id).addEventListener('input',()=>{$('durationChips').querySelectorAll('button').forEach(b=>b.classList.remove('selected'));clearTimeout(queryTimer);queryTimer=setTimeout(()=>{page=1;render()},160)}));
$('durationChips').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('durationChips').querySelectorAll('button').forEach(e=>e.classList.toggle('selected',b===e));$('minLen').value=b.dataset.min;$('maxLen').value=b.dataset.max;page=1;render()});
function openFilters(){const sidebar=$('sidebar');sidebar.inert=false;sidebar.setAttribute('aria-hidden','false');sidebar.classList.add('open');$('shade').hidden=false;document.body.classList.add('filters-open');$('filterMobile').setAttribute('aria-expanded','true');$('closeFilters').focus({preventScroll:true})}
function closeFilters(){const sidebar=$('sidebar');sidebar.classList.remove('open');sidebar.setAttribute('aria-hidden','true');sidebar.inert=true;$('shade').hidden=true;document.body.classList.remove('filters-open');$('filterMobile').setAttribute('aria-expanded','false');$('filterMobile').focus({preventScroll:true})}
function changeView(mode){viewMode=mode;try{localStorage.setItem('mp-view',mode)}catch{};render()}
$('galleryView').onclick=()=>changeView('gallery');$('promptView').onclick=()=>changeView('prompt');$('applyFilters').onclick=closeFilters;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sidebar').classList.contains('open')){e.preventDefault();closeFilters()}if(e.key==='Tab'&&$('sidebar').classList.contains('open')){const items=[...$('sidebar').querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled])')].filter(x=>x.getClientRects().length);if(items.length){if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}}}});
$('filterMobile').onclick=openFilters;$('closeFilters').onclick=closeFilters;$('shade').onclick=closeFilters;document.querySelectorAll('#langGroup button').forEach(b=>b.onclick=()=>{if(b.dataset.lang===lang)return;lang=b.dataset.lang;if(data.length)setLanguage();else{try{localStorage.setItem('mp-lang',lang);localStorage.setItem('dxstudio.lang',lang)}catch{}location.reload()}});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)&&!$('detail').open&&!$('about').open){e.preventDefault();$('search').focus()}});
async function init(){try{const shelf=loadShelf();const [payload,index,verified]=await Promise.all([getCatalog(),fetch('data/collections-muse-20261218.json?v=20261221a').then(r=>{if(!r.ok)throw Error('Collection index unavailable');return r.json()}).catch(()=>({})),fetch('data/media-verified-20261218.json?v=20261221a').then(r=>r.ok?r.json():{}).catch(()=>({}))]);await shelf;collectionIndex=index;if(Array.isArray(payload)){data=payload}else{data=payload.rows.map(row=>Object.fromEntries(payload.fields.map((key,i)=>[key,row[i]])));data.forEach(x=>x.promptPreview=payload.previews[x.promptKey]||'')}for(const x of data)if(x.model==='Muse Video 2'&&x.source==='falofficial'){collectionIndex[x.id]=[...new Set([...(collectionIndex[x.id]||[]),'muse-video-2'])]}const includedIds=new Set(data.map(x=>x.id));for(const [id,tags] of Object.entries(collectionIndex))if(includedIds.has(id))for(const tag of tags)collectionCounts.set(tag,(collectionCounts.get(tag)||0)+1);allPromptFiles=[...new Set(data.map(x=>x.promptFile).filter(Boolean))];data.forEach(x=>{if(verified[x.id])Object.assign(x,verified[x.id]);const source=sources[x.source];if(source.dataset){x.video=mediaUrl(source.url+'/resolve/main',x.video);x.poster=mediaUrl(source.url+'/resolve/main',x.poster);x.reference=mediaUrl(source.url+'/resolve/main',x.reference);x.sourceUrl=x.sourceUrl||x.video.replace('/resolve/main/','/blob/main/');x.pageUrl=source.url}else{x.pageUrl=x.pageUrl||source.url}x.searchBlob=[x.title,x.model,x.model.startsWith('Muse ')?'뮤즈 뮤즈비디오 뮤즈이미지 Muse AI Meta Muse':'',x.promptPreview||x.prompt,x.promptZh||'',...(x.tags||[]),catName(x.category),categories[x.category]?.[1],categories[x.category]?.[0],source?.name,x.author,...(collectionIndex[x.id]||[]).flatMap(id=>collectionLabels[id]||[])].join(' ').toLowerCase();byId.set(x.id,x)});
 buildRandomOrder();$('totalNum').textContent=fmt(data.length);$('navCount').textContent=fmt(data.length);modelCounts=new Map();for(const x of data)modelCounts.set(x.model,(modelCounts.get(x.model)||0)+1);let models=[...modelCounts.keys()].sort((a,b)=>(a.startsWith('Muse ')?0:1)-(b.startsWith('Muse ')?0:1)||a.localeCompare(b));$('modelNum').textContent=fmt(models.length);$('sourceNum').textContent=fmt(new Set(data.map(x=>x.source)).size);models.forEach(model=>{let o=el('option','',model+' ('+fmt(modelCounts.get(model))+')');o.value=model;$('model').append(o)});const modelParam=new URLSearchParams(location.search).get('model');if(modelParam==='Muse Video 2'&&!modelCounts.has(modelParam)){let o=el('option','','Muse Video 2 (0)');o.value=modelParam;$('model').append(o);$('model').value=modelParam}else if(modelCounts.has(modelParam))$('model').value=modelParam;const collectionParam=new URLSearchParams(location.search).get('collection');if(collectionLabels[collectionParam]){collection=collectionParam;if(collection==='muse-video-2'&&!modelCounts.has('Muse Video 2')&&![...$('model').options].some(o=>o.value==='Muse Video 2')){const o=el('option','','Muse Video 2 (0)');o.value='Muse Video 2';$('model').append(o)}$('model').value=collection==='muse-video-2'?'Muse Video 2':''}const categoryParam=new URLSearchParams(location.search).get('category');if(categories[categoryParam])category=categoryParam;setLanguage();if($('fullSearch').checked&&$('search').value.trim())loadFullSearch();const hash=new URLSearchParams(location.hash.slice(1));const incoming=hash.get('video')||new URLSearchParams(location.search).get('video');if(incoming){const clean=new URL(location.href);clean.searchParams.delete('video');history.replaceState(null,'',clean.pathname+clean.search);if(byId.has(incoming))openDetail(byId.get(incoming));else showToast(tr('목록에서 제외된 영상입니다.','Video unavailable.'))}loadPopularity()
 }catch(e){$('matchCount').textContent=tr('전체 목록 로딩 실패 · 새로고침해 주세요.','Full catalog failed to load · refresh to retry.');console.error(e)}}
$('editPrompt').onclick=async()=>{if(!active)return;try{let p=await getPrompt(active);sessionStorage.setItem('motionprompt-edit',p[activeVariant]||p.en||p.original||'');location.href='studio/'}catch(e){showToast(tr('프롬프트를 불러올 수 없습니다.','Prompt could not load.'))}};
$('comparePrompt').onclick=()=>{if(!active)return;const items=data.filter(x=>x.promptKey===active.promptKey&&x.id!==active.id);const list=$('compareList');list.replaceChildren();for(const x of items){let b=el('button','compare-row',x.model+' · '+x.title);b.type='button';b.onclick=()=>{$('compareDialog').close();openDetail(x)};list.append(b)}if(items.length)$('compareDialog').showModal()};
$('closeCompare').onclick=()=>$('compareDialog').close();

// Discovery tools share the gallery's filtered data, original texts and public counters.
function mpButton(label,fn){const b=el('button','secondary',label);b.type='button';b.onclick=fn;return b}
function mpLink(x){return new URL(mpStatic.has(x.id)?'/prompts/v/'+encodeURIComponent(x.id)+'/':'/prompts/?video='+encodeURIComponent(x.id),location.origin).href}
const mpStatic=new Set(["goku-SD2_00006","av-223ab462d05e1f","av-2cf9808cece32d","av-3a5584c2eb555b","goku-SD2_11996","muse-15056525f3633a","muse-46ccca35e6042b","muse-4e662aaf8b0652","muse-516e13178b77d0","muse-b5eefa9dea8ca9","muse-befe996d5114ee","grok-ym-14207","grok-ym-14183","grok-ym-14182","grok-ym-14184","grok-ym-14185"]);
function mpRecent(x){try{const a=readLocal('mp-history',[]);localStorage.setItem('mp-history',JSON.stringify([{id:x.id,title:x.title,model:x.model},...a.filter(y=>y.id!==x.id)].slice(0,20)))}catch{}}
const mpBox=el('section','mp-discover'),mpBar=el('div','mp-actions'),mpList=el('div','mp-picks');
mpBox.append(mpBar,mpList);document.querySelector('.results-toolbar').before(mpBox);
let mpMode='';
function mpDraw(){
 const tabs=[['day',tr('24시간 TOP 10','24h Top 10')],['Muse Video','Muse'],['Grok Imagine Video','Grok'],['author',tr('제작자 순위','Creators')],['history',tr('최근 본 영상','History')]];
 mpBar.replaceChildren(mpButton(tr('쇼츠 보기','Shorts'),()=>mpStart(filtered)));
 for(const [key,name] of tabs){const b=mpButton(name,()=>{mpMode=mpMode===key?'':key;mpDraw()});b.setAttribute('aria-pressed',String(key===mpMode));mpBar.append(b)}
 const a=el('a','secondary',tr('작품 제보','Submit a video'));a.href='/partners/#submit';mpBar.append(a);
 mpList.replaceChildren();mpList.hidden=!mpMode;if(!mpMode)return;
 if(mpMode==='history'){
 const items=readLocal('mp-history',[]).map(x=>byId.get(x.id)).filter(Boolean);
 if(items.length)mpList.append(mpButton(tr('기록 지우기','Clear history'),()=>{try{localStorage.removeItem('mp-history')}catch{}mpDraw()}));
 items.forEach(x=>mpList.append(mpButton(x.title,()=>openDetail(x,true))));
 if(!items.length)mpList.textContent=tr('이 브라우저에서 본 영상이 없습니다.','No recent videos in this browser.');return}
 if(!globalReady){mpList.textContent=tr('인기 집계 연결 대기 중','Waiting for popularity data');return}
 const day=mpMode==='day',authors=mpMode==='author',scores=new Map();
 for(const [id,v] of globalCounts){const x=byId.get(id),score=day?v.day:v.week;if(!x||!(score>0)||(!authors&&!day&&x.model!==mpMode))continue;
 const key=authors?x.author?.trim():id;if(!key)continue;const item=scores.get(key)||{score:0,x};item.score+=score;scores.set(key,item)}
 const top=[...scores.entries()].sort((a,b)=>b[1].score-a[1].score).slice(0,10);
 mpList.append(el('small','',top.length?(day?tr('최근 24시간 · 인기 점수','24h · popularity score'):tr('최근 7일 · 인기 점수','7 days · popularity score')):tr('이 기간에 집계된 활동이 없습니다.','No activity for this period.')));
 top.forEach(([k,{x,score}],i)=>mpList.append(mpButton((i+1)+'. '+(authors?k:x.title)+' · '+score,()=>authors?mpStart(data.filter(y=>y.author?.trim()===k)):openDetail(x,true))));
}
const mpFeed=el('dialog','mp-feed'),mpHead=el('div','mp-actions'),mpStage=el('div','mp-stage'),mpFoot=el('div','mp-foot');
mpFeed.append(mpHead,mpStage,mpFoot);document.body.append(mpFeed);
let mpItems=[],mpIndex=0,mpY=null,mpLast=0;
function mpStop(){const v=mpStage.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}mpStage.replaceChildren()}
function mpStart(items){if(!items.length)return showToast(tr('검색 결과가 없습니다.','No matches'));mpItems=items.slice();mpIndex=0;mpFeed.showModal();mpNext(0)}
function mpNext(delta){
 if(!mpFeed.open||!mpItems[mpIndex+delta])return;
 mpStop();mpIndex+=delta;const x=mpItems[mpIndex];mpRecent(x);recordAction(x,'open');
 const prev=mpButton(tr('이전','Previous'),()=>mpNext(-1)),next=mpButton(tr('다음','Next'),()=>mpNext(1));prev.disabled=!mpIndex;next.disabled=mpIndex===mpItems.length-1;
 mpHead.replaceChildren(prev,el('span','',(mpIndex+1)+' / '+fmt(mpItems.length)),next,mpButton(tr('닫기','Close'),()=>mpFeed.close()));
 const detail=()=>{mpFeed.close();openDetail(x,false)};
 if(isXEmbed(x)){if(x.poster){const pic=el('img');pic.src=x.poster;pic.alt=x.title;mpStage.append(pic)}mpStage.append(mpButton(tr('상세에서 X 영상 열기','Open X video in details'),detail))}
 else if(isImage(x)){const pic=el('img');pic.src=x.video;pic.alt=x.title;pic.decoding='async';mpStage.append(pic)}
 else{const v=el('video');v.controls=true;v.muted=true;v.playsInline=true;v.loop=true;v.preload='metadata';if(x.poster)v.poster=x.poster;v.src=x.video;
 v.addEventListener('playing',()=>recordAction(x,'play'),{once:true});v.onerror=()=>{if(v.isConnected)mpStage.replaceChildren(mpButton(tr('재생 불가 · 원본 확인','Unavailable · see source'),detail))};mpStage.append(v);if(!navigator.connection?.saveData&&!matchMedia('(prefers-reduced-motion: reduce)').matches)v.play().catch(()=>{})}
 const copy=mpButton(tr('프롬프트 복사','Copy prompt'),async()=>{const ok=await copyPrompt(x);copy.textContent=ok?tr('복사 완료','Copied'):tr('상세에서 확인','Open details')});
 const save=mpButton(saved.has(x.id)?tr('저장됨','Saved'):tr('저장','Save'),async()=>{await toggleSave(x.id);save.textContent=saved.has(x.id)?tr('저장됨','Saved'):tr('저장','Save')});
 const row=el('div','mp-actions');row.append(copy,save,mpButton(tr('상세','Details'),detail),engagement(x));mpFoot.replaceChildren(el('strong','',x.model+' · '+x.title),row);updatePopularity(x.id)
}
mpFeed.onclose=()=>{mpStop();mpItems=[];mpFoot.replaceChildren();if(mpMode==='history')mpDraw()};
mpFeed.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)&&e.target.tagName!=='VIDEO'){e.preventDefault();mpNext(e.key==='ArrowDown'?1:-1)}};
mpStage.ontouchstart=e=>{mpY=e.touches.length===1?e.touches[0].clientY:null};
mpStage.ontouchend=e=>{if(mpY===null)return;const dy=mpY-e.changedTouches[0].clientY;mpY=null;if(Math.abs(dy)>65)mpNext(Math.sign(dy))};
mpStage.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>25&&Date.now()-mpLast>550){mpLast=Date.now();mpNext(Math.sign(e.deltaY))}},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)mpStage.querySelector('video')?.pause()});
const mpExtra=el('div','mp-actions'),mpRelated=el('div','mp-picks'),mpTranslated=el('pre','mp-translation');
$('detail').querySelector('.detail-inner').append(mpExtra,mpTranslated,mpRelated);
function mpExtras(x){
 mpRecent(x);mpTranslated.hidden=true;mpTranslated.textContent='';mpRelated.replaceChildren();
 const translate=mpButton(tr('한글 번역','Translate to Korean'),async()=>{
 if(!activePrompt?.en){mpTranslated.hidden=false;mpTranslated.textContent=tr('영문 원문을 불러온 뒤 다시 시도해 주세요.','Please wait for the English prompt to load.');return}const src=activePrompt.en;
 mpTranslated.hidden=false;mpTranslated.textContent=tr('기기에서 번역 준비 중…','Preparing translation…');
 try{if(!window.Translator)throw Error();const t=await Translator.create({sourceLanguage:'en',targetLanguage:lang==='ja'?'ja':'ko'});try{const txt=await t.translate(src);if(active===x)mpTranslated.textContent=txt}finally{t.destroy?.()}}
 catch{if(active!==x)return;mpTranslated.textContent=tr('기기 번역을 사용할 수 없습니다. 원문을 복사한 뒤 번역기에 붙여넣으세요. ','On-device translation unavailable. Copy the text and paste it into the translator. ');const a=el('a','',tr('번역기 열기','Open translator'));a.href='https://translate.google.com/?sl=en&tl='+(lang==='ja'?'ja':'ko');a.target='_blank';a.rel='noopener noreferrer';mpTranslated.append(a)}});
 mpExtra.replaceChildren(translate,mpButton(tr('공유','Share'),async()=>{const url=mpLink(x);try{if(navigator.share)await navigator.share({title:x.title,url});else await $('shareDetail').onclick()}catch(e){if(e.name!=='AbortError')$('shareDetail').click()}}));
 const words=new Set((x.title+' '+(x.tags||[]).join(' ')).toLowerCase().match(/[\p{L}\d]{3,}/gu)||[]);
 let best=[];for(const y of data){if(y.promptKey===x.promptKey||y.id===x.id||y.category!==x.category)continue;const s=(y.model===x.model?2:0)+(y.ratio===x.ratio?1:0)+((y.title+' '+(y.tags||[]).join(' ')).toLowerCase().match(/[\p{L}\d]{3,}/gu)||[]).filter(w=>words.has(w)).length*2;if(best.length<4||s>best[3].s){best.push({s,y});best.sort((a,b)=>b.s-a.s);best.length=Math.min(4,best.length)}}
 if(best.length)mpRelated.append(el('small','',tr('비슷한 영상','Related videos')));for(const {y} of best)mpRelated.append(mpButton(y.title,()=>{openDetail(y);$('detail').scrollTop=0;$('detailTitle').scrollIntoView({block:'nearest'})}))
}

initRemix();watchNewsMsg();if(lang==='ja')setTimeout(applyJAStatic,0);
init();

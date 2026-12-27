/* Common project navigation; no account or analytics access. */
(function(){
  "use strict";
  /* One canonical project menu for every page: 3 groups · 8 items · all projects. */
  const GROUPS=[
    {label:{ko:"만들기",en:"Create",ja:"つくる",zh:"创建"},items:[
      {href:"/prompts/",name:"MotionPrompt",desc:{ko:"AI 영상 프롬프트 22,816",en:"22,816 AI video prompts",ja:"AI動画プロンプト22,816件",zh:"22,816 条 AI 视频提示词"}},
      {href:"/styles/",name:"Styles",desc:{ko:"웹 디자인 스타일 752 · DESIGN.md",en:"752 web design styles · DESIGN.md",ja:"Webデザインスタイル752種・DESIGN.md",zh:"752 种网页设计风格 · DESIGN.md"}},
      {href:"/motion/",name:"UI Motion",desc:{ko:"UI 모션 프리셋 100",en:"100 UI motion presets",ja:"UIモーションプリセット100種",zh:"100 款 UI 动效预设"}},
      {href:"/styles/video-styles/",name:"Video Styles",desc:{ko:"코드 영상 스타일 834",en:"834 code-made video styles",ja:"コード動画スタイル834種",zh:"834 种代码视频风格"}}
    ]},
    {label:{ko:"AI·디자인",en:"AI & Design",ja:"AI・デザイン",zh:"AI 与设计"},items:[
      {href:"/agents/",name:"Agents",desc:{ko:"AI 에이전트 454",en:"454 AI agents",ja:"AIエージェント454種",zh:"454 款 AI 智能体"}},
      {href:"/agents/video-skills/",name:"Video Skills",desc:{ko:"영상 제작 AI 스킬 37",en:"37 video-making AI skills",ja:"動画制作AIスキル37種",zh:"37 款视频制作 AI 技能"}},
      {href:"/agents/game-dev-skills/",name:"Game Skills",desc:{ko:"게임 개발 AI 스태프·명령어 137",en:"137 game-dev AI staff & commands",ja:"ゲーム開発AIスタッフ・コマンド137種",zh:"137 款游戏开发 AI 员工与指令"}},
      {href:"/agents/gemini-demolab/",name:"Gemini DemoLab",desc:{ko:"구글 제미나이 공식 스킬 4",en:"4 Google Gemini skills",ja:"Google Gemini 公式スキル4種",zh:"4 款 Google Gemini 官方技能"}},
      {href:"/taste/",name:"Taste",desc:{ko:"디자인 방향 76 · 팔레트 64",en:"76 design directions · 64 palettes",ja:"デザイン方向76・パレット64",zh:"76 种设计方向 · 64 套配色"}}
    ]},
    {label:{ko:"판매·홍보",en:"Sell & Promote",ja:"販売・プロモーション",zh:"销售与推广"},items:[
      {href:"/launchdesk/",name:"LaunchDesk",desc:{ko:"글로벌 1,000+ 채널 마케팅",en:"Global 1,000+ channel marketing",ja:"グローバル1,000+チャンネル集客",zh:"全球 1,000+ 渠道营销"}}
    ]}
  ];
  function locAttrs(node,d){
    node.setAttribute("data-dx-ko",d.ko);
    node.setAttribute("data-dx-en",d.en);
    if(d.ja)node.setAttribute("data-dx-ja",d.ja);
    if(d.zh)node.setAttribute("data-dx-zh",d.zh);
    node.textContent=d.ko;
  }
  function isCurrent(href){
    const p=location.pathname.replace(/\/index\.html$/,"/");
    return p===href||p+"/"===href;
  }
  function buildProjectMenu(menu){
    const pop=menu.querySelector(".dx-project-pop");
    if(!pop)return;
    const frag=document.createDocumentFragment();
    GROUPS.forEach(group=>{
      const box=document.createElement("div");
      box.className="dx-project-group";
      const label=document.createElement("p");
      label.className="dx-project-label";
      locAttrs(label,group.label);
      box.appendChild(label);
      group.items.forEach(item=>{
        const a=document.createElement("a");
        a.className="dx-project-link";
        a.href=item.href;
        if(isCurrent(item.href))a.setAttribute("aria-current","page");
        const strong=document.createElement("strong");
        strong.textContent=item.name;
        const small=document.createElement("small");
        locAttrs(small,item.desc);
        a.appendChild(strong);
        a.appendChild(small);
        box.appendChild(a);
      });
      frag.appendChild(box);
    });
    const all=document.createElement("a");
    all.className="dx-project-all";
    all.href="/#products";
    const allStrong=document.createElement("strong");
    locAttrs(allStrong,{ko:"전체 프로젝트 보기",en:"All projects",ja:"全プロジェクトを見る",zh:"查看全部项目"});
    const arrow=document.createElement("span");
    arrow.className="dx-project-all-arrow";
    arrow.setAttribute("aria-hidden","true");
    arrow.textContent="→";
    all.appendChild(allStrong);
    all.appendChild(arrow);
    frag.appendChild(all);
    pop.replaceChildren(frag);
  }
  function buildStoreLinks(){
    document.querySelectorAll(".dx-footer nav").forEach(nav=>{
      if(nav.querySelector("[data-dx-store]"))return;
      const itch=document.createElement("a");
      itch.href="https://dxstudio.itch.io/";
      itch.target="_blank";
      itch.rel="noopener";
      itch.setAttribute("data-dx-store","itch");
      locAttrs(itch,{ko:"게임 에셋 스토어 · itch.io ↗",en:"Game asset store · itch.io ↗",ja:"ゲームアセットストア · itch.io ↗",zh:"游戏素材商店 · itch.io ↗"});
      const gum=document.createElement("a");
      gum.href="https://dxstudio.gumroad.com/";
      gum.target="_blank";
      gum.rel="noopener";
      gum.setAttribute("data-dx-store","gumroad");
      locAttrs(gum,{ko:"Gumroad ↗",en:"Gumroad ↗",ja:"Gumroad ↗",zh:"Gumroad ↗"});
      nav.appendChild(itch);
      nav.appendChild(gum);
    });
  }
  const menus=[...document.querySelectorAll(".dx-project-menu")];
  menus.forEach(buildProjectMenu);
  buildStoreLinks();
  function updateLanguage(){
    const lang=(document.documentElement.lang||"ko").toLowerCase();
    const key=lang.startsWith("en")?"dxEn":lang.startsWith("ja")?"dxJa":lang.startsWith("zh")?"dxZh":null;
    document.querySelectorAll("[data-dx-ko][data-dx-en]").forEach(node=>{
      const pick=key?node.dataset[key]:null;
      node.textContent=pick||(key?node.dataset.dxEn:node.dataset.dxKo);
    });
  }
  function closeMenus(){
    menus.forEach(menu=>{menu.open=false});
  }
  document.addEventListener("click",event=>{
    for(const menu of menus){
      if(menu.open&&!menu.contains(event.target))menu.open=false;
    }
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"){
      for(const menu of menus)if(menu.open){menu.open=false;menu.querySelector("summary")?.focus()}
    }
  });
  menus.forEach(menu=>menu.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenus)));
  updateLanguage();
  if(window.MutationObserver)new MutationObserver(updateLanguage).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();

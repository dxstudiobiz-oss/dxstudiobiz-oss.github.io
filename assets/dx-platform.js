/* Common project navigation; no account or analytics access. */
(function(){
  "use strict";
  /* One canonical project menu for every page: 5 entries — apps & games, LaunchDesk, resources hub, arcade, AppConnect. */
  const GROUPS=[
    {items:[
      {href:"/games/",name:{ko:"앱 · 게임",en:"Apps & Games",ja:"アプリ・ゲーム",zh:"应用与游戏"},desc:{ko:"모바일 앱·게임 7종 · 토스 미니앱 3종",en:"7 mobile apps & games · 3 Toss mini-apps",ja:"モバイルアプリ・ゲーム7種・Tossミニアプリ3種",zh:"7 款移动应用与游戏 · 3 款 Toss 小程序"}},
      {href:"/launchdesk/",name:"LaunchDesk",desc:{ko:"글로벌 1,000+ 채널 마케팅",en:"Global 1,000+ channel marketing",ja:"グローバル1,000+チャンネル集客",zh:"全球 1,000+ 渠道营销"}},
      {href:"/resources/",name:{ko:"리소스",en:"Resources",ja:"リソース",zh:"资源"},desc:{ko:"프롬프트 · 스타일 · 모션 · 스킬 허브",en:"Prompts · styles · motion · skills hub",ja:"プロンプト・スタイル・モーション・スキル",zh:"提示词 · 风格 · 动效 · 技能中心"}},
      {href:"/games/arcade/",name:{ko:"아케이드",en:"Arcade",ja:"アーケード",zh:"街机"},desc:{ko:"웹게임 · 인디 게임",en:"Web games · indie games",ja:"Webゲーム・インディーゲーム",zh:"网页游戏 · 独立游戏"}},
      {href:"/app-exchange/",name:"AppConnect",desc:{ko:"개발자 커뮤니티 · 앱 테스트",en:"Developer community · app testing",ja:"開発者コミュニティ・アプリテスト",zh:"开发者社区 · 应用测试"}}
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
      if(group.label){
        const label=document.createElement("p");
        label.className="dx-project-label";
        locAttrs(label,group.label);
        box.appendChild(label);
      }
      group.items.forEach(item=>{
        const a=document.createElement("a");
        a.className="dx-project-link";
        a.href=item.href;
        if(isCurrent(item.href))a.setAttribute("aria-current","page");
        const strong=document.createElement("strong");
        if(item.name&&typeof item.name==="object")locAttrs(strong,item.name);
        else strong.textContent=item.name;
        const small=document.createElement("small");
        locAttrs(small,item.desc);
        a.appendChild(strong);
        a.appendChild(small);
        box.appendChild(a);
      });
      frag.appendChild(box);
    });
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

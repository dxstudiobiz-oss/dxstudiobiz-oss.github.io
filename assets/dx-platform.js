/* Common project navigation; no account or analytics access. */
(function(){
  "use strict";
  const menus=[...document.querySelectorAll(".dx-project-menu")];
  function updateLanguage(){
    const english=document.documentElement.lang.toLowerCase().startsWith("en");
    document.querySelectorAll("[data-dx-ko][data-dx-en]").forEach(node=>{node.textContent=node.dataset[english?"dxEn":"dxKo"]});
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

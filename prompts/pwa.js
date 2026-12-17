'use strict';
let installEvent=null;
const installBtn=document.getElementById('installApp');
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event;if(installBtn)installBtn.hidden=false});
if(installBtn)installBtn.addEventListener('click',async()=>{if(!installEvent)return;await installEvent.prompt();await installEvent.userChoice;installEvent=null;installBtn.hidden=true});
window.addEventListener('appinstalled',()=>{if(installBtn)installBtn.hidden=true});
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/prompts/sw.js',{scope:'/prompts/'}).catch(console.warn));

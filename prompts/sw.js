'use strict';
const CACHE='motionprompt-dx-20261224-3';
const SHELL=['/prompts/','/assets/dx-auth.js?v=2','/prompts/tool-links.js?v=20261222a','/prompts/app.js?v=dx28','/prompts/copy-nudge.css?v=20261223a','/prompts/copy-nudge.js?v=20261223a','/prompts/style.css?v=dx6','/prompts/library.css?v=20261222a','/prompts/promo.css?v=20261223b','/assets/dx-radar-widget.css?v=20261223b','/assets/dx-newsletter.css?v=20261222a','/assets/dx-newsletter.js?v=20261222a','/prompts/pwa.js','/prompts/icon-192.png','/prompts/icon-512.png','/prompts/manifest.webmanifest','/prompts/studio/','/prompts/studio/studio.js?v=19c','/prompts/analytics.js?v=20261223b','/prompts/analytics.css?v=20261218a'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('motionprompt-dx-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);
 if(event.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith('/prompts/')||event.request.headers.has('range'))return;
 // Explicitly do not cache external media, prompt packs, nor third-party resources.
 const cacheable=event.request.mode==='navigate'||SHELL.some(x=>new URL(x,self.location.origin).pathname===u.pathname)||u.pathname.startsWith('/prompts/data/c')||u.pathname==='/prompts/data/manifest.json'||u.pathname==='/prompts/data/media-verified-20261218.json';
 if(!cacheable)return;
 event.respondWith(fetch(event.request).then(res=>{if(res.ok){const copied=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(event.request,copied)))}return res}).catch(()=>caches.match(event.request).then(r=>r||new Response('Network required for this resource.',{status:503}))));
});

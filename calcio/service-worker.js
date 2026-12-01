/* REGINA CALCIO PWA 1.1.26 — scope esclusivo /calcio/.
   I dati restano locali; il modulo Traguardi è disponibile anche offline. */
'use strict';
const VERSION='regina-calcio-pwa-mondiale-201';
const SHELL=VERSION+'-core',CRESTS='regina-calcio-stemmi-2026-27-v1';
const STATIC=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon.svg','./regina-upgrade.js','./regina-traguardi.js','./regina-hninn-export.js','./regina-ricorrenze.js','./regina-portiere-emergenza.js','./regina-world-data.js?v=201','./regina-mondiale.js?v=201'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(SHELL).then(cache=>cache.addAll(STATIC)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(Promise.all([
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('regina-calcio-pwa-')&&!k.startsWith(VERSION)).map(k=>caches.delete(k)))),
  self.clients.claim()
 ]));
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url),origin=self.location.origin;
 if(url.origin===origin&&url.pathname.startsWith(new URL('./',self.registration.scope).pathname)){
   if(req.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/')){
     event.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
       if(res.ok){const clone=res.clone();caches.open(SHELL).then(c=>c.put('./index.html',clone)).catch(()=>{});}
       return res;
     }).catch(async()=>await caches.match('./index.html')||new Response('App non ancora memorizzata. Riapri online.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})));
   }else if(url.pathname.endsWith('/regina-upgrade.js')||url.pathname.endsWith('/regina-traguardi.js')||url.pathname.endsWith('/regina-hninn-export.js')||url.pathname.endsWith('/regina-ricorrenze.js')||url.pathname.endsWith('/regina-portiere-emergenza.js')){
     // Risorse aggiornate con priorità alla rete, e copia sicura offline.
     const fallback=url.pathname.endsWith('/regina-portiere-emergenza.js')?'./regina-portiere-emergenza.js':url.pathname.endsWith('/regina-ricorrenze.js')?'./regina-ricorrenze.js':url.pathname.endsWith('/regina-traguardi.js')?'./regina-traguardi.js':url.pathname.endsWith('/regina-hninn-export.js')?'./regina-hninn-export.js':'./regina-upgrade.js';
     event.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
       if(res.ok){const clone=res.clone();caches.open(SHELL).then(c=>c.put(fallback,clone)).catch(()=>{});}
       return res;
     }).catch(async()=>await caches.match(req)||await caches.match(fallback)||new Response('Modulo non disponibile offline.',{status:503})));
   }else{
     event.respondWith(caches.match(req).then(c=>c||fetch(req).then(res=>{
       if(res.ok)caches.open(SHELL).then(cache=>cache.put(req,res.clone())).catch(()=>{});
       return res;
     })));
   }
   return;
 }
 if(url.hostname==='raw.githubusercontent.com'&&url.pathname.includes('/JoseArroyave/football-logos/')){
   event.respondWith(caches.open(CRESTS).then(async cache=>{
     const cached=await cache.match(req);if(cached)return cached;
     try{const res=await fetch(req);if(res.ok||res.type==='opaque')await cache.put(req,res.clone());return res;}
     catch(e){return new Response('',{status:503});}
   }));
 }
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
  const existing=windows.find(w=>w.url.startsWith(self.registration.scope));
  return existing?existing.focus():clients.openWindow(self.registration.scope);
 }));
});

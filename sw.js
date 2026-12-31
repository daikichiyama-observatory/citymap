// One cache per release. Only cache this project’s public, read-only assets.
const BASE=new URL(self.registration.scope);
const PREFIX='walked-cities:'+BASE.pathname+':';
const CACHE=PREFIX+'db6aef689cbb8c6f';
const URLS=["app-192.png","app-512.png","maskable-512.png","apple-touch-icon.png","manifest.webmanifest","scan.png","index.html"].map(file=>new URL(file,BASE).href);
const HOME=new URL('index.html',BASE).href;

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim()
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);
 if(u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
 const url=u.pathname===BASE.pathname?HOME:u.origin+u.pathname;
 if(!URLS.includes(url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(url);
  return hit||fetch(req)
 })());
});

// Each release has its own complete offline set. No API, user data or
// unrelated GitHub Pages projects participate in the update process.
const BASE=new URL(self.registration.scope);
const PREFIX='walked-cities:'+BASE.pathname+':';
const RELEASE='50214bbce64b622b';
const CACHE=PREFIX+RELEASE;
const ASSETS={"app-192.png":"sha256-Up0CDQUQphixhe0ibr2DwxkzeL/ACt12a9mFyaWh7bY=","app-512.png":"sha256-hddSHMNrr2t1HU1eZU6K4QrZel6kWtAZe5S+mW+jlec=","maskable-512.png":"sha256-b7mNwFdhjikkqCApK0wNOs0qdGhS08Jb1OqZTJj1me4=","apple-touch-icon.png":"sha256-91BWbFvOUAiU4u3C/wKnloO7olLL7j8K5AC9D/yRb2A=","manifest.webmanifest":"sha256-rez6mttHZwpF5WQKyQJbfzK/RBTcCcqr8oDzFUf1Zqs=","scan.png":"sha256-rtFK+YrRmCy3wVGzIwfj8U2w2gHVzcyZJ3LKBBTbQII=","index.html":"sha256-+UxR0ZebSszMCFL3T6cNEHYhGnYoFCT4dZcKkYxPpHQ="};
const URLS=Object.keys(ASSETS).map(file=>new URL(file,BASE).href);
const HOME=new URL('index.html',BASE).href;

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Cache.addAll commits as a batch. A broken or partially propagated
  // deployment must never replace the last working offline version.
  await cache.addAll(Object.entries(ASSETS).map(([file,integrity])=>
   new Request(new URL(file,BASE),{cache:'reload',integrity,credentials:'omit'})));
  const html=await cache.match(HOME);
  if(!html||!(await html.text()).includes("const APP_RELEASE='"+RELEASE+"'")){
   throw new Error('The Pages deployment is not complete yet');
  }
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  await self.clients.claim();
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 })());
});
self.addEventListener('message',event=>{
 if(event.data?.type!=='citymap:get-release'||!event.source?.url?.startsWith(BASE.href))return;
 event.waitUntil((async()=>{
  if(await caches.match(HOME,{cacheName:CACHE})){
   event.source.postMessage({type:'citymap:release',release:RELEASE});
  }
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
  const hit=await caches.match(url,{cacheName:CACHE});
  return hit||fetch(req)
 })());
});

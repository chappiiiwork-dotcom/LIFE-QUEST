// V15: network-first static shell only; never intercept OAuth/API or cache query URLs.
const CACHE='life-quest-shell-v15';
const scope=new URL(self.registration.scope);
const assets=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{await caches.open(CACHE);await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('life-quest-shell-')&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.search||url.origin!==scope.origin||!assets.includes(url.href))return;
 event.respondWith((async()=>{
   try{
     const res=await fetch(req,{cache:'no-cache'});
     if(res.ok&&!res.redirected&&res.type==='basic'&&res.url===url.href){
       try{const cache=await caches.open(CACHE);await cache.put(req,res.clone())}catch{}
     }
     return res;
   }catch(error){
     const saved=await caches.match(req,{cacheName:CACHE});if(saved)return saved;throw error;
   }
 })());
});

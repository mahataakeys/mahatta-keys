// Mahatta Keys V1.0 RC2 — app shell only; financial data stays in browser storage.
const PREFIX='mahatta-shell:'+self.registration.scope+':';
const CACHE=PREFIX+'v10rc2-barcode-pdf-20261217', ASSETS=["./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable.png"];
const INDEX=new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try {await cache.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));}
 catch(e){await caches.delete(CACHE);throw e;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=self.registration.scope;
 if(req.method!=='GET'||!url.href.startsWith(scope))return;
 if(req.mode==='navigate'){
  if(url.pathname===new URL(scope).pathname||url.pathname===new URL(INDEX).pathname)event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(INDEX))||fetch(req);})());
  return;
 }
 if(ASSETS.some(a=>new URL(a,scope).href===url.href))event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(req))||fetch(req);})());
});

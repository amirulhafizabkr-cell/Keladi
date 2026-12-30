// Keeps Keladi working offline. Opens the saved copy at once and fetches updates for next time.
const CACHE="keladi-85523837";
const FILES=["./","manifest.webmanifest","icon-180.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("keladi-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.mode==="navigate"?"./":e.request;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const saved=await c.match(key);
    const fresh=fetch(e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r;});
    if(saved){e.waitUntil(fresh.catch(()=>{}));return saved;}
    return fresh;
  }));
});

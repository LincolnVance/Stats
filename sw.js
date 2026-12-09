const C='stats-v37';
const F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  // Cache each file on its own so one missing file can't break offline mode
  e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(f=>c.add(f).catch(()=>{})))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const isPage=e.request.mode==='navigate';
  e.respondWith(caches.open(C).then(async c=>{
    const key=isPage?'index.html':e.request;
    const hit=await c.match(key,{ignoreSearch:true});
    // Refresh the saved copy in the background when online
    const net=fetch(e.request.url.startsWith(self.location.origin)?new Request(e.request,{cache:'no-store'}):e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(key,r.clone());return r}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const r=await net;
    return r||(isPage?c.match('./'):Response.error());
  }));
});

const C='gdn-v5';
const A=['./','index.html','styles.css','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png','favicon-32.png','apple-touch-icon.png',
'plex-ar-400.woff2','plex-ar-500.woff2','plex-ar-600.woff2','plex-ar-700.woff2',
'plex-la-400.woff2','plex-la-500.woff2','plex-la-600.woff2','plex-la-700.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const img=r.destination==='image';
  e.respondWith(caches.match(r).then(hit=>{
    if(hit)return hit;
    return fetch(r).then(res=>{
      if(res.ok&&res.type==='basic'){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl));}
      return res;
    }).catch(()=>img?caches.match('icon-512.png'):caches.match('index.html'));
  }));
});

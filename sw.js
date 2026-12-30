const C='gdn-v7';
const A=['./','index.html','styles.css','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png','favicon-32.png','apple-touch-icon.png',
'plex-ar-400.woff2','plex-ar-500.woff2','plex-ar-600.woff2','plex-ar-700.woff2',
'plex-la-400.woff2','plex-la-500.woff2','plex-la-600.woff2','plex-la-700.woff2'];
const NET=/(^\/$|\/index\.html$|\/app\.js$|\/data\.js$|\/styles\.css$|\/manifest\.webmanifest$|\/sw\.js$)/;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  const same=u.origin===location.origin;
  const isDoc=r.mode==='navigate';
  if(isDoc||(same&&NET.test(u.pathname))){
    e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{
      if(res&&res.ok&&same){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl));}
      return res;
    }).catch(()=>caches.match(r).then(h=>h||caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok&&res.type==='basic'){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl));}
    return res;
  }).catch(()=>r.destination==='image'?caches.match('icon-512.png'):undefined)));
});

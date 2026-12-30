const C='gdn-v1';
const A=['./','index.html','styles.css','app.js','data.js','manifest.webmanifest','icon-192.png','icon-512.png','favicon-32.png','apple-touch-icon.png',
'plex-ar-400.woff2','plex-ar-500.woff2','plex-ar-600.woff2','plex-ar-700.woff2',
'plex-la-400.woff2','plex-la-500.woff2','plex-la-600.woff2','plex-la-700.woff2','molokhia.jpg','khodar.jpg','boqouliat.jpg','batates_chicken.jpg','fish_grill.jpg','fish_fried.jpg','fattah.jpg','mahshi_koronb.jpg','warak_enab.jpg','mahshi_kosa.jpg','bechamel.jpg','pasta_red.jpg','goulash.jpg','panee.jpg','kofta.jpg','hawawshi.jpg','kebda.jpg','mesaaa.jpg','koshari.jpg','lentil.jpg','ful.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok&&res.type==='basic'){const cl=res.clone();caches.open(C).then(c=>c.put(e.request,cl));}
    return res;}).catch(()=>caches.match('index.html'))));
});

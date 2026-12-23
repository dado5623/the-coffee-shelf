// Gør appen tilgængelig uden net. Tekstlæseren (ocr-filerne) gemmes, første gang den bruges. Hæv tallet, når filerne ændres.
const V='hylde-53',F=['./','index.html','app.css','posestil.css','app.js','opskrifter.js','risteri.js','maerkat.js','steder.js','kort.js','kvaerne.js','kompas.js','byer.js','jsqr.js','qrcode.js','familjen.woff2','schibsted.woff2','manifest.json','ikon-180.png','ikon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('hylde-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});

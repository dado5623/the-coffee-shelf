// Gør appen tilgængelig uden net. Tekstlæseren (ocr-filerne) gemmes, første gang den bruges. Hæv tallet, når filerne ændres.
const V='hylde-242',F=['./','index.html','app.css','posestil.css','app.js','demo.js','demo.css','ios.css','opskrifter.js','filtre.js','hvorfor.js','laer.js','risteri.js','maerkat.js','steder.js','kort.js','kvaerne.js','kompas.js','statistik.js','koffein.js','vaegte.js','motor.js','ordbog.js','byer.js','jsqr.js','zxing.js','zxing.wasm','qrcode.js','familjen.woff2','schibsted.woff2','manifest.json','ikon-180.png','ikon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('hylde-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Nettet først, så en ny version kommer med det samme. Svarer det ikke inden for tre sekunder, åbner appen med det, der er gemt,
// og de næste filer hentes også derfra, så gamle og nye filer ikke bliver blandet
let gemtTil=0;
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 const side=e.request.mode==='navigate',finde=()=>caches.match(e.request,{ignoreSearch:true}),gemt=!side&&Date.now()<gemtTil&&e.request.cache!=='reload';
 e.respondWith((async()=>{if(gemt){const g=await finde();if(g)return g}let sen=false;
  const net=fetch(e.request).then(r=>{if(r.ok&&!sen){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r});if(!side)return net.catch(async x=>{const g=await finde();if(g)return g;throw x});
  let ur;const vent=new Promise(ok=>{ur=setTimeout(async()=>{const g=await finde();if(g){sen=true;gemtTil=Date.now()+15e3;ok(g)}},3e3)});
  try{return await Promise.race([net,vent])}catch(x){const g=await finde();if(g)return g;throw x}finally{clearTimeout(ur)}})())});

// Finder risterier og caféer i OpenStreetMap via Overpass, og byer i den indbyggede byliste.
const Steder=(()=>{
const SERVERE=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
const n=s=>String(s).toLowerCase().replace(/å/g,'aa').replace(/ö/g,'ø').replace(/ä/g,'æ').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let B=null;
async function byer(q){if(!B){if(!self.BYER)await new Promise((a,b)=>{const s=document.createElement('script');s.src='byer.js';s.onload=a;s.onerror=b;document.head.append(s)});B=self.BYER.split('\n').map(l=>{const[a,d,c,y,x]=l.split('|');return{n:d||a,land:c,lat:+y,lon:+x,s:n(a)+'|'+n(d)}});self.BYER=''}
 const k=n(q.trim());if(k.length<2)return[];const f=B.filter(b=>b.s.split('|').some(s=>s.startsWith(k)));return[...f.filter(b=>b.s.split('|').includes(k)),...f.filter(b=>!b.s.split('|').includes(k))].slice(0,6)}
const afstand=(a,b)=>{const r=Math.PI/180,x=(b.lon-a.lon)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371000};
const gemt=new Map();
async function find(c){const id=c.lat.toFixed(3)+','+c.lon.toFixed(3);if(gemt.has(id))return gemt.get(id);const a=r=>`(around:${r},${c.lat.toFixed(4)},${c.lon.toFixed(4)})`;
 const q=`[out:json][timeout:20];(nwr["craft"="coffee_roaster"]${a(8000)};nwr["shop"="coffee"]${a(5000)};nwr["amenity"="cafe"]["microroasting"="yes"]${a(8000)};nwr["amenity"="cafe"]["cuisine"~"coffee"]${a(4000)};nwr["amenity"="cafe"]${a(1200)};);out center tags 250;`;
 let fejl;for(const s of SERVERE)try{const k=new AbortController,t=setTimeout(()=>k.abort(),25000),r=await fetch(s,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:k.signal}).finally(()=>clearTimeout(t));if(!r.ok)throw Error('svar '+r.status);const j=await r.json();if(!Array.isArray(j.elements)||(j.remark&&!j.elements.length))throw Error(j.remark||'format');
  const L=tolk(j.elements,c);gemt.set(id,L);return L}catch(e){fejl=e}throw fejl}
function tolk(E,c){const set=new Set,L=[];for(const e of E){const t=e.tags||{},p=e.center||e;if(!t.name||!isFinite(p.lat)||!isFinite(p.lon))continue;const x={osm:e.type[0]+e.id,n:t.name.slice(0,90),type:t.craft==='coffee_roaster'||t.microroasting==='yes'?'risteri':t.shop==='coffee'?'butik':'cafe',kaffe:/coffee/.test(t.cuisine||''),lat:+p.lat,lon:+p.lon,adr:[t['addr:street'],t['addr:housenumber']].filter(Boolean).join(' '),by:t['addr:city']||c.n||'',url:[t.website,t['contact:website']].find(u=>/^https?:\/\//.test(u||''))?.replace(/^http:/,'https:')||'',tid:(t.opening_hours||'').slice(0,120)};x.m=afstand(c,x);const k=n(x.n)+Math.round(x.lat*500)+Math.round(x.lon*500);if(!set.has(k)){set.add(k);L.push(x)}}
 const v=x=>x.type==='risteri'?0:x.type==='butik'||x.kaffe?1:2;return L.sort((a,b)=>v(a)-v(b)||a.m-b.m)}
return{byer,find,afstand,tolk}})();

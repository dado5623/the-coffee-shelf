// Henter nye videoer og kaffenyheder til fanen Opdag og gemmer dem i opdag.json. Køres af .github/workflows/opdag.yml.
// Kun titel, dato og link gemmes. Kilderne står i kilder.json.
import{readFileSync,writeFileSync}from'node:fs';
const K=JSON.parse(readFileSync('kilder.json','utf8'));let gl={};try{gl=JSON.parse(readFileSync('opdag.json','utf8'))}catch{}
const UA={'user-agent':'Mozilla/5.0 (compatible; TheCoffeeShelf/1.0; +https://github.com/dado5623/the-coffee-shelf)','accept-language':'en',cookie:'SOCS=CAI'};
const hent=async u=>{for(let i=0;;i++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('HTTP '+r.status);return await r.text()}catch(e){if(i>=2)throw e;await new Promise(r=>setTimeout(r,3000*(i+1)))}}};
const TEGN={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',hellip:'…',ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“'};
const af=s=>{const g=x=>x.replace(/&(#x?[\da-f]+|\w+);/gi,(m,c)=>c[0]==='#'?String.fromCodePoint(/^#x/i.test(c)?parseInt(c.slice(2),16):+c.slice(1)):TEGN[c]??m);return g(g(s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1'))).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()};
const felt=(x,n)=>af(x.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`))?.[1]||''),dato=s=>{const d=new Date(s);return isNaN(d)?'':d.toISOString().slice(0,10)};
const kanaler=[],videoer=[],nyheder=[];
for(const h of K.kanaler){const g=(gl.kanaler||[]).find(k=>k.h===h);try{
  let id=g?.id;if(!id){const t=await hent('https://www.youtube.com/'+h);id=t.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/)?.[1]||t.match(/"externalId":"(UC[\w-]{22})"/)?.[1]}
  if(!id)throw Error('fandt ikke kanalen');const x=await hent('https://www.youtube.com/feeds/videos.xml?channel_id='+id);
  const n=felt(x.split('<entry>')[0],'title')||h,L=x.split('<entry>').slice(1).map(e=>({v:felt(e,'yt:videoId'),k:id,t:felt(e,'title'),d:dato(felt(e,'published')),kort:/youtube\.com\/shorts\//.test(e)||undefined})).filter(v=>/^[\w-]{11}$/.test(v.v)&&v.t&&v.d);
  kanaler.push({h,id,n});videoer.push(...L.filter(v=>!v.kort).slice(0,10));console.log('ok ',h,'=',n,L.length,L[0]?.d,L[0]?.t)
 }catch(e){console.log('FEJL',h,e.message);if(g){kanaler.push(g);videoer.push(...(gl.videoer||[]).filter(v=>v.k===g.id))}}}
for(const s of K.nyheder)try{const x=await hent(s.u),L=x.split(/<item[ >]/).slice(1).map(e=>({t:felt(e,'title'),u:felt(e,'link'),k:s.n,d:dato(felt(e,'pubDate'))})).filter(a=>a.t&&a.d&&/^https:\/\//.test(a.u));if(!L.length)throw Error('tom');nyheder.push(...L.slice(0,15));console.log('ok ',s.n,L.length,L[0].d,L[0].t)}
 catch(e){console.log('FEJL',s.n,e.message);nyheder.push(...(gl.nyheder||[]).filter(a=>a.k===s.n))}
const ny=(a,b)=>b.d.localeCompare(a.d);if(!videoer.length&&!nyheder.length){console.error('Intet kunne hentes. Filen er ikke ændret.');process.exit(1)}
writeFileSync('opdag.json',JSON.stringify({opdateret:new Date().toISOString().slice(0,10),kanaler,videoer:videoer.sort(ny),nyheder:nyheder.sort(ny)},null,1)+'\n');

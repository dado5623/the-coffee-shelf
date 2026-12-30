// Læser Berry & Beans kaffesider og gemmer dem i berrybean.json. Køres af .github/workflows/berrybean.yml.
// Nøglen er NO° og navn, ikke webadressen: månedskaffen genbruger den samme adresse hver måned.
import{readFileSync,writeFileSync}from'node:fs';
import{createRequire}from'node:module';
const require=createRequire(import.meta.url),{laes,navn}=require('./risteri.js');
const BASE=process.env.BASE||'https://www.berrybean.dk',FIL=process.env.FIL||'berrybean.json',PAUSE=+(process.env.PAUSE??2000),MAKS=80;
const START=['/berrybean-shop/kaffe/ristet-kaffe','/02-2900-manedens-jule-espresso','/02-3000-manedens-jule-filter','/02-2700-manedens-honey-aquiares-red-honey-costa-rica'];
const{chromium}=await import('playwright-core');
const idag=new Date().toISOString().slice(0,10),vent=ms=>new Promise(r=>setTimeout(r,ms));
// Respektér robots.txt
let nej=[];try{const r=await fetch(BASE+'/robots.txt');if(r.ok){let os=false;for(const l of(await r.text()).split('\n')){const[k,...v]=l.split(':'),x=v.join(':').trim();if(/^user-agent$/i.test(k.trim()))os=x==='*';else if(os&&/^disallow$/i.test(k.trim())&&x)nej.push(x.replace(/\*.*$/,''))}}}catch{}
// Én pris for hver størrelse: hele bønner i den almindelige pose, hvis den findes, og helst en, der er på lager
const poser=L=>[...new Set(L.map(x=>x.g))].sort((a,b)=>a-b).map(g=>{const x=L.filter(x=>x.g===g).sort((a,b)=>b.lager-a.lager||b.hel-a.hel||b.alm-a.alm||a.kr-b.kr)[0];return{g,kr:x.kr,lager:x.lager}});
const maa=p=>!nej.some(n=>n&&p.startsWith(n));
let gl={kaffer:[]};try{gl=JSON.parse(readFileSync(FIL,'utf8'))}catch{}
const key=k=>k.no+'|'+k.name.toLowerCase(),M=new Map((gl.kaffer||[]).map(k=>[key(k),k]));
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),s=await b.newPage({locale:'da-DK',viewport:{width:1280,height:1000}});
const koe=[...START],set=new Set(koe);let fundet=0,nye=0,fejl=0,uden=0;
for(let i=0;i<koe.length&&i<MAKS;i++){const p=koe[i];if(!maa(p))continue;try{
  await s.goto(BASE+p,{waitUntil:'domcontentloaded',timeout:45000});const vare=/^\/02-\d{4}/.test(p);
  await s.waitForSelector(vare?'main h1':'a[href*="/02-"]',{timeout:25000}).catch(()=>{});
  // Detaljerne (oprindelse, proces, noter) kommer lidt efter resten og ligger i en lukket fane
  if(vare)await s.waitForSelector('main dt, main [role=term]',{state:'attached',timeout:12000}).catch(()=>{uden++});await vent(vare?1200:3000);
  for(const h of await s.$$eval('a[href]',a=>a.map(x=>x.getAttribute('href')))){const q=h.replace(/^https?:\/\/[^/]+/,'').split(/[?#]/)[0];if(/^\/02-\d{4}-/.test(q)&&!set.has(q)){set.add(q);koe.push(q)}}
  if(vare){const d=await s.evaluate(()=>{const m=document.querySelector('main'),r=m?.querySelector('[aria-label="Sammenkædede produkter"]');r?.remove();return{h:m?.querySelector('h1')?.textContent||'',t:[...(m?.querySelectorAll('dt,[role=term]')||[])].map(d=>d.textContent.replace(/[\s:]+$/,'').trim()+':\n'+(d.nextElementSibling?.textContent||'').trim()).join('\n')+'\n'+(m?.innerText||'')}});
   const o=laes(d.t),n=navn(d.h,o.origin);o.no??=+(d.h.match(/^\s*No\.?\s*°?\s*(\d+)/i)?.[1])||undefined;if(n&&(o.no||o.rec)){fundet++;const k={no:o.no||null,name:n,origin:o.origin,process:o.process,variety:o.variety,notes:o.notes,url:'https://www.berrybean.dk'+p,rec:o.rec},g=M.get(key(k));if(!g)nye++;M.set(key(k),{...g,...k,rec:k.rec||g?.rec||null,foerst:g?.foerst||idag,sidst:idag})}}
 }catch(e){fejl++;console.log('Sprang over',p,e.message.split('\n')[0])}await vent(PAUSE)}
// Prisen for hver pose og hvornår kaffen kom i butikken. Det er det samme åbne opslag, som siden selv henter priserne med.
// Kan det ikke læses, bliver de gamle priser liggende, og prisdato siger, hvornår de er fra
let priser=0,prisdato=gl.priser||'';if(maa('/graphql'))try{const nr=[...new Set([...M.values()].map(k=>k.url.match(/\/(02-\d{4})-/)?.[1]).filter(Boolean))];
 const q=`{products(filter:{sku:{in:${JSON.stringify(nr)}}},pageSize:100){items{url_key stock_status created_at ... on ConfigurableProduct{variants{product{stock_status s_attributes{attribute_code attribute_options{label}} price_range{minimum_price{final_price{value}}}}}}}}}`;
 const j=await s.evaluate(async q=>{const r=await fetch('/graphql?query='+encodeURIComponent(q));return r.json()},q);if(!j?.data?.products?.items?.length)throw Error(JSON.stringify(j?.errors||'tomt svar').slice(0,200));
 for(const v of j.data.products.items){
  // En månedskaffe deler adresse med de tidligere. Prisen hører til den, der sidst er set på siden
  const k=[...M.values()].filter(k=>k.url.endsWith('/'+v.url_key)).sort((a,b)=>b.sidst.localeCompare(a.sidst))[0];if(!k)continue;
  const L=[];for(const{product:x}of v.variants||[]){const navn=c=>x.s_attributes?.find(a=>a.attribute_code===c)?.attribute_options?.[0]?.label||'',p=navn('con_pakning'),g=p.match(/^(\d+)\s*g\b/i),kr=Math.round((x.price_range?.minimum_price?.final_price?.value||0)*100)/100;
   if(g&&kr>0)L.push({g:+g[1],kr,lager:x.stock_status==='IN_STOCK',hel:/^hele/i.test(navn('con_formalingsgrad')),alm:!/zip/i.test(p)})}
  const str=poser(L);if(str.length){k.str=str;priser++}else delete k.str;
  k.lager=v.stock_status==='IN_STOCK';if(k.lager)k.sidst=idag;if(/^\d{4}-\d\d-\d\d/.test(v.created_at||''))k.kom=v.created_at.slice(0,10)}
 if(priser)prisdato=idag}catch(e){console.log('Priserne kunne ikke læses:',e.message.split('\n')[0])}
await b.close();console.log(`${priser} kaffer med pris`);console.log(`${fundet} kaffer læst, ${nye} nye, ${fejl} fejl, ${uden} uden detaljer, ${M.size} i alt`);
// Skriv kun, når siden faktisk kunne læses, så en fejl ikke får alt til at se udgået ud
if(fundet<1){console.error('Ingen kaffer kunne læses. Filen er ikke ændret.');process.exit(1)}
writeFileSync(FIL,JSON.stringify({opdateret:idag,...(prisdato?{priser:prisdato}:{}),kaffer:[...M.values()].sort((a,b)=>(b.no||0)-(a.no||0))},null,1)+'\n');

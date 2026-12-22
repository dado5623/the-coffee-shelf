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
const maa=p=>!nej.some(n=>n&&p.startsWith(n));
let gl={kaffer:[]};try{gl=JSON.parse(readFileSync(FIL,'utf8'))}catch{}
const key=k=>k.no+'|'+k.name.toLowerCase(),M=new Map((gl.kaffer||[]).map(k=>[key(k),k]));
const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{}),s=await b.newPage({locale:'da-DK',viewport:{width:1280,height:1000}});
const koe=[...START],set=new Set(koe);let uden_vist=0,fundet=0,nye=0,fejl=0,uden=0;
for(let i=0;i<koe.length&&i<MAKS;i++){const p=koe[i];if(!maa(p))continue;try{
  await s.goto(BASE+p,{waitUntil:'domcontentloaded',timeout:45000});const vare=/^\/02-\d{4}/.test(p);
  await s.waitForSelector(vare?'main h1':'a[href*="/02-"]',{timeout:25000}).catch(()=>{});
  // Detaljerne (oprindelse, proces, noter) kommer lidt efter resten og ligger i en lukket fane
  if(vare)await s.waitForSelector('main dt, main [role=term]',{state:'attached',timeout:12000}).catch(()=>{uden++});await vent(vare?1200:3000);
  for(const h of await s.$$eval('a[href]',a=>a.map(x=>x.getAttribute('href')))){const q=h.replace(/^https?:\/\/[^/]+/,'').split(/[?#]/)[0];if(/^\/02-\d{4}-/.test(q)&&!set.has(q)){set.add(q);koe.push(q)}}
  if(vare){const d=await s.evaluate(()=>{const m=document.querySelector('main'),r=m?.querySelector('[aria-label="Sammenkædede produkter"]');r?.remove();return{h:m?.querySelector('h1')?.textContent||'',t:[...(m?.querySelectorAll('dt,[role=term]')||[])].map(d=>d.textContent.trim()+'\n'+(d.nextElementSibling?.textContent||'').trim()).join('\n')+'\n'+(m?.innerText||'')}});
   if(!uden_vist&&!/Oprindelse/.test(d.t)){uden_vist=1;console.log('PRØVE',p,await s.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>/^(Oprindelse|Proces|Kaffenoter):?$/.test(e.textContent.trim())).map(e=>e.outerHTML.slice(0,200)+' || '+e.parentElement.outerHTML.slice(0,300)).join('\n')||[...document.querySelectorAll('main section,main article,main [role=region]')].map(e=>e.getAttribute('aria-label')+':'+e.textContent.length).join(', ')))}
   const o=laes(d.t),n=navn(d.h,o.origin);o.no??=+(d.h.match(/^\s*No\.?\s*°?\s*(\d+)/i)?.[1])||undefined;if(n&&(o.no||o.rec)){fundet++;const k={no:o.no||null,name:n,origin:o.origin,process:o.process,variety:o.variety,notes:o.notes,url:'https://www.berrybean.dk'+p,rec:o.rec},g=M.get(key(k));if(!g)nye++;M.set(key(k),{...g,...k,rec:k.rec||g?.rec||null,foerst:g?.foerst||idag,sidst:idag})}}
 }catch(e){fejl++;console.log('Sprang over',p,e.message.split('\n')[0])}await vent(PAUSE)}
await b.close();console.log(`${fundet} kaffer læst, ${nye} nye, ${fejl} fejl, ${uden} uden detaljer, ${M.size} i alt`);
// Skriv kun, når siden faktisk kunne læses, så en fejl ikke får alt til at se udgået ud
if(fundet<1){console.error('Ingen kaffer kunne læses. Filen er ikke ændret.');process.exit(1)}
writeFileSync(FIL,JSON.stringify({opdateret:idag,kaffer:[...M.values()].sort((a,b)=>(b.no||0)-(a.no||0))},null,1)+'\n');

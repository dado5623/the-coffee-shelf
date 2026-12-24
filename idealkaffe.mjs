// Læser Ideal Kaffes butik og opdaterer idealkaffe.json. Køres af .github/workflows/idealkaffe.yml.
// Butikken har en åben liste over varerne, så der skal ikke bruges en browser. Risteriet skriver kun prosa om hver kaffe.
// Derfor er land, proces, sort og noter i filen læst igennem på forhånd og bliver ikke rettet her. Pris og lager opdateres hver gang.
// En ny kaffe får kun det, der står tydeligt. Resten er tomt og bliver ikke gættet.
import{readFileSync,writeFileSync}from'node:fs';
import{createHash}from'node:crypto';
const BASE=process.env.BASE||'https://idealkaffe.dk',FIL=process.env.FIL||'idealkaffe.json',PAUSE=+(process.env.PAUSE??2000),API='/wp-json/wc/store/v1/products';
const idag=new Date().toISOString().slice(0,10),vent=ms=>new Promise(r=>setTimeout(r,ms));
const UA={'user-agent':'Mozilla/5.0 (compatible; TheCoffeeShelf/1.0; +https://github.com/dado5623/the-coffee-shelf)','accept-language':'da'};
const hent=async p=>{const r=await fetch(BASE+p,{headers:UA,signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error('HTTP '+r.status+' '+p);return r};
// Respektér robots.txt
let nej=[];try{let os=false,regel=false;for(const l of(await(await hent('/robots.txt')).text()).split('\n')){const[k,...v]=l.split(':'),x=v.join(':').trim(),n=k.trim();if(/^user-agent$/i.test(n)){if(regel)os=regel=false;os||=x==='*'}else if(/^(dis)?allow$/i.test(n)){regel=true;if(os&&/^dis/i.test(n)&&x)nej.push(x)}}}catch(e){console.log('robots.txt:',e.message)}
if(nej.some(n=>new RegExp('^'+n.replace(/[.+?^{}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')).test(API+'?per_page=50&page=1'))){console.error('robots.txt siger nej. Filen er ikke ændret.');process.exit(1)}
const TEGN={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',ndash:'–',mdash:'—',aelig:'æ',oslash:'ø',aring:'å',AElig:'Æ',Oslash:'Ø',Aring:'Å',eacute:'é',ntilde:'ñ',oacute:'ó',iacute:'í',aacute:'á'};
const tekst=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&(#x?[\da-f]+|\w+);/gi,(m,c)=>c[0]==='#'?String.fromCodePoint(/^#x/i.test(c)?parseInt(c.slice(2),16):+c.slice(1)):TEGN[c]??m).replace(/\s+/g,' ').trim();
const TIL={'ristet-til-filter':'Filter','ristet-til-espresso':'Espresso','ristet-til-filter-espresso':'Filter og espresso'};
// Pakker, kalendere, store poser, prøveristninger og restpartier er ikke nye kaffer
const spring=(s,n)=>/pack\b|pakke|kalender|\d\s*-?\s*kg\b|\btest\b/i.test(n+' '+s.replace(/-/g,' '))||/-\d{1,2}-\d{1,2}$/.test(s);
const LANDE=['Bolivia','Brasilien','Burundi','Colombia','Costa Rica','DR Congo','Ecuador','El Salvador','Etiopien','Guatemala','Honduras','Indien','Indonesien','Jamaica','Kenya','Mexico','Nicaragua','Panama','Papua Ny Guinea','Peru','Rwanda','Tanzania','Uganda','Vietnam','Yemen'];
const SORTER=['Pink Bourbon','Red Bourbon','Yellow Bourbon','Bourbon','Geisha','Caturra','Catuai','Typica','Pacamara','Maragogype','SL28','SL34','Sudan Rume','Sidra','Tabi','Castillo'];
const navn=(n,s)=>{n=n.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'').replace(/\s*\(Ristet[^)]*\)/i,'').replace(/\s+[|–—]\s+/g,', ').replace(/\s*\((20\d\d)\)/,' $1').replace(/\s+/g,' ').trim();if(/-natural$/.test(s)&&!/natural/i.test(n))n+=', natural';const a=s.match(/-(?:20)?(2\d)$/)?.[1];if(a&&!/20\d\d/.test(n))n+=' 20'+a;return n};
function noter(kort){const m=kort.match(/(?:noter|nuancer|smag)\s+af\s+([^.]+)/i);if(!m)return'';const L=m[1].split(/\s*,\s*|\s+(?:og|samt)\s+/i).map(x=>x.replace(/^(?:og|samt|en|et|af|med|noter af|milde?|søde?|friske?|tydelige?|klare?)\s+/gi,'').replace(/^(?:et )?(?:let )?(?:strejf|hint) af\s+/i,'').trim()).filter(x=>x&&x.length<=28);const s=L.join(', ');return s&&s[0].toUpperCase()+s.slice(1)}
function fakta(n,kort,lang){const alt=kort+' '+lang,o={origin:LANDE.find(l=>n.toLowerCase().startsWith(l.toLowerCase()))||'',process:'',variety:SORTER.find(v=>n.toLowerCase().includes(v.toLowerCase()))||'',notes:noter(kort),oeko:/økologisk/i.test(n+' '+kort)};
 const P=[['Natural',/\bnatural\b|\bnaturel\b/i],['Honey',/\bhoney\b/i],['Vasket',/\bvasket\b|\bwashed\b/i],['Anaerob',/\banaerob/i]].filter(p=>p[1].test(n)||p[1].test(alt));if(P.length===1)o.process=P[0][0];return o}
// Hjemmesiden skriver nogle gange PHP-advarsler før selve listen
const json=t=>{const i=t.search(/\[\s*(?:\{\s*"|\]\s*$)/);if(i<0)throw Error('Svaret er ikke en liste: '+t.slice(0,120));return JSON.parse(t.slice(i))};
let gl={kaffer:[]};try{gl=JSON.parse(readFileSync(FIL,'utf8'))}catch{}
const M=new Map((gl.kaffer||[]).map(k=>[k.slug,k])),raekke=[];let sider=1,nye=0;
for(let s=1;s<=sider&&s<=30;s++){const r=await hent(`${API}?per_page=50&page=${s}&_fields=name,slug,permalink,prices,is_in_stock,categories,short_description,description`);sider=+r.headers.get('x-wp-totalpages')||1;
 for(const v of json(await r.text())){const til=(v.categories||[]).map(c=>TIL[c.slug]).find(Boolean),slug=decodeURIComponent(String(v.slug||'')).replace(/[^\w-]/g,'').toLowerCase();if(!til||!slug||spring(slug,tekst(v.name)))continue;
  const kort=tekst(v.short_description),lang=tekst(v.description),n=navn(tekst(v.name),slug),g=M.get(slug),mrk=createHash('sha1').update(kort).digest('hex').slice(0,10),e=10**(v.prices?.currency_minor_unit??2),pr=v.prices?.price_range,kr=x=>x&&+x?Math.round(+x/e):null,url=String(v.permalink||'');
  // Julekaffen genbruger måske den samme adresse næste år. Er teksten skrevet om, læses kaffen forfra. Er kun lidt ændret, står de samme noter der stadig
  const nyTekst=g?.mrk&&g.mrk!==mrk&&noter(kort)&&g.raa!==noter(kort),f=!g||nyTekst?fakta(n,kort,lang):{};if(!g)nye++;
  const k={slug,name:g&&!nyTekst?g.name:n,origin:'',omraade:'',process:'',variety:'',hoejde:'',notes:'',...(nyTekst?{}:g),...f,til,lager:!!v.is_in_stock,pris:kr(pr?.min_amount||v.prices?.price),maks:kr(pr?.max_amount||v.prices?.price),url:/^https:\/\/idealkaffe\.dk\//.test(url)?url:`https://idealkaffe.dk/shop/${slug}/`,rec:nyTekst?null:g?.rec||null,mrk,raa:noter(kort),foerst:nyTekst?idag:g?.foerst||idag,sidst:idag};
  M.set(slug,k);raekke.push(slug)}
 await vent(PAUSE)}
// Skriv kun, når butikken faktisk kunne læses, så en fejl ikke får alt til at se udsolgt ud
if(raekke.length<5){console.error('For få kaffer kunne læses. Filen er ikke ændret.');process.exit(1)}
const nr=new Map(raekke.map((s,i)=>[s,i]));for(const k of M.values())if(!nr.has(k.slug))k.lager=false;
console.log(`${raekke.length} kaffer læst, ${nye} nye, ${[...M.values()].filter(k=>k.lager).length} på lager, ${M.size} i alt`);
writeFileSync(FIL,JSON.stringify({opdateret:idag,kaffer:[...M.values()].sort((a,b)=>b.lager-a.lager||(nr.get(a.slug)??999)-(nr.get(b.slug)??999))},null,1)+'\n');

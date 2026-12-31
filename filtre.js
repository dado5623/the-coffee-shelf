// Søgning og filtre på opskrifter. Alt bliver regnet ud fra opskriftens tal og trin, så ens egne opskrifter virker uden ekstra felter.
// Valgfrie felter på en opskrift: ri = 'Lys' eller 'Mørk' (lavet til den ristning), bl = 1 (har bloom, selv om trinet hedder noget andet), en = kildens eget navn, man også kan søge på
self.OpsFilter=(()=>{
const SKUD=['esp','flair','zesp'],UDEN=['drip','moka','cold'],TRAGT=['v60','neo','chemex','kalita','origami','orea','switch','clever','french','drip'],erBloom=s=>/bloom/i.test(s[1]);
// Det, man kan filtrere på. null betyder, at kilden ikke siger noget om det
function traek(r){const S=r.s||[],es=SKUD.includes(r.m),alt=S.map(s=>`${s[1]}. ${s[3]||''}`).join(' '),bloom=S.filter(erBloom).length||r.bl||0,g=String(r.g||'').split(',')[0].trim(),ra=r.c?r.w/r.c:0;
 return{bloom,haeld:es||UDEN.includes(r.m)?null:S.filter(s=>s[2]!=null&&!erBloom(s)).length||null,forvaed:es&&/forvæd|gør kaffen våd/i.test(alt),t:r.t||null,tot:r.tot||null,c:r.c||null,ra:es||TRAGT.includes(r.m)?ra||null:null,
  g:es?null:{'Fin':'Fin','Fin-middel':'Middelfin','Middelfin':'Middelfin','Middel':'Middel','Middelgrov':'Middelgrov','Grov':'Grov'}[g]||null,
  pos:r.m!=='aero'?null:/omvendt position/i.test(alt)?'Omvendt':/filteret nedad/i.test(alt)?'Normal':/\bvend\b/i.test(alt)?'Omvendt':r.src?'Normal':null,fort:r.m==='aero'?S.some(s=>/^fortynd/i.test(s[1])):null,ri:r.ri||null}}
const mellem=(a,b)=>v=>v>=a&&v<b,G=[
 {k:'bloom',n:'Bloom',v:x=>x.bloom?'med':x.forvaed?'for':'uden',o:[['med','Med bloom'],['for','Kun forvædning'],['uden','Uden bloom']]},
 {k:'haeld',n:'Hæld',hj:'Bloom tæller ikke med som et hæld.',v:x=>x.haeld&&String(Math.min(5,x.haeld)),o:[['1','1 hæld'],['2','2 hæld'],['3','3 hæld'],['4','4 hæld'],['5','5 eller flere']]},
 {k:'temp',n:'Temperatur',mgl:'temperatur',f:x=>x.t,o:[['a','Under 85 °C',mellem(0,85)],['b','85–89 °C',mellem(85,90)],['c','90–92 °C',mellem(90,92.5)],['d','93–95 °C',mellem(92.5,95.5)],['e','96–100 °C',mellem(95.5,101)]]},
 {k:'tid',n:'Tid',f:x=>x.tot,o:[['a','Under 30 sek.',mellem(0,30),1],['b','30–45 sek.',mellem(30,46),1],['c','Over 45 sek.',mellem(46,1e9),1],['d','Under 2 min.',mellem(0,120),0],['e','2–3 min.',mellem(120,181),0],['f','3–4 min.',mellem(181,241),0],['g','4–6 min.',mellem(241,361),0],['h','Over 6 min.',mellem(361,3600),0],['i','Flere timer',mellem(3600,1e9),0]]},
 {k:'kaffe',n:'Kaffe',f:x=>x.c,o:[['a','Til og med 15 g',mellem(0,15.6)],['b','16–20 g',mellem(15.6,20.6)],['c','21–30 g',mellem(20.6,30.6)],['d','Over 30 g',mellem(30.6,1e9)]]},
 {k:'styrke',n:'Styrke',hj:'Forholdet mellem kaffe og vand. 1:15 er 15 g vand til hvert gram kaffe.',f:x=>x.ra,o:[['a','Op til 1:2',mellem(0,2.05),1],['b','1:2 til 1:3',mellem(2.05,3.05),1],['c','Over 1:3',mellem(3.05,1e9),1],['d','Kraftig, under 1:15',mellem(0,14.95),0],['e','Middel, 1:15 til 1:16',mellem(14.95,16.05),0],['f','Mild, over 1:16',mellem(16.05,1e9),0]]},
 {k:'kvaern',n:'Kværning',mgl:'kværning, der kan sammenlignes',v:x=>x.g,o:['Fin','Middelfin','Middel','Middelgrov','Grov'].map(n=>[n,n])},
 {k:'pos',n:'Position',v:x=>x.pos,o:[['Normal','Filteret nedad'],['Omvendt','Omvendt']]},
 {k:'fort',n:'Fortynding',v:x=>x.fort==null?null:x.fort?'ja':'nej',o:[['ja','Fortyndes til sidst'],['nej','Fortyndes ikke']]},
 {k:'rist',n:'Ristning',v:x=>x.ri,o:[['Lys','Til lyse bønner'],['Mørk','Til mørke bønner']]},
 // Står som en kontakt over filtrene og ikke som et filter i rækken
 {k:'mine',n:'Hvilke',o:[['fav','Favoritter',(r,D)=>D.fav(r)],['egne','Mine egne',r=>!!r.egen]]},
 {k:'vis',n:'Vis kun',o:[['ny','Ikke prøvet',(r,D)=>!D.proevet(r)],['proevet','Prøvet før',(r,D)=>D.proevet(r)],['let','Nemme',r=>(r.tag||[]).includes('let')],['vm','Fra VM',r=>(r.tag||[]).includes('vm')],['is','Kolde',r=>(r.tag||[]).includes('is')],['stor','Store bryg',r=>(r.tag||[]).includes('stor')]]}];
const grp=k=>G.find(g=>g.k===k),es=r=>+SKUD.includes(r.m);
// Falder opskriften i en af mulighederne?
const i=(g,o,r,x,D)=>{if(g.k==='vis'||g.k==='mine')return o[2](r,D);if(g.f){const v=g.f(x);return v!=null&&(o[3]==null||o[3]===es(r))&&o[2](v)}return g.v(x)===o[0]};
const iGrp=(g,V,r,x,D)=>g.o.some(o=>V.includes(o[0])&&i(g,o,r,x,D));
// ---------- Søgning. Den forstår tal med enhed, fx "93 grader", "2 hæld", "15 g" og "under 3 min", og leder ellers i teksten
const TAL={en:1,et:1,'ét':1,to:2,tre:3,fire:4,fem:5,seks:6,one:1,two:2,three:3,four:4,five:5},tn=s=>TAL[s]||+String(s).replace(',','.'),N='(\\d+(?:[.,]\\d+)?)';
const R=[[/(^|\s)(?:uden|ingen|no|without)\s+blooms?(?=\s|$)/,()=>(r,x)=>!x.bloom],[/(^|\s)(?:med\s+)?blooms?(?=\s|$)/,()=>(r,x)=>!!x.bloom],
 [/(^|\s)(\d+|en|et|ét|to|tre|fire|fem|seks|one|two|three|four|five)\s*(?:hæld|hældninger|pours?)(?=\s|$)/,m=>(r,x,D,t)=>x.haeld===tn(m[2])||t.includes(m[0].trim())],
 [new RegExp('(^|\\s)(under|over)\\s+(\\d+)(?::(\\d\\d))?\\s*(min\\w*\\.?|sek\\w*\\.?)?(?=\\s|$)'),m=>{const s=/^sek/.test(m[5]||'')?+m[3]:m[3]*60+ +(m[4]||0);return(r,x)=>x.tot!=null&&(m[2]==='under'?x.tot<s:x.tot>s)}],
 [new RegExp('(^|\\s)'+N+'\\s*(?:°\\s*c?|grader\\w*|c)(?=\\s|$)'),m=>(r,x)=>x.t!=null&&Math.abs(x.t-tn(m[2]))<=.5],
 [new RegExp('(^|\\s)'+N+'\\s*(?:g|gram)(?=\\s|$)'),m=>(r)=>[r.c,r.w].some(v=>Math.abs(v-tn(m[2]))<=.5)]],FYLD=['med','og','ved','vand','på','i','til','opskrift','opskrifter','metode','metoder'];
function soeg(q){let s=' '+String(q||'').toLowerCase().replace(/\s+/g,' ').trim()+' ';const T=[];for(const[re,f]of R)for(let m;m=s.match(re);){T.push(f(m));s=s.replace(re,' ')}
 for(const o of s.split(/[\s,]+/).filter(o=>o&&!FYLD.includes(o)))T.push((r,x,D,t)=>t.includes(o)||/^\d+([.,]\d+)?$/.test(o)&&[x.t,r.c,r.w].includes(tn(o)));return T}
const tekst=(r,x,D)=>[r.n,r.en,r.by,r.g,D.met(r.m),D.kaffe(r),x.pos,x.ri&&(x.ri==='Lys'?'lyse bønner lys ristning':'mørke bønner mørk ristning'),...(r.tag||[]).map(t=>({vm:'vm mester wac',let:'nem nemme',is:'iskaffe kold',stor:'stor store'})[t])].filter(Boolean).join(' ').toLowerCase();
const nyt=()=>({q:'',v:{},aab:''}),antal=f=>Object.values(f.v).filter(V=>V.length).length,aktiv=f=>!!f.q.trim()||antal(f)>0,filtre=f=>!!f.q.trim()||Object.entries(f.v).some(([k,V])=>k!=='mine'&&V.length);
// Hver opskrift skal passe i alle de grupper, man har valgt noget i, og i mindst én af mulighederne i hver gruppe
function koer(L,f,D){const T=soeg(f.q),P=L.map(r=>({r,x:traek(r)})),A=P.filter(p=>{const t=tekst(p.r,p.x,D);return T.every(h=>h(p.r,p.x,D,t))}),valgt=G.filter(g=>f.v[g.k]?.length),
 pas=(p,uden)=>valgt.every(g=>g===uden||iGrp(g,f.v[g.k],p.r,p.x,D)),
 // En gruppe er kun med, når der er mindst to forskellige svar i listen, eller når man allerede har valgt noget i den
 grupper=G.filter(g=>g.k!=='mine').map(g=>({g,o:g.o.filter(o=>P.some(p=>i(g,o,p.r,p.x,D))||f.v[g.k]?.includes(o[0]))})).filter(({g,o})=>f.v[g.k]?.length||(g.k==='vis'||g.k==='rist'?o.length&&P.length>1:o.length>1)).map(({g,o})=>{const B=A.filter(p=>pas(p,g));return{g,o:o.map(x=>({k:x[0],n:x[1],antal:B.filter(p=>i(g,x,p.r,p.x,D)).length,valgt:!!f.v[g.k]?.includes(x[0])})),ukendt:g.mgl?B.filter(p=>!g.o.some(x=>i(g,x,p.r,p.x,D))).length:0}});
 return{L:A.filter(p=>pas(p)).map(p=>p.r),grupper}}
const skift=(f,k,v)=>{const V=f.v[k]||[];f.v[k]=V.includes(v)?V.filter(x=>x!==v):[...V,v]};
return{traek,koer,skift,nyt,aktiv,filtre,antal,grp}})();

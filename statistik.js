// Sjove tal til statistikken. Gram, vand og bryggetid kommer fra brugerens egne bryg. Resten er skøn ud fra tallene her.
const SJOVT=(()=>{
const KILDER=[
 ['Håndkværne: tid for 15-18 g, The Coffee Chronicler','https://coffeechronicler.com/best-manual-coffee-grinder/'],
 ['Comandante, JX-Pro og C2: tid og omgange, Complete Home Barista','https://completehomebarista.com/guides/comandante-c40-grinding-time/'],
 ['Elektriske kværne: gram pr. sekund, Baratza','https://cdn.shopify.com/s/files/1/0613/6823/8314/files/btza-comparison-chart-only-legal-v4_5-032422.pdf'],
 ['Hældehastighed: Jonathan Gagné, gengivet af InstaCuppa','https://instacuppastore.com/blogs/main-page/slow-pour-coffee-why-flow-rate-matters-more-than-you-think'],
 ['En bønnes vægt, Honest Coffee Guide','https://honestcoffeeguide.com/whole-bean-to-ground-coffee-ratio/'],
 ['En bønnes længde, Scale of Universe','https://scaleofuniverse.com/universe/coffee-bean'],
 ['Rundetårns højde, Lex','https://lex.dk/Rundetaarn']];
// Sekunder pr. gram: [filter, espresso]. Kun kværne med en målt tid står her
const HAAND={kultra:[1.7,2.65],jultra:[2,2.8],qair:[2.3,4.1],c40:[2.2,2.6],c40rc:[2.2,2.6],c2:[2,2.9]},HSTD=[2,3];
const EL={encore:1.05,encesp:.5,virt:.5,sette:.22,vario:.5},ESTD=.5;
const HMK=/1zpresso|comandante|kinu|kingrinder|timemore|hario|porlex/i,ELH=['s064','evcg'];
const BOENNE=.1325,LAENGDE=.01,TAARN=34.8,RPM=70,RATIO=16;
const TRAGT=['v60','neo','chemex','kalita','origami','orea'],HURTIG=['french','aero','zuppa','zoxo','clever','switch'];
// Gram vand i sekundet. I en tragt hælder man langsomt, i en stempelkande går det hurtigere
const haeld=m=>TRAGT.includes(m)?5:HURTIG.includes(m)?10:0;
function kvaern(q){const g=q&&kvFind(q),haand=g&&HAAND[g]||!ELH.includes(g)&&HMK.test(q?.mk||'');return haand?{haand:1,s:HAAND[g]||HSTD}:{haand:0,s:[EL[g]||ESTD,EL[g]||ESTD]}}
// L er bryggene, dage er alle datoer med kaffe, og kv finder kværnen til et bryg
function regn(L,dage,kv,malet){
 const r={vand:0,haeldt:0,haand:0,el:0,gram:0,ventet:0};
 for(const l of L){if(l.m==='instant')continue;const c=+l.c||0;r.gram+=c;
  const h=haeld(l.m);if(h){const w=+l.w||c*RATIO;r.vand+=w;r.haeldt+=w/h}
  if(c&&!malet){const q=kvaern(kv(l.kv));r[q.haand?'haand':'el']+=c*q.s[['esp','flair','zesp'].includes(l.m)?1:0]}
  if(l.m!=='cold')r.ventet+=+l.sek||0}
 r.omgange=r.haand/60*RPM;r.boenner=r.gram/BOENNE;r.meter=r.boenner*LAENGDE;r.taarne=r.meter/TAARN;
 const D=[...new Set(dage.filter(Boolean))].sort();let n=0,sidst=0;r.stime=0;
 for(const d of D){const t=Math.round(new Date(d+'T12:00Z')/864e5);n=t===sidst+1?n+1:1;sidst=t;r.stime=Math.max(r.stime,n)}
 return r}
const varighed=s=>{if(s<59.5)return Math.round(s)+' sek.';const m=Math.round(s/60);return m<60?m+' min.':Math.floor(m/60)+(m<600&&m%60?` t. ${m%60} min.`:m<120?' time':' timer')};
return{regn,varighed,KILDER}})();

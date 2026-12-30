// Skøn over koffein. Alt er i mg, og tallene er mg koffein i koppen pr. gram kaffe, så ristning og styrke ikke skal gættes
const KOFFEIN=(()=>{
const KILDER=[
 ['Grænserne på 400 og 200 mg: EFSA','https://www.efsa.europa.eu/en/topics/topic/caffeine'],
 ['Koffein i kaffe og råd til gravide: Patienthåndbogen','https://www.sundhed.dk/borger/patienthaandbogen/sundhedsoplysning/kost/koffein/'],
 ['Koffein pr. gram kaffe i otte bryggemetoder: Angeloni m.fl.','https://flore.unifi.it/bitstream/2158/1142622/5/Angeloni%20et%20al_Food%20Research%20International_2018-in%20Press.pdf'],
 ['Forskel på metoder: Olechno m.fl.','https://pmc.ncbi.nlm.nih.gov/articles/PMC8228209'],
 ['Koffein på caféer og i instant: Ludwig m.fl.','https://pubs.rsc.org/en/content/articlehtml/2014/fo/c4fo00290c']];
// Målt: V60 10,2, AeroPress 10,1, mokka 10,2 og kold kaffe 9,7. Stempel ligger spredt, og 9 er midt i. Instant er 24-44 mg pr. gram pulver
const GRAM={french:9,cold:9.7,instant:34},STD=10,SKUD=['esp','flair','zesp'],MANGLER={instant:2,esp:18,flair:16,zesp:18},KOP=250,STOR=400;
const FRI=.03,ROB=1.8,fri=s=>/koffeinfri|decaf|uden koffein/i.test(s||''),rob=s=>/robusta|canephora/i.test(s||'')?/arabica/i.test(s)?1.4:ROB:1;
// Kort espresso får mindre koffein ud af bønnerne end lang: 8,5 mg pr. gram ved 1:1, 9,5 ved 1:2 og højst 10,5
const skud=r=>Math.max(7.5,Math.min(10.5,7.5+r));
// En kop ude. Espresso går efter antal shots: 60 mg i en enkelt, og 100 mg, når man ikke ved det, som er midten af målinger fra caféer i tre lande.
// Resten er mg pr. ml gange det, man drak. Kold kaffe er målt til 1,25 og mere, men er på en café ofte fortyndet med is
const SHOT=/espresso|cappu|flat|cortado|latte|macch|americano|iskaffe|mokka/i,SHOTS={enkelt:60,dobbelt:120},PRML=[[/aeropress/i,.78],[/v60|hånd/i,.74],[/kold|cold/i,.9],[/./,.68]],UDEML=200;
const rund=x=>x<20?Math.round(x):Math.round(x/5)*5;
const vand=l=>SKUD.includes(l.m)||l.m==='instant'?0:+l.w||(+l.c||0)*16;
const stor=l=>vand(l)>=STOR;
// Det, der ender i kanden: kaffen holder på cirka 2 g vand pr. gram
const ml=l=>+l.kop||Math.max(1,vand(l)-2*(+l.c||0));
// Hvor stor en del man selv drak: l.kml er ml, og ellers er l.kdel en andel. Har man ikke svaret, regnes et stort bryg som én kop og et lille som det hele
const del=l=>l.kml&&vand(l)?Math.min(1,l.kml/ml(l)):l.kdel??(stor(l)?Math.min(1,KOP/ml(l)):1);
function bryg(l,k){const c=+l.c||(!SKUD.includes(l.m)&&l.m!=='instant'&&+l.w/16)||MANGLER[l.m]||15,b=[k?.name,k?.variety,k?.notes,l.inst].join(' ');
 const g=SKUD.includes(l.m)?skud((+l.w||c*2)/c):GRAM[l.m]||STD;return rund(c*g*(k?.decaf||fri(b)?FRI:rob(b))*del(l))}
const shot=c=>SHOT.test(c.drik||'');
function ude(c,k){const b=[k?.name,k?.variety,c.boenne].join(' '),mg=shot(c)?SHOTS[c.shots]||100:PRML.find(x=>x[0].test(c.drik||'-'))[1]*(c.kml||UDEML);return rund(mg*(c.fri||k?.decaf||fri(b)?FRI:rob(b)))}
return{bryg,ude,stor,del,vand,ml,shot,UDEML,KILDER,MAX:400}})();

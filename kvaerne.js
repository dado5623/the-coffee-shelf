// Kværndatabase: hvad producenter, blogs og brugere anbefaler, og en omregner mellem kværne.
// Hvert tal har en kilde. Nye tal lægges i TAL. Omregneren retter sig selv efter dem.
const KVKILDER={
 com:['Comandante, spørgsmål og svar','https://comandantegrinder.com/pages/faq'],
 bar:['Baratzas tal hos Clive Coffee','https://support.clivecoffee.com/baratza-recommended-grinder-settings'],
 fel:['Fellow, vejledning til Ode Gen 2','https://www.maxicoffee.com/images/pdf/Ode_Gen2_GTKYG_V5%20-%20Copie.pdf'],
 kin:['Kingrinder, manual til K4 og K6','https://www.manualslib.com/manual/3619436/Kingrinder-K4.html'],
 nic:['Niche, guide til kværning','https://www.nichecoffee.co.uk/blogs/exploring-coffee/the-ultimate-grind-size-guide-for-niche-grinders'],
 wil:['Wilfa, manual til Uniform','https://www.manualslib.com/manual/2051277/Wilfa-Uniform.html?page=57'],
 tim:['Timemores tal hos Slow Pour Supply','https://www.slowpoursupply.co/pages/timemore-chestnut-c-series-model-comparison'],
 ora:['Producenternes tal samlet af Espresso Oracle','https://espressooracle.com/coffee-grind-size-chart'],
 hg:['Home Grounds','https://www.homegrounds.co/grinder-settings-converter/'],
 cc:['The Coffee Chronicler','https://coffeechronicler.com/grind-size-chart/'],
 ccq:['The Coffee Chronicler, test af Q Air','https://coffeechronicler.com/1zpresso-q-air-review/'],
 cg:['CoffeeGeek, test af Q Air','https://coffeegeek.com/reviews/snapshot/1zpresso-q-air-grinder-review-compact-travel-grinder-with-big-performance'],
 way:['The Way to Coffee, test af K-Ultra','https://www.thewaytocoffee.com/1zpresso-k-ultra-manual-grinder-review/'],
 bee:['Beean Coffee','https://beeancoffee.com/?p=12664'],
 hcg:['Honest Coffee Guide','https://honestcoffeeguide.com/coffee-grind-size-chart/'],
 cd:['Coffeedesk','https://www.coffeedesk.com/blog/how-to-set-the-comandante-grinder/amp'],
 sb:['Simon & Bearns','https://simonandbearns.coffee/en/blogs/kaffeeblog/coffee-grind-size-chart-for-all-brewing-methods'],
 g19:['19grams','https://19grams.coffee/en/blogs/neues-von-19grams/comandante-kaffeemuhle-c40'],
 bb:['Basic Barista, Comandante','https://thebasicbarista.com/blogs/topics/comandante-grind-size-chart'],
 bb6:['Basic Barista, K6','https://thebasicbarista.com/blogs/reviews/king-grinder-k6-review'],
 km:['Kaffeemacher, V60','https://kaffeemacher.de/en/blogs/coffee-knowledge/hario-v60'],
 kma:['Kaffeemacher, AeroPress','https://kaffeemacher.de/en/blogs/coffee-knowledge/aeropress-guide'],
 pri:['Prima Coffee','https://prima-coffee.com/hand-grinder-grind-size-guide/'],
 ben:['BeanBench','https://beanbench.coffee/learn/grind-size/'],
 per:['Perc Coffee','https://perccoffee.com/pages/brewreccs'],
 aer:['AeroPress-oversigt','https://cdn.shopify.com/s/files/1/2417/1627/files/AeroPress-Grind-Guide-Cheatsheet.pdf'],
 sqo:['Square Mile, Ode Gen 2','https://shop.squaremilecoffee.com/blogs/all/how-to-use-the-fellow-ode-gen-2'],
 squ:['Square Mile, Wilfa Uniform','https://shop.squaremilecoffee.com/blogs/all/how-to-use-the-wilfa-uniform-grinder'],
 rao:['Scott Rao','https://www.scottrao.com/blog/how-to-choose-a-grind-setting'],
 jus:['Justin Coffee, samme kornstørrelse','https://www.justincoffee.com.tw/en/blogs/%E6%89%8B%E6%B2%96%E5%92%96%E5%95%A1/c60-c40-k-ultra'],
 bh:['Brugere på Barista Hustle','https://baristahustle.discourse.group/t/commandante-c40-nitro-blade-grind-settings/1820'],
 ran:['Coffee4Randy, egne noter','https://sites.google.com/view/coffee4randy/pourover'],
 kub:['kubukoz, egne noter','https://github.com/kubukoz/coffee'],
 nb:['Nicole Battefeld','https://www.nicolebattefeld.com/post/v60-recipe'],
 kas:['Tetsu Kasuya, gengivet af Beean','https://beeancoffee.com/tetsu-kasuya-4-6-method-recipe/'],
 lan:['Lance Hedrick, gengivet af Beean','https://beeancoffee.com/lance-hedrick-v60-recipe/'],
 wac:['VM i AeroPress','https://worldaeropresschampionship.com/pages/recipes']};
// e = enhed, d = mindste trin på skalaen. omg = [tal pr. omgang, klik pr. tal]: vises som omgang.tal.klik ligesom i resten af appen.
// af = [kværn, faktor]: samme knive med en anden inddeling. o = godt at vide
const KVDB={
 c40:{mk:'Comandante',n:'C40',e:'klik',d:1},
 c40rc:{mk:'Comandante',n:'C40 med Red Clix',a:['c40redclix','c40medredclix','redclix'],e:'klik',d:1,af:['c40',2],o:'Red Clix deler hvert klik i to, så tallene er de dobbelte af en almindelig C40.'},
 c60:{mk:'Comandante',n:'C60 Baracuda',e:'klik',d:1,af:['c40',1.41],o:'Regnet ud fra C40. En måling og en tabel giver begge cirka 1,4 klik på C60 for hvert klik på C40.'},
 kultra:{mk:'1Zpresso',n:'K-Ultra',e:'klik',d:1,omg:[10,10]},
 kmax:{mk:'1Zpresso',n:'K-Max',e:'tal',d:.1},
 zp6:{mk:'1Zpresso',n:'ZP6 Special',e:'tal',d:.1,o:'Lavet til filter. Den kan ikke kværne til espresso.'},
 jultra:{mk:'1Zpresso',n:'J-Ultra',e:'klik',d:1},
 qair:{mk:'1Zpresso',n:'Q Air',e:'klik',d:1,omg:[10,3]},
 k6:{mk:'Kingrinder',n:'K6',e:'klik',d:1},
 k4:{mk:'Kingrinder',n:'K4',e:'klik',d:1},
 c2:{mk:'Timemore',n:'C2',e:'klik',d:1},
 c3:{mk:'Timemore',n:'C3 og C3S',a:['c3','c3s','c3spro'],e:'klik',d:1},
 c3esp:{mk:'Timemore',n:'C3 ESP',e:'omgange',d:1/30,o:'30 klik er én omgang.'},
 c5:{mk:'Timemore',n:'C5 Pro',a:['c5','c5pro'],e:'klik',d:1},
 s064:{mk:'Timemore',n:'Sculptor 064S',e:'tal',d:.5},
 m47:{mk:'Kinu',n:'M47',e:'omgange',d:.1},
 sker:{mk:'Hario',n:'Skerton Pro',e:'klik',d:1},
 evcg:{mk:'Hario',n:'V60 elektrisk EVCG-8B',a:['evcg8b','v60evcg8b'],e:'trin',d:1},
 encore:{mk:'Baratza',n:'Encore',e:'trin',d:1},
 encesp:{mk:'Baratza',n:'Encore ESP',a:['encoreesp'],e:'trin',d:1},
 virt:{mk:'Baratza',n:'Virtuoso',e:'trin',d:1},
 sette:{mk:'Baratza',n:'Sette 270',e:'tal',d:1,o:'Tallet er den store skala. Bogstavet på den lille står på E.'},
 vario:{mk:'Baratza',n:'Vario og Forté AP',a:['vario','varioplus','forteap'],e:'tal',d:.5,o:'Med keramiske knive. Tallet er den store skala, og den lille står i midten.'},
 ode1:{mk:'Fellow',n:'Ode Gen 1',e:'tal',d:1/3,o:'Lavet til filter. Den kan ikke kværne til espresso.'},
 ode2:{mk:'Fellow',n:'Ode Gen 2',e:'tal',d:1/3,o:'Lavet til filter. Den kan ikke kværne til espresso. Der er to klik mellem hvert tal.'},
 opus:{mk:'Fellow',n:'Opus',e:'tal',d:.25},
 opus2:{mk:'Fellow',n:'Opus 2',e:'tal',d:.25},
 niche:{mk:'Niche',n:'Zero',e:'tal',d:1},
 duo:{mk:'Niche',n:'Duo',e:'tal',d:1},
 svart:{mk:'Wilfa',n:'Svart Aroma',e:'prikker',d:1,o:'Tæl prikkerne fra den fine ende. Ordene på skalaen passer dårligt med metoderne.'},
 unif:{mk:'Wilfa',n:'Uniform',e:'trin',d:1},
 df64:{mk:'DF64',n:'Gen 2',a:['gen2','df64gen2'],e:'tal',d:1},
 ek43:{mk:'Mahlkönig',n:'EK43, skala 1-11',a:['ek43','ek43s'],e:'tal',d:.1},
 sgp:{mk:'Sage',n:'Smart Grinder Pro',e:'trin',d:1},
 oxo:{mk:'OXO',n:'Brew Conical Burr',e:'tal',d:.5},
 filtro:{mk:'Eureka',n:'Mignon Filtro og Crono',a:['mignonfiltro','filtro','mignoncrono','crono'],e:'tal',d:.5,o:'Talt fra det sted, hvor knivene lige rører hinanden.'},
 kg521:{mk:"De'Longhi",n:'Dedica KG521',e:'trin',d:1},
 calib:{mk:'Melitta',n:'Calibra',e:'trin',d:1},
 km5:{mk:'Moccamaster',n:'KM5',e:'tal',d:.5},
 p64:{mk:'Option-O',n:'Lagom P64',e:'tal',d:1},
 philos:{mk:'Mazzer',n:'Philos',e:'tal',d:1}};
// [kværn, kilde, slags, {metode:[fra,til] eller tal}]. Slags: p producent, b blog eller butik, u bruger.
// K-Ultra og Q Air står i klik fra nul.
const TAL=[
['c40','com','p',{tyrk:[3,8],esp:[7,13],moka:[14,20],v60:[18,35],french:[25,35]}],
['c40','cc','b',{esp:[9,12],moka:[12,15],aero:[14,24],v60:[20,32],french:[30,34]}],
['c40','cd','b',{esp:[10,15],moka:[16,21],aero:[20,22],v60:[23,32],french:[27,32],chemex:[40,45]}],
['c40','sb','b',{esp:[8,12],moka:[14,20],aero:[18,24],v60:[22,28],chemex:[26,32],french:[28,34]}],
['c40','g19','b',{tyrk:8,esp:[8,15],moka:[13,16],v60:[20,25],french:[20,28]}],
['c40','bb','b',{esp:[3,6],aero:[20,30],v60:[20,30],cold:[30,40]}],
['c40','pri','b',{esp:8.5,aero:15,v60:22.5,clever:22.5,french:25,chemex:36,cold:36}],
['c40','km','b',{v60:[20,25]}],
['c40','bh','u',{esp:[14,15],aero:[18,20],v60:[24,26],chemex:[28,30],french:[32,34]}],
['c40','bh','u',{v60:22}],
['c40','kub','u',{esp:[10,12]}],
['c40rc','cd','b',{esp:[18,24],moka:[25,30],aero:[25,30],v60:[46,57],chemex:[55,60],french:[50,55]}],
['c40rc','sb','b',{esp:[16,24],moka:[28,40],aero:[36,48],v60:[44,56],chemex:[52,64],french:[56,68]}],
['c60','bb','b',{esp:[4,9],aero:[28,42],v60:[28,42]}],
['kultra','ora','p',{tyrk:[20,35],esp:[30,45],moka:[50,70],aero:[50,70],drip:[50,70],v60:[80,90],french:[90,100]}],
['kultra','cc','b',{esp:[22,25],moka:[40,50],aero:[40,60],v60:[60,75],french:80}],
['kultra','way','b',{tyrk:20,esp:[30,45],aero:[50,60],v60:70,chemex:80,french:[90,100],cold:[90,100]}],
['kultra','bee','b',{esp:[25,35],moka:[40,50],aero:[55,80],v60:[70,95],chemex:[70,80],french:[95,120]}],
['kultra','hcg','b',{esp:[24,50],moka:[48,86],v60:[53,92]}],
['kmax','cc','b',{esp:2.6,moka:[4,5],aero:[4,6],v60:[5.5,7],french:7.5}],
['zp6','cc','b',{moka:[2,3],aero:[2,3.5],v60:[3,4.5],french:[4.5,5.5]}],
['zp6','ben','p',{v60:[4,5]}],
['zp6','per','b',{v60:[4.8,5.2]}],
['kultra','per','b',{aero:48,v60:[72,78]}],
['k6','per','b',{aero:52,v60:[83,89]}],
['ode2','per','b',{v60:[16/3,20/3]}],
['encesp','per','b',{v60:[25,27]}],
['jultra','ora','p',{tyrk:[75,120],esp:[100,170],moka:[200,270],aero:[200,270],drip:[200,270],v60:[270,330],french:[400,440]}],
['qair','cc','b',{moka:30,aero:45,v60:[60,90],french:[80,110]}],
['qair','ccq','b',{esp:[16,22]}],
['qair','cg','b',{aero:[30,40],v60:[50,60],chemex:80}],
['qair','hcg','b',{esp:[16,33],moka:[32,58],aero:[29,84],v60:[36,61],clever:[40,72],chemex:[37,82],french:[61,114],cold:[71,120]}],
['k6','kin','p',{tyrk:[28,40],esp:[40,60],moka:[60,80],aero:[60,80],v60:[80,100],french:140}],
['k6','ora','p',{tyrk:20,esp:40,moka:65,aero:65,v60:100,french:120}],
['k6','bb6','b',{esp:[40,60],moka:[60,80],aero:[60,80],v60:[80,100],cold:[120,140],french:140}],
['k4','kin','p',{tyrk:[15,50],esp:[50,60],moka:[60,90],aero:[60,90],v60:[80,100],french:140}],
['c2','cc','b',{esp:8,moka:[9,15],aero:[10,17],v60:[15,20],french:[20,25]}],
['c2','pri','b',{esp:7,aero:7,v60:13,clever:13,french:15,chemex:29,cold:29}],
['c2','aer','b',{aero:[14,20]}],
['c2','ran','u',{v60:17,clever:17}],
['c3','tim','p',{esp:[7,8],v60:[13,16],french:[17,20]}],
['c3','cc','b',{esp:[7,9],moka:[9,12],aero:[11,15],v60:[13,15],french:16}],
['c3','ben','b',{v60:[13,18]}],
['c3esp','tim','p',{esp:[.8,1.1],v60:[1.4,2],french:[2,2.3]}],
['c5','tim','p',{esp:[5,8],v60:[10,14],french:[14,17]}],
['s064','hg','p',{esp:[1,4],moka:[3,5],v60:[8,13]}],
['s064','hg','b',{aero:[4.5,8.5],chemex:[11,13.5]}],
['m47','cc','b',{esp:.9,moka:1.8,aero:2,v60:3,french:3.5}],
['m47','km','b',{v60:[4,5]}],
['sker','cc','b',{esp:3,moka:5,aero:8,v60:10,french:13}],
['sker','pri','b',{esp:3,aero:3,v60:5,clever:5,french:7,chemex:15}],
['sker','aer','b',{aero:[4,9]}],
['evcg','hg','p',{esp:[1,6],v60:[7,33],french:[34,44]}],
['encore','bar','p',{esp:8,aero:12,v60:15,drip:18,chemex:20,french:28}],
['encore','ben','b',{v60:[13,18],clever:[18,24],chemex:[20,24],french:[26,32]}],
['encore','hg','b',{moka:[10,14],cold:[30,38]}],
['encore','aer','b',{aero:[10,16]}],
['encesp','ora','p',{esp:15,aero:22,v60:25,drip:28,french:32}],
['encesp','hg','b',{moka:[18,24],cold:[30,38]}],
['encesp','ben','b',{v60:[18,28]}],
['virt','bar','p',{esp:8,aero:12,v60:15,drip:18,chemex:20,french:28}],
['sette','bar','p',{esp:9,aero:13,v60:16,drip:26,chemex:28}],
['sette','hg','p',{esp:[3,9],aero:[10,15],v60:[13,18],drip:[15,25]}],
['vario','bar','p',{esp:2,aero:4,v60:5,drip:7,chemex:9,french:10}],
['ode1','hg','p',{aero:[1,4],v60:[2,5],drip:[4,6],french:[6,10],cold:[9,11]}],
['ode1','aer','b',{aero:[1,3.5]}],
['ode2','fel','p',{aero:[3,6],v60:[4,8],drip:[7,9],french:[8,10],cold:[9,11]}],
['ode2','sqo','b',{aero:5,v60:5,clever:5,french:6,drip:[9,10]}],
['ode2','ben','b',{v60:[5,7],clever:[6,8],chemex:[7,9]}],
['opus','hg','p',{esp:[1,2],moka:[2.5,4],aero:[3,4.5],v60:[4,6],drip:[4,8],chemex:[6,7.5],french:[8,10],cold:[9,11]}],
['opus2','ora','p',{esp:[0,2],aero:[3,5],v60:[5,9],french:[8,10],cold:[8,10]}],
['niche','nic','p',{esp:[5,20],moka:[20,30],aero:[30,35],v60:[35,45],french:[45,55]}],
['niche','aer','b',{aero:[26,38]}],
['duo','nic','p',{esp:[0,10],moka:[10,20],aero:[20,30],v60:[30,45],french:[45,55]}],
['svart','hcg','b',{esp:[1,2],moka:[3,8],aero:[2,14],v60:[3,9],clever:[5,12],chemex:[4,14],french:[10,18],cold:[12,18]}],
['unif','wil','p',{esp:[3,7],aero:[14,26],v60:[14,28],drip:[22,32],french:[30,38],cold:[39,41]}],
['unif','squ','b',{aero:16,v60:[18,22],clever:22,french:20}],
['df64','cc','b',{esp:[5,17],moka:[17,25],aero:[25,40],v60:[40,55],french:[55,65]}],
['ek43','hcg','b',{esp:[1,4.2],moka:[3.9,8.7],v60:[4.6,9.3],chemex:[4.7,11],french:[9.2,11]}],
['ek43','rao','b',{v60:[6,8]}],
['sgp','ora','p',{esp:[1,30],drip:[31,54],french:[55,60]}],
['sgp','hg','b',{moka:[15,25],aero:[20,28],v60:[45,50]}],
['oxo','ora','p',{esp:[1,5],v60:[6,10],drip:[6,10],french:[11,15],cold:[11,15]}],
['filtro','hg','b',{esp:[1,2.5],moka:[4,7],aero:[5,8],v60:[7,9.5],chemex:[9.5,12],french:[14,18],cold:[18,23]}],
['kg521','hg','p',{esp:[4,6],moka:[4,6],v60:[7,12],drip:[7,12],french:[13,18]}],
['calib','hg','p',{esp:[1,5],v60:[6,26],drip:[6,26],french:[27,39]}],
['km5','hg','p',{v60:[3,6],drip:[3,6],french:[6,8],cold:[7,9]}],
['p64','hg','p',{esp:[9,15],v60:60,french:90}],
['philos','hg','p',{esp:[10,40],moka:[50,80]}],
['philos','hg','b',{aero:[50,75],v60:[85,100],chemex:[90,110],french:[105,130]}]];
// Enkelte opskrifter, hvor nogen har sagt præcis, hvad deres kværn stod på. De vises, men omregneren bruger dem ikke, for en opskrift kan være langt fra det normale.
const KVOPS=[
['c40','v60',30,'Tetsu Kasuya, 4:6','kas'],['c40','v60',[30,32],'Nicole Battefeld, 20 g til 300 g','nb'],
['c40','aero',35,'Derlin Roa, verdensmester 2026','wac'],['c40','aero',24,'Jan Ahrend, nr. 2 i 2025','wac'],['c40','aero',22,'Sophan Nugraha, nr. 2 i 2024','wac'],['c40','aero',32,'Carlo Graf Bülow, nr. 2 i 2023','wac'],['c40','aero',27,'Leon Zhang, nr. 3 i 2023','wac'],['c40','aero',30,'Jennifer Rui Ping Ho, nr. 3 i 2022','wac'],['c40','aero',34,'Alexis Gagnaire, nr. 3 i 2019','wac'],['c40','aero',22,'Carlo Graf Bülow, AeroPress XL','kma'],
['c40rc','aero',58,'George Stanica, verdensmester 2024','wac'],['c40rc','aero',67,'Akira Kato, nr. 2 i 2026','wac'],
['zp6','aero',6.5,'Tay Wipvasutt, verdensmester 2023','wac'],['zp6','v60',5.5,'Lance Hedrick','lan'],
['ek43','v60',6,'Scott Rao, 15 g','rao'],['ek43','v60',8,'Scott Rao, 22 g','rao'],
['ode2','v60',5,'Square Mile, 15 g','sqo'],['ode2','v60',7,'Square Mile, 30 g','sqo'],['unif','v60',[18,19],'Square Mile, 15 g','squ'],['unif','v60',22,'Square Mile, 30 g','squ'],['unif','v60',27,'Square Mile, 45 g','squ'],
['c2','v60',17,'Coffee4Randy, 30 g til 500 g','ran']];
// Kværne, som nogen har stillet efter samme kornstørrelse. Bruges kun til at kontrollere omregneren.
const KVPAR=[
{k:'jus',s:{c40:26,kultra:72,c60:37}},
{k:'per',s:{ode2:5+1/3,k6:83,zp6:4.8,kultra:72,encesp:25}},{k:'per',s:{ode2:5+2/3,k6:85,zp6:4.9,kultra:74,encesp:26}},{k:'per',s:{ode2:6+1/3,k6:87,zp6:5,kultra:75,encesp:26}},{k:'per',s:{ode2:6+2/3,k6:89,zp6:5.2,kultra:78,encesp:27}},
{k:'ran',s:{m47:3.5,c2:12}}];

// ---------- Omregneren
// Metoderne ligger på en fælles skala, hvor espresso er 0 og V60 er 1. Pladserne er medianen af alle kværnes egne tal.
// Hver kværn får sin egen kurve gennem sine anbefalinger. Et tal føres fra den ene kurve til skalaen og videre til den anden.
// Producenternes mikrometer pr. klik bruges ikke, for de måler knivenes bevægelse og ikke kaffens størrelse.
const KVREGN=(()=>{
 const midt=x=>Array.isArray(x)?(x[0]+x[1])/2:x,med=a=>{const b=[...a].sort((x,y)=>x-y),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2};
 const rod=g=>KVDB[g].af?.[0]||g,fak=g=>KVDB[g].af?.[1]||1,A={},P={};
 for(const[g,,,t]of TAL)if(!KVDB[g].af)for(const m in t)((A[g]??={})[m]??=[]).push(midt(t[m]));
 for(const g in A){const a=A[g];if(a.esp&&a.v60)for(const m in a)(P[m]??=[]).push((med(a[m])-med(a.esp))/(med(a.v60)-med(a.esp)))}
 const R=Object.fromEntries(Object.entries(P).map(([m,x])=>[m,med(x)])),K={};
 for(const g in A){
  const p=Object.entries(A[g]).filter(([m])=>m!=='tyrk'&&R[m]!=null).map(([m,x])=>({x:R[m],y:med(x),w:x.length})).sort((a,b)=>a.x-b.x);
  // En enkelt kilde kan ramme skævt, så hvert punkt trækkes lidt mod en ret linje gennem dem alle
  const W=p.reduce((s,q)=>s+q.w,0),mx=p.reduce((s,q)=>s+q.w*q.x,0)/W,my=p.reduce((s,q)=>s+q.w*q.y,0)/W,h=p.reduce((s,q)=>s+q.w*(q.x-mx)*(q.y-my),0)/p.reduce((s,q)=>s+q.w*(q.x-mx)**2,0);
  const B=[];for(const q of p){const v=q.w/(q.w+1);B.push({x:q.x,y:v*q.y+(1-v)*(my+h*(q.x-mx)),w:q.w});
   // Grovere metode skal give et grovere tal. Ellers slås de to punkter sammen
   while(B.length>1&&B.at(-1).y-B.at(-2).y<.15*h*(B.at(-1).x-B.at(-2).x)){const b=B.pop(),a=B.pop(),w=a.w+b.w;B.push({x:(a.x*a.w+b.x*b.w)/w,y:(a.y*a.w+b.y*b.w)/w,w})}}
  K[g]={B,h,fra:p[0].x,til:p.at(-1).x}}
 // Uden for de yderste punkter fortsætter kurven med kværnens gennemsnitlige hældning
 const lin=(B,v,a,b,h)=>{if(v<=B[0][a])return B[0][b]+(v-B[0][a])*h;for(let i=1;i<B.length;i++)if(v<=B[i][a])return B[i-1][b]+(v-B[i-1][a])*(B[i][b]-B[i-1][b])/(B[i][a]-B[i-1][a]);return B.at(-1)[b]+(v-B.at(-1)[a])*h};
 const tilSkala=(g,v)=>{const k=K[rod(g)];return lin(k.B,v/fak(g),'y','x',1/k.h)},fraSkala=(g,s)=>{const k=K[rod(g)];return Math.max(0,lin(k.B,s,'x','y',k.h))*fak(g)};
 const rund=(v,g)=>{const d=KVDB[g].d;return Math.round(v/d)*d};
 // Så langt skal man regne med at skulle flytte sig til hver side. Holdes én kilde ude ad gangen, ligger halvdelen af dens tal inden for 0,2 på skalaen
 const USIK=.2;
 function omregn(fra,til,v){const s=tilSkala(fra,v),a=K[rod(fra)],b=K[rod(til)],q=[s-USIK,s,s+USIK].map(x=>rund(fraSkala(til,x),til));
  return{s,v:q[1],lo:q[0],hi:q[2],langt:s<b.fra-.2||s>b.til+.35||s<a.fra-.2||s>a.til+.35,fin:s<b.fra-.2,grov:s>b.til+.6}}
 // Metoder, som tallet passer til på den fælles skala
 const passer=s=>Object.entries(R).filter(([m])=>m!=='tyrk').map(([m,x])=>[m,Math.abs(x-s)]).sort((a,b)=>a[1]-b[1]).filter(([,d],i)=>i<3&&d<.22).map(x=>x[0]);
 // Anbefaling til en metode i appen. Metoder uden egne tal låner fra den, de ligner mest
 const SOM={neo:'v60',kalita:'v60',origami:'v60',orea:'v60',zuppa:'aero',zoxo:'aero',zesp:'aero',flair:'esp',switch:'clever'};
 function anbefal(g,m,s0){const s=s0??R[SOM[m]||m],k=K[rod(g)];if(s==null||s<k.fra-.2||s>k.til+.6)return null;const[lo,v,hi]=[s-USIK,s,s+USIK].map(x=>rund(fraSkala(g,x),g));return{v,lo,hi}}
 return{R,K,anbefal,omregn,tilSkala,fraSkala,passer,rund,med,midt}})();
// Opskriftens maling som en plads på den fælles skala, så en grov 4:6 og en fin V60 ikke får det samme tal. Pladserne er et skøn,
// holdt op mod tal fra bestemte opskrifter i KVOPS. Til espresso og mokkakande er ordene ment i forhold til det normale for metoden
const MALSK=[[/^Finere end filter/,.8],[/^Finere end til varm/,.85],[/^Fin-middel/,.8],[/^Middelfin/,.95],[/^Middelgrov/,1.45],[/^Middel/,1.15],[/^Grov(,|$)/,1.6],[/^Fin(,|$)/,.55]],MALESP=[[/^Finere/,-.06],[/^Grovere, mod filter/,.45],[/^Grovere/,.15],[/^Lidt grovere/,.07],[/^Grov/,.3]];
// Den anden vej: en plads på skalaen som et ord. Grænserne ligger midt mellem pladserne i MALSK, men grov begynder først tæt på stempelkanden
const malNavn=s=>[[-.15,'Meget fin'],[.675,'Fin'],[.875,'Fin-middel'],[1.05,'Middelfin'],[1.3,'Middel'],[1.57,'Middelgrov'],[1.95,'Grov']].find(x=>s<x[0])?.[1]||'Meget grov';
const opsSkala=(m,mal)=>{const f=L=>L.find(x=>x[0].test(mal||''))?.[1],R=KVREGN.R;if(m==='esp'||m==='flair'||m==='zesp'){const x=f(MALESP);return x==null?null:R.esp+x}if(m==='moka')return/^(Middel(,|$)|Lidt grovere)/.test(mal||'')?R.moka+.1:null;if(m==='cold'&&/^Grov/.test(mal||''))return 2;return f(MALSK)??null};
// Finder brugerens egen kværn i databasen ud fra mærke og model. Et præcist match vinder, dernæst den længste model, så Encore ESP ikke bliver til Encore
const kvFind=q=>{const r=x=>String(x||'').toLowerCase().replace(/ö/g,'o').replace(/[^a-z0-9]/g,''),m=r(q.mk),n=r(q.n);if(n.length<2)return null;
 const L=Object.entries(KVDB).filter(([,k])=>!m||r(k.mk)===m).flatMap(([id,k])=>(k.a||[r(k.n)]).map(a=>[id,a])).filter(([,a])=>n.includes(a)||(a.startsWith(n)&&n.length>3));const v=a=>a===n?99:n.includes(a)?a.length:-a.length;return L.sort((a,b)=>v(b[1])-v(a[1]))[0]?.[0]||null};

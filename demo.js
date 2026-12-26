// Demoen: opdigtede kaffer og bryg, rundvisningen og de to sider, en gæst møder først og sidst.
// demo/index.html er linket, man deler. Den sætter self.DEMOLINK, og så læser og skriver appen intet på telefonen.
// Alle kaffer, risterier og caféer her er opdigtede. Datoerne regnes ud fra i dag, så hylden altid ser frisk ud.
self.Demo=(()=>{
const DAG=864e5;
function data(d,forDage,nu=Date.now()){
 const R1='Demoristeriet',R2='Eksempel Kafferisteri';
 d.navn='';d.steder=[{n:'Skuffen'},{n:'Fryseren',f:1}];
 d.kvaerne=[{id:'k',mk:'1Zpresso',n:'K-Ultra',tal:10,pr:10,s:2},{id:'c',mk:'Comandante',n:'C40',pr:0}];d.kvsidst='k';d.smagsv={f:{s:'frugt',y:'meget',k:'mellem'},e:{s:'choko',y:'lidt',k:'mellem'}};d.vand=[{n:'Filtreret vand',h:'6',hc:110}];
 const k=(id,name,roaster,origin,process,notes,grad,variety)=>({id,name,roaster,origin,process,notes,grad,variety});
 d.kaffe=[
  k('guji','Etiopien Guji',R1,'Etiopien','Vasket','Jasmin, fersken, citron','Lys','Heirloom'),
  k('nyeri','Kenya Nyeri',R2,'Kenya','Vasket','Solbær, grapefrugt','Lys','SL28'),
  k('huila','Colombia Huila',R1,'Colombia','Honey','Karamel, appelsin','Mellem','Caturra'),
  k('antigua','Guatemala Antigua',R1,'Guatemala','Vasket','Mørk chokolade, hasselnød','Mellem','Bourbon'),
  k('rwanda','Rwanda Nyamasheke',R2,'Rwanda','Natural','Hindbær, hibiscus','Lys','Red Bourbon'),
  k('cerrado','Brasilien Cerrado',R1,'Brasilien','Natural','Kakao, mandel','Mørk','Catuai'),
  k('tarrazu','Costa Rica Tarrazú',R2,'Costa Rica','Honey','Honning, abrikos','Mellem','Catuai'),
  k('sidamo','Etiopien Sidamo',R1,'Etiopien','Natural','Blåbær, blomster','Lys','Heirloom')];
 // En pose: g er tilbage, g0 er den nye pose, r er dage siden ristning og fr dage på frost
 const p=(id,kid,g,g0,i,r,pris,kode,fr)=>({id,kid,g,g0,i,sted:fr?'Fryseren':'Skuffen',rist:forDage(r),pak:forDage(r-3),kob:forDage(r-3),kode,pris,log:fr?[[forDage(fr),1]]:[]});
 d.portioner=[p('p1','guji',165,250,'Originalpose',19,129,''),p('p2','nyeri',220,250,'Originalpose',15,139,''),p('p3','huila',310,500,'Airscape',24,215,''),p('p4','antigua',34,250,'ZWILLING-pose',47,109,'A7KM'),
  p('p5','rwanda',250,250,'ZWILLING-pose',21,145,'D4RN',12),p('p6','cerrado',500,500,'ZWILLING-pose',30,189,'F9TC',20),p('p7','guji',250,250,'ZWILLING-pose',19,129,'H3VE',14)];
 const rist={guji:19,nyeri:15,huila:24,antigua:47};
 // Et bryg: n er dage siden. x er resten: smag, noter, temperatur, opskrift og andet
 let nr=0;const b=(kid,n,m,set,sek,c,w,stj,smag,x={})=>d.log.push({id:'b'+ ++nr,kid,m,kv:'k',set,sek,c,w,stj,smag,ude:rist[kid]==null?null:Math.max(0,rist[kid]-n),dato:forDage(n),ts:nu-n*DAG-nr*6e4,...x});
 const vand='Filtreret vand',V={ops:'v2',t:96,vand,bloom:1,bsek:45,bw:50},E={ops:'e2',vand,bar:9},A={ops:'a1',t:95};
 b('guji',9,'v60','0.7.5',152,15,250,3,'tynd',{...V,bal:{tynd:2}});
 b('guji',6,'v60','0.7.2',171,15,250,4,'god',{...V,bal:{sur:1,soed:2},noter:['Citron','Fersken']});
 b('guji',4,'v60','0.7.0',182,15,250,5,'god',{...V,bal:{ok:1,syre:2,soed:3,klar:3},noter:['Jasmin','Fersken'],top:1,note:'Som iste med fersken. Den her skal jeg huske'});
 b('guji',1,'v60','0.7.0',184,15,250,5,'god',{...V,bal:{ok:1,syre:2,soed:2},noter:['Jasmin']});
 b('nyeri',2,'v60','0.7.4',176,15,250,2.5,'sur',{...V,t:92,bal:{sur:2,syre:3,soed:1},noter:['Grapefrugt']});
 b('huila',14,'esp','0.4.1',21,18,36,2,'sur',{...E,bal:{sur:2}});
 b('huila',13,'esp','0.3.8',26,18,36,4,'god',{...E,bal:{sur:1,soed:2},noter:['Appelsin']});
 b('huila',10,'esp','0.3.7',29,18,36,4.5,'god',{...E,bal:{ok:1,soed:3,krop:2},noter:['Karamel','Appelsin'],top:1});
 for(const[n,s]of[[8,4],[7,4.5],[5,4],[3,4.5],[0,4.5]])b('huila',n,'esp','0.3.7',28+n%3,18,36,s,'god',{...E,bal:{ok:1,soed:2,krop:2},noter:['Karamel'],...(n%7?{drik:n===5?'Flat white':'Cappuccino',maelk:1,mslags:n===5?'Havremælk':'Sødmælk'}:{drik:'Ren espresso',maelk:0})});
 for(const[n,s]of[[37,3.5],[33,4],[26,4],[12,3.5]])b('antigua',n,'aero','0.5.5',178,11,200,s,'god',{...A,bal:{ok:1,krop:2},noter:['Mørk chokolade']});
 b('antigua',30,'french','0.9.4',540,30,500,3.5,'god',{ops:'p1',t:98,bal:{ok:1,krop:3},noter:['Hasselnød']});
 // Kaffer fra tidligere på året, så dagbog, statistik og smag har noget at vise
 for(const[n,s]of[[52,4],[57,4.5],[61,4],[68,3.5],[74,4],[79,4.5]])b('tarrazu',n,'v60','0.7.1',180+n%7,15,250,s,'god',{...V,bal:{ok:1,soed:2},noter:n%2?['Honning','Abrikos']:['Honning']});
 for(const[n,s]of[[88,4.5],[93,5],[97,4.5],[104,4.5],[111,5],[118,4]])b('sidamo',n,'v60','0.7.2',176+n%9,15,250,s,'god',{...V,bal:{ok:1,syre:2,soed:2},noter:n%2?['Blåbær']:['Blåbær','Jasmin']});
 for(const[n,s]of[[125,3],[133,2.5],[140,3],[146,3]])b('cerrado',n,'esp','0.3.9',25+n%4,18,36,s,n===133?'bitter':'god',{...E,bal:n===133?{bitter:2}:{ok:1,krop:3},noter:['Kakao']});
 d.cafe=[{id:'s1',n:'Kaffebaren på hjørnet',type:'bar',by:'',adr:'',stj:4.5,dato:forDage(11),fik:'V60 fra Kenya',note:'God til filter, og de fortæller gerne om bønnerne.'},{id:'s2',n:'Det lille risteri',type:'risteri',by:'',adr:'',stj:4,dato:forDage(35),fik:'Cortado'},{id:'s3',n:'Eksempelcaféen',type:'cafe',by:'',adr:'',vil:1}];
 let kn=0;const u=(n,sted,drik,boenne,origin,process,stj,smag,note,pris)=>({id:'u'+ ++kn,ts:nu-n*DAG-kn*6e4,dato:forDage(n),sted,drik,boenne,risteri:R2,origin,process,stj,smag,note,pris});
 d.kopper=[u(11,'s1','V60','Kenya Nyeri','Kenya','Vasket',5,['Solbær','Citrus'],'Her blev jeg solgt. Købte en pose med hjem',52),u(35,'s2','Cortado','Husets espresso','Brasilien','Natural',3.5,['Chokolade','Nødder'],'',38),u(63,'s1','Filter','Etiopien Sidamo','Etiopien','Natural',4.5,['Blåbær'],'',42),u(101,'s2','Flat white','Husets espresso','Brasilien','Natural',3,['Kakao'],'',44)];
 d.fav=['v2','e2'];d.sidst='e2';return d}

// Rundvisningen. vis er de sider, der skal ligge åbne, og peg er det, der bliver rullet frem
const trin=n=>[
 {fane:'hylde',peg:'.hylde',t:'Alle dine bønner på én hylde',p:'Hver pose står, hvor den ligger derhjemme. Sedlen viser, hvor gammel kaffen er, og hvornår du sidst bryggede den. Længere nede kan du skifte til en liste.'},
 {fane:'hylde',vis:[{k:'kaffe',id:'guji',vis:'p1'}],peg:'.bk',t:'Sådan kan du bedst lide den',p:'Appen husker kværnindstilling, gram, vand og tid fra dit bedste bryg af hver kaffe. Så kan du lave den samme kop igen.'},
 {fane:'hylde',vis:[{k:'kaffe',id:'nyeri',vis:'p2'}],peg:'.bk .nv',t:'Ikke helt i skabet?',p:'Den her blev for sur. Så foreslår appen, hvad du kan ændre næste gang, én ting ad gangen.'},
 {fane:'bryg',vis:[{k:'ops',id:'v2'}],t:'Bryg trin for trin',p:`Vælg mellem ${n} opskrifter. Skru på gram kaffe, så regnes vandet om, og uret siger til ved hvert hæld.`},
 {fane:'bryg',gor:'logkop',t:'Log koppen med få tryk',p:'Giv stjerner, og sig, hvad du ville ændre. Kværn og gram er udfyldt fra sidst, og på espresso kan du vælge drik og mælk.'},
 {fane:'bryg',vis:[{k:'laer'}],t:'Prøv en ny metode',p:'Se, hvad hver bryggemetode smager som, og hvor svær den er. Tryk på en, så får du det vigtigste i teknikken og de typiske fejl.'},
 {fane:'bryg',vis:[{k:'kompas'}],t:'Lær at smage dig frem',p:'Find det ord, der passer til koppen. Coffee Compass viser, om du skal kværne finere, bruge mere kaffe eller noget tredje.'},
 {fane:'dagbog',db:'smag',t:'Se, hvad du er til',p:'Når du giver dine kopper stjerner, finder appen mønsteret i smag og brygning og peger på nye bønner, du måske vil kunne lide.'},
 {fane:'dagbog',db:'kopper',ude:1,t:'Husk også kopperne ude',p:'Tjek en kop ind med sted, bønne og stjerner. Under Opdag er der et kort over kaffebarer og risterier.'}];
const LOGO=(p,b)=>`<div class="dhylde" aria-hidden="true"><div class="poser">${p}</div>${b}</div>`;
return{data,trin,
 start:(poser,link)=>`<div class="dstart">${LOGO(poser,'<div class="dbraet"></div>')}<div class="p stack" style="gap:18px"><div><h1>The Coffee Shelf</h1><p style="font-size:19px;margin-top:8px">Hold styr på dine bønner, og find ud af, hvordan du bedst kan lide at brygge dem.</p></div>
  <button class="btn h w" data-a="tur" data-v="0">Vis mig rundt</button><button class="btn o w" data-a="luk">Se mig om selv</button>
  <p class="dim sm">Det her er en demo. Kafferne, risterierne og caféerne på hylden er opdigtede, så prøv alt af. ${link?'Intet bliver gemt.':'Dine egne kaffer bliver ikke rørt.'}</p></div></div>`,
 slut:(link,lukker)=>`${lukker}<div class="p stack" style="gap:12px"><h1>Prøv det selv</h1><p style="margin-bottom:6px">Du kan ikke ødelægge noget her.</p>
  ${[['bryg','Bryg en kop med uret','Kenya Nyeri på V60'],['log','Log en kop kaffe','Giv den stjerner, og se det næste råd'],['find','Find kaffe på kortet','Kaffebarer og risterier, by for by'],['aar','Se et kaffeår i tal','Årets favoritbønne, metode og bedste kop']].map(([v,a,c])=>`<button class="bru" data-a="demoproev" data-v="${v}"><span class="g"><b>${a}</b><br><span class="dim sm">${c}</span></span></button>`).join('')}
  <button class="lnk" data-a="tur" data-v="0">Tag rundvisningen ${link?'':'igen'}</button>
  <div class="kv" style="margin:14px 0 0">${link?`<h2>Vil du bruge appen?</h2><p>Det er den samme app, bare med en tom hylde. Den ligger i browseren, og dine data bliver på din egen telefon.</p><a class="btn h w" style="text-decoration:none" href="./">Start med dine egne bønner</a><p class="sm">Læg den på hjemmeskærmen, før du fylder den. På iPhone: åbn den i Safari, tryk Del og så Føj til hjemmeskærm.</p>`:`<h2>Færdig med demoen?</h2><button class="btn h w" data-a="demoslut">Tilbage til min egen app</button>`}</div>
  <h2 style="margin-top:22px">Det kan den ikke endnu</h2><p>Der er ikke noget login, og du kan ikke følge dine venner eller se, hvad andre drikker. Det er planen på sigt.</p>${link?'<p class="dim sm">Har du ris, ros eller en god idé, så skriv til den, du fik linket af.</p>':''}</div>`}
})();

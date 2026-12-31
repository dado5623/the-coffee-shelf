// Den lærende model bag kaffetips og smagsprofil. Den regner på telefonen, og intet bliver sendt nogen steder hen.
// To dele deler alt, hvad man fortæller appen:
//  Smagsdelen gætter på stjerner: Hvad er man til, og hvor meget trækker en fejl ned?
//  Brygdelen gætter på koppen: Hvad sker der med syre, bitterhed, styrke og jævnhed, når man retter ét greb?
// Begge er gaussiske processer. De starter fra kilderne (TIPKILDER og GREB) og de trænede tal i vaegte.js og flytter sig, hver gang man bedømmer en kop.
// Tippet er den ene ændring, som giver flest ventede stjerner, når usikkerheden er regnet med.
const TIPKILDER={
 davis:['Forsøg fra UC Davis','https://pmc.ncbi.nlm.nih.gov/articles/PMC7536440'],davis2:['Forsøg fra UC Davis om kaffe, der trækker','https://pmc.ncbi.nlm.nih.gov/articles/PMC7994670'],
 kort:['UC Davis’ smagskort','https://sca.coffee/sca-news/25/issue-13/towards-a-new-brewing-chart-xpj8t'],e23:['Forsøg med espresso, 2023','https://pmc.ncbi.nlm.nih.gov/articles/PMC10418593/'],
 hendon:['Hendons gruppe om espresso, 2020','https://www.osti.gov/pages/servlets/purl/1973594'],hud:['Model fra Huddersfield','https://www.eurekalert.org/news-releases/988380'],
 penn:['Fysikere fra Pennsylvania','https://www.eurekalert.org/news-releases/1079393'],kbh:['Forsøg fra København','https://pubmed.ncbi.nlm.nih.gov/27765259/'],
 hoffv:['James Hoffmann, V60','https://www.hario-usa.com/blogs/recipes-and-more-from-friends/james-hoffmann-uitimate-v60-technique'],hoffk:['James Hoffmann, mørke bønner','https://gist.github.com/fluency03/a494eed7504c8f2b3a162a84f3941168'],
 hoffa:['James Hoffmann, AeroPress','https://glasp.co/youtube/jBXm8fCWdo8'],hoffm:['James Hoffmann, mokkakande','https://glasp.co/youtube/BfDLoIvb0w4'],
 hedv:['Lance Hedrick, V60','https://gota.cafe/en/recipes/v60-02/hedrick-121'],hedf:['Lance Hedrick, Flair','https://flairespresso.com/blogs/news/espresso-university-dial-in-light-roasted-coffee'],
 hedz:['Lance Hedrick og DC, Zuppa','https://beanbook.app/recipes/dc-lance-hedrick--soup-method-espresso__77034718-fab7-4e21-be87-f71f64cee3e7'],
 raot:['Scott Rao om tørhed','https://www.scottrao.com/blog/2020/10/9/managing-astringency-in-coffee-brewing'],raok:['Scott Rao om kværning','https://www.scottrao.com/blog/2024/2/26/how-to-approach-brewing-different-coffees?format=amp'],
 kas:['Tetsu Kasuya, 4:6','https://hario.co.uk/blogs/hario-ambassadors/hario-v60-recipe-interview-with-hario-ambassador-tetsu-kasuya'],dav:['Gwilym Davies','https://www.home-barista.com/tips/dialing-in-espresso-by-gwilym-davies-t70852.html'],
 hjem:['En hjemmebryggers erfaring','https://lemmy.sdf.org/comment/3623041'],hjema:['En hjemmebryggers erfaring','https://www.badgerandblade.com/forum/threads/aeropress-issues-bitter-coffee.286892/'],
 raov:['Scott Rao om vand','https://www.scottrao.com/blog/2023/6/4/demystifying-water-for-coffee'],scaf:['SCA om friske bønner','https://sca.coffee/sca-news/2012/02/15/what-is-the-shelf-life-of-roasted-coffee-a-literature-review-on-coffee-staling'],
 raof:['Scott Rao om kaffestøv','https://www.scottrao.com/blog/2017/8/27/fines-fine-for-espresso-not-so-fine-for-filter'],cchr:['Coffee Chronicler om kaffestøv','https://coffeechronicler.com/stalling-choking-pour-over/'],pdg:['Perfect Daily Grind, stempelkande','https://perfectdailygrind.com/2018/11/should-you-grind-finer-for-better-french-press-coffee/'],
 temp:['SCA om vandets temperatur','https://sca.coffee/sca-news/25/issue-15/how-hot-is-hot-enough-brew-temperature-sensory-profile-and-consumer-acceptance-of-brewed-coffee-5dj5b'],fs:['Five Senses om temperatur og espresso','https://www.fivesenses.com.au/blog/brew-temperature-and-its-effects-on-espresso/'],
 bh:['Barista Hustle','https://www.baristahustle.com/?p=188865'],t94:['Test med 94 kaffedrikkere','https://www.mdpi.com/2306-5710/5/2/27'],
 gactt:['Great American Coffee Taste Test','https://github.com/rfordatascience/tidytuesday/tree/main/data/2024/2024-05-14'],cotter:['Smagsdata fra UC Davis','https://doi.org/10.25338/B8993H']};
// Hvor sikkert kilderne ved det: H er flere kilder, der peger samme vej, M er ét forsøg eller en anerkendt kaffeperson, og L er én persons metode eller få brugere
const SIKKER={H:'høj',M:'middel',L:'lav'};
const MOTOR=(()=>{
const FIL=['v60','neo','chemex','kalita','origami','orea','drip'],TRK=['aero','zuppa','zoxo','french','switch','clever','cold'],fam=m=>['esp','flair','zesp'].includes(m)?'esp':m==='moka'?'moka':TRK.includes(m)?'trk':'fil',grp=m=>fam(m)==='esp'||m==='moka'?'e':'f';
// Hvad ét trin på et greb gør ved koppen, før man har lært den noget. E er udtrækket (minus er surt, plus er bittert), S er styrken, og U er ujævnt gennemløb.
// fin: ét trin finere, r: 7 % mere kaffe til vandet, t: 3 grader varmere, s: mere trækketid, u: 12 % mere ud i koppen, b: længere bloom,
// a: to uger ældre bønner, d: løb 15 % langsommere end ventet. Tallene er skøn ud fra kilderne, og bogstavet siger, hvor meget egne bryg må flytte dem
const GREB={
 fil:{fin:{E:[.75,'H'],S:[.25,'M'],U:[.3,'M']},r:{E:[-.2,'M'],S:[.75,'H']},t:{E:[.34,'L'],S:[.04,'M']},b:{E:[.2,'L'],U:[-.2,'L']},a:{E:[-.2,'M'],S:[-.08,'M']},d:{E:[.2,'L'],S:[.08,'L']}},
 trk:{fin:{E:[.5,'M'],S:[.2,'M'],U:[.12,'L']},r:{E:[-.12,'M'],S:[.75,'H']},t:{E:[.35,'M'],S:[.04,'M']},s:{E:[.6,'M'],S:[.12,'M']},b:{E:[.1,'L']},a:{E:[-.1,'M']},d:{}},
 esp:{fin:{E:[.45,'M'],S:[.3,'M'],U:[.6,'H']},u:{E:[.7,'M'],S:[-.55,'H']},t:{E:[.3,'L']},b:{E:[.1,'L']},a:{E:[-.25,'M'],S:[-.12,'M']},d:{E:[.2,'L'],S:[.12,'L']}},
 moka:{fin:{E:[.55,'M'],S:[.2,'M']},r:{S:[.6,'M']},a:{E:[-.1,'M']},d:{}}};
// Teknik uden et tal. Følger man rådet, tæller det med fra næste bryg, så modellen også kan lære, om det hjalp
const TEK={
 ro:{E:[-.1,'L'],U:[-.6,'M'],b:'Hæld roligere, og gør al kaffen våd i bloom',k:['raot'],h:'Så løber vandet mere jævnt gennem kaffen, og den bliver mindre tør.'},
 hoej:{S:[.35,'M'],E:[.15,'M'],b:'Hæld højere oppefra i en samlet stråle',k:['penn'],h:'Strålen rører bedre op i kaffen, så koppen bliver kraftigere.'},
 fordel:{U:[-.7,'H'],b:'Fordel kaffen helt jævnt, før du stamper',k:['hendon','hud'],h:'Så finder vandet ikke en genvej, der giver både surt og bittert.'},
 kammer:{E:[.55,'M'],b:'Varm kammeret en ekstra gang, og brug vand, der lige har kogt',k:['hedf'],h:'Et koldt kammer køler vandet, og så bliver lyse bønner sure.'},
 varme:{E:[-.85,'M'],U:[-.2,'M'],b:'Skru ned for varmen, og stop ved det første sprut',k:['hoffm'],h:'Det sidste, der kommer op, er varmest og mest bittert.'},
 spaed:{S:[-1,'H'],b:'Spæd op med varmt vand',k:['davis'],h:'Vandet gør koppen lettere uden at ændre brygget.'},
 stoev:{U:[-.5,'L'],b:'Hæld roligere, så du rører mindre op i kaffen',k:['raof','cchr'],h:'Så kommer der mindre kaffestøv med ud, og smagene bliver lettere at skille ad.'},
 bund:{U:[-.45,'L'],b:'Lad kaffen stå og falde til ro, og skænk langsomt',k:['pdg'],h:'Så bliver kaffestøvet på bunden, og koppen bliver klarere.'},
 skum:{E:[-.4,'L'],U:[-.2,'L'],b:'Stop, før skummet kommer med',k:['hjema'],h:'De sidste dråber smager mest bittert.'},
 blid:{E:[-.35,'L'],U:[-.35,'L'],b:'Pres blidere',k:['hedz'],h:'Et hårdt tryk presser vandet uden om kaffen.'},
 k46mindre:{E:[.35,'L'],b:'Mindre vand i første hæld',k:['kas'],h:'I 4:6-metoden giver et lille første hæld mere sødme og mindre syre.'},
 k46flere:{S:[.4,'L'],E:[.15,'L'],b:'Flere hæld til sidst',k:['kas'],h:'I 4:6-metoden giver flere hæld en kraftigere kop.'}};
const teknik=(m,X)=>{const{sur,over,toer,ujaevn,tynd,staerk,lys,k46,uklar}=X,A=[];if(m==='french'&&uklar)A.push('bund');if(fam(m)==='fil'&&m!=='drip'){if(toer||ujaevn||over)A.push('ro');else if(uklar)A.push('stoev');if(tynd)A.push('hoej');if(k46&&sur&&!over)A.push('k46mindre');if(k46&&tynd)A.push('k46flere')}
 if(fam(m)==='esp'&&(toer||ujaevn))A.push('fordel');if(m==='flair'&&lys&&sur)A.push('kammer');if(m==='moka'){if(over)A.push('varme');if(staerk)A.push('spaed')}if(m==='aero'&&over)A.push('skum');if((m==='zuppa'||m==='zoxo')&&over)A.push('blid');return A};
// Hvorfor et greb virker, og hvem der siger det. op er retningen: finere, mere kaffe, varmere, længere og mere ud
function regel(k,op,m,X){const f=fam(m),{sur,toer,ujaevn,staerk,tynd,lys,moerk,smag,flad,over,uklar,fyldig}=X,R=(h,s,...q)=>({h,s,k:q});
 // En flad kop mangler syre. I forsøgene fra UC Davis steg syren med styrken og faldt, når der blev trukket mere ud
 if(flad&&!over){if(k==='c'&&op)return R('Syren bliver tydeligere, når koppen er kraftigere, så mere kaffe til den samme mængde vand giver mere liv.','M','davis','cotter');if(k==='u'&&!op)return R('Mindre vand gennem kaffen giver en kraftigere kop med tydeligere syre.','M','e23','davis');
  if(!op&&(k==='kv'||k==='s'))return R(`${k==='kv'?'Grovere kværning':'Kortere tid'} trækker mindre ud af kaffen, og så træder syren tydeligere frem.`,'M','davis');if(!op&&k==='t')return R('Køligere vand trækker mindre ud af kaffen, og så træder syren tydeligere frem.','L','kort')}
 if(uklar&&k==='kv'&&!op)return R('Grovere kværning giver mindre kaffestøv i koppen, og så bliver smagen renere.','M','raof',...(f==='trk'?['pdg']:[]));
 if(fyldig&&k==='c')return R(`${op?'Mere':'Mindre'} kaffe til den samme mængde vand gør koppen ${op?'fyldigere og kraftigere':'lettere i munden'}.`,'M','davis','cotter');
 if(k==='kv'){if(op&&toer)return R('Nogle hjemmebryggere fik først styr på tørheden, da de gik finere.','L','hjem');
  if(op)return R(f==='esp'?'Finere kværning bremser vandet, så espressoen bliver kraftigere og mindre surt.':'Finere kværning trækker mere ud af kaffen, så den smager mindre surt og tyndt.',f==='fil'?'H':'M',f==='esp'?'dav':'davis',...(f==='esp'?[]:['hedv']));
  if(ujaevn)return R('Surt og bittert på én gang tyder på, at vandet løb ujævnt gennem kaffen. Grovere kværning giver et mere jævnt løb.',f==='esp'?'H':'L',f==='esp'?'hendon':'raot','hud');
  if(toer)return R('Tørhed kommer ofte af, at vandet løber i kanaler gennem kaffen. Grovere kværning giver et mere jævnt løb.',f==='esp'?'H':'M','raot',...(f==='esp'?['hendon']:[]));
  return R('Grovere kværning trækker mindre ud af kaffen, så den smager mindre bittert.',f==='fil'?'H':'M',...(f==='esp'?['dav']:f==='moka'?['hoffm']:['kort','hedv']))}
 if(k==='t')return op?lys?R('Lyse bønner er sværere at trække smag ud af, så de har godt af varmere vand, helt op til kogepunktet.','M','hoffv'):R('Varmere vand trækker hurtigere smag ud af kaffen, så den smager mindre surt. Forskellen er ofte lille.',f==='trk'?'M':'L',f==='trk'?'hoffa':f==='esp'?'fs':'temp'):moerk?R('Mørke bønner giver hurtigt for meget fra sig, så de har godt af vand ned mod 90 °C.','M','hoffk'):R('Køligere vand trækker langsommere smag ud af kaffen, så den smager mindre bittert. Forskellen er ofte lille.','L',f==='esp'?'fs':'hedv');
 if(k==='c')return op?R('Mere kaffe til den samme mængde vand gør koppen kraftigere.',smag?'M':'H',smag?'kort':'davis',...(smag?[]:['davis2'])):staerk&&sur?R('Mindre kaffe til den samme mængde vand gør koppen både lettere og mindre sur. Finere kværning ville gøre den kraftigere.','M','davis'):staerk?R('Mindre kaffe til den samme mængde vand gør koppen lettere.','H','davis','davis2'):R('En lettere kop smager mindre skarpt.','M',smag?'kort':'davis');
 if(k==='s')return op?R('Under to minutter giver mere tid stadig mere smag.','M','hoffa'):R('Kortere tid trækker mindre ud af kaffen, så den smager mindre bittert.','L','hjema');
 if(k==='u')return op?R(staerk&&!sur?'Mere vand gennem kaffen gør koppen lettere.':'Mere vand gennem kaffen trækker mere ud og tager den skarpe syre.','M',...(lys?['hedf','e23']:['e23','hedf'])):tynd?R('Mindre vand gennem kaffen gør koppen kraftigere.','M','e23'):R('Den sidste del af espressoen er den mest bitre, så stop lidt før.','M','dav');
 if(k==='b')return R('En længere bloom giver lyse bønner tid til at blive våde hele vejen igennem.','L','hedv');return null}
const SD={H:.3,M:.45,L:.7},vaegt=(f,g,p)=>{const x=(TEK[g]||GREB[f][g])?.[p];return x?[x[0],SD[x[1]]*Math.abs(x[0])+.06]:[0,p==='E'?.1:.07]};
// ---------- Smagsprofilen. Svarene giver et bud, og stjernerne retter det
const FRUGT=['Bær','Frugt','Citrus','Blomster'],CHOKO=['Chokolade','Nødder','Karamel','Ristet'],kl=(x,a,b)=>Math.max(a,Math.min(b,x));
// En bønne på de samme akser som kafferne i den blindsmagning, startpunktet er trænet på: lys mod mellem, bærtørret og mørk
function akser(k){const F=k.fam||[],fr=F.filter(x=>FRUGT.includes(x)).length,ch=F.filter(x=>CHOKO.includes(x)).length,g={Lys:1,Mellem:-.4,'Mørk':-1}[k.grad],n=fr+ch?(fr-ch)/(fr+ch):null;
 return[1,g==null?n==null?0:.7*n:n==null?.8*g:.5*g+.5*n,{Natural:.6,Fermenteret:1,Honey:.3}[k.proces]||0,k.grad==='Mørk'?1:0]}
const V=VAEGTE,svarFor=(svar,g)=>svar?.[g]||svar?.[g==='e'?'f':'e']||null,LOEFT=.5;// Folk køber selv deres bønner, så de ligger lidt over blindsmagningen. Løftet er et skøn
function smag0(sv){const a=V.svar[sv?.s]||V.svar.soed.map((_,i)=>Object.values(V.svar).reduce((s,x)=>s+x[i],0)/4),b=V.styrke[sv?.k]||[0,0,0,0],s={meget:.2,ingen:-.2}[sv?.y]||0;return[a[0]+b[0]+LOEFT,a[1]+b[1]+s,a[2]+b[2]+s/2,a[3]+b[3]-s/2]}
// Hvor man ligger i forhold til en almindelig opskrift, før man har bedømt noget. Minus i S betyder, at man oftest savner styrke
function ideal(sv,g){const T=g==='e'?{frugt:[-.35,0],choko:[0,0],soed:[-.15,0],kraft:[.1,-.45]}:{frugt:[0,-.3],choko:[0,.3],soed:[.3,0],kraft:[-.3,-.3]},[a,b]=T[sv?.s]||[0,0];return{E:a+({meget:.35,ingen:-.4}[sv?.y]||0),S:b+({let:.35,kraft:-.35}[sv?.k]||0),U:0,syre:sv?.y==='meget'||sv?.s==='frugt'&&sv?.y!=='ingen'?.65:1}}
// Hvad en fejl koster i stjerner. Tallene er trænet, og svarene vægter dem: Er man til frugt, koster tabt syre mere end lidt for meget
function straffe(sv,g){const[y,b]=V.haeld[sv?.s]||[-.15,-.35],q=y+({meget:.25,ingen:-.25}[sv?.y]||0),s=V.straf,e=g==='e'?.6:1;/* Espresso er kraftig i forvejen, så et trin mere eller mindre koster ikke så meget. Det er et skøn */return{sur:s.sur*kl(1-.8*q,.6,1.6),over:s.bitter*kl(-b/.35,.6,1.3)+s.flad*kl(.35+q,0,.9),kraftig:s.kraftig*e,tynd:s.tynd*e,u:s.toer}}
// Hvor meget syre og krop man går efter, fra 1 til 3. Svarene er startpunktet, og de kopper, man gav mange stjerner, flytter det
const TRAEK={syre:{y:{meget:2.6,lidt:1.8,ingen:1.1},s:{frugt:2.5,soed:1.8,choko:1.6,kraft:1.4},nej:['sur','flad']},krop:{k:{let:1.3,mellem:2,kraft:2.7},s:{kraft:2.6,choko:2.2,soed:2,frugt:1.7},nej:['tynd','staerk']}};
function oenske(bryg,sv,g){const U={};for(const[k,T]of Object.entries(TRAEK)){const a=T.y?.[sv?.y]??T.k?.[sv?.k],m0=a??T.s[sv?.s]??2,v0=(a!=null?.45:sv?.s?.6:.85)**2;let w=1/v0,z=m0/v0,n=0;
  for(const b of bryg){const L=b.bal?.[k];if(!L||!(b.stj>3)||T.nej.some(f=>b.bal[f]))continue;const q=Math.min(1,(b.stj-3)/1.5)*(grp(b.m)===g?1:.4)/.8**2;w+=q;z+=q*L;n++}U[k]={m:z/w,s2:1/w,m0,v0,n,svar:a!=null||!!sv?.s}}return U}
// En kop med en tydelig fejl siger mindre om bønnen
const fejlgrad=b=>Math.max(0,...['sur','bitter','tynd','staerk','toer','flad'].map(k=>b?.[k]||0));
const LOFT=3,koster=(P,E,S,U)=>{const x=(E<0?P.sur:P.over)*E*E+(S>0?P.kraftig:P.tynd)*S*S+(U>0?P.u*U*U:0);return LOFT*(1-Math.exp(-x/LOFT))};
// ---------- Hvad en bedømmelse siger om koppen: et tal og en usikkerhed for hver af de tre
const hold1=(x,g)=>Math.max(-g,Math.min(g,x));
const lagt=(o,m,v)=>{if(!o)return[m,v];const w=1/o[1]+1/v;return[(o[0]/o[1]+m/v)/w,1/w]};
function set(b,stj,id,W){const s=b.sur||0,B=b.bitter||0,T=b.toer||0,F=b.flad||0,o=Math.max(B,.8*T),st=(b.staerk||0)-(b.tynd||0),fejl=s||B||T||st||F,ok=b.ok||b.god;let E=null,S=null,U=null;
 if(!fejl&&!ok&&!stj&&!['syre','soed','krop','klar','efter'].some(k=>b[k]))return{};
 // Ville man ikke ændre noget, men gav under fire stjerner, mangler koppen noget, man ikke selv kan sætte ord på. Smagsprofilen siger, i hvilken retning det nok er
 const naer=stj&&stj<4,mod=v=>[hold1(2*v*Math.min(1,4.5-stj),.8),v?.35:.55];
 // Er brygget tæt på, var fejlen mindre, end ordet siger
 const t=(stj>=4?.7:1)*(b.soed>=2?.8:1),ts=t*(id?.syre||1);// Er man til syre, skal der kun rettes lidt, når koppen er for sur, så syren ikke forsvinder
 if(s&&o){E=[(o-s)*.5,.5];U=[Math.min(s,o)*t,.35]}else if(s){E=[-s*ts,.25];U=[0,.6]}else if(o){E=[(T>B?.6*T:B)*t,.3];U=T?[.75*T*t,.4]:[0,.6]}
 else if(F)E=[.25*F*t,.45],U=[0,.6];else if(fejl)E=[0,.6],U=[0,.6];else if(ok)E=naer?mod(id?.E||0):[0,.2],U=[0,.35];else if(stj>=4)E=[0,.4],U=[0,.5];
 if(st)S=[st*t,.25];else if(F)S=[-.7*F*t,.35];else if(fejl)S=[0,.5];else if(ok)S=naer?mod(id?.S||0):[0,.2];else if(stj>=4)S=[0,.4];
 // Beskrivelsen peger kun svagt
 if(!s&&!o){const l=b.soed===1&&(b.syre===3||b.efter===1);if(l)E=[-.8,.6];if(!st&&b.krop===3&&b.klar===1)S=[.8,.6]}
 // Syre og krop holdes op mod det, man går efter. Har man valgt en fejl, er den mere præcis. I simuleringen blev tippene lidt dårligere, når beskrivelsen også talte med der
 if(W&&!fejl&&!(stj>=4)){if(b.syre){const d=b.syre-W.syre.m,v=W.syre.s2;E=lagt(E,-.45*d,.5+.2*v);S=lagt(S,.4*d,.6+.16*v)}if(b.krop)S=lagt(S,.7*(b.krop-W.krop.m),.35+.49*W.krop.s2);
  // Flyder smagene sammen, kan vandet være løbet ujævnt, eller der er meget kaffestøv i koppen
  if(b.klar)U=lagt(U,b.klar===1?.8:0,b.klar===1?.6:.4)}
 return{E,S,U}}
// ---------- Gaussisk proces: X er bryg, y er tal, og n er støjen på hvert tal
function gp(O,k,m){const n=O.length,L=O.map(()=>new Float64Array(n)),a=new Float64Array(n);
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=k(O[i].x,O[j].x)+(i===j?O[i].v:0);for(let q=0;q<j;q++)s-=L[i][q]*L[j][q];L[i][j]=i===j?Math.sqrt(Math.max(s,1e-9)):s/L[j][j]}
 const ned=c=>{const v=new Float64Array(n);for(let i=0;i<n;i++){let s=c[i];for(let q=0;q<i;q++)s-=L[i][q]*v[q];v[i]=s/L[i][i]}return v},z=ned(O.map(o=>o.y-m(o.x)));
 const led=c=>{const v=ned(c);return{v,m:v.reduce((s,x,i)=>s+x*z[i],0)}};
 return{n,punkt:x=>{const p=led(O.map(o=>k(x,o.x)));return{x,v:p.v,m:m(x)+p.m,s2:Math.max(1e-6,k(x,x)-p.v.reduce((s,q)=>s+q*q,0))}},faelles:(a,b)=>k(a.x,b.x)-a.v.reduce((s,q,i)=>s+q*b.v[i],0),
  // Et enkelt vægttal: c er samvariationen med hvert bryg og v0 usikkerheden, før man har lært noget
  led:(cf,v0,m0)=>{const p=led(O.map(o=>cf(o.x)));return{m:m0+p.m,s2:Math.max(1e-6,v0-p.v.reduce((s,q)=>s+q*q,0)),v0,m0}}}}
const phi=x=>Math.exp(-x*x/2)/2.5066283,PHI=x=>{const t=1/(1+.2316419*Math.abs(x)),d=phi(x)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return x>0?1-d:d};
// Den ventede værdi af max(0,X)², når X er normalfordelt
const halv=(m,s2)=>{const s=Math.sqrt(s2),z=m/s;return(m*m+s2)*PHI(z)+m*s*phi(z)};
// Faste tilfældige tal, så det samme bryg altid giver det samme tip
const N=160,TAL=(()=>{let a=20261226;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},A=[];for(let i=0;i<N;i++){const q=[];while(q.length<8){const u=Math.sqrt(-2*Math.log(1-r())),v=6.2831853*r();q.push(u*Math.cos(v),u*Math.sin(v))}A.push(q,q.map(x=>-x))}return A})();
const SPR={E:{alle:.3,fam:.3,kaffe:.35,sted:.6,U0:0},S:{alle:.3,fam:.3,kaffe:.2,sted:.6},U:{alle:.1,fam:.2,kaffe:.25,sted:.55}},LEV=['fin','r','t','s','u','b','a','d'];
// inp: bryg er nyeste først med {id,kid,m,kv,x,bal,stj}, kopper er kopper ude, kaffe slår egenskaber op, og svar er de tre spørgsmål til filter (f) og espresso (e)
function byg({bryg,kopper=[],kaffe,svar={}}){
 const K=k=>kaffe[k]||{},ak=new Map,A=k=>{if(!ak.has(k))ak.set(k,akser(typeof k==='object'?k:K(k)));return ak.get(k)};
 const id={f:ideal(svarFor(svar,'f'),'f'),e:ideal(svarFor(svar,'e'),'e')},st={f:straffe(svarFor(svar,'f'),'f'),e:straffe(svarFor(svar,'e'),'e')},q0={f:smag0(svarFor(svar,'f')),e:smag0(svarFor(svar,'e'))};
 const W={f:oenske(bryg,svarFor(svar,'f'),'f'),e:oenske(bryg,svarFor(svar,'e'),'e')};
 const greb=x=>x._g||(x._g=[...LEV.filter(l=>x.x[l]).map(l=>[l,x.x[l]]),...Object.entries(x.x.tek||{}).map(([l,n])=>[l,n])]);
 // Lyse bønner er sværere at trække ud, og mørke lettere. Vand og gram ud betyder mest der
 const vg=(x,l,p)=>{const w=vaegt(fam(x.m),l,p),g=K(x.kid).grad;return p==='E'&&(l==='t'&&(g==='Lys'||g==='Mørk')||l==='u'&&g==='Lys')?[w[0]+(l==='t'?g==='Lys'?.18:.1:.1),w[1]]:w};
 const mid=p=>x=>id[grp(x.m)][p]+(p==='U'?.15:p==='E'?{Lys:-.35,'Mørk':.45}[K(x.kid).grad]||0:0)+greb(x).reduce((s,[l,n])=>s+n*vg(x,l,p)[0],0);
 const ker=p=>{const q=SPR[p],a=q.alle**2,f=q.fam**2,k=q.kaffe**2,o=q.sted**2;return(x,y)=>{const fs=fam(x.m)===fam(y.m),ks=x.kid===y.kid&&!!x.kid,ss=ks&&x.m===y.m;let s=a+(fs?f:0)+(ks?k:0)+(ss&&x.kv===y.kv?o:0);if(fs){const G=greb(y);for(const[l,n]of greb(x)){const z=G.find(e=>e[0]===l);if(z)s+=n*z[1]*vaegt(fam(x.m),l,p)[1]**2*(ss?1:.5)}}return s}};
 const B=bryg.slice(0,140),M={};for(const p of['E','S','U'])M[p]=gp(B.flatMap(b=>{const o=(b.o||(b.o=set(b.bal||{},b.stj,id[grp(b.m)],W[grp(b.m)])))[p];return o?[{x:b,y:o[0],v:o[1]}]:[]}),ker(p),mid(p));
 // Stjernerne uden det, fejlene kostede, siger noget om bønnen og om ens smag
 const pris=x=>{const P=st[grp(x.m)],e=M.E.punkt(x),s=M.S.punkt(x),u=M.U.punkt(x),c=P.sur*halv(-e.m,e.s2)+P.over*halv(e.m,e.s2)+P.kraftig*halv(s.m,s.s2)+P.tynd*halv(-s.m,s.s2)+P.u*halv(u.m,u.s2);return LOFT*(1-Math.exp(-c/LOFT))};
 const pos=x=>x._p||(x._p=['E','S'].map(p=>greb(x).reduce((s,[l,n])=>s+(l==='a'||l==='d'?0:n*vg(x,l,p)[0]),0)));
 const Kv=V.kov,ind=(a,b)=>{let s=0;for(let i=0;i<4;i++)for(let j=0;j<4;j++)s+=a[i]*Kv[i][j]*b[j];return s},sf=k=>[...new Set((k.fam||[]).map(f=>f==='Sød'?'Karamel':f))],/* Sød ligner karamel, men siger ikke, om kaffen er frugtig eller mørk */fs=(a,b)=>{const x=sf(a),y=sf(b),n=x.filter(f=>y.includes(f)).length;return n?n/Math.sqrt(x.length*y.length):0};
 const kk=x=>x.k||K(x.kid),kR=(x,y)=>{const a=kk(x),b=kk(y),g=x.g===y.g?1:.7;let s=g*ind(A(x.k||x.kid),A(y.k||y.kid))+.25**2*fs(a,b)+(a.proces&&a.proces===b.proces?.15**2:0)+(a.land&&a.land===b.land?.15**2:0);if(x.kid&&x.kid===y.kid){s+=.3**2;if(x.m&&x.m===y.m){const p=pos(x),q=pos(y);s+=.2**2+.35**2*Math.exp(-((p[0]-q[0])**2+(p[1]-q[1])**2)/2.9)}}return s},mR=x=>{const a=A(x.k||x.kid),q=q0[x.g];return a.reduce((s,v,i)=>s+v*q[i],0)};
 const OB=[...B.filter(b=>b.stj&&(b.kid||b.k)).map(b=>{b.g=grp(b.m);const p=pris(b);return{x:b,y:b.stj+p,v:V.stoej**2+.05+.35*fejlgrad(b.bal)}}),...kopper.slice(0,60).map(c=>({x:c,y:c.stj+.2,v:V.stoej**2+.25}))],R=gp(OB,kR,mR);
 // Chancen er trukket lidt ned mod halvdelen, for når modellen blev prøvet på de 118 smagere fra UC Davis, ramte den lidt sjældnere, end den selv troede
 // ---------- Beslutningen. Hver mulig ændring regnes igennem mod at gøre det samme igen
 function tip(sidst,nu,kand){const P=st[grp(nu.m)],pt=x=>({E:M.E.punkt(x),S:M.S.punkt(x),U:M.U.punkt(x),R:R.punkt(x)});nu.g=grp(nu.m);const a=pt(nu),sd={},par=['E','S','U','R'];for(const p of par)sd[p]=Math.sqrt(a[p].s2);
  const mo={E:M.E,S:M.S,U:M.U,R},basis=TAL.map(z=>koster(P,a.E.m+sd.E*z[0],a.S.m+sd.S*z[2],a.U.m+sd.U*z[4])),b0=basis.reduce((s,x)=>s+x,0)/basis.length,U=[];
  for(const c of kand){const x={kid:nu.kid,m:nu.m,kv:nu.kv,g:nu.g,x:c.x},b=pt(x),h={};for(const p of par){const cv=mo[p].faelles(a[p],b[p]),l=cv/sd[p];h[p]=[l,Math.sqrt(Math.max(1e-9,b[p].s2-l*l))]}
   let sum=0,plus=0,ko=0;TAL.forEach((z,i)=>{const e=b.E.m+h.E[0]*z[0]+h.E[1]*z[1],s=b.S.m+h.S[0]*z[2]+h.S[1]*z[3],u=b.U.m+h.U[0]*z[4]+h.U[1]*z[5],r=b.R.m-a.R.m+(h.R[0]-sd.R)*z[6]+h.R[1]*z[7],k=koster(P,e,s,u),d=r-k+basis[i];sum+=d;ko+=k;if(d>0)plus++});
   const n=TAL.length,g=sum/n;U.push({...c,g,p:.5+.75*(plus/n-.5),stj:kl(b.R.m-ko/n,1,5),v:g-(c.pris??.04)})}
  return{L:U.sort((x,y)=>y.v-x.v),nu:{e:a.E.m,s:a.S.m,u:a.U.m,stj:kl(a.R.m-b0,1,5),b:a.R.m,tab:b0}}}
 // Hvad modellen har lært om ét greb: tallet før og nu, og hvor meget af usikkerheden egne bryg har fjernet. Med kid gælder det den ene kaffe
 function laert(m,l,p,kid){const f=fam(m),[m0,s]=vaegt(f,l,p),v0=s*s*(kid?1:.5),r=M[p].led(x=>fam(x.m)!==f?0:((greb(x).find(e=>e[0]===l)||[0,0])[1])*s*s*(kid&&x.kid===kid&&x.m===m?1:.5),v0,m0),n=new Set(B.filter(b=>fam(b.m)===f&&b.o?.[p]&&(!kid||b.kid===kid&&b.m===m)).map(b=>(b.x.tek?.[l]??b.x[l]??0).toFixed(1))).size;/* Der skal to forskellige forsøg til, før man kan sige, at noget er lært */return{...r,n,del:n>1?1-r.s2/v0:0}}
 // Smagen for en gruppe: filter eller espresso. ak er hældningerne på de fire akser, og del er stjernernes andel af svaret
 function profil(g){const q=q0[g],e=i=>{const r=R.led(x=>(x.g===g?1:.7)*A(x.k||x.kid).reduce((s,v,j)=>s+v*Kv[i][j],0),Kv[i][i],q[i]);return{...r,del:1-r.s2/Kv[i][i]}},F=[...FRUGT,...CHOKO,'Krydderi'].map(n=>{const L=OB.filter(o=>kk(o.x).fam?.includes(n)),r=R.led(x=>{const a=kk(x).fam||[];return a.includes(n)?.25**2/Math.sqrt(a.length):0},.25**2,0),o=FRUGT.includes(n)?1:CHOKO.includes(n)?-1:0;return{n,antal:L.length,d:r.m+.7*o*e(1).m,s:Math.sqrt(r.s2)}});
  const gs=(p,g2)=>{const s=SPR[p],fa=g2==='e'?'esp':'fil',o=id[g2][p],v=s.alle**2+s.fam**2,r=M[p].led(x=>s.alle**2+(fam(x.m)===fa?s.fam**2:0),v,o);return{...r,del:1-r.s2/v}};
  return{n:OB.length,ak:[0,1,2,3].map(e),fam:F.sort((a,b)=>b.d-a.d),styrke:gs('S',g),oensk:W[g]}}
 // Hvor koppen skilte sig ud fra det, man går efter. Kun når forskellen er større end usikkerheden
 const skilt=b=>{const w=W[grp(b.m)];return b.stj>=4?[]:Object.keys(TRAEK).filter(k=>b.bal?.[k]&&!TRAEK[k].nej.some(f=>b.bal[f])).map(k=>({k,d:b.bal[k]-w[k].m,w:w[k]})).filter(x=>(x.w.svar||x.w.n>1)&&Math.abs(x.d)>=.6&&Math.abs(x.d)>Math.sqrt(x.w.s2)).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))}
 // Et bud på stjernerne, når brygget er ramt rigtigt
 const spaa=(k,g='f')=>{const x=typeof k==='string'?{kid:k,g}:{k,g},p=R.punkt(x);return{m:kl(p.m,1,5),s:Math.sqrt(p.s2),s0:Math.sqrt(kR(x,x))}};
 const snit=()=>OB.length?OB.reduce((s,o)=>s+o.x.stj,0)/OB.length:null;
 return{tip,laert,profil,skilt,spaa,snit,n:B.length,ns:OB.length}}
return{byg,fam,grp,regel,teknik,TEK,GREB,set,akser,straffe,ideal,smag0}})();

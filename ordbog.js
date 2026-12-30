// Ordbogen: korte forklaringer på de ord, appen bruger. Rækkefølgen er alfabetisk på skærmen, uanset hvordan de står her
(function(rod){const ORD=[
['Bitter','En skarp og mørk smag bagest i munden, som i meget mørk chokolade. Den kommer ofte, når vandet har trukket for meget ud af kaffen.'],
['Bloom','Den første lille hældning. Vandet lukker luften ud af kaffen, så resten af vandet kan løbe jævnt igennem. Brug to til tre gange så meget vand, som du har kaffe, og vent 30 til 45 sekunder.'],
['Eftersmag','Det, du stadig kan smage, når du har slugt kaffen.'],
['Flad','Kaffen smager kedeligt og mangler friskhed. Det kan være gammel kaffe eller vand, der dæmper syren.'],
['Forarbejdning','Hvordan bønnen er taget ud af kaffebærret og tørret. Det kan smages. Vasket smager ofte rent og friskt, natural smager mere af frugt og bær, og honey ligger midt imellem.'],
['Hviledage','Dagene fra ristning, til kaffen smager bedst. Nyristet kaffe er fuld af luft, og det giver en ujævn brygning. Filter klarer sig med færre dage end espresso.'],
['Hårdt vand','Vand med meget kalk. Det kan gøre kaffen bitter eller flad. Hårdheden måles i °dH, og du kan finde den hos dit vandværk.'],
['Klik','Det lille hak, du mærker, når du drejer på en håndkværn. Færre klik giver finere kaffe, og flere klik giver grovere.'],
['Kværnindstilling','Tallet på din kværn. Det bestemmer, hvor fint kaffen bliver kværnet. Fin kaffe giver mere smag og løber langsommere igennem. Står der fx 0.7.2, betyder det nul hele omgange, tallet 7 og to små klik efter det. Tallene kan ikke flyttes direkte fra én kværn til en anden.'],
['Kode på posen','Fire tegn, fx A7KM, der hører til netop den pose. Du kan skrive dem på posen eller sætte en QR-kode på, så finder appen den igen, når du scanner.'],
['Lys, mellem og mørk ristning','Hvor længe bønnen er ristet. Lys kaffe smager ofte af frugt og syre og kan tåle meget varmt vand. Mørk kaffe smager af chokolade og nødder og har bedst af lidt køligere vand.'],
['Mundfylde','Om kaffen føles let som te eller tung som mælk.'],
['Ratio','Forholdet mellem kaffe og vand. 1:16 betyder 16 gram vand til 1 gram kaffe. Et lavere tal giver en kraftigere kop.'],
['Skylle filteret','Hæld varmt vand gennem papirfilteret, før kaffen kommer i. Så smager kaffen ikke af papir, og tragten bliver varm. Husk at hælde vandet ud.'],
['Sur','En skarp syre som i en umoden frugt. Den kommer ofte, når vandet har trukket for lidt ud af kaffen. En frisk syre som i et æble er ikke en fejl.'],
['Sødme','En rund smag som moden frugt eller karamel. Den viser tit, at brygget er lykkedes.'],
['TDS','Hvor stor en del af koppen der er opløst kaffe, målt i procent. Man skal have et særligt måleinstrument for at kende tallet, og du kan sagtens brygge god kaffe uden.'],
['Tynd','Kaffen smager af lidt og føles vandet. Prøv mere kaffe eller mindre vand.'],
['Tør i munden','En snerpende fornemmelse som i te, der har trukket for længe.'],
['Udtræk','Det, vandet tager med sig fra kaffen. For lidt giver en sur og tynd kop, og for meget giver en bitter og tør kop. Du styrer det med kværningen, tiden og vandets temperatur.'],
['Smagsnoter','Det, kaffen minder om, når du smager på den. Der er ikke kommet jordbær eller nødder i. Start bredt med frugtig, sød eller chokolade og nødder. Resten kommer med øvelsen, og ingen smager helt det samme.'],
['Sort (varietet)','Kaffeplanter findes i mange sorter, ligesom æbler. Sorten står tit på posen og påvirker smagen lidt.']
].map(([n,t])=>({n,t})).sort((a,b)=>a.n.localeCompare(b.n,'da'));
rod.Ordbog=ORD})(typeof self!=='undefined'?self:this);

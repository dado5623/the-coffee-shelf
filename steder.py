# Henter kaffesteder i Danmark fra Overture Maps, fletter med OpenStreetMap og gemmer dem i steder-dk.json.
# Kører en gang om måneden på GitHub (se .github/workflows/steder.yml).
import duckdb,json,math,re,sys,time,unicodedata,urllib.parse,urllib.request
UA={'User-Agent':'the-coffee-shelf (github.com/dado5623/the-coffee-shelf)'}
def hent(u,data=None,t=200):return json.load(urllib.request.urlopen(urllib.request.Request(u,data=data,headers=UA),timeout=t))
def norm(s):
    s=re.sub(r"[´`'’]",'',s.lower()).replace('å','aa').replace('æ','ae').replace('ø','oe').replace('ö','oe')
    s=unicodedata.normalize('NFD',s);return re.sub(r'[^a-z0-9]+',' ',''.join(c for c in s if not unicodedata.combining(c))).strip()
FYLD=set('cafe cafeen caffe kaffe kaffebar kaffebaren coffee coffeeshop bar aps as ivs i s og the den det bageri bager bageriet kafferisteri risteri konditori restaurant v ved'.split())
def kerne(s,by=''):
    b=set(norm(by).split());o=[w for w in norm(s).split() if w not in FYLD and w not in b and len(w)>1];return set(o)
def afst(a,b):
    r=math.pi/180;return math.hypot((b[1]-a[1])*r*math.cos((a[0]+b[0])/2*r),(b[0]-a[0])*r)*6371000
UD=re.compile(r'netværk|vandpibe|shisha|hookah|repair|internet|arbejdstøj|kantine|personale|hundeca|gaming|bridge|varmestue|fodbold|idrætsfor|menighed|zoneterapi|catering|idrætsskole|højskole|studiecaf|værested|aktiv ?centr|klubhus|bonaparte|fredagscaf|fredagsbar|cafeteria|marketender|politi',re.I)
def typ(n,k):
    x=n.lower()
    if k=='coffee_roastery' or re.search(r'risteri|roaster|roastery|kafferist',x):return'risteri'
    if k in('bakery','patisserie_cake_shop'):return'bager'
    if k=='coffee_and_tea_supplies':return'butik'
    if k=='coffee_shop' or re.search(r'kaffe|coffee|espresso|barista|baresso',x):return'bar'
    return'cafe'
def main():
    k=hent('https://stac.overturemaps.org/catalog.json');ver=k.get('latest') or sorted(l['href'] for l in k['links'] if l['rel']=='child')[-1].strip('./').split('/')[0]
    c=duckdb.connect();c.execute("install httpfs;load httpfs;install spatial;load spatial;set s3_region='us-west-2'")
    R=c.execute(f"""select names.primary,taxonomy.primary,confidence,bbox.ymin,bbox.xmin,addresses[1].freeform,addresses[1].locality,websites[1],operating_status
      from read_parquet('s3://overturemaps-us-west-2/release/{ver}/theme=places/type=place/*',hive_partitioning=1)
      where bbox.xmin between 8.0 and 15.3 and bbox.ymin between 54.5 and 57.8 and addresses[1].country='DK' and confidence>=0.5
      and taxonomy.primary in('cafe','coffee_shop','coffee_roastery','coffee_and_tea_supplies','tea_room','bakery','patisserie_cake_shop')""").fetchall()
    print('Overture',ver,len(R));L=[]
    for n,ka,co,la,lo,ad,by,url,st in R:
        if not n or UD.search(n) or(st and'closed'in st)or re.search(r'clothing|bonaparte|fashion',url or''):continue
        ad=(ad or'').strip();ad=ad.title() if ad.isupper() else ad
        L.append(dict(n=re.sub(r',\s*'+re.escape((by or'-').strip())+'$','',n.strip()[:80].replace('CafÉ','Café').replace('´',"'"),flags=re.I),t=typ(n,ka),c=co,p=(la,lo),a=ad[:80],b=((by or'').strip().title()if(by or'').isupper()or(by or'').islower()else(by or'').strip()),u=url or'',h='',k=kerne(n,by or'')))
    O=[]
    q='[out:json][timeout:180];area["ISO3166-1"="DK"][admin_level=2]->.a;(nwr["amenity"="cafe"](area.a);nwr["craft"="coffee_roaster"](area.a);nwr["shop"="coffee"](area.a););out center tags;'
    for s in['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass-api.de/api/interpreter']:
        try:O=hent(s,urllib.parse.urlencode({'data':q}).encode(),240)['elements'];print('OSM',s,len(O));break
        except Exception as e:print('OSM fejlede',s,e);time.sleep(20)
    for e in O:
        t=e.get('tags',{});p=e.get('center',e);n=t.get('name')
        if not n or'lat'not in p or UD.search(n):continue
        ty='risteri'if t.get('craft')=='coffee_roaster'or t.get('microroasting')=='yes'else'butik'if t.get('shop')=='coffee'else'bar'if'coffee'in t.get('cuisine','')else typ(n,'')
        L.append(dict(n=n[:80].replace('´',"'"),t=ty,c=2,p=(float(p['lat']),float(p['lon'])),a=' '.join(filter(None,[t.get('addr:street'),t.get('addr:housenumber')])),b=t.get('addr:city',''),u=t.get('website')or t.get('contact:website')or'',h=t.get('opening_hours','')[:120],k=kerne(n,t.get('addr:city',''))))
    # Samme sted, hvis de ligger tæt og navnene deler det vigtige ord, eller adresse og hjemmeside er ens
    L.sort(key=lambda x:-x['c']);G={};U=[]
    felt=lambda p:(round(p[0]*400),round(p[1]*220))
    R_={'risteri':0,'bar':1,'butik':2,'cafe':3,'bager':4}
    for x in L:
        f=felt(x['p']);m=None
        for i in(-1,0,1):
            for j in(-1,0,1):
                for y in G.get((f[0]+i,f[1]+j),[]):
                    d=afst(x['p'],y['p']);ens=norm(x['n'])==norm(y['n']);del_=x['k']&y['k'] and(x['k']<=y['k']or y['k']<=x['k'])
                    adr=x['a']and y['a']and norm(x['a']).replace(' ','')==norm(y['a']).replace(' ','')
                    if d<250 and(ens or del_)or d<60 and adr and(x['u']and x['u']==y['u']):m=y
        if m:
            for z in'auhb':m[z]=m[z]or x[z]
            if R_[x['t']]<R_[m['t']]and m['t']!='bager':m['t']=x['t']
        else:G.setdefault(f,[]).append(x);U.append(x)
    # Bynavn fra det nærmeste sted, hvor det mangler
    for x in U:
        if not x['b']:
            f=felt(x['p']);N=[y for i in range(-3,4)for j in range(-3,4)for y in G.get((f[0]+i,f[1]+j),[])if y['b']];x['b']=min(N,key=lambda y:afst(x['p'],y['p']))['b']if N else''
    U.sort(key=lambda x:(x['b'],x['n']))
    if len(U)<2500:sys.exit('For få steder, beholder den gamle fil: %d'%len(U))
    T={}
    for x in U:T[x['t']]=T.get(x['t'],0)+1
    print(len(U),T,'åbningstider',sum(1 for x in U if x['h']))
    ud={'opdateret':time.strftime('%Y-%m-%d'),'kilder':'Overture Maps Foundation, OpenStreetMap-bidragydere (ODbL)','steder':[[x['n'],x['t'],round(x['p'][0],5),round(x['p'][1],5),x['a'],x['b'],re.sub(r'^http:','https:',x['u'])if len(x['u'])<120 else'',x['h']]for x in U]}
    open('steder-dk.json','w').write(json.dumps(ud,ensure_ascii=False,separators=(',',':')).replace('],[','],\n['))
main()

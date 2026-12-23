# Henter alle kaffesteder i Danmark fra Overture Maps og OpenStreetMap og gemmer dem i steder-dk.json
import duckdb,json,sys,urllib.request
def hent(u,data=None,t=120):
    r=urllib.request.Request(u,data=data,headers={'User-Agent':'the-coffee-shelf (github.com/dado5623/the-coffee-shelf)'})
    return json.load(urllib.request.urlopen(r,timeout=t))
k=hent('https://stac.overturemaps.org/catalog.json');ver=k.get('latest') or sorted(l['href'] for l in k['links'] if l['rel']=='child')[-1].strip('./').split('/')[0]
print('Overture',ver)
c=duckdb.connect();c.execute("install httpfs;load httpfs;install spatial;load spatial;set s3_region='us-west-2'")
P=f"read_parquet('s3://overturemaps-us-west-2/release/{ver}/theme=places/type=place/*',hive_partitioning=1)"
for r in c.execute(f"describe select * from {P}").fetchall():print(r[:2])
c.execute(f"create table d as select * from {P} where bbox.xmin between 8.0 and 15.3 and bbox.ymin between 54.5 and 57.8")
print(c.execute("select count(*) from d").fetchone())
kol=[r[0] for r in c.execute("describe d").fetchall()]
for f in('basic_category','taxonomy.primary','categories.primary'):
    if f.split('.')[0] in kol:
        print(f,c.execute(f"select {f},count(*) n from d where addresses[1].country='DK' and regexp_matches(lower({f}),'caf|coffee|bakery|roast|tea|patis|dessert') group by 1 order by n desc limit 30").fetchall())
        print('Herning',c.execute(f"select names.primary,{f},round(confidence,2),addresses[1].freeform,websites[1] from d where bbox.xmin between 8.88 and 9.07 and bbox.ymin between 56.09 and 56.19 and regexp_matches(lower({f}),'caf|coffee|bakery|roast') order by 3 desc limit 90").fetchall())

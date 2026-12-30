// Kortet i Opdag. Tegnes med MapLibre (maplibre.js) og kortdata fra OpenFreeMap/OpenStreetMap i appens egne farver.
// Der er kun ét kort. Det flyttes med rundt, når siden tegnes igen, så det ikke skal hentes forfra.
const Kort=(()=>{
const FARVE={bar:'#6d2440',risteri:'#f28c28',cafe:'#17402f',butik:'#2c5f7c',bager:'#b58a3a',min:'#d2513f'};
const MOERK={bar:'#c4557c',risteri:'#f28c28',cafe:'#6fb592',butik:'#6ba3c4',bager:'#d9b36a',min:'#ff7a66'};
let K=null,el=null,lib=null,klar=false,mork=false,vis=[],cb={};
const hentLib=()=>lib??=new Promise((a,b)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='maplibre.css';document.head.append(l);const s=document.createElement('script');s.src='maplibre.js';s.onload=()=>a(self.maplibregl);s.onerror=()=>{lib=null;b(Error('kort'))};document.head.append(s)});
function stil(m){const c=m?{bg:'#232826',skov:'#26332c',vand:'#1d3440',vej:'#39413d',stor:'#4a534e',hus:'#2a302d',t:'#c6cec9',k:'#1c201e'}:{bg:'#e6eae4',skov:'#cfdccf',vand:'#b9d3dd',vej:'#ffffff',stor:'#ffffff',hus:'#dbe0d9',t:'#3d4b44',k:'#edf0ec'};
 const F=['Noto Sans Regular'],B=['Noto Sans Bold'],navn=['coalesce',['get','name:da'],['get','name']],bred=(a,b)=>['interpolate',['exponential',1.5],['zoom'],8,a,14,b,18,b*5];
 return{version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{o:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},layers:[
  {id:'bg',type:'background',paint:{'background-color':c.bg}},
  {id:'skov',type:'fill',source:'o','source-layer':'landcover',filter:['in',['get','class'],['literal',['wood','grass']]],paint:{'fill-color':c.skov,'fill-opacity':.7}},
  {id:'park',type:'fill',source:'o','source-layer':'park',paint:{'fill-color':c.skov,'fill-opacity':.6}},
  {id:'vand',type:'fill',source:'o','source-layer':'water',paint:{'fill-color':c.vand}},
  {id:'aa',type:'line',source:'o','source-layer':'waterway',paint:{'line-color':c.vand,'line-width':1.5}},
  {id:'hus',type:'fill',source:'o','source-layer':'building',minzoom:14,paint:{'fill-color':c.hus}},
  {id:'sti',type:'line',source:'o','source-layer':'transportation',minzoom:14,filter:['==',['get','class'],'path'],paint:{'line-color':c.vej,'line-width':1,'line-dasharray':[2,2]}},
  {id:'vej',type:'line',source:'o','source-layer':'transportation',minzoom:12,filter:['in',['get','class'],['literal',['minor','service','tertiary']]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c.vej,'line-width':bred(.3,2.4)}},
  {id:'stor',type:'line',source:'o','source-layer':'transportation',filter:['in',['get','class'],['literal',['motorway','trunk','primary','secondary']]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c.stor,'line-width':bred(1,4.5)}},
  {id:'bane',type:'line',source:'o','source-layer':'transportation',minzoom:11,filter:['==',['get','class'],'rail'],paint:{'line-color':c.t,'line-opacity':.35,'line-width':1}},
  {id:'vejnavn',type:'symbol',source:'o','source-layer':'transportation_name',minzoom:14.5,layout:{'symbol-placement':'line','text-field':navn,'text-font':F,'text-size':11.5},paint:{'text-color':c.t,'text-halo-color':c.k,'text-halo-width':1.4,'text-opacity':.8}},
  {id:'by',type:'symbol',source:'o','source-layer':'place',filter:['in',['get','class'],['literal',['city','town','village','suburb']]],layout:{'text-field':navn,'text-font':B,'text-size':['match',['get','class'],'city',17,'town',14.5,12]},paint:{'text-color':c.t,'text-halo-color':c.k,'text-halo-width':1.6}}]}}
const geo=()=>({type:'FeatureCollection',features:vis.map((x,i)=>({type:'Feature',id:i,geometry:{type:'Point',coordinates:[x.lon,x.lat]},properties:{i,n:x.n,f:(mork?MOERK:FARVE)[x.min?'min':x.type]||'#6fb592',r:x.min?0:x.type==='risteri'?1:x.type==='bar'?2:3}}))});
function lag(m){const kant=m?'#1c201e':'#fff';K.addSource('s',{type:'geojson',data:geo(),cluster:true,clusterRadius:30,clusterMaxZoom:12});
 K.addSource('jeg',{type:'geojson',data:{type:'FeatureCollection',features:[]}});
 K.addLayer({id:'klynge',type:'circle',source:'s',filter:['has','point_count'],paint:{'circle-color':m?'#a9cdb8':'#17402f','circle-radius':['step',['get','point_count'],15,10,19,50,24,200,30],'circle-stroke-width':2.5,'circle-stroke-color':kant}});
 K.addLayer({id:'antal',type:'symbol',source:'s',filter:['has','point_count'],layout:{'text-field':['get','point_count'],'text-font':['Noto Sans Bold'],'text-size':14,'text-allow-overlap':true},paint:{'text-color':m?'#10201a':'#fff'}});
 K.addLayer({id:'sted',type:'circle',source:'s',filter:['!',['has','point_count']],layout:{'circle-sort-key':['-',0,['get','r']]},paint:{'circle-color':['get','f'],'circle-radius':['interpolate',['linear'],['zoom'],10,6,15,10],'circle-stroke-width':2.5,'circle-stroke-color':kant}});
 K.addLayer({id:'navn',type:'symbol',source:'s',minzoom:14,filter:['!',['has','point_count']],layout:{'text-field':['get','n'],'text-font':['Noto Sans Bold'],'text-size':12.5,'text-anchor':'top','text-offset':[0,1],'text-max-width':9,'text-optional':true,'symbol-sort-key':['get','r']},paint:{'text-color':m?'#edf0ec':'#17241d','text-halo-color':m?'#1c201e':'#fff','text-halo-width':1.6}});
 K.addLayer({id:'jegr',type:'circle',source:'jeg',paint:{'circle-radius':18,'circle-color':'#2f7fd0','circle-opacity':.2}});
 K.addLayer({id:'jeg',type:'circle',source:'jeg',paint:{'circle-radius':7,'circle-color':'#2f7fd0','circle-stroke-width':3,'circle-stroke-color':'#fff'}})}
let jeg=null;
const saetJeg=p=>{jeg=p;K?.getSource?.('jeg')?.setData({type:'FeatureCollection',features:p?[{type:'Feature',geometry:{type:'Point',coordinates:[p.lon,p.lat]},properties:{}}]:[]})};
// Sætter kortet ind i pladsen på siden. c er midten, o.fast er det lille kort, man kun kan trykke på
async function vist(plads,c,steder,o){cb=o;vis=steder;const T=document.documentElement.dataset.theme,m=T?T==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
 if(K&&mork!==m){K.remove();K=null}
 if(!K){const L=await hentLib();if(!plads.isConnected)return;if(K)return vist(plads,c,steder,o);el=document.createElement('div');el.className='kortet';plads.append(el);mork=m;klar=false;
  K=new L.Map({container:el,style:stil(m),center:[c.lon,c.lat],zoom:o.zoom||13,minZoom:4,maxZoom:18,attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,fadeDuration:120});
  K.touchZoomRotate.disableRotation();
  K.on('style.load',()=>{lag(m);klar=true;saetJeg(jeg);data(vis);cb.flyttet?.(graenser(),0)});
  K.on('error',e=>{if(!klar)cb.fejl?.(e.error)});
  K.on('moveend',e=>{if(klar)cb.flyttet?.(graenser(),!!e.originalEvent)});
  K.on('click',async e=>{if(cb.fast)return;const r=16,B=[[e.point.x-r,e.point.y-r],[e.point.x+r,e.point.y+r]];const k=klar?K.queryRenderedFeatures(B,{layers:['klynge','sted']}):[];const s=k.find(f=>f.layer.id==='sted');if(s)return cb.valgt?.(vis[s.properties.i]);if(k[0]){const z=await K.getSource('s').getClusterExpansionZoom(k[0].properties.cluster_id);K.easeTo({center:k[0].geometry.coordinates,zoom:Math.min(17,z+.4)});return}cb.valgt?.(null)})}
 else{if(el.parentNode!==plads)plads.append(el);K.resize();if(klar)data(vis)}
 for(const h of['dragPan','scrollZoom','touchZoomRotate','doubleClickZoom','keyboard'])K[h][o.fast?'disable':'enable']();K.touchZoomRotate.disableRotation();
 if(o.hen){K.jumpTo({center:[c.lon,c.lat],zoom:o.zoom||13})}else if(klar)cb.flyttet?.(graenser(),0)}
function data(L){vis=L;K?.getSource?.('s')?.setData(geo())}
const graenser=()=>{const b=K.getBounds();return{v:b.getWest(),o:b.getEast(),s:b.getSouth(),n:b.getNorth(),c:{lat:K.getCenter().lat,lon:K.getCenter().lng},z:K.getZoom()}};
return{vist,data,saetJeg,FARVE,hen:(c,z)=>K?.easeTo({center:[c.lon,c.lat],zoom:z||Math.max(15,K.getZoom())}),findes:()=>!!K}})();

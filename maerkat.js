// Genkender en kaffe på teksten på posens etiket. Alt sker på telefonen.
const Maerkat=(()=>{
let W=null;
const hent=src=>new Promise((ok,nej)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();nej(Error(src))};document.head.append(s)});
async function klar(status){if(W)return W;status?.('Henter tekstlæseren. Det sker kun første gang…');await hent('ocr.js');const u=f=>new URL(f,document.baseURI).href;
 W=await Tesseract.createWorker('dan',1,{workerPath:u('ocr-start.js'),corePath:u('ocr-core.js'),langPath:u('.').replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none'});return W}
async function laes(file,status){const url=URL.createObjectURL(file),im=new Image();try{await new Promise((a,b)=>{im.onload=a;im.onerror=()=>b(Error('billede'));im.src=url});
  const w=await klar(status);status?.('Læser etiketten…');const s=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=im.naturalWidth*s;c.height=im.naturalHeight*s;const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
  const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=(p[i]*77+p[i+1]*150+p[i+2]*29)>>8;x.putImageData(d,0,0);
  let ud={t:'',linjer:[]};for(const psm of['11','3']){await w.setParameters({tessedit_pageseg_mode:psm});const{data}=await w.recognize(c,{},{text:true,blocks:true});ud.t+=data.text+'\n';for(const b of data.blocks||[])for(const q of b.paragraphs)for(const l of q.lines)if(l.confidence>55)ud.linjer.push({t:l.text.trim(),h:l.bbox.y1-l.bbox.y0})}
  ud.linjer=ud.linjer.filter(l=>/[a-zæøå]{3}/i.test(l.t)).sort((a,b)=>b.h-a.h);return ud}finally{URL.revokeObjectURL(url)}}
const ord=t=>[...new Set((String(t).toLowerCase().normalize('NFC').match(/[a-zæøåéüö]{3,}|\d{1,3}/g)||[]))];
function afstand(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
const ens=(a,b)=>a===b||(a.length>4&&b.length>4&&afstand(a,b)<=(a.length>7?2:1));
// Kandidater: {id, name, no, origin, process, notes, mrk}. mrk er ordene fra et tidligere billede af samme pose.
function find(tekst,K){const T=ord(tekst).filter(x=>/\D/.test(x)),har=x=>T.some(y=>ens(x,y)),nr=[...tekst.matchAll(/\bN[O0o]\s*[°º*.oO]?\s*(\d{1,3})\b/g)].map(x=>+x[1]);
 const felter=k=>[[k.name,3],[k.origin,1.2],[k.process,1],[k.notes,1]],fyld=/^(kaffe|coffee|espresso|filter|filterkaffe|månedens|økologisk|bean|beans|berry|and|the|med|til|fra)$/;
 const df={};for(const k of K)for(const w of new Set(ord(k.name+' '+k.origin+' '+k.process+' '+k.notes)))df[w]=(df[w]||0)+1;
 return K.map(k=>{let s=0,m=0;for(const[f,v]of felter(k))for(const w of ord(f||'')){if(!/\D/.test(w))continue;const q=v*(fyld.test(w)?.25:1)*(1+Math.log(K.length/(df[w]||1)))/(1+Math.log(K.length));m+=q;if(har(w))s+=q}
  let p=m?s/m*Math.min(1,s/2.2):0;if(k.no&&nr.includes(k.no))p=Math.min(1,p+.45);
  if(p>.22&&k.rm?.test(tekst))p=Math.min(1,p+.15);// Risteriets navn står på etiketten
  if(Array.isArray(k.mrk)&&k.mrk.length>3){const f=k.mrk.filter(har).length/k.mrk.length;p=Math.max(p,f*1.05)}return{k,p}}).filter(x=>x.p>.22).sort((a,b)=>b.p-a.p)}
return{laes,find,ord:t=>ord(t).filter(x=>/\D/.test(x)&&x.length>3).slice(0,50)}})();

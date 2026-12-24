// Læser navn, smag og brygtal ud af teksten fra et risteris side.
// Bruges både i appen og af hent.mjs, som læser Berry & Bean én gang i døgnet.
(function(rod){'use strict';
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:0};
const sek=v=>{const[a,b]=String(v).split(/[:.]/).map(Number);return a*60+(b||0)};
function laes(t){
 t=String(t).replace(/\u00a0/g,' ');
 const g=r=>t.match(r)?.[1]?.trim()||'',L=t.split(/\n+/).map(x=>x.trim()).filter(Boolean),felt=n=>g(new RegExp('(?:^|\\n)\\s*'+n+':\\s*\\n?\\s*([^\\n]+)','i'));
 const o={origin:felt('Oprindelse'),process:felt('Proces').replace(/^washed$/i,'Vasket'),variety:felt('Sort'),notes:felt('Kaffenoter').replace(/\s+-\s+/g,', '),roaster:/berry\s*&?\s*bean/i.test(t)?'Berry & Bean':/ideal\s*kaffe/i.test(t)?'Ideal Kaffe':felt('Brand'),no:+g(/NO\s*°\s*:?\s*(\d+)/i)||undefined};
 const i=L.findIndex(x=>/^Model\/Varenr/i.test(x));if(i>0)o.name=navn(L[i-1],o.origin);
 const rec={};
 // Hver linje for sig, så espresso- og filtertal ikke blandes
 for(const l of L){
  if(!/ratio|bryg|løb\w*tid|gram|g\./i.test(l)||l.length>400)continue;
  const ge=l.match(/(\d+(?:[.,]\d+)?)\s*g\.?\s*kaffe[^.\n]*?til\s*(\d+(?:[.,]\d+)?)/i),gf=l.match(/(?:^|\D)1\s*(?:gram|g)\.?\s*kaffe\s*til\s*(\d+(?:[.,]\d+)?)/i),r1=l.match(/(?:^|[^\d:])1\s*:\s*(\d{1,2}(?:[.,]\d+)?)(?![\d:])/),rr=r1&&num(r1[1])<=20?r1:null,
   om=l.match(/(\d{1,2})(?:\s*[\/–-]\s*(\d{1,2}))?\s*(?:gram|g)\.?\s*vand\s*til\s*1\s*(?:gram|g)\b/i),mm=l.match(/maks\.?\s*(\d{1,2})\s*min/i);
  const T=l.match(/(\d{2})\s*[\/–-]\s*(\d{2})\s*(?:°\s*c?|c\b|grader)/i)||l.match(/(?:^|\D)(\d{2})\s*(?:°\s*c?|c\b|grader)/i),t2=T?(T[2]?T[1]+'-'+T[2]:T[1]):'';
  const S=l.match(/(\d{2})\s*[\/–-]\s*(\d{2})\s*sek/i)||l.match(/(\d{2})\s*sek/i),M=[...l.matchAll(/(?:^|[^\d:])0?(\d{1,2}:\d{2})(?!\d)/g)].map(x=>x[1]).filter(x=>!/^1:/.test(x)||!rr||x.replace(/^1:0?/,'')!==rr[1]).map(sek).filter(x=>x>=60&&x<=900);if(mm)M.push(mm[1]*60);
  const forhold=om?(num(om[1])+num(om[2]||om[1]))/2:gf?num(gf[1]):rr?num(rr[1]):ge&&num(ge[1])>5?num(ge[2])/num(ge[1]):0;if(!forhold)continue;
  if(forhold<6){if(!rec.e)rec.e={c:ge&&num(ge[1])>5?num(ge[1]):18,w:ge&&num(ge[1])>5?num(ge[2]):Math.round(18*forhold*10)/10,a:S?+S[1]:25,b:S?+(S[2]||S[1]):30,...(t2?{t:t2}:{})}}
  else if(forhold>=10&&!rec.f)rec.f={r:forhold,t:t2,max:M.length?Math.max(...M):0}}
 o.rec=rec.e||rec.f?rec:null;return o}
// "Månedens Honey -Aquiares, Red Honey, Costa Rica" bliver til "Aquiares, Red Honey"
function navn(s,origin){let n=s.replace(/^NO?\s*°?\s*\d+\s*/i,'').replace(/^Månedens \S+\s+-\s*/i,'').replace(/\s*[-(]?\s*Beans By Choice\)?\s*$/i,'').trim();if(origin&&n.endsWith(', '+origin))n=n.slice(0,-origin.length-2);return n}
const X={laes,navn};if(typeof module!=='undefined'&&module.exports)module.exports=X;else rod.Risteri=X})(typeof self!=='undefined'?self:this);

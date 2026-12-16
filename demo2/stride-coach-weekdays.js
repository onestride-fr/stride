(function(){
'use strict';
// Explicit training days and local calendar estimates.
const names=Object.freeze(['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']);
const labels=Object.freeze([1,2,3,4,5,6,0]);
const day='(?:'+names.join('|')+')(?:s)?';
const anchor=String.raw`(?:je\s+(?:peux\s+m'entrainer|m'entraine|veux\s+m'entrainer|m'entraine(?:rai)?|suis\s+disponible)|mes\s+(?:jours|creneaux)\s+(?:pour\s+m'entrainer|d'entrainement)\s*(?::|sont))`;
const prefix=new RegExp(String.raw`^\s*${anchor}\s+(?:(?:en salle|a la maison|a domicile)\s+)?(?:uniquement\s+|seulement\s+|plutot\s+)?`);
const exact=new RegExp(String.raw`^(?:(?:les?|tous\s+les)\s+)?${day}(?:(?:\s*[,]\s*(?:et\s+)?|\s+et\s+|\s*\/\s*)(?:(?:les?)\s+)?${day})*(?:\s+(?:en salle|a la maison|a domicile))?\s*$`);
const range=/^du\s+(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s+au\s+(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?:\s+(?:en salle|a la maison|a domicile))?\s*$/;
const unsure=/^\s*(?:je\s+(?:(?:ne\s+|n')?[\w']+\s+pas\b|peux\b)|pas\s+(?:le|les|disponible)\b|ni\b)|\b(?:sauf|indisponible|je\s+(?:ne\s+|n')[\w']+\s+pas|pas\s+(?:le|les)|ni\s+(?:le|les))\b/;
const dated=String.raw`(?:(?:les?|ce)\s+)?${day}`;
const conversational=String.raw`(?:(?:en fait|finalement|plutot|desole)\s*[,:\-]?\s+)?`;
const separator=String.raw`\s*(?:[,:\-]\s*|\s+)`;
const denial=String.raw`(?:pas(?:\s+(?:possible|dispo(?:nible)?))?|non|impossible|indispo(?:nible)?|je\s+(?:ne\s+)?peux\s+pas)`;
const datedList=String.raw`${dated}(?:(?:\s*,\s*|\s+(?:ni|et)\s+)${dated})*`;
const unavailable=new RegExp(String.raw`^${conversational}(?:${datedList}${separator}(?:n'est\s+)?${denial}|${denial}${separator}${datedList}|ni\s+${dated}(?:\s+ni\s+${dated})+)(?:\s*[,]?\s+(?:en salle|a domicile|a la maison|finalement))?$`);
const choice=new RegExp(String.raw`^${conversational}${dated}\s+ou\s+${dated}(?:\s+ou\s+${dated})*(?:\s+(?:selon|suivant)\s+(?:les?|la)\s+semaines?)?$`);
const hedgedChoice=/\b(?:selon|suivant)\b/;
function forwardRange(text){
 const m=range.exec(text);
 if(!m)return null;
 const first=labels.indexOf(names.indexOf(m[1])),last=labels.indexOf(names.indexOf(m[2]));
 // Equal endpoints and ranges wrapping to a new week require confirmation, not inference.
 return first>=0&&last>first?labels.slice(first,last+1):[];
}
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").trim();
function parseWorkoutDays(input){
 const text=normalize(input);
 if(!text||text.length>750)return {status:'not_stated',days:[]};
 const sections=text.split(/[.!?;\n]+|\b(?:par contre|cependant|en revanche)\b/).map(x=>x.trim()).filter(Boolean);
 const decisions=[];
 let ambiguousChoice=false;
 for(const raw of sections){
  const m=prefix.exec(raw);
  if(!m){
   const days=forwardRange(raw);
   if(days)return sections.length===1&&days.length?{status:'explicit',days}:{status:'clarify',days:[]};
   if(unavailable.test(raw)||new RegExp(day).test(raw)&&unsure.test(raw))return {status:'clarify',days:[]};
   if(choice.test(raw)){
    if(!hedgedChoice.test(raw))return {status:'clarify',days:[]};
    ambiguousChoice=true;
   }
   continue;
  }
  const tail=raw.slice(m[0].length);
  if(!new RegExp(day).test(tail))continue;
  const days=forwardRange(tail);
  if(days){
   if(!days.length)return {status:'clarify',days:[]};
   decisions.push(days);continue;
  }
  if(!exact.test(tail))return {status:'clarify',days:[]};
  const picks=[...new Set([...tail.matchAll(new RegExp('\\b('+names.join('|')+')s?\\b','g'))].map(m=>names.indexOf(m[1])))];
  if(!picks.length)return {status:'clarify',days:[]};
  decisions.push(labels.filter(k=>picks.includes(k)));
 }
 if(!decisions.length)return {status:'not_stated',days:[]};
 if(ambiguousChoice||decisions.some(x=>x.join()!==decisions[0].join()))return {status:'clarify',days:[]};
 return {status:'explicit',days:decisions[0]};
}
function estimateLocalDay(anchorDate,itemsAhead,days){
 if(!(anchorDate instanceof Date)||!Number.isFinite(+anchorDate)||!Number.isInteger(itemsAhead)||itemsAhead<0||itemsAhead>84||
    !Array.isArray(days)||!days.length||new Set(days).size!==days.length||days.some(d=>!Number.isInteger(d)||d<0||d>6))return null;
 const result=new Date(+anchorDate);
 if(itemsAhead===0)return result;
 let count=0;
 // Calendar days in the user's locale, not fixed 24-hour increments across DST.
 for(let j=0;j<600;j++){
  result.setDate(result.getDate()+1);
  if(days.includes(result.getDay())&&++count===itemsAhead)return result;
 }
 return null;
}
const api=Object.freeze({parseWorkoutDays,estimateLocalDay,names});
if(typeof module==='object'&&module.exports)module.exports=api;
else Object.defineProperty(globalThis,'OneStrideWorkoutDays',{value:api,writable:false});
})();

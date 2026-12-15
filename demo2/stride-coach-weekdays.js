(function(){
'use strict';
// Experimental pure parser/forecast; not loaded by OneStride yet.
const names=Object.freeze(['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']);
const labels=Object.freeze([1,2,3,4,5,6,0]);
const day='(?:'+names.join('|')+')(?:s)?';
const anchor=String.raw`(?:je\s+(?:peux\s+m'entrainer|m'entraine|veux\s+m'entrainer|m'entraine(?:rai)?|suis\s+disponible)|mes\s+(?:jours|creneaux)\s+(?:pour\s+m'entrainer|d'entrainement)\s*(?::|sont))`;
const prefix=new RegExp(String.raw`^\s*${anchor}\s+(?:(?:en salle|a la maison|a domicile)\s+)?(?:uniquement\s+|seulement\s+|plutot\s+)?`);
const exact=new RegExp(String.raw`^(?:(?:les?|tous\s+les)\s+)?${day}(?:(?:\s*[,]\s*(?:et\s+)?|\s+et\s+|\s*\/\s*)(?:(?:les?)\s+)?${day})*(?:\s+(?:en salle|a la maison|a domicile))?\s*$`);
const normalize=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'").trim();
function parseWorkoutDays(input){
 const text=normalize(input);
 if(!text||text.length>750)return {status:'not_stated',days:[]};
 const sections=text.split(/[.!?;\n]+|\b(?:par contre|cependant|en revanche)\b/).map(x=>x.trim()).filter(Boolean);
 const decisions=[];
 for(const raw of sections){
  const m=prefix.exec(raw);
  if(!m)continue;
  const tail=raw.slice(m[0].length);
  if(!new RegExp(day).test(tail))continue;
  if(!exact.test(tail))return {status:'clarify',days:[]};
  const picks=[...new Set([...tail.matchAll(new RegExp('\\b('+names.join('|')+')s?\\b','g'))].map(m=>names.indexOf(m[1])))];
  if(!picks.length)return {status:'clarify',days:[]};
  decisions.push(labels.filter(k=>picks.includes(k)));
 }
 if(!decisions.length)return {status:'not_stated',days:[]};
 if(decisions.some(x=>x.join()!==decisions[0].join()))return {status:'clarify',days:[]};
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
